import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// minimal localStorage for Node
const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
};
const S = await import('../../site/js/store.js');

const P = (id, difficulty = 'Medium') => ({ id, title: id, difficulty });
beforeEach(() => { S.resetAll(); S.setContext({ modules: [], vaultStories: [] }); });

test('ranks follow XP thresholds', () => {
  assert.equal(S.rankFor(0).rank.name, 'Shishya');
  assert.equal(S.rankFor(299).rank.name, 'Shishya');
  assert.equal(S.rankFor(300).rank.name, 'Dhanurdhara');
  assert.equal(S.rankFor(5000).rank.name, 'Maharathi');
  assert.equal(S.rankFor(5000).next, undefined);
});

test('lesson marks award XP once', () => {
  S.markLesson('l1', 'tldr', 'L1');
  S.markLesson('l1', 'tldr', 'L1');
  S.markLesson('l1', 'deep', 'L1');
  assert.equal(S.get().xp, 30);
});

test('hints reduce problem XP by 20% each; viewing the answer gives 0', () => {
  S.useHint('a');
  S.solve(P('a', 'Medium'));
  assert.equal(S.get().xp, 32); // 40 * 0.8
  S.reveal('b');
  const ev = S.solve(P('b', 'Hard'));
  assert.equal(S.get().xp, 32);
  assert.ok(ev.some((e) => e.type === 'note'));
});

test('solving twice does not double-count', () => {
  S.solve(P('a', 'Easy'));
  S.solve(P('a', 'Easy'));
  assert.equal(S.get().xp, 20);
  assert.equal(S.solvedCount(), 1);
});

test('rank-up event fires when crossing a threshold', () => {
  for (let i = 0; i < 7; i++) S.solve(P('p' + i, 'Medium')); // 280
  const ev = S.solve(P('x', 'Easy')); // 300
  assert.ok(ev.some((e) => e.type === 'rank' && e.index === 1));
});

test('module astra unlocks when every deep dive is done', () => {
  S.setContext({ modules: [{ id: 'm', lessons: ['a', 'b'], astra: { id: 'gandiva', name: 'Gandiva' } }] });
  S.markLesson('a', 'deep', 'A');
  assert.ok(!S.get().astras.gandiva);
  const ev = S.markLesson('b', 'deep', 'B');
  assert.ok(S.get().astras.gandiva);
  assert.ok(ev.some((e) => e.type === 'astra'));
});

test('sankalpa completes and pays 50 XP', () => {
  const opts = S.sankalpaOptions();
  assert.equal(opts.length, 3);
  S.chooseSankalpa('tldr3');
  S.markLesson('a', 'tldr', 'A'); S.markLesson('b', 'tldr', 'B');
  assert.equal(S.sankalpaProgress().done, false);
  const ev = S.markLesson('c', 'tldr', 'C');
  assert.ok(ev.some((e) => e.type === 'sankalpa'));
  assert.equal(S.get().xp, 30 + 50);
});

test('streak counts consecutive days', () => {
  const st = S.get();
  const d = new Date();
  for (let i = 0; i < 3; i++) { st.days[S.today(d)] = true; d.setDate(d.getDate() - 1); }
  assert.equal(S.streak(), 3);
});

test('export / import round-trip and bad files are rejected', () => {
  S.solve(P('a', 'Hard'));
  const dump = S.exportJSON();
  S.resetAll();
  assert.equal(S.get().xp, 0);
  S.importJSON(dump);
  assert.equal(S.get().xp, 70);
  assert.throws(() => S.importJSON('{"hello":1}'));
});
