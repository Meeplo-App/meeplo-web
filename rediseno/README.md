# Propuesta de rediseño de meeplo.com.mx

Una página de inicio nueva, hecha de verdad (HTML, CSS y un poco de JavaScript, sin compilar nada), en
`rediseno/`. **No reemplaza nada**: la portada actual sigue en `index.html`, y esta lleva `noindex`.

Para verla en tu computadora, desde la raíz del repositorio:

```sh
python3 -m http.server 8080
# y abre http://localhost:8080/rediseno/
```

## La idea en una línea

La portada deja de ser un folleto y se vuelve **una ventana al mercado**: lo primero que ves es un buscador, cuántos
juegos hay en venta en este momento y los anuncios reales, con su foto y su precio. Y tiene **dos momentos propios**,
de los que la gente se acuerda y comparte:

- **«La vida de un juego»** (Cómo funciona). La sección se queda fija y, al bajar, la misma caja recorre cinco
  escenas: espera en un estante, se fotografía y se publica, alguien cerca recibe el aviso, se ven en un lugar público
  y vuelve a una mesa. Es el lema, «un juego puede tener muchas próximas partidas», contado sin palabras.
- **Los 14 meeples sueltos** (el quiz). Recortados, caen en una charola, se apilan, brincan al aparecer y se pueden
  agarrar y lanzar.

## Qué cambia frente al sitio actual

| | Hoy | Propuesta |
| --- | --- | --- |
| Primera pantalla | Título, texto y botones de tienda | Lo mismo, más un **buscador** que lleva a `/buscar/?q=…` y la **cifra real** de juegos en venta |
| El producto | Se describe con texto | Un **teléfono que dibuja la app** (Inicio, el aviso de deseos, el chat, el encuentro), con los textos de la app |
| Anuncios | No aparecen | **«En venta ahora»**: los anuncios reales del catálogo público, en un carrusel |
| Cómo funciona | Una lista | **«La vida de un juego»**: cinco escenas ilustradas que cambian al bajar |
| La app | No aparece | Dos recorridos, **comprar y vender**, que avanzan solos y cambian la pantalla del teléfono |
| Confianza | Un párrafo | Seis tarjetas: fotos de cada copia, el estado, 0 % de comisión, los avisos, las reseñas, la revisión |
| Lugares | Un enlace | Un mapa ilustrado con tiendas y espacios para jugar |
| Quiz | Un aviso arriba | Además, una charola con los 14 meeples que se pueden lanzar |
| Legales | En el menú principal | Al pie y en «Reglas claras», siempre a un clic |
| Modo oscuro | No | Sí, sigue al teléfono o la computadora |
| Títulos | Fuente del sistema | **Bricolage Grotesque**, la de los posts de Instagram y los videos |

## Lo que se respeta

- **Colores**: los del sitio y la app (morado `#4a44c6`, ciruela `#330e42`, amarillo `#ffda66`, papel `#fbfaf6`), los de
  los estados (Sellado, Como nuevo, Buen estado, Aceptable) y la sombra dura de las tarjetas.
- **Formas**: el arco de la portada, los destellos ✦, los stickers inclinados de Instagram y los 14 meeples.
- **Palabras**: los textos del teléfono salen de la app (`Localizable.xcstrings` y los avisos de `send-push`). El
  español es neutro: nunca «bienvenido» ni «¿estás seguro?».
- **Lo que no se promete**: ni pagos, ni envíos, ni comisión, ni cambios de juegos; quien vende pone el precio y
  propone el encuentro, siempre en un lugar público.
- **Nada de arte de juegos reales**: las cajas son inventadas (Valle de Faroles, Ruta Cósmica…).
- **Nada inventado se hace pasar por real**: los juegos, personas, reseñas y lugares de las ilustraciones dicen «de
  ejemplo». Los anuncios y la cifra de «En venta ahora» son reales; si el catálogo no responde, la sección no aparece.

## ¿Es de clase mundial?

Todavía no del todo, y conviene decirlo claro. Lo que ya tiene a ese nivel:

- **El producto real en la portada**: anuncios y cifra en vivo, como hacen los mejores mercados.
- **Una sola voz visual**: la misma tipografía, colores y stickers que Instagram, los videos y la app.
- **Momentos propios**: la historia de la caja y los meeples con física. No son plantilla: salen de la marca.
- **Movimiento con intención**: la portada entra en cascada, el teléfono cuenta la app, los recorridos avanzan solos
  y las secciones se acomodan al bajar. Con «reducir movimiento» todo queda quieto en su lugar.
- **Oficio**: sin JavaScript todo enlace funciona; pensado para teclado y lector de pantalla; del teléfono a pantallas
  grandes, en claro y oscuro, sin librerías y con una sola fuente descargada (77 KB).

Lo que separa esto de un sitio de clase mundial, y que no puedo resolver solo:

1. **Fotos reales.** Es la diferencia más grande. Gente jugando, un encuentro en una cafetería, juegos reales sobre una
   mesa. Con 6 a 10 fotos propias (o de la comunidad, con permiso) el sitio cambia de categoría.
2. **Prueba social real.** Reseñas de personas reales, con su permiso, y cifras que hoy no son públicas (ventas
   cerradas, ciudades). Las cifras necesitarían una función pública nueva en el backend, con tu aprobación.
3. **El resto del sitio.** Si solo cambia la portada, `/buscar/`, `/lugares/`, los anuncios (`/l/`), las tiendas
   (`/t/`), las fichas (`/j/`, `/e/`) y los legales se sentirán de otro sitio. El plan de abajo los lleva al mismo
   sistema.
4. **Medirlo.** Velocidad (Core Web Vitals) en el dominio real y una prueba con 5 personas que no conozcan Meeplo.
5. **Para compartir.** Una imagen propia para WhatsApp e Instagram (Open Graph) y datos estructurados de la app.

## Plan por fases

1. **Portada** (esta propuesta): revisarla en tu teléfono, ajustar y reemplazar `index.html`.
2. **Sistema compartido**: mover las variables, el encabezado y el pie a `assets/site.css` para que todas las
   páginas los usen.
3. **Mercado**: `/buscar/` y `/l/` con las tarjetas de «En venta ahora» y el mismo encabezado.
4. **Lugares y tiendas**: `/lugares/` y `/t/` con el mapa y las tarjetas de lugar.
5. **Fichas y legales**: `/j/`, `/e/` y los textos legales con la misma tipografía (sin cambiar una palabra de los
   legales).
6. **Fotos reales**: cuando existan, en la portada, la historia y las tarjetas.

## Decisiones para ti

- **Bricolage Grotesque en los títulos.** Es la de Instagram, con licencia libre (OFL) y servida desde el sitio. Se
  quita cambiando una línea (`--display`).
- **Legales fuera del menú principal.** Siguen al pie de cada página y en una sección propia. ¿Te parece?
- **«En venta ahora» en la portada.** Lee el catálogo de producción con la misma función pública que `/buscar/`
  (`browse_catalog_page`); no hay nada nuevo en el backend.
- **El modo oscuro automático.** Sigue al sistema; se puede dejar solo en claro.
- **«Esto se está vendiendo hoy.»** El título dice «hoy» porque son anuncios activos; si prefieres algo más sobrio:
  «Recién publicados».

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `rediseno/index.html` | La página. Los dibujos (cajas e íconos) van en un solo `<svg>` al principio |
| `rediseno/rediseno.css` | Variables, secciones, tamaños, modo oscuro y movimiento |
| `rediseno/rediseno.js` | Ordena las tiendas por teléfono, el menú, el puntero, los recorridos, la historia, «En venta ahora» y la física de los meeples |
| `assets/fonts/` | Bricolage Grotesque (latín) y su licencia |
| `assets/meeple/recorte/` | Los 14 meeples sin fondo, sacados de los de `assets/meeple/` |

**La historia sin JavaScript** se lee como lista de cinco escenas junto al escenario; con él, la sección mide unas
cuatro pantallas y media de alto y cambia de escena a cada quinto. Cada escena es un estado (`data-ch` de 1 a 5) y
las piezas se mueven con transiciones de CSS, así que cualquier escena se ajusta en `rediseno.css` sin tocar código.
**La física** es propia (círculos con gravedad, rebote y giro, unas 120 líneas): la pila se calcula antes de
dibujarse y el ciclo se detiene cuando todo está quieto.

`rediseno.js` usa `assets/listing-rules.js` y `assets/catalog-rules.js`, las mismas reglas que `/buscar/`, para los
precios, estados y enlaces de los anuncios. En `localhost`, `?env=staging` lee staging. Una copia de demostración puede
llevar `data-demo` en la sección: si el catálogo no responde, muestra juegos de ejemplo marcados como tales.
