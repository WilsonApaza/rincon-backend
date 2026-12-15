import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Variante } from './variantes.entity';
import { Producto } from '../productos/productos.entity';
import { Movimiento } from '../inventario/inventario.entity';
import { text, obj, uuid, integer } from '../common/validar';
@Injectable()
export class VariantesService {
    constructor(private db: DatabaseService) { }
    listar() { return this.db.em.find(Variante); }
    guardar(input: unknown, usuarioId: string, id?: string) { const b = obj(input); return this.db.write(async (em) => { const old = id ? await em.findOneBy(Variante, { id: uuid(id) }) : null; if (id && !old)
        throw new NotFoundException(); const productoId = old?.productoId || uuid(b.productoId); if (!await em.findOneBy(Producto, { id: productoId, activo: true }))
        throw new BadRequestException('Producto inválido'); const stock = old?.stock ?? integer(b.stock ?? 0, 'Stock'); const v = await em.save(Variante, { ...old, productoId, sku: text(b.sku, 'SKU', 80), talla: text(b.talla, 'Talla', 30), color: text(b.color, 'Color', 50), stock, activo: old?.activo ?? true }); if (!old && stock)
        await em.save(Movimiento, { varianteId: v.id, cantidad: stock, motivo: 'Stock inicial', usuarioId }); return v; }); }
    activar(id: string, activo: boolean) { return this.db.write(async (em) => { const v = await em.findOneBy(Variante, { id: uuid(id) }); if (!v)
        throw new NotFoundException(); v.activo = activo; return em.save(v); }); }
}
