import 'dotenv/config';
export function required(k: string): string { const v = process.env[k]; if (!v?.trim())
    throw new Error(`Falta ${k} en .env`); return v; }
export const dev = process.env.NODE_ENV !== 'production';
export function validarEntorno() {
    if (required('JWT_SECRET').length < 32)
        throw new Error('JWT_SECRET debe tener al menos 32 caracteres');
    required('DB_PASSWORD');
    for (const [key, allowed] of Object.entries({ CAPTCHA_MODE: ['local', 'turnstile'], IMAGE_MODE: ['local', 'cloudinary'], MAIL_MODE: ['console', 'brevo'] }))
        if (!allowed.includes(required(key)))
            throw new Error(`Modo invalido: ${key}`);
    if (process.env.CAPTCHA_MODE === 'turnstile') {
        required('TURNSTILE_SECRET_KEY');
        required('TURNSTILE_HOSTNAME');
    }
    if (process.env.IMAGE_MODE === 'cloudinary')
        for (const k of ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'])
            required(k);
    if (process.env.MAIL_MODE === 'brevo')
        for (const k of ['BREVO_API_KEY', 'BREVO_FROM_MAIL'])
            required(k);
    if (!dev)
        throw new Error('Esta entrega es exclusivamente local; falta preparar migraciones, HTTPS y almacenamiento privado persistente para producción.');
}
