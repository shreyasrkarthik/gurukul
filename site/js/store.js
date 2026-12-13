// Progress, XP, ranks, streaks, astras and the daily sankalpa.
// Everything lives in localStorage under one key so it's easy to export.

const KEY = 'gurukul.v1';

export const RANKS = [
  { name: 'Shishya', deva: 'शिष्य', min: 0, meaning: 'student' },
  { name: 'Dhanurdhara', deva: 'धनुर्धर', min: 300, meaning: 'archer' },
  { name: 'Rathi', deva: 'रथी', min: 1000, meaning: 'chariot warrior' },
  { name: 'Atirathi', deva: 'अतिरथी', min: 2500, meaning: 'beyond a rathi' },
  { name: 'Maharathi', deva: 'महारथी', min: 5000, meaning: 'great chariot warrior' },
];

export const XP = { tldr: 10, deep: 20, Easy: 20, Medium: 40, Hard: 70, mock: 100, sankalpa: 50 };

export const MILESTONE_ASTRAS = [
  { id: 'agneya', name: 'Agneyastra', desc: 'Solve 10 problems in the Akhara.', test: (s) => solvedCount(s) >= 10 },
  { id: 'vayavya', name: 'Vayavyastra', desc: 'Solve 25 problems in the Akhara.', test: (s) => solvedCount(s) >= 25 },
  { id: 'brahma', name: 'Brahmastra', desc: 'Solve 50 problems in the Akhara.', test: (s) => solvedCount(s) >= 50 },
  { id: 'tunira', name: 'Akshaya Tunira', desc: 'The quiver that never empties: a 7-day streak.', test: (s) => streak(s) >= 7 },
  { id: 'bhedi', name: 'Chakravyuha-bhedi', desc: 'Enter and leave the Chakravyuha (finish a mock).', test: (s) => (s.mocks || []).length >= 1 },
  { id: 'kavacha', name: 'Kavacha', desc: 'Armour: finish every story in Itihasa.', test: (s, ctx) => ctx.vaultStories && ctx.vaultStories.length > 0 && ctx.vaultStories.every((id) => s.lessons[id]?.deep) },
];

const blank = () => ({
  v: 1, xp: 0, log: [], lessons: {}, problems: {}, catalog: {}, notes: {}, days: {}, daily: {},
  sankalpa: null, astras: {}, mocks: [], last: null, created: Date.now(),
});

let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    return { ...blank(), ...JSON.parse(raw) };
  } catch { return blank(); }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
  listeners.forEach((fn) => fn(state));
}
export const get = () => state;
export const onChange = (fn) => listeners.add(fn);

export function today(d = new Date()) {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
}
function bumpDaily(field, n = 1) {
  const t = today();
  state.days[t] = true;
  state.daily[t] = state.daily[t] || {};
  state.daily[t][field] = (state.daily[t][field] || 0) + n;
}

export function rankFor(xp) {
  let i = 0;
  RANKS.forEach((r, k) => { if (xp >= r.min) i = k; });
  const next = RANKS[i + 1];
  return { index: i, rank: RANKS[i], next, pct: next ? (xp - RANKS[i].min) / (next.min - RANKS[i].min) : 1 };
}

export function streak(s = state) {
  let n = 0;
  const d = new Date();
  if (!s.days[today(d)]) d.setDate(d.getDate() - 1); // today not done yet: count up to yesterday
  while (s.days[today(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
export const solvedCount = (s = state) => Object.values(s.problems).filter((p) => p.solved).length;

// Returns events for the UI to celebrate: [{type:'xp'|'rank'|'astra'|'sankalpa', ...}]
function addXP(amount, why, events) {
  if (amount <= 0) return;
  const before = rankFor(state.xp).index;
  state.xp += amount;
  state.log.unshift({ t: Date.now(), amt: amount, why });
  state.log = state.log.slice(0, 300);
  events.push({ type: 'xp', amount, why });
  const after = rankFor(state.xp).index;
  if (after > before) events.push({ type: 'rank', index: after });
}

let ctx = { modules: [], vaultStories: [] };
export function setContext(c) { ctx = { ...ctx, ...c }; }

function checkAstras(events) {
  for (const m of ctx.modules) {
    if (!state.astras[m.astra.id] && m.lessons.length && m.lessons.every((id) => state.lessons[id]?.deep)) {
      state.astras[m.astra.id] = Date.now();
      events.push({ type: 'astra', astra: m.astra });
    }
  }
  for (const a of MILESTONE_ASTRAS) {
    if (!state.astras[a.id] && a.test(state, ctx)) {
      state.astras[a.id] = Date.now();
      events.push({ type: 'astra', astra: a });
    }
  }
}

function finish(events) {
  checkSankalpa(events);
  checkAstras(events);
  save();
  return events;
}

export function markLesson(id, part, title) {
  const events = [];
  const l = (state.lessons[id] = state.lessons[id] || {});
  if (l[part]) return events;
  l[part] = Date.now();
  bumpDaily(part);
  addXP(XP[part], `${part === 'tldr' ? 'TLDR' : 'Deep dive'}: ${title}`, events);
  return finish(events);
}

export function touch(kind, id) { state.last = { kind, id, t: Date.now() }; save(); }

export function saveCode(id, code) {
  state.problems[id] = { ...(state.problems[id] || {}), code };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
}
export function useHint(id) {
  const p = (state.problems[id] = state.problems[id] || {});
  p.hints = (p.hints || 0) + 1;
  save();
  return p.hints;
}
export function reveal(id) {
  const p = (state.problems[id] = state.problems[id] || {});
  p.revealed = true;
  save();
}
export function problemXP(difficulty, rec) {
  if (rec?.revealed) return 0;
  const base = XP[difficulty] || 40;
  return Math.max(0, Math.round(base * (1 - 0.2 * (rec?.hints || 0))));
}
export function solve(problem, { mock = false } = {}) {
  const events = [];
  const p = (state.problems[problem.id] = state.problems[problem.id] || {});
  p.attempts = (p.attempts || 0) + 1;
  if (p.solved) { save(); return events; }
  p.solved = Date.now();
  bumpDaily('solved');
  if (problem.difficulty === 'Hard') bumpDaily('hard');
  const amt = problemXP(problem.difficulty, p);
  addXP(amt, `Solved ${problem.title}${mock ? ' (Chakravyuha)' : ''}`, events);
  if (!amt) events.push({ type: 'note', text: p.revealed ? 'Solved. No XP since the answer was viewed. Try it again tomorrow from memory.' : 'Solved.' });
  return finish(events);
}
export function failAttempt(id) {
  const p = (state.problems[id] = state.problems[id] || {});
  p.attempts = (p.attempts || 0) + 1;
  save();
}

export function setCatalogMark(slug, mark) {
  if (state.catalog[slug] === mark) delete state.catalog[slug];
  else state.catalog[slug] = mark;
  save();
}

export function saveNote(id, text) { state.notes[id] = text; save(); }

export function recordMock(type, detail) {
  const events = [];
  state.mocks.unshift({ t: Date.now(), type, ...detail });
  state.mocks = state.mocks.slice(0, 100);
  bumpDaily('mocks');
  addXP(XP.mock, `Chakravyuha: ${type}`, events);
  return finish(events);
}

export function storyPractice() {
  const events = [];
  bumpDaily('stories');
  return finish(events);
}

// ---------------- daily sankalpa ----------------
const POOL = [
  { id: 'solve2', text: 'Solve 2 problems in the Akhara', field: 'solved', target: 2 },
  { id: 'tldr3', text: 'Read 3 TLDRs', field: 'tldr', target: 3 },
  { id: 'deep1', text: 'Finish 1 deep dive', field: 'deep', target: 1 },
  { id: 'mock1', text: 'Enter the Chakravyuha once', field: 'mocks', target: 1 },
  { id: 'hard1', text: 'Solve 1 Hard problem', field: 'hard', target: 1 },
  { id: 'story2', text: 'Say 2 of your stories out loud (Itihasa)', field: 'stories', target: 2 },
  { id: 'solve3', text: 'Solve 3 problems in the Akhara', field: 'solved', target: 3 },
  { id: 'deep2', text: 'Finish 2 deep dives', field: 'deep', target: 2 },
];
function seeded(seedStr) {
  let h = 2166136261;
  for (const ch of seedStr) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}
export function sankalpaOptions() {
  const t = today();
  const rnd = seeded(t);
  const pool = [...POOL];
  const out = [];
  while (out.length < 3) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  return out;
}
export function currentSankalpa() {
  const s = state.sankalpa;
  return s && s.date === today() ? s : null;
}
export function chooseSankalpa(goalId) {
  const g = POOL.find((p) => p.id === goalId);
  state.sankalpa = { date: today(), id: g.id, text: g.text, field: g.field, target: g.target, done: false };
  const events = [];
  return finish(events);
}
export function sankalpaProgress() {
  const s = currentSankalpa();
  if (!s) return null;
  const have = (state.daily[today()] || {})[s.field] || 0;
  return { ...s, have: Math.min(have, s.target) };
}
function checkSankalpa(events) {
  const s = currentSankalpa();
  if (!s || s.done) return;
  const have = (state.daily[today()] || {})[s.field] || 0;
  if (have >= s.target) {
    s.done = true;
    addXP(XP.sankalpa, `Sankalpa kept: ${s.text}`, events);
    events.push({ type: 'sankalpa', text: s.text });
  }
}

// ---------------- export / import / reset ----------------
export function exportJSON() { return JSON.stringify(state, null, 1); }
export function importJSON(text) {
  const data = JSON.parse(text);
  if (typeof data !== 'object' || data.v !== 1 || typeof data.xp !== 'number') throw new Error('Not a Gurukul progress file');
  state = { ...blank(), ...data };
  save();
}
export function resetAll() { state = blank(); save(); }
