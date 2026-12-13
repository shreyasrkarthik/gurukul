// Copies third-party files from node_modules into site/vendor so the site
// needs no CDN at runtime (works offline and on locked-down networks).
import { cpSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const nm = (p) => join(root, 'node_modules', p);
const out = (p) => join(root, 'site', 'vendor', p);

const copies = [
  // Python runtime (stdlib only, no extra packages needed)
  ...['pyodide.js', 'pyodide.asm.js', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']
    .map((f) => [nm(`pyodide/${f}`), out(`pyodide/${f}`)]),
  [nm('codemirror/lib/codemirror.js'), out('codemirror/codemirror.js')],
  [nm('codemirror/lib/codemirror.css'), out('codemirror/codemirror.css')],
  [nm('codemirror/mode/python/python.js'), out('codemirror/mode/python.js')],
  [nm('codemirror/addon/edit/matchbrackets.js'), out('codemirror/matchbrackets.js')],
  [nm('codemirror/addon/edit/closebrackets.js'), out('codemirror/closebrackets.js')],
  [nm('marked/marked.min.js'), out('marked.min.js')],
  [nm('@fontsource/rozha-one/files/rozha-one-latin-400-normal.woff2'), out('fonts/rozha-one-400.woff2')],
  [nm('@fontsource/rozha-one/files/rozha-one-devanagari-400-normal.woff2'), out('fonts/rozha-one-deva-400.woff2')],
  [nm('@fontsource/mukta/files/mukta-latin-400-normal.woff2'), out('fonts/mukta-400.woff2')],
  [nm('@fontsource/mukta/files/mukta-latin-600-normal.woff2'), out('fonts/mukta-600.woff2')],
  [nm('@fontsource/mukta/files/mukta-latin-800-normal.woff2'), out('fonts/mukta-800.woff2')],
  [nm('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2'), out('fonts/jbmono-400.woff2')],
];

for (const [src, dst] of copies) {
  if (!existsSync(src)) throw new Error(`missing ${src} — run npm ci first`);
  mkdirSync(dirname(dst), { recursive: true });
  cpSync(src, dst);
}
console.log(`vendored ${copies.length} files`);
