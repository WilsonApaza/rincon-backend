
import {
    Injectable,
    ServiceUnavailableException,
    Logger
} from '@nestjs/common';

import { required } from '../config/entorno';

@Injectable()
export class CorreoService {

    private readonly logger = new Logger(CorreoService.name);

    async enviarCodigo(correo: string, codigo: string) {

        const modo = process.env.MAIL_MODE;

        this.logger.log(`Modo de correo: ${modo}`);

        // Modo de desarrollo
        if (modo === 'console') {
            this.logger.warn(
                `SOLO DESARROLLO: ${correo} código ${codigo}`
            );
            return;
        }

        try {

            const apiKey = required('BREVO_API_KEY');
            const remitente = required('BREVO_FROM_MAIL');

            this.logger.log('Iniciando envío mediante Brevo');
            this.logger.log(`Remitente: ${remitente}`);
            this.logger.log(`Destinatario: ${correo}`);

            const respuesta = await fetch(
                'https://api.brevo.com/v3/smtp/email',
                {
                    method: 'POST',

                    headers: {
                        'api-key': apiKey,
                        'Content-Type': 'application/json',
                        accept: 'application/json'
                    },

                    body: JSON.stringify({
                        sender: {
                            name: process.env.BREVO_FROM_NAME
                                || 'El Rincón de la Ropa',
                            email: remitente
                        },

                        to: [
                            { email: correo }
                        ],

                        subject: 'Recuperar contraseña',

                        textContent:
                            `Tu código es ${codigo}. ` +
                            'Vence en 5 minutos. ' +
                            'Si no lo solicitaste, ignora este correo.'
                    }),

                    signal: AbortSignal.timeout(10000)
                }
            );

            const resultado = await respuesta.text();

            this.logger.log(
                `Estado HTTP de Brevo: ${respuesta.status}`
            );

            if (!respuesta.ok) {
                this.logger.error(
                    `Respuesta de Brevo: ${resultado}`
                );

                throw new Error(
                    `Brevo devolvió HTTP ${respuesta.status}`
                );
            }

            this.logger.log(
                'Correo aceptado correctamente por Brevo'
            );

            this.logger.log(`Respuesta: ${resultado}`);

        } catch (error) {

            this.logger.error(
                error instanceof Error
                    ? error.message
                    : String(error)
            );

            throw new ServiceUnavailableException(
                'No se pudo enviar el correo'
            );
        }
    }
}
