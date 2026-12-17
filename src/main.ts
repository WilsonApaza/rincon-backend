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
import { validarEntorno, dev } from './config/entorno';
import { DatabaseService } from './database/database.service';
import { seed } from './database/seed';

async function bootstrap() {

    validarEntorno();

    const app = await NestFactory.create<NestExpressApplication>(
    AppModule,
    {
        rawBody: true
    }
);

    if (!dev) {
        app.set('trust proxy', 1);
    }

    app.useGlobalFilters(new DbFilter());

    app.setGlobalPrefix('api');

    const origins = dev

        ? [
            process.env.FRONT_URL || 'http://localhost:5173',
            'http://localhost:5173',
            'http://127.0.0.1:5173',
            'http://localhost:5174',
            'http://127.0.0.1:5174'
        ]

        : [
            new URL(process.env.FRONT_URL!).origin
        ];

    app.enableCors({

        origin: origins,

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

        credentials: false
    });

    app.useGlobalPipes(

        new ValidationPipe({

            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true

        })
    );

    if (dev && process.env.IMAGE_MODE === 'local') {

        await mkdir('uploads/productos', {
            recursive: true
        });

        app.useStaticAssets(resolve('uploads/productos'), {

            prefix: '/uploads/productos/',

            setHeaders: res => {

                res.setHeader(
                    'X-Content-Type-Options',
                    'nosniff'
                );
            }
        });
    }

    if (dev || process.env.SWAGGER_ENABLED === 'true') {

        const config = new DocumentBuilder()

            .setTitle('El Rincón de la Ropa')
            .setDescription('API REST del sistema comercial')
            .setVersion('1.0')
            .addBearerAuth()
            .build();

        const doc = SwaggerModule.createDocument(app, config);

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
    }

    await seed(app.get(DatabaseService));

    const port = Number(process.env.PORT || 3001);
const host = process.env.HOST ?? (
    dev ? '127.0.0.1' : '0.0.0.0'
);

await app.listen(port, host);

    Logger.log(`Servidor iniciado en ${host}:${port}`);

}

bootstrap().catch(error => {

    Logger.error(error.message);

    process.exit(1);

});