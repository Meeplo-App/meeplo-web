// Cloudflare Worker in front of GitHub Pages, on meeplo.com.mx/l/*, /t/*, /j/*, /e/* and meeplo.com.mx/sitemap.txt
// only (wrangler.toml).
// It serves GitHub Pages' page with the listing's, the store's, the game guide's or the publisher's own preview tags,
// so a shared link shows its photo, title and price. An answer search engines must not keep (a publisher's page while
// its switch in guide-rules.js is on, a guide that does not exist or is hidden) carries `X-Robots-Tag: noindex`. Whatever goes wrong — an unknown or sold listing, a hidden store or
// guide, a slow or failing backend — it returns the page exactly as GitHub Pages served it: the worst case is
// today's generic preview.
// Every visitor gets the same HTML; nothing depends on who asks (no user-agent checks: that would be cloaking).
import listingRules from "../assets/listing-rules.js";
import storeRules from "../assets/store-rules.js";
import guideRules from "../assets/guide-rules.js";
import preview from "./preview.js";

const TIMEOUT_MS = 1500;
const CACHE_SECONDS = 300;
const SITEMAP_PATH = "/sitemap.txt";
const SITEMAP_TIMEOUT_MS = 10000;
const SITEMAP_CACHE_SECONDS = 3600;
// What lookUp answers for a guide the database does not show, unlike null, a read that failed.
const MISSING = "missing";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const robots = preview.robotsTag(url.pathname, url.search, guideRules);
    const answer = await serve(request, env, ctx, url);
    return robots ? withRobots(answer, robots) : answer;
  },
};

// The page for one request: a redirect, GitHub Pages' page as it is, or with the preview tags written in.
async function serve(request, env, ctx, url) {
  if (request.method !== "GET" && request.method !== "HEAD") return fetch(request);
  if (url.pathname === SITEMAP_PATH) return sitemap(request, env, ctx);

  const target = preview.route(url.pathname, url.search, listingRules, storeRules, guideRules);
  if (target && target.kind === "redirect") return Response.redirect(url.origin + target.location, 301);
  if (!target || request.method === "HEAD") return fetch(originRequest(request, url, env));

  const cache = caches.default;
  const cacheKey = new Request(url.toString(), { method: "GET" });
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  const [page, tags] = await Promise.all([
    fetch(originRequest(request, url, env, true)),
    lookUp(target, env).catch(() => null),
  ]);
  if (tags === MISSING) return withRobots(page, preview.robotsTag(url.pathname, url.search, guideRules, true));
  const type = page.headers.get("content-type") || "";
  if (!tags || page.status !== 200 || !type.includes("text/html")) return page;

  const response = rewrite(page, preview.headEdits(tags));
  ctx.waitUntil(cache.put(cacheKey, response.clone()));
  return response;
}

// The same answer with the robots header (a fetched response's headers cannot be changed in place).
function withRobots(response, value) {
  const headers = new Headers(response.headers);
  headers.set("x-robots-tag", value);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

// The sitemap on meeplo.com.mx's own host, so Search Console accepts it and reports on it (it refuses a sitemap on
// another host). The list itself is Meeplo-iOS's `sitemap` Edge Function, unchanged. Kept an hour at the edge; when
// the function fails it answers 503, which tells Google to come back later (a 404 or an empty list would not).
async function sitemap(request, env, ctx) {
  const cache = caches.default;
  const cacheKey = new Request(new URL(request.url).origin + SITEMAP_PATH, { method: "GET" });
  let response = await cache.match(cacheKey);
  if (!response) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), SITEMAP_TIMEOUT_MS);
    let text = null;
    try {
      const answer = await fetch(env.SUPABASE_URL + "/functions/v1/sitemap/sitemap.txt", { signal: controller.signal });
      const body = answer.ok ? await answer.text() : "";
      if (body.startsWith("https://")) text = body;
    } catch (error) {
      text = null;
    } finally {
      clearTimeout(timer);
    }
    if (text === null) {
      return new Response("Sitemap unavailable, try again later.\n", {
        status: 503,
        headers: { "content-type": "text/plain; charset=utf-8", "retry-after": "3600", "cache-control": "no-store" },
      });
    }
    response = new Response(text, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "public, max-age=" + SITEMAP_CACHE_SECONDS,
      },
    });
    ctx.waitUntil(cache.put(cacheKey, response.clone()));
  }
  return request.method === "HEAD" ? new Response(null, { headers: response.headers }) : response;
}

// GitHub Pages' copy of the page. Conditional headers are dropped when the page is to be rewritten, or a 304
// would leave a browser with its earlier, generic copy. ORIGIN points `wrangler dev` at the live site.
function originRequest(request, url, env, fresh) {
  const address = env.ORIGIN ? new URL(url.pathname + url.search, env.ORIGIN).toString() : request.url;
  const headers = new Headers(request.headers);
  if (fresh) {
    headers.delete("if-none-match");
    headers.delete("if-modified-since");
  }
  return new Request(address, { method: request.method, headers, redirect: "manual" });
}

// The listing's, the store's, the guide's or the publisher's preview tags, or null. Uses the functions the pages
// themselves call with the publishable key, so nothing new is granted to anyone. Guides and publishers are asked
// for as the web asks (no p_in_app). A guide the database does not show is MISSING.
async function lookUp(target, env) {
  if (target.kind === "listing") {
    const bundle = await rpc(env, "browse_listing_page", { p_listing_id: target.id });
    return bundle && preview.listingTags(bundle, target.id, listingRules, env.SUPABASE_URL);
  }
  if (target.kind === "guide") {
    const page = await rpc(env, "browse_game_guide", { p_slug: target.slug }, true);
    if (page === MISSING) return MISSING;
    return page && preview.guideTags(page, target.slug, guideRules, env.SUPABASE_URL);
  }
  if (target.kind === "publisher") {
    const page = await rpc(env, "browse_publisher_page", { p_slug: target.slug });
    return page && preview.publisherTags(page, target.slug, guideRules, env.SUPABASE_URL);
  }
  const page =
    (await rpc(env, "browse_store_page", { p_slug: target.slug, p_with_play_places: true })) ||
    (await rpc(env, "browse_store_page", { p_slug: target.slug }));
  return page && preview.storeTags(page, target.slug, storeRules, env.SUPABASE_URL);
}

// The function's answer, or null when it refuses or fails; with `tellMissing`, MISSING when it says NOT_FOUND.
async function rpc(env, name, body, tellMissing) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(env.SUPABASE_URL + "/rest/v1/rpc/" + name, {
      method: "POST",
      headers: {
        apikey: env.SUPABASE_KEY,
        Authorization: "Bearer " + env.SUPABASE_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (response.ok) return await response.json();
    return tellMissing && preview.saysNotFound(response.status, await response.text()) ? MISSING : null;
  } finally {
    clearTimeout(timer);
  }
}

function rewrite(page, edits) {
  let appended = false;
  let rewriter = new HTMLRewriter()
    .on("title", { element: (element) => element.setInnerContent(edits.title) })
    .on("head", {
      element: (element) =>
        element.onEndTag((end) => {
          if (!appended) end.before(edits.append, { html: true });
          appended = true;
        }),
    });
  for (const edit of edits.set) {
    rewriter = rewriter.on(edit.selector, { element: (element) => element.setAttribute("content", edit.value) });
  }
  for (const selector of edits.remove) {
    rewriter = rewriter.on(selector, { element: (element) => element.remove() });
  }
  const response = rewriter.transform(page);
  // The body is already decoded here. Keeping GitHub's `content-encoding: gzip` made the cached copy come back
  // compressed twice (seen with `wrangler dev`); Cloudflare compresses the answer itself for whoever asks.
  const headers = new Headers(response.headers);
  headers.delete("content-encoding");
  headers.delete("content-length");
  headers.delete("etag");
  headers.delete("last-modified");
  headers.set("cache-control", "public, max-age=" + CACHE_SECONDS);
  return new Response(response.body, { status: response.status, headers });
}
