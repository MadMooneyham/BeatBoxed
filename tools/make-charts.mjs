#!/usr/bin/env node
// Makes a song's four charts from what the import measured (analysis/source.json) and its song.json:
//   node tools/make-charts.mjs songs/mountain-king            (keeps any chart edited by hand)
//   node tools/make-charts.mjs songs/mountain-king --force    (remakes all four)
//   node tools/make-charts.mjs songs/mountain-king --from-expert   (keeps Expert, remakes the other three from it)
// Unless the sections were set by hand in the editor (sectionsLocked), it also suggests which stem each level
// follows in each section and writes that into song.json. The work is js/levels.js, the same code as the editor's.

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { makeCharts, chartText, LEVEL_ORDER, followOf, rateChart } from '../js/levels.js';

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
const { charts, sections, suggestion } = makeCharts(source, song, keep);
if (suggestion) {
  song.sections = sections;
  if (Object.keys(suggestion.levelDensity).length) song.levelDensity = suggestion.levelDensity; else delete song.levelDensity;
  writeFileSync(join(dir, 'song.json'), JSON.stringify(song, null, 1) + '\n');
  console.log(`which stem each level follows (Expert ${suggestion.choice.expert}, Hard ${suggestion.choice.hard}, `
    + `Normal ${suggestion.choice.normal}, Easy ${suggestion.choice.easy}):`);
  console.log('  ratings ' + LEVEL_ORDER.map((lv) => `${lv} ${suggestion.ratings[lv].toFixed(2)}`).join(', ')
    + (Object.keys(suggestion.levelDensity).length ? `; thinner: ${Object.entries(suggestion.levelDensity).map(([k, v]) => `${k} ${v.beats} beat, ${v.secs} s`).join('; ')}` : ''));
  for (const s of sections) console.log(`  beat ${String(s.beat).padStart(4)} ${s.name.padEnd(7)} ` + LEVEL_ORDER.map((lv) => `${lv} ${followOf(s, lv) ?? '-'}`).join(', '));
} else console.log('sections and the stems they follow: as set by hand');
for (const level of LEVEL_ORDER) {
  const c = keep[level] ?? charts[level];
  if (keep[level]) { console.log(`${level}: kept (${c.edited ? 'edited by hand' : 'as it is'}), ${c.notes.length} notes`); continue; }
  writeFileSync(join(dir, 'charts', `${level}.json`), chartText(c));
  const taps = c.notes.filter((n) => n.turn == null), turns = c.notes.length - taps.length;
  console.log(`${level}: ${taps.length} notes (${taps.filter((n) => n.b != null).length} black, ${taps.filter((n) => n.end != null).length} holds), ${turns} turns, `
    + `difficulty ${rateChart(c.notes, song, level).level}` + (c.flags?.length ? `, ${c.flags.length} spots where the MIDI and the audio disagree` : "")
    + (c.warnings.length ? `\n  ${c.warnings.join('\n  ')}` : ''));
}
