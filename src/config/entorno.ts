import 'dotenv/config';

export function required(k: string): string {

    const v = process.env[k];

    if (!v?.trim()) {
        throw new Error(`Falta ${k} en las variables de entorno`);
    }

    return v;
}

export const dev = process.env.NODE_ENV !== 'production';

export function validarEntorno() {

    if (required('JWT_SECRET').length < 32) {

        throw new Error(
            'JWT_SECRET debe tener al menos 32 caracteres'
        );
    }

    if (!process.env.DATABASE_URL) {
        required('DB_PASSWORD');
    }

    const modos = {

        CAPTCHA_MODE: ['local', 'turnstile'],
        IMAGE_MODE: ['local', 'cloudinary'],
        MAIL_MODE: ['console', 'brevo']

    };

    for (const [key, allowed] of Object.entries(modos)) {

        if (!allowed.includes(required(key))) {
            throw new Error(`Modo inválido: ${key}`);
        }
    }

    if (process.env.CAPTCHA_MODE === 'turnstile') {

        required('TURNSTILE_SECRET_KEY');
        required('TURNSTILE_HOSTNAME');
    }

    if (process.env.IMAGE_MODE === 'cloudinary') {

        required('CLOUDINARY_CLOUD_NAME');
        required('CLOUDINARY_API_KEY');
        required('CLOUDINARY_API_SECRET');
    }

    if (process.env.MAIL_MODE === 'brevo') {

        required('BREVO_API_KEY');
        required('BREVO_FROM_MAIL');
    }

    if (!dev) {

        required('DATABASE_URL');

        const front = new URL(required('FRONT_URL'));

        if (front.protocol !== 'https:') {
            throw new Error('FRONT_URL debe utilizar HTTPS');
        }

        if (process.env.DEMO_SEED === 'true') {
            throw new Error('DEMO_SEED no permitido en producción');
        }

        if (process.env.CAPTCHA_MODE !== 'turnstile') {
            throw new Error('Turnstile obligatorio en producción');
        }

        if (process.env.IMAGE_MODE !== 'cloudinary') {
            throw new Error('Cloudinary obligatorio en producción');
        }

        if (process.env.MAIL_MODE !== 'brevo') {
            throw new Error('Brevo obligatorio en producción');
        }
    }
}