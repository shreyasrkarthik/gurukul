// Gurukul — single-page app. Hash routes, no framework.
import * as S from './store.js';
import * as V from './vault.js';
import { Runner } from './runner.js';
import { heroScene, mapSVG, campIcon, rankEmblem, astraIcon, lotusSeal, diya, dronaLamp, petalSVG, vyuhaBig, logoMark } from './art.js';

const HI = 'https://www.hellointerview.com';
const LC = (slug) => `https://leetcode.com/problems/${slug}/`;
const app = { content: null, problems: [], byId: {}, catalog: [], vault: null, runner: new Runner() };
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const main = () => $('main');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const md = (s) => (window.marked ? window.marked.parse(s || '') : `<pre>${esc(s)}</pre>`);
const fmtDate = (t) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

// ------------------------------------------------------------ map layout
const CAMP_POS = {
  start: { kind: 'gate', x: 130, y: 500 },
  patterns: { kind: 'bow', x: 300, y: 360 },
  akhara: { kind: 'akhara', x: 450, y: 530, name: 'Akhara', plain: 'Coding practice', href: '#/akhara' },
  'sd-core': { kind: 'chakra', x: 500, y: 300 },
  'sd-tech': { kind: 'vajra', x: 680, y: 500 },
  'sd-problems': { kind: 'chariot', x: 880, y: 400 },
  'sd-patterns': { kind: 'flag', x: 720, y: 250 },
  data: { kind: 'river', x: 540, y: 120 },
  itihasa: { kind: 'itihasa', x: 150, y: 250, name: 'Itihasa', plain: 'Your stories (locked)', href: '#/itihasa' },
  chakravyuha: { kind: 'vyuha', x: 880, y: 150, name: 'Chakravyuha', plain: 'Timed mock rounds', href: '#/chakravyuha' },
};
const ROUTE = ['start', 'patterns', 'akhara', 'sd-core', 'sd-tech', 'sd-problems', 'sd-patterns', 'data', 'chakravyuha'];

// ------------------------------------------------------------ feedback: toasts, modals, petals
function toast(html, ms = 3200) {
  const box = $('.toasts');
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = html;
  box.appendChild(t);
  setTimeout(() => t.remove(), ms);
}
function modal(html) {
  const bg = document.createElement('div');
  bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal parchment">${html}<div style="margin-top:16px"><button class="btn" data-close>Onward</button></div></div>`;
  bg.addEventListener('click', (e) => { if (e.target === bg || e.target.closest('[data-close]')) bg.remove(); });
  document.body.appendChild(bg);
  $('[data-close]', bg).focus();
}
function petals(n = 28) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#f39c12', '#ffb938', '#d9381e', '#f1d48a', '#ff8c1a'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('div');
    p.className = 'petal';
    p.innerHTML = petalSVG(colors[i % colors.length]);
    p.style.left = Math.random() * 100 + 'vw';
    p.style.animationDuration = 2.5 + Math.random() * 2.5 + 's';
    p.style.animationDelay = Math.random() * 0.8 + 's';
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 6000);
  }
}
function celebrate(events = []) {
  for (const e of events) {
    if (e.type === 'xp') toast(`<span class="xp">+${e.amount} XP</span>${esc(e.why)}`);
    if (e.type === 'note') toast(esc(e.text));
    if (e.type === 'sankalpa') { toast(`<span class="xp">Sankalpa kept!</span>${esc(e.text)}`, 4500); petals(20); }
    if (e.type === 'rank') {
      const r = S.RANKS[e.index];
      petals(40);
      modal(`<svg class="big" viewBox="0 0 100 100">${rankEmblem(e.index).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>
        <h2>${r.name}</h2><p style="font-family:var(--display);font-size:22px;color:#7a3206;margin:0">${r.deva}</p>
        <p>You are now a <b>${r.name}</b> (${r.meaning}). Keep going.</p>`);
    }
    if (e.type === 'astra') {
      petals(30);
      modal(`<div>${astraIcon(e.astra.id).replace('<svg ', '<svg class="big" ')}</div><h2>${esc(e.astra.name)}</h2><p>${esc(e.astra.desc)}</p><p class="small">A new astra joins your quiver.</p>`);
    }
  }
  renderChrome();
}

// ------------------------------------------------------------ chrome (top bar chip)
function renderChrome() {
  const st = S.get();
  const r = S.rankFor(st.xp);
  const chip = $('#me-chip');
  if (chip) {
    chip.innerHTML = `${rankEmblem(r.index)}<span><span class="r">${r.rank.name}</span><br><span class="x">${st.xp} XP</span></span>
      <span class="streak" title="Day streak">${diya(S.streak() > 0)}${S.streak()}</span>`;
  }
  const hash = location.hash || '#/';
  $$('.nav a, .bottomnav a').forEach((a) => {
    const key = a.getAttribute('href');
    a.classList.toggle('active', key === '#/' ? hash === '#/' || hash === '' : hash.startsWith(key));
  });
}

// ------------------------------------------------------------ progress helpers
function moduleProgress(m) {
  const st = S.get();
  if (!m.lessons.length) return 0;
  let n = 0;
  m.lessons.forEach((id) => { const l = st.lessons[id] || {}; n += (l.tldr ? 0.5 : 0) + (l.deep ? 0.5 : 0); });
  return n / m.lessons.length;
}
function lessonState(id) {
  const l = S.get().lessons[id] || {};
  return l.deep ? 'done' : l.tldr ? 'half' : '';
}
const solvedSet = () => new Set(Object.entries(S.get().problems).filter(([, p]) => p.solved).map(([id]) => id));
function vaultStories() {
  const v = app.vault;
  return v ? Object.keys(v.pages).filter((id) => /^v-s\d+$/.test(id)) : [];
}

// ------------------------------------------------------------ router
const routes = [
  [/^\/?$/, viewHome],
  [/^\/camp\/([\w-]+)$/, viewCamp],
  [/^\/lesson\/([\w-]+)(?:\/(deep))?$/, viewLesson],
  [/^\/v\/([\w-]+)(?:\/(deep))?$/, viewVaultPage],
  [/^\/akhara$/, viewAkhara],
  [/^\/scroll$/, viewScroll],
  [/^\/problem\/([\w-]+)$/, viewProblem],
  [/^\/chakravyuha$/, viewVyuha],
  [/^\/chakravyuha\/(coding|design|behavioral)$/, viewMock],
  [/^\/itihasa$/, viewItihasa],
  [/^\/profile$/, viewProfile],
  [/^\/search$/, viewSearch],
];
let cleanup = null;
function route() {
  if (cleanup) { cleanup(); cleanup = null; }
  const raw = (location.hash || '#/').slice(1);
  const [path, qs] = raw.split('?');
  const params = new URLSearchParams(qs || '');
  for (const [re, fn] of routes) {
    const m = path.match(re);
    if (m) {
      main().innerHTML = '';
      fn(...m.slice(1), params);
      renderChrome();
      window.scrollTo(0, 0);
      return;
    }
  }
  main().innerHTML = `<div class="panel center"><h2>This path leads nowhere</h2><p><a href="#/">Back to the map</a></p></div>`;
}

// ------------------------------------------------------------ HOME
function viewHome() {
  const st = S.get();
  const r = S.rankFor(st.xp);
  const solved = S.solvedCount();
  const lessonsDone = Object.values(st.lessons).filter((l) => l.deep).length;
  const sk = S.sankalpaProgress();
  const last = st.last;
  let lastLink = '#/camp/start', lastLabel = 'Start at the Gurukul gate';
  if (last?.kind === 'lesson' && app.content.lessons[last.id]) { lastLink = `#/lesson/${last.id}`; lastLabel = app.content.lessons[last.id].title; }
  if (last?.kind === 'problem' && app.byId[last.id]) { lastLink = `#/problem/${last.id}`; lastLabel = app.byId[last.id].title; }
  if (last?.kind === 'vault') { lastLink = `#/v/${last.id}`; lastLabel = 'Back to your stories'; }

  const camps = Object.entries(CAMP_POS).map(([id, pos]) => {
    const m = app.content.modules.find((x) => x.id === id);
    let pct = 0, locked = false;
    if (m) pct = moduleProgress(m);
    if (id === 'akhara') pct = solved / Math.max(1, app.problems.length);
    if (id === 'chakravyuha') pct = Math.min(1, (st.mocks || []).length / 6);
    if (id === 'itihasa') {
      locked = !app.vault;
      const ids = app.vault ? Object.keys(app.vault.pages) : [];
      pct = ids.length ? ids.filter((x) => st.lessons[x]?.deep).length / ids.length : 0;
    }
    return { id, ...pos, name: pos.name || m?.name, plain: pos.plain || m?.plain, href: pos.href || `#/camp/${id}`, pct, locked };
  });

  main().innerHTML = `
  <section class="hero">${heroScene()}
    <div class="overlay">
      <h1>Gurukul</h1>
      <p>Your training ground for every interview, now and later. Learn in five minutes, or go deep.</p>
      <div class="row"><a class="btn" href="${lastLink}">Continue: ${esc(lastLabel)}</a><a class="btn ghost" href="#/chakravyuha">Enter the Chakravyuha</a></div>
    </div>
  </section>
  <section class="grid g3" style="margin-top:20px">
    <div class="panel">
      <div class="rank-card">${rankEmblem(r.index)}
        <div style="flex:1"><div class="rank-sub">Your rank</div><div class="rank-name">${r.rank.name} <span style="font-size:16px;color:var(--saffron)">${r.rank.deva}</span></div>
        <div class="bar"><i style="width:${(r.pct * 100).toFixed(0)}%"></i></div>
        <div class="rank-sub">${r.next ? `${r.next.min - st.xp} XP to ${r.next.name}` : 'Highest rank reached'}</div></div>
      </div>
      <div class="stat-row">
        <div class="stat"><b>${st.xp}</b><span>XP</span></div>
        <div class="stat"><b>${S.streak()}</b><span>day streak</span></div>
        <div class="stat"><b>${solved}</b><span>solved</span></div>
        <div class="stat"><b>${lessonsDone}</b><span>deep dives</span></div>
      </div>
    </div>
    <div class="panel" id="sankalpa">
      <h3>Today's sankalpa</h3>
      ${sk ? `<div class="sankalpa-chosen ${sk.done ? 'done' : ''}"><b>${esc(sk.text)}</b><div class="bar"><i style="width:${(sk.have / sk.target) * 100}%"></i></div>
        <div class="small muted">${sk.done ? 'Kept. +50 XP earned. See you tomorrow.' : `${sk.have} of ${sk.target} · worth 50 XP`}</div></div>`
      : `<p class="small muted" style="margin:0 0 4px">A sankalpa is a small vow for today. Pick one:</p>
        ${S.sankalpaOptions().map((o) => `<button class="sankalpa-opt" data-goal="${o.id}">${esc(o.text)}</button>`).join('')}`}
    </div>
    <div class="panel">
      <h3>Quick paths</h3>
      <div class="grid" style="gap:8px">
        <a class="btn dark" href="#/akhara">${campIcon('akhara', 22)} Practice a problem</a>
        <a class="btn dark" href="#/camp/sd-problems">${campIcon('chariot', 22)} Study a design problem</a>
        <a class="btn dark" href="#/itihasa">${campIcon(app.vault ? 'itihasa' : 'lock', 22)} ${app.vault ? 'Your stories & company tracks' : 'Unlock your stories'}</a>
      </div>
    </div>
  </section>
  <section class="map-wrap">${mapSVG(camps, ROUTE)}</section>
  <section class="grid g3" style="margin-top:20px">
    ${app.content.modules.map((m) => `<a class="panel" style="text-decoration:none;color:inherit" href="#/camp/${m.id}">
      <div class="row">${campIcon(CAMP_POS[m.id]?.kind || 'chakra', 40)}<div><b style="font-family:var(--display);font-size:20px;color:var(--gold-2);font-weight:400">${m.name}</b><div class="small" style="color:var(--saffron-2);font-weight:600">${m.plain}</div></div></div>
      <p class="small muted" style="margin:8px 0">${esc(m.blurb)}</p>
      <div class="bar"><i style="width:${(moduleProgress(m) * 100).toFixed(0)}%"></i></div>
      <div class="small muted">${m.lessons.length} lessons</div></a>`).join('')}
  </section>`;
  $$('[data-goal]').forEach((b) => b.addEventListener('click', () => { celebrate(S.chooseSankalpa(b.dataset.goal)); viewHomeRefresh(); }));
}
const viewHomeRefresh = () => { main().innerHTML = ''; viewHome(); };

// ------------------------------------------------------------ CAMP
function viewCamp(id) {
  const m = app.content.modules.find((x) => x.id === id);
  if (!m) return route404();
  const astra = S.get().astras[m.astra.id];
  main().innerHTML = `
    <div class="crumbs"><a href="#/">Map</a> › ${esc(m.name)}</div>
    <div class="panel">
      <div class="camp-head">${campIcon(CAMP_POS[id]?.kind || 'chakra', 96)}
        <div style="flex:1"><h1>${esc(m.name)}</h1><div class="plain">${esc(m.plain)}</div><p class="muted" style="margin:6px 0 0">${esc(m.blurb)}</p>
        <div class="bar" style="max-width:420px"><i style="width:${(moduleProgress(m) * 100).toFixed(0)}%"></i></div></div>
        <div class="astra ${astra ? '' : 'locked'}" style="width:140px" title="${esc(m.astra.desc)}">${astraIcon(m.astra.id)}<b>${esc(m.astra.name)}</b><span>${astra ? 'Earned' : 'Finish every deep dive'}</span></div>
      </div>
    </div>
    <ol class="lesson-list">
      ${m.lessons.map((lid) => {
        const l = app.content.lessons[lid];
        const st = S.get().lessons[lid] || {};
        return `<li><a class="lesson-row ${lessonState(lid)}" href="#/lesson/${lid}"><span class="t">${esc(l.title)}</span>
          <span class="marks"><span class="chip">${st.tldr ? '✓' : '○'} TLDR</span><span class="chip">${st.deep ? '✓' : '○'} Deep</span>${l.problems.length ? `<span class="chip">${l.problems.length} problems</span>` : ''}</span></a></li>`;
      }).join('')}
    </ol>`;
}
function route404() { main().innerHTML = `<div class="panel center"><h2>Not found</h2><p><a href="#/">Back to the map</a></p></div>`; }

// ------------------------------------------------------------ LESSON (shared by public + vault)
function renderLesson({ lesson, crumbs, base, deep, prev, next, isVault }) {
  const st = S.get().lessons[lesson.id] || {};
  const tab = deep ? 'deep' : 'tldr';
  const probs = (lesson.problems || []).map((pid) => app.byId[pid]).filter(Boolean);
  const solved = solvedSet();
  S.touch(isVault ? 'vault' : 'lesson', lesson.id);
  main().innerHTML = `
    <div class="crumbs">${crumbs}</div>
    <div class="lesson-top"><h1>${esc(lesson.title)}</h1>
      <div class="row">${st.tldr ? '<span class="chip">✓ TLDR</span>' : ''}${st.deep ? '<span class="chip">✓ Deep dive</span>' : ''}</div></div>
    <div class="tabs" role="tablist">
      <a class="tab ${tab === 'tldr' ? 'on' : ''}" role="tab" href="#${base}">TLDR<span class="t-sub">5 min</span></a>
      <a class="tab ${tab === 'deep' ? 'on' : ''}" role="tab" href="#${base}/deep">Deep dive<span class="t-sub">15–30 min</span></a>
    </div>
    <article class="parchment lesson-body">
      <div class="md">${md(tab === 'tldr' ? lesson.tldr : lesson.deep)}</div>
      <div class="lesson-actions">
        ${tab === 'tldr'
          ? `<button class="btn" id="mark" ${st.tldr ? 'disabled' : ''}>${st.tldr ? '✓ TLDR read' : 'I have the TLDR (+10 XP)'}</button><a class="btn ghost" href="#${base}/deep">Go deeper →</a>`
          : `<button class="btn" id="mark" ${st.deep ? 'disabled' : ''}>${st.deep ? '✓ Deep dive finished' : 'Finished the deep dive (+20 XP)'}</button>`}
        ${isVault && /^v-s\d+$|^v-backups$/.test(lesson.id) ? `<button class="btn ghost" id="said">I said this story out loud</button>` : ''}
        ${lesson.hello ? `<a class="btn ghost" href="${HI}${lesson.hello}" target="_blank" rel="noopener">Full guide on Hello Interview ↗</a>` : ''}
      </div>
      ${probs.length ? `<div class="related"><b>Practice:</b> ${probs.map((p) => `<a class="chip" href="#/problem/${p.id}">${solved.has(p.id) ? '✓ ' : ''}${esc(p.title)} <span class="diff-${p.difficulty}">${p.difficulty}</span></a>`).join('')}</div>` : ''}
    </article>
    <section class="panel notes" style="margin-top:18px"><h3>Bhojpatra · your notes</h3>
      <textarea id="note" placeholder="Write what you'd say in the interview, in your own words. Saved on this device.">${esc(S.get().notes[lesson.id] || '')}</textarea></section>
    <div class="pager">${prev ? `<a class="btn ghost" href="#${prev.href}">← ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a class="btn ghost" href="#${next.href}">${esc(next.title)} →</a>` : ''}</div>`;
  $('#mark')?.addEventListener('click', () => { celebrate(S.markLesson(lesson.id, tab, lesson.title)); route(); });
  $('#said')?.addEventListener('click', (e) => { celebrate(S.storyPractice()); e.target.textContent = '✓ Logged for today'; e.target.disabled = true; });
  let t;
  $('#note').addEventListener('input', (e) => { clearTimeout(t); t = setTimeout(() => S.saveNote(lesson.id, e.target.value), 400); });
}

function viewLesson(id, deep) {
  const lesson = app.content.lessons[id];
  if (!lesson) return route404();
  const m = app.content.modules.find((x) => x.id === lesson.module);
  const i = m.lessons.indexOf(id);
  const nb = (k) => (k >= 0 && k < m.lessons.length ? { href: `/lesson/${m.lessons[k]}`, title: app.content.lessons[m.lessons[k]].title } : null);
  renderLesson({ lesson, base: `/lesson/${id}`, deep: !!deep, prev: nb(i - 1), next: nb(i + 1),
    crumbs: `<a href="#/">Map</a> › <a href="#/camp/${m.id}">${esc(m.name)}</a> › ${esc(lesson.title)}` });
}

async function viewVaultPage(id, deep) {
  if (!app.vault) { location.hash = '#/itihasa'; return; }
  const lesson = app.vault.pages[id];
  if (!lesson) return route404();
  const order = app.vault.groups.flatMap((g) => g.pages);
  const i = order.indexOf(id);
  const nb = (k) => (k >= 0 && k < order.length ? { href: `/v/${order[k]}`, title: app.vault.pages[order[k]].title } : null);
  renderLesson({ lesson, base: `/v/${id}`, deep: !!deep, prev: nb(i - 1), next: nb(i + 1), isVault: true,
    crumbs: `<a href="#/">Map</a> › <a href="#/itihasa">Itihasa</a> › ${esc(lesson.group)}` });
}

// ------------------------------------------------------------ AKHARA
function patternLessons() { return app.content.modules.find((m) => m.id === 'patterns').lessons.map((id) => app.content.lessons[id]); }
function viewAkhara(params) {
  const solved = solvedSet();
  const f = { pattern: params?.get('pattern') || '', diff: params?.get('diff') || '', status: params?.get('status') || '', star: params?.get('star') || '' };
  const order = patternLessons().map((l) => l.id);
  let list = [...app.problems].sort((a, b) => (a.priority || 9) - (b.priority || 9) || order.indexOf(a.pattern) - order.indexOf(b.pattern));
  if (f.pattern) list = list.filter((p) => p.pattern === f.pattern);
  if (f.diff) list = list.filter((p) => p.difficulty === f.diff);
  if (f.status === 'solved') list = list.filter((p) => solved.has(p.id));
  if (f.status === 'open') list = list.filter((p) => !solved.has(p.id));
  if (f.star) list = list.filter((p) => p.priority === 1);
  main().innerHTML = `
    <div class="crumbs"><a href="#/">Map</a> › Akhara</div>
    <div class="panel"><div class="camp-head">${campIcon('akhara', 96)}<div style="flex:1"><h1>Akhara</h1><div class="plain">Coding practice · real Python in your browser</div>
      <p class="muted" style="margin:6px 0 0">${solved.size} of ${app.problems.length} solved. <span class="star">★</span> = top of your priority list. Hints from Drona cost 20% of a problem's XP each.</p>
      <div class="bar" style="max-width:420px"><i style="width:${(solved.size / app.problems.length) * 100}%"></i></div></div>
      <a class="btn ghost" href="#/scroll">The full scroll (${app.catalog.length}) →</a></div></div>
    <div class="filters">
      <select id="f-pattern"><option value="">All patterns</option>${patternLessons().map((l) => `<option value="${l.id}" ${f.pattern === l.id ? 'selected' : ''}>${esc(l.title)}</option>`).join('')}</select>
      <select id="f-diff"><option value="">Any difficulty</option>${['Easy', 'Medium', 'Hard'].map((d) => `<option ${f.diff === d ? 'selected' : ''}>${d}</option>`).join('')}</select>
      <select id="f-status"><option value="">Solved + unsolved</option><option value="open" ${f.status === 'open' ? 'selected' : ''}>Unsolved</option><option value="solved" ${f.status === 'solved' ? 'selected' : ''}>Solved</option></select>
      <label class="small"><input type="checkbox" id="f-star" ${f.star ? 'checked' : ''}> ★ priority only</label>
      <span class="small muted">${list.length} shown</span>
    </div>
    <div class="prob-grid">${list.map((p) => `<a class="prob-card ${solved.has(p.id) ? 'solved' : ''}" href="#/problem/${p.id}">${lotusSeal(solved.has(p.id))}
      <div class="pt">${p.priority === 1 ? '<span class="star">★</span> ' : ''}${esc(p.title)}</div>
      <div class="row"><span class="chip diff-${p.difficulty}">${p.difficulty}</span><span class="chip">${esc(app.content.lessons[p.pattern]?.title.split(':')[0] || '')}</span></div></a>`).join('')}</div>`;
  const apply = () => {
    const q = new URLSearchParams();
    const v = { pattern: $('#f-pattern').value, diff: $('#f-diff').value, status: $('#f-status').value, star: $('#f-star').checked ? '1' : '' };
    Object.entries(v).forEach(([k, x]) => x && q.set(k, x));
    location.hash = '#/akhara' + (q.toString() ? '?' + q : '');
  };
  $$('.filters select, .filters input').forEach((el) => el.addEventListener('change', apply));
}

function viewScroll(params) {
  const st = S.get();
  const solved = solvedSet();
  const qv = (params?.get('q') || '').toLowerCase();
  main().innerHTML = `
    <div class="crumbs"><a href="#/">Map</a> › <a href="#/akhara">Akhara</a> › The full scroll</div>
    <div class="panel"><h2>The full scroll</h2><p class="muted small" style="margin:0">Every problem from your priority lists (${app.catalog.length}), sorted by how often it's reported. ${app.problems.length} can be practised right here; the rest open on LeetCode. Mark each one <b>Done</b> or <b>Review</b>.</p></div>
    <div class="filters"><input id="sq" placeholder="Filter by name or topic…" value="${esc(qv)}" style="min-width:240px">
      <select id="sd"><option value="">Any difficulty</option><option>Easy</option><option>Medium</option><option>Hard</option></select>
      <select id="ss"><option value="">Any status</option><option value="todo">Not done</option><option value="done">Done</option><option value="review">Review</option><option value="here">Runnable here</option></select>
      <span id="count" class="small muted"></span></div>
    <table class="scroll"><thead><tr><th>Mark</th><th>Problem</th><th>Level</th><th class="hide-sm">Freq</th><th class="hide-sm">Topics</th><th></th></tr></thead><tbody id="rows"></tbody></table>`;
  const maxf = Math.max(...app.catalog.map((c) => c.freq), 1);
  const draw = () => {
    const q = $('#sq').value.toLowerCase(), d = $('#sd').value, s = $('#ss').value;
    const rows = app.catalog.filter((c) => {
      const mark = st.catalog[c.slug] || (c.dojo && solved.has(c.dojo) ? 'done' : '');
      if (q && !(c.title.toLowerCase().includes(q) || c.topics.join(' ').toLowerCase().includes(q))) return false;
      if (d && c.difficulty !== d) return false;
      if (s === 'todo' && mark === 'done') return false;
      if ((s === 'done' || s === 'review') && mark !== s) return false;
      if (s === 'here' && !c.dojo) return false;
      return true;
    }).sort((a, b) => b.freq - a.freq);
    $('#count').textContent = `${rows.length} shown`;
    $('#rows').innerHTML = rows.map((c) => {
      const mark = st.catalog[c.slug] || '';
      const auto = c.dojo && solved.has(c.dojo);
      return `<tr><td style="white-space:nowrap"><button class="markbtn ${mark === 'done' || auto ? 'on-done' : ''}" data-slug="${c.slug}" data-mark="done">Done</button>
        <button class="markbtn ${mark === 'review' ? 'on-review' : ''}" data-slug="${c.slug}" data-mark="review">Review</button></td>
        <td><a href="${LC(c.slug)}" target="_blank" rel="noopener">${esc(c.title)} ↗</a></td>
        <td class="diff-${c.difficulty}">${c.difficulty}</td>
        <td class="freq hide-sm">${c.freq ? `<span class="freqbar" style="width:${(c.freq / maxf) * 60}px"></span>${c.freq.toFixed(0)}` : '<span class="muted">plan</span>'}</td>
        <td class="small muted hide-sm">${esc(c.topics.slice(0, 3).join(', '))}</td>
        <td>${c.dojo ? `<a class="chip" href="#/problem/${c.dojo}">Practise here</a>` : ''}</td></tr>`;
    }).join('');
    $$('.markbtn').forEach((b) => b.addEventListener('click', () => { S.setCatalogMark(b.dataset.slug, b.dataset.mark); draw(); }));
  };
  ['#sq', '#sd', '#ss'].forEach((s) => $(s).addEventListener('input', draw));
  draw();
}

// ------------------------------------------------------------ PROBLEM (practice + mock)
function loadEditor(host, code, onChange, onRun, onSubmit) {
  if (window.CodeMirror) {
    const cm = window.CodeMirror(host, {
      value: code, mode: 'python', lineNumbers: true, indentUnit: 4, tabSize: 4, indentWithTabs: false,
      matchBrackets: true, autoCloseBrackets: true, viewportMargin: Infinity,
      extraKeys: {
        Tab: (c) => (c.somethingSelected() ? c.indentSelection('add') : c.replaceSelection('    ', 'end')),
        'Shift-Tab': (c) => c.indentSelection('subtract'),
        'Ctrl-Enter': () => onRun(), 'Cmd-Enter': () => onRun(),
        'Shift-Ctrl-Enter': () => onSubmit(), 'Shift-Cmd-Enter': () => onSubmit(),
      },
    });
    cm.on('change', () => onChange(cm.getValue()));
    return { get: () => cm.getValue(), set: (v) => cm.setValue(v), refresh: () => cm.refresh() };
  }
  const ta = document.createElement('textarea');
  ta.className = 'fallback-editor';
  ta.value = code;
  ta.spellcheck = false;
  ta.addEventListener('input', () => onChange(ta.value));
  ta.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText('    ', s, ta.selectionEnd, 'end'); onChange(ta.value); }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); e.shiftKey ? onSubmit() : onRun(); }
  });
  host.appendChild(ta);
  return { get: () => ta.value, set: (v) => { ta.value = v; }, refresh: () => {} };
}

function runtimeLabel(s) {
  return { idle: 'Python sleeps until you run code', loading: 'Waking the Python runtime… (first run takes a few seconds)', ready: 'Python ready', error: 'Python failed to load. Refresh the page.' }[s] || s;
}

function renderResults(el, res, title) {
  if (res.compile_error) {
    el.innerHTML = `<div class="bad">✗ Your code raised an error before any test ran</div><pre>${esc(res.compile_error)}</pre>`;
    return false;
  }
  const pass = res.results.filter((r) => r.ok).length;
  const all = pass === res.results.length;
  el.innerHTML = `<div class="${all ? 'ok' : 'bad'}">${all ? '✓' : '✗'} ${title}: ${pass} / ${res.results.length} passed</div>
    ${res.results.map((r, i) => `<div class="test-row"><span class="${r.ok ? 'ok' : 'bad'}">${r.ok ? '✓' : '✗'} Test ${i + 1}</span> <span class="dim">${r.ms} ms</span>
      <div class="dim">input: ${esc(r.args)}</div>
      ${r.ok ? '' : `<div>expected: <span class="ok">${esc(r.expected)}</span></div><div>got: <span class="bad">${esc(r.got)}</span></div>`}
      ${r.error ? `<pre class="bad">${esc(r.error)}</pre>` : ''}</div>`).join('')}
    ${res.stdout ? `<div class="dim" style="margin-top:8px">printed output:</div><pre>${esc(res.stdout)}</pre>` : ''}`;
  return all;
}

function problemPane(p, { mock = false, onSolved } = {}) {
  const rec = S.get().problems[p.id] || {};
  const hintsUsed = mock ? 0 : rec.hints || 0;
  const examples = p.tests.slice(0, 2);
  const el = document.createElement('div');
  el.className = 'prob-layout';
  el.innerHTML = `
    <article class="parchment">
      <h1>${p.priority === 1 ? '<span class="star">★</span> ' : ''}${esc(p.title)}</h1>
      <div class="row" style="margin-bottom:10px"><span class="chip diff-${p.difficulty}">${p.difficulty}</span>
        ${mock ? '' : `<a class="chip" href="#/lesson/${p.pattern}">${esc(app.content.lessons[p.pattern]?.title || 'Pattern')}</a>`}
        <a class="chip" href="${LC(p.lc)}" target="_blank" rel="noopener">LeetCode ↗</a>
        ${rec.solved ? '<span class="chip">✓ solved</span>' : ''}</div>
      <div class="md">${md(p.statement)}</div>
      <div class="examples"><b>Examples</b>${examples.map((t) => `<pre>input:    ${esc(JSON.stringify(t.args))}\nexpected: ${esc(JSON.stringify(t.expected))}</pre>`).join('')}</div>
      <p class="small" style="color:var(--ink-2)">${p.tests.length} tests in total. <b>Run</b> checks the examples; <b>Submit</b> runs everything. Shortcut: Ctrl/⌘ + Enter.</p>
      ${mock ? '' : `<div class="drona"><div class="drona-head">${dronaLamp()}<div><b>Guru Drona's lamp</b><div class="small" style="color:#0d4f52">Hints, one at a time. Each costs 20% of this problem's XP (now worth <span id="worth">${S.problemXP(p.difficulty, rec)}</span>).</div></div></div>
        <div id="hints">${p.hints.slice(0, hintsUsed).map((h, i) => `<div class="hint"><b>Hint ${i + 1}.</b> ${esc(h)}</div>`).join('')}</div>
        <div class="row" style="margin-top:10px"><button class="btn sm" id="hint-btn" ${hintsUsed >= p.hints.length ? 'disabled' : ''}>Ask for a hint</button>
          <button class="btn sm ghost" id="reveal-btn">${rec.revealed ? 'Show the answer again' : 'Show the answer (no XP)'}</button></div>
        <div id="answer"></div></div>`}
    </article>
    <section class="editor-panel">
      <div class="editor-head"><span class="file">solution.py</span><span class="status-line" id="rt">${runtimeLabel(app.runner.state)}</span></div>
      <div id="editor"></div>
      <div class="run-bar"><button class="btn dark" id="run">Run examples</button><button class="btn green" id="submit">Submit</button>
        <button class="btn sm ghost" id="reset" title="Restore the starter code">Reset</button><span class="spacer"></span><span class="timer" id="stopwatch"></span></div>
      <div class="console" id="out"><span class="dim">Results show up here.</span></div>
    </section>`;

  const code0 = (!mock && rec.code) || p.starter;
  let ed;
  const out = $('#out', el);
  const setBusy = (b) => ['#run', '#submit'].forEach((s) => { $(s, el).disabled = b; });
  const run = async (all) => {
    setBusy(true);
    out.innerHTML = `<span class="dim">${app.runner.state === 'ready' ? 'Running…' : runtimeLabel('loading')}</span>`;
    try {
      const res = await app.runner.test(p, ed.get(), all ? p.tests : examples);
      const ok = renderResults(out, res, all ? 'All tests' : 'Examples');
      if (all) {
        if (ok) {
          const events = S.solve(p, { mock });
          celebrate(events);
          petals();
          out.insertAdjacentHTML('beforeend', `<div class="ok" style="margin-top:10px">Victory. Approach: ${esc(p.explain)}</div>`);
          onSolved && onSolved(p);
        } else S.failAttempt(p.id);
      }
    } catch (e) {
      out.innerHTML = `<div class="bad">✗ ${esc(e.message)}</div>`;
    } finally { setBusy(false); }
  };
  requestAnimationFrame(() => {
    ed = loadEditor($('#editor', el), code0, (v) => { if (!mock) S.saveCode(p.id, v); }, () => run(false), () => run(true));
    ed.refresh();
  });
  $('#run', el).addEventListener('click', () => run(false));
  $('#submit', el).addEventListener('click', () => run(true));
  $('#reset', el).addEventListener('click', () => { if (confirmInline($('#reset', el))) ed.set(p.starter); });

  if (!mock) {
    $('#hint-btn', el).addEventListener('click', () => {
      const n = S.useHint(p.id);
      $('#hints', el).insertAdjacentHTML('beforeend', `<div class="hint"><b>Hint ${n}.</b> ${esc(p.hints[n - 1])}</div>`);
      $('#worth', el).textContent = S.problemXP(p.difficulty, S.get().problems[p.id]);
      if (n >= p.hints.length) $('#hint-btn', el).disabled = true;
    });
    $('#reveal-btn', el).addEventListener('click', () => {
      S.reveal(p.id);
      $('#worth', el).textContent = 0;
      $('#answer', el).innerHTML = `<div class="hint"><b>Approach.</b> ${esc(p.explain)}</div><pre><code>${esc(p.solution)}</code></pre>
        <p class="small">Close this, wait a day, and solve it again from memory. That's where the learning sticks.</p>`;
    });
  }
  // stopwatch (practice) — counts up from when you opened the problem
  const started = Date.now();
  const target = { Easy: 15, Medium: 25, Hard: 35 }[p.difficulty];
  const sw = $('#stopwatch', el);
  const tick = () => { const s = Math.floor((Date.now() - started) / 1000); sw.textContent = mock ? '' : `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')} / ${target}m`; sw.classList.toggle('low', s > target * 60); };
  tick();
  const iv = setInterval(tick, 1000);
  app.runner.onState = (s) => { const r = $('#rt', el); if (r) r.textContent = runtimeLabel(s); };
  app.runner.start().catch(() => {});
  return { el, stop: () => clearInterval(iv) };
}

function confirmInline(btn) {
  if (btn.dataset.armed) { delete btn.dataset.armed; btn.textContent = 'Reset'; return true; }
  btn.dataset.armed = '1';
  btn.textContent = 'Click again to reset';
  setTimeout(() => { delete btn.dataset.armed; btn.textContent = 'Reset'; }, 3000);
  return false;
}

function viewProblem(id) {
  const p = app.byId[id];
  if (!p) return route404();
  S.touch('problem', id);
  main().innerHTML = `<div class="crumbs"><a href="#/">Map</a> › <a href="#/akhara">Akhara</a> › ${esc(p.title)}</div>`;
  const pane = problemPane(p);
  main().appendChild(pane.el);
  const i = app.problems.indexOf(p);
  const nx = app.problems[(i + 1) % app.problems.length];
  main().insertAdjacentHTML('beforeend', `<div class="pager"><a class="btn ghost" href="#/akhara">← All problems</a><a class="btn ghost" href="#/problem/${nx.id}">${esc(nx.title)} →</a></div>`);
  cleanup = pane.stop;
}

// ------------------------------------------------------------ CHAKRAVYUHA
const BEHAVIORAL = [
  'Tell me about your hardest technical problem.', 'Tell me about a hard bug or a silent failure.', 'Tell me about a design trade-off or a risk you accepted.',
  'Tell me about a decision you made with data.', 'Walk me through a system you designed end to end. How does it scale?', 'What is your biggest or most impactful project?',
  'Tell me about a tight deadline.', 'Tell me about a deadline you missed or a project that slipped.', 'Tell me about a time you saved cost or effort.',
  'Tell me about a fast prototype.', 'How have you influenced people without authority?', 'Tell me about a disagreement with another team.',
  'Tell me about a disagreement with your manager or a senior engineer.', 'Tell me about juggling many stakeholders.', 'Tell me about critical feedback you received and what you changed.',
  'Tell me about an incident you led under pressure.', 'Tell me about a mistake you made.', 'Tell me about a time you went beyond your job.',
  'Tell me about a vague or unclear problem.', 'Tell me about saying no, cutting scope or stopping work.', 'Tell me about security or compliance versus speed.',
  'How have you set technical direction beyond your team?', 'How have you made other engineers better?', 'Tell me about a problem nobody asked you to fix.',
  'How have you made a whole team or org faster?', "Tell me about fixing an internal customer's pain point.", 'How did you get people to adopt or trust something new?',
  'Walk me through your resume.', 'Tell me about an experiment or A/B test you ran.', 'Tell me about getting a prototype into production.',
];
const EXTRA_DESIGN = [
  { title: 'Design an enterprise data lakehouse (SaaS + databases + event streams)', lesson: 'de-lakehouse' },
  { title: 'Design a data quality monitoring system', lesson: 'de-quality' },
  { title: 'Design CDC from Postgres to the warehouse with exactly-once results', lesson: 'de-cdc' },
];
const pick = (arr, n) => [...arr].sort(() => Math.random() - 0.5).slice(0, n);
let mockSession = null;

function viewVyuha() {
  const mocks = S.get().mocks || [];
  main().innerHTML = `
    <div class="crumbs"><a href="#/">Map</a> › Chakravyuha</div>
    <div class="panel vyuha-hero">${vyuhaBig()}
      <div><h1 style="margin:0;color:var(--gold-2);font-size:42px">Chakravyuha</h1>
      <p>The spiral battle formation from the Mahabharata. Abhimanyu knew how to break in, but not how to get out. A mock interview tests the same thing: anyone can start an answer; the skill is finishing it well, on time, under pressure.</p>
      <p class="small muted">Timed. No hints. Finishing a round earns 100 XP, and you score yourself honestly at the end.</p></div></div>
    <div class="grid g3" style="margin-top:18px">
      <a class="panel mode-card" href="#/chakravyuha/coding" style="text-decoration:none;color:inherit">${campIcon('akhara', 48)}<h3>Coding round</h3><p class="small muted">45 minutes · 2 problems from the Akhara (one easier, one harder). Plain editor, no hints.</p></a>
      <a class="panel mode-card" href="#/chakravyuha/design" style="text-decoration:none;color:inherit">${campIcon('chariot', 48)}<h3>System design round</h3><p class="small muted">45 minutes · one prompt · phase timer · score yourself with a rubric, then compare with the breakdown.</p></a>
      <a class="panel mode-card" href="#/chakravyuha/behavioral" style="text-decoration:none;color:inherit">${campIcon('scroll', 48)}<h3>Behavioral round</h3><p class="small muted">3 questions · 3 minutes each · answer out loud with CARL. ${app.vault ? 'Shows which of your stories fits.' : 'Unlock Itihasa to see which of your stories fits.'}</p></a>
    </div>
    <div class="panel" style="margin-top:18px"><h3>Past rounds</h3>
      ${mocks.length ? `<div class="log">${mocks.map((m) => `<div><span>${fmtDate(m.t)} · ${esc(m.type)}${m.prompt ? ` · ${esc(m.prompt)}` : ''}</span><b>${esc(m.score ?? '')}</b></div>`).join('')}</div>` : '<p class="muted small">None yet. The first one is the hardest.</p>'}</div>`;
}

function countdown(el, minutes, onEnd) {
  const end = Date.now() + minutes * 60000;
  const tick = () => {
    const left = Math.max(0, end - Date.now());
    const s = Math.ceil(left / 1000);
    el.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    el.classList.toggle('low', s < 300);
    if (left <= 0) { clearInterval(iv); onEnd && onEnd(); }
  };
  tick();
  const iv = setInterval(tick, 500);
  return { stop: () => clearInterval(iv), elapsed: () => minutes * 60 - Math.max(0, Math.ceil((end - Date.now()) / 1000)) };
}

function viewMock(kind) {
  if (kind === 'coding') return mockCoding();
  if (kind === 'design') return mockDesign();
  return mockBehavioral();
}

function mockCoding() {
  const solved = solvedSet();
  const pool = (filter) => app.problems.filter(filter);
  const fresh = (arr) => (arr.filter((p) => !solved.has(p.id)).length ? arr.filter((p) => !solved.has(p.id)) : arr);
  const a = pick(fresh(pool((p) => p.difficulty !== 'Hard' && p.priority === 1)), 1)[0];
  const b = pick(fresh(pool((p) => p.difficulty !== 'Easy' && p.id !== a.id)), 1)[0];
  const probs = [a, b];
  const done = new Set();
  mockSession = { kind: 'coding', probs };
  main().innerHTML = `
    <div class="crumbs"><a href="#/">Map</a> › <a href="#/chakravyuha">Chakravyuha</a> › Coding round</div>
    <div class="panel row" style="justify-content:space-between"><div class="row">${campIcon('vyuha', 40)}<div><b style="font-family:var(--display);font-size:22px;color:var(--gold-2);font-weight:400">Coding round</b><div class="small muted">Say your approach out loud before you type. No hints in the formation.</div></div></div>
      <div class="row"><span class="timer" id="clock"></span><button class="btn red" id="finish">Finish round</button></div></div>
    <div class="tabs">${probs.map((p, i) => `<button class="tab ${i ? '' : 'on'}" data-i="${i}">${i + 1}. ${esc(p.title)} <span class="t-sub">${p.difficulty}</span></button>`).join('')}</div>
    <div id="mock-panes"></div>`;
  const panes = probs.map((p) => problemPane(p, { mock: true, onSolved: (q) => { done.add(q.id); } }));
  const holder = $('#mock-panes');
  panes.forEach((pn, i) => { pn.el.style.display = i ? 'none' : ''; holder.appendChild(pn.el); });
  $$('.tab[data-i]').forEach((t) => t.addEventListener('click', () => {
    $$('.tab[data-i]').forEach((x) => x.classList.toggle('on', x === t));
    panes.forEach((pn, i) => { pn.el.style.display = String(i) === t.dataset.i ? '' : 'none'; });
    window.dispatchEvent(new Event('resize'));
    $$('.CodeMirror').forEach((c) => c.CodeMirror && c.CodeMirror.refresh());
  }));
  const finish = () => {
    timer.stop();
    panes.forEach((p) => p.stop());
    const mins = Math.round(timer.elapsed() / 60);
    const score = `${done.size}/2 solved in ${mins} min`;
    celebrate(S.recordMock('Coding', { score }));
    main().innerHTML = `<div class="panel center" style="max-width:640px;margin:20px auto">${vyuhaBig().replace('<svg ', '<svg style="width:140px;height:140px" ')}
      <h2>You came out of the formation</h2><p style="font-size:20px">${score}</p>
      <p class="muted">Review the one you didn't finish in the Akhara tomorrow, with Drona's hints if needed.</p>
      <div class="row" style="justify-content:center">${probs.map((p) => `<a class="btn ghost" href="#/problem/${p.id}">${esc(p.title)}</a>`).join('')}<a class="btn" href="#/chakravyuha">Back</a></div></div>`;
  };
  const timer = countdown($('#clock'), 45, finish);
  $('#finish').addEventListener('click', finish);
  cleanup = () => { timer.stop(); panes.forEach((p) => p.stop()); };
}

function mockDesign() {
  const sdp = app.content.modules.find((m) => m.id === 'sd-problems').lessons.map((id) => ({ title: app.content.lessons[id].title, lesson: id }));
  const prompt = pick([...sdp, ...EXTRA_DESIGN], 1)[0];
  const phases = [['Requirements (functional + non-functional)', 5], ['Core entities and API', 5], ['High-level design', 12], ['Deep dives (scale, failure, hot spots)', 15], ['Wrap-up: bottlenecks, 10× scale, monitoring', 5]];
  const rubric = ['Clear requirements with numbers', 'Entities and API cover the requirements', 'High-level design actually works end to end', 'Deep dive went past the obvious', 'Trade-offs stated out loud'];
  const scores = {};
  main().innerHTML = `
    <div class="crumbs"><a href="#/">Map</a> › <a href="#/chakravyuha">Chakravyuha</a> › System design round</div>
    <div class="panel row" style="justify-content:space-between"><div><div class="small muted">Your prompt</div><h2 style="margin:0">${esc(prompt.title.replace(/^Design /, 'Design '))}</h2></div>
      <div class="row"><span class="timer" id="clock"></span><button class="btn red" id="finish">Finish</button></div></div>
    <div class="grid g2" style="margin-top:16px">
      <div class="panel"><h3>Phases</h3><div id="phases">${phases.map(([n, m], i) => `<div class="phase" data-i="${i}"><span>${n}</span><b>${m} min</b></div>`).join('')}</div>
        <p class="small muted">Talk out loud as if an interviewer were listening. Draw on paper or a whiteboard.</p></div>
      <div class="panel notes"><h3>Scratch notes</h3><textarea id="scratch" style="min-height:260px" placeholder="Requirements, numbers, API, boxes… (not saved after the round)"></textarea></div>
    </div>
    <div class="panel hidden" id="score" style="margin-top:16px"><h3>Score yourself honestly (1 = weak, 5 = strong)</h3>
      ${rubric.map((r, i) => `<div class="score-row"><span>${r}</span><span class="pips">${[1, 2, 3, 4, 5].map((v) => `<button data-r="${i}" data-v="${v}">${v}</button>`).join('')}</span></div>`).join('')}
      <div class="row" style="margin-top:12px"><button class="btn" id="save" disabled>Save round (+100 XP)</button><a class="btn ghost" href="#/lesson/${prompt.lesson}">Compare with the breakdown →</a></div></div>`;
  const starts = []; let acc = 0; phases.forEach(([, m]) => { starts.push(acc); acc += m; });
  const timer = countdown($('#clock'), 45, () => end());
  const phaseIv = setInterval(() => {
    const mins = timer.elapsed() / 60;
    $$('.phase').forEach((p, i) => { p.classList.toggle('now', mins >= starts[i] && mins < starts[i] + phases[i][1]); p.classList.toggle('past', mins >= starts[i] + phases[i][1]); });
  }, 1000);
  const end = () => { timer.stop(); clearInterval(phaseIv); $('#score').classList.remove('hidden'); $('#finish').disabled = true; $('#score').scrollIntoView({ behavior: 'smooth' }); };
  $('#finish').addEventListener('click', end);
  $$('.pips button').forEach((b) => b.addEventListener('click', () => {
    scores[b.dataset.r] = +b.dataset.v;
    $$(`.pips button[data-r="${b.dataset.r}"]`).forEach((x) => x.classList.toggle('on', +x.dataset.v <= +b.dataset.v));
    $('#save').disabled = Object.keys(scores).length < rubric.length;
  }));
  $('#save').addEventListener('click', () => {
    const total = Object.values(scores).reduce((a, b) => a + b, 0);
    celebrate(S.recordMock('System design', { score: `${total}/25`, prompt: prompt.title }));
    $('#save').disabled = true;
    $('#save').textContent = `Saved: ${total}/25`;
  });
  cleanup = () => { timer.stop(); clearInterval(phaseIv); };
}

function mockBehavioral() {
  const qs = pick(BEHAVIORAL, 3);
  const qmap = app.vault?.qmap || [];
  let idx = 0; const results = [];
  const rubric = ['Clear CARL structure', 'Said "I" for my actions', 'At least one real number', 'Ended with a learning'];
  const draw = () => {
    const q = qs[idx];
    const hit = qmap.find((x) => q.toLowerCase().includes(x.q.toLowerCase().replace(/^your /, '').slice(0, 24).toLowerCase()) || x.q.toLowerCase().includes(q.toLowerCase().replace(/^tell me about (a |an |your )?|\.$|\?$/g, '').slice(0, 20)));
    main().innerHTML = `
      <div class="crumbs"><a href="#/">Map</a> › <a href="#/chakravyuha">Chakravyuha</a> › Behavioral round</div>
      <div class="panel"><div class="row" style="justify-content:space-between"><span class="muted">Question ${idx + 1} of 3</span><span class="timer" id="clock">03:00</span></div>
        <h2 style="font-size:30px;margin:10px 0">“${esc(q)}”</h2>
        <div class="row"><button class="btn" id="go">Start the 3-minute answer</button><button class="btn ghost" id="stop" disabled>I'm done</button></div></div>
      <div class="panel hidden" id="sc" style="margin-top:16px"><h3>Score this answer</h3>
        ${rubric.map((r, i) => `<div class="score-row"><span>${r}</span><span class="pips">${[0, 1].map((v) => `<button data-r="${i}" data-v="${v}">${v ? 'Yes' : 'No'}</button>`).join('')}</span></div>`).join('')}
        ${hit ? `<p class="small" style="margin-top:12px">Your map says: <b>${esc(hit.main)}</b>${hit.backup ? ` (backup: ${esc(hit.backup)})` : ''}. ${hit.stress ? `Stress: ${esc(hit.stress)}.` : ''} ${hit.link ? `<a href="#/v/${hit.link}">Open the story</a>` : ''}</p>` : (app.vault ? '' : '<p class="small muted">Unlock Itihasa to see which of your stories fits each question.</p>')}
        <button class="btn" id="next" disabled style="margin-top:10px">${idx < 2 ? 'Next question' : 'Finish round'}</button></div>`;
    let t = null; const sc = {};
    $('#go').addEventListener('click', () => { $('#go').disabled = true; $('#stop').disabled = false; t = countdown($('#clock'), 3, stop); cleanup = () => t && t.stop(); });
    const stop = () => { t && t.stop(); $('#stop').disabled = true; $('#sc').classList.remove('hidden'); };
    $('#stop').addEventListener('click', stop);
    $$('.pips button').forEach((b) => b.addEventListener('click', () => {
      sc[b.dataset.r] = +b.dataset.v;
      $$(`.pips button[data-r="${b.dataset.r}"]`).forEach((x) => x.classList.toggle('on', x === b));
      $('#next').disabled = Object.keys(sc).length < rubric.length;
    }));
    $('#next').addEventListener('click', () => {
      results.push(Object.values(sc).reduce((a, b) => a + b, 0));
      if (++idx < 3) return draw();
      const total = results.reduce((a, b) => a + b, 0);
      celebrate(S.recordMock('Behavioral', { score: `${total}/12` }));
      main().innerHTML = `<div class="panel center" style="max-width:600px;margin:20px auto"><h2>Round complete: ${total}/12</h2>
        <p class="muted">Any "No" is your homework. Rewrite that story's weak part in your notes.</p><a class="btn" href="#/chakravyuha">Back to the Chakravyuha</a></div>`;
    });
  };
  draw();
}

// ------------------------------------------------------------ ITIHASA (vault)
function viewItihasa() {
  if (!app.vault) {
    main().innerHTML = `
      <div class="crumbs"><a href="#/">Map</a> › Itihasa</div>
      <div class="panel vault-gate">${campIcon('itihasa', 150)}
        <h1 style="color:var(--gold-2);margin:6px 0">Itihasa</h1>
        <p>“Thus it happened.” Your own stories, approved numbers, project deep dives and company tracks. They're stored encrypted, so the public repo only shows scrambled text.</p>
        <form id="unlock"><input type="password" id="pass" placeholder="Passphrase" autocomplete="current-password" required>
          <label class="small"><input type="checkbox" id="remember"> Remember on this device (only on your own devices)</label><br>
          <button class="btn" style="margin-top:12px" id="ub">Unlock</button></form>
        <p class="small muted" id="err" style="min-height:1.4em"></p>
        <p class="small muted">AES-256-GCM with a key derived from your passphrase (PBKDF2, 600,000 rounds). Decryption happens only in this browser.</p></div>`;
    $('#unlock').addEventListener('submit', async (e) => {
      e.preventDefault();
      $('#ub').disabled = true; $('#ub').textContent = 'Opening…'; $('#err').textContent = '';
      try {
        app.vault = await V.unlock($('#pass').value);
        V.remember($('#pass').value, $('#remember').checked);
        S.setContext({ vaultStories: vaultStories() });
        petals(24);
        route();
      } catch (err) {
        $('#err').textContent = err.message;
        $('#ub').disabled = false; $('#ub').textContent = 'Unlock';
      }
    });
    return;
  }
  const st = S.get();
  main().innerHTML = `
    <div class="crumbs"><a href="#/">Map</a> › Itihasa</div>
    <div class="panel"><div class="camp-head">${campIcon('itihasa', 96)}<div style="flex:1"><h1>Itihasa</h1><div class="plain">Your stories, numbers, deep dives and company tracks</div>
      <p class="muted small" style="margin:6px 0 0">Sealed ${fmtDate(app.vault.sealedAt)} from your Drive guide. Read the TLDR before every interview; practise the deep dive out loud.</p></div>
      <button class="btn ghost" id="lock">Lock again</button></div></div>
    ${app.vault.groups.map((g) => `<div class="group-title">${esc(g.name)}</div><ol class="lesson-list">${g.pages.map((id) => {
      const p = app.vault.pages[id]; const s = st.lessons[id] || {};
      return `<li><a class="lesson-row ${lessonState(id)}" href="#/v/${id}"><span class="t">${esc(p.title)}</span><span class="marks"><span class="chip">${s.tldr ? '✓' : '○'} TLDR</span><span class="chip">${s.deep ? '✓' : '○'} Deep</span></span></a></li>`;
    }).join('')}</ol>`).join('')}`;
  $('#lock').addEventListener('click', () => { V.forget(); app.vault = null; S.setContext({ vaultStories: [] }); route(); });
}

// ------------------------------------------------------------ PROFILE
function viewProfile() {
  const st = S.get();
  const r = S.rankFor(st.xp);
  const moduleAstras = app.content.modules.map((m) => m.astra);
  const all = [...moduleAstras, ...S.MILESTONE_ASTRAS];
  main().innerHTML = `
    <div class="crumbs"><a href="#/">Map</a> › Your profile</div>
    <div class="panel"><div class="rank-card">${rankEmblem(r.index)}<div style="flex:1"><div class="rank-name">${r.rank.name} · ${st.xp} XP</div>
      <div class="bar"><i style="width:${(r.pct * 100).toFixed(0)}%"></i></div><div class="rank-sub">${r.next ? `${r.next.min - st.xp} XP to ${r.next.name}` : 'Maharathi. The highest rank.'}</div></div></div>
      <div class="ranks" style="margin-top:14px">${S.RANKS.map((x, i) => `<div class="rank-step ${i === r.index ? 'on' : ''}">${rankEmblem(i)}<div><b>${x.name}</b></div><div class="small muted">${x.deva} · ${x.min} XP</div></div>`).join('')}</div></div>
    <div class="panel" style="margin-top:18px"><h2>Astras</h2><div class="astra-grid">${all.map((a) => `<div class="astra ${st.astras[a.id] ? '' : 'locked'}" title="${esc(a.desc)}">${astraIcon(a.id)}<b>${esc(a.name)}</b><span>${st.astras[a.id] ? `Earned ${fmtDate(st.astras[a.id])}` : esc(a.desc)}</span></div>`).join('')}</div></div>
    <div class="grid g2" style="margin-top:18px">
      <div class="panel"><h3>XP log</h3><div class="log">${st.log.length ? st.log.map((l) => `<div><span>${fmtDate(l.t)} · ${esc(l.why)}</span><b>+${l.amt}</b></div>`).join('') : '<p class="muted small">Nothing yet.</p>'}</div></div>
      <div class="panel"><h3>Your progress file</h3>
        <p class="small muted">Progress is stored in this browser only. Export it to back it up or move it to another device.</p>
        <div class="row"><button class="btn" id="exp">Export</button><label class="btn ghost" style="cursor:pointer">Import<input type="file" id="imp" accept="application/json" hidden></label><button class="btn red sm" id="reset">Reset everything</button></div>
        <p class="small" id="pmsg"></p></div></div>`;
  $('#exp').addEventListener('click', () => {
    const blob = new Blob([S.exportJSON()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `gurukul-progress-${S.today()}.json`;
    a.click();
  });
  $('#imp').addEventListener('change', async (e) => {
    try { S.importJSON(await e.target.files[0].text()); $('#pmsg').textContent = 'Imported.'; route(); } catch (err) { $('#pmsg').textContent = err.message; }
  });
  $('#reset').addEventListener('click', (e) => { if (confirmInline2(e.target)) { S.resetAll(); route(); } });
}
function confirmInline2(btn) {
  if (btn.dataset.armed) return true;
  btn.dataset.armed = '1'; btn.textContent = 'Click again to erase all progress';
  setTimeout(() => { delete btn.dataset.armed; btn.textContent = 'Reset everything'; }, 3500);
  return false;
}

// ------------------------------------------------------------ SEARCH
function viewSearch(params) {
  const q = (params?.get('q') || '').trim().toLowerCase();
  const hits = [];
  if (q) {
    for (const l of Object.values(app.content.lessons)) {
      const t = l.title.toLowerCase(), b = (l.tldr + ' ' + l.deep).toLowerCase();
      if (t.includes(q) || b.includes(q)) hits.push({ score: t.includes(q) ? 2 : 1, href: `#/lesson/${l.id}`, title: l.title, kind: app.content.modules.find((m) => m.id === l.module).plain });
    }
    for (const p of app.problems) if (p.title.toLowerCase().includes(q)) hits.push({ score: 3, href: `#/problem/${p.id}`, title: p.title, kind: `Akhara · ${p.difficulty}` });
    if (app.vault) for (const p of Object.values(app.vault.pages)) {
      if ((p.title + p.tldr + p.deep).toLowerCase().includes(q)) hits.push({ score: 1.5, href: `#/v/${p.id}`, title: p.title, kind: `Itihasa · ${p.group}` });
    }
    hits.sort((a, b) => b.score - a.score);
  }
  main().innerHTML = `<div class="crumbs"><a href="#/">Map</a> › Search</div>
    <div class="panel"><h2>Search${q ? `: “${esc(q)}”` : ''}</h2><p class="muted small">${hits.length} result${hits.length === 1 ? '' : 's'}</p></div>
    <ol class="lesson-list">${hits.slice(0, 80).map((h) => `<li><a class="lesson-row" href="${h.href}"><span class="t">${esc(h.title)}</span><span class="chip">${esc(h.kind)}</span></a></li>`).join('')}</ol>`;
}

// ------------------------------------------------------------ boot
async function boot() {
  $('#brand-mark').innerHTML = logoMark();
  const nav = (k) => campIcon(k, 24);
  $('.bottomnav').innerHTML = `<a href="#/">${nav('home')}Map</a><a href="#/akhara">${nav('akhara')}Akhara</a><a href="#/chakravyuha">${nav('vyuha')}Vyuha</a><a href="#/itihasa">${nav('itihasa')}Itihasa</a><a href="#/profile">${nav('user')}Me</a>`;
  $('#search').addEventListener('keydown', (e) => { if (e.key === 'Enter') location.hash = `#/search?q=${encodeURIComponent(e.target.value)}`; });
  try {
    const [content, problems, catalog] = await Promise.all(['content', 'problems', 'catalog'].map((n) => fetch(`data/${n}.json`).then((r) => r.json())));
    app.content = content; app.problems = problems; app.catalog = catalog;
    app.byId = Object.fromEntries(problems.map((p) => [p.id, p]));
  } catch (e) {
    main().innerHTML = `<div class="panel"><h2>Couldn't load the lessons</h2><p>${esc(e.message)}</p></div>`;
    return;
  }
  S.setContext({ modules: app.content.modules });
  app.vault = await V.autoUnlock();
  S.setContext({ vaultStories: vaultStories() });
  S.onChange(renderChrome);
  window.addEventListener('hashchange', route);
  route();
  window.__gurukul = app; // handy for tests and debugging
}
boot();
