// Compiles every song and prints its shape and any warnings. Run: node tools/check-songs.mjs
import songs from '../songs/index.js';
import { compile } from '../js/song.js';

let bad = 0;
const warn = console.warn;
for (const def of songs) {
  const msgs = [];
  console.warn = (m) => msgs.push(m);
  try {
    const s = compile(def), e = compile(def, { easy: true });
    const lanes = [0, 0, 0, 0, 0, 0];
    for (const n of s.chart) lanes[n.lane]++;
    const secs = (s.totalBeats * s.spb).toFixed(0);
    console.log(`${def.title}: ${s.bars.length} bars, ${secs} s, ${s.chart.length} notes (easy ${e.chart.length}), lanes ${lanes.join('/')}`);
    for (const l of s.layers) console.log(`   ${l.name.padEnd(10)} ${l.core ? 'core' : 'enter ' + l.enter}  ${l.events.length} events`);
  } catch (err) {
    msgs.push(String(err.stack || err)); bad++;
  }
  console.warn = warn;
  for (const m of msgs) { console.log(`   WARNING ${m}`); bad++; }
}
process.exit(bad ? 1 : 0);
