import { Module } from '@nestjs/common';
import { ProveedorService } from './proveedores.service';
import { ProveedorController } from './proveedores.controller';
@Module({ providers: [ProveedorService], controllers: [ProveedorController] })
export class ProveedorModule {
}
