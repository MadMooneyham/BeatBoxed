#!/usr/bin/env node
// Makes a song's four charts from what the import measured (analysis/source.json) and its song.json:
//   node tools/make-charts.mjs songs/mountain-king            (keeps any chart edited by hand)
//   node tools/make-charts.mjs songs/mountain-king --force    (remakes all four)
//   node tools/make-charts.mjs songs/mountain-king --from-expert   (keeps Expert, remakes the other three from it)
// Unless the sections were set by hand in the editor (sectionsLocked), it also writes which stem leads each
// section into song.json. The work is js/levels.js, the same code as the editor's.

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { makeCharts, chartText, LEVEL_ORDER, followOf, rateChart, CHARTS } from '../js/levels.js';

const [dir, ...flags] = process.argv.slice(2);
if (!dir) { console.error('usage: node tools/make-charts.mjs <song folder> [--force | --from-expert]'); process.exit(1); }
const read = (p) => JSON.parse(readFileSync(join(dir, p), 'utf8'));
const song = read('song.json');
const source = existsSync(join(dir, 'analysis/source.json')) ? read('analysis/source.json') : { notes: [] };
const keep = {};
for (const level of LEVEL_ORDER) {
  const p = join(dir, 'charts', `${level}.json`);
  if (!existsSync(p)) continue;
  const c = JSON.parse(readFileSync(p, 'utf8'));
  if (flags.includes('--force')) continue;
  if (c.edited || (flags.includes('--from-expert') && level === 'expert')) keep[level] = c;
}
const { charts, sections, phrases } = makeCharts(source, song, keep);
song.sections = sections;
delete song.levelDensity;
song.chartsVersion = CHARTS;
writeFileSync(join(dir, 'song.json'), JSON.stringify(song, null, 1) + '\n');
for (const s of sections) console.log(`  beat ${String(s.beat).padStart(4)} ${s.name.padEnd(7)} led by ${followOf(s, 'expert') ?? '-'}`);
console.log(`${phrases.length} phrases, ${phrases.filter((p, k) => k && phrases[k - 1].stem !== p.stem).length} changes of instrument`);
for (const level of LEVEL_ORDER) {
  const c = keep[level] ?? charts[level];
  if (keep[level]) { console.log(`${level}: kept (${c.edited ? 'edited by hand' : 'as it is'}), ${c.notes.length} notes`); continue; }
  writeFileSync(join(dir, 'charts', `${level}.json`), chartText(c));
  const taps = c.notes.filter((n) => n.turn == null), turns = c.notes.length - taps.length;
  console.log(`${level}: ${taps.length} notes (${taps.filter((n) => n.b != null).length} black, ${taps.filter((n) => n.end != null).length} holds), ${turns} turns, `
    + `difficulty ${rateChart(c.notes, song).level}` + (c.flags?.length ? `, ${c.flags.length} spots where the MIDI and the audio disagree` : "")
    + (c.warnings.length ? `\n  ${c.warnings.join('\n  ')}` : ''));
}
