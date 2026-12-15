
import { Injectable, Logger } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'node:crypto';

@Injectable()
export class WhatsappService {

    private readonly logger = new Logger(WhatsappService.name);

    verifyWebhook(
        mode: unknown,
        token: unknown,
        challenge: unknown
    ): string | null {

        const expected = process.env.WHATSAPP_VERIFY_TOKEN;

        if (
            !expected ||
            mode !== 'subscribe' ||
            typeof token !== 'string' ||
            typeof challenge !== 'string'
        ) {
            return null;
        }

        const received = Buffer.from(token);
        const saved = Buffer.from(expected);

        if (
            received.length !== saved.length ||
            !timingSafeEqual(received, saved)
        ) {
            return null;
        }

        return challenge;
    }

    verifySignature(
        rawBody: Buffer | undefined,
        signature: string | string[] | undefined
    ): boolean {

        const secret = process.env.META_APP_SECRET;

        if (
            !secret ||
            !Buffer.isBuffer(rawBody) ||
            typeof signature !== 'string' ||
            !signature.startsWith('sha256=')
        ) {
            return false;
        }

        const received = signature.slice(7);

        if (!/^[a-f0-9]{64}$/i.test(received)) {
            return false;
        }

        const expected = createHmac('sha256', secret)
            .update(rawBody)
            .digest();

        const actual = Buffer.from(received, 'hex');

        return (
            actual.length === expected.length &&
            timingSafeEqual(actual, expected)
        );
    }

    processWebhook(payload: unknown): void {

        if (
            !payload ||
            typeof payload !== 'object' ||
            !Array.isArray((payload as any).entry)
        ) {
            this.logger.warn('Webhook recibido sin entradas válidas.');
            return;
        }

        for (const entry of (payload as any).entry) {

            if (!Array.isArray(entry?.changes)) continue;

            for (const change of entry.changes) {

                const value = change?.value;

                if (Array.isArray(value?.messages)) {

                    for (const message of value.messages) {

                        this.logger.log(
                            `Mensaje recibido: tipo=${String(message.type || 'desconocido')}, id=${String(message.id || 'sin-id')}`
                        );

                    }
                }

                if (Array.isArray(value?.statuses)) {

                    for (const status of value.statuses) {

                        this.logger.log(
                            `Estado de mensaje: ${String(status.status || 'desconocido')}`
                        );

                    }
                }
            }
        }
    }
}
