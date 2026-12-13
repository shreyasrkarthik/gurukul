// Decrypts data/vault.enc.json in the browser (AES-256-GCM, PBKDF2-SHA256).
// Matches scripts/lib.mjs. The passphrase never leaves this device.
const PASS_KEY = 'gurukul.vaultpass';
let cache = null;

const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export async function unlock(passphrase) {
  const box = await fetch('data/vault.enc.json', { cache: 'no-cache' }).then((r) => {
    if (!r.ok) throw new Error('Vault file not found');
    return r.json();
  });
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: unb64(box.salt), iterations: box.iterations, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  let pt;
  try {
    pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.data));
  } catch {
    throw new Error('That passphrase did not open the vault.');
  }
  cache = JSON.parse(new TextDecoder().decode(pt));
  return cache;
}

export function remember(passphrase, persist) {
  try {
    sessionStorage.setItem(PASS_KEY, passphrase);
    if (persist) localStorage.setItem(PASS_KEY, passphrase);
  } catch { /* storage blocked */ }
}

export function forget() {
  cache = null;
  try { sessionStorage.removeItem(PASS_KEY); localStorage.removeItem(PASS_KEY); } catch { /* ignore */ }
}

export function saved() {
  try { return sessionStorage.getItem(PASS_KEY) || localStorage.getItem(PASS_KEY); } catch { return null; }
}

export const data = () => cache;

export async function autoUnlock() {
  if (cache) return cache;
  const p = saved();
  if (!p) return null;
  try { return await unlock(p); } catch { forget(); return null; }
}
