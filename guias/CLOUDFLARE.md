# Cloudflare Turnstile
1. Entrar a https://dash.cloudflare.com/ y crear una cuenta. Buscar Turnstile, añadir un widget Managed y permitir `localhost` como hostname para desarrollo (no añadir protocolo ni puerto). Si usas 127.0.0.1, debes autorizarlo y configurar el backend para ese hostname.
2. Copiar Site Key y Secret Key. En `backend/.env`:
```
CAPTCHA_MODE=turnstile
TURNSTILE_SECRET_KEY=TU_SECRET_KEY
TURNSTILE_HOSTNAME=localhost
```
3. Solo en frontend: `VITE_TURNSTILE_SITE_KEY=TU_SITE_KEY`. El frontend V2 todavía no está conectado. Se incluye `guias/turnstile-prueba.html` para probar sin modificar V2. Copia el HTML a `public/turnstile-prueba.html` del frontend V2, reemplaza el marcador SITE_KEY, ejecuta Vite y abre http://localhost:5173/turnstile-prueba.html. Selecciona acción login y genera token. La página puede llamar directamente a la API local. Usa credenciales ficticias. Para registro, cambia acción a registro (el backend valida hostname y action). Cada intento consume el token. Reiniciar NestJS después de editar .env.
4. Si falla: revisar dominio, action, clave, token vencido/reutilizado y conexión a internet. GET /api/captcha devuelve modo turnstile. Para volver a la prueba offline, CAPTCHA_MODE=local.
Código: `src/captcha/captcha.service.ts` y `src/auth/auth.controller.ts`. Documentación: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/ y https://developers.cloudflare.com/turnstile/additional-configuration/hostname-management/ . No usar claves dummy en este modo estricto sin adaptar hostname/action; nunca en producción.
