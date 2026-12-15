import { Module, Controller, Get } from '@nestjs/common';
import { CaptchaService } from './captcha.service';
import { Publico } from '../common/seguridad';
@Controller('captcha')
class CaptchaController {
    constructor(private s: CaptchaService) { }
    @Publico()
    @Get()
    crear() { return this.s.crear(); }
}
@Module({ controllers: [CaptchaController], providers: [CaptchaService], exports: [CaptchaService] })
export class CaptchaModule {
}
