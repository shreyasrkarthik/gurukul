// All artwork is hand-built SVG (no image files): hero scene, the Kurukshetra
// map, camp icons, rank medallions, astra badges, seals and petals.

const GOLD = '#d6a43a', GOLD2 = '#f1d48a', SAFF = '#f39c12', VERM = '#d9381e', INK = '#2a1c0e', TEAL = '#127a7e', NIGHT = '#151a47';

export function chakra(cx, cy, r, spokes = 8, color = GOLD, sw = 3, cls = '') {
  let s = `<g class="${cls}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${sw}"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${r * 0.22}" fill="${color}"/>`;
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2;
    s += `<line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(a) * r).toFixed(1)}" y2="${(cy + Math.sin(a) * r).toFixed(1)}" stroke="${color}" stroke-width="${sw * 0.6}"/>`;
  }
  return s + '</g>';
}

export function logoMark() {
  return `<svg class="mark" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="30" fill="${NIGHT}" stroke="${GOLD}" stroke-width="2"/>
    ${chakra(32, 36, 17, 12, GOLD2, 2.2)}
    <path d="M32 6 C26 14 27 19 32 22 C37 19 38 14 32 6Z" fill="${SAFF}"/>
    <path d="M32 11 C29 15 30 18 32 20 C34 18 35 15 32 11Z" fill="#ffe08a"/>
  </svg>`;
}

// ---------------------------------------------------------------- hero
export function heroScene() {
  const rays = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    return `<line x1="${680 + Math.cos(a) * 80}" y1="${318 + Math.sin(a) * 80}" x2="${680 + Math.cos(a) * 150}" y2="${318 + Math.sin(a) * 150}" stroke="#ffd27a" stroke-width="3" opacity=".35"/>`;
  }).join('');
  const tents = [[140, 330], [210, 336], [300, 328], [820, 334], [500, 332]].map(([x, y], i) =>
    `<g opacity=".85"><path d="M${x - 22} ${y + 18} L${x} ${y - 10} L${x + 22} ${y + 18}Z" fill="#3a1f3f"/><line x1="${x}" y1="${y - 10}" x2="${x}" y2="${y - 34}" stroke="#3a1f3f" stroke-width="2"/><path class="flag-wave" style="animation-delay:${i * 0.3}s" d="M${x} ${y - 34} l14 4 l-14 4Z" fill="${VERM}"/></g>`).join('');
  const birds = [[420, 90], [455, 110], [480, 80], [700, 60], [728, 74]].map(([x, y]) =>
    `<path d="M${x} ${y} q6 -6 12 0 q6 -6 12 0" fill="none" stroke="#2b1640" stroke-width="2"/>`).join('');
  return `<svg class="scene" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Dawn over Kurukshetra">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0d1030"/><stop offset=".45" stop-color="#3b2a7a"/>
      <stop offset=".72" stop-color="#c2502b"/><stop offset=".86" stop-color="#f39c12"/><stop offset="1" stop-color="#ffd27a"/>
    </linearGradient>
    <radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff4c4"/><stop offset=".6" stop-color="#ffcf5a"/><stop offset="1" stop-color="#f39c12"/></radialGradient>
    <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2238"/><stop offset="1" stop-color="#1a0f24"/></linearGradient>
  </defs>
  <rect width="1200" height="420" fill="url(#sky)"/>
  <g class="sun-pulse">${rays}<circle cx="680" cy="318" r="70" fill="url(#sun)"/></g>
  ${birds}
  <path d="M0 320 Q120 270 260 300 T520 290 T800 300 T1200 285 V420 H0Z" fill="#5b2a4f" opacity=".75"/>
  <path d="M0 345 Q160 315 330 335 T700 330 T1200 325 V420 H0Z" fill="#3e1d3d"/>
  ${tents}
  <path d="M0 360 Q300 345 600 358 T1200 352 V420 H0Z" fill="url(#ground)"/>
  <!-- chariot -->
  <g transform="translate(900 250)">
    <path d="M40 60 L230 60 L250 30 L210 30 L200 0 L70 0 L60 30 L20 30Z" fill="#2a1430" stroke="${GOLD}" stroke-width="2"/>
    <path d="M70 0 Q135 -40 200 0" fill="none" stroke="${GOLD}" stroke-width="2"/>
    <line x1="135" y1="-18" x2="135" y2="-120" stroke="${GOLD}" stroke-width="3"/>
    <path class="flag-wave" d="M135 -120 L200 -108 L135 -92Z" fill="${SAFF}" stroke="${GOLD}" stroke-width="1.5"/>
    <line x1="20" y1="45" x2="-60" y2="60" stroke="${GOLD}" stroke-width="3"/>
    <g class="wheel-spin">${chakra(110, 86, 50, 16, GOLD2, 4)}</g>
    <circle cx="110" cy="86" r="56" fill="none" stroke="${GOLD}" stroke-width="3"/>
  </g>
  <!-- conch + diya at the left foot -->
  <g transform="translate(70 372)">
    <path d="M0 22 Q20 -6 52 6 Q60 22 40 28 Q20 34 0 22Z" fill="#f6ecd2" stroke="${GOLD}" stroke-width="1.5"/>
    <path d="M8 20 Q24 6 46 12" fill="none" stroke="${GOLD}" stroke-width="1.2"/>
  </g>
  <g transform="translate(150 380)"><path d="M0 10 Q20 26 40 10Z" fill="#b5651d" stroke="${GOLD}"/><path class="diya-flame" d="M20 9 C15 0 18 -6 20 -12 C22 -6 25 0 20 9Z" fill="${SAFF}"/></g>
</svg>`;
}

// ---------------------------------------------------------------- camp icons
export function campIcon(kind, size = 64, color = GOLD2) {
  const c = color;
  const g = {
    gate: `<path d="M14 54 V26 Q32 6 50 26 V54" fill="none" stroke="${c}" stroke-width="4"/><path d="M22 54 V32 Q32 20 42 32 V54" fill="none" stroke="${c}" stroke-width="3"/><path d="M8 54 H56" stroke="${c}" stroke-width="4"/><circle cx="32" cy="16" r="3" fill="${SAFF}"/>`,
    bow: `<path d="M20 8 Q56 32 20 56" fill="none" stroke="${c}" stroke-width="4"/><line x1="20" y1="8" x2="20" y2="56" stroke="${c}" stroke-width="1.5"/><line x1="8" y1="32" x2="52" y2="32" stroke="${SAFF}" stroke-width="3"/><path d="M52 32 l-8 -5 v10Z" fill="${SAFF}"/><path d="M8 32 l5 -5 M8 32 l5 5" stroke="${c}" stroke-width="2"/>`,
    chakra: chakra(32, 32, 22, 12, c, 3.5),
    vajra: `<path d="M32 6 L38 22 L32 26 L26 22Z M32 58 L38 42 L32 38 L26 42Z" fill="${c}"/><rect x="28" y="26" width="8" height="12" rx="2" fill="${SAFF}"/><path d="M18 14 Q24 24 30 24 M46 14 Q40 24 34 24 M18 50 Q24 40 30 40 M46 50 Q40 40 34 40" fill="none" stroke="${c}" stroke-width="2.5"/>`,
    flag: `<line x1="18" y1="8" x2="18" y2="58" stroke="${c}" stroke-width="4"/><path d="M18 10 L54 18 L18 30Z" fill="${SAFF}" stroke="${c}" stroke-width="2"/><circle cx="18" cy="8" r="3" fill="${c}"/>`,
    chariot: `${chakra(40, 40, 16, 8, c, 3)}<path d="M8 32 H46 L52 20 H14Z" fill="none" stroke="${c}" stroke-width="3"/><line x1="30" y1="20" x2="30" y2="4" stroke="${c}" stroke-width="2.5"/><path d="M30 4 L44 8 L30 12Z" fill="${SAFF}"/>`,
    river: `<path d="M4 18 Q16 10 28 18 T52 18 T64 14" fill="none" stroke="#7fd3d6" stroke-width="4"/><path d="M0 32 Q14 24 28 32 T56 32 T64 30" fill="none" stroke="${c}" stroke-width="4"/><path d="M4 46 Q16 38 28 46 T52 46 T64 42" fill="none" stroke="#7fd3d6" stroke-width="4"/>`,
    akhara: `<ellipse cx="32" cy="44" rx="26" ry="10" fill="none" stroke="${c}" stroke-width="3"/><path d="M20 40 L36 12 M44 40 L28 12" stroke="${c}" stroke-width="4" stroke-linecap="round"/><circle cx="36" cy="12" r="6" fill="${SAFF}"/><circle cx="28" cy="12" r="6" fill="${SAFF}"/>`,
    itihasa: `<path d="M32 4 Q42 16 44 30 H20 Q22 16 32 4Z" fill="none" stroke="${c}" stroke-width="3"/><rect x="14" y="30" width="36" height="24" fill="none" stroke="${c}" stroke-width="3"/><path d="M28 54 V42 Q32 36 36 42 V54" fill="${SAFF}"/><circle cx="32" cy="4" r="2.5" fill="${SAFF}"/><path d="M8 58 H56" stroke="${c}" stroke-width="3"/>`,
    vyuha: spiral(32, 32, 26, c),
    lock: `<rect x="16" y="28" width="32" height="26" rx="4" fill="none" stroke="${c}" stroke-width="3"/><path d="M22 28 V20 Q32 6 42 20 V28" fill="none" stroke="${c}" stroke-width="3"/><circle cx="32" cy="40" r="4" fill="${SAFF}"/>`,
    scroll: `<rect x="14" y="10" width="36" height="44" rx="4" fill="none" stroke="${c}" stroke-width="3"/><path d="M20 22 H44 M20 30 H44 M20 38 H36" stroke="${c}" stroke-width="2.5"/><circle cx="14" cy="10" r="4" fill="${SAFF}"/><circle cx="50" cy="54" r="4" fill="${SAFF}"/>`,
    home: `<path d="M8 30 L32 10 L56 30 V54 H8Z" fill="none" stroke="${c}" stroke-width="3.5"/><rect x="26" y="38" width="12" height="16" fill="${SAFF}"/>`,
    user: `<circle cx="32" cy="22" r="10" fill="none" stroke="${c}" stroke-width="3.5"/><path d="M12 56 Q32 30 52 56" fill="none" stroke="${c}" stroke-width="3.5"/>`,
  }[kind] || '';
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">${g}</svg>`;
}

function spiral(cx, cy, r, c) {
  let d = '';
  const turns = 3.2, steps = 120;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, a = t * turns * Math.PI * 2, rr = r * (1 - t * 0.92);
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)} `;
  }
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="3.5" fill="${SAFF}"/>`;
}

export function vyuhaBig() {
  let rings = '';
  for (let i = 0; i < 7; i++) {
    const r = 82 - i * 11, gap = 0.12 + i * 0.03, start = i * 0.9;
    const a1 = start + gap, a2 = start + Math.PI * 2 - gap;
    const x1 = 90 + Math.cos(a1) * r, y1 = 90 + Math.sin(a1) * r, x2 = 90 + Math.cos(a2) * r, y2 = 90 + Math.sin(a2) * r;
    rings += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 1 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${i % 2 ? GOLD : SAFF}" stroke-width="4" stroke-linecap="round"/>`;
  }
  return `<svg viewBox="0 0 180 180" aria-hidden="true"><circle cx="90" cy="90" r="88" fill="${NIGHT}"/>${rings}<circle cx="90" cy="90" r="8" fill="${VERM}"/></svg>`;
}

// ---------------------------------------------------------------- map
// camps: [{id, kind, name, plain, x, y, pct, locked, href}]
export function mapSVG(camps, route) {
  const byId = Object.fromEntries(camps.map((c) => [c.id, c]));
  const pts = route.map((id) => byId[id]).filter(Boolean);
  let path = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - 40;
    path += ` Q${mx} ${my} ${b.x} ${b.y}`;
  }
  const trees = [[70, 140], [100, 120], [130, 150], [820, 600], [850, 585], [330, 600], [360, 590], [600, 610], [260, 190], [690, 90], [720, 70], [400, 450]].map(([x, y]) =>
    `<g><circle cx="${x}" cy="${y}" r="12" fill="#5d7f3a" opacity=".55"/><circle cx="${x + 9}" cy="${y + 4}" r="9" fill="#4e6d30" opacity=".55"/><rect x="${x - 1.5}" y="${y + 8}" width="3" height="8" fill="#6b4a22" opacity=".6"/></g>`).join('');
  const hills = `<path d="M0 90 L60 40 L110 80 L170 30 L240 85 L300 50 L360 95 L0 95Z" fill="#c9ad74" opacity=".55"/><path d="M700 70 L760 25 L820 60 L880 20 L950 75 L1000 45 L1000 95 L700 95Z" fill="#c9ad74" opacity=".55"/>`;
  const river = `<path d="M-10 300 Q150 260 230 330 T470 410 T700 380 T1010 470" fill="none" stroke="#6fb8b9" stroke-width="18" opacity=".55" stroke-linecap="round"/><path d="M-10 300 Q150 260 230 330 T470 410 T700 380 T1010 470" fill="none" stroke="#e9f6f2" stroke-width="2" opacity=".6" stroke-dasharray="4 10"/>`;
  const compass = `<g transform="translate(945 600)" opacity=".8"><circle r="34" fill="none" stroke="#8b6a2e" stroke-width="1.5"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((d, i) => `<path d="M0 ${i % 2 ? -20 : -30} L5 0 L0 ${i % 2 ? 20 : 30} L-5 0Z" fill="${i % 2 ? '#b9913f' : '#7a3206'}" transform="rotate(${d})"/>`).join('')}<text y="-38" text-anchor="middle" font-family="Rozha One" font-size="14" fill="#7a3206">उ</text></g>`;
  const campsSvg = camps.map((c) => {
    const R = 46, circ = 2 * Math.PI * (R + 7);
    const pct = Math.max(0, Math.min(1, c.pct || 0));
    return `<a href="${c.href}" class="camp" data-camp="${c.id}" tabindex="0" aria-label="${c.name}: ${c.plain}">
      <g transform="translate(${c.x} ${c.y})">
        <circle class="halo" r="${R + 16}" fill="${SAFF}" opacity=".2"/>
        <circle r="${R + 7}" fill="none" stroke="#b9913f" stroke-width="6" opacity=".35"/>
        <circle r="${R + 7}" fill="none" stroke="${pct >= 1 ? '#3f7d3a' : SAFF}" stroke-width="6" stroke-linecap="round"
          stroke-dasharray="${(circ * pct).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90)"/>
        <circle r="${R}" fill="${c.locked ? '#3b2e52' : NIGHT}" stroke="${GOLD}" stroke-width="2.5"/>
        <g transform="translate(-30 -32)">${campIcon(c.locked ? 'lock' : c.kind, 60).replace('<svg ', '<svg x="0" y="0" ')}</g>
        <g transform="translate(0 ${R + 26})">
          <rect x="-82" y="-15" width="164" height="42" rx="8" fill="#f6ecd2" stroke="#b9913f" stroke-width="1.5"/>
          <text y="3" text-anchor="middle" font-family="Rozha One" font-size="17" fill="#5a2408">${c.name}</text>
          <text y="20" text-anchor="middle" font-family="Mukta" font-size="12.5" font-weight="600" fill="#5b4428">${c.plain}</text>
        </g>
        ${pct >= 1 ? `<g transform="translate(${R - 4} ${-R + 4})"><circle r="13" fill="#3f7d3a" stroke="#f6ecd2" stroke-width="2"/><path d="M-6 0 l4 4 l8 -8" stroke="#fff" stroke-width="3" fill="none"/></g>` : ''}
      </g></a>`;
  }).join('');
  return `<svg viewBox="0 0 1000 660" role="img" aria-label="Map of Kurukshetra with your camps">
    <defs>
      <radialGradient id="mapbg" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#f8eed6"/><stop offset=".8" stop-color="#e6d2a2"/><stop offset="1" stop-color="#c9ad74"/></radialGradient>
      <pattern id="border" width="28" height="14" patternUnits="userSpaceOnUse"><path d="M0 7 Q7 0 14 7 T28 7" fill="none" stroke="#7a3206" stroke-width="2"/><circle cx="14" cy="7" r="2" fill="#d6a43a"/></pattern>
    </defs>
    <rect width="1000" height="660" rx="18" fill="url(#mapbg)"/>
    <rect x="10" y="10" width="980" height="640" rx="12" fill="none" stroke="url(#border)" stroke-width="14"/>
    ${hills}${river}${trees}${compass}
    <g transform="translate(40 40)"><rect width="240" height="58" rx="8" fill="#f6ecd2" stroke="#b9913f" stroke-width="2"/>
      <text x="120" y="27" text-anchor="middle" font-family="Rozha One" font-size="24" fill="#7a3206">कुरुक्षेत्र</text>
      <text x="120" y="47" text-anchor="middle" font-family="Mukta" font-weight="600" font-size="14" fill="#5b4428">The field of practice</text></g>
    <path d="${path}" fill="none" stroke="#7a3206" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round" opacity=".8"/>
    ${campsSvg}
  </svg>`;
}

// ---------------------------------------------------------------- ranks
export const RANK_COLORS = ['#9aa0d8', '#7fd3d6', '#f1d48a', '#f39c12', '#ff6b4a'];
export function rankEmblem(i) {
  const col = RANK_COLORS[i] || GOLD;
  const spokes = [4, 6, 8, 12, 16][i] || 8;
  const petals = Array.from({ length: 8 + i * 2 }, (_, k) => {
    const n = 8 + i * 2, a = (k / n) * 360;
    return `<path d="M50 6 Q56 16 50 22 Q44 16 50 6Z" fill="${col}" opacity=".85" transform="rotate(${a} 50 50)"/>`;
  }).join('');
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="${NIGHT}" stroke="${GOLD}" stroke-width="2"/>${petals}
    <circle cx="50" cy="50" r="27" fill="#0d1030" stroke="${col}" stroke-width="2"/>${chakra(50, 50, 20, spokes, col, 2.5)}
    ${i >= 3 ? `<circle cx="50" cy="50" r="5" fill="${VERM}"/>` : ''}</svg>`;
}

// ---------------------------------------------------------------- astras
export function astraIcon(id) {
  const c = GOLD2;
  const inner = {
    shankha: `<path d="M18 40 Q30 12 52 22 Q58 38 44 44 Q30 50 18 40Z" fill="#f6ecd2" stroke="${GOLD}" stroke-width="2"/><path d="M24 38 Q36 24 50 28" fill="none" stroke="${GOLD}" stroke-width="1.5"/>`,
    gandiva: campIconInner('bow'),
    sudarshana: `${chakra(32, 32, 22, 16, c, 3)}<circle cx="32" cy="32" r="26" fill="none" stroke="${SAFF}" stroke-width="2" stroke-dasharray="3 3"/>`,
    vajra: campIconInner('vajra'),
    pashupata: `<path d="M32 6 V58" stroke="${c}" stroke-width="4"/><path d="M18 10 Q18 26 32 28 Q46 26 46 10" fill="none" stroke="${c}" stroke-width="4"/><path d="M32 6 l-4 8 h8Z M18 10 l-3 7 h6Z M46 10 l-3 7 h6Z" fill="${SAFF}"/>`,
    narayana: `<circle cx="32" cy="32" r="12" fill="${SAFF}"/>${Array.from({ length: 12 }, (_, k) => `<path d="M32 4 l3 10 h-6Z" fill="${c}" transform="rotate(${k * 30} 32 32)"/>`).join('')}`,
    varuna: `<path d="M8 24 Q20 14 32 24 T56 24" fill="none" stroke="#7fd3d6" stroke-width="4"/><path d="M8 36 Q20 26 32 36 T56 36" fill="none" stroke="${c}" stroke-width="4"/><path d="M8 48 Q20 38 32 48 T56 48" fill="none" stroke="#7fd3d6" stroke-width="4"/>`,
    agneya: `<path d="M32 6 C20 22 18 34 24 44 C26 36 30 34 32 30 C34 36 38 38 40 44 C46 34 44 22 32 6Z" fill="${SAFF}"/><path d="M32 26 C27 34 28 42 32 48 C36 42 37 34 32 26Z" fill="#ffe08a"/>`,
    vayavya: `<path d="M8 22 H40 Q50 22 50 14 Q50 8 44 8" fill="none" stroke="${c}" stroke-width="3.5"/><path d="M8 34 H50 Q58 34 58 42 Q58 50 50 50" fill="none" stroke="#7fd3d6" stroke-width="3.5"/><path d="M8 46 H32" stroke="${c}" stroke-width="3.5"/>`,
    brahma: `<path d="M32 4 L38 26 L60 32 L38 38 L32 60 L26 38 L4 32 L26 26Z" fill="${SAFF}" stroke="${c}" stroke-width="2"/><circle cx="32" cy="32" r="6" fill="#fff4c4"/>`,
    tunira: `<path d="M24 8 H40 L36 58 H28Z" fill="none" stroke="${c}" stroke-width="3.5"/><path d="M28 8 V0 M32 8 V-2 M36 8 V0" stroke="${SAFF}" stroke-width="2.5"/><path d="M26 0 l2 -6 l2 6 M30 -2 l2 -6 l2 6 M34 0 l2 -6 l2 6" fill="${SAFF}"/>`,
    bhedi: spiral(32, 32, 24, c) + `<path d="M6 58 L30 34" stroke="${VERM}" stroke-width="4"/><path d="M30 34 l-9 2 l7 7Z" fill="${VERM}"/>`,
    kavacha: `<path d="M32 6 L54 14 V30 Q54 48 32 58 Q10 48 10 30 V14Z" fill="none" stroke="${c}" stroke-width="3.5"/><path d="M32 16 L44 20 V30 Q44 40 32 46 Q20 40 20 30 V20Z" fill="${SAFF}"/>`,
  }[id] || chakra(32, 32, 20, 8, c, 3);
  return `<svg viewBox="0 -8 64 72" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="${NIGHT}" stroke="${GOLD}" stroke-width="1.5"/>${inner}</svg>`;
}
function campIconInner(kind) { return campIcon(kind, 64).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''); }

// ---------------------------------------------------------------- small bits
export function lotusSeal(solved) {
  const col = solved ? '#7fd08a' : 'rgba(241,212,138,.35)';
  const petals = Array.from({ length: 8 }, (_, k) => `<path d="M16 3 Q20 9 16 13 Q12 9 16 3Z" fill="${col}" transform="rotate(${k * 45} 16 16)"/>`).join('');
  return `<svg class="seal" viewBox="0 0 32 32" aria-hidden="true">${petals}<circle cx="16" cy="16" r="5" fill="${solved ? '#3f7d3a' : 'none'}" stroke="${col}" stroke-width="1.5"/></svg>`;
}

export function diya(lit = true) {
  return `<svg viewBox="0 0 40 40" width="22" height="22" aria-hidden="true"><path d="M4 24 Q20 40 36 24Z" fill="#b5651d" stroke="${GOLD}"/>${lit ? `<path class="diya-flame" d="M20 23 C14 14 18 8 20 2 C22 8 26 14 20 23Z" fill="${SAFF}"/><path d="M20 21 C17 16 19 12 20 9 C21 12 23 16 20 21Z" fill="#ffe08a"/>` : ''}</svg>`;
}

export function dronaLamp() {
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#0d4f52"/><path d="M10 40 Q32 62 54 40Z" fill="#b5651d" stroke="${GOLD}" stroke-width="2"/>
  <path class="diya-flame" d="M32 39 C22 26 28 16 32 6 C36 16 42 26 32 39Z" fill="${SAFF}"/><path d="M32 36 C27 28 30 22 32 16 C34 22 37 28 32 36Z" fill="#ffe08a"/></svg>`;
}

export function petalSVG(color) {
  return `<svg width="18" height="22" viewBox="0 0 18 22"><path d="M9 0 Q18 9 9 22 Q0 9 9 0Z" fill="${color}"/><path d="M9 3 Q12 10 9 19" stroke="rgba(0,0,0,.15)" fill="none"/></svg>`;
}
