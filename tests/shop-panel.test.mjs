// The panel inside Shopify (worker-panel/): the Worker's headers, what each state of a shop shows, and its words.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import worker, { shopIn } from '../worker-panel/worker.js';
import * as rules from '../worker-panel/public/tiendas/panel/rules.js';
import { pages, texts } from '../worker-panel/public/tiendas/panel/texts.js';

const folder = new URL('../worker-panel/public', import.meta.url);
const ASSETS = {
  async fetch(request) {
    const path = new URL(request.url).pathname;
    return readFile(new URL(folder.href + path)).then((file) => new Response(file), () => new Response('', { status: 404 }));
  },
};
const env = { ASSETS, SHOPIFY_CLIENT_ID: 'app-id', PANEL_API: 'https://api.test/panel' };
const open = (path, options, settings = env) => worker.fetch(new Request(`https://meeplo.com.mx${path}`, options), settings);
const ancestors = (response) => response.headers.get('content-security-policy');

// The Worker

test('only the admin of the shop in the address can show the panel', async () => {
  for (const shop of ['la-torre.myshopify.com', 'OTRA-2.myshopify.com']) {
    const response = await open(`/tiendas/panel?shop=${shop}&host=abc&id_token=x`);
    assert.equal(response.status, 200);
    assert.equal(ancestors(response), `frame-ancestors https://${shop.toLowerCase()} https://admin.shopify.com;`);
    const html = await response.text();
    assert.match(html, /<meta name="shopify-api-key" content="app-id">/);
    assert.match(html, /<meta name="meeplo-api" content="https:\/\/api\.test\/panel">/);
    assert.doesNotMatch(html, /%[A-Z_]+%/);
  }
});
test('an address that is not a shop\'s gets a page nobody can frame', async () => {
  const false_ = [
    '', '?shop=', '?shop=evil.com', '?shop=la-torre.myshopify.com.evil.com', '?shop=evil.com/.myshopify.com',
    '?shop=a.b.myshopify.com', '?shop=-a.myshopify.com', '?shop=la-torre.myshopify.com%20https://evil.com',
    '?shop=la-torre.myshopify.com;', '?shop=*.myshopify.com', '?shop=.myshopify.com', '?shop=la-torre.myshopify.com%0Aevil.com',
  ];
  for (const search of false_) {
    const response = await open(`/tiendas/panel${search}`);
    assert.equal(response.status, 200, search);
    assert.equal(ancestors(response), "frame-ancestors 'none';", search);
    assert.doesNotMatch(await response.text(), /app-bridge/, search);
    assert.equal(shopIn(new URL(`https://meeplo.com.mx/tiendas/panel${search}`)), null, search);
  }
});
test('without its settings the panel does not open', async () => {
  for (const settings of [{ ...env, SHOPIFY_CLIENT_ID: '' }, { ...env, PANEL_API: undefined }]) {
    const response = await open('/tiendas/panel?shop=la-torre.myshopify.com', {}, settings);
    assert.equal(ancestors(response), "frame-ancestors 'none';");
    assert.doesNotMatch(await response.text(), /shopify-api-key/);
  }
});
test('no page is kept by a browser or a search engine', async () => {
  for (const path of ['/tiendas/panel?shop=la-torre.myshopify.com', '/tiendas/panel', '/tiendas/panel/nada']) {
    const { headers } = await open(path);
    assert.equal(headers.get('cache-control'), 'no-store', path);
    assert.equal(headers.get('x-robots-tag'), 'noindex', path);
    assert.equal(headers.get('x-content-type-options'), 'nosniff', path);
    assert.ok(ancestors({ headers }), path);
  }
});
test('its scripts are served, and nothing else under its address', async () => {
  for (const file of ['panel.js', 'rules.js', 'texts.js']) {
    const response = await open(`/tiendas/panel/${file}`);
    assert.equal(response.status, 200, file);
    assert.match(response.headers.get('content-type'), /^text\/javascript/);
    assert.equal(response.headers.get('cache-control'), 'no-cache');
  }
  for (const path of ['/tiendas/panel/panel.html', '/tiendas/panel/../../worker.js', '/tiendas/panelx', '/tiendas/panel/texts.js.map', '/l/']) {
    const response = await open(path);
    assert.equal(response.status, 404, path);
    assert.equal(ancestors(response), "frame-ancestors 'none';", path);
  }
  assert.equal((await open('/tiendas/panel/?shop=la-torre.myshopify.com')).status, 200);
  assert.equal((await open('/tiendas/panel', { method: 'POST' })).status, 405);
});
test('a page that is missing in the deployment says so', async () => {
  const response = await open('/tiendas/panel', {}, { ...env, ASSETS: { fetch: async () => new Response('', { status: 404 }) } });
  assert.equal(response.status, 502);
});
test('Shopify\'s own scripts come first, from its site, and not deferred', async () => {
  const html = await (await open('/tiendas/panel?shop=la-torre.myshopify.com')).text();
  const scripts = [...html.matchAll(/<script ([^>]*)>/g)].map((match) => match[1]);
  assert.deepEqual(scripts.slice(0, 2), [
    'src="https://cdn.shopify.com/shopifycloud/app-bridge.js"', 'src="https://cdn.shopify.com/shopifycloud/polaris-2.js"',
  ]);
});

// What each state shows

const shop = { host: 'tienda.mx', currency: 'MXN', sells_in_mexico: true };
const empty = { ready: 0, published: 0, in_review: 0, sold_out: 0, skipped: 0, excluded: 0, publishing: false };
const connected = (changes = {}, summary = {}) => ({
  shop: null,
  connection: {
    state: 'connected', platform: 'shopify', site_host: 'tienda.mx', last_ok_at: '2026-12-30T21:04:00Z', skipped: {}, problem: null,
    hidden_by_team: false, stale: false, store_name: 'La Torre', store_slug: 'la-torre', store_is_public: true, confirm_problem: null,
    receives: true, ...changes, summary: { ...empty, ...summary },
  },
});
const seen = (answer) => {
  const view = rules.viewOf(answer);
  return [view.kind, view.notices.map((notice) => notice.key).join(' '), view.publish].join(' | ');
};

const match = { store_id: 's1', store_name: 'La Torre', username: 'latorre' };

test('a shop that is not connected is told how', () => {
  // Without `match` is how a server that does not look for it answers.
  assert.equal(seen({ connection: null, shop }), 'connect | approval | no');
  assert.equal(seen({ connection: null, shop, match: null }), 'connect | approval | no');
  assert.equal(seen({ connection: connected({ state: 'disconnected' }).connection, shop }), 'connect | disconnected | no');
  const view = rules.viewOf({ connection: null, shop });
  assert.deepEqual([view.account, view.games, view.match, view.obstacles], [null, null, null, []]);
});
test('the store that asked for it is offered, with nothing else to say', () => {
  for (const connection of [null, connected({ state: 'disconnected' }).connection]) {
    const view = rules.viewOf({ connection, shop, match });
    assert.deepEqual([view.kind, view.match, view.notices, view.account], ['connect', { id: 's1', name: 'La Torre', username: 'latorre' }, [], null]);
  }
  assert.equal(rules.viewOf({ ...connected(), match }).match, null, 'never to a shop that is connected');
});
test('that Meeplo approves each store is said only when there is nothing else to say first', () => {
  const keys = (answer) => rules.viewOf(answer).notices.map((notice) => notice.key);
  assert.deepEqual(keys({ connection: null, shop: null }), ['approval']);
  assert.deepEqual(keys({ connection: null, shop: { ...shop, currency: 'USD' } }), []);
  assert.deepEqual(keys({ connection: connected({ state: 'disconnected' }).connection, shop }), ['disconnected']);
});
test('what keeps it from connecting is said first', () => {
  const obstacles = (changes) => rules.viewOf({ connection: null, shop: { ...shop, ...changes } }).obstacles;
  assert.deepEqual(obstacles({ currency: 'USD' }), [{ key: 'currency', value: 'USD' }]);
  assert.deepEqual(obstacles({ sells_in_mexico: false }), [{ key: 'market' }]);
  assert.equal(obstacles({ currency: 'USD', sells_in_mexico: false }).length, 2);
  // What Shopify did not say is not held against it.
  assert.deepEqual(obstacles({ currency: null, sells_in_mexico: null }), []);
  assert.deepEqual(rules.viewOf({ connection: null, shop: null }).obstacles, []);
});
test('from the first read to being up to date', () => {
  assert.equal(seen(connected({ state: 'authorized', last_ok_at: null })), 'reading | reading | no');
  assert.equal(seen(connected({ state: 'authorized' }, { ready: 3 })), 'ready | ready | yes');
  assert.equal(seen(connected({}, { publishing: true })), 'publishing | publishing | no');
  assert.equal(seen(connected({}, { in_review: 2, published: 1 })), 'live | inReview | no');
  assert.equal(seen(connected({}, { published: 3 })), 'live | live | no');
  assert.equal(seen(connected()), 'live | empty | no');
});
test('before publishing, what is missing is said and the button waits', () => {
  assert.equal(seen(connected({ state: 'authorized' })), 'ready | empty | no');
  // Those sold out come back by themselves, so there is something to publish.
  assert.equal(seen(connected({ state: 'authorized' }, { sold_out: 1 })), 'ready | ready | yes');
  assert.equal(seen(connected({ state: 'authorized', confirm_problem: 'AI_REVIEW_REQUIRED' }, { ready: 1 })), 'ready | needsConsent | no');
  assert.equal(seen(connected({ state: 'authorized', confirm_problem: 'NOT_AVAILABLE' }, { ready: 1 })), 'ready | notAvailable | no');
});
test('something wrong comes before everything else', () => {
  assert.equal(seen(connected({ state: 'failing', problem: 'TOKEN_REJECTED' })), 'attention | TOKEN_REJECTED | no');
  assert.equal(seen(connected({ state: 'failing', problem: 'SITE_BLOCKED', stale: true })), 'attention | SITE_BLOCKED stale | no');
  assert.equal(seen(connected({ state: 'failing', problem: 'NEW_ONE' })), 'attention | OTHER | no');
  assert.equal(seen(connected({ state: 'failing' })), 'attention | OTHER | no');
  assert.equal(seen(connected({ hidden_by_team: true, problem: 'TOKEN_REJECTED', stale: true })), 'attention | hidden | no');
  assert.equal(seen(connected({ site_changed: true })), 'attention | siteChanged | no');
  // A first read that failed is not one still going on.
  assert.equal(seen(connected({ state: 'authorized', last_ok_at: null, problem: 'SHOP_EMPTY' }, { ready: 1 })), 'attention | SHOP_EMPTY | no');
});
test('what the store should know besides', () => {
  assert.equal(seen(connected({ receives: false }, { published: 1 })), 'live | live notReceiving | no');
  assert.equal(seen(connected({ receives: null }, { published: 1 })), 'live | live | no');
  assert.equal(seen(connected({ skipped: { removed_by_review: 2 } }, { published: 1 })), 'live | live removed | no');
});
test('the numbers, with every reason a game stays out', () => {
  const { games } = rules.viewOf(connected({ skipped: { no_photo: 2, no_price: 1, something_new: 3, other: 1, removed_by_review: 4 } },
    { published: 5, in_review: 6, sold_out: 7, excluded: 8 }));
  assert.deepEqual(games.problems, [{ reason: 'no_price', count: 1 }, { reason: 'no_photo', count: 2 }, { reason: 'other', count: 4 }]);
  assert.equal(games.withProblem, 7);
  assert.equal(games.removed, 4);
  assert.deepEqual([games.isPublished, games.published, games.inReview, games.soldOut, games.leftOut], [true, 5, 6, 7, 8]);
  assert.equal(rules.viewOf(connected({ state: 'authorized' })).games.isPublished, false);
  assert.equal(rules.viewOf(connected({ state: 'authorized', last_ok_at: null })).games, null);
});
test('its games in Meeplo are linked only when anyone can see the store', () => {
  assert.equal(rules.viewOf(connected()).links.games, 'https://meeplo.com.mx/t/la-torre');
  assert.equal(rules.viewOf(connected({ store_is_public: false })).links.games, null);
  assert.equal(rules.viewOf(connected({ store_slug: null })).links.games, null);
});
test('the page asks again by itself only while something is moving', () => {
  const wait = (answer) => rules.nextLook(rules.viewOf(answer));
  assert.ok(wait(connected({ state: 'authorized', last_ok_at: null })) < wait(connected({}, { publishing: true })));
  assert.ok(wait(connected({}, { in_review: 1 })) > 0);
  for (const still of [{ connection: null, shop }, connected({ state: 'authorized' }, { ready: 1 }), connected({}, { published: 1 }),
    connected({ state: 'failing', problem: 'OTHER' }, { in_review: 1 })]) assert.equal(wait(still), null);
});
test('the code is tidied as it is typed', () => {
  assert.deepEqual(['abcd2345', ' ABCD 2345 ', 'abcd-', 'ab', '', null].map(rules.tidyCode), ['ABCD-2345', 'ABCD-2345', 'ABCD', 'AB', '', '']);
});
test('Spanish for any Spanish, English for the rest', () => {
  assert.deepEqual([['es'], ['es-MX', 'en'], ['en'], ['fr'], [undefined, '', 'es-419'], ['est'], []].map((list) => rules.languageOf(...list)),
    ['es', 'es', 'en', 'en', 'es', 'en', 'en']);
});

// Its words

function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, shape(inner)]));
  return typeof value;
}
test('both languages say the same things', () => assert.deepEqual(shape(texts.en), shape(texts.es)));
test('everything the rules can show has words', async () => {
  const source = await readFile(new URL('../worker-panel/public/tiendas/panel/rules.js', import.meta.url), 'utf8');
  const keys = new Set([...source.matchAll(/key: "(\w+)"/g)].map((match) => match[1]));
  assert.ok(keys.size > 12);
  for (const { notices, obstacles, skip } of Object.values(texts)) {
    for (const key of keys) assert.ok(notices[key] ?? obstacles[key], key);
    for (const problem of ['TOKEN_REJECTED', 'SITE_BLOCKED', 'SITE_UNREACHABLE', 'SHOP_EMPTY', 'STORE_UNPAID', 'CURRENCY_CHANGED', 'OTHER']) {
      assert.equal(notices[problem].length, 2, problem);
    }
    assert.deepEqual(Object.keys(skip), rules.skipReasons);
  }
});
test('every refusal of the function has words', () => {
  const reasons = ['INVALID_CODE', 'TOO_MANY_ATTEMPTS', 'NOT_AVAILABLE', 'SITE_MISMATCH', 'CURRENCY_NOT_SUPPORTED', 'SHOP_ALREADY_CONNECTED',
    'TRY_AGAIN', 'NO_MATCH', 'NO_MEXICO_MARKET', 'NOT_AUTHORIZED_YET', 'AI_REVIEW_REQUIRED', 'INVALID_BODY', 'OTHER'];
  for (const { refusals } of Object.values(texts)) assert.deepEqual(Object.keys(refusals).sort(), [...reasons].sort());
});
test('one game is never said as many', () => {
  for (const { skip, notices } of Object.values(texts)) {
    for (const say of [...Object.values(skip), ...Object.values(notices).map(([, body]) => body).filter((body) => typeof body === 'function')]) {
      assert.doesNotMatch(say(1), /1 (juegos|games)/);
      assert.match(say(2), /2 (juegos|games)/);
    }
  }
});
test('no address or email of ours names Shopify, which its rules forbid', () => {
  for (const address of Object.values(pages)) assert.doesNotMatch(address, /shopify/i);
});
