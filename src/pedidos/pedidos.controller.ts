import {
    Controller, Get, Post, Patch,
    Body, Param, UploadedFile,
    UseInterceptors, BadRequestException
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiBody } from '@nestjs/swagger';

import { Roles, Actual, Actor } from '../common/seguridad';

import { PedidosService } from './pedidos.service';
import { ArchivosService } from '../cloudinary/archivos.service';

@Controller('pedidos')
export class PedidosController {

    constructor(
        private s: PedidosService,
        private files: ArchivosService
    ) {}

    @Roles('admin', 'vendedor', 'cliente')
    @Get()
    listar(@Actual() a: Actor) {

        return this.s.listar(a);
    }

    @Roles('cliente')
    @Post()

    @UseInterceptors(FileInterceptor('archivo', {

        limits: {
            fileSize: 5 * 1024 * 1024,
            files: 1,
            fields: 1,
            fieldSize: 100000
        }

    }))

    @ApiConsumes('multipart/form-data')

    @ApiBody({

        schema: {

            type: 'object',

            properties: {

                archivo: {
                    type: 'string',
                    format: 'binary'
                },

                datos: {
                    type: 'string'
                }
            }
        }
    })

    async crear(

        @Body('datos') datos: string,

        @UploadedFile() f: Express.Multer.File,

        @Actual() a: Actor

    ) {

        let b: unknown;

        try {

            b = JSON.parse(datos);

        } catch {

            throw new BadRequestException(
                'datos debe ser JSON'
            );
        }

        const file = await this.files.comprobante(f);

        try {

            return await this.s.crear(b, file, a);

        } catch (e) {

            await this.files
                .eliminarComprobante(file)
                .catch(() => {});

            throw e;
        }
    }

    @Roles('admin', 'vendedor')
    @Patch(':id/avanzar')
    avanzar(

        @Param('id') id: string,
        @Body() b: unknown,
        @Actual() a: Actor

    ) {

        return this.s.avanzar(id, b, a);
    }
}