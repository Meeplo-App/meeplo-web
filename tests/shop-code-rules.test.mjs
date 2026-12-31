import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const rules = createRequire(import.meta.url)('../assets/shop-code-rules.js');

test('parseCode reads the code after the #, however it is written', () => {
  for (const hash of ['#c=ABCD-2345', 'c=ABCD-2345', '#c=abcd2345', '#x=1&c=ABCD%2D2345', '#c=%20abcd-2345']) {
    assert.equal(rules.parseCode(hash), 'ABCD-2345', hash);
  }
});
test('parseCode refuses a missing, short or long code, and letters no code has', () => {
  for (const hash of ['', '#', null, '#c=', '#ABCD-2345', '#c=ABCD-234', '#c=ABCD-23456', '#c=ABCO-2345', '#c=ABC1-2345', '#c=ABCL-2345']) {
    assert.equal(rules.parseCode(hash), null, String(hash));
  }
});
test('parseCode never lets anything but letters and numbers into the page', () => {
  assert.equal(rules.parseCode('#c=<b>ABCD2345'), null);
  assert.match(rules.parseCode('#c=<ABCD>2345'), /^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
});
test('spelled says it one by one', () => assert.equal(rules.spelled('ABCD-2345'), 'A B C D 2 3 4 5'));
