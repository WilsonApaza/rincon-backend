import { Module, Controller, Get } from '@nestjs/common';
import { Roles } from '../common/seguridad';
import { DatabaseService } from '../database/database.service';
import { Venta } from '../ventas/ventas.entity';
import { Producto } from '../productos/productos.entity';
import { Variante } from '../variantes/variantes.entity';
import { Cliente } from '../clientes/clientes.entity';
import { Pedido } from '../pedidos/pedidos.entity';
import { LessThanOrEqual } from 'typeorm';
@Controller('dashboard')
class DashboardController {
    constructor(private db: DatabaseService) { }
    @Roles('admin', 'vendedor')
    @Get()
    async get() { const [ventas, productos, clientes, stockBajo, pendientes] = await Promise.all([this.db.em.find(Venta), this.db.em.countBy(Producto, { activo: true }), this.db.em.countBy(Cliente, { activo: true }), this.db.em.countBy(Variante, { activo: true, stock: LessThanOrEqual(5) }), this.db.em.countBy(Pedido, { estado: 'Por verificar' })]); const dias: Record<string, number> = {}; for (const v of ventas) {
        const dia = v.fecha.toLocaleDateString('en-CA', { timeZone: 'America/La_Paz' });
        dias[dia] = (dias[dia] || 0) + v.totalCentavos;
    } return { ventas: ventas.length, total: ventas.reduce((s, v) => s + v.totalCentavos, 0) / 100, productos, clientes, stockBajo, pendientes, serie: Object.entries(dias).sort().map(([fecha, centavos]) => ({ fecha, total: centavos / 100 })) }; }
}
@Module({ controllers: [DashboardController] })
export class DashboardModule {
}
