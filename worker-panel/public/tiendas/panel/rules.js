// Pure rules of the panel: from what Meeplo answers of a shop to what its page shows. No page here and no network, so
// `node --test` runs it as it is.

/** How the shop is doing, which decides what the page shows. */
export const kinds = {
  /** Not connected, or no longer. */
  connect: "connect",
  /** Just connected: its first read has not ended. */
  reading: "reading",
  /** Read, and waiting for the store to publish. */
  ready: "ready",
  /** Published: its games are going out. */
  publishing: "publishing",
  live: "live",
  /** Something keeps it from being up to date. */
  attention: "attention",
};

const seconds = 1_000;
/** How long the page waits to ask again while something is moving on its own. */
const waits = { [kinds.reading]: 6 * seconds, [kinds.publishing]: 15 * seconds, review: 30 * seconds };

/** The reasons a game stays out that the store can mend, from the easiest, and one for any this page does not know. */
export const skipReasons = ["no_price", "no_photo", "photo_format", "bad_title", "bad_url", "blocked_terms", "over_limit", "other"];
/** This one is said apart, on top: it is a decision about the game, not something it lacks. */
const removedReason = "removed_by_review";

/** Problems that Meeplo says as they are; any other is only "we will try again". */
const knownProblems = new Set([
  "TOKEN_REJECTED", "SITE_BLOCKED", "SITE_UNREACHABLE", "SHOP_EMPTY", "STORE_UNPAID", "CURRENCY_CHANGED",
]);

export function kindOf(connection) {
  if (!connection || connection.state === "disconnected") return kinds.connect;
  if (connection.hidden_by_team || connection.site_changed || connection.problem || connection.state === "failing") {
    return kinds.attention;
  }
  if (connection.state === "authorized") return connection.last_ok_at ? kinds.ready : kinds.reading;
  return summaryOf(connection).publishing ? kinds.publishing : kinds.live;
}

/**
 * Everything the page shows: `kind`, `notices` (what is said on top, each { key, tone, value? }), `obstacles` (what keeps the
 * shop from connecting), `match` (the store of Meeplo that asked for this shop, { id, name, username }, or null), `account`
 * ({ name } or null), `games` (the numbers, or null before there are any), `publish` (whether the button to publish shows:
 * "yes", "no" or why not) and `links`.
 */
export function viewOf({ connection, shop, match }) {
  const kind = kindOf(connection);
  if (kind === kinds.connect) {
    const obstacles = obstaclesOf(shop);
    return {
      kind, account: null, games: null, publish: "no", links: { games: null }, obstacles,
      match: match ? { id: match.store_id, name: match.store_name, username: match.username } : null,
      notices: match ? [] : connectNotices(connection, obstacles),
    };
  }
  const games = kind === kinds.reading ? null : gamesOf(connection);
  return {
    kind,
    account: { name: connection.store_name ?? "", host: connection.site_host ?? "" },
    games,
    publish: publishOf(connection, games),
    links: { games: connection.store_is_public && connection.store_slug ? storeURL(connection.store_slug) : null },
    notices: noticesOf(kind, connection, games),
    obstacles: [],
    match: null,
  };
}

/** Without a store to offer: that Meeplo approves each one first, unless it already did or the shop has something to change. */
function connectNotices(connection, obstacles) {
  if (connection) return [{ key: "disconnected", tone: "info" }];
  return obstacles.length > 0 ? [] : [{ key: "approval", tone: "info" }];
}

/** What the shop needs to change before it can connect, as far as Shopify says. */
function obstaclesOf(shop) {
  if (!shop) return [];
  return [
    shop.currency && shop.currency !== "MXN" ? { key: "currency", value: shop.currency } : null,
    shop.sells_in_mexico === false ? { key: "market" } : null,
  ].filter(Boolean);
}

function noticesOf(kind, connection, games) {
  const notices = [];
  if (connection.hidden_by_team) {
    notices.push({ key: "hidden", tone: "critical" });
  } else if (connection.site_changed) {
    notices.push({ key: "siteChanged", tone: "critical" });
  } else if (kind === kinds.attention) {
    const problem = knownProblems.has(connection.problem) ? connection.problem : "OTHER";
    notices.push({ key: problem, tone: problem === "OTHER" ? "warning" : "critical", value: connection.site_host });
  }
  if (kind === kinds.attention && connection.stale && !connection.hidden_by_team) {
    notices.push({ key: "stale", tone: "warning" });
  }
  if (kind === kinds.reading) notices.push({ key: "reading", tone: "info" });
  if (kind === kinds.ready) notices.push(readyNotice(connection, games));
  if (kind === kinds.publishing) notices.push({ key: "publishing", tone: "info" });
  if (kind === kinds.live) notices.push(liveNotice(games));
  if (games?.removed > 0) notices.push({ key: "removed", tone: "warning", value: games.removed });
  if (connection.receives === false) notices.push({ key: "notReceiving", tone: "warning" });
  return notices;
}

/** What is missing for the games to go out: some in the channel, something of the store's in Meeplo, or only its yes. */
function readyNotice(connection, games) {
  if (canGoOut(games) === 0) return { key: "empty", tone: "warning" };
  if (connection.confirm_problem === "AI_REVIEW_REQUIRED") return { key: "needsConsent", tone: "warning" };
  if (connection.confirm_problem) return { key: "notAvailable", tone: "warning" };
  return { key: "ready", tone: "info", value: games.ready };
}

function liveNotice(games) {
  if (games.inReview > 0) return { key: "inReview", tone: "info", value: games.inReview };
  if (games.published === 0) return { key: "empty", tone: "warning" };
  return { key: "live", tone: "success", value: games.published };
}

function publishOf(connection, games) {
  return connection.state === "authorized" && games && !connection.confirm_problem && !connection.problem
    && !connection.hidden_by_team && canGoOut(games) > 0 ? "yes" : "no";
}

/** Those sold out go out by themselves when there are more. */
function canGoOut(games) {
  return games.ready + games.soldOut;
}

function gamesOf(connection) {
  const summary = summaryOf(connection);
  const { [removedReason]: removed = 0, ...skipped } = connection.skipped ?? {};
  const counts = new Map(skipReasons.map((reason) => [reason, 0]));
  for (const [name, count] of Object.entries(skipped)) {
    const reason = counts.has(name) ? name : "other";
    counts.set(reason, counts.get(reason) + count);
  }
  const problems = [...counts].filter(([, count]) => count > 0).map(([reason, count]) => ({ reason, count }));
  return {
    isPublished: connection.state !== "authorized",
    ready: summary.ready ?? 0,
    published: summary.published ?? 0,
    inReview: summary.in_review ?? 0,
    soldOut: summary.sold_out ?? 0,
    leftOut: summary.excluded ?? 0,
    withProblem: problems.reduce((sum, problem) => sum + problem.count, 0),
    removed,
    problems,
    readAt: connection.last_ok_at ?? null,
  };
}

function summaryOf(connection) {
  return connection.summary ?? {};
}

/** In how many milliseconds the page asks again by itself; null when nothing is moving. */
export function nextLook(view) {
  if (view.kind === kinds.live && view.games.inReview > 0) return waits.review;
  return waits[view.kind] ?? null;
}

/** The code as it is written, whatever the store typed: "abcd 2345" is ABCD-2345. */
export function tidyCode(text) {
  const letters = String(text ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return letters.length > 4 ? `${letters.slice(0, 4)}-${letters.slice(4)}` : letters;
}

/** Spanish for a panel in any Spanish, English for the rest. */
export function languageOf(...candidates) {
  const found = candidates.find((candidate) => typeof candidate === "string" && candidate);
  return found && /^es\b/i.test(found) ? "es" : "en";
}

export function storeURL(slug) {
  return `https://meeplo.com.mx/t/${encodeURIComponent(slug)}`;
}

/** Shopify's list of every product with the channels each one is in, where games go in and out of Meeplo's. */
export const bulkEditorURL = "shopify://admin/bulk/product?resource_name=Product&edit=sales_channels";
export const marketsURL = "shopify://admin/markets";
