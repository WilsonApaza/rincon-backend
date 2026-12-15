import { BadRequestException } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { Producto } from '../productos/productos.entity';
import { Variante } from '../variantes/variantes.entity';
import { Movimiento } from '../inventario/inventario.entity';
import { obj, uuid, integer } from '../common/validar';
export type Linea = {
    productId: string;
    variantId: string;
    sku: string;
    nombre: string;
    talla: string;
    color: string;
    quantity: number;
    precio: number;
    total: number;
    centavos: number;
};
export async function descontar(em: EntityManager, input: unknown, usuarioId: string, motivo: string): Promise<Linea[]> { if (!Array.isArray(input) || !input.length || input.length > 100)
    throw new BadRequestException('Carrito inválido'); const lines: Linea[] = []; for (const raw of input) {
    const x = obj(raw), id = uuid(x.variantId), quantity = integer(x.quantity, 'Cantidad', 1, 1000);
    const v = await em.findOneBy(Variante, { id, activo: true });
    const p = v && await em.findOne(Producto, { where: { id: v.productoId, activo: true }, relations: { categoriaRelacion: true, marcaRelacion: true } });
    if (!v || !p || !p.categoriaRelacion.activo || !p.marcaRelacion.activo || v.productoId !== uuid(x.productId) || v.stock < quantity)
        throw new BadRequestException('Producto no disponible o stock insuficiente');
    v.stock -= quantity;
    await em.save(v);
    await em.save(Movimiento, { varianteId: v.id, cantidad: -quantity, motivo, usuarioId });
    const centavos = p.precioCentavos * quantity;
    lines.push({ productId: p.id, variantId: v.id, sku: v.sku, nombre: p.nombre, talla: v.talla, color: v.color, quantity, precio: p.precioCentavos / 100, total: centavos / 100, centavos });
} return lines; }
export function total(lines: Linea[]) { const n = lines.reduce((a, l) => a + l.centavos, 0); if (n > 1000000000)
    throw new BadRequestException('Total excede el límite'); return n; }
