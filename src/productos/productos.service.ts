import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Producto } from './productos.entity';
import { Variante } from '../variantes/variantes.entity';
import { Categoria } from '../categorias/categorias.entity';
import { Marca } from '../marcas/marcas.entity';
import { Proveedor } from '../proveedores/proveedores.entity';
import { text, optional, obj, money, uuid } from '../common/validar';
@Injectable()
export class ProductosService {
    constructor(private db: DatabaseService) { }
    async listar(gestion = false) { const rows = await this.db.em.find(Producto, { relations: { categoriaRelacion: true, marcaRelacion: true } }); const variants = await this.db.em.find(Variante); return rows.filter(p => gestion || (p.activo && p.categoriaRelacion.activo && p.marcaRelacion.activo)).map(p => ({ ...p, precio: p.precioCentavos / 100, categoria: p.categoriaRelacion.nombre, marca: p.marcaRelacion.nombre, variantes: variants.filter(v => v.productoId === p.id && (gestion || v.activo)) })); }
    async guardar(input: unknown, id?: string) { const b = obj(input); const categoriaId = uuid(b.categoriaId), marcaId = uuid(b.marcaId), proveedorId = b.proveedorId ? uuid(b.proveedorId) : null; const publico = text(b.publico, 'Público', 30); if (!['Mujer', 'Hombre', 'Niños', 'Unisex'].includes(publico))
        throw new BadRequestException('Público inválido'); return this.db.write(async (em) => { if (!await em.findOneBy(Categoria, { id: categoriaId, activo: true }) || !await em.findOneBy(Marca, { id: marcaId, activo: true }) || (proveedorId && !await em.findOneBy(Proveedor, { id: proveedorId, activo: true })))
        throw new BadRequestException('Relación inválida'); const old = id ? await em.findOneBy(Producto, { id: uuid(id) }) : null; if (id && !old)
        throw new NotFoundException(); return em.save(Producto, { ...old, nombre: text(b.nombre, 'Nombre', 150), categoriaId, marcaId, proveedorId, publico, precioCentavos: money(b.precio), descripcion: optional(b.descripcion, 'Descripción', 1000), activo: old?.activo ?? true, imagen: old?.imagen ?? null }); }); }
    async activar(id: string, activo: boolean) { return this.db.write(async (em) => { const p = await em.findOneBy(Producto, { id: uuid(id) }); if (!p)
        throw new NotFoundException(); p.activo = activo; return em.save(p); }); }
    async imagen(id: string, url: string) { return this.db.write(async (em) => { const p = await em.findOneBy(Producto, { id: uuid(id) }); if (!p)
        throw new NotFoundException(); p.imagen = url; return em.save(p); }); }
}
