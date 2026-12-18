// Interfaccia verso il worker del modello. I vettori dei paragrafi sono salvati
// compressi (Int8, 384 byte ciascuno) per occupare poco spazio.
let worker, seq = 0;
const pending = new Map();
const listeners = new Set();

function getWorker() {
  if (!worker) {
    worker = new Worker(new URL('./embed-worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = (e) => {
      const m = e.data;
      if (m.type) { listeners.forEach((fn) => fn(m)); return; }
      const p = pending.get(m.id);
      if (!p) return;
      pending.delete(m.id);
      if (m.error) p.reject(new Error(m.error));
      else p.resolve(m);
    };
  }
  return worker;
}

function call(msg) {
  const id = ++seq;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    getWorker().postMessage({ ...msg, id });
  });
}

export const embedder = {
  onStatus(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  warmup() { return call({}); },
  async embed(texts, kind = 'passage') {
    const { dim, data } = await call({ texts, kind });
    const out = [];
    for (let i = 0; i < texts.length; i++) out.push(data.subarray(i * dim, (i + 1) * dim));
    return out;
  }
};

export function quantize(v) {
  const q = new Int8Array(v.length);
  for (let i = 0; i < v.length; i++) q[i] = Math.max(-127, Math.min(127, Math.round(v[i] * 127)));
  return q;
}

export function dotQ(q, v) {
  let s = 0;
  for (let i = 0; i < v.length; i++) s += q[i] * v[i];
  return s / 127;
}
