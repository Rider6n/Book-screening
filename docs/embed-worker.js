// Calcola il "significato" (embedding) dei testi con un modello multilingue
// che gira interamente nel browser: nessun testo lascia il dispositivo.
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';

env.allowLocalModels = false;
const MODEL = 'Xenova/multilingual-e5-small';
let extractor;

const progress_callback = (p) => {
  if (p.status === 'progress' && p.total) postMessage({ type: 'progress', loaded: p.loaded, total: p.total, file: p.file });
};

// Usa più core della CPU quando la pagina è "isolata" (intestazioni COOP/COEP del server).
if (self.crossOriginIsolated && env.backends?.onnx?.wasm) {
  env.backends.onnx.wasm.numThreads = Math.max(1, Math.min(8, (self.navigator?.hardwareConcurrency || 4) - 1));
}

function load() {
  extractor ||= pipeline('feature-extraction', MODEL, { dtype: 'q8', progress_callback })
    .then((x) => { postMessage({ type: 'ready' }); return x; });
  return extractor;
}

self.onmessage = async (e) => {
  const { id, texts, kind } = e.data;
  try {
    const ex = await load();
    if (!texts) return postMessage({ id, ok: true });
    // il modello e5 vuole i prefissi "query:" e "passage:"
    const input = texts.map((t) => (kind === 'query' ? 'query: ' : 'passage: ') + t);
    const out = await ex(input, { pooling: 'mean', normalize: true });
    const dim = out.dims[out.dims.length - 1];
    postMessage({ id, dim, data: out.data }, [out.data.buffer]);
  } catch (err) {
    extractor = null;
    postMessage({ id, error: String(err && err.message || err) });
  }
};
