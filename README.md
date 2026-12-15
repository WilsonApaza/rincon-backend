# El Rincón de la Ropa — Backend local

Implementación original de referencia académica inspirada en las ramas `deploy_test`, `captcha`, `recovery_pass_2`, `bloqueo_auth`, `imagenes_y_reportes` y las guías del bundle `auxiliatura-completa.bundle`. No se fusionaron ni copiaron los módulos de hotel. Se excluyen arrays, Docker, K8s, deploy operativo, WhatsApp y agente.

## Instalación (Windows CMD)
1. Instalar Node.js 22 LTS, PostgreSQL y pgAdmin 4. Abrir pgAdmin, conectar al servidor, abrir Query Tool sobre la base `postgres` y ejecutar `CREATE DATABASE rincon_ropa;` (una sola vez).
2. Abrir la carpeta `rincon-backend` en VS Code. En CMD:
   ```cmd
   copy .env.example .env
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
3. Editar `.env`: `DB_PASSWORD` con tu contraseña real de PostgreSQL, `JWT_SECRET` con el valor generado. Mantener `CAPTCHA_MODE=local`, `IMAGE_MODE=local`, `MAIL_MODE=console`, `DEMO_SEED=true` y `DB_SYNC=true` inicialmente. No publicar el `.env`.
4. Ejecutar:
   ```cmd
   npm install
   npm run build
   npm test
   npm run start:dev
   ```
5. Abrir http://localhost:3001/docs (Swagger). API: http://localhost:3001/api. Escucha solo en 127.0.0.1; no es un servidor de producción. El backend crea las tablas mediante TypeORM y datos de ejemplo si la tabla usuarios está vacía.
6. En otra terminal, con el servidor activo, `npm run test:api`. Esta prueba requiere los tres usuarios ficticios y CAPTCHA local. Crea registros nuevos con identificadores aleatorios. No ejecutar en una base con datos reales.

## Cuentas de prueba
- admin@rincon.local / RinconAdmin2026! / acceso `personal`
- vendedor@rincon.local / RinconVentas2026! / acceso `personal`
- valeria@example.com / RinconCliente2026! / acceso `cliente`

## Probar Swagger
GET /api/captcha devuelve id y una suma. Copia `id:resultado` en el header `cf-turnstile-response` de POST /api/auth/login. Cada intento necesita un CAPTCHA nuevo. En el JSON utiliza `correo`, `clave` y `acceso`. Copia `accessToken` y utiliza Authorize (solo el token, sin escribir Bearer). Para probar otra cuenta repite login y Authorize. POST /api/auth/logout revoca la sesión. GET /api/logs como admin registra IP observada por NestJS, user-agent y fecha/hora. El navegador se deduce del user-agent; no se usa una IP externa falsa. Los errores de login 401 y bloqueo 429 tras el tercer intento se prueban con una cuenta de prueba adicional.

## Guías
- `guias/CLOUDFLARE.md`, `guias/CLOUDINARY.md`, `guias/BREVO.md`: activación independiente.
- `guias/API.md`: contrato y ejemplos para Swagger/Axios.
- `guias/INTEGRACION.md`: diferencias con React V2 y pasos futuros.
- `GUIA-DE-MODIFICACIONES.md`: archivos principales.

## Límites de esta entrega
Código local, no producción. No se ha ejecutado la compilación de NestJS ni las pruebas con PostgreSQL en el entorno de generación: DNS del registro npm no disponible y PostgreSQL no instalado. Se verificó sintaxis TypeScript sin resolver tipos de dependencias. Los tests se incluyen para ejecutarlos localmente; no se afirma que hayan pasado. Swagger sí está configurado, Scalar se difiere (solo se exige uno). Los permisos son fijos por rol, no editor dinámico. No hay reserva automática de 30 minutos ni cron de expiración: se descuenta al recibir comprobante, se libera al rechazar. No se comprueba el banco automáticamente. No se ha conectado el frontend; sus datos locales no se migran automáticamente. Las relaciones del catálogo son FK; pedidos/ventas conservan líneas y datos de entrega en JSONB para preservar la compra. Faltan migraciones, paginación general, políticas de retención de archivos, almacenamiento privado persistente y pruebas de seguridad/producción. Las fotos reemplazadas no se eliminan automáticamente. Los avisos se consultan por API (sin websocket). Las tarifas son ficticias. No utilizar para cobros reales.
