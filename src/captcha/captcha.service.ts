import { Injectable, ForbiddenException, ServiceUnavailableException } from '@nestjs/common';
import { randomInt, createHmac, timingSafeEqual } from 'node:crypto';
import { DatabaseService } from '../database/database.service';
import { Captcha } from './captcha.entity';
import { required } from '../config/entorno';
@Injectable()
export class CaptchaService {
    constructor(private db: DatabaseService) { }
    private digest(s: string) { return createHmac('sha256', required('JWT_SECRET')).update('captcha:' + s).digest('hex'); }
    async crear() { if (process.env.CAPTCHA_MODE !== 'local')
        return { modo: 'turnstile' }; const a = randomInt(1, 15), b = randomInt(1, 15); const row = await this.db.em.save(Captcha, { respuesta: this.digest(String(a + b)), vence: new Date(Date.now() + 120000) }); await this.db.em.createQueryBuilder().delete().from(Captcha).where('vence < NOW()').execute(); return { modo: 'local', id: row.id, pregunta: `${a} + ${b}` }; }
    async verificar(token: string, ip: string, action: string) {
        if (process.env.CAPTCHA_MODE === 'turnstile') {
            if (!token || token.length > 2048)
                throw new ForbiddenException('CAPTCHA requerido');
            let data: any;
            try {
                const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: new URLSearchParams({ secret: required('TURNSTILE_SECRET_KEY'), response: token, remoteip: ip }), signal: AbortSignal.timeout(8000) });
                if (!r.ok)
                    throw Error();
                data = await r.json();
            }
            catch {
                throw new ServiceUnavailableException('CAPTCHA no disponible');
            }
            if (!data.success || data.hostname !== required('TURNSTILE_HOSTNAME') || data.action !== action)
                throw new ForbiddenException('CAPTCHA inválido');
            return;
        }
        const [id, res] = String(token || '').split(':');
        if (!/^[0-9a-f-]{36}$/i.test(id || '') || !/^\d{1,3}$/.test(res || ''))
            throw new ForbiddenException('CAPTCHA inválido');
        const ok = await this.db.write(async (em) => { const row = await em.findOneBy(Captcha, { id }); if (!row)
            return false; await em.delete(Captcha, id); return row.vence.getTime() > Date.now() && timingSafeEqual(Buffer.from(row.respuesta), Buffer.from(this.digest(res))); });
        if (!ok)
            throw new ForbiddenException('CAPTCHA inválido');
    }
}
