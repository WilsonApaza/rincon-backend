import {
    Module, Controller, Get, Post, Body,
    BadRequestException
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service';
import { Venta } from './ventas.entity';
import { Cliente } from '../clientes/clientes.entity';
import { Roles, Actual, Actor } from '../common/seguridad';
import { obj, uuid } from '../common/validar';
import { descontar, total } from '../pedidos/lineas';

const ventaVista = (v: Venta) => ({
    ...v,
    numero: 'V-' + v.id.slice(0, 8).toUpperCase(),
    total: v.totalCentavos / 100
});

@Controller('ventas')
class VentasController {

    constructor(private db: DatabaseService) {}

    @Roles('admin', 'vendedor')
    @Get()
    async listar() {

        const ventas = await this.db.em.find(Venta, {
            order: { fecha: 'DESC' }
        });

        return ventas.map(ventaVista);
    }

    @Roles('admin', 'vendedor')
    @Post()
    crear(
        @Body() input: unknown,
        @Actual() a: Actor
    ) {

        const b = obj(input);

        return this.db.write(async em => {

            const cliente = await em.findOneBy(Cliente, {
                id: uuid(b.clienteId),
                activo: true
            });

            if (!cliente) {
                throw new BadRequestException(
                    'Cliente no disponible'
                );
            }

            const lines = await descontar(
                em,
                b.cart,
                a.id,
                'Venta presencial'
            );

            const venta = await em.save(Venta, {
                pedidoId: null,
                clienteId: cliente.id,
                cliente: cliente.nombre,
                lines,
                totalCentavos: total(lines),
                canal: 'Presencial'
            });

            return ventaVista(venta);
        });
    }
}

@Module({
    controllers: [VentasController]
})
export class VentasModule {}