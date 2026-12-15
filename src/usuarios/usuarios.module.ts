import { Module, Controller, Get, Post, Patch, Param, Body, ConflictException, BadRequestException, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Usuario } from './usuarios.entity';
import { Sesion } from '../sesiones/sesiones.entity';
import { Cliente } from '../clientes/clientes.entity';
import { usuarioPublico } from '../auth/auth.service';
import { validarClave } from '../auth/clave';
import { Roles, Actual, Actor } from '../common/seguridad';
import { obj, text, email, uuid, optional } from '../common/validar';
import * as bcrypt from 'bcryptjs';
import { seguridad } from '../config/seguridad.config';
@Controller('usuarios')
class UsuariosController {
    constructor(private db: DatabaseService) { }
    @Roles('admin')
    @Get()
    async listar() { return (await this.db.em.find(Usuario)).map(usuarioPublico); }
    @Roles('admin')
    @Post()
    async crear(
    @Body()
    input: unknown) { const b = obj(input); if (!['admin', 'vendedor'].includes(b.rol))
        throw new BadRequestException('Rol del personal inválido'); const correo = email(b.correo), clave = await bcrypt.hash(validarClave(b.clave), seguridad.bcryptRounds); return this.db.write(async (em) => { if (await em.findOneBy(Usuario, { correo }))
        throw new ConflictException('Correo no disponible'); return usuarioPublico(await em.save(Usuario, { correo, clave, nombre: text(b.nombre, 'Nombre', 100), rol: b.rol, telefono: optional(b.telefono, 'Teléfono', 30), activo: true, intentos: 0, bloqueadoHasta: null })); }); }
    @Roles('admin')
    @Patch(':id/estado')
    estado(
    @Param('id')
    id: string, 
    @Body('activo')
    activo: boolean, 
    @Actual()
    a: Actor) { if (typeof activo !== 'boolean' || id === a.id)
        throw new BadRequestException('No puede cambiar su propio estado'); return this.db.write(async (em) => { const u = await em.findOneBy(Usuario, { id: uuid(id) }); if (!u)
        throw new NotFoundException(); u.activo = activo; await em.save(u); if (!activo)
        await em.update(Sesion, { usuarioId: u.id }, { revocada: true }); return usuarioPublico(u); }); }
    @Roles('admin', 'vendedor', 'cliente')
    @Patch('mi/perfil')
    perfil(
    @Body()
    input: unknown, 
    @Actual()
    a: Actor) { const b = obj(input); return this.db.write(async (em) => { const u = await em.findOneByOrFail(Usuario, { id: a.id }); u.nombre = text(b.nombre, 'Nombre', 100); u.telefono = optional(b.telefono, 'Teléfono', 30); await em.save(u); await em.update(Cliente, { usuarioId: u.id }, { nombre: u.nombre, telefono: u.telefono }); return usuarioPublico(u); }); }
}
@Module({ controllers: [UsuariosController] })
export class UsuariosModule {
}
