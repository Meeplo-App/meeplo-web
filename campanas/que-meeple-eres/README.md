# Meeplo — «¿Qué meeple eres?»

Quiz web (mobile first) para Instagram: seis preguntas rápidas sobre cómo juegas y te dice qué meeple eres
(uno de los 14 colores), con un título y tres frases graciosas de situaciones de juego. El resultado
se comparte como historia de Instagram (imagen 1080×1920) o con un enlace para retar a tus amigos
(`?r=<color>`: quien lo abre ve «Te retaron: alguien salió Meeple Rojo…»). Cierra con «Conocer Meeplo»:
«Quiero encontrar juegos» (el buscador del sitio, `/buscar/`) y «Ver mi resultado».

Nació de «La pieza perdida», la experiencia de la expo (repositorio privado
`AndorHerrera/meeplo-pieza-perdida`, commit `9f2d93b`): mismas animaciones, mascota, colores,
historia y pantalla final; adoptar/regalar, el certificado y el contador se quitaron porque
dependían de la pieza física. La especificación de esa versión original vive en el repositorio privado de la campaña.

## Dónde vive

- **Página:** `https://meeplo.com.mx/meeple/` (manual del meeple en `/meeple/manual/`).
- **Este folder es el código fuente.** GitHub Pages no compila: lo que se sirve es la página
  **compilada** en `/meeple/` en la raíz de meeplo-web. Después de cualquier cambio:

  ```bash
  cd campanas/que-meeple-eres
  npm ci          # solo la primera vez
  npm run build   # reescribe ../../meeple/ — súbelo en el mismo commit que el cambio
  ```
- `/campanas/` está en `robots.txt`.

## El quiz — `src/quiz.ts`

- `QUESTIONS`: las seis preguntas, cuatro respuestas cada una, y los puntos de cada respuesta
  (con qué colores encaja). La sexta lleva `lead`: «Ya tengo tu color… solo quiero confirmar algo.»
- `RESULTS`: título y tres frases por color.
- `resultFor`: te toca el color con más puntos (cada pregunta con su peso en `WEIGHTS`; la última
  pesa 1.5) más su ajuste en `BIAS`. `BIAS` lo calcula `node scripts/tabla.mjs --imprime` para que
  las 4096 combinaciones se repartan parejo (hoy entre 283 y 306 por color). **Si cambias preguntas,
  puntos o pesos, recalcula `BIAS` y pégalo**; `node scripts/tabla.mjs` sin argumentos revisa el reparto.

Flujo: `intro → q1 … q6 → revelando (el meeple cambia de color ~2 s) → resultado → compartir → meeplo`.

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

## Pendientes por confirmar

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
