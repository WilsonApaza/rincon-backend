import { Module, Controller, Get } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Pedido } from '../pedidos/pedidos.entity';
import { pedidoVista } from '../pedidos/pedidos.service';
import { Roles } from '../common/seguridad';
@Controller('envios')
class EnviosController {
    constructor(private db: DatabaseService) { }
    @Roles('admin', 'vendedor')
    @Get()
    async listar() { return (await this.db.em.find(Pedido)).filter(p => ['Pago confirmado', 'Preparando', 'Enviado / listo para recoger', 'Entregado'].includes(p.estado)).map(pedidoVista); }
}
@Module({ controllers: [EnviosController] })
export class EnviosModule {
}
