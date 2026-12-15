# Brevo
1. Crear cuenta en https://app.brevo.com/. En Senders, Domains & Dedicated IPs añadir un remitente y verificar su correo; autenticar dominio si lo exige la cuenta. En SMTP & API > API Keys generar una clave. No usar una contraseña SMTP como clave API.
2. Editar `.env` y reiniciar:
```
MAIL_MODE=brevo
BREVO_API_KEY=TU_API_KEY
BREVO_FROM_NAME=El Rincón de la Ropa
BREVO_FROM_MAIL=TU_CORREO_REMITENTE_VERIFICADO
```
3. Registrar un cliente con una dirección de correo tuya (no valeria@example.com, que es ficticia). En Swagger, POST /api/auth/recuperar con `{"correo":"tu-correo"}`. Revisa bandeja, spam y logs transaccionales de Brevo. El código dura 5 minutos. POST /api/auth/restablecer con `{"correo":"tu-correo","codigo":"123456","clave":"NuevaClave2026!"}` usando el código real. No existe paso separado de verificación: código y nueva clave se validan juntos. Tres intentos de código, reenvío limitado a 1/minuto. Las sesiones anteriores se revocan. La respuesta de recuperación es genérica para evitar enumerar cuentas; si el correo falla, revisar consola de Brevo.
4. Modo local: MAIL_MODE=console imprime el código en la terminal del backend, no lo envía al correo. No utilizar datos reales en ese modo.
Código: `src/correo/correo.service.ts`, `src/auth/auth.service.ts`. Documentación: https://developers.brevo.com/docs/send-a-transactional-email y https://developers.brevo.com/docs/getting-started-with-senders-and-domains .
