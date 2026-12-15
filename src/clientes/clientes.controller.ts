import { Controller, Get, Post, Put, Delete, Patch, Body, Param } from '@nestjs/common';
import { Roles, Publico } from '../common/seguridad';
import { ClienteService } from './clientes.service';
@Controller('clientes')
export class ClienteController {
    constructor(private s: ClienteService) { }
    @Roles('admin', 'vendedor')
    @Get()
    listar() { return this.s.listar(); }
    @Roles('admin', 'vendedor')
    @Get('gestion')
    gestion() { return this.s.listar(true); }
    @Roles('admin', 'vendedor')
    @Post()
    crear(
    @Body()
    b: unknown) { return this.s.guardar(b); }
    @Roles('admin', 'vendedor')
    @Put(':id')
    editar(
    @Param('id')
    id: string, 
    @Body()
    b: unknown) { return this.s.guardar(b, id); }
    @Roles('admin', 'vendedor')
    @Delete(':id')
    borrar(
    @Param('id')
    id: string) { return this.s.activar(id, false); }
    @Roles('admin', 'vendedor')
    @Patch(':id/restaurar')
    restaurar(
    @Param('id')
    id: string) { return this.s.activar(id, true); }
}
