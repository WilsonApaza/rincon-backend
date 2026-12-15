import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Categoria } from './categorias.entity';
import { text, optional, email, obj, uuid } from '../common/validar';
@Injectable()
export class CategoriaService {
    constructor(private db: DatabaseService) { }
    listar(gestion = false) { return this.db.em.find(Categoria, gestion ? {} : { where: { activo: true } }); }
    async guardar(input: unknown, id?: string) { const b = obj(input); const data = { nombre: text(b.nombre, 'Nombre', 150) }; return this.db.write(async (em) => { const old = id ? await em.findOneBy(Categoria, { id: uuid(id) }) : null; if (id && !old)
        throw new NotFoundException(); return em.save(Categoria, { ...old, ...data, activo: old?.activo ?? true }); }); }
    async activar(id: string, activo: boolean) { return this.db.write(async (em) => { const r = await em.findOneBy(Categoria, { id: uuid(id) }); if (!r)
        throw new NotFoundException(); r.activo = activo; return em.save(r); }); }
}
