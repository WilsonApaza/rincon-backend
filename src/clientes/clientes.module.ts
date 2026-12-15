import { Module } from '@nestjs/common';
import { ClienteService } from './clientes.service';
import { ClienteController } from './clientes.controller';
@Module({ providers: [ClienteService], controllers: [ClienteController] })
export class ClienteModule {
}
