// SPDX-License-Identifier: GPL-3.0-only
// BeatBoxed's synths, shared by js/mono.js and js/juno.js: js/wasm/synth.wasm (written in Faust, dsp/faust/) loaded
// once per page and its worklet (js/worklets/synth.js) once per context. GPL-3.0.

let compiled = null;
const added = new WeakMap();

/** The compiled module, with its worklet added to ctx; null where the browser can't. */
export async function loadSynth(ctx) {
  if (!ctx.audioWorklet || typeof WebAssembly === 'undefined') return null;
  try {
    compiled ??= WebAssembly.compileStreaming(fetch(new URL('./wasm/synth.wasm', import.meta.url)));
    const module = await compiled;
    if (!added.has(ctx)) added.set(ctx, ctx.audioWorklet.addModule(new URL('./worklets/synth.js', import.meta.url)));
    await added.get(ctx);
    return module;
  } catch (err) {
    compiled = null; added.delete(ctx);
    throw err;
  }
}

/** One channel of a synth: an AudioWorkletNode into a trim gain into dest. */
export function synthNode(ctx, module, dest, kind, params, poly, trimDb) {
  const node = new AudioWorkletNode(ctx, 'bbsynth', { numberOfInputs: 0, outputChannelCount: [2],
    processorOptions: { module, kind, params: Object.entries(params ?? {}), poly: !!poly } });
  const out = ctx.createGain(); out.gain.value = 10 ** (trimDb / 20);
  node.connect(out).connect(dest);
  return { node, out };
}

/** host.sync(): every event posted so far to the host's instruments has arrived (offline renders). */
export function syncAll(host, all) {
  return Promise.all(all.map((s) => new Promise((res) => {
    const id = ++host.syncs, port = s.node.port;
    const on = (msg) => { if (msg.data.sync === id) { port.removeEventListener('message', on); res(); } };
    port.addEventListener('message', on); port.start();
    port.postMessage({ sync: id });
    setTimeout(res, 2000);                    // (an instrument whose worklet never started: give up on it, never hang)
  })));
}
