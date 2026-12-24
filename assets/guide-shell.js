// What the guide page (/j/) and the publisher page (/e/) share, as store.js and listing.js do it: the backend, the
// download buttons, the banner, the «Necesitas la app» sheet with «Abrir en la app», the counts, the share button
// and a few DOM helpers. It sets window.MeeploShell; each page's own script (guide.js, publisher.js) does the rest.
(function () {
  "use strict";

  var BACKENDS = {
    production: { url: "https://szulqqeyuxjqpynvggvy.supabase.co", key: "sb_publishable_6C523n0LIzhj56sVMvh5NA_y_7yM41w" },
    staging:    { url: "https://osakliycgbzjasdyxsam.supabase.co", key: "sb_publishable_tJmwwVKApf6blc5Rs10JwA_dkgGtYTc" },
    local:      { url: "http://127.0.0.1:54321",                   key: "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH" },
  };
  // Flipped to true once the iOS app registers com.meeplo.meeploapp as a URL scheme (as in listing.js and store.js).
  var IOS_SCHEME_REGISTERED = false;
  var APP_STORE_ID = "6824672527";
  var APPLE_STORE_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.4 12.7c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.3.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.8-1.1-2.8-4.1zM14 5.3c.7-.8 1.1-2 1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.9-1.4z"/></svg>';
  var PLAY_SVG = '<svg viewBox="0 0 24 26" fill="none" aria-hidden="true"><path d="M3 2 22 13 3 24V2Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="m3 2 12 16M3 24 15 8" stroke="currentColor" stroke-width="1.3"/></svg>';

  var listing = window.MeeploListing;
  var rules = window.MeeploGuide;
  var backend = chooseBackend();
  var platform = listing.detectPlatform({
    userAgent: navigator.userAgent,
    maxTouchPoints: navigator.maxTouchPoints,
    uaPlatform: navigator.userAgentData && navigator.userAgentData.platform,
  });
  var $ = function (id) { return document.getElementById(id); };

  // ?env=staging|local switch the backend only on localhost. With env=local, ?port= picks another local stack's API
  // port (a UI-test lane's, or an isolated stack's), as on /buscar/, /lugares/ and /t/.
  function chooseBackend() {
    var isLocalHost = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    var params = new URLSearchParams(location.search);
    var env = params.get("env");
    if (!isLocalHost || !env || !BACKENDS[env]) return BACKENDS.production;
    var chosen = BACKENDS[env];
    var port = params.get("port");
    if (env === "local" && /^\d{4,5}$/.test(port || "")) chosen = { url: "http://127.0.0.1:" + port, key: chosen.key };
    return chosen;
  }

  // Keeps ?env= and ?port= on the page's own links while testing locally (as /buscar/ does); nothing in production.
  function href(path) {
    if (backend === BACKENDS.production) return path;
    var params = new URLSearchParams(location.search);
    var extra = new URLSearchParams();
    ["env", "port"].forEach(function (name) { if (params.get(name)) extra.set(name, params.get(name)); });
    var text = extra.toString();
    return text ? path + (path.indexOf("?") === -1 ? "?" : "&") + text : path;
  }

  function headers() {
    return { apikey: backend.key, Authorization: "Bearer " + backend.key, "Content-Type": "application/json" };
  }

  // One read: { kind: "found", data } | { kind: "unavailable" } (NOT_FOUND) | { kind: "generic" } (anything else).
  function read(name, args) {
    return fetch(backend.url + "/rest/v1/rpc/" + name, {
      method: "POST", headers: headers(), body: JSON.stringify(args),
    }).then(function (response) {
      return response.text().then(function (text) {
        if (response.ok) return { kind: "found", data: JSON.parse(text) };
        if (text.indexOf("NOT_FOUND") !== -1) return { kind: "unavailable" };
        return { kind: "generic" };
      });
    }).catch(function () { return { kind: "generic" }; });
  }

  // A count, fire and forget (contract §4 and §4b): never awaited, never retried, every error ignored. keepalive
  // lets it finish when the tap leaves the page.
  function send(name, body) {
    try {
      fetch(backend.url + "/rest/v1/rpc/" + name, {
        method: "POST", headers: headers(), keepalive: true, body: JSON.stringify(body),
      }).catch(function () {});
    } catch (e) { /* counting never gets in the way */ }
  }

  // log_guide_stat: one more for a guide.
  function count(slug, metric, source) {
    send("log_guide_stat", rules.statBody(slug, metric, source));
  }

  // log_publisher_stat: one more for a publisher's page.
  function countPublisher(slug, metric, source) {
    send("log_publisher_stat", rules.publisherStatBody(slug, metric, source));
  }

  // Runs `then` once per browser session for `key` (sessionStorage, which the privacy notice 1.10 names); every load
  // when the browser keeps no session storage.
  function once(key, then) {
    var seen = false;
    try {
      seen = sessionStorage.getItem(key) === "1";
      if (!seen) sessionStorage.setItem(key, "1");
    } catch (e) { /* private mode */ }
    if (!seen) then();
  }

  // One view per guide, or per publisher's page, and browser session.
  function countViewOnce(slug, source) {
    once(rules.viewKey(slug), function () { count(slug, "view", source); });
  }
  function countPublisherViewOnce(slug, source) {
    once(rules.publisherViewKey(slug), function () { countPublisher(slug, "view", source); });
  }

  // The share button: the browser's share sheet where there is one, else the link copied, else the link shown.
  // `onShare` (the count) runs once the sheet is asked for. `data` is { title, text, url }.
  function wireShare(button, status, data, onShare) {
    button.onclick = function () {
      if (onShare) onShare();
      if (navigator.share) {
        navigator.share(data).catch(function () {});
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(data.url).then(function () { status.textContent = "Enlace copiado"; },
                                                     function () { status.textContent = data.url; });
      } else {
        status.textContent = data.url;
      }
    };
  }

  // ---- Head tags --------------------------------------------------------------------------------------------------

  function setMeta(attribute, name, content) {
    var meta = document.querySelector("meta[" + attribute + '="' + name + '"]');
    if (!meta) { meta = document.createElement("meta"); meta.setAttribute(attribute, name); document.head.appendChild(meta); }
    meta.content = content;
  }

  // The title, description and canonical address of what loaded; noindex while the page's switch in guide-rules.js
  // (`closed`) says so.
  function setSearchTags(title, description, url, closed) {
    document.title = title;
    setMeta("name", "description", description);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", url);
    var link = document.querySelector('link[rel="canonical"]');
    if (!link) { link = document.createElement("link"); link.rel = "canonical"; document.head.appendChild(link); }
    link.href = url;
    if (closed) noindex();
  }

  function noindex() { setMeta("name", "robots", "noindex"); }

  // ---- DOM helpers ------------------------------------------------------------------------------------------------

  function text(tag, className, value) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = value;
    return node;
  }

  // A link out of Meeplo, in a new tab, with ↗. `onOpen` runs on the tap (a count).
  function linkOut(label, href, className, onOpen) {
    var a = document.createElement("a");
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener nofollow";
    if (className) a.className = className;
    a.textContent = label;
    var arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = " ↗"; // a no-break space: a flex button drops a plain leading one
    a.appendChild(arrow);
    if (onOpen) a.addEventListener("click", onOpen);
    return a;
  }

  // An image of a public bucket: a listing's photo or a publisher's.
  function photoURL(picture) {
    return picture.bucket === "publisher-photos"
      ? rules.publisherPhotoURL(backend.url, picture.path)
      : rules.listingPhotoURL(backend.url, picture.path);
  }

  // ---- Stores, banner and sheet -----------------------------------------------------------------------------------

  function storeButton(which, compact) {
    var a = document.createElement("a");
    a.className = "store";
    a.href = listing.storeURLs[which];
    a.rel = "noopener";
    a.innerHTML = (which === "ios" ? APPLE_STORE_SVG : PLAY_SVG) +
      (compact ? (which === "ios" ? "App Store" : "Google Play")
               : (which === "ios" ? "Descargar en el App Store" : "Descargar en Google Play"));
    return a;
  }

  function fillStores() {
    var which = platform === "other" ? ["ios", "android"] : [platform];
    document.querySelectorAll("[data-stores]").forEach(function (box) {
      box.textContent = "";
      var compact = box.hasAttribute("data-compact");
      (compact && which.length > 1 ? ["ios"] : which).forEach(function (w) { box.appendChild(storeButton(w, compact)); });
    });
  }

  function showBanner() {
    var dismissed = false;
    try { dismissed = sessionStorage.getItem("banner.dismissed") === "1"; } catch (e) { /* private mode */ }
    $("banner").hidden = dismissed;
  }

  // The sheet that every account action opens: why the app is needed, the download buttons and, where the app can
  // be opened from the page, «Abrir en la app» with the app's own scheme. `app` is { kind, slug } or null.
  function wireSheet(reasons, app) {
    var sheet = $("sheet");
    function open(reason) {
      $("sheet-reason").textContent = reasons[reason] || reasons.default;
      $("open-app").hidden = !app || !(platform === "android" || (platform === "ios" && IOS_SCHEME_REGISTERED));
      if (typeof sheet.showModal === "function") { if (!sheet.open) sheet.showModal(); }
      else sheet.setAttribute("open", "");
    }
    function close() {
      if (typeof sheet.close === "function") sheet.close(); else sheet.removeAttribute("open");
    }
    document.addEventListener("click", function (event) {
      var target = event.target.closest("[data-needs-app]");
      if (target && !target.disabled) { event.preventDefault(); open(target.getAttribute("data-needs-app")); }
    });
    sheet.querySelector(".later").addEventListener("click", close);
    $("open-app").addEventListener("click", function () {
      if (!app) return;
      if (platform === "android") location.href = rules.androidIntentURL(app.kind, app.slug, location.href);
      else if (platform === "ios") location.href = rules.appSchemeURL(app.kind, app.slug);
    });
    $("banner").querySelector(".close").addEventListener("click", function () {
      try { sessionStorage.setItem("banner.dismissed", "1"); } catch (e) { /* private mode */ }
      $("banner").hidden = true;
    });
  }

  // Smart App Banner on iPhone: the page's address goes to the app.
  function appArgument(url) {
    var meta = document.querySelector('meta[name="apple-itunes-app"]');
    if (meta) meta.content = "app-id=" + APP_STORE_ID + ", app-argument=" + url;
  }

  window.MeeploShell = {
    backend: backend,
    platform: platform,
    $: $,
    href: href,
    read: read,
    count: count,
    countPublisher: countPublisher,
    countViewOnce: countViewOnce,
    countPublisherViewOnce: countPublisherViewOnce,
    wireShare: wireShare,
    setSearchTags: setSearchTags,
    noindex: noindex,
    text: text,
    linkOut: linkOut,
    photoURL: photoURL,
    fillStores: fillStores,
    showBanner: showBanner,
    wireSheet: wireSheet,
    appArgument: appArgument,
  };
})();
