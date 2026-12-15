
import 'reflect-metadata';
import 'dotenv/config';

import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

import { resolve } from 'node:path';
import { mkdir } from 'node:fs/promises';

import { AppModule } from './app.module';
import { DbFilter } from './common/db.filter';
import { validarEntorno } from './config/entorno';
import { DatabaseService } from './database/database.service';
import { seed } from './database/seed';

async function bootstrap() {

    // Validar variables de entorno
    validarEntorno();

    // Crear aplicación NestJS
    const app = await NestFactory.create<NestExpressApplication>(
        AppModule
    );

    // Manejo global de errores
    app.useGlobalFilters(new DbFilter());

    // Prefijo de la API
    app.setGlobalPrefix('api');

    // Configuración CORS
    app.enableCors({
        origin: [
            process.env.FRONT_URL || 'http://localhost:5173',
            'http://localhost:5173',
            'http://127.0.0.1:5173',
            'http://localhost:5174',
            'http://127.0.0.1:5174'
        ],
        methods: [
            'GET',
            'POST',
            'PUT',
            'PATCH',
            'DELETE',
            'OPTIONS'
        ],
        allowedHeaders: [
            'Content-Type',
            'Authorization',
            'cf-turnstile-response',
            'Accept'
        ],
        credentials: true
    });

    // Validaciones globales
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true
        })
    );

    // Crear carpeta de imágenes
    await mkdir('uploads/productos', {
        recursive: true
    });

    // Publicar imágenes de productos
    app.useStaticAssets(resolve('uploads/productos'), {
        prefix: '/uploads/productos/',
        setHeaders: res => {
            res.setHeader(
                'X-Content-Type-Options',
                'nosniff'
            );
        }
    });

    // Configuración de Swagger
    const config = new DocumentBuilder()
        .setTitle('El Rincón de la Ropa')
        .setDescription('API REST del sistema comercial')
        .setVersion('1.0')
        .addBearerAuth()
        .build();

    const doc = SwaggerModule.createDocument(app, config);

    // Configuración de autorización JWT
    for (const path of Object.values(doc.paths)) {
        for (const op of Object.values(path || {})) {
            if (
                op &&
                typeof op === 'object' &&
                'responses' in op
            ) {
                op.security = [{ bearer: [] }];
            }
        }
    }

    SwaggerModule.setup('docs', app, doc);

    // Generar datos iniciales
    await seed(app.get(DatabaseService));

    // Iniciar servidor
    const port = Number(process.env.PORT || 3001);

    await app.listen(port, '127.0.0.1');

    Logger.log(`API: http://127.0.0.1:${port}/api`);
    Logger.log(`Swagger: http://127.0.0.1:${port}/docs`);
}

bootstrap().catch(error => {
    Logger.error(error.message);
    process.exit(1);
});
