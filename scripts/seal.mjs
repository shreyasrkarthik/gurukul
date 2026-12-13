// Encrypts private/vault.md (+ private/vault_extra.json) into site/data/vault.enc.json.
// The plaintext never leaves private/ (gitignored). Only the ciphertext is committed.
//
// Usage:  VAULT_PASSPHRASE='…' node scripts/seal.mjs
//    or:  put the passphrase in private/.passphrase
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseLessons, seal, unseal } from './lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const priv = (p) => join(root, 'private', p);

const pass = process.env.VAULT_PASSPHRASE
  || (existsSync(priv('.passphrase')) ? readFileSync(priv('.passphrase'), 'utf8').trim() : '');
if (pass.length < 12) {
  console.error('Set VAULT_PASSPHRASE (12+ characters) or create private/.passphrase');
  process.exit(1);
}

const pages = parseLessons(readFileSync(priv('vault.md'), 'utf8'), 'vault.md');
const extra = existsSync(priv('vault_extra.json')) ? JSON.parse(readFileSync(priv('vault_extra.json'), 'utf8')) : {};
const groups = [];
for (const p of pages) {
  let g = groups.find((x) => x.name === p.group);
  if (!g) groups.push((g = { name: p.group, pages: [] }));
  g.pages.push(p.id);
}
const payload = JSON.stringify({ sealedAt: new Date().toISOString(), groups, pages: Object.fromEntries(pages.map((p) => [p.id, p])), ...extra });

const box = await seal(payload, pass);
// prove it round-trips before writing
if ((await unseal(box, pass)) !== payload) throw new Error('round-trip failed');
writeFileSync(join(root, 'site/data/vault.enc.json'), JSON.stringify(box));
console.log(`sealed ${pages.length} pages in ${groups.length} groups (${(payload.length / 1024).toFixed(0)} KB plaintext)`);
