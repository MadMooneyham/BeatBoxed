#!/usr/bin/env node
// Makes a song's four charts from what the import measured (analysis/source.json) and its song.json:
//   node tools/make-charts.mjs songs/mountain-king            (keeps any chart edited by hand)
//   node tools/make-charts.mjs songs/mountain-king --force    (remakes all four)
//   node tools/make-charts.mjs songs/mountain-king --from-expert   (keeps Expert, remakes the other three from it)
// The work is js/levels.js, the same code as the editor's.

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { makeCharts, chartText } from '../js/levels.js';

const [dir, ...flags] = process.argv.slice(2);
if (!dir) { console.error('usage: node tools/make-charts.mjs <song folder> [--force | --from-expert]'); process.exit(1); }
const read = (p) => JSON.parse(readFileSync(join(dir, p), 'utf8'));
const song = read('song.json');
const source = existsSync(join(dir, 'analysis/source.json')) ? read('analysis/source.json') : { notes: [] };
const keep = {};
for (const level of ['expert', 'hard', 'normal', 'easy']) {
  const p = join(dir, 'charts', `${level}.json`);
  if (!existsSync(p)) continue;
  const c = JSON.parse(readFileSync(p, 'utf8'));
  if (flags.includes('--force')) continue;
  if (c.edited || (flags.includes('--from-expert') && level === 'expert')) keep[level] = c;
}
const charts = makeCharts(source, song, keep);
for (const level of ['expert', 'hard', 'normal', 'easy']) {
  if (keep[level]) { console.log(`${level}: kept (${keep[level].edited ? 'edited by hand' : 'as it is'}), ${keep[level].notes.length} notes`); continue; }
  const c = charts[level];
  writeFileSync(join(dir, 'charts', `${level}.json`), chartText(c));
  const taps = c.notes.filter((n) => n.turn == null), turns = c.notes.length - taps.length;
  console.log(`${level}: ${taps.length} notes (${taps.filter((n) => n.b != null).length} black, ${taps.filter((n) => n.end != null).length} holds), ${turns} turns`
    + (c.warnings.length ? `\n  ${c.warnings.join('\n  ')}` : ''));
}
