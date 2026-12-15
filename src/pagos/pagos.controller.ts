import { Controller, Get, Patch, Param, Body, Res } from '@nestjs/common';
import { Response } from 'express';
import { resolve } from 'node:path';
import { Roles, Actual, Actor } from '../common/seguridad';
import { PagosService } from './pagos.service';
@Controller('pagos')
export class PagosController {
    constructor(private s: PagosService) { }
    @Roles('admin')
    @Get()
    listar() { return this.s.listar(); }
    @Roles('admin')
    @Get(':id/comprobante')
    async archivo(
    @Param('id')
    id: string, 
    @Res()
    res: Response) { const f = await this.s.comprobante(id); res.setHeader('X-Content-Type-Options', 'nosniff'); res.download(resolve('storage/privado/comprobantes', f)); }
    @Roles('admin')
    @Patch(':id/decision')
    decidir(
    @Param('id')
    id: string, 
    @Body()
    b: unknown, 
    @Actual()
    a: Actor) { return this.s.decidir(id, b, a); }
}
