# API REST (prefijo /api)
JWT: `Authorization: Bearer TOKEN`. Cuerpos JSON salvo multipart. Usar UUID reales de las respuestas. `GET /captcha` público. `POST /auth/login`, `/auth/registro` requieren `cf-turnstile-response` con token. `POST /auth/recuperar`, `/auth/restablecer`, `/auth/fortaleza` públicos. `GET /auth/perfil`, `POST /auth/logout` autenticados.

| Ruta | Método | Acceso / datos |
|---|---|---|
| /categorias, /marcas | GET | público, activos |
| /categorias/gestion, /marcas/gestion | GET | admin, todos |
| /categorias, /marcas, /proveedores, /clientes | POST | admin; clientes también vendedor. nombre, correo/telefono opcionales según módulo |
| mismos /:id | PUT, DELETE | editar o desactivar |
| mismos /:id/restaurar | PATCH | restaurar |
| /proveedores, /clientes | GET | admin; clientes también vendedor |
| /productos | GET | público |
| /productos/:id | GET | público |
| /productos/gestion | GET | admin/vendedor |
| /productos | POST | admin: nombre,categoriaId,marcaId,proveedorId opcional,publico,precio,descripcion |
| /productos/:id | PUT,DELETE | admin |
| /productos/:id/restaurar | PATCH | admin |
| /productos/:id/imagen | POST | admin, multipart archivo |
| /variantes | GET,POST | personal lee, admin crea: productoId,sku,talla,color,stock |
| /variantes/:id | PUT,DELETE | admin; stock se ajusta solo con inventario |
| /variantes/:id/restaurar | PATCH | admin |
| /inventario | GET | personal |
| /inventario/movimientos | GET | admin |
| /inventario/ajuste | POST | admin: varianteId,cantidad (entero con signo),motivo |
| /pedidos | GET,POST | GET personal o cliente propietario; POST cliente multipart |
| /pedidos/:id/avanzar | PATCH | personal: empresa y guia cuando se despacha envío |
| /pagos | GET | admin |
| /pagos/:id/comprobante | GET | admin, descarga privada |
| /pagos/:id/decision | PATCH | admin: aprobado booleano, motivo si rechazo |
| /ventas | GET,POST | personal: clienteId,cart |
| /envios | GET | personal |
| /notificaciones | GET | autenticados, según destinatario |
| /notificaciones/:id/leida | PATCH | autenticados |
| /usuarios | GET,POST | admin: nombre,correo,clave,rol admin/vendedor,telefono opcional |
| /usuarios/:id/estado | PATCH | admin: activo booleano |
| /usuarios/mi/perfil | PATCH | autenticado: nombre,telefono |
| /roles | GET | admin |
| /logs | GET | admin, evento opcional |
| /dashboard | GET | personal |
| /reportes/ventas, /reportes/inventario, /reportes/pedidos | GET | admin, PDF |
| /configuracion | GET,PUT | lectura pública; admin edita direccion y objeto tarifas con nueve departamentos |

Ejemplo POST /productos: `{"nombre":"Polera","categoriaId":"UUID_CATEGORIA","marcaId":"UUID_MARCA","publico":"Unisex","precio":89}`. Ejemplo POST /variantes: `{"productoId":"UUID_PRODUCTO","sku":"RIN-001","talla":"M","color":"Negro","stock":10}`.

POST /pedidos: multipart `archivo` (imagen o PDF) y `datos` (texto JSON):
```json
{"cart":[{"productId":"UUID_PRODUCTO","variantId":"UUID_VARIANTE","quantity":2}],"delivery":{"tipo":"envio","departamento":"Santa Cruz","municipio":"Santa Cruz de la Sierra","direccion":"Agencia de recojo","nombre":"Cliente ficticio","telefono":"70000000"},"reference":"DEMO-123"}
```
Para retiro `tipo: retiro`, nombre y teléfono; no requiere municipio/dirección. Las tarifas y los precios se calculan en servidor, no se aceptan los totales del cliente. Para aprobar usar ID del **pago**, no del pedido. Rechazo libera stock, aprobación crea venta; no se puede decidir dos veces. Solo admin confirma después de verificar su banco. `reviewUntil` no se usa en esta versión. IDs de pedido visibles se abrevían para presentación; usar UUID completo para operar.

Códigos: 400 datos inválidos, 401 sesión/credenciales, 403 permisos/CAPTCHA, 404 inexistente, 409 conflicto, 429 límite/bloqueo, 503 proveedor externo no disponible. Swagger documenta rutas, DTO de autenticación y formularios de archivo; los demás cuerpos se especifican aquí porque se validan manualmente.
