
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';

import { DatabaseModule } from './database/database.module';
import { AuthGuard } from './common/auth.guard';
import { LimiteGuard } from './common/limite.guard';
import { required } from './config/entorno';

import { AuthModule } from './auth/auth.module';
import { CaptchaModule } from './captcha/captcha.module';
import { CloudinaryModule } from './cloudinary/cloudinary.module';

import { UsuariosModule } from './usuarios/usuarios.module';
import { RolesModule } from './roles/roles.module';
import { ProductosModule } from './productos/productos.module';
import { CategoriaModule } from './categorias/categorias.module';
import { MarcaModule } from './marcas/marcas.module';
import { ProveedorModule } from './proveedores/proveedores.module';
import { ClienteModule } from './clientes/clientes.module';
import { VariantesModule } from './variantes/variantes.module';
import { InventarioModule } from './inventario/inventario.module';

import { PedidosModule } from './pedidos/pedidos.module';
import { PagosModule } from './pagos/pagos.module';
import { VentasModule } from './ventas/ventas.module';
import { EnviosModule } from './envios/envios.module';

import { NotificacionesModule } from './notificaciones/notificaciones.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ReportesModule } from './reportes/reportes.module';
import { LogsModule } from './logs/logs.module';
import { ConfiguracionModule } from './configuracion/configuracion.module';

import { WhatsappModule } from './whatsapp/whatsapp.module';

@Module({
    imports: [
        DatabaseModule,

        JwtModule.registerAsync({
            global: true,
            useFactory: () => ({
                secret: required('JWT_SECRET')
            })
        }),

        AuthModule,
        CaptchaModule,
        CloudinaryModule,

        UsuariosModule,
        RolesModule,
        ProductosModule,
        CategoriaModule,
        MarcaModule,
        ProveedorModule,
        ClienteModule,
        VariantesModule,
        InventarioModule,

        PedidosModule,
        PagosModule,
        VentasModule,
        EnviosModule,

        NotificacionesModule,
        DashboardModule,
        ReportesModule,
        LogsModule,
        ConfiguracionModule,

        WhatsappModule
    ],

    providers: [
        {
            provide: APP_GUARD,
            useClass: LimiteGuard
        },
        {
            provide: APP_GUARD,
            useClass: AuthGuard
        }
    ]
})
export class AppModule {}
