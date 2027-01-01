// Pure rules for the public listing page: no DOM, no network. Loaded by the page as a script (it sets
// window.MeeploListing) and by `node --test tests/` as a CommonJS module.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.MeeploListing = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  var OLD_PATH = /^\/l\/([0-9a-fA-F-]{36})\/?$/;

  // The `id` query value as a lowercase uuid, or null when missing or malformed.
  function parseListingId(search) {
    var value = new URLSearchParams(search || "").get("id");
    if (!value) return null;
    value = value.toLowerCase();
    return UUID.test(value) ? value : null;
  }

  // The uuid in the old link form /l/<uuid>, which the app still accepts; null otherwise.
  function oldPathListingId(pathname) {
    var match = OLD_PATH.exec(pathname || "");
    if (!match) return null;
    var value = match[1].toLowerCase();
    return UUID.test(value) ? value : null;
  }

  // 'ios', 'android' or 'other'. iPadOS Safari presents a Mac user agent, hence the touch-points check.
  function detectPlatform(env) {
    var ua = env.userAgent || "";
    var platform = env.uaPlatform || "";
    var touches = env.maxTouchPoints || 0;
    if (/Android/i.test(platform)) return "android";
    if (/^(iOS|iPadOS)$/i.test(platform)) return "ios";
    if (/iPhone|iPod|iPad/.test(ua)) return "ios";
    if (/Macintosh/.test(ua) && touches > 1) return "ios";
    if (/Android/.test(ua)) return "android";
    return "other";
  }

  // "$650", "$1,250", "$99.50"; the code appended only when it is not MXN: "$10 USD".
  function formatPrice(amount, currency) {
    var number = typeof amount === "number" ? amount : parseFloat(amount);
    var whole = Number.isInteger(number);
    var text = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(number);
    return "$" + text + (currency && currency !== "MXN" ? " " + currency : "");
  }

  // "hoy", "ayer", "hace N días", from 30 days "hace N meses", by calendar day in UTC.
  function relativeDays(iso, now) {
    var day = 24 * 60 * 60 * 1000;
    var then = Date.UTC.apply(null, ymd(new Date(iso)));
    var today = Date.UTC.apply(null, ymd(now || new Date()));
    var days = Math.round((today - then) / day);
    if (days <= 0) return "hoy";
    if (days === 1) return "ayer";
    if (days < 30) return "hace " + days + " días";
    var months = Math.floor(days / 30);
    return months === 1 ? "hace 1 mes" : "hace " + months + " meses";
  }

  // The listing's facts in the order the page shows them, each { label, value, nosnippet }. The dates are
  // relative ("ayer"), so they are kept out of a search result's text: a stored snippet would keep saying
  // "ayer" long after the day.
  function listingFacts(listing, now) {
    var facts = [];
    function add(label, value, nosnippet) { facts.push({ label: label, value: value, nosnippet: !!nosnippet }); }
    add("Estado", conditionLabel(listing));
    if (listing.condition === "sealed" && listing.box_note) add("Detalles de la caja", listing.box_note);
    if (listing.completeness) add("Completo", listing.completeness);
    add("Categoría", labels.category[listing.category] || listing.category);
    var languages = (listing.languages || []).map(function (l) { return labels.language[l] || l; });
    if (languages.length) add("Idioma", languages.join(", "));
    if (listing.is_expansion) add("Tipo", "Expansión");
    if (listing.extras) add("Extras", listing.extras);
    add("Publicado", relativeDays(listing.created_at, now), true);
    if (listing.confirmed_at) add("Confirmado", relativeDays(listing.confirmed_at, now), true);
    return facts;
  }

  function ymd(date) {
    return [date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()];
  }

  function publicURL(apiURL, bucket, path) {
    return apiURL.replace(/\/$/, "") + "/storage/v1/object/public/" + bucket + "/" + path;
  }
  function photoURL(apiURL, path) { return publicURL(apiURL, "listing-photos", path); }
  // A meeple chosen as the photo (`meeple/<color>.png`, migration 123) is Meeplo's own picture, served by the site.
  var meeplePath = /^meeple\/(rojo|naranja|amarillo|verde|azul|morado|rosa|blanco|gris|negro|cafe|celeste|fucsia|mantequilla)\.png$/;
  function avatarURL(apiURL, path) {
    return meeplePath.test(path) ? "/assets/" + path : publicURL(apiURL, "avatars", path);
  }

  var storeURLs = {
    ios: "https://apps.apple.com/mx/app/meeplo/id6824672527",
    android: "https://play.google.com/store/apps/details?id=com.meeplo.meeploapp",
  };

  // Opens the app on Android when Chrome did not verify the App Link; falls back to the page itself.
  function androidIntentURL(pageURL) {
    var url = new URL(pageURL);
    var id = parseListingId(url.search);
    return "intent://meeplo.com.mx/l/?id=" + id +
      "#Intent;scheme=https;package=com.meeplo.meeploapp;S.browser_fallback_url=" +
      encodeURIComponent(pageURL) + ";end";
  }

  // The payment of a shop with one game in its cart, as browse_listing_cart gives it, or null for anything that is not
  // that: a shop of Shopify's own address, over https, at a cart.
  function cartURL(value) {
    if (typeof value !== "string") return null;
    try {
      var url = new URL(value);
      var isCart = url.protocol === "https:" && /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(url.host) &&
        /^\/cart\/\d+:1$/.test(url.pathname) && !url.username && !url.password;
      return isCart ? url.href : null;
    } catch (e) {
      return null;
    }
  }

  // ---- Search engines ----------------------------------------------------------------------------
  // What Google reads once the page has rendered a listing. Never the seller: their name stays out of
  // the title, the description and the structured data, and the page wraps their block in data-nosnippet.

  var SITE = "https://meeplo.com.mx";

  // The one address Google should keep for a listing, whatever parameters the shared link carried.
  function canonicalURL(id) {
    return SITE + "/l/?id=" + id;
  }

  // "Catan usado · $650 · Meeplo"; a sealed copy reads "sellado".
  function searchTitle(listing) {
    var state = listing.condition === "sealed" ? "sellado" : "usado";
    return listing.title + " " + state + " · " + formatPrice(listing.price_amount, listing.price_currency) + " · Meeplo";
  }

  // The listing's state as the app names it: "Buen estado"; a sealed copy with a note on its box reads
  // "Sellado, caja con detalles".
  function conditionLabel(listing) {
    if (listing.condition === "sealed" && listing.box_note) return "Sellado, caja con detalles";
    return labels.condition[listing.condition] || listing.condition || "";
  }

  // "Catan, buen estado, por $650 MXN en Meeplo. <the description>…", at most 160 characters.
  function searchDescription(listing) {
    var condition = conditionLabel(listing).toLowerCase();
    var price = formatPrice(listing.price_amount, listing.price_currency);
    if (!listing.price_currency || listing.price_currency === "MXN") price += " MXN";
    var text = listing.title + (condition ? ", " + condition + "," : "") + " por " + price + " en Meeplo.";
    var description = (listing.description || "").replace(/\s+/g, " ").trim();
    if (description) text += " " + description;
    return text.length <= 160 ? text : text.slice(0, 159).replace(/\s+\S*$/, "") + "…";
  }

  // schema.org Product with one Offer: what lets Google show the price and condition in a result.
  function structuredData(listing, id, photoURLs) {
    var data = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: listing.title,
      url: canonicalURL(id),
      offers: {
        "@type": "Offer",
        url: canonicalURL(id),
        price: String(typeof listing.price_amount === "number" ? listing.price_amount : parseFloat(listing.price_amount)),
        priceCurrency: listing.price_currency || "MXN",
        availability: "https://schema.org/InStock",
        itemCondition: listing.condition === "sealed" ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition",
      },
    };
    if (photoURLs && photoURLs.length) data.image = photoURLs;
    var description = (listing.description || "").replace(/\s+/g, " ").trim();
    if (description) data.description = description;
    return data;
  }

  // The app's Spanish wording (Meeplo-iOS ListingLabels.swift and ConditionBadge.swift).
  var labels = {
    condition: { sealed: "Sellado", like_new: "Como nuevo", good: "Buen estado", acceptable: "Aceptable" },
    category: {
      family: "Familiar", strategy: "Estrategia", party: "Fiesta", thematic: "Temático", abstract: "Abstracto",
      customizable: "Cartas coleccionables", childrens: "Infantil", wargame: "Wargame", other: "Otro",
    },
    language: {
      es: "Español", en: "Inglés", fr: "Francés", de: "Alemán", other: "Otro", independent: "Independiente del idioma",
    },
    placeKind: {
      transit: "Transporte público", park: "Parque público", mall: "Centro comercial", shop: "Local comercial",
      cafe: "Café", other: null,
    },
    badge: { meeplo_team: "Equipo Meeplo", founder_seller: "Sello fundador", verified_store: "Tienda verificada" },
  };

  // ---- Text on a cover with no photo ----------------------------------------------------------
  // The iPhone's CoverTextRule over the layers this site draws (store.css, `.cover::before`).
  // Over a photo the text is always white. Over the brand colour and its pattern it is dark only
  // when the colour asks for dark text (relative luminance above 0.179), the pattern is not the
  // night sky, and dark wins at its worst place; the night sky always takes white. A cover with
  // dark text also leaves out the shade the white text has (the black the pattern ends in).

  // What each pattern lays over the colour at its darkest and lightest places under the text, as
  // [colour, opacity]: the corner glows, the board's stripes, the night sky's black. The night's
  // stars are 2 px and left out. An unknown pattern is drawn as the aurora, as the page does.
  // tests/listing-rules.test.mjs reads these alphas against store.css, so they cannot drift.
  var COVER_LAYERS = {
    aurora: [[], [["white", 0.2]]],
    lights: [[], [["white", 0.25]], [["white", 0.19]]],
    board: [[], [["white", 0.07]]],
    night: [[["black", 0.2]], [["black", 0.533]]],
  };
  // The black the pattern's gradient ends in (#00000055), which only white text keeps; the
  // publisher's cover adds its own (it never changes white's worst place, the unshaded one).
  var COVER_SHADE = 0.333;

  function coverChannels(hex) {
    return [1, 3, 5].map(function (i) { return parseInt(hex.slice(i, i + 2), 16) / 255; });
  }
  function coverLuminance(channels) {
    var linear = channels.map(function (c) {
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  }
  function coverIsColor(hex) { return typeof hex === "string" && /^#[0-9a-fA-F]{6}$/.test(hex); }

  // WCAG's contrast ratio between two luminances.
  function coverContrast(first, second) {
    return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
  }

  // The luminances of `hex` under `style`'s pattern where the text can sit, blended as the screen
  // does (in sRGB);
  // `shaded` adds the shade over each, as white text has it.
  function coverBackgrounds(hex, style, shaded) {
    var known = Object.prototype.hasOwnProperty.call(COVER_LAYERS, style);
    var places = known ? COVER_LAYERS[style] : COVER_LAYERS.aurora;
    if (shaded) {
      places = places.reduce(function (all, layers) {
        return all.concat([layers, layers.concat([["black", COVER_SHADE]])]);
      }, []);
    }
    return places.map(function (layers) {
      var channels = coverChannels(hex);
      layers.forEach(function (layer) {
        var over = layer[0] === "white" ? 1 : 0;
        channels = channels.map(function (c) { return c * (1 - layer[1]) + over * layer[1]; });
      });
      return coverLuminance(channels);
    });
  }

  // The lowest contrast of a grey text of luminance `text` (0 black, 1 white) over the luminances.
  function coverWorstContrast(text, backgrounds) {
    return Math.min.apply(null, backgrounds.map(function (background) {
      return coverContrast(text, background);
    }));
  }

  // Whether the cover takes dark text: never over a photo (white, on its shade), else `coverTextIsDark`.
  function coverIsDark(hasPhoto, hex, style) {
    return !hasPhoto && coverTextIsDark(hex, style);
  }

  // Whether dark text reads better than white on `hex` under `style`'s pattern, with no photo.
  function coverTextIsDark(hex, style) {
    if (!coverIsColor(hex) || style === "night" || coverLuminance(coverChannels(hex)) <= 0.179) return false;
    var dark = coverWorstContrast(0, coverBackgrounds(hex, style, false));
    var white = coverWorstContrast(1, coverBackgrounds(hex, style, true));
    return dark > white;
  }

  return {
    parseListingId: parseListingId,
    oldPathListingId: oldPathListingId,
    detectPlatform: detectPlatform,
    formatPrice: formatPrice,
    relativeDays: relativeDays,
    listingFacts: listingFacts,
    photoURL: photoURL,
    avatarURL: avatarURL,
    androidIntentURL: androidIntentURL,
    cartURL: cartURL,
    storeURLs: storeURLs,
    canonicalURL: canonicalURL,
    searchTitle: searchTitle,
    conditionLabel: conditionLabel,
    searchDescription: searchDescription,
    structuredData: structuredData,
    labels: labels,
    coverLayers: COVER_LAYERS,
    coverShade: COVER_SHADE,
    coverIsDark: coverIsDark,
    coverTextIsDark: coverTextIsDark,
    coverBackgrounds: coverBackgrounds,
    coverWorstContrast: coverWorstContrast,
    coverContrast: coverContrast,
  };
});
