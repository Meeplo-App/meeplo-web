# Meeplo — «La pieza perdida»

Experiencia web de campaña (mobile first) para Meeplo. Una persona escanea el QR de su
cajita, descubre su meeple, lo **adopta** (nombre + certificado) o lo **regala** (tarjeta),
comparte una historia de Instagram y conoce la app Meeplo.

Portada del prototipo de diseño a una SPA real. Fuente de verdad del producto: `SPEC.md`.

> **Aquí, en meeplo-web:** la copia que vive en `https://meeplo.com.mx/pieza-perdida/`, traída del
> repositorio privado `AndorHerrera/meeplo-pieza-perdida` (commit `9f2d93b`, sin `referencia/` ni
> `PROMPT.md`). Este folder es el **código fuente**; GitHub Pages no compila, así que la página que se
> sirve es la **compilada** en `/pieza-perdida/` en la raíz del repositorio. Después de cualquier cambio:
>
> ```bash
> cd campanas/pieza-perdida
> npm ci          # solo la primera vez
> npm run build   # reescribe ../../pieza-perdida/ — súbelo en el mismo commit que el cambio
> ```
>
> El manual vive en `/pieza-perdida/manual/` (antes `/manual`). `/campanas/` está en `robots.txt`.

## Stack

- **Vite + TypeScript + Preact** — SPA estática, sin dependencias pesadas, animaciones en CSS.
- **GitHub Pages** (meeplo-web) sirve la página compilada; el original se pensó para Cloudflare Pages.
- **Cloudflare Worker + Durable Object** (`worker/`) para el contador global y eventos — **opcional**, desacoplado, desactivado por defecto.

## Desarrollo

```bash
npm install
npm run dev        # servidor local de Vite
npm run build      # typecheck + build de producción a dist/
npm run preview    # sirve el build
```

## Despliegue en Cloudflare Pages

1. `npm run build` genera `dist/`.
2. En Cloudflare Pages:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - (`public/_redirects` ya incluye el fallback SPA.)

### Modo demo vs. backend

La experiencia funciona **100 % sin red** cuando `CONFIG.apiBase` está vacío (`src/config.ts`):
estadísticas demostrativas etiquetadas («Datos de demostración») y eventos solo en consola/local.

Para activar el contador real:

```bash
npm run worker:deploy          # despliega el Worker + Durable Object
# copia la URL resultante a CONFIG.apiBase en src/config.ts
npm run build                  # y vuelve a desplegar la SPA
```

Endpoints del Worker:

- `POST /api/participations` `{ pid, color, source, campaign }` → idempotente por `pid`
- `POST /api/events` `{ pid, name, at, ... }`
- `GET /api/stats` → `{ total, colors, adopt, gift }`

## Pendientes por confirmar (SPEC §11)

Quedan como placeholders en `src/config.ts`, no se inventan:

- Usuario oficial de Instagram (`igHandle`, hoy `@meeplo`).
- `appStoreUrl`, `playStoreUrl` / `showPlay` y Universal Links `findUrl` / `sellUrl`.
- Arte oficial de logo/mascota (el ícono actual es aproximación).
- Hex reales de los 10 colores de las piezas (`src/data.ts`).
- Capturas reales de la app para la maqueta de la pantalla «Conocer Meeplo».

## Estructura

```
src/
  main.tsx               arranque Preact
  app.tsx                componente principal: flujo, estado, navegación, analítica
  config.ts              CONFIG (placeholders §11, apiBase para modo demo/backend)
  data.ts                colores, géneros, datos demo, listings de ejemplo, paths SVG
  types.ts               tipos del estado y entidades
  canvas.ts              generación de PNG (certificado, tarjeta, historia IG)
  components/Meeple.tsx   mascota SVG (IDs únicos por instancia)
  styles.css             todos los estilos de la experiencia
worker/
  src/index.ts           Worker + Durable Object (contador y eventos)
  wrangler.toml
referencia/              prototipo y materiales de diseño (no se compilan)
```
