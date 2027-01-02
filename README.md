# meeplo-web

The site at `https://meeplo.com.mx`: the landing page, the legal pages, `.well-known/` (Universal Links
and Android App Links), the public listing page, the public store page, the directory of places, and the game guide and
publisher pages. Plain HTML, CSS and JavaScript, no build step,
deployed by GitHub Pages from `main`.

## The look — `assets/brand.css`

Every page shares one look (decided 2026-12-20): the display font for titles, Bricolage Grotesque (the one Meeplo's
Instagram posts and videos use; OFL, served from `assets/fonts/`, latin subset, never from Google), the brand colours as
variables with a dark version that follows the phone or computer, the sticky header with its phone menu, the footer
(with the social profiles and the legal links) and the buttons. Each page loads `assets/brand.css` first and then the
styles of its family, which only use those variables:

| Family | Pages | Styles on top of `brand.css` |
| --- | --- | --- |
| The home page | `index.html` | `assets/home.css`, `assets/home.js` |
| Texts | the legal pages (current and archived), `soporte/`, `derechos/`, `baja/` | `assets/site.css` |
| Shared links | `/l/`, `/buscar/`, `/lugares/`, `/t/`, `/j/`, `/e/`, `404.html` | `assets/listing.css`, then `catalog.css`, `places.css`, `store.css`, `guide.css` |

- **Colours** live only in `brand.css`'s variables (`--paper`, `--ink`, `--purple` for text, `--fill` for filled
  buttons, `--soft`, `--hard` for the hard offset shadow…). A new rule uses them, never a hex value, or it breaks in dark
  mode; the exceptions are what keeps its colour in both (a store's or guide's own colour, the yellow price sticker,
  the condition badges in the app's colours).
- **The header and the footer are written into each page** (there is no build step). To change a link, change it in
  every page that has it: `grep -rl 'class="top"' --include=index.html .` and `404.html`. The legal pages use relative
  links (`../`, `../../` in an archived version), the others absolute ones. Legal pages also carry a row of tabs
  between the texts (`.legal-tabs`), and their footer keeps their own version line and «Versión anterior» link.
  **Whatever writes a new legal version from the master texts must write this markup** (copy it from
  `privacidad/index.html`, and an archived version's from `privacidad/1.11/index.html`), with `brand.css` before
  `site.css` and `brand.js` before `</body>`. A page that still comes with the old `<header>` and `<footer>` is styled
  by a fallback in `site.css`, so it does not break, but it loses the menu, the tabs and the footer's links.
- `assets/brand.js` (every page): «Descargar la app» goes straight to the phone's store, the phone menu closes on a
  link, outside or Escape, the header gets its line once the page moves, and a legal page's index starts open on wide
  screens and marks the section being read.
- **The legal texts are never touched by a change of look**: only the header, the footer and the styles change; a
  check that compares every page's `<main>` with `git show HEAD:<file>` is the way to prove it.

**The home page** opens with a banner for the quiz under the header (`.mb`: the whole card is the link to `/meeple/?src=banner`, and its meeple changes colour every 1.5 s while it is on screen, as the quiz does when it reveals yours; without JavaScript or with *reduce motion* it stays purple and still; from 1180 px wide three more meeples peek from its bottom edge). Then it is a window onto the market: a search box that goes to `/buscar/?q=`, how many games are for sale
now and «En venta ahora», twelve real listings from `browse_catalog_page` (the catalog's function; the section is
hidden if it does not answer), a phone that draws the app with its own words, «La vida de un juego» (the section stays
put while one box goes through five scenes: shelf, listing, notice, meetup, next game; without JavaScript it reads as
a list), the places, the quiz with the 14 meeples (cut out in `assets/meeple/recorte/`; with JavaScript they fall,
pile up and can be thrown) and the rules. `index.html` links `home.css` and `home.js` with `?v=<date>`: **change that date whenever either file changes**, or a browser that kept the old file (Instagram's, for one, keeps them for hours) shows the new page with the old styles. An inline rule hides the quiz banner until `home.css` shows it, so a stale stylesheet hides it instead of breaking it. Everything drawn is invented (boxes, people, reviews, places) and says
«de ejemplo»; nothing shows real game art. With *reduce motion* nothing moves. On localhost, `?env=staging` reads
staging.

## «¿Qué meeple eres?» — `/meeple/`

A six-question quiz for Instagram (which of the 14 meeple colours you are, with funny board-game lines),
born from the expo's «La pieza perdida» experience; the meeple's manual is at `/meeple/manual/`. Unlike the
rest of the site it is built: the source (Vite + Preact) is in `campanas/que-meeple-eres/`, and `npm run build`
there writes the compiled page to `meeple/`, which is what GitHub Pages serves — commit both together. Its own
README has the details.

## The public listing page — `/l/?id=<uuid>`

The link the app shares. With Meeplo installed it opens the app (the files in `.well-known/` make the
link verified on both platforms). Without the app the browser lands here, and `l/index.html` shows the
listing **read-only**, in one of three states:

| State | When | What shows |
| --- | --- | --- |
| Listing | the server answers | photos, title, price, condition (a sealed copy with `box_note` reads «Sellado, caja con detalles», with «Detalles de la caja» under it; Meeplo-iOS migration 086), description, the seller's name, badges and rating, the meeting places' names |
| Not available | held, sold, withdrawn, suspended seller, unknown id | "Este anuncio ya no está disponible." and the store buttons |
| Generic | no id, a malformed id, or the request failed | the original page |

Every button that needs an account — *Enviar mensaje*, the heart, the seller — opens a **download
sheet**; nothing on the page navigates inside Meeplo. A sticky **banner** offers the App Store on iPhone
and iPad, Google Play on Android (plus *Abrir en la app* through an `intent://` URL), both elsewhere.
The page reads one listing per load through the Supabase RPC `browse_listing_page` with the publishable
key, and never writes.

- `assets/listing-rules.js` — pure rules (id parsing, platform detection, price and date formatting,
  URLs, the app's Spanish labels). Tested: `node --test`, run from the repository root (Node 22 or later finds `tests/*.test.mjs` itself).
- `assets/listing.js` — the page: the request, rendering, the banner and the sheet. The backends are at
  the top; `?env=staging` or `?env=local` switch them **only on localhost**.
- `assets/listing.css` — the page's styles (also the 404 page's), on top of `assets/brand.css`.
- `404.html` — the generic page for unknown paths; it redirects the old link form `/l/<uuid>` to `/l/?id=`,
  and a store's link `/t/<slug>` to `/t/?s=<slug>`.

### Trying it locally

```sh
python3 -m http.server 8080
open "http://localhost:8080/l/?id=<uuid>&env=staging"
```

### Google

The listing page can appear in Google's results. Google runs the page's JavaScript, so what
`assets/listing.js` sets once a listing loads is what it indexes:

- **Title:** «Catan usado · $650 · Meeplo» («sellado» for a sealed copy).
- **Description:** «Catan, buen estado, por $650 MXN en Meeplo.» followed by the listing's description, cut at 160 characters.
- **Canonical address:** `https://meeplo.com.mx/l/?id=<uuid>`, whatever else the shared link carried (`utm_…`, `env`).
- **Structured data:** a schema.org `Product` with one `Offer` (price, MXN, in stock, used or new), so a result can show the price.
- **`robots`:** the static HTML has none, so a listing is indexable; the *not available* and *generic* states add `noindex`, so a sold or withdrawn listing leaves the results.
- **The seller is never in it:** not in the title, the description or the structured data, and the text of their block is
  wrapped in `data-nosnippet` (Google honours it only on `span`, `div` and `section`, so never on the button itself).
- **No relative dates in a result:** «Publicado» and «Confirmado» read «ayer» or «hace 3 días», which a stored snippet would
  keep saying long after; they are wrapped in `data-nosnippet` when the page adds them (`listingFacts` marks them).
  The page still shows their username to visitors, as before.

The rules are in `assets/listing-rules.js` (`searchTitle`, `searchDescription`, `canonicalURL`, `structuredData`, `listingFacts`)
and tested with the others. `404.html` keeps `noindex`; the store page (`/t/`) is indexable since the legal texts 1.4
(see its section).

The sitemap is Meeplo-iOS's `sitemap` Edge Function, which lists every listing the page shows when a search engine
asks. The Worker (section *Link previews*) serves it at `https://meeplo.com.mx/sitemap.txt`, the address submitted in
Search Console, which refuses a sitemap on another host and so never reported on the function's own address (until
2026-12-06 Search Console had no sitemap and Google knew 41 of 364 pages). `robots.txt` names both addresses; drop the
function's line once Search Console reads the new one. The owner's step is Google Search Console: verify `meeplo.com.mx`,
then inspect a listing's address with *URL Inspection* to see the page as Google rendered it.

The production page talks to production, so it goes live only once migration 050 is promoted there.

**Buying from a shop.** For a game of a connected shop of Shopify, `browse_listing_cart` (Meeplo-iOS migration 153) gives the
address of that shop's payment with the game in the cart, and the page shows **«Comprar en la tienda»** above «Enviar
mensaje», with «El pago y el envío son con la tienda». It is asked apart, so nothing waits for it; without an address, or
when it fails (a backend without 153 answers 404), the page stays as it was. `cartURL` in `listing-rules.js` lets through only
`https://<shop>.myshopify.com/cart/<variant>:1`. **Merge it once 153 is in production.**

## The public catalog page — `/buscar/`

The listings a visitor without the app can open, so search engines reach every listing from the site itself (the
sitemap lives on another host, and until this page nothing here linked to a listing). Linked from the home page (the
menu, «Buscar juegos», and the hero, «Ver juegos en venta») and from every listing page («Ver más juegos en venta»).

- **What shows:** 24 listings per page, most recently changed first, each a card — cover, title, condition and category
  in the app's words («Expansión» when it is one), price — that links to `/l/?id=<uuid>`. A search box (`?q=`) matches
  the title without accents or case. «Anterior» and «Siguiente» (`?pagina=N`). Never the seller, the meeting places or
  the description.
- **States:** the cards; «No encontramos ese juego.» for a search with no match (or «Todavía no hay juegos en venta.»);
  «No pudimos cargar los juegos.» when the request fails (and `noindex`).
- **Data:** one call per load to the Supabase RPC `browse_catalog_page` (Meeplo-iOS migration 081) with the publishable
  key, read-only, by `browse_listing_page`'s rule: a card always opens. It deploys only once 081 is in production.
- **Google:** the catalog's pages are indexable, each with its own canonical address (`/buscar/`, `/buscar/?pagina=2`),
  title «Juegos de mesa en venta en México, usados y sellados · Meeplo» and a schema.org `ItemList` of its cards. A search is
  `noindex, follow` with the catalog as its canonical address.
- `assets/catalog-rules.js` — pure rules (the address, paging, titles, the card's text, structured data), tested with
  `node --test`; `assets/catalog.js` — the page; `assets/catalog.css` — its styles, on top of `listing.css`.
- **Trying it locally:** `?env=staging` or `?env=local` as on the listing page, only on localhost; with `env=local`,
  `&port=55321` points it at a UI-test lane's stack.

## The public store page — `/t/<slug>`

The link the apps share for a store, and the one its poster's QR code holds: `https://meeplo.com.mx/t/<slug>`,
the store's short name, which the Meeplo team gives each approved store. With Meeplo installed it opens the
store in the app (`/t/*` is in both `.well-known` files' scope: the Universal Links' components and the
Android manifest's path). GitHub Pages has no file at that path, so `404.html` sends it on to the page's
query form, `/t/?s=<slug>`, and `t/index.html` shows the store **read-only**:

| State | When | What shows |
| --- | --- | --- |
| Store | the server answers | the cover in the store's colour (a Pro store's own, with its photo), logo, name, «Tienda verificada» or the Pro seal, description; whether it is open now, city and address, «Cómo llegar» (a maps search by name and address, never a position), website, Instagram, the week's hours; its photos; its five soonest events; twelve of its games for sale with prices («En venta») |
| Not available | not approved, not public, suspended, an unknown slug | "Esta tienda no está disponible." and the store buttons |
| Generic | no slug, a malformed one, or the request failed | the original page, worded for a store |

Never its WhatsApp, its coordinates or any id: the RPC does not return them. Every account action —
apartar lugar, a game, *Ver los N juegos en la app*, *Ver la tienda en la app* — opens the **download sheet**;
the store's website, Instagram and the maps search are its only links out. The page reads one store per load
through the Supabase RPC `browse_store_page` (migration 069) with the publishable key, and never writes.

**Places to play** (migrations 073–075). A place is a «Tienda» (`venue_kind` `shop`) or an «Espacio de juegos»
(`play_space`). The page asks with `p_with_play_places: true`, so the server may answer with a game space, which it
does only once the flag `lugares_para_jugar` is open to everyone; until then such a link shows "no está
disponible", as before. The page then says the kind under a game space's name («Espacio de juegos», «Espacio
verificado»; a shop says nothing new), the apps' chips under the opening status — «Se juega aquí», «Vende juegos»,
«Comida y bebida», in that order, each only when true, none for a shop where nobody plays — «Para jugar aquí»
(the cost to play and the house rules, in the place's words) with the first twelve of its «Juegos de la casa»,
and every event carries «Para mayores de 18 años · Organiza: {negocio}». The games for sale are «En venta»; a place
that does not sell (`store.sells_games` false, and the server sends no listings) has no such section.
A backend before 074 has no `p_with_play_places` (PostgREST answers `PGRST202`): the page asks again with the
slug alone and, with none of the new fields, shows a plain store. Merge only once production has 073–075.

- `assets/store-rules.js` — pure rules (slug parsing and the 404 redirect, opening hours as the apps read
  them, event dates in the store's time zone, places left, maps and app links, the store's colour). Tested
  with `node --test` from the repository root, with the listing page's.
- `assets/store.js` — the page; the backends at the top, `?env=staging` or `?env=local` **only on localhost**.
- `assets/store.css` — its styles, on top of `assets/listing.css`.

```sh
python3 -m http.server 8080
open "http://localhost:8080/t/?s=<slug>&env=staging"
```

**Gallery, menu and map; search engines (P154, Meeplo-iOS migration 082, with the legal texts 1.4).** For a place where
people play, `play` brings its `gallery` (each photo's path and label, newest first) and its `menu_url` (only while it
serves food), and the store its `maps_url` (its own Google Maps link, only with a door). The page shows the gallery
under «Fotos» with chips «Todas» · «El lugar» · «Eventos» · «Actividades» (only the labels it has, and none for a
single one), and beside «Cómo llegar» the links «Ver reseñas en mapas» (its own link, else the same maps search) and
«Ver menú». A backend before 082 sends none of it and the page shows what it did before.

The page is **indexable**: the static HTML has no robots tag, and once the store loads `assets/store.js` sets the title
(«Dados y Meeples · Espacio de juegos en CDMX · Meeplo»; «Tienda de juegos de mesa en Puebla»; «… en línea»), the
description (the kind, city and facts, then the store's description, cut at 160 characters), the canonical address
`https://meeplo.com.mx/t/?s=<slug>` (the shared `/t/<slug>` is GitHub Pages' 404 page, which answers 404 before it
redirects) and schema.org data: `EntertainmentBusiness` for a game space, `Store` for a shop with a door, `OnlineStore`
online, with the address, hours, photos, logo, website and Instagram (`sameAs`), map and menu — never the WhatsApp,
coordinates or who runs it. *Not available* and *generic* get `noindex`. The rules are in `assets/store-rules.js`
(`searchTitle`, `searchDescription`, `canonicalURL`, `structuredData`, `galleryPhotos`, `galleryChips`, `menuURL`,
`reviewsURL`). The page links to `/lugares/`. **Merge only with the legal texts 1.4 published and 082 in production.**

**It goes live only once migration 069 is promoted to production**: merging this repository publishes the
page, and against a production without 069 every store link would show the generic page.

## The directory of places — `/lugares/`

Every place a visitor without the app can open (P154), so search engines reach every place's page from the site, and a
visitor finds where to buy or where to play. Linked from the home page (the menu, «Lugares», and «Ver tiendas y dónde
jugar») and from every place's page.

- **What shows:** 24 places per page, by name, each a card — its card photo (else its logo, else its initial on its
  colour), its name, «Espacio de juegos · CDMX», «Tienda · Puebla» or «Tienda en línea», and the facts chips as its own
  page says them («Se juega aquí», «Vende juegos», «Comida y bebida»; none for a shop where nobody plays) — that links
  to `/t/?s=<slug>`. A search box (`?q=`) matches the name or the city, chips choose «Todos», «Tiendas» or «Espacios de
  juegos» (`?tipo=tiendas|espacios`), «Anterior» and «Siguiente» (`?pagina=N`). Never the address, WhatsApp or owner.
- **States:** the cards; «No encontramos ese lugar.» for a search with no match (or «Todavía no hay lugares aquí.»);
  «No pudimos cargar los lugares.» when the request fails (and `noindex`).
- **Data:** one call per load to the Supabase RPC `browse_places_page` (Meeplo-iOS migration 082) with the publishable
  key, read-only, by `browse_store_page`'s rule: a card always opens; a game space only while game spaces are open to
  everyone. The sitemap Edge Function reads the same function for the places' addresses.
- **Google:** the directory's pages and each kind's are indexable, each with its own canonical address and title
  («Tiendas de juegos de mesa y espacios para jugar en México · Meeplo», «Espacios de juegos de mesa: dónde jugar en
  México · Meeplo») and a schema.org `ItemList` of its cards. A search is `noindex, follow`.
- `assets/places-rules.js` — pure rules, tested with `node --test`; `assets/places.js` — the page; `assets/places.css` —
  its styles, on top of `listing.css` and `catalog.css`.
- **Trying it locally:** `?env=staging` or `?env=local` (with `&port=55321` for a UI-test lane), only on localhost; the
  store page takes the same parameters.

## Game guides and publishers — `/j/?s=<slug>` and `/e/?s=<slug>` (P164)

The links Meeplo and the publishers share for a game guide («ficha») and a publisher («editorial»): Meeplo-iOS
migration 092, its interface in *Contrato-editoriales.md* and the design *Meeplo · Editoriales: diseño* §6 and §9.
Static pages that fill themselves with one call each, with the publishable key, read-only, as `/t/` does.

| Page | Call | What shows |
| --- | --- | --- |
| `/j/?s=<guide>` | `browse_game_guide(p_slug)` (no `p_in_app`) | a publisher's official photos, each with its credit («Foto: Editorial X»), else the newest listing's photo (it opens the listing), else the guide's colour and drawing; «Nueva», «Preventa» or «Próximamente» with «Sale el …»; the name, «por Editorial X ✓» (to `/e/?s=<slug>&o=ficha`), the hook and credit; players, length, age, difficulty and time to explain, the language note; «En pocas palabras», «Cómo se juega», «Por qué engancha», «Ideal para»; «Reglas» (Ver PDF, Ver video: links out, never embedded); «Si lo compras usado, revisa»; «Dónde conseguirlo» (the price range, the six newest listings anyone may open, each to `/l/?id=`, never the seller; «Ver n anuncios» to `/buscar/?q=<name>`; «Agregar a deseos» opens the download sheet); «Preventa en el sitio de la editorial» (in the hero) or «Sitio de la editorial»; «Si te gustó, prueba» (an official photo there with its credit, else the listing's photo, else the colour) |
| `/e/?s=<publisher>` | `browse_publisher_page(p_slug)` | a cover in its brand colour (`brand_color`, purple when missing; its photo `cover_photo_path` at `cover_photo_focus` when it has one; dark text over light colours) with logo, name, «Editorial verificada», «Editorial fundadora», description, «Compartir» and the buttons Instagram, Sitio web and Correo (only those present); city; its guides as cards in «En preventa», «Próximamente» and «Sus juegos» (none empty), each to `/j/?s=<slug>&o=editorial` |

No chat and no reviews (decided). *Not available* («Esta ficha ya no está disponible.», «Esta editorial no está
disponible.») for `NOT_FOUND`, and the *generic* page with no slug or a failed request, as on `/t/`. «Ver la ficha en
la app» and Deseos open the download sheet; on Android its «Abrir en la app» uses the app's own scheme,
`com.meeplo.meeploapp://guide/<slug>` or `//publisher/<slug>` (an `intent://` that falls back to the page when the app
or the route is missing); on iPhone it stays hidden while `IOS_SCHEME_REGISTERED` is false, as on `/l/` and `/t/`.
With Meeplo installed both links open the app: `/j/*` and `/e/*` are in the Universal Links' components
(`apple-app-site-association`) and, on Android, in the manifest of the builds that claim them; an older Android build opens
these pages. The Apple file is the same for every installed iPhone version, and a version before 2.3 does not know the
routes: it would open without showing the page. So the two components waited until those versions were out of use
(December 2026). `tests/app-links.test.mjs` pins what the file hands to the app.

**Counts** (platform `web`, fire and forget, every error ignored). A guide (`log_guide_stat`): one `view` per guide and
browser session (`sessionStorage`, key `meeplo.guide.view.<slug>`), `share` (the share button), `where_tap` («Ver n
anuncios»), `listing_tap` (a listing or the cover photo), `rules_tap`, `video_tap`, `publisher_tap` and `site_tap`. Never
`wish_add`: Deseos needs the app. A publisher's page (`log_publisher_stat`): one `view` per publisher and browser
session (key `meeplo.publisher.view.<slug>`), `share`, `site_tap`, `instagram_tap` and `email_tap`; opening one of its
guides counts on the guide, with the source `editorial`. Each count carries the visit's source, the `?o=` code read as
the server reads it (lower case, `-` as `_`) when it fits `^[a-z0-9_]{0,32}$`, else none; a guide's link to its
publisher sends `o=ficha`. The canonical address, and the link the share button shares, drop every parameter:
`https://meeplo.com.mx/j/?s=<slug>`, `https://meeplo.com.mx/e/?s=<slug>`.

**Indexing — one switch per page,** at the top of `assets/guide-rules.js`:

- `NOINDEX_GUIDES` is `false`: Google may show a guide. The terms in force say so (1.14, section 13: a guide's page
  «puede aparecer en buscadores como Google», with a sample of the game's listings). Only a guide that exists and shows
  today: `guide.js` adds `noindex` to *not available* and *generic*, and the Worker sends `X-Robots-Tag: noindex` for an
  address with no slug, a malformed one, or one the database answers `NOT_FOUND` for (unknown, hidden, out of its dates).
  A backend that is slow or fails does not count as missing. The title and description never name a seller.
- `NOINDEX_PUBLISHERS` is `true`: the publishers' pages stay out until the owner opens them. The page adds the meta tag
  and the Worker the header, on every answer under `/e/`.

After changing one: update the test that pins it, `node --test tests/`, merge, and deploy the Worker again. The guides'
addresses are in the sitemap since Meeplo-iOS migration 138 (its `sitemap` Edge Function); the publishers' are not.

- `assets/guide-rules.js` — pure rules for both pages and the Worker (slugs, the source, addresses, the app's scheme,
  the counts' body, labels, card pictures, titles and descriptions), tested with `node --test`
  (`tests/guide-rules.test.mjs`).
- `assets/guide-shell.js` — what both pages share (backend, download buttons, banner, sheet, counts);
  `assets/guide.js` — the guide page; `assets/publisher.js` — the publisher page; `assets/guide.css` — their styles, on
  top of `listing.css` and `store.css`.
- **Trying it locally:** `?env=local&port=<API port>` (or `?env=staging`), only on localhost; the pages keep both on
  their own links. Meeplo-iOS `supabase/tests/editoriales/seed_editorial_demo.sh <stack dir>` loads a test publisher
  (`editorial-de-prueba`) with `volcanes-demo` and `mareas-demo` on an isolated stack with 092.

```sh
python3 -m http.server 8080
open "http://localhost:8080/j/?s=mareas-demo&env=local&port=54321&o=ig_prueba"
```

**It goes live only once migration 092 is in production**: merging publishes both pages, and against a production
without 092 every link shows the generic page.

## Turning the email notices off — `/baja/?t=<token>`

The link at the end of every email notice (Meeplo-iOS migration 101, the `send-email` Edge Function). The page
does nothing on its own: mail scanners open links, so the emails stop only when the person presses
**«Dejar de recibir estos correos»**, which posts the token to `send-email?t=<token>` (no key, no account). Four
states: asking, done, an unknown token (404) and an incomplete link (no 48-character hex token). `noindex`, and no
referrer leaves the page. Mail apps' one-click unsubscribe (the email's `List-Unsubscribe` header) goes straight to
the function and never reaches this page.

- `assets/unsubscribe-rules.js` — pure rules (the token, the function's address, the outcome). Tested by
  `tests/unsubscribe-rules.test.mjs`.
- `assets/unsubscribe.js` — the page. Production by default; `?env=staging` or `?env=local` only on localhost (the
  function answers CORS for `https://meeplo.com.mx` and for `http://localhost` / `127.0.0.1`).
- It talks to production, so it is merged before the flag `avisos_correo` opens there.

## Connecting a shop of Shopify — `/tiendas/codigo/#c=<code>` and `worker-panel/` (live since 2027-01-01)

Meeplo is a sales channel of Shopify (Meeplo-iOS, *Store Catalogs Proposal/Shopify Sales Channel Build Plan.md*). A store
asks for it in Meeplo's app, which opens `/tiendas/codigo/`, and finishes in Meeplo's panel inside its Shopify: the store shows
there by itself, when its website in Meeplo is that shop's, and only a yes is missing. For one that does not show, that page also
has a code to write in the panel. Both need Meeplo-iOS migration 153 and its `shopify` Edge Function; **without migration 156 and the
function that came with it no store shows by itself**, so merge this after both are in production.

- **The page that says how to finish** is static. The code comes after the `#`, so no server gets it; `noindex`, no referrer.
  `assets/shop-code-rules.js` — pure rules, tested by `tests/shop-code-rules.test.mjs`; `assets/shop-code.js` — the page.
  `LISTING_URL` at its top is Meeplo's page in Shopify's app store: empty until it exists, and then the step that says
  where to install it shows.
- **The panel** is the page a shop sees inside its admin, at `meeplo.com.mx/tiendas/panel`. A Cloudflare Worker of its own
  serves it, because Shopify rejects an app whose page does not say, shop by shop, who may frame it
  (`Content-Security-Policy: frame-ancestors`), and GitHub Pages cannot send that header. `worker-panel/worker.js` checks that
  `shop` is a `*.myshopify.com` address (anything else gets a page nobody can frame) and sends every page with
  `cache-control: no-store`. No build step: Shopify's App Bridge and Polaris come from its own site, as it asks.
- `worker-panel/public/tiendas/panel/`: `rules.js` — what each state of a shop shows, pure; `texts.js` — the words, in
  Spanish and English (the admin's language decides); `panel.js` — the page. Tested by `tests/shop-panel.test.mjs`. **A new
  notice or refusal needs its words in both languages**, and the tests say which is missing.
- It asks the `shopify` function (`/shopify/panel/<action>`), one question at a time, each with a token of Shopify's good for
  a minute. The function only answers this site's pages: its secret `SHOPIFY_PANEL_ORIGIN` is where the panel is served.
- **Settings:** `SHOPIFY_CLIENT_ID` (public) and `PANEL_API` in `worker-panel/wrangler.toml`. With the client id
  empty, the page only says to open Meeplo from Shopify. `--env staging` is the test app with staging's data, on
  `workers.dev`.
- **Deploying is the owner's**, as with `worker/`: `npx wrangler deploy --config worker-panel/wrangler.toml` (`--env staging`
  for the test one). `npx wrangler dev --env staging --config worker-panel/wrangler.toml` serves it on this computer; outside
  Shopify there is no App Bridge, so the panel itself cannot ask anything there.
- Neither these addresses nor the contact email may contain the word «Shopify»: its rules forbid it.

## Link previews — `worker/` (live since 2026-11-21)

A shared listing or store link shows its own photo, title and price in WhatsApp, iMessage, Telegram, Facebook and X
(Meeplo-iOS, *Public Listing Page Proposal/Link Previews.md*). Those apps read the `og:` tags of the HTML and never run
JavaScript, and GitHub Pages serves one static page for every `?id=`, so without this every preview is the mascot.

- **How:** a Cloudflare Worker in front of GitHub Pages, on `meeplo.com.mx/l/*` and `meeplo.com.mx/t/*` (plus the sitemap and the game guides and publishers, below) only. It
  fetches the page from GitHub Pages, reads the listing (`browse_listing_page`) or the store (`browse_store_page`) with
  the publishable key, and rewrites `<title>`, `description`, `og:*`, `twitter:*`, `og:url` and the canonical link with
  `HTMLRewriter`. The words come from `listing-rules.js` and `store-rules.js`, so the preview, the page and Google
  agree. The image is the listing's first photo as its 640 px card (about 60 KB), or the store's cover, else its logo.
  Never the seller, their places or their distance.
- **Game guides and publishers** (`/j/*`, `/e/*`, P164; **routes added in the repository, not deployed yet**: deploying
  needs the owner's yes). A guide reads `browse_game_guide`, a publisher `browse_publisher_page`, as the web pages do
  (no `p_in_app`); the words come from `guide-rules.js`. A guide's image is its first official photo, with its credit in
  `og:image:alt`, else Meeplo's image; a publisher's is its logo, else Meeplo's image, **never a listing's photo**.
  `GUIDE_PREVIEW_LISTING_PHOTO` at the top of `worker/preview.js` stays `false`: the owner chose Meeplo's image on
  2026-11-30 (official photos or Meeplo's image only, as the legal session recommended); `true` would use the newest
  listing's photo when a guide has no official one, as design §9 first said. Which answers carry
  `X-Robots-Tag: noindex` is in *Indexing* above. Official photos have no small copy like a
  listing's 640 px card, so publishers' photos should be uploaded reasonably small (WhatsApp may skip a large image).
- **When anything fails** (an unknown, sold or hidden listing or store, a timeout of 1.5 s, an error) the page goes out
  exactly as GitHub Pages served it. Every visitor gets the same HTML; nothing depends on the user agent.
- **Sitemap:** `meeplo.com.mx/sitemap.txt` is the `sitemap` Edge Function's list as it is, kept an hour at the edge.
  If the function fails or takes over 10 s it answers 503 with `Retry-After`, so Google keeps the list it had.
- **Old link forms:** `/l/<uuid>` and `/t/<slug>` get a 301 to their query form, the address 404.html's script sends a
  browser to. Today they answer 404, so a store's shared link or QR has no preview at all.
- **Cache:** a rewritten page is kept 5 minutes at the edge; its `content-encoding` is dropped (the body is already
  decoded; keeping it made the cached copy come back compressed twice) and Cloudflare compresses it again.
- `worker/preview.js` — the pure part (which page a request asks for, the tags, the edits), tested with `node --test`
  (`tests/preview.test.mjs`); `worker/worker.js` — the Worker; `worker/wrangler.toml` — its routes and production's
  publishable key.
- **Trying it locally:** `npx wrangler@4 dev --config worker/wrangler.toml --env dev`, then open
  `http://127.0.0.1:8787/l/?id=<uuid>`: it serves the live site through the Worker, against production. Against a local
  stack and a local copy of the site, add `--var ORIGIN:http://127.0.0.1:8080 --var SUPABASE_URL:http://127.0.0.1:<API
  port> --var SUPABASE_KEY:<its publishable key>`.
- **Live:** meeplo.com.mx's DNS is on Cloudflare since 2026-11-21 (the site itself stays on GitHub Pages), and the Worker
  `meeplo-link-previews` was first deployed that day from `e1aa639`. How it was set up, what was checked and what to keep
  (SSL/TLS **Full**, mail records DNS only, *Email Address Obfuscation* and *Rocket Loader* off) is in Meeplo-iOS,
  *Link Previews.md*, section *Live*.
- **Deploying again** (after a change to `worker/`, `listing-rules.js`, `store-rules.js` or `guide-rules.js`): from a clean checkout of
  `main`, `node --test`, then `npx wrangler@4 deploy --config worker/wrangler.toml` (Wrangler logs in to the owner's
  Cloudflare account by OAuth; the authorization link expires in about two minutes). Undo with `npx wrangler@4 delete`,
  or by removing the two routes in Cloudflare.
- **Testing a preview:** a network that cached meeplo.com.mx's old delegation (up to 24 hours after a DNS change)
  reaches GitHub Pages directly and sees the mascot. opengraph.xyz, Facebook's Sharing Debugger or Telegram build the
  preview on their own servers. WhatsApp builds it on the sender's phone and keeps the first one it saw for each link.
