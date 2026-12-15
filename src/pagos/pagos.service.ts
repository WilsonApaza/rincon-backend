import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Pago } from './pagos.entity';
import { Pedido } from '../pedidos/pedidos.entity';
import { Variante } from '../variantes/variantes.entity';
import { Movimiento } from '../inventario/inventario.entity';
import { Venta } from '../ventas/ventas.entity';
import { obj, text, uuid } from '../common/validar';
import { Actor } from '../common/seguridad';
import { notificar } from '../notificaciones/notificar';
import { pedidoVista } from '../pedidos/pedidos.service';
import { Comprobante } from '../cloudinary/comprobantes.entity';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { dev } from '../config/entorno';

@Injectable()
export class PagosService {
    constructor(private db: DatabaseService) { }
    async listar() { const pagos = await this.db.em.find(Pago, { order: { fecha: 'DESC' } }); const pedidos = await this.db.em.find(Pedido); return pagos.map(({ receipt, ...p }) => ({ ...p, pedido: pedidos.find(x => x.id === p.pedidoId) ? pedidoVista(pedidos.find(x => x.id === p.pedidoId)!) : null })); }
    async comprobante(id: string) {

    const p = await this.db.em.findOneBy(Pago, {
        id: uuid(id)
    });

    if (!p) {
        throw new NotFoundException();
    }

    const archivo = await this.db.em.findOneBy(
        Comprobante,
        { id: p.receipt }
    );

    if (archivo) {

        return {

            nombre: archivo.id,
            mime: archivo.mime,
            contenido: archivo.contenido

        };
    }

    // Compatibilidad con comprobantes locales anteriores.

    if (
        dev &&
        /^[0-9a-f-]{36}\.(jpg|png|webp|pdf)$/i.test(p.receipt)
    ) {

        try {

            const contenido = await readFile(
                resolve(
                    'storage/privado/comprobantes',
                    p.receipt
                )
            );

            const ext = p.receipt.split('.').pop();

            const mime = ext === 'pdf'
                ? 'application/pdf'
                : ext === 'jpg'
                    ? 'image/jpeg'
                    : `image/${ext}`;

            return {

                nombre: p.receipt,
                mime,
                contenido

            };

        } catch {

            throw new NotFoundException(
                'Comprobante no encontrado'
            );
        }
    }

    throw new NotFoundException(
        'Comprobante no encontrado'
    );
}
    decidir(id: string, input: unknown, a: Actor) { const b = obj(input); if (typeof b.aprobado !== 'boolean')
        throw new BadRequestException('aprobado debe ser booleano'); const motivo = b.aprobado ? 'Ingreso bancario verificado manualmente' : text(b.motivo, 'Motivo', 300); return this.db.write(async (em) => { const pago = await em.findOneBy(Pago, { id: uuid(id) }); const p = pago && await em.findOneBy(Pedido, { id: pago.pedidoId }); if (!pago || !p)
        throw new NotFoundException(); if (p.estado !== 'Por verificar' || pago.estado !== 'Por verificar')
        throw new ConflictException('Pago ya procesado'); p.estado = b.aprobado ? 'Pago confirmado' : 'Rechazado'; pago.estado = p.estado; pago.revision = { usuario: a.correo, fecha: new Date().toISOString(), canal: 'Panel', motivo }; if (b.aprobado) {
        await em.save(Venta, { pedidoId: p.id, clienteId: p.clienteId, cliente: p.cliente, lines: p.lines, totalCentavos: p.totalCentavos, canal: 'Web' });
        await notificar(em, 'vendedor', 'Pago confirmado', pedidoVista(p).numero, p.id);
    }
    else {
        for (const l of p.lines) {
            const v = await em.findOneByOrFail(Variante, { id: l.variantId });
            v.stock += l.quantity;
            await em.save(v);
            await em.save(Movimiento, { varianteId: v.id, cantidad: l.quantity, motivo: 'Reserva liberada', usuarioId: a.id });
        }
    } await em.save(pago); await em.save(p); await notificar(em, p.usuarioId, p.estado, motivo, p.id); return pedidoVista(p); }); }
}
