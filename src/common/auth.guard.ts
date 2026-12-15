import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { DatabaseService } from '../database/database.service';
import { Sesion } from '../sesiones/sesiones.entity';
import { Usuario } from '../usuarios/usuarios.entity';
@Injectable()
export class AuthGuard implements CanActivate {
    constructor(private r: Reflector, private jwt: JwtService, private db: DatabaseService) { }
    async canActivate(c: ExecutionContext) { const targets = [c.getHandler(), c.getClass()]; if (this.r.getAllAndOverride<boolean>('publico', targets))
        return true; const req = c.switchToHttp().getRequest(); const header = req.headers.authorization; if (typeof header !== 'string' || !header.startsWith('Bearer '))
        throw new UnauthorizedException(); let data: any; try {
        data = await this.jwt.verifyAsync(header.slice(7));
    }
    catch {
        throw new UnauthorizedException('Sesión inválida');
    } const s = await this.db.em.findOneBy(Sesion, { id: data.sid, usuarioId: data.sub, revocada: false }); const u = s && await this.db.em.findOneBy(Usuario, { id: s.usuarioId, activo: true }); if (!s || !u || s.vence.getTime() <= Date.now())
        throw new UnauthorizedException('Sesión vencida'); const roles = this.r.getAllAndOverride<string[]>('roles', targets); if (!roles?.includes(u.rol))
        throw new ForbiddenException(); req.actor = { id: u.id, nombre: u.nombre, correo: u.correo, rol: u.rol, sesionId: s.id }; return true; }
}
