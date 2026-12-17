import { Injectable, UnauthorizedException, ConflictException, BadRequestException, HttpException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { randomInt, createHmac, timingSafeEqual } from 'node:crypto';
import { DatabaseService } from '../database/database.service';
import { Usuario } from '../usuarios/usuarios.entity';
import { Cliente } from '../clientes/clientes.entity';
import { Sesion } from '../sesiones/sesiones.entity';
import { Recuperacion } from '../recuperaciones/recuperaciones.entity';
import { LogAcceso } from '../logs/logs.entity';
import { CorreoService } from '../correo/correo.service';
import { seguridad as cfg } from '../config/seguridad.config';
import { required } from '../config/entorno';
import { validarClave, fortaleza } from './clave';
import { LoginDto, RegistroDto, RestablecerDto } from './auth.dto';
import { Actor } from '../common/seguridad';
import { EntityManager } from 'typeorm';
export const usuarioPublico = (u: Usuario) => ({ id: u.id, nombre: u.nombre, correo: u.correo, rol: u.rol, telefono: u.telefono, activo: u.activo });
@Injectable()
export class AuthService {
    private dummy = bcrypt.hashSync('NoExisteCuenta!2026', cfg.bcryptRounds);
    constructor(private db: DatabaseService, private jwt: JwtService, private correo: CorreoService) { }
    private async log(em: EntityManager, u: Usuario, evento: string, ip: string, ua: string) { await em.save(LogAcceso, { usuarioId: u.id, correo: u.correo, evento, ip: ip.slice(0, 500), navegador: ua.slice(0, 500) }); }
   //login de usuario, genera sesión y token JWT
    async login(d: LoginDto, ip: string, ua: string) {
        const correo = d.correo.toLowerCase().trim();
        const u = await this.db.em.findOneBy(Usuario, { correo, activo: true });

        if (!u) {
            await bcrypt.compare(d.clave, this.dummy);
            throw new UnauthorizedException('Credenciales incorrectas');
        }

        if (u.bloqueadoHasta && u.bloqueadoHasta.getTime() > Date.now())
            throw new HttpException(`Cuenta bloqueada temporalmente (${cfg.bloqueoMin} minutos)`, 429);

        const ok = await bcrypt.compare(d.clave, u.clave);
        if (!ok) {
            const r = await this.db.writeUser(u.id, async (em) => {
                const actual = await em.findOneBy(Usuario, { id: u.id, activo: true });
                if (!actual)
                    return { error: 401 as const };
                if (actual.bloqueadoHasta && actual.bloqueadoHasta.getTime() > Date.now())
                    return { error: 429 as const };
                if (actual.bloqueadoHasta) {
                    actual.bloqueadoHasta = null;
                    actual.intentos = 0;
                }

                actual.intentos++;
                if (actual.intentos >= cfg.intentos)
                    actual.bloqueadoHasta = new Date(Date.now() + cfg.bloqueoMin * 60000);
                await em.save(actual);
                await this.log(em, actual, 'LOGIN_FALLIDO', ip, ua);
                return { error: actual.bloqueadoHasta ? (429 as const) : (401 as const) };
            });

            if (r.error === 429)
                throw new HttpException(`Cuenta bloqueada temporalmente (${cfg.bloqueoMin} minutos)`, 429);
            throw new UnauthorizedException('Credenciales incorrectas');
        }

        if ((d.acceso === 'cliente') !== (u.rol === 'cliente'))
            throw new UnauthorizedException('Credenciales incorrectas');

        const r = await this.db.writeUser(u.id, async (em) => {
            const actual = await em.findOneBy(Usuario, { id: u.id, activo: true });
            if (!actual)
                return { error: 401 as const };
            if (actual.bloqueadoHasta && actual.bloqueadoHasta.getTime() > Date.now())
                return { error: 429 as const };
            if (actual.clave !== u.clave)
                return { error: 401 as const };
            if ((d.acceso === 'cliente') !== (actual.rol === 'cliente'))
                return { error: 401 as const };

            actual.intentos = 0;
            actual.bloqueadoHasta = null;
            await em.save(actual);
            const s = await em.save(Sesion, {
                usuarioId: actual.id,
                vence: new Date(Date.now() + cfg.sesionHoras * 3600000),
                revocada: false
            });
            await this.log(em, actual, 'INGRESO', ip, ua);
            const cliente = await em.findOneBy(Cliente, { usuarioId: actual.id });
            return {
                usuario: { ...usuarioPublico(actual), clienteId: cliente?.id || null },
                sesionId: s.id
            };
        });

        if ('error' in r) {
            if (r.error === 429)
                throw new HttpException(`Cuenta bloqueada temporalmente (${cfg.bloqueoMin} minutos)`, 429);
            throw new UnauthorizedException('Credenciales incorrectas');
        }

        return {
            usuario: r.usuario,
            accessToken: await this.jwt.signAsync(
                { sub: u.id, sid: r.sesionId },
                { expiresIn: cfg.sesionHoras * 3600 }
            )
        };
    }
    //registrar un nuevo usuario y cliente
    async registrar(d: RegistroDto) { const clave = await bcrypt.hash(validarClave(d.clave), cfg.bcryptRounds); return this.db.write(async (em) => { const correo = d.correo.trim().toLowerCase(); if (await em.findOneBy(Usuario, { correo }))
        throw new ConflictException('Correo no disponible'); const u = await em.save(Usuario, { nombre: d.nombre.trim(), correo, clave, rol: 'cliente', telefono: d.telefono || null, activo: true, intentos: 0, bloqueadoHasta: null }); const c = await em.save(Cliente, { usuarioId: u.id, nombre: u.nombre, correo, telefono: u.telefono, activo: true }); return { ...usuarioPublico(u), clienteId: c.id, fortaleza: fortaleza(d.clave) }; }); }
    //cerrar sesión, revocar token JWT
    async logout(a: Actor, ip: string, ua: string) { await this.db.write(async (em) => { await em.update(Sesion, { id: a.sesionId, usuarioId: a.id }, { revocada: true }); const u = await em.findOneByOrFail(Usuario, { id: a.id }); await this.log(em, u, 'SALIDA', ip, ua); }); return { mensaje: 'Sesión cerrada' }; }
    private digest(id: string, codigo: string) { return createHmac('sha256', required('JWT_SECRET')).update(`recuperacion:${id}:${codigo}`).digest('hex'); }
    //iniciar recuperación de contraseña, genera código y lo envía por correo
    async recuperar(correo: string) { const code = String(randomInt(100000, 1000000)); const u = await this.db.write(async (em) => { const u = await em.findOneBy(Usuario, { correo: correo.toLowerCase().trim(), activo: true }); if (!u)
        return null; const prev = await em.findOneBy(Recuperacion, { usuarioId: u.id }); if (prev && prev.actualizado.getTime() > Date.now() - 60000)
        return null; await em.delete(Recuperacion, { usuarioId: u.id }); await em.save(Recuperacion, { usuarioId: u.id, codigo: this.digest(u.id, code), vence: new Date(Date.now() + cfg.recuperacionMin * 60000), intentos: 0 }); return u; }); if (u) {
        try {
            await this.correo.enviarCodigo(u.correo, code);
        }
        catch { /* respuesta uniforme evita enumeración de correos */ }
    } return { mensaje: 'Si la cuenta existe, se enviará un código al correo' }; }
    async restablecer(d: RestablecerDto) { const clave = await bcrypt.hash(validarClave(d.clave), cfg.bcryptRounds); const ok = await this.db.write(async (em) => { const u = await em.findOneBy(Usuario, { correo: d.correo.toLowerCase().trim(), activo: true }); const r = u && await em.findOneBy(Recuperacion, { usuarioId: u.id }); if (!u || !r || r.vence.getTime() <= Date.now() || r.intentos >= cfg.recuperacionIntentos)
        return false; if (!timingSafeEqual(Buffer.from(r.codigo), Buffer.from(this.digest(u.id, d.codigo)))) {
        r.intentos++;
        await em.save(r);
        return false;
    } u.clave = clave; u.intentos = 0; u.bloqueadoHasta = null; await em.save(u); await em.delete(Recuperacion, r.id); await em.update(Sesion, { usuarioId: u.id }, { revocada: true }); return true; }); if (!ok)
        throw new BadRequestException('Código inválido o vencido'); return { mensaje: 'Contraseña actualizada' }; }
}
