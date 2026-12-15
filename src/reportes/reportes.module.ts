import {
    Module, Controller, Get, Param,
    Query, Res, BadRequestException
} from '@nestjs/common';

import { Response } from 'express';
import PDFDocument from 'pdfkit';

import { Roles } from '../common/seguridad';
import { DatabaseService } from '../database/database.service';

import { Venta } from '../ventas/ventas.entity';
import { Variante } from '../variantes/variantes.entity';
import { Pedido } from '../pedidos/pedidos.entity';

function fechaBolivia(fecha: Date): string {

    const partes = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/La_Paz',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(fecha);

    const obtener = (tipo: string) =>
        partes.find(p => p.type === tipo)?.value;

    return `${obtener('year')}-${obtener('month')}-${obtener('day')}`;
}

function validarFecha(fecha?: string) {

    if (!fecha) return;

    const d = new Date(fecha + 'T00:00:00Z');

    if (
        !/^\d{4}-\d{2}-\d{2}$/.test(fecha) ||
        Number.isNaN(d.getTime()) ||
        d.toISOString().slice(0, 10) !== fecha
    ) {
        throw new BadRequestException('Fecha inválida');
    }
}

@Controller('reportes')
class ReportesController {

    constructor(private db: DatabaseService) {}

    @Roles('admin')
    @Get(':tipo')
    async pdf(
        @Param('tipo') tipo: string,
        @Query('desde') desde: string,
        @Query('hasta') hasta: string,
        @Res() res: Response
    ) {

        validarFecha(desde);
        validarFecha(hasta);

        if (desde && hasta && desde > hasta) {
            throw new BadRequestException(
                'Rango de fechas inválido'
            );
        }

        let rows: string[] = [];
        let resumen = '';

        if (tipo === 'ventas') {

            const ventas = await this.db.em.find(Venta, {
                order: { fecha: 'DESC' }
            });

            const filtradas = ventas.filter(v => {

                const fecha = fechaBolivia(v.fecha);

                return (!desde || fecha >= desde) &&
                       (!hasta || fecha <= hasta);
            });

            rows = filtradas.map(v =>
                `${fechaBolivia(v.fecha)} | ` +
                `${v.cliente} | ${v.canal} | ` +
                `Bs ${(v.totalCentavos / 100).toFixed(2)}`
            );

            const total = filtradas.reduce(
                (s, v) => s + v.totalCentavos,
                0
            );

            resumen =
                `Ventas: ${filtradas.length}\n` +
                `Total: Bs ${(total / 100).toFixed(2)}`;

        } else if (tipo === 'inventario') {

            const variantes = await this.db.em.find(
                Variante,
                {
                    where: { activo: true },
                    relations: { productoRelacion: true }
                }
            );

            rows = variantes
                .filter(v => v.productoRelacion?.activo)
                .map(v =>
                    `${v.productoRelacion.nombre} | ` +
                    `${v.sku} | ${v.talla} | ${v.color} | ` +
                    `Stock: ${v.stock}` +
                    (v.stock <= 5 ? ' (BAJO)' : '')
                );

            resumen = `Variantes: ${rows.length}`;

        } else if (tipo === 'pedidos') {

            const pedidos = await this.db.em.find(Pedido, {
                order: { fecha: 'DESC' }
            });

            rows = pedidos.map(p =>
                `PED-${p.id.slice(0, 8).toUpperCase()} | ` +
                `${p.cliente} | ${p.estado} | ` +
                `Bs ${(p.totalCentavos / 100).toFixed(2)}`
            );

            resumen = `Pedidos: ${rows.length}`;

        } else {

            throw new BadRequestException(
                'Reporte desconocido'
            );
        }

        res.setHeader(
            'Content-Type',
            'application/pdf'
        );

        res.setHeader(
            'Content-Disposition',
            `attachment; filename="rincon-${tipo}.pdf"`
        );

        const doc = new PDFDocument({
            margin: 45,
            size: 'A4'
        });

        doc.pipe(res);

        doc.fillColor('#123C4A')
            .fontSize(22)
            .text('El Rincón de la Ropa');

        doc.fillColor('#FF6B00')
            .fontSize(15)
            .text('Reporte de ' + tipo);

        doc.fillColor('#1E293B')
            .fontSize(10)
            .text(
                'Generado: ' +
                new Date().toLocaleString('es-BO', {
                    timeZone: 'America/La_Paz'
                })
            );

        if (tipo === 'ventas') {

            doc.text(
                `Desde: ${desde || 'Sin límite'} | ` +
                `Hasta: ${hasta || 'Sin límite'}`
            );
        }

        doc.moveDown();

        doc.moveTo(45, doc.y)
            .lineTo(550, doc.y)
            .strokeColor('#FFD1A6')
            .stroke();

        doc.moveDown();

        for (const row of rows) {

            doc.fontSize(10)
                .fillColor('#1E293B')
                .text(row)
                .moveDown(0.5);
        }

        if (!rows.length) {
            doc.text('Sin registros');
        }

        doc.moveDown();

        doc.fontSize(13)
            .fillColor('#123C4A')
            .text(resumen);

        doc.end();
    }
}

@Module({
    controllers: [ReportesController]
})
export class ReportesModule {}