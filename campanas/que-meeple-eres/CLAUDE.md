# Meeplo — «¿Qué meeple eres?» (antes «La pieza perdida»)

Lee `README.md` primero: describe el quiz actual. `SPEC.md` es la especificación de la versión original de la expo (identidad visual, mascota, historia y pantalla final siguen valiendo; adoptar/regalar ya no existe). `referencia/` no se trajo a este repositorio.

## Fuentes de verdad
- `SPEC.md` — contexto, decisiones, pantallas con textos exactos, tokens, mascota, PNGs, datos, API, eventos y criterios de aceptación.
- `referencia/prototipo/Main.dc.html` — prototipo funcional (flujo completo, CSS, copy, canvas, lógica). Formato propietario `<x-dc>` del lienzo de diseño: **no se ejecuta fuera de ese editor**. Pórtalo, no lo copies tal cual. El bloque `<helmet><style>` es CSS normal reutilizable; la clase `Component` contiene la lógica (navegación, validación, generación de PNG, compartir, analítica) que puede moverse casi literal a módulos TS.
- `referencia/prototipo/Meeple.dc.html` y `assets/meeple-pieza.svg` — mascota.
- `referencia/imagenes/` — ícono real de la app, capturas reales de la app, foto de las piezas físicas, referencias de la campaña.
- `referencia/brief-original.txt` — brief original del cliente (el SPEC tiene prioridad donde difieren).

## Reglas
- Todo el copy en español de México, tal como aparece en el SPEC.
- Mobile first; probar en 375×667 y 390×844; escritorio por container query ≥ 900 px.
- Hosting: GitHub Pages (meeplo-web) sirve la página compilada en `/meeple/`; `npm run build` y sube el código y `meeple/` juntos. Debe funcionar 100 % sin backend cuando `CONFIG.apiBase` está vacío.
- Si cambias preguntas o puntos del quiz, regenera `RESULT_TABLE` con `node scripts/tabla.mjs --imprime`.
- No inventar cifras, enlaces ni funcionalidades de Meeplo. Lo pendiente queda en `src/config.ts` como placeholder.
- Respetar `prefers-reduced-motion`; nunca reproducir audio automáticamente.
- IDs de `<defs>` SVG únicos por instancia del componente Meeple.
