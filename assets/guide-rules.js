// Pure rules for the game guide page (/j/) and the publisher page (/e/) (Meeplo-iOS P164, migration 092): no DOM,
// no network. Loaded by the pages as a script (it sets window.MeeploGuide), by the link-preview Worker and by
// `node --test tests/` as a CommonJS module. The pages also load listing-rules.js for what every page shares
// (platform, prices, the app's labels, the download links).
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.MeeploGuide = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // ==== INDEXING SWITCH ==========================================================================================
  // true: search engines must not index /j/ and /e/ — the pages add <meta name="robots" content="noindex"> and the
  // Worker sends `X-Robots-Tag: noindex`. It stays true until the legal texts 1.9 are published (design §9, A.3.8).
  // Then set it to false, run `node --test`, merge and deploy the Worker again (README, «Guides and publishers»).
  var NOINDEX = true;
  // ===============================================================================================================

  var SITE = "https://meeplo.com.mx";
  // The database's rule for both slugs (092): lowercase letters, digits and single hyphens; a guide's at most 40
  // characters, a publisher's 3 to 40.
  var SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  // log_guide_stat's rule for a source, after the server lower-cases it and reads «-» as «_».
  var SOURCE = /^[a-z0-9_]{0,32}$/;
  var APP_SCHEME = "com.meeplo.meeploapp";
  var APP_PACKAGE = "com.meeplo.meeploapp";
  var MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre",
                "noviembre", "diciembre"];
  // The guides' colours as the apps draw them (iOS GameGuideArt.swift), Meeplo's purple for anything else.
  var COLORS = { blue: "#2e70d9", red: "#d94f3d", amber: "#d9941f", teal: "#1f9c8f", green: "#3d994a", purple: "#6b4ac7" };
  // What the web counts (contract §4). Deseos needs the app, so the web never sends wish_add.
  var METRICS = ["view", "share", "where_tap", "listing_tap", "rules_tap", "video_tap", "publisher_tap", "site_tap"];

  // ---- Addresses ------------------------------------------------------------------------------------------------

  function normalizeSlug(value, min) {
    if (typeof value !== "string") return null;
    var slug;
    try { slug = decodeURIComponent(value); } catch (e) { return null; }
    slug = slug.trim().toLowerCase();
    return SLUG.test(slug) && slug.length >= min && slug.length <= 40 ? slug : null;
  }

  // The `s` query value of /j/ as a guide's slug, or null when missing or malformed.
  function parseGuideSlug(search) {
    return normalizeSlug(new URLSearchParams(search || "").get("s"), 1);
  }

  // The `s` query value of /e/ as a publisher's slug, or null when missing or malformed.
  function parsePublisherSlug(search) {
    return normalizeSlug(new URLSearchParams(search || "").get("s"), 3);
  }

  // Where the visit came from: the link's `?o=` code (a publisher's own, like `ig_editorialx`, or `editorial` from a
  // publisher's page), read as the server reads it, or "" when there is none or it could not be counted. A code the
  // server would refuse is dropped, so the visit still counts, without a source.
  function parseSource(search) {
    var value = new URLSearchParams(search || "").get("o");
    if (typeof value !== "string") return "";
    value = value.trim().toLowerCase().replace(/-/g, "_");
    return SOURCE.test(value) ? value : "";
  }

  // The one address of a guide or a publisher, whatever the shared link carried (`?o=`, `utm_…`, `env`). It is also
  // the link the share button shares.
  function guideURL(slug) { return SITE + "/j/?s=" + slug; }
  function publisherURL(slug) { return SITE + "/e/?s=" + slug; }

  // A guide's page from a publisher's page, counted with the source `editorial`.
  function guidePathFromPublisher(slug) { return "/j/?s=" + slug + "&o=editorial"; }
  function publisherPath(slug) { return "/e/?s=" + slug; }
  function listingPath(id) { return "/l/?id=" + id; }

  // «Ver {n} anuncios» on the web: the catalog searched by the game's name.
  function searchPath(name) { return "/buscar/?q=" + encodeURIComponent(name); }

  function publicURL(apiURL, bucket, path) {
    return apiURL.replace(/\/$/, "") + "/storage/v1/object/public/" + bucket + "/" + path;
  }
  // Logos and official photos.
  function publisherPhotoURL(apiURL, path) { return publicURL(apiURL, "publisher-photos", path); }
  // A real listing's card photo.
  function listingPhotoURL(apiURL, path) { return publicURL(apiURL, "listing-photos", path); }

  // A link out of Meeplo only when it is https (092 stores only https; this keeps a bad row from becoming a link).
  function safeURL(value) {
    return typeof value === "string" && /^https:\/\/[^\s]+$/i.test(value.trim()) ? value.trim() : null;
  }

  // The contract's form, the user name without @.
  function instagramURL(handle) {
    return "https://instagram.com/" + encodeURIComponent(String(handle).replace(/^@/, ""));
  }

  // ---- Opening the app -----------------------------------------------------------------------------------------
  // `kind` is "guide" or "publisher": com.meeplo.meeploapp://guide/<slug>, //publisher/<slug> (design §9).

  function appSchemeURL(kind, slug) {
    return APP_SCHEME + "://" + kind + "/" + slug;
  }

  // Chrome on Android opens the app through its own scheme; when the app is missing, or is a build that does not
  // know the route yet, it falls back to the page itself.
  function androidIntentURL(kind, slug, pageURL) {
    return "intent://" + kind + "/" + slug + "#Intent;scheme=" + APP_SCHEME + ";package=" + APP_PACKAGE +
      ";S.browser_fallback_url=" + encodeURIComponent(pageURL) + ";end";
  }

  // ---- Counting ---------------------------------------------------------------------------------------------------

  // log_guide_stat's body for the web. The source goes with every metric of the visit, and is left out when empty.
  function statBody(slug, metric, source) {
    if (METRICS.indexOf(metric) === -1) throw new Error("unknown metric " + metric);
    var body = { p_slug: slug, p_metric: metric, p_platform: "web" };
    if (source) body.p_source = source;
    return body;
  }

  // The sessionStorage key that keeps a guide's view to one per browser session (contract §4).
  function viewKey(slug) { return "meeplo.guide.view." + slug; }

  // ---- What a guide says ----------------------------------------------------------------------------------------

  // «Preventa» or «Próximamente» (contract §1.1); null for anything else.
  function releaseLabel(status) {
    return status === "preorder" ? "Preventa" : status === "coming_soon" ? "Próximamente" : null;
  }

  // «Sale el 9 de enero de 2027», only while the game is in preorder or still to come.
  function releaseDateText(date, status) {
    if (!releaseLabel(status) || typeof date !== "string") return null;
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    if (!match) return null;
    var month = MONTHS[parseInt(match[2], 10) - 1];
    if (!month) return null;
    return "Sale el " + parseInt(match[3], 10) + " de " + month + " de " + match[1];
  }

  function guideColor(color) {
    return COLORS[color] || COLORS.purple;
  }

  // The facts that decide, in the apps' order and words (GameGuideParts.swift).
  function guideFacts(guide) {
    return [
      ["Jugadores", guide.players],
      ["Duración", guide.duration],
      ["Edad", guide.age],
      ["Dificultad", guide.difficulty],
      ["Se explica en", guide.explain_time],
    ].filter(function (pair) { return typeof pair[1] === "string" && pair[1].trim(); })
     .map(function (pair) { return { label: pair[0], value: pair[1].trim() }; });
  }

  // «2 a 4 jug. · 45 min» on a card.
  function cardLine(card) {
    return [card.players ? card.players + " jug." : null, card.duration].filter(Boolean).join(" · ");
  }

  function strings(values) {
    return (Array.isArray(values) ? values : []).filter(function (v) { return typeof v === "string" && v.trim(); });
  }

  // The official photos, each with its credit; a photo without a credit is left out, never shown bare (design A.3.4).
  function officialPhotos(guide) {
    return (Array.isArray(guide.photos) ? guide.photos : []).filter(function (photo) {
      return photo && typeof photo.path === "string" && photo.path && typeof photo.credit === "string" && photo.credit.trim();
    });
  }

  // A card's picture (contract §1.4): a publisher's guide shows its first official photo, with its credit, else the
  // newest listing's photo; a Meeplo guide always the listing's. Null when the card has neither.
  function cardPicture(card) {
    if (card.official_photo_path && card.official_photo_credit) {
      return { bucket: "publisher-photos", path: card.official_photo_path, credit: card.official_photo_credit };
    }
    if (card.cover_photo_path) return { bucket: "listing-photos", path: card.cover_photo_path, credit: null };
    return null;
  }

  // «Si te gustó, prueba»: the listing's photo, or the guide's colour. try_next carries no credit for an official
  // photo (contract §3.1), and an official photo never goes without its credit, so it is not shown there.
  function tryNextPicture(item) {
    return item.cover_photo_path ? { bucket: "listing-photos", path: item.cover_photo_path, credit: null } : null;
  }

  // «$550 a $800»; one price when both ends are the same.
  function priceRange(price, formatPrice) {
    var low = formatPrice(price.low, "MXN"), high = formatPrice(price.high, "MXN");
    return low === high ? low : low + " a " + high;
  }

  // «$620 · Como nuevo · Expansión»: a listing in «Dónde conseguirlo». Never the seller (contract §3.1).
  function listingLine(listing, listingRules) {
    var condition = listingRules.labels.condition[listing.condition] || listing.condition;
    return [listingRules.formatPrice(listing.price_amount, listing.price_currency), condition,
            listing.is_expansion ? "Expansión" : null].filter(Boolean).join(" · ");
  }

  // «Ver 1 anuncio», «Ver 14 anuncios».
  function listingsLabel(count) {
    return count === 1 ? "Ver 1 anuncio" : "Ver " + count + " anuncios";
  }

  // A publisher's card in «Sus juegos»: «3 en venta · desde $500», «1 en venta», or nothing.
  function availability(card, formatPrice) {
    var count = card.listing_count || 0;
    if (!count) return null;
    var from = card.from_price == null ? null : formatPrice(card.from_price, "MXN");
    return count + " en venta" + (from ? " · desde " + from : "");
  }

  // ---- Search engines and previews --------------------------------------------------------------------------------
  // The page sets these once it loads; the Worker writes the same words into the preview.

  function cut(text, length) {
    text = text.replace(/\s+/g, " ").trim();
    return text.length <= length ? text : text.slice(0, length - 1).replace(/\s+\S*$/, "") + "…";
  }

  // «Mareas · Editorial de Prueba · Meeplo»; a Meeplo guide «Azul · Ficha de juego · Meeplo».
  function guideTitle(guide) {
    var by = guide.publisher && guide.publisher.name ? guide.publisher.name : "Ficha de juego";
    return guide.name + " · " + by + " · Meeplo";
  }

  // «Preventa. Sube y baja con la luna. 1 a 5 jugadores · 45 min · 10+. Un juego de losetas…», at most 160.
  function guideDescription(guide) {
    var label = releaseLabel(guide.release_status);
    var facts = [guide.players ? guide.players + " jugadores" : null, guide.duration, guide.age].filter(Boolean).join(" · ");
    var parts = [label, guide.hook, facts, guide.summary].filter(function (p) { return typeof p === "string" && p.trim(); })
      .map(function (p) { p = p.trim(); return /[.!?…]$/.test(p) ? p : p + "."; });
    return cut(parts.join(" "), 160);
  }

  // «Editorial de Prueba · Editorial de juegos de mesa · Meeplo».
  function publisherTitle(publisher) {
    return publisher.name + " · Editorial de juegos de mesa · Meeplo";
  }

  // Its own description, else what the page offers, at most 160.
  function publisherDescription(publisher) {
    var text = typeof publisher.description === "string" && publisher.description.trim()
      ? publisher.description
      : "Los juegos de " + publisher.name + " en Meeplo: de qué van, cómo se juegan y dónde conseguirlos.";
    return cut(text, 160);
  }

  // The image's type from its file name: publishers' files are JPEG or PNG (contract §0).
  function imageType(path) {
    return /\.png$/i.test(path || "") ? "image/png" : "image/jpeg";
  }

  return {
    NOINDEX: NOINDEX,
    METRICS: METRICS,
    normalizeSlug: normalizeSlug,
    parseGuideSlug: parseGuideSlug,
    parsePublisherSlug: parsePublisherSlug,
    parseSource: parseSource,
    guideURL: guideURL,
    publisherURL: publisherURL,
    guidePathFromPublisher: guidePathFromPublisher,
    publisherPath: publisherPath,
    listingPath: listingPath,
    searchPath: searchPath,
    publisherPhotoURL: publisherPhotoURL,
    listingPhotoURL: listingPhotoURL,
    safeURL: safeURL,
    instagramURL: instagramURL,
    appSchemeURL: appSchemeURL,
    androidIntentURL: androidIntentURL,
    statBody: statBody,
    viewKey: viewKey,
    releaseLabel: releaseLabel,
    releaseDateText: releaseDateText,
    guideColor: guideColor,
    guideFacts: guideFacts,
    cardLine: cardLine,
    strings: strings,
    officialPhotos: officialPhotos,
    cardPicture: cardPicture,
    tryNextPicture: tryNextPicture,
    priceRange: priceRange,
    listingLine: listingLine,
    listingsLabel: listingsLabel,
    availability: availability,
    guideTitle: guideTitle,
    guideDescription: guideDescription,
    publisherTitle: publisherTitle,
    publisherDescription: publisherDescription,
    imageType: imageType,
  };
});
