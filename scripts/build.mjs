// Builds site/data/content.json (lessons + modules) and site/data/catalog.json
// from content/. Fails loudly on broken cross-links so CI catches them.
// Run `python3 scripts/export_problems.py` first (it writes problems.json).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseLessons, slugify } from './lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

export const MODULES = [
  { id: 'start', file: 'start.md', name: 'Gurukul Dvara', plain: 'Start here', icon: 'gate',
    blurb: 'How interviews work and how to use this place.',
    astra: { id: 'shankha', name: 'Shankha', desc: 'The conch is blown. You have begun.' } },
  { id: 'patterns', file: 'patterns.md', name: 'Astra Shala', plain: 'Coding patterns', icon: 'bow',
    blurb: 'The 16 patterns behind almost every coding question.',
    astra: { id: 'gandiva', name: 'Gandiva', desc: "Arjuna's bow. Every coding pattern studied." } },
  { id: 'sd-core', file: 'sd-core.md', name: 'Vyuha Mula', plain: 'System design fundamentals', icon: 'chakra',
    blurb: 'Numbers, networking, databases, caching, sharding, consistency, queues.',
    astra: { id: 'sudarshana', name: 'Sudarshana', desc: 'The spinning discus. Fundamentals mastered.' } },
  { id: 'sd-tech', file: 'sd-tech.md', name: 'Shastragara', plain: 'Key technologies', icon: 'vajra',
    blurb: 'Redis, Kafka, Postgres, Cassandra, DynamoDB, Elasticsearch and friends.',
    astra: { id: 'vajra', name: 'Vajra', desc: "Indra's thunderbolt. You know your tools." } },
  { id: 'sd-patterns', file: 'sd-patterns.md', name: 'Rananiti', plain: 'Design patterns', icon: 'flag',
    blurb: 'Real-time, contention, multi-step, scaling reads and writes, blobs, long tasks.',
    astra: { id: 'pashupata', name: 'Pashupatastra', desc: 'Shiva\'s weapon. Patterns over memorized answers.' } },
  { id: 'sd-problems', file: 'sd-problems.md', name: 'Yuddha Bhumi', plain: 'Design problems', icon: 'chariot',
    blurb: 'Worked breakdowns of the classic "Design X" questions.',
    astra: { id: 'narayana', name: 'Narayanastra', desc: 'It grows stronger the more you resist. So do you.' } },
  { id: 'data', file: 'data.md', name: 'Ganga Pravaha', plain: 'Data engineering', icon: 'river',
    blurb: 'Batch vs stream, lakehouse, CDC, data quality, modeling. Key for data-platform teams.',
    astra: { id: 'varuna', name: 'Varunastra', desc: 'Lord of the waters. Data flows where you send it.' } },
];

export function build() {
  const problems = existsSync(join(root, 'site/data/problems.json'))
    ? JSON.parse(read('site/data/problems.json')) : [];
  const problemIds = new Set(problems.map((p) => p.id));
  const lessons = {};
  const modules = [];
  const errors = [];

  for (const m of MODULES) {
    const ls = parseLessons(read(`content/lessons/${m.file}`), m.file);
    for (const l of ls) {
      if (lessons[l.id]) errors.push(`duplicate lesson id ${l.id}`);
      for (const pid of l.problems) if (!problemIds.has(pid)) errors.push(`${l.id}: unknown problem "${pid}"`);
      if (l.hello && !l.hello.startsWith('/learn/')) errors.push(`${l.id}: hello link should start with /learn/`);
      lessons[l.id] = { ...l, module: m.id };
    }
    const { file, ...rest } = m;
    modules.push({ ...rest, lessons: ls.map((l) => l.id) });
  }

  // every problem's pattern must be a real lesson; attach reverse links
  for (const p of problems) {
    if (!lessons[p.pattern]) errors.push(`problem ${p.id}: pattern lesson "${p.pattern}" not found`);
    else if (!lessons[p.pattern].problems.includes(p.id)) lessons[p.pattern].problems.push(p.id);
  }

  // catalog: priority list + study-plan extras, linked to dojo problems by LeetCode slug
  const bySlug = Object.fromEntries(problems.map((p) => [p.lc, p.id]));
  const catalog = [];
  const seen = new Set();
  for (const line of read('content/catalog.tsv').split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue;
    const [title, difficulty, freq, topics] = line.split('\t');
    const slug = slugify(title);
    if (seen.has(slug)) { errors.push(`catalog duplicate: ${title}`); continue; }
    seen.add(slug);
    catalog.push({ title, slug, difficulty, freq: Number(freq) || 0, topics: (topics || '').split(',').map((s) => s.trim()), dojo: bySlug[slug] || null });
  }
  for (const p of problems) if (!seen.has(p.lc)) errors.push(`dojo problem ${p.id} (${p.lc}) missing from catalog.tsv`);

  if (errors.length) {
    console.error(errors.join('\n'));
    throw new Error(`build failed with ${errors.length} error(s)`);
  }

  writeFileSync(join(root, 'site/data/content.json'), JSON.stringify({ modules, lessons }));
  writeFileSync(join(root, 'site/data/catalog.json'), JSON.stringify(catalog));
  return { modules: modules.length, lessons: Object.keys(lessons).length, catalog: catalog.length, linked: catalog.filter((c) => c.dojo).length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = build();
  console.log(`OK: ${r.modules} modules, ${r.lessons} lessons, ${r.catalog} catalog problems (${r.linked} runnable in the dojo)`);
}
