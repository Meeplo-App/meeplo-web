// Which addresses iOS hands to the app: `.well-known/apple-app-site-association`. Run: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const association = JSON.parse(
  readFileSync(new URL('../.well-known/apple-app-site-association', import.meta.url), 'utf8')
);
const details = association.applinks.details;

// The file's patterns use only `*` (any run of characters) in the path, and match the whole path.
function opensTheApp(address) {
  const { pathname } = new URL(address);
  return details[0].components.some((component) => {
    assert.deepEqual(Object.keys(component).sort(), ['/', 'comment'], 'this test only reads path patterns');
    const pattern = component['/'].split('*').map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*');
    return new RegExp(`^${pattern}$`).test(pathname);
  });
}

test('one entry, for the iPhone app', () => {
  assert.equal(details.length, 1);
  assert.deepEqual(details[0].appIDs, ['5PKMFF36PT.com.meeplo.MeeploApp']);
});

test('every address the apps share opens the app, in both of its forms', () => {
  for (const address of [
    'https://meeplo.com.mx/l/?id=6f9619ff-8b86-d011-b42d-00c04fc964ff',
    'https://meeplo.com.mx/l/6f9619ff-8b86-d011-b42d-00c04fc964ff',
    'https://meeplo.com.mx/t/dados-meeples-cafe',
    'https://meeplo.com.mx/t/?s=dados-meeples-cafe',
    'https://meeplo.com.mx/j/?s=azul',
    'https://meeplo.com.mx/j/?s=azul&o=ig_editorialx',
    'https://meeplo.com.mx/j/azul',
    'https://meeplo.com.mx/e/?s=editorial-de-prueba',
    'https://meeplo.com.mx/e/?s=editorial-de-prueba&o=ficha',
    'https://meeplo.com.mx/e/editorial-de-prueba',
  ]) assert.equal(opensTheApp(address), true, address);
});

test('the site\'s own pages stay in the browser', () => {
  for (const path of [
    '/', '/buscar/?q=azul', '/lugares/', '/meeple/', '/privacidad/', '/terminos/', '/soporte/', '/eliminar-cuenta/',
    '/derechos/', '/comunidad/', '/baja/?t=abc', '/sitemap.txt',
  ]) assert.equal(opensTheApp('https://meeplo.com.mx' + path), false, path);
});

test('each address handed to the app has its page for who does not have it', () => {
  for (const component of details[0].components) {
    const folder = component['/'].replace(/\*$/, '');
    assert.ok(existsSync(new URL(`..${folder}index.html`, import.meta.url)), folder);
  }
});
