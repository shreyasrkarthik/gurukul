// Shared helpers: lesson parser + vault crypto (Node side).
// The browser decrypts with the same parameters in site/js/vault.js.
import { webcrypto as crypto } from 'node:crypto';

/**
 * Parse a lesson file. Lessons are separated by header lines:
 *   @@@ id=foo | title=Bar | hello=/learn/... | problems=a,b | group=X
 * Sections inside: "## TLDR", "## Deep dive", optional "## Self-check".
 */
export function parseLessons(text, file = '') {
  const out = [];
  const blocks = text.split(/^@@@ /m).slice(1);
  for (const block of blocks) {
    const nl = block.indexOf('\n');
    const header = block.slice(0, nl);
    const body = block.slice(nl + 1);
    const meta = {};
    for (const part of header.split('|')) {
      const i = part.indexOf('=');
      if (i > 0) meta[part.slice(0, i).trim()] = part.slice(i + 1).trim();
    }
    if (!meta.id || !meta.title) throw new Error(`${file}: lesson header missing id/title: ${header}`);
    const sec = splitSections(body);
    if (!sec.tldr) throw new Error(`${file}: ${meta.id} has no "## TLDR" section`);
    if (!sec.deep) throw new Error(`${file}: ${meta.id} has no "## Deep dive" section`);
    out.push({
      id: meta.id,
      title: meta.title,
      hello: meta.hello || '',
      group: meta.group || '',
      problems: meta.problems ? meta.problems.split(',').map((s) => s.trim()).filter(Boolean) : [],
      tldr: sec.tldr.trim(),
      deep: sec.deep.trim(),
      selfcheck: (sec.selfcheck || '').trim(),
    });
  }
  return out;
}

function splitSections(body) {
  const res = {};
  const re = /^## (TLDR|Deep dive|Self-check)\s*$/gm;
  const marks = [];
  let m;
  while ((m = re.exec(body))) marks.push({ name: m[1], start: m.index, end: re.lastIndex });
  marks.forEach((mk, i) => {
    const text = body.slice(mk.end, i + 1 < marks.length ? marks[i + 1].start : body.length);
    const key = mk.name === 'TLDR' ? 'tldr' : mk.name === 'Deep dive' ? 'deep' : 'selfcheck';
    res[key] = text;
  });
  return res;
}

export function slugify(title) {
  return title.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-');
}

// ---------- crypto (AES-256-GCM, key from PBKDF2-SHA256) ----------
export const KDF_ITERATIONS = 600000;
const b64 = (buf) => Buffer.from(buf).toString('base64');
const unb64 = (s) => new Uint8Array(Buffer.from(s, 'base64'));

async function deriveKey(passphrase, salt, iterations) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function seal(plaintext, passphrase, iterations = KDF_ITERATIONS) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt, iterations);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(plaintext));
  return { v: 1, kdf: 'PBKDF2-SHA256', iterations, salt: b64(salt), iv: b64(iv), data: b64(ct) };
}

export async function unseal(box, passphrase) {
  const key = await deriveKey(passphrase, unb64(box.salt), box.iterations);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.data));
  return new TextDecoder().decode(pt);
}
