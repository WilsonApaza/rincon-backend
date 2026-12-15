import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Variante } from '../variantes/variantes.entity';
import { Movimiento } from './inventario.entity';
import { text, obj, uuid, integer } from '../common/validar';
@Injectable()
export class InventarioService {
    constructor(private db: DatabaseService) { }
    listar() { return this.db.em.find(Variante, { where: { activo: true } }); }
    movimientos() { return this.db.em.find(Movimiento, { order: { fecha: 'DESC' } }); }
    ajustar(input: unknown, usuarioId: string) { const b = obj(input), cantidad = integer(b.cantidad, 'Cantidad', -100000, 100000), motivo = text(b.motivo, 'Motivo', 200); if (!cantidad)
        throw new BadRequestException('Cantidad distinta de cero'); return this.db.write(async (em) => { const v = await em.findOneBy(Variante, { id: uuid(b.varianteId), activo: true }); if (!v)
        throw new NotFoundException(); if (v.stock + cantidad < 0)
        throw new BadRequestException('Stock insuficiente'); v.stock += cantidad; await em.save(v); return em.save(Movimiento, { varianteId: v.id, cantidad, motivo, usuarioId }); }); }
}
