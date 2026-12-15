import { Controller, Get, Post, Body } from '@nestjs/common';
import { Roles, Actual, Actor } from '../common/seguridad';
import { InventarioService } from './inventario.service';
@Controller('inventario')
export class InventarioController {
    constructor(private s: InventarioService) { }
    @Roles('admin', 'vendedor')
    @Get()
    listar() { return this.s.listar(); }
    @Roles('admin')
    @Get('movimientos')
    movimientos() { return this.s.movimientos(); }
    @Roles('admin')
    @Post('ajuste')
    ajustar(
    @Body()
    b: unknown, 
    @Actual()
    a: Actor) { return this.s.ajustar(b, a.id); }
}
