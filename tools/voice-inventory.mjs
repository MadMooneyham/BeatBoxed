// Which voices each song uses: its genre, the drum kit's voices, the melodic voices (layers, leads and their
// stacks). For choosing which drum machine, which samples, which references.
//   node tools/voice-inventory.mjs
import { readdirSync } from 'node:fs';

const dir = new URL('../songs/', import.meta.url);
const rows = [], use = {};
for (const f of readdirSync(dir).filter((f) => f.endsWith('.js') && f !== 'index.js')) {
  const def = (await import(new URL(f, dir))).default;
  const drums = new Set(), mel = new Set();
  const lead = (L) => { if (!L) return; mel.add(L.inst); for (const w of L.with ?? []) mel.add(w.inst); };
  for (const l of def.layers ?? []) {
    if (l.part === 'drums') {
      const pat = typeof l.pattern === 'object' ? l.pattern : {};
      const voices = new Set([...Object.keys(l.kit ?? {}), ...Object.values(pat).flatMap((p) => (typeof p === 'object' ? Object.keys(p) : []))]);
      for (const v of voices) drums.add(l.kit?.[v]?.inst ?? v);
    } else mel.add(l.inst);
  }
  lead(def.lead);
  for (const s of Object.values(def.sections ?? {})) lead(s.lead);
  mel.delete(undefined); drums.delete(undefined);
  for (const i of [...mel, ...drums]) (use[i] ??= []).push(def.id);
  rows.push(`${def.id.padEnd(22)} ${String(def.genre).padEnd(17)} drums: ${[...drums].join(' ')}\n${' '.repeat(41)}voices: ${[...mel].join(' ')}`);
}
console.log(rows.join('\n'));
console.log('\n--- songs per voice');
for (const [i, ids] of Object.entries(use).sort((a, b) => b[1].length - a[1].length)) console.log(`${i.padEnd(12)} ${ids.length}  ${ids.join(' ')}`);
