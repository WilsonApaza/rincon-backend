
import {
    Controller,
    Get,
    Post,
    Put,
    Patch,
    Delete,
    Body,
    Param,
    UploadedFile,
    UseInterceptors,
    NotFoundException,
    BadRequestException,
    Logger
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiBody } from '@nestjs/swagger';
import { Roles, Publico } from '../common/seguridad';
import { ProductosService } from './productos.service';
import { ArchivosService } from '../cloudinary/archivos.service';
import type {} from 'multer';

@Controller('productos')
export class ProductosController {

    private readonly logger = new Logger(ProductosController.name);

    constructor(
        private s: ProductosService,
        private files: ArchivosService
    ) {}

    // Listar productos públicos
    @Publico()
    @Get()
    listar() {
        return this.s.listar();
    }

    // Listar productos para el personal
    @Roles('admin', 'vendedor')
    @Get('gestion')
    gestion() {
        return this.s.listar(true);
    }

    // Buscar un producto
    @Publico()
    @Get(':id')
    async uno(@Param('id') id: string) {

        const producto = (await this.s.listar())
            .find(p => p.id === id.trim());

        if (!producto) {
            throw new NotFoundException(
                `Producto no encontrado: ${id}`
            );
        }

        return producto;
    }

    // Crear producto: administrador y vendedor
    @Roles('admin', 'vendedor')
    @Post()
    crear(@Body() b: unknown) {
        return this.s.guardar(b);
    }

    // Editar producto: administrador y vendedor
    @Roles('admin', 'vendedor')
    @Put(':id')
    editar(
        @Param('id') id: string,
        @Body() b: unknown
    ) {
        return this.s.guardar(b, id);
    }

    // Eliminación lógica: solo administrador
    @Roles('admin')
    @Delete(':id')
    borrar(@Param('id') id: string) {
        return this.s.activar(id, false);
    }

    // Restaurar producto: solo administrador
    @Roles('admin')
    @Patch(':id/restaurar')
    restaurar(@Param('id') id: string) {
        return this.s.activar(id, true);
    }

    // Subir imagen a Cloudinary:
    // administrador y vendedor
    @Roles('admin', 'vendedor')
    @Post(':id/imagen')
    @UseInterceptors(
        FileInterceptor('archivo', {
            limits: {
                fileSize: 5 * 1024 * 1024,
                files: 1
            }
        })
    )
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            required: ['archivo'],
            properties: {
                archivo: {
                    type: 'string',
                    format: 'binary'
                }
            }
        }
    })
    async imagen(
        @Param('id') id: string,
        @UploadedFile() f: Express.Multer.File
    ) {

        const productoId = id.trim();

        this.logger.log(
            `ID recibido: ${productoId}`
        );

        // Obtener productos registrados
        const productos = await this.s.listar(true);

        this.logger.log(
            `IDs disponibles: ${productos.map(p => p.id).join(', ')}`
        );

        // Verificar existencia del producto
        const producto = productos.find(
            p => p.id === productoId
        );

        if (!producto) {
            throw new NotFoundException(
                `No existe el producto con ID: ${productoId}`
            );
        }

        // Verificar archivo recibido
        if (!f) {
            throw new BadRequestException(
                'Debe seleccionar una imagen'
            );
        }

        this.logger.log(
            `Producto encontrado: ${producto.id}`
        );

        this.logger.log(
            `Subiendo imagen: ${f.originalname}`
        );

        // Subir fotografía a Cloudinary
        const imagen = await this.files.imagen(f);

        this.logger.log(
            'Imagen almacenada correctamente'
        );

        // Actualizar producto en PostgreSQL
        return this.s.imagen(producto.id, imagen);
    }
}
