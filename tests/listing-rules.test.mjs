import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const rules = createRequire(import.meta.url)('../assets/listing-rules.js');

const UUID = '8a7f3b2e-1c4d-4e5f-9a0b-1c2d3e4f5a6b';

test('parseListingId accepts a lowercase uuid', () => assert.equal(rules.parseListingId(`?id=${UUID}`), UUID));
test('parseListingId lowercases an uppercase one', () => assert.equal(rules.parseListingId(`?id=${UUID.toUpperCase()}`), UUID));
test('parseListingId ignores other parameters', () => assert.equal(rules.parseListingId(`?utm=x&id=${UUID}&env=staging`), UUID));
test('parseListingId refuses 32 chars without dashes, empty and missing', () => {
  assert.equal(rules.parseListingId('?id=8a7f3b2e1c4d4e5f9a0b1c2d3e4f5a6b'), null);
  assert.equal(rules.parseListingId('?id='), null);
  assert.equal(rules.parseListingId(''), null);
  assert.equal(rules.parseListingId('?id=zzz'), null);
});
test('oldPathListingId reads /l/<uuid> with or without a trailing slash', () => {
  assert.equal(rules.oldPathListingId(`/l/${UUID}/`), UUID);
  assert.equal(rules.oldPathListingId(`/l/${UUID.toUpperCase()}`), UUID);
  assert.equal(rules.oldPathListingId('/l/'), null);
  assert.equal(rules.oldPathListingId('/privacidad/'), null);
});
test('detectPlatform iPhone', () =>
  assert.equal(rules.detectPlatform({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X)', maxTouchPoints: 5 }), 'ios'));
test('detectPlatform iPadOS with a Mac user agent', () =>
  assert.equal(rules.detectPlatform({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15', maxTouchPoints: 5 }), 'ios'));
test('detectPlatform a real Mac', () =>
  assert.equal(rules.detectPlatform({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', maxTouchPoints: 0 }), 'other'));
test('detectPlatform Android, uaPlatform first', () => {
  assert.equal(rules.detectPlatform({ userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9)', maxTouchPoints: 5 }), 'android');
  assert.equal(rules.detectPlatform({ userAgent: 'x', maxTouchPoints: 0, uaPlatform: 'Android' }), 'android');
  assert.equal(rules.detectPlatform({ userAgent: 'Mozilla/5.0 (Windows NT 10.0)', maxTouchPoints: 0, uaPlatform: 'Windows' }), 'other');
});
test('formatPrice', () => {
  assert.equal(rules.formatPrice('650.00', 'MXN'), '$650');
  assert.equal(rules.formatPrice(1250, 'MXN'), '$1,250');
  assert.equal(rules.formatPrice('99.5', 'MXN'), '$99.50');
  assert.equal(rules.formatPrice(10, 'USD'), '$10 USD');
});
test('relativeDays', () => {
  const now = new Date('2026-11-02T12:00:00Z');
  assert.equal(rules.relativeDays('2026-11-02T08:00:00Z', now), 'hoy');
  assert.equal(rules.relativeDays('2026-11-01T08:00:00Z', now), 'ayer');
  assert.equal(rules.relativeDays('2026-10-25T08:00:00Z', now), 'hace 8 días');
  assert.equal(rules.relativeDays('2026-09-01T08:00:00Z', now), 'hace 2 meses');
  assert.equal(rules.relativeDays('2026-10-03T08:00:00Z', now), 'hace 1 mes');
});
test('photoURL and avatarURL point at the public buckets', () => {
  assert.equal(rules.photoURL('https://x.supabase.co', 'u/l/front.jpg'), 'https://x.supabase.co/storage/v1/object/public/listing-photos/u/l/front.jpg');
  assert.equal(rules.avatarURL('https://x.supabase.co', 'u/avatar.jpg'), 'https://x.supabase.co/storage/v1/object/public/avatars/u/avatar.jpg');
});
test('a chosen meeple is drawn from the site, never from Storage', () => {
  assert.equal(rules.avatarURL('https://x.supabase.co', 'meeple/verde.png'), '/assets/meeple/verde.png');
  assert.equal(rules.avatarURL('https://x.supabase.co', 'meeple/dorado.png'), 'https://x.supabase.co/storage/v1/object/public/avatars/meeple/dorado.png');
});
test('androidIntentURL carries the id and falls back to the page', () =>
  assert.match(rules.androidIntentURL(`https://meeplo.com.mx/l/?id=${UUID}`),
    new RegExp(`^intent://meeplo\\.com\\.mx/l/\\?id=${UUID}#Intent;scheme=https;package=com\\.meeplo\\.meeploapp;S\\.browser_fallback_url=https%3A%2F%2Fmeeplo\\.com\\.mx%2Fl%2F%3Fid%3D${UUID};end$`)));
test('labels and store URLs', () => {
  assert.equal(rules.labels.condition.like_new, 'Como nuevo');
  assert.equal(rules.labels.condition.sealed, 'Sellado');
  assert.equal(rules.storeURLs.ios, 'https://apps.apple.com/mx/app/meeplo/id6824672527');
  assert.equal(rules.storeURLs.android, 'https://play.google.com/store/apps/details?id=com.meeplo.meeploapp');
});

const LISTING = { title: 'Catan', condition: 'good', price_amount: '650.00', price_currency: 'MXN',
  description: 'Completo,  con\ninstrucciones en español.' };
test('canonicalURL keeps only the id', () =>
  assert.equal(rules.canonicalURL(UUID), `https://meeplo.com.mx/l/?id=${UUID}`));
test('searchTitle says used or sealed and the price', () => {
  assert.equal(rules.searchTitle(LISTING), 'Catan usado · $650 · Meeplo');
  assert.equal(rules.searchTitle({ ...LISTING, condition: 'sealed' }), 'Catan sellado · $650 · Meeplo');
});
test('searchDescription leads with the condition and price, then the description', () => {
  assert.equal(rules.searchDescription(LISTING),
    'Catan, buen estado, por $650 MXN en Meeplo. Completo, con instrucciones en español.');
  assert.equal(rules.searchDescription({ ...LISTING, condition: 'sealed', description: null }),
    'Catan, sellado, por $650 MXN en Meeplo.');
});
test('searchDescription stops at 160 characters on a word', () => {
  const text = rules.searchDescription({ ...LISTING, description: 'palabra '.repeat(40) });
  assert.ok(text.length <= 160);
  assert.match(text, /palabra…$/);
});
test('structuredData is a Product with an in-stock Offer and never the seller', () => {
  const data = rules.structuredData(LISTING, UUID, ['https://x/a.jpg']);
  assert.equal(data['@type'], 'Product');
  assert.equal(data.offers.price, '650');
  assert.equal(data.offers.priceCurrency, 'MXN');
  assert.equal(data.offers.itemCondition, 'https://schema.org/UsedCondition');
  assert.equal(data.offers.availability, 'https://schema.org/InStock');
  assert.deepEqual(data.image, ['https://x/a.jpg']);
  assert.equal(rules.structuredData({ ...LISTING, condition: 'sealed' }, UUID, []).offers.itemCondition,
    'https://schema.org/NewCondition');
  assert.equal(rules.structuredData({ ...LISTING, condition: 'sealed' }, UUID, []).image, undefined);
  assert.ok(!JSON.stringify(data).includes('seller'));
});

test('a sealed copy with a note on its box is named so; the note alone on another state is not', () => {
  const boxed = { ...LISTING, condition: 'sealed', box_note: 'Esquina golpeada', description: null };
  assert.equal(rules.conditionLabel(boxed), 'Sellado, caja con detalles');
  assert.equal(rules.conditionLabel({ ...LISTING, condition: 'sealed' }), 'Sellado');
  assert.equal(rules.conditionLabel({ ...LISTING, box_note: 'Esquina golpeada' }), 'Buen estado');
  assert.equal(rules.conditionLabel({ ...LISTING, box_note: null }), 'Buen estado');
  assert.equal(rules.searchDescription(boxed), 'Catan, sellado, caja con detalles, por $650 MXN en Meeplo.');
  // Still a new copy for Google, and still «sellado» in the title.
  assert.equal(rules.structuredData(boxed, UUID, []).offers.itemCondition, 'https://schema.org/NewCondition');
  assert.equal(rules.searchTitle(boxed), 'Catan sellado · $650 · Meeplo');
});

test('listingFacts lists the facts in the page order and keeps only the dates out of snippets', () => {
  const now = new Date('2026-11-02T12:00:00Z');
  const facts = rules.listingFacts({
    condition: 'good', completeness: 'Completo', category: 'abstract', languages: ['es'],
    is_expansion: true, extras: 'Fundas', created_at: '2026-11-01T08:00:00Z', confirmed_at: '2026-10-30T08:00:00Z',
  }, now);
  assert.deepEqual(facts.map((f) => [f.label, f.value, f.nosnippet]), [
    ['Estado', 'Buen estado', false],
    ['Completo', 'Completo', false],
    ['Categoría', 'Abstracto', false],
    ['Idioma', 'Español', false],
    ['Tipo', 'Expansión', false],
    ['Extras', 'Fundas', false],
    ['Publicado', 'ayer', true],
    ['Confirmado', 'hace 3 días', true],
  ]);
});
test('listingFacts leaves out what a listing does not have', () => {
  const facts = rules.listingFacts({ condition: 'sealed', box_note: 'Esquina golpeada', category: 'family', created_at: '2026-11-02T08:00:00Z' },
    new Date('2026-11-02T12:00:00Z'));
  assert.deepEqual(facts.map((f) => f.label), ['Estado', 'Detalles de la caja', 'Categoría', 'Publicado']);
  assert.equal(facts[0].value, 'Sellado, caja con detalles');
});

// ---- Text on a cover with no photo (as the iPhone's CoverTextRule, over the layers the web draws) ----------------

const LIGHT_COLORS = ['#F5D547', '#E3B23C'];
const DARK_PRESETS = ['#4A44C6', '#2A6B4F', '#B0522F', '#C0403B', '#1F6FB2', '#7A3FA0', '#3A3A3C'];
const STYLES = ['aurora', 'lights', 'board', 'night'];

test('every dark preset keeps white text in every pattern', () => {
  for (const hex of DARK_PRESETS) for (const style of STYLES) {
    assert.equal(rules.coverTextIsDark(hex, style), false, `${hex} ${style}`);
  }
});

test('the night sky keeps white text even on a light colour', () => {
  for (const hex of LIGHT_COLORS) assert.equal(rules.coverTextIsDark(hex, 'night'), false, hex);
});

test('a light colour takes dark text in aurora, lights and board, readable at its worst place', () => {
  for (const hex of LIGHT_COLORS) for (const style of ['aurora', 'lights', 'board']) {
    assert.equal(rules.coverTextIsDark(hex, style), true, `${hex} ${style}`);
    const worst = rules.coverWorstContrast(0, rules.coverBackgrounds(hex, style, false));
    assert.ok(worst >= 4.5, `${hex} ${style} ${worst}`);
  }
});

test('an unknown or missing pattern is the aurora, as the page draws it', () => {
  assert.equal(rules.coverTextIsDark('#E3B23C', undefined), true);
  assert.equal(rules.coverTextIsDark('#E3B23C', 'plaid'), true);
});

test('a malformed colour is not light', () => {
  for (const bad of [undefined, null, '', 'gold', '#FFF', '#GGGGGG']) assert.equal(rules.coverTextIsDark(bad, 'board'), false, String(bad));
});

test('a middle colour that asks for white keeps it, and a colour pale enough to need dark does not lose it', () => {
  assert.equal(rules.coverTextIsDark('#C0403B', 'board'), false);
  assert.equal(rules.coverTextIsDark('#FFFFFF', 'aurora'), true);
});

test('the contrast ratio is the WCAG one', () => {
  assert.equal(rules.coverContrast(1, 0), 21);
  assert.equal(rules.coverContrast(0.5, 0.5), 1);
});

test('white text keeps its shade and dark text has none', () => {
  assert.ok(rules.coverBackgrounds('#E3B23C', 'board', true).length > rules.coverBackgrounds('#E3B23C', 'board', false).length);
});

test('an unknown pattern name, even one of Object.prototype, is drawn as the aurora', () => {
  for (const style of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
    assert.deepEqual(rules.coverBackgrounds('#E3B23C', style, true), rules.coverBackgrounds('#E3B23C', 'aurora', true), style);
    assert.equal(rules.coverTextIsDark('#E3B23C', style), true, style);
  }
});

test('a cover takes dark text only with no photo', () => {
  assert.equal(rules.coverIsDark(false, '#E3B23C', 'board'), true);
  assert.equal(rules.coverIsDark(true, '#E3B23C', 'board'), false);
  assert.equal(rules.coverIsDark(false, '#4A44C6', 'board'), false);
  assert.equal(rules.coverIsDark(false, '#E3B23C', 'night'), false);
});

test('the pattern alphas in COVER_LAYERS are the ones store.css draws', async () => {
  const { readFileSync } = await import('node:fs');
  const css = readFileSync(new URL('../assets/store.css', import.meta.url), 'utf8');
  const alphas = (rule, color) => {
    const body = css.split('\n').find((line) => line.startsWith(rule + ' {')) || assert.fail(rule);
    const found = [...body.replace(/var\(--shade, #[0-9a-f]{8}\)/g, '').matchAll(new RegExp('#' + color + '([0-9a-f]{2})', 'gi'))];
    return found.map((m) => parseInt(m[1], 16) / 255).sort((a, b) => a - b);
  };
  const layers = (style, color) => rules.coverLayers[style].flat().filter((l) => l[0] === color).map((l) => l[1]).sort((a, b) => a - b);
  const close = (actual, expected, what) => {
    assert.equal(actual.length, expected.length, what);
    actual.forEach((a, i) => assert.ok(Math.abs(a - expected[i]) < 0.006, `${what}: ${a} vs ${expected[i]}`));
  };
  close(alphas('.cover::before', 'ffffff').slice(0, 1), layers('aurora', 'white'), 'aurora');
  close(alphas('.cover.style-lights::before', 'ffffff'), layers('lights', 'white'), 'lights');
  close(alphas('.cover.style-board::before', 'ffffff'), layers('board', 'white'), 'board');
  // The night sky: its black, from the top-left to the bottom-right (its stars are left out of the model).
  close(alphas('.cover.style-night::before', '000000'), layers('night', 'black'), 'night');
  // The shade the pattern ends in, which dark text drops.
  const shade = css.match(/var\(--shade, #000000([0-9a-f]{2})\)/);
  assert.ok(Math.abs(parseInt(shade[1], 16) / 255 - rules.coverShade) < 0.006);
});

// ---- The shop's payment ----

test('cartURL takes only the cart of a shop of Shopify', () => {
  const cart = 'https://la-torre.myshopify.com/cart/4001:1?access_token=abc123&source_name=channel:meeplo';
  assert.equal(rules.cartURL(cart), cart);
  for (const value of [
    null, undefined, '', {}, 'nada', 'javascript:alert(1)', 'http://la-torre.myshopify.com/cart/4001:1',
    'https://la-torre.myshopify.com.evil.com/cart/4001:1', 'https://evil.com/cart/4001:1', 'https://a@la-torre.myshopify.com/cart/4001:1',
    'https://la-torre.myshopify.com/cart/4001:2', 'https://la-torre.myshopify.com/cart/4001:1,4002:1', 'https://la-torre.myshopify.com/products/x',
    'https://la-torre.myshopify.com:8443/cart/4001:1',
  ]) assert.equal(rules.cartURL(value), null, String(value));
});
