import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const rules = require('../assets/guide-rules.js');
const listingRules = require('../assets/listing-rules.js');

const API = 'https://szulqqeyuxjqpynvggvy.supabase.co';

// browse_game_guide's sample in the contract (Contrato-editoriales.md §3.1), cut to what the rules read.
const mareas = {
  slug: 'mareas-demo', name: 'Mareas', hook: 'Sube y baja con la luna.', color: 'blue', motif: 'mosaic',
  players: '1 a 5', duration: '45 min', age: '10+', difficulty: 'Media', explain_time: '~10 min',
  summary: 'Un juego de losetas de prueba sobre mareas.', is_new: true, listing_count: 0, listings: [], cover: null,
  publisher: { slug: 'editorial-de-prueba', name: 'Editorial de Prueba', is_verified: true, is_founder: true, logo_path: 'p/logo.jpg' },
  photos: [{ path: 'p/mareas-1.jpg', credit: 'Foto: Editorial de Prueba' }],
  publisher_url: 'https://example.com/preventa-mareas', release_date: '2027-01-09', release_status: 'preorder',
};

test('search engines may index the guides, and not the publishers\' pages yet', () => {
  assert.equal(rules.NOINDEX_GUIDES, false);
  assert.equal(rules.NOINDEX_PUBLISHERS, true);
});

test('slugs follow the database: a guide up to 40, a publisher 3 to 40', () => {
  assert.equal(rules.parseGuideSlug('?s=Mareas-Demo'), 'mareas-demo');
  assert.equal(rules.parseGuideSlug('?s=azul'), 'azul');
  assert.equal(rules.parseGuideSlug('?s=a'), 'a');
  assert.equal(rules.parseGuideSlug('?s=' + 'a'.repeat(41)), null);
  assert.equal(rules.parseGuideSlug('?s=dos--guiones'), null);
  assert.equal(rules.parseGuideSlug('?s=-azul'), null);
  assert.equal(rules.parseGuideSlug('?s=azul%20rojo'), null);
  assert.equal(rules.parseGuideSlug(''), null);
  assert.equal(rules.parsePublisherSlug('?s=editorial-de-prueba'), 'editorial-de-prueba');
  assert.equal(rules.parsePublisherSlug('?s=ab'), null);
  assert.equal(rules.parsePublisherSlug('?s=' + 'b'.repeat(40)), 'b'.repeat(40));
});

test('the source is the ?o= code read as the server reads it, or empty', () => {
  assert.equal(rules.parseSource('?s=mareas-demo&o=ig_editorialx'), 'ig_editorialx');
  assert.equal(rules.parseSource('?o=IG-EditorialX'), 'ig_editorialx');
  assert.equal(rules.parseSource('?o=editorial'), 'editorial');
  assert.equal(rules.parseSource('?o=' + 'x'.repeat(32)), 'x'.repeat(32));
  assert.equal(rules.parseSource('?o=' + 'x'.repeat(33)), '');
  assert.equal(rules.parseSource('?o=hola%20mundo'), '');
  assert.equal(rules.parseSource('?o=ñandú'), '');
  assert.equal(rules.parseSource('?o='), '');
  assert.equal(rules.parseSource('?s=mareas-demo'), '');
});

test('the canonical address drops every parameter', () => {
  assert.equal(rules.guideURL('mareas-demo'), 'https://meeplo.com.mx/j/?s=mareas-demo');
  assert.equal(rules.publisherURL('editorial-de-prueba'), 'https://meeplo.com.mx/e/?s=editorial-de-prueba');
  assert.equal(rules.guidePathFromPublisher('mareas-demo'), '/j/?s=mareas-demo&o=editorial');
  assert.equal(rules.publisherPathFromGuide('editorial-de-prueba'), '/e/?s=editorial-de-prueba&o=ficha');
  assert.equal(rules.listingPath('0b6f3c1e-5d2a-4f7b-9c8e-1a2b3c4d5e6f'), '/l/?id=0b6f3c1e-5d2a-4f7b-9c8e-1a2b3c4d5e6f');
  assert.equal(rules.searchPath('Código Secreto'), '/buscar/?q=C%C3%B3digo%20Secreto');
});

test('photos come from their buckets', () => {
  assert.equal(rules.publisherPhotoURL(API + '/', 'p/a.jpg'), `${API}/storage/v1/object/public/publisher-photos/p/a.jpg`);
  assert.equal(rules.listingPhotoURL(API, 'u/l/c.jpg'), `${API}/storage/v1/object/public/listing-photos/u/l/c.jpg`);
});

test('links out are https only', () => {
  assert.equal(rules.safeURL('https://example.com/reglas.pdf'), 'https://example.com/reglas.pdf');
  assert.equal(rules.safeURL('http://example.com'), null);
  assert.equal(rules.safeURL('javascript:alert(1)'), null);
  assert.equal(rules.safeURL(null), null);
  assert.equal(rules.instagramURL('@editorialx'), 'https://instagram.com/editorialx');
});

test('the app opens a guide or a publisher with its own scheme, the page as the fallback', () => {
  assert.equal(rules.appSchemeURL('guide', 'mareas-demo'), 'com.meeplo.meeploapp://guide/mareas-demo');
  assert.equal(rules.appSchemeURL('publisher', 'editorial-de-prueba'), 'com.meeplo.meeploapp://publisher/editorial-de-prueba');
  assert.equal(
    rules.androidIntentURL('guide', 'mareas-demo', 'https://meeplo.com.mx/j/?s=mareas-demo&o=ig'),
    'intent://guide/mareas-demo#Intent;scheme=com.meeplo.meeploapp;package=com.meeplo.meeploapp;' +
      'S.browser_fallback_url=https%3A%2F%2Fmeeplo.com.mx%2Fj%2F%3Fs%3Dmareas-demo%26o%3Dig;end');
});

test('a count is a web count with the visit\'s source, left out when empty; never wish_add', () => {
  assert.deepEqual(rules.statBody('mareas-demo', 'view', 'ig_editorialx'),
    { p_slug: 'mareas-demo', p_metric: 'view', p_platform: 'web', p_source: 'ig_editorialx' });
  assert.deepEqual(rules.statBody('mareas-demo', 'where_tap', ''),
    { p_slug: 'mareas-demo', p_metric: 'where_tap', p_platform: 'web' });
  for (const metric of ['share', 'listing_tap', 'rules_tap', 'video_tap', 'publisher_tap', 'site_tap']) {
    assert.equal(rules.statBody('a', metric, '').p_metric, metric);
  }
  assert.throws(() => rules.statBody('a', 'wish_add', ''));
  assert.throws(() => rules.statBody('a', 'views', ''));
  assert.throws(() => rules.statBody('a', 'instagram_tap', ''), 'a page metric is not a guide metric');
  assert.equal(rules.viewKey('mareas-demo'), 'meeplo.guide.view.mareas-demo');
});

test('a publisher\'s page counts its own metrics, with the visit\'s source (contract §4b)', () => {
  assert.deepEqual(rules.publisherStatBody('editorial-de-prueba', 'view', 'ficha'),
    { p_slug: 'editorial-de-prueba', p_metric: 'view', p_platform: 'web', p_source: 'ficha' });
  assert.deepEqual(rules.publisherStatBody('editorial-de-prueba', 'email_tap', ''),
    { p_slug: 'editorial-de-prueba', p_metric: 'email_tap', p_platform: 'web' });
  for (const metric of ['share', 'site_tap', 'instagram_tap']) {
    assert.equal(rules.publisherStatBody('a', metric, '').p_metric, metric);
  }
  assert.throws(() => rules.publisherStatBody('a', 'where_tap', ''), 'a guide metric is not a page metric');
  assert.throws(() => rules.publisherStatBody('a', 'publisher_tap', ''));
  assert.equal(rules.publisherViewKey('editorial-de-prueba'), 'meeplo.publisher.view.editorial-de-prueba');
  assert.notEqual(rules.publisherViewKey('azul'), rules.viewKey('azul'));
});

test('«Preventa» and «Próximamente», with the release date only then', () => {
  assert.equal(rules.releaseLabel('preorder'), 'Preventa');
  assert.equal(rules.releaseLabel('coming_soon'), 'Próximamente');
  assert.equal(rules.releaseLabel(null), null);
  assert.equal(rules.releaseLabel('sold_out'), null);
  assert.equal(rules.releaseDateText('2027-01-09', 'preorder'), 'Sale el 9 de enero de 2027');
  assert.equal(rules.releaseDateText('2026-12-31', 'coming_soon'), 'Sale el 31 de diciembre de 2026');
  assert.equal(rules.releaseDateText('2026-10-31', null), null);
  assert.equal(rules.releaseDateText('mañana', 'preorder'), null);
});

test('the preorder note says whose preorder it is, only while the preorder is open', () => {
  assert.equal(rules.preorderNote('preorder', 'Editorial de Prueba'), 'La preventa es de Editorial de Prueba, no de Meeplo.');
  assert.equal(rules.preorderNote('preorder', '  Editorial de Prueba '), 'La preventa es de Editorial de Prueba, no de Meeplo.');
  assert.equal(rules.preorderNote('preorder', '   '), 'La preventa es de la editorial, no de Meeplo.');
  assert.equal(rules.preorderNote('preorder', null), 'La preventa es de la editorial, no de Meeplo.');
  assert.equal(rules.preorderNote('preorder', undefined), 'La preventa es de la editorial, no de Meeplo.');
  assert.equal(rules.preorderNote('coming_soon', 'Editorial de Prueba'), null);
  assert.equal(rules.preorderNote('released', 'Editorial de Prueba'), null);
  assert.equal(rules.preorderNote(null, 'Editorial de Prueba'), null);
  assert.equal(rules.preorderNote(undefined, null), null);
});

test('the facts, in the apps\' order, without empty ones', () => {
  assert.deepEqual(rules.guideFacts(mareas).map((f) => f.label), ['Jugadores', 'Duración', 'Edad', 'Dificultad', 'Se explica en']);
  assert.deepEqual(rules.guideFacts({ players: '2', duration: ' ', age: null }).map((f) => f.value), ['2']);
  assert.equal(rules.cardLine({ players: '2 a 4', duration: '30 min' }), '2 a 4 jug. · 30 min');
  assert.equal(rules.guideColor('teal'), '#1f9c8f');
  assert.equal(rules.guideColor('pink'), '#6b4ac7');
});

test('an official photo never goes without its credit', () => {
  assert.deepEqual(rules.officialPhotos({ photos: [{ path: 'a.jpg', credit: 'Foto: X' }, { path: 'b.jpg', credit: '' }, { path: 'c.jpg' }] }),
    [{ path: 'a.jpg', credit: 'Foto: X' }]);
  assert.deepEqual(rules.officialPhotos({}), []);
  // A card: the official photo with its credit, else the listing's; never an official photo without credit.
  assert.deepEqual(rules.cardPicture({ official_photo_path: 'o.jpg', official_photo_credit: 'Foto: X', cover_photo_path: 'l.jpg' }),
    { bucket: 'publisher-photos', path: 'o.jpg', credit: 'Foto: X' });
  assert.deepEqual(rules.cardPicture({ official_photo_path: 'o.jpg', official_photo_credit: null, cover_photo_path: 'l.jpg' }),
    { bucket: 'listing-photos', path: 'l.jpg', credit: null });
  assert.equal(rules.cardPicture({ official_photo_path: null, cover_photo_path: null }), null);
  // «Si te gustó, prueba» items carry official_photo_credit (9a2a3da): the same rule as a card.
  assert.deepEqual(rules.cardPicture({ cover_photo_path: null, official_photo_path: 'o.jpg', official_photo_credit: 'Foto: Y' }),
    { bucket: 'publisher-photos', path: 'o.jpg', credit: 'Foto: Y' });
  assert.deepEqual(rules.cardPicture({ cover_photo_path: 'l.jpg', official_photo_path: 'o.jpg' }),
    { bucket: 'listing-photos', path: 'l.jpg', credit: null }, 'an older answer without the credit');
  assert.equal(rules.cardPicture({ cover_photo_path: null, official_photo_path: 'o.jpg', official_photo_credit: ' ' }), null);
});

test('«Dónde conseguirlo» says the price and condition, never the seller', () => {
  assert.equal(rules.priceRange({ low: 450, high: 620, count: 2 }, listingRules.formatPrice), '$450 a $620');
  assert.equal(rules.priceRange({ low: '500.00', high: '500.00', count: 2 }, listingRules.formatPrice), '$500');
  const line = rules.listingLine({ title: 'Mareas', condition: 'like_new', is_expansion: true, price_amount: '620.00',
                                   price_currency: 'MXN', seller_username: 'pepe' }, listingRules);
  assert.equal(line, '$620 · Como nuevo · Expansión');
  assert.equal(rules.listingsLabel(1), 'Ver 1 anuncio');
  assert.equal(rules.listingsLabel(14), 'Ver 14 anuncios');
  assert.equal(rules.availability({ listing_count: 3, from_price: '500.00' }, listingRules.formatPrice), '3 en venta · desde $500');
  assert.equal(rules.availability({ listing_count: 1, from_price: null }, listingRules.formatPrice), '1 en venta');
  assert.equal(rules.availability({ listing_count: 0 }, listingRules.formatPrice), null);
});

test('titles and descriptions for search engines and previews', () => {
  assert.equal(rules.guideTitle(mareas), 'Mareas · Editorial de Prueba · Meeplo');
  assert.equal(rules.guideTitle({ ...mareas, publisher: null }), 'Mareas · Ficha de juego · Meeplo');
  assert.equal(rules.guideDescription(mareas),
    'Preventa. Sube y baja con la luna. 1 a 5 jugadores · 45 min · 10+. Un juego de losetas de prueba sobre mareas.');
  const long = rules.guideDescription({ ...mareas, summary: 'palabra '.repeat(40) });
  assert.ok(long.length <= 160, long.length);
  assert.ok(long.endsWith('…'));
  assert.equal(rules.publisherTitle({ name: 'Editorial de Prueba' }), 'Editorial de Prueba · Editorial de juegos de mesa · Meeplo');
  assert.equal(rules.publisherDescription({ name: 'X', description: 'Juegos de mesa hechos en México.' }), 'Juegos de mesa hechos en México.');
  assert.equal(rules.publisherDescription({ name: 'X', description: null }),
    'Los juegos de X en Meeplo: de qué van, cómo se juegan y dónde conseguirlos.');
  assert.equal(rules.imageType('p/logo.PNG'), 'image/png');
  assert.equal(rules.imageType('p/foto.jpg'), 'image/jpeg');
});

// ---- A publisher's page: colour, cover, sections and contact (Task 12) ----

test('the brand colour reaches the page; without a valid one, Meeplo\'s purple', () => {
  assert.equal(rules.publisherBrandColor({ brand_color: '#2A6B4F' }), '#2A6B4F');
  assert.equal(rules.publisherBrandColor({ brand_color: '#2a6b4f' }), '#2A6B4F');
  for (const bad of [undefined, null, '', 'red', '#FFF', '2A6B4F', '#2A6B4FZ']) {
    assert.equal(rules.publisherBrandColor({ brand_color: bad }), '#4A44C6', String(bad));
  }
  assert.equal(rules.publisherBrandColor({}), '#4A44C6', 'production still lacks 093');
  assert.equal(rules.publisherBrandColor(null), '#4A44C6');
});

test('text over the brand colour is dark when its relative luminance is above 0.179, white otherwise', () => {
  assert.equal(rules.brandTextIsDark('#FFFFFF'), true);
  assert.equal(rules.brandTextIsDark('#F1C24B'), true);
  assert.equal(rules.brandTextIsDark('#4A44C6'), false);
  assert.equal(rules.brandTextIsDark('#2A6B4F'), false);
  assert.equal(rules.brandTextIsDark('#000000'), false);
  assert.equal(rules.brandTextIsDark('nonsense'), false);
});

test('the cover photo needs a path; its focus is 0 to 1 and defaults to the middle', () => {
  assert.equal(rules.publisherCoverPath({ cover_photo_path: 'p/cover.jpg' }), 'p/cover.jpg');
  assert.equal(rules.publisherCoverPath({ cover_photo_path: '' }), null);
  assert.equal(rules.publisherCoverPath({}), null);
  assert.equal(rules.publisherCoverFocus({ cover_photo_focus: 0.25 }), 0.25);
  assert.equal(rules.publisherCoverFocus({ cover_photo_focus: 7 }), 1);
  assert.equal(rules.publisherCoverFocus({ cover_photo_focus: -1 }), 0);
  assert.equal(rules.publisherCoverFocus({}), 0.5);
  assert.equal(rules.publisherCoverFocus({ cover_photo_focus: 'x' }), 0.5);
});

test('sections: preorder, coming soon, then the rest, never empty, each in its input order', () => {
  const g = (slug, release_status) => ({ slug, release_status });
  const sections = rules.publisherSections([g('a'), g('b', 'coming_soon'), g('c', 'preorder'), g('d', 'released'), g('e', 'preorder'), g('f', null)]);
  assert.deepEqual(sections.map((s) => [s.id, s.title, s.guides.map((x) => x.slug)]), [
    ['preorder', 'En preventa', ['c', 'e']],
    ['coming_soon', 'Próximamente', ['b']],
    ['rest', 'Sus juegos', ['a', 'd', 'f']],
  ]);
  assert.deepEqual(rules.publisherSections([g('a')]).map((s) => s.id), ['rest']);
  assert.deepEqual(rules.publisherSections([g('a', 'coming_soon')]).map((s) => s.id), ['coming_soon']);
  assert.deepEqual(rules.publisherSections([]), []);
  assert.deepEqual(rules.publisherSections(null), []);
});

test('contact buttons: Instagram, Sitio web, Correo, only those present', () => {
  const all = rules.publisherContacts({ instagram: 'editorialx', website: 'https://ex.com', contact_email: 'hola@ex.com' });
  assert.deepEqual(all.map((c) => [c.kind, c.label, c.href]), [
    ['instagram', 'Instagram', 'https://instagram.com/editorialx'],
    ['site', 'Sitio web', 'https://ex.com'],
    ['email', 'Correo', 'mailto:hola@ex.com'],
  ]);
  assert.deepEqual(rules.publisherContacts({ website: 'https://ex.com' }).map((c) => c.kind), ['site']);
  assert.deepEqual(rules.publisherContacts({ website: 'http://ex.com', contact_email: ' ' }), []);
  assert.deepEqual(rules.publisherContacts({}), []);
});

test('a malicious cover path or e-mail is dropped, never reaching a CSS url() or a mailto', () => {
  for (const bad of ['a")b.jpg', 'a)b.jpg', 'a\\b.jpg', 'a\nb.jpg', '../x.jpg', 'p/../x.jpg', 'a b.jpg', "a'b.jpg"]) {
    assert.equal(rules.publisherCoverPath({ cover_photo_path: bad }), null, JSON.stringify(bad));
  }
  assert.equal(rules.publisherCoverPath({ cover_photo_path: 'p/a-b_c.1.jpg' }), 'p/a-b_c.1.jpg');
  assert.equal(rules.publisherPhotoURL(API, 'p/a b.jpg'), `${API}/storage/v1/object/public/publisher-photos/p/a%20b.jpg`);
  for (const bad of ['a@b.com?bcc=x@y.com', 'a@b.com&body=hi', 'a b@c.com', 'a@b.com\nBcc: x@y.com', 'a@b', 'a@b.com#x', '@b.com']) {
    assert.deepEqual(rules.publisherContacts({ contact_email: bad }), [], JSON.stringify(bad));
  }
  assert.equal(rules.publisherContacts({ contact_email: ' hola@ex.com ' })[0].href, 'mailto:hola@ex.com');
});

test('the cover\'s buttons: its contacts, then the app and «Compartir»; only the first filled', () => {
  const all = rules.publisherCoverButtons({ instagram: 'editorialx', website: 'https://ex.com', contact_email: 'hola@ex.com' });
  assert.deepEqual(all.map((b) => b.kind), ['instagram', 'site', 'email', 'app', 'share']);
  assert.deepEqual(all.map((b) => b.filled), [true, false, false, false, false]);
  const none = rules.publisherCoverButtons({});
  assert.deepEqual(none.map((b) => [b.kind, b.filled]), [['app', true], ['share', false]]);
  assert.deepEqual(rules.publisherCoverButtons(null).map((b) => b.kind), ['app', 'share']);
});

test('/e/ reads as the iPhone: founder seal above the name, «Editorial» under it, white text, no empty-state text', () => {
  const html = readFileSync(new URL('../e/index.html', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../assets/guide.css', import.meta.url), 'utf8');
  const script = readFileSync(new URL('../assets/publisher.js', import.meta.url), 'utf8');
  assert.ok(html.indexOf('id="founder"') < html.indexOf('id="name"'), 'the founder seal comes before the name');
  assert.match(html, /✦ <\/span>EDITORIAL FUNDADORA/);
  assert.doesNotMatch(html, /<p[^>]*id="founder"[^>]*aria-label/, 'no aria-label on a paragraph');
  assert.match(html, /id="links"[^>]*role="group"/, 'the contact group has a role that takes a name');
  assert.match(script, /aria-label", contact\.label \+ " de "/, 'every contact button names the publisher');
  assert.ok(html.indexOf('class="kind">Editorial<') > html.indexOf('id="name"'), '«Editorial» under the name');
  assert.ok(html.indexOf('class="kind">Editorial<') < html.indexOf('id="verified"'), 'and «Editorial verificada» after it');
  assert.doesNotMatch(html, /Pronto verás aquí sus juegos/);
  assert.doesNotMatch(script, /guides-empty/);
  assert.doesNotMatch(css, /\.cover\.light/, 'no dark text over light colours');
  assert.doesNotMatch(script, /classList\.toggle\("light"/);
  assert.ok(html.indexOf('id="links"') < html.indexOf('id="open-in-app"'), 'its contacts come first');
});
