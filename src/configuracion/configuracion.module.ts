
import {
    Module,
    Controller,
    Get,
    Put,
    Body
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service';
import { Configuracion } from './configuracion.entity';
import { tarifas } from './tarifas';
import { Roles, Publico } from '../common/seguridad';
import { obj, money, text } from '../common/validar';

@Controller('configuracion')
class ConfiguracionController {

    constructor(private db: DatabaseService) {}

    // Obtener la configuración de la tienda
    @Publico()
    @Get()
    async get() {

        const row = await this.db.em.findOneBy(
            Configuracion,
            { clave: 'tienda' }
        );

        return {
            ...(row?.valor || {
                tarifas,
                direccion: 'La Paz, Bolivia'
            }),
            qr: process.env.QR_IMAGE_URL || null
        };
    }

    // Actualizar la configuración de la tienda
    @Roles('admin')
    @Put()
    editar(@Body() input: unknown) {

        const b = obj(input);
        const t = obj(b.tarifas);

        const values = Object.fromEntries(
            Object.keys(tarifas).map(
                k => [k, money(t[k]) / 100]
            )
        );

        return this.db.write(async (em) => {

            await em.save(Configuracion, {
                clave: 'tienda',
                valor: {
                    tarifas: values,
                    direccion: text(
                        b.direccion,
                        'Dirección',
                        300
                    )
                }
            });

            return {
                mensaje: 'Configuración guardada'
            };
        });
    }
}

@Module({
    controllers: [ConfiguracionController]
})
export class ConfiguracionModule {}
