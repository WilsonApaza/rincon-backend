import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { CaptchaModule } from '../captcha/captcha.module';
import { CorreoModule } from '../correo/correo.module';
@Module({ imports: [CaptchaModule, CorreoModule], controllers: [AuthController], providers: [AuthService] })
export class AuthModule {
}
