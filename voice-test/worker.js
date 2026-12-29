// 測試頁的發音引擎：在背景執行，畫面不會卡住
import * as ort from 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/ort.wasm.min.mjs';
const DIST = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/';
const MODEL = 'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/onnx/model_quantized.onnx', SIZE = 92361116;
let sess, style, vocab;
const say = (o) => postMessage(o);
async function model() {
  const c = await caches.open('voice-test').catch(() => null), hit = await c?.match(MODEL);
  if (hit) return new Uint8Array(await hit.arrayBuffer());
  const r = await fetch(MODEL);
  if (!r.ok) throw new Error('下載失敗 ' + r.status);
  const buf = new Uint8Array(SIZE), rd = r.body.getReader();
  let n = 0;
  for (let x; !(x = await rd.read()).done; ) { buf.set(x.value, n); n += x.value.length; say({ t: 'dl', p: n / SIZE }); }
  if (n !== SIZE) throw new Error('下載不完整');
  await c?.put(MODEL, new Response(new Blob([buf]))).catch(() => {});
  return buf;
}
onmessage = async ({ data }) => {
  try {
    if (data.t === 'load') {
      ort.env.wasm.numThreads = 1;
      ort.env.wasm.wasmPaths = DIST;
      const [b, s, v] = await Promise.all([model(), fetch('af_heart.bin').then((r) => r.arrayBuffer()), fetch('vocab.json').then((r) => r.json())]);
      style = new Float32Array(s); vocab = v;
      say({ t: 'start' });
      const t0 = performance.now();
      sess = await ort.InferenceSession.create(b, { executionProviders: ['wasm'] });
      return say({ t: 'ready', ms: performance.now() - t0 });
    }
    const ids = [0, ...[...data.p].map((c) => vocab[c]).filter((x) => x != null), 0], k = Math.max(30, ids.length - 2), t0 = performance.now();
    const out = await sess.run({ input_ids: new ort.Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]), style: new ort.Tensor('float32', style.slice(k * 256, k * 256 + 256), [1, 256]), speed: new ort.Tensor('float32', [1], [1]) });
    const a = Object.values(out)[0].data.slice();
    postMessage({ t: 'pcm', id: data.id, ms: performance.now() - t0, a }, [a.buffer]);
  } catch (e) { say({ t: 'err', m: String(e?.message || e) }); }
};
