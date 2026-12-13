// Main-thread side of the Python runner. One worker, restarted after a timeout.
export class Runner {
  constructor() { this.seq = 0; this.pending = new Map(); this.state = 'idle'; this.onState = () => {}; }

  start() {
    if (this.worker) return this.ready;
    this.setState('loading');
    this.worker = new Worker(new URL('./py-worker.js', import.meta.url));
    this.worker.onmessage = (e) => {
      const { id, ok, result, error } = e.data;
      const p = this.pending.get(id);
      if (!p) return;
      clearTimeout(p.timer);
      this.pending.delete(id);
      ok ? p.resolve(result) : p.reject(new Error(error));
    };
    this.worker.onerror = (e) => { this.setState('error'); console.error(e); };
    this.ready = this.call('ping', {}, 90000).then(() => this.setState('ready')).catch((e) => { this.setState('error'); throw e; });
    return this.ready;
  }

  setState(s) { this.state = s; this.onState(s); }

  call(kind, payload, timeout = 10000) {
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        this.restart();
        reject(new Error(`Time limit exceeded (${timeout / 1000}s). Look for an infinite loop or a very slow approach.`));
      }, timeout);
      this.pending.set(id, { resolve, reject, timer });
      this.worker.postMessage({ id, kind, payload });
    });
  }

  restart() {
    if (this.worker) this.worker.terminate();
    this.pending.forEach((p) => { clearTimeout(p.timer); p.reject(new Error('Runner restarted')); });
    this.pending.clear();
    this.worker = null;
    this.start().catch(() => {});
  }

  async test(problem, code, tests) {
    await this.start();
    return this.call('test', { code, runner: problem.runner, entry: problem.entry, tests, mode: problem.mode }, 10000);
  }

  async exec(code) {
    await this.start();
    return this.call('exec', { code }, 10000);
  }
}
