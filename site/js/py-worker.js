/* Runs Python (Pyodide) off the main thread so the page never freezes,
   and so an infinite loop can be stopped by terminating the worker. */
/* global loadPyodide */
const base = new URL('../vendor/pyodide/', self.location.href).href;
importScripts(base + 'pyodide.js');

let py = null;
const ready = (async () => {
  py = await loadPyodide({ indexURL: base });
  const src = await (await fetch(new URL('harness.py', self.location.href))).text();
  py.runPython(src);
})();

self.onmessage = async (e) => {
  const { id, kind, payload } = e.data;
  try {
    await ready;
    let out;
    if (kind === 'ping') out = '"pong"';
    else if (kind === 'test') {
      const fn = py.globals.get('gk_run');
      out = fn(payload.code, payload.runner || '', payload.entry, JSON.stringify(payload.tests), payload.mode || 'exact');
      fn.destroy();
    } else if (kind === 'exec') {
      const fn = py.globals.get('gk_exec');
      out = fn(payload.code);
      fn.destroy();
    } else throw new Error('unknown message ' + kind);
    self.postMessage({ id, ok: true, result: JSON.parse(out) });
  } catch (err) {
    self.postMessage({ id, ok: false, error: String(err && err.message || err) });
  }
};
