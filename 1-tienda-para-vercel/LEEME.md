# Smartbag: tienda con Checkout Pro de Mercado Pago

Esta carpeta es tu tienda completa: la página (`index.html`) y un servidor chico (`api/`) que cobra con Mercado Pago y verifica cada pago antes de mostrar el ticket.

Se sube gratis a **Vercel**. No hace falta instalar nada en tu compu.

## Qué hace cada archivo

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La tienda: producto, packs, checkout, reseñas y ticket de pago. |
| `api/crear-pago.js` | Crea el pago en Mercado Pago con el precio correcto y manda al cliente a pagar. |
| `api/verificar-pago.js` | Cuando el cliente vuelve, le pregunta a Mercado Pago si el pago está aprobado. Recién ahí aparece el ticket. |
| `api/webhook.js` | Mercado Pago avisa acá cada pago, aunque el cliente cierre la página. Queda anotado en los Logs de Vercel con los datos de envío. |
| `lib/precios.js` | Los precios que se cobran. Si los cambiás, cambialos también en `CONFIG.packs` de `index.html`. |
| `.env.example` | Los nombres de las 2 claves que tenés que cargar en Vercel. |

## Paso 1: sacar tu Access Token de Mercado Pago

1. Entrá a **mercadopago.com.ar/developers** con tu cuenta de Mercado Pago.
2. Tocá **Tus integraciones** y luego **Crear aplicación**. Ponele "Smartbag", elegí **Pagos online**, después **Checkout Pro**.
3. Dentro de la aplicación vas a ver dos juegos de credenciales:
   - **Credenciales de prueba**: para probar sin plata real.
   - **Credenciales de producción**: para cobrar de verdad (puede pedirte completar datos del negocio).
4. Copiá el **Access Token** (empieza con `APP_USR-`). **No lo compartas con nadie** ni lo pegues en `index.html`: es la llave de tu cuenta.

## Paso 2: subir la tienda a Vercel

1. Creá una cuenta gratis en **vercel.com** (podés entrar con tu mail o con GitHub).
2. La forma más simple: creá un repositorio en **github.com**, subí esta carpeta con "Add file → Upload files" y en Vercel tocá **Add New → Project** e importá ese repositorio.
   - Otra opción, si instalás Node.js: en esta carpeta ejecutá `npx vercel` y seguí las preguntas.
3. Antes de tocar **Deploy**, abrí **Environment Variables** y cargá:
   - `MP_ACCESS_TOKEN` = tu Access Token (primero el de **prueba**).
   - `SITE_URL` = la dirección de tu tienda, por ejemplo `https://smartbag.vercel.app` (si todavía no la sabés, cargala después y volvé a desplegar).
4. Tocá **Deploy**. En un minuto tenés la tienda online.

## Paso 3: avisos automáticos (webhook)

En tu aplicación de Mercado Pago, entrá a **Webhooks → Configurar notificaciones**:
- URL: `https://TU-TIENDA.vercel.app/api/webhook`
- Evento: **Pagos**

Los pagos aprobados quedan registrados en Vercel → tu proyecto → **Logs**, con número de pedido, monto y datos de envío.

## Paso 4: probar antes de cobrar de verdad

1. Con el Access Token de **prueba**, hacé una compra en tu tienda.
2. Pagá con una **tarjeta de prueba** de Mercado Pago (están en la documentación de Checkout Pro, sección "Tarjetas de prueba") y con un **usuario comprador de prueba**.
3. Tenés que volver a tu tienda y ver el ticket con confeti.
4. Si todo anda, en Vercel cambiá `MP_ACCESS_TOKEN` por el de **producción** y volvé a desplegar (Deployments → ⋯ → Redeploy).

## Cómo te enterás de cada venta

- **Mercado Pago**: te avisa cada cobro en la app y por mail. Ahí ves nombre, email, DNI y dirección del comprador.
- **WhatsApp**: en el ticket, el cliente tiene un botón que te manda el pedido con todos los datos de envío.
- **Vercel Logs**: el webhook deja anotado cada pago aprobado.

**Despachá solo cuando el pago figure aprobado en tu cuenta de Mercado Pago.**

## Para ver el ticket sin pagar

Agregá `#pago-aprobado` al final de la dirección de tu tienda. Muestra un ticket de prueba.

## Si algo falla

- *"No pudimos conectar con el servidor de pagos"*: revisá que `MP_ACCESS_TOKEN` esté cargado en Vercel y que hayas vuelto a desplegar después de cargarlo.
- *Mercado Pago dice "Algo salió mal" al terminar*: revisá que `SITE_URL` sea tu dirección real con `https://` y sin barra final.
- En Vercel → Logs ves el error exacto que devolvió Mercado Pago.
