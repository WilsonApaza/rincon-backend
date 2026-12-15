import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { entities } from './entities';
import { DatabaseService } from './database.service';
import { required } from '../config/entorno';

@Global()
@Module({

    imports: [

        TypeOrmModule.forRootAsync({

            useFactory: () => ({

                type: 'postgres',

                ...(process.env.DATABASE_URL

                    ? {
                        url: process.env.DATABASE_URL,

                        ssl: {
                            rejectUnauthorized: true
                        }
                    }

                    : {
                        host: process.env.DB_HOST || 'localhost',
                        port: Number(process.env.DB_PORT || 5432),
                        username: process.env.DB_USER || 'postgres',
                        password: required('DB_PASSWORD'),
                        database: process.env.DB_NAME || 'rincon_ropa'
                    }
                ),

                entities,

                synchronize: process.env.DB_SYNC === 'true',

                logging: false,

                extra: {
                    max: 5,
                    connectionTimeoutMillis: 15000
                }
            })
        })
    ],

    providers: [DatabaseService],

    exports: [DatabaseService]
})
export class DatabaseModule {}