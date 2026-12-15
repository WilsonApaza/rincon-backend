import { Injectable, CanActivate, ExecutionContext, HttpException } from '@nestjs/common';
@Injectable()
export class LimiteGuard implements CanActivate {
    private buckets = new Map<string, {
        count: number;
        until: number;
    }>();
    canActivate(c: ExecutionContext) { const req = c.switchToHttp().getRequest(); const now = Date.now(); if (this.buckets.size > 2000)
        for (const [key, b] of this.buckets)
            if (b.until <= now)
                this.buckets.delete(key); if (this.buckets.size > 10000)
        throw new HttpException('Intente más tarde', 429); const key = String(req.ip); const b = this.buckets.get(key); if (!b || b.until <= now)
        this.buckets.set(key, { count: 1, until: now + 60000 });
    else if (++b.count > 180)
        throw new HttpException('Demasiadas solicitudes', 429); return true; }
}
