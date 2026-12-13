// Decrypts site/data/vault.enc.json back into private/vault.md so you can edit
// the content (or change the passphrase) and re-seal.
//
// Usage:  VAULT_PASSPHRASE='old' node scripts/unseal.mjs
//         (edit private/vault.md)
//         VAULT_PASSPHRASE='new' node scripts/seal.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { unseal } from './lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pass = process.env.VAULT_PASSPHRASE || '';
const box = JSON.parse(readFileSync(join(root, 'site/data/vault.enc.json'), 'utf8'));
let data;
try {
  data = JSON.parse(await unseal(box, pass));
} catch {
  console.error('Wrong passphrase.');
  process.exit(1);
}
mkdirSync(join(root, 'private'), { recursive: true });
let md = '';
for (const g of data.groups) for (const id of g.pages) {
  const p = data.pages[id];
  md += `@@@ id=${p.id} | title=${p.title} | group=${p.group}\n## TLDR\n${p.tldr}\n\n## Deep dive\n${p.deep}\n\n`;
}
writeFileSync(join(root, 'private/vault.md'), md);
const { groups, pages, sealedAt, ...extra } = data;
writeFileSync(join(root, 'private/vault_extra.json'), JSON.stringify(extra));
console.log(`unsealed ${Object.keys(data.pages).length} pages into private/vault.md`);
