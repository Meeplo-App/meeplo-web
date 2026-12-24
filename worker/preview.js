// Link previews for shared listings, stores, game guides and publishers (Meeplo-iOS, "Public Listing Page
// Proposal/Link Previews.md"; guides and publishers: P164, design §9): what the Cloudflare Worker writes into a page's
// <head> so WhatsApp, iMessage and the like show the game's photo, title and price instead of the mascot. Pure: no
// network and no HTMLRewriter, so `node --test` covers it.
//
// Titles and descriptions come from the page's own rules (listing-rules.js, store-rules.js, guide-rules.js), so
// Google, the page and the preview read the same words. Never the seller: no username, avatar, meeting places or
// distance.
"use strict";

var MASCOT = "https://meeplo.com.mx/assets/meeplo.png";

// ==== GUIDE PREVIEW IMAGE SWITCH (the owner chose «La imagen de Meeplo» on 2026-11-30) =============================
// false: a guide's preview shows its first official photo, else Meeplo's image — the owner's choice, as the legal
// session recommended. true: without an official photo it would show the newest listing's photo instead, as the
// design (§9) first said.
// A publisher's preview never shows a listing's photo, whatever this says.
var GUIDE_PREVIEW_LISTING_PHOTO = false;
// ===================================================================================================================

// What a request to /l/, /t/, /j/ or /e/ asks for:
//   { kind: "redirect", location }  the two link forms GitHub Pages answers with 404.html, /l/<uuid> and
//                                   /t/<slug>, sent where 404.html's script sends a browser;
//   { kind: "listing", id }         /l/?id=<uuid>;
//   { kind: "store", slug }         /t/?s=<slug>;
//   { kind: "guide", slug }         /j/?s=<slug>, a game guide;
//   { kind: "publisher", slug }     /e/?s=<slug>, a publisher;
//   null                            anything else, served as GitHub Pages serves it.
function route(pathname, search, listingRules, storeRules, guideRules) {
  var oldId = listingRules.oldPathListingId(pathname);
  if (oldId) return { kind: "redirect", location: "/l/?id=" + oldId };
  var storePath = storeRules.pathRedirect(pathname, search);
  if (storePath) return { kind: "redirect", location: storePath };
  if (pathname === "/l/") {
    var id = listingRules.parseListingId(search);
    return id ? { kind: "listing", id: id } : null;
  }
  if (pathname === "/t/") {
    var slug = storeRules.parseSlug(search);
    return slug ? { kind: "store", slug: slug } : null;
  }
  if (guideRules && pathname === "/j/") {
    var guide = guideRules.parseGuideSlug(search);
    return guide ? { kind: "guide", slug: guide } : null;
  }
  if (guideRules && pathname === "/e/") {
    var publisher = guideRules.parsePublisherSlug(search);
    return publisher ? { kind: "publisher", slug: publisher } : null;
  }
  return null;
}

// The X-Robots-Tag header of an answer, which search engines read without running the page, or null for none:
//   "noindex" for every answer under /j/ or /e/ while its switch in guide-rules.js is on;
//   "noindex" for a guide's address with no guide behind it: no slug, a malformed one, or (`missing`) one the
//   database does not show — unknown, hidden or out of its dates. Its page answers 200, so without the header a
//   search engine could keep «Esta ficha ya no está disponible.» for any address someone makes up.
// A backend that is slow or fails is not `missing`: a good guide must not leave the results for that.
function robotsTag(pathname, search, guideRules, missing) {
  if (!guideRules) return null;
  if (/^\/e(\/|$)/.test(pathname)) return guideRules.NOINDEX_PUBLISHERS ? "noindex" : null;
  if (!/^\/j(\/|$)/.test(pathname)) return null;
  return guideRules.NOINDEX_GUIDES || missing || !guideRules.parseGuideSlug(search) ? "noindex" : null;
}

// True when a read's failed answer says the thing does not exist (or is not shown), not that the read went wrong.
function saysNotFound(status, text) {
  return status >= 400 && status < 500 && typeof text === "string" && text.indexOf("NOT_FOUND") !== -1;
}

// The preview of a listing from browse_listing_page's bundle: the card copy of its first photo (640 px, small
// enough for WhatsApp), else the mascot. Null when the bundle has no listing.
function listingTags(bundle, id, listingRules, apiURL) {
  var listing = bundle && bundle.listing;
  if (!listing || !listing.title) return null;
  var photo = (bundle.photos || [])[0];
  var path = photo && (photo.card_path || photo.storage_path);
  return {
    title: listingRules.searchTitle(listing),
    description: listingRules.searchDescription(listing),
    url: listingRules.canonicalURL(id),
    image: path ? listingRules.photoURL(apiURL, path) : MASCOT,
    imageType: path ? "image/jpeg" : "image/png",
    imageAlt: path ? "Foto de " + listing.title : "La mascota amarilla de Meeplo sobre un fondo morado",
    large: Boolean(path),
  };
}

// The preview of a store from browse_store_page's answer: its cover, else its logo, else the mascot. Null when
// the answer has no store.
function storeTags(page, slug, storeRules, apiURL) {
  var store = page && page.store;
  if (!store || !store.name) return null;
  var path = store.cover_photo_path || store.logo_path;
  return {
    title: storeRules.searchTitle(store),
    description: storeRules.searchDescription(store, page.play),
    url: storeRules.canonicalURL(slug),
    image: path ? storeRules.storePhotoURL(apiURL, path) : MASCOT,
    imageType: path ? "image/jpeg" : "image/png",
    imageAlt: path ? (store.cover_photo_path ? "Foto de " : "Logo de ") + store.name : "La mascota amarilla de Meeplo sobre un fondo morado",
    large: Boolean(store.cover_photo_path),
  };
}

// The preview of a game guide from browse_game_guide's answer: its first official photo, with its credit in the
// image's description; without one, Meeplo's image (or, with GUIDE_PREVIEW_LISTING_PHOTO, the newest listing's
// photo). Null when the answer has no guide. `listingPhoto` overrides the switch (tests).
function guideTags(page, slug, guideRules, apiURL, listingPhoto) {
  if (!page || !page.name) return null;
  var useListing = listingPhoto === undefined ? GUIDE_PREVIEW_LISTING_PHOTO : listingPhoto;
  var official = guideRules.officialPhotos(page)[0];
  var cover = useListing && page.cover && page.cover.photo_path ? page.cover : null;
  var tags = {
    title: guideRules.guideTitle(page),
    description: guideRules.guideDescription(page),
    url: guideRules.guideURL(slug),
    image: MASCOT,
    imageType: "image/png",
    imageAlt: "La mascota amarilla de Meeplo sobre un fondo morado",
    large: false,
  };
  if (official) {
    tags.image = guideRules.publisherPhotoURL(apiURL, official.path);
    tags.imageType = guideRules.imageType(official.path);
    tags.imageAlt = "Foto de " + page.name + ". " + official.credit;
    tags.large = true;
  } else if (cover) {
    tags.image = guideRules.listingPhotoURL(apiURL, cover.photo_path);
    tags.imageType = "image/jpeg";
    tags.imageAlt = "Foto de un anuncio de " + page.name;
    tags.large = true;
  }
  return tags;
}

// The preview of a publisher from browse_publisher_page's answer: its cover photo when it has one (a large image),
// else its logo, else Meeplo's image. Never a listing's photo. Null when the answer has no publisher.
function publisherTags(page, slug, guideRules, apiURL) {
  if (!page || !page.name) return null;
  var logo = page.logo_path;
  var cover = guideRules.publisherCoverPath(page);
  if (cover) {
    return {
      title: guideRules.publisherTitle(page),
      description: guideRules.publisherDescription(page),
      url: guideRules.publisherURL(slug),
      image: guideRules.publisherPhotoURL(apiURL, cover),
      imageType: guideRules.imageType(cover),
      imageAlt: "Portada de " + page.name,
      large: true,
    };
  }
  return {
    title: guideRules.publisherTitle(page),
    description: guideRules.publisherDescription(page),
    url: guideRules.publisherURL(slug),
    image: logo ? guideRules.publisherPhotoURL(apiURL, logo) : MASCOT,
    imageType: logo ? guideRules.imageType(logo) : "image/png",
    imageAlt: logo ? "Logo de " + page.name : "La mascota amarilla de Meeplo sobre un fondo morado",
    large: false,
  };
}

// The edits to the page's <head>, as data: `set` changes the content of a tag the page already has (matched by
// its CSS selector), `remove` drops tags that no longer apply (the mascot's fixed size), `append` adds what the
// static page lacks. The Worker applies them with HTMLRewriter.
function headEdits(tags) {
  var set = [
    { selector: 'meta[name="description"]', value: tags.description },
    { selector: 'meta[property="og:title"]', value: tags.title },
    { selector: 'meta[property="og:description"]', value: tags.description },
    { selector: 'meta[property="og:image"]', value: tags.image },
    { selector: 'meta[property="og:image:type"]', value: tags.imageType },
    { selector: 'meta[property="og:image:alt"]', value: tags.imageAlt },
    { selector: 'meta[name="twitter:card"]', value: tags.large ? "summary_large_image" : "summary" },
    { selector: 'meta[name="twitter:title"]', value: tags.title },
    { selector: 'meta[name="twitter:description"]', value: tags.description },
    { selector: 'meta[name="twitter:image"]', value: tags.image },
    { selector: 'meta[name="twitter:image:alt"]', value: tags.imageAlt },
  ];
  var remove = tags.image === MASCOT ? [] : ['meta[property="og:image:width"]', 'meta[property="og:image:height"]'];
  var append =
    '<meta property="og:url" content="' + escapeAttribute(tags.url) + '">' +
    '<link rel="canonical" href="' + escapeAttribute(tags.url) + '">';
  return { title: tags.title, set: set, remove: remove, append: append };
}

function escapeAttribute(value) {
  return String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

module.exports = {
  MASCOT: MASCOT,
  route: route,
  listingTags: listingTags,
  storeTags: storeTags,
  guideTags: guideTags,
  publisherTags: publisherTags,
  robotsTag: robotsTag,
  saysNotFound: saysNotFound,
  GUIDE_PREVIEW_LISTING_PHOTO: GUIDE_PREVIEW_LISTING_PHOTO,
  headEdits: headEdits,
  escapeAttribute: escapeAttribute,
};
