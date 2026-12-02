# Meeplo — «¿Qué meeple eres?» (antes «La pieza perdida»)

Lee `README.md` primero: describe el quiz actual. La especificación y las referencias de la versión original de la expo («La pieza perdida») viven en el repositorio privado de la campaña y no se trajeron a este repositorio público.

## Fuentes de verdad
- `README.md` — la dinámica, la estructura y los pendientes.
- `src/quiz.ts` — preguntas, puntos, textos de los 14 resultados y `RESULT_TABLE`.
- `src/mascota.ts` — la mascota de marca (cara y accesorio por resultado); `src/components/Meeple.tsx` — los meeples de madera originales. `CONFIG.mascota` elige cuál se usa.
- `src/manual/manual-data.ts` — perfiles del manual; siguen a los resultados del quiz.

## Reglas
- Todo el copy en español de México.
- Mobile first; probar en 375×667 y 390×844; escritorio por container query ≥ 900 px.
- Hosting: GitHub Pages (meeplo-web) sirve la página compilada en `/meeple/`; `npm run build` y sube el código y `meeple/` juntos. Debe funcionar 100 % sin backend cuando `CONFIG.apiBase` está vacío.
- Si cambias preguntas o puntos del quiz, regenera `RESULT_TABLE` con `node scripts/tabla.mjs --imprime`.
- No inventar cifras, enlaces ni funcionalidades de Meeplo. Lo pendiente queda en `src/config.ts` como placeholder.
- Respetar `prefers-reduced-motion`; nunca reproducir audio automáticamente.
- IDs de `<defs>` SVG únicos por instancia del componente Meeple.
