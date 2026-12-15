# Cloudinary
1. Crear cuenta en https://cloudinary.com/ y abrir Console. En Settings > API Keys localizar Cloud Name, API Key y API Secret del entorno. Se requieren permisos de administración de claves.
2. Editar `.env` del backend y reiniciar:
```
IMAGE_MODE=cloudinary
CLOUDINARY_CLOUD_NAME=TU_CLOUD_NAME
CLOUDINARY_API_KEY=TU_API_KEY
CLOUDINARY_API_SECRET=TU_API_SECRET
CLOUDINARY_FOLDER=el_rincon_de_la_ropa
```
3. En Swagger entrar como admin, GET /api/productos/gestion, copiar id. POST /api/productos/{id}/imagen, campo `archivo`, PNG o JPG máximo 5 MB. Debe devolver `imagen` con URL HTTPS. Abrir la URL y comprobar en Cloudinary Media Library. GET /api/productos muestra la URL. No se necesitan upload presets públicos: el backend firma la petición con SDK.
4. Para trabajar offline volver a IMAGE_MODE=local. Las fotos anteriores siguen apuntando a su URL original. Los comprobantes privados nunca se envían a Cloudinary. Al reemplazar una foto, la anterior permanece hasta limpieza manual. No borrar una foto referenciada sin respaldo.
Código: `src/cloudinary/archivos.service.ts`, `src/productos/productos.controller.ts`. Documentación: https://cloudinary.com/documentation/developer_onboarding_faq_find_credentials y https://cloudinary.com/documentation/node_image_and_video_upload .
