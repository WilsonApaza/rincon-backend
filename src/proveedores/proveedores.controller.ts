import { Controller, Get, Post, Put, Delete, Patch, Body, Param } from '@nestjs/common';
import { Roles, Publico } from '../common/seguridad';
import { ProveedorService } from './proveedores.service';
@Controller('proveedores')
export class ProveedorController {
    constructor(private s: ProveedorService) { }
    @Roles('admin')
    @Get()
    listar() { return this.s.listar(); }
    @Roles('admin')
    @Get('gestion')
    gestion() { return this.s.listar(true); }
    @Roles('admin')
    @Post()
    crear(
    @Body()
    b: unknown) { return this.s.guardar(b); }
    @Roles('admin')
    @Put(':id')
    editar(
    @Param('id')
    id: string, 
    @Body()
    b: unknown) { return this.s.guardar(b, id); }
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
