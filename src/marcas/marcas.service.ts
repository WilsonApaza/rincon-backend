import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Marca } from './marcas.entity';
import { text, optional, email, obj, uuid } from '../common/validar';
@Injectable()
export class MarcaService {
    constructor(private db: DatabaseService) { }
    listar(gestion = false) { return this.db.em.find(Marca, gestion ? {} : { where: { activo: true } }); }
    async guardar(input: unknown, id?: string) { const b = obj(input); const data = { nombre: text(b.nombre, 'Nombre', 150) }; return this.db.write(async (em) => { const old = id ? await em.findOneBy(Marca, { id: uuid(id) }) : null; if (id && !old)
        throw new NotFoundException(); return em.save(Marca, { ...old, ...data, activo: old?.activo ?? true }); }); }
    async activar(id: string, activo: boolean) { return this.db.write(async (em) => { const r = await em.findOneBy(Marca, { id: uuid(id) }); if (!r)
        throw new NotFoundException(); r.activo = activo; return em.save(r); }); }
}
