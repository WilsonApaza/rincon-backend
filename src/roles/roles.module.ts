
import {
    Module,
    Controller,
    Get
} from '@nestjs/common';

import { Roles } from '../common/seguridad';

@Controller('roles')
class RolesController {

    @Roles('admin')
    @Get()
    listar() {

        return [

            {
                id: 'admin',
                nombre: 'Administrador',
                permisos: ['todos']
            },

            {
                id: 'vendedor',
                nombre: 'Vendedor',
                permisos: [
                    'dashboard',
                    'productos:leer',
                    'productos:crear',
                    'productos:editar',
                    'productos:imagen',
                    'variantes:leer',
                    'variantes:crear',
                    'variantes:editar',
                    'inventario:leer',
                    'clientes',
                    'ventas',
                    'pedidos',
                    'envios',
                    'notificaciones',
                    'perfil'
                ]
            },

            {
                id: 'cliente',
                nombre: 'Cliente',
                permisos: [
                    'compras',
                    'mis-pedidos',
                    'perfil'
                ]
            }

        ];
    }
}

@Module({
    controllers: [RolesController]
})
export class RolesModule {}
