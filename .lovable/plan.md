# Plan: /brochureinteractivo1 — Landing de alta conversión

Crear una variante del brochure enfocada 100% en captar registros, con formulario multi-paso, notificación por email y redirección a `/gracias` con evento Lead de Meta Pixel.

## 1. Nueva ruta y página

- Crear `src/pages/Brochure1.tsx` copiando la estructura visual del brochure actual (`Landing3_1.tsx`) — hero, secciones de credibilidad, planes, expansión, video, etc. — pero reemplazando los CTAs por scroll al formulario o apertura de modal.
- Registrar la ruta en `src/App.tsx`:
  - `/brochureinteractivo1` → `Brochure1`
- Mantener estilo, colores y tipografía del proyecto (dark luxury, verde #1D9E75, dorado).

## 2. Formulario multi-paso (componente nuevo)

Crear `src/components/RegistroInversion.tsx` con:

- **Barra de progreso** (shadcn `Progress`) que avanza 33% → 66% → 100%.
- **Paso 1 — Monto de interés** (radio cards):
  - $312,000 – $500,000 MXN
  - $1,000,000 – $2,000,000 MXN
  - $2,000,000 – $5,000,000 MXN
  - Franquicia completa ($13.5M – $15M MXN)
- **Paso 2 — Experiencia previa** (radio cards):
  - CETES / banco
  - Bienes raíces
  - Negocio propio
  - Socio en franquicias
  - Restaurante propio
  - Pool de rentas
  - No he invertido (entiendo que es una inversión sujeta a desempeño buscando 22% anual)
- **Paso 3 — Datos de contacto**:
  - Nombre completo
  - Email
  - WhatsApp (10 dígitos MX)
- Validación con `zod` + `react-hook-form` por paso. Botones "Anterior" / "Siguiente" / "Enviar".

## 3. Envío del formulario

Al enviar:
1. Generar `event_id` (UUID) y guardar en `sessionStorage` para deduplicación en `/gracias`.
2. Insertar el lead en la tabla existente de Supabase (si la hay) o llamar la edge function `notify-lead` extendida.
3. Llamar la edge function `notify-lead` (ya existente) con `nombre`, `email`, `telefono`, `monto`, más dos campos nuevos: `experiencia` y `origen: 'brochureinteractivo1'`. Actualizar la plantilla HTML del correo para incluir esos campos.
4. Redirigir a `/gracias`.

## 4. Página /gracias

- `Gracias.tsx` ya dispara `trackFBEvent('Lead', ...)` con `event_id` de sessionStorage — se reutiliza.
- Añadir botón grande "Contactar por WhatsApp ahora" con `wa.me/525539989043` y mensaje pre-llenado (ya existe, se conserva).

## 5. Meta Pixel adicional (ID 726108517222839)

El proyecto ya usa el pixel `1385341130061642`. El usuario pide integrar el pixel `726108517222839`.

**Decisión pendiente (ver pregunta abajo).** Propuesta: cargar el segundo pixel SOLO en `/brochureinteractivo1` y `/gracias` (evita mezclar audiencias con el resto del sitio). Se creará `MetaPixel2.tsx` que inicializa `726108517222839` y expone `trackFBEvent2`. En `/gracias`, se dispara `Lead` en ambos pixels con el mismo `event_id`.

## 6. Detalles técnicos

- Componentes shadcn a usar: `Progress`, `RadioGroup`, `Input`, `Button`, `Form`.
- Animaciones sutiles con framer-motion entre pasos.
- Mobile-first: pasos ocupan viewport completo en móvil, botón CTA fijo abajo.
- Tracking: `InitiateCheckout` al abrir el formulario, `Lead` en `/gracias`.

## 7. Archivos afectados

- `src/pages/Brochure1.tsx` (nuevo)
- `src/components/RegistroInversion.tsx` (nuevo)
- `src/components/MetaPixel2.tsx` (nuevo, condicional)
- `src/App.tsx` (nueva ruta)
- `supabase/functions/notify-lead/index.ts` (añadir campo `experiencia` al email)

## Pregunta antes de implementar

¿El nuevo Pixel `726108517222839` reemplaza al actual `1385341130061642` en esta landing, o quieres que los dos disparen en paralelo en `/brochureinteractivo1` y `/gracias`?
