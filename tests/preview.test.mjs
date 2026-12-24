import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const preview = require('../worker/preview.js');
const listingRules = require('../assets/listing-rules.js');
const storeRules = require('../assets/store-rules.js');
const guideRules = require('../assets/guide-rules.js');

const API = 'https://szulqqeyuxjqpynvggvy.supabase.co';
const UUID = '0b6f3c1e-5d2a-4f7b-9c8e-1a2b3c4d5e6f';

const bundle = {
  listing: { title: 'Catan', condition: 'good', price_amount: 650, price_currency: 'MXN', description: 'Completo, con las dos expansiones.' },
  seller: { username: 'pepe_corona', avatar_path: 'u/avatar.jpg' },
  photos: [
    { card_path: 'u/l/front-card.jpg', storage_path: 'u/l/front.jpg' },
    { card_path: 'u/l/back-card.jpg', storage_path: 'u/l/back.jpg' },
  ],
  places: [{ name: 'Parque Hundido', kind: 'park' }],
};

const route = (path, search) => preview.route(path, search, listingRules, storeRules);

test('route reads the two pages and leaves every other path alone', () => {
  assert.deepEqual(route('/l/', `?id=${UUID}`), { kind: 'listing', id: UUID });
  assert.deepEqual(route('/l/', `?id=${UUID.toUpperCase()}&utm_source=x`), { kind: 'listing', id: UUID });
  assert.deepEqual(route('/t/', '?s=Dados-Meeples'), { kind: 'store', slug: 'dados-meeples' });
  assert.equal(route('/l/', ''), null);
  assert.equal(route('/l/', '?id=not-a-uuid'), null);
  assert.equal(route('/t/', '?s=x'), null);
  assert.equal(route('/l/listing.css', ''), null);
  assert.equal(route('/privacidad/', ''), null);
});

test('route sends the link forms 404.html handles where 404.html sends a browser', () => {
  assert.deepEqual(route(`/l/${UUID}`, ''), { kind: 'redirect', location: `/l/?id=${UUID}` });
  assert.deepEqual(route('/t/dados-meeples', ''), { kind: 'redirect', location: '/t/?s=dados-meeples' });
  assert.deepEqual(route('/t/dados-meeples/', '?utm_source=qr'), { kind: 'redirect', location: '/t/?s=dados-meeples&utm_source=qr' });
});

test('a listing previews its first photo, its title and price, as Google reads them', () => {
  const tags = preview.listingTags(bundle, UUID, listingRules, API);
  assert.equal(tags.title, 'Catan usado · $650 · Meeplo');
  assert.equal(tags.description, listingRules.searchDescription(bundle.listing));
  assert.equal(tags.url, `https://meeplo.com.mx/l/?id=${UUID}`);
  assert.equal(tags.image, `${API}/storage/v1/object/public/listing-photos/u/l/front-card.jpg`);
  assert.equal(tags.imageType, 'image/jpeg');
  assert.equal(tags.large, true);
});

test('a listing preview never names the seller or their places', () => {
  const text = JSON.stringify(preview.headEdits(preview.listingTags(bundle, UUID, listingRules, API)));
  assert.ok(!text.includes('pepe_corona'));
  assert.ok(!text.includes('avatar'));
  assert.ok(!text.includes('Parque Hundido'));
});

test('a listing without photos keeps the mascot; no listing gives no preview', () => {
  const tags = preview.listingTags({ ...bundle, photos: [] }, UUID, listingRules, API);
  assert.equal(tags.image, preview.MASCOT);
  assert.equal(tags.large, false);
  assert.equal(preview.listingTags({}, UUID, listingRules, API), null);
  assert.equal(preview.listingTags(null, UUID, listingRules, API), null);
});

test('a store previews its cover, else its logo, else the mascot', () => {
  const store = { name: 'Turno Extra', city: 'CDMX', venue_kind: 'play_space', cover_photo_path: 's/cover.jpg', logo_path: 's/logo.jpg' };
  const withCover = preview.storeTags({ store, play: null }, 'turno-extra', storeRules, API);
  assert.equal(withCover.title, storeRules.searchTitle(store));
  assert.equal(withCover.url, 'https://meeplo.com.mx/t/?s=turno-extra');
  assert.equal(withCover.image, `${API}/storage/v1/object/public/store-photos/s/cover.jpg`);
  assert.equal(withCover.large, true);
  const withLogo = preview.storeTags({ store: { ...store, cover_photo_path: null } }, 'turno-extra', storeRules, API);
  assert.equal(withLogo.image, `${API}/storage/v1/object/public/store-photos/s/logo.jpg`);
  assert.equal(withLogo.large, false);
  const bare = preview.storeTags({ store: { name: 'Turno Extra' } }, 'turno-extra', storeRules, API);
  assert.equal(bare.image, preview.MASCOT);
  assert.equal(preview.storeTags({}, 'turno-extra', storeRules, API), null);
});

test('headEdits changes every preview tag and drops the mascot size only when a photo replaces it', () => {
  const edits = preview.headEdits(preview.listingTags(bundle, UUID, listingRules, API));
  const selectors = edits.set.map((edit) => edit.selector);
  for (const name of ['og:title', 'og:description', 'og:image', 'og:image:type', 'og:image:alt']) {
    assert.ok(selectors.includes(`meta[property="${name}"]`), name);
  }
  for (const name of ['description', 'twitter:card', 'twitter:title', 'twitter:description', 'twitter:image', 'twitter:image:alt']) {
    assert.ok(selectors.includes(`meta[name="${name}"]`), name);
  }
  assert.equal(edits.set.find((edit) => edit.selector === 'meta[name="twitter:card"]').value, 'summary_large_image');
  assert.deepEqual(edits.remove, ['meta[property="og:image:width"]', 'meta[property="og:image:height"]']);
  assert.match(edits.append, /<link rel="canonical" href="https:\/\/meeplo\.com\.mx\/l\/\?id=/);
  const mascot = preview.headEdits(preview.listingTags({ ...bundle, photos: [] }, UUID, listingRules, API));
  assert.deepEqual(mascot.remove, []);
});

test('appended tags escape what they carry', () => {
  assert.equal(preview.escapeAttribute('a"b<c>&d'), 'a&quot;b&lt;c&gt;&amp;d');
});

// ---- Game guides and publishers (P164) ----------------------------------------------------------------------------

const routeAll = (path, search) => preview.route(path, search, listingRules, storeRules, guideRules);

const guide = {
  slug: 'mareas-demo', name: 'Mareas', hook: 'Sube y baja con la luna.', players: '1 a 5', duration: '45 min', age: '10+',
  summary: 'Un juego de losetas.', release_status: 'preorder',
  publisher: { slug: 'editorial-de-prueba', name: 'Editorial de Prueba', is_verified: true, logo_path: 'p/logo.png' },
  photos: [{ path: 'p/mareas-1.jpg', credit: 'Foto: Editorial de Prueba' }, { path: 'p/mareas-2.jpg', credit: 'Foto: Editorial de Prueba' }],
  cover: { listing_id: UUID, photo_path: 'u/l/front-card.jpg', price_amount: 450, price_currency: 'MXN' },
  listings: [{ listing_id: UUID, title: 'Mareas', cover_photo_path: 'u/l/front-card.jpg' }],
};
const publisher = {
  slug: 'editorial-de-prueba', name: 'Editorial de Prueba', description: 'Juegos de mesa de prueba.', logo_path: 'p/logo.png',
  guides: [{ slug: 'mareas-demo', cover_photo_path: 'u/l/front-card.jpg', official_photo_path: 'p/mareas-1.jpg' }],
};

test('route reads a guide and a publisher, and only with valid slugs', () => {
  assert.deepEqual(routeAll('/j/', '?s=Mareas-Demo&o=ig_editorialx'), { kind: 'guide', slug: 'mareas-demo' });
  assert.deepEqual(routeAll('/e/', '?s=editorial-de-prueba'), { kind: 'publisher', slug: 'editorial-de-prueba' });
  assert.equal(routeAll('/j/', ''), null);
  assert.equal(routeAll('/e/', '?s=ab'), null);
  assert.equal(routeAll('/j/mareas-demo', ''), null);
  assert.equal(route('/j/', '?s=mareas-demo'), null, 'without the guide rules the Worker leaves /j/ alone');
  assert.deepEqual(routeAll('/t/', '?s=dados-meeples'), { kind: 'store', slug: 'dados-meeples' });
});

const robots = (path, search = '', missing = false, rules = guideRules) => preview.robotsTag(path, search, rules, missing);

test('a guide may be indexed; an address with no guide behind it may not', () => {
  assert.equal(robots('/j/', '?s=azul'), null);
  assert.equal(robots('/j/', '?s=azul&o=ig_editorialx'), null);
  assert.equal(robots('/j/', '?s=no-existe', true), 'noindex', 'unknown, hidden or out of its dates');
  for (const search of ['', '?s=', '?s=dos--guiones', '?s=' + 'a'.repeat(41)]) assert.equal(robots('/j/', search), 'noindex', search);
  assert.equal(robots('/j'), 'noindex');
  assert.equal(robots('/j/', '?s=azul', false, { ...guideRules, NOINDEX_GUIDES: true }), 'noindex', 'the switch closes them all');
});

test('a publisher\'s page stays out while its switch is on, and no other page is touched', () => {
  assert.equal(robots('/e/', '?s=editorial-de-prueba'), 'noindex');
  assert.equal(robots('/e/', '?s=editorial-de-prueba', false, { ...guideRules, NOINDEX_PUBLISHERS: false }), null);
  for (const path of ['/l/', '/t/', '/', '/jugar/', '/editoriales/']) assert.equal(robots(path), null, path);
});

test('only an answer that says NOT_FOUND means the guide is missing', () => {
  assert.equal(preview.saysNotFound(400, '{"code":"P0001","message":"NOT_FOUND"}'), true);
  assert.equal(preview.saysNotFound(500, 'NOT_FOUND'), false);
  assert.equal(preview.saysNotFound(400, '{"message":"statement timeout"}'), false);
  assert.equal(preview.saysNotFound(404, undefined), false);
});

test('a guide previews its first official photo, with the credit in its description', () => {
  const tags = preview.guideTags(guide, 'mareas-demo', guideRules, API);
  assert.equal(tags.title, 'Mareas · Editorial de Prueba · Meeplo');
  assert.equal(tags.description, guideRules.guideDescription(guide));
  assert.equal(tags.url, 'https://meeplo.com.mx/j/?s=mareas-demo');
  assert.equal(tags.image, `${API}/storage/v1/object/public/publisher-photos/p/mareas-1.jpg`);
  assert.equal(tags.imageType, 'image/jpeg');
  assert.equal(tags.imageAlt, 'Foto de Mareas. Foto: Editorial de Prueba');
  assert.equal(tags.large, true);
});

test('a guide without official photos previews Meeplo\'s image, unless the switch asks for the listing\'s photo', () => {
  assert.equal(preview.GUIDE_PREVIEW_LISTING_PHOTO, false, 'the owner chose Meeplo\'s image (2026-11-30)');
  const bare = { ...guide, photos: [] };
  const mascot = preview.guideTags(bare, 'mareas-demo', guideRules, API);
  assert.equal(mascot.image, preview.MASCOT);
  assert.equal(mascot.large, false);
  assert.deepEqual(preview.headEdits(mascot).remove, []);
  const withListing = preview.guideTags(bare, 'mareas-demo', guideRules, API, true);
  assert.equal(withListing.image, `${API}/storage/v1/object/public/listing-photos/u/l/front-card.jpg`);
  assert.equal(withListing.imageAlt, 'Foto de un anuncio de Mareas');
  const neither = preview.guideTags({ ...bare, cover: null }, 'mareas-demo', guideRules, API, true);
  assert.equal(neither.image, preview.MASCOT);
  // An official photo without its credit is never used.
  const noCredit = preview.guideTags({ ...guide, photos: [{ path: 'p/x.jpg', credit: '' }] }, 'mareas-demo', guideRules, API);
  assert.equal(noCredit.image, preview.MASCOT);
  assert.equal(preview.guideTags({}, 'mareas-demo', guideRules, API), null);
  assert.equal(preview.guideTags(null, 'mareas-demo', guideRules, API), null);
});

test('a publisher previews its logo, else Meeplo\'s image, never a listing\'s photo', () => {
  const tags = preview.publisherTags(publisher, 'editorial-de-prueba', guideRules, API);
  assert.equal(tags.title, 'Editorial de Prueba · Editorial de juegos de mesa · Meeplo');
  assert.equal(tags.description, 'Juegos de mesa de prueba.');
  assert.equal(tags.url, 'https://meeplo.com.mx/e/?s=editorial-de-prueba');
  assert.equal(tags.image, `${API}/storage/v1/object/public/publisher-photos/p/logo.png`);
  assert.equal(tags.imageType, 'image/png');
  assert.equal(tags.large, false);
  const bare = preview.publisherTags({ ...publisher, logo_path: null }, 'editorial-de-prueba', guideRules, API);
  assert.equal(bare.image, preview.MASCOT);
  assert.ok(!JSON.stringify(preview.headEdits(bare)).includes('listing-photos'));
  assert.equal(preview.publisherTags({}, 'editorial-de-prueba', guideRules, API), null);
});

test('a publisher with a cover photo previews it, large, ahead of its logo; an unsafe path falls back', () => {
  const withCover = { ...publisher, cover_photo_path: 'p/portada.jpg' };
  const tags = preview.publisherTags(withCover, 'editorial-de-prueba', guideRules, API);
  assert.equal(tags.image, `${API}/storage/v1/object/public/publisher-photos/p/portada.jpg`);
  assert.equal(tags.imageType, 'image/jpeg');
  assert.equal(tags.imageAlt, 'Portada de Editorial de Prueba');
  assert.equal(tags.large, true);
  const unsafe = preview.publisherTags({ ...publisher, cover_photo_path: 'p/../x"y.jpg' }, 'editorial-de-prueba', guideRules, API);
  assert.equal(unsafe.image, `${API}/storage/v1/object/public/publisher-photos/p/logo.png`);
  assert.equal(unsafe.large, false);
});
