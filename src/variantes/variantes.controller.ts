import { Controller, Get, Post, Put, Patch, Delete, Body, Param } from '@nestjs/common';
import { Roles, Actual, Actor } from '../common/seguridad';
import { VariantesService } from './variantes.service';
@Controller('variantes')
export class VariantesController {
    constructor(private s: VariantesService) { }
    @Roles('admin', 'vendedor')
    @Get()
    listar() { return this.s.listar(); }
    @Roles('admin')
    @Post()
    crear(
    @Body()
    b: unknown, 
    @Actual()
    a: Actor) { return this.s.guardar(b, a.id); }
    @Roles('admin')
    @Put(':id')
    editar(
    @Param('id')
    id: string, 
    @Body()
    b: unknown, 
    @Actual()
    a: Actor) { return this.s.guardar(b, a.id, id); }
    @Roles('admin')
    @Delete(':id')
    borrar(
    @Param('id')
    id: string) { return this.s.activar(id, false); }
    @Roles('admin')
    @Patch(':id/restaurar')
    restaurar(
    @Param('id')
    id: string) { return this.s.activar(id, true); }
}
