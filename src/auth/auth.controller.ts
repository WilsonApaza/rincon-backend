import { Controller, Post, Get, Body, Req, Headers } from '@nestjs/common';
import { ApiTags, ApiHeader } from '@nestjs/swagger';
import { Request } from 'express';
import { Publico, Roles, Actual, Actor } from '../common/seguridad';
import { CaptchaService } from '../captcha/captcha.service';
import { AuthService } from './auth.service';
import { LoginDto, RegistroDto, RecuperarDto, RestablecerDto } from './auth.dto';
import { fortaleza } from './clave';
@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor(private auth: AuthService, private captcha: CaptchaService) { }
    @Publico()
    @Post('login')
    @ApiHeader({ name: 'cf-turnstile-response', required: true })
    async login(
    @Body()
    d: LoginDto, 
    @Headers('cf-turnstile-response')
    token: string, 
    @Req()
    req: Request) { await this.captcha.verificar(token, req.ip || '', 'login'); return this.auth.login(d, req.ip || '', req.get('user-agent') || ''); }
    @Publico()
    @Post('registro')
    @ApiHeader({ name: 'cf-turnstile-response', required: true })
    async registro(
    @Body()
    d: RegistroDto, 
    @Headers('cf-turnstile-response')
    token: string, 
    @Req()
    req: Request) { await this.captcha.verificar(token, req.ip || '', 'registro'); return this.auth.registrar(d); }
    @Publico()
    @Post('recuperar')
    recuperar(
    @Body()
    d: RecuperarDto) { return this.auth.recuperar(d.correo); }
    @Publico()
    @Post('restablecer')
    restablecer(
    @Body()
    d: RestablecerDto) { return this.auth.restablecer(d); }
    @Roles('admin', 'vendedor', 'cliente')
    @Post('logout')
    logout(
    @Actual()
    a: Actor, 
    @Req()
    req: Request) { return this.auth.logout(a, req.ip || '', req.get('user-agent') || ''); }
    @Roles('admin', 'vendedor', 'cliente')
    @Get('perfil')
    perfil(
    @Actual()
    a: Actor) { return { id: a.id, nombre: a.nombre, correo: a.correo, rol: a.rol }; }
    @Publico()
    @Post('fortaleza')
    fuerza(
    @Body('clave')
    c: string) { return { fortaleza: fortaleza(c) }; }
}
