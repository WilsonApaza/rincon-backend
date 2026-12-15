
import { Injectable, Logger } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'node:crypto';

@Injectable()
export class WhatsappService {

    private readonly logger = new Logger(WhatsappService.name);

    private processed = new Set<string>();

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

    private async sendText(
        to: string,
        message: string
    ): Promise<void> {

        const token = process.env.WHATSAPP_ACCESS_TOKEN;
        const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
        const version = process.env.WHATSAPP_API_VERSION || 'v27.0';

        if (!token || !phoneId) {
            this.logger.error('Faltan credenciales de WhatsApp.');
            return;
        }

        if (!/^v\d+\.\d+$/.test(version)) {
            this.logger.error('Versión de Graph API inválida.');
            return;
        }

        const recipient = to.replace(/\D/g, '');

        if (!/^\d{8,15}$/.test(recipient)) {
            this.logger.warn('Número destinatario inválido.');
            return;
        }

        try {

            const response = await fetch(
                `https://graph.facebook.com/${version}/${phoneId}/messages`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        messaging_product: 'whatsapp',
                        recipient_type: 'individual',
                        to: recipient,
                        type: 'text',
                        text: {
                            preview_url: false,
                            body: message
                        }
                    })
                }
            );

            const data: any = await response.json();

            if (!response.ok) {
                this.logger.error(
                    `Error enviando WhatsApp: ${JSON.stringify(data.error || data)}`
                );
                return;
            }

            this.logger.log(
                `Respuesta enviada correctamente. ID: ${data.messages?.[0]?.id || 'sin-id'}`
            );

        } catch (error) {

            this.logger.error(
                `Error de conexión con WhatsApp: ${String(error)}`
            );

        }
    }

    async processWebhook(payload: unknown): Promise<void> {

        if (
            !payload ||
            typeof payload !== 'object' ||
            !Array.isArray((payload as any).entry)
        ) {
            this.logger.warn('Webhook sin entradas válidas.');
            return;
        }

        for (const entry of (payload as any).entry) {

            for (const change of entry?.changes || []) {

                const value = change?.value;

                if (!Array.isArray(value?.messages)) continue;

                for (const message of value.messages) {

                    const id = message.id;

                    if (
                        typeof id !== 'string' ||
                        this.processed.has(id)
                    ) {
                        continue;
                    }

                    this.processed.add(id);

                    if (this.processed.size > 5000) {
                        const first = this.processed.values().next().value;
                        if (first) this.processed.delete(first);
                    }

                    this.logger.log(
                        `Mensaje recibido: tipo=${message.type}, id=${id}`
                    );

                    if (
                        message.type !== 'text' ||
                        typeof message.from !== 'string'
                    ) {
                        continue;
                    }

                    const reply =
                        '¡Hola! 👋 Bienvenido a El Rincón de la Ropa. Soy nuestro asistente virtual. ¿En qué puedo ayudarte?';

                    await this.sendText(message.from, reply);
                }
            }
        }
    }
}
