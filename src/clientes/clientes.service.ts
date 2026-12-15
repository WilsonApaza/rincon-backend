import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Cliente } from './clientes.entity';
import { text, optional, email, obj, uuid } from '../common/validar';
@Injectable()
export class ClienteService {
    constructor(private db: DatabaseService) { }
    listar(gestion = false) { return this.db.em.find(Cliente, {}); }
    async guardar(input: unknown, id?: string) { const b = obj(input); const data = { nombre: text(b.nombre, 'Nombre', 150), correo: b.correo ? email(b.correo) : null, telefono: optional(b.telefono, 'Teléfono', 30), usuarioId: null }; return this.db.write(async (em) => { const old = id ? await em.findOneBy(Cliente, { id: uuid(id) }) : null; if (id && !old)
        throw new NotFoundException(); if (old?.usuarioId)
        throw new ConflictException("Cliente vinculado: modificar desde usuarios"); return em.save(Cliente, { ...old, ...data, activo: old?.activo ?? true }); }); }
    async activar(id: string, activo: boolean) { return this.db.write(async (em) => { const r = await em.findOneBy(Cliente, { id: uuid(id) }); if (!r)
        throw new NotFoundException(); r.activo = activo; return em.save(r); }); }
}
