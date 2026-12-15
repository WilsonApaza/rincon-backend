import { Module } from '@nestjs/common';
import { MarcaService } from './marcas.service';
import { MarcaController } from './marcas.controller';
@Module({ providers: [MarcaService], controllers: [MarcaController] })
export class MarcaModule {
}
