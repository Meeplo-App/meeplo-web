// Cloudflare Worker that serves Meeplo's panel, the page a shop of Shopify sees inside its admin, at
// meeplo.com.mx/tiendas/panel. It exists for one header that GitHub Pages cannot send: who may show the page in a frame,
// which is that shop's admin and nobody else (https://shopify.dev/docs/apps/build/security/set-up-iframe-protection).
//
// The page has nothing of any shop: it asks for it with a token that Shopify gives it there (panel.js). So the shop in the
// address needs no proof here, only to be a shop's address.
const PAGE = "/tiendas/panel";
const SCRIPTS = new Set(["panel.js", "rules.js", "texts.js"]);
const SHOP = /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/;

const COMMON_HEADERS = {
  "x-content-type-options": "nosniff",
  // The address of the page carries a token of Shopify's: no other site is told more than ours.
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-robots-tag": "noindex",
};

export default {
  async fetch(request, env) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return plain(405, "Method not allowed", { allow: "GET, HEAD" });
    }
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "");
    if (path === PAGE) return page(url, env);
    const file = path.startsWith(PAGE + "/") ? path.slice(PAGE.length + 1) : "";
    return SCRIPTS.has(file) ? script(url, file, env) : plain(404, "Not found");
  },
};

/** The shop whose admin opens the page, or null for an address that is not a shop's. */
export function shopIn(url) {
  const shop = (url.searchParams.get("shop") || "").toLowerCase();
  return SHOP.test(shop) ? shop : null;
}

async function page(url, env) {
  const shop = shopIn(url);
  // Without a shop, the page opened on its own: it says where to open it from, and nobody can frame it.
  const isPanel = Boolean(shop && env.SHOPIFY_CLIENT_ID && env.PANEL_API);
  const file = await asset(url, isPanel ? "panel.html" : "outside.html", env);
  if (!file.ok) return plain(502, "Bad gateway");
  const html = isPanel ? filled(await file.text(), { CLIENT_ID: env.SHOPIFY_CLIENT_ID, API: env.PANEL_API }) : await file.text();
  return new Response(html, {
    headers: {
      ...COMMON_HEADERS,
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "content-security-policy": isPanel
        ? `frame-ancestors https://${shop} https://admin.shopify.com;`
        : "frame-ancestors 'none';",
    },
  });
}

async function script(url, file, env) {
  const found = await asset(url, file, env);
  if (!found.ok) return plain(502, "Bad gateway");
  // Asked for again each time, so a page never runs with the scripts of another version.
  return new Response(found.body, {
    headers: { ...COMMON_HEADERS, "content-type": "text/javascript; charset=utf-8", "cache-control": "no-cache" },
  });
}

function asset(url, file, env) {
  return env.ASSETS.fetch(new Request(`${url.origin}${PAGE}/${file}`));
}

/** `html` with each %NAME% in it. The values are the deployment's, never the visitor's. */
function filled(html, values) {
  return html.replace(/%([A-Z_]+)%/g, (whole, name) => (Object.hasOwn(values, name) ? values[name] : whole));
}

function plain(status, text, headers = {}) {
  return new Response(text, {
    status,
    headers: {
      ...COMMON_HEADERS,
      ...headers,
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "content-security-policy": "frame-ancestors 'none';",
    },
  });
}
