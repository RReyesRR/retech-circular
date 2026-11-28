# ReTech Circular

Plataforma pública de re-commerce de tecnología corporativa reacondicionada en Colombia.
Next.js (App Router) + TypeScript + Tailwind CSS + Supabase. Se despliega en Vercel con HTTPS.

## Funcionalidades
- Registro B2C (Estudiante / Profesional) y B2B (Empresa) con Supabase Auth y tabla `profiles`.
- Catálogo desde Supabase con filtros: Todos, Compra Directa y Subastas B2B.
- Pasaporte Digital del Producto (DPP) con salud de batería, horas de uso, bitácora, CO₂ evitado y QR dinámico.
- Subastas con puja en vivo (Supabase Realtime + sondeo cada 15 s). La puja debe superar el precio actual y requiere sesión.
- Carrito persistente en `localStorage`.
- Checkout con 10 % de descuento automático para estudiantes, envío nacional (+$15.000) o recogida en Cartagena, y pago con tarjeta de prueba o transferencia B2B / PSE.
- Comprobante y Certificado de Impacto Ambiental (ESG) imprimible, que se puede compartir por WhatsApp.
- Páginas legales: Ley 1581 de 2012, Ley 1480 de 2011 y política de cookies. GA4 con consentimiento.

## Puesta en marcha local
1. `npm install`
2. En Supabase, ejecuta `supabase/schema.sql` en el **SQL Editor**.
3. Copia `.env.example` como `.env.local` y completa las variables.
4. `npm run dev` y abre http://localhost:3000

## Variables de entorno
| Variable | Obligatoria | Descripción |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Sí | URL del proyecto de Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sí | Clave pública anon |
| `NEXT_PUBLIC_GA_ID` | No | ID de Google Analytics 4 (G-XXXX) |
| `NEXT_PUBLIC_SITE_URL` | No | URL pública final, para SEO y sitemap |

## Despliegue en producción
1. **Supabase Auth:** en *Authentication → Providers → Email*, desactiva *Confirm email*.
2. **Variables de entorno:** configúralas en `.env.local` y en *Vercel → Project Settings → Environment Variables*.
3. **Dominio público:** copia la URL de Vercel (`https://...vercel.app`) en *Supabase → Authentication → URL Configuration* (*Site URL* y *Redirect URLs*).

## Datos de la empresa
El NIT, la dirección, el contacto y los datos bancarios para transferencias están en `src/config/site.ts`.
El número de cuenta bancaria es de ejemplo. **Reemplázalo antes de recibir pagos reales.**
