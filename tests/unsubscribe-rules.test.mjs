import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const rules = createRequire(import.meta.url)('../assets/unsubscribe-rules.js');

const TOKEN = 'ab'.repeat(24);

test('parseToken accepts the 48-character token', () => assert.equal(rules.parseToken(`?t=${TOKEN}`), TOKEN));
test('parseToken lowercases and trims it, and ignores other parameters', () => {
  assert.equal(rules.parseToken(`?utm_source=mail&t=${TOKEN.toUpperCase()}&env=staging`), TOKEN);
  assert.equal(rules.parseToken(`?t=%20${TOKEN}%20`), TOKEN);
});
test('parseToken refuses a missing, empty, short, long or non-hex token', () => {
  for (const search of ['', '?t=', '?x=1', `?t=${TOKEN.slice(1)}`, `?t=${TOKEN}a`, `?t=${'zz'.repeat(24)}`]) {
    assert.equal(rules.parseToken(search), null, search);
  }
});
test('unsubscribeURL points at send-email with the token, whatever the trailing slash', () => {
  const expected = `https://x.supabase.co/functions/v1/send-email?t=${TOKEN}`;
  assert.equal(rules.unsubscribeURL('https://x.supabase.co', TOKEN), expected);
  assert.equal(rules.unsubscribeURL('https://x.supabase.co/', TOKEN), expected);
});
test('outcome: done only for 200 with unsubscribed, unknown for 404, error otherwise', () => {
  assert.equal(rules.outcome(200, { unsubscribed: true }), 'done');
  assert.equal(rules.outcome(200, {}), 'error');
  assert.equal(rules.outcome(200, null), 'error');
  assert.equal(rules.outcome(404, { error: 'UNKNOWN_TOKEN' }), 'unknown');
  assert.equal(rules.outcome(503, null), 'error');
  assert.equal(rules.outcome(0, null), 'error');
});
