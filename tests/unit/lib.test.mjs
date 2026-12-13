import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseLessons, slugify, seal, unseal } from '../../scripts/lib.mjs';
import { build } from '../../scripts/build.mjs';

test('parseLessons reads headers and sections', () => {
  const txt = `@@@ id=a | title=Alpha | hello=/learn/x | problems=p1, p2
## TLDR
- one
## Deep dive
body
## Self-check
Q: hi
@@@ id=b | title=Beta
## TLDR
t
## Deep dive
d`;
  const [a, b] = parseLessons(txt);
  assert.equal(a.id, 'a');
  assert.equal(a.hello, '/learn/x');
  assert.deepEqual(a.problems, ['p1', 'p2']);
  assert.equal(a.tldr, '- one');
  assert.equal(a.deep, 'body');
  assert.equal(a.selfcheck, 'Q: hi');
  assert.equal(b.title, 'Beta');
});

test('parseLessons rejects a lesson without a deep dive', () => {
  assert.throws(() => parseLessons('@@@ id=x | title=X\n## TLDR\nonly'), /Deep dive/);
});

test('slugify matches LeetCode slugs, including punctuation cases', () => {
  assert.equal(slugify('Pow(x, n)'), 'powx-n');
  assert.equal(slugify('Insert Delete GetRandom O(1)'), 'insert-delete-getrandom-o1');
  assert.equal(slugify('Read N Characters Given read4 II - Call Multiple Times'), 'read-n-characters-given-read4-ii-call-multiple-times');
  assert.equal(slugify('String to Integer (atoi)'), 'string-to-integer-atoi');
  assert.equal(slugify('3Sum'), '3sum');
});

test('vault crypto round-trips and rejects a wrong passphrase', async () => {
  const box = await seal('secret stories', 'correct horse battery', 1000);
  assert.equal(await unseal(box, 'correct horse battery'), 'secret stories');
  await assert.rejects(() => unseal(box, 'wrong passphrase!!'));
  assert.ok(!JSON.stringify(box).includes('secret'));
});

test('content build: every lesson has both sections and every cross-link resolves', () => {
  const r = build(); // throws on any broken link
  assert.ok(r.lessons >= 70, `expected 70+ lessons, got ${r.lessons}`);
  assert.ok(r.catalog >= 160);
  assert.ok(r.linked >= 60);
});
