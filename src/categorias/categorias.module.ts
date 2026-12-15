import { Module } from '@nestjs/common';
import { CategoriaService } from './categorias.service';
import { CategoriaController } from './categorias.controller';
@Module({ providers: [CategoriaService], controllers: [CategoriaController] })
export class CategoriaModule {
}
