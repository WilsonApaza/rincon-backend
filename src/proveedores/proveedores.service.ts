import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Proveedor } from './proveedores.entity';
import { text, optional, email, obj, uuid } from '../common/validar';
@Injectable()
export class ProveedorService {
    constructor(private db: DatabaseService) { }
    listar(gestion = false) { return this.db.em.find(Proveedor, {}); }
    async guardar(input: unknown, id?: string) { const b = obj(input); const data = { nombre: text(b.nombre, 'Nombre', 150), correo: b.correo ? email(b.correo) : null, telefono: optional(b.telefono, 'Teléfono', 30) }; return this.db.write(async (em) => { const old = id ? await em.findOneBy(Proveedor, { id: uuid(id) }) : null; if (id && !old)
        throw new NotFoundException(); return em.save(Proveedor, { ...old, ...data, activo: old?.activo ?? true }); }); }
    async activar(id: string, activo: boolean) { return this.db.write(async (em) => { const r = await em.findOneBy(Proveedor, { id: uuid(id) }); if (!r)
        throw new NotFoundException(); r.activo = activo; return em.save(r); }); }
}
