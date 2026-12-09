// Compiles every song and prints its shape and any warnings. Run: node tools/check-songs.mjs
import songs from '../songs/index.js';
import { compile } from '../js/song.js';

let bad = 0;
const warn = console.warn;
for (const def of songs) {
  const msgs = [];
  console.warn = (m) => msgs.push(m);
  try {
    const s = compile(def), e = compile(def, { level: 'easy' });
    const zones = [0, 0, 0, 0], keys = new Array(16).fill(0);
    let black = 0;
    const turns = [];
    for (const n of s.chart) {
      if (n.row === 'white') { zones[n.zone]++; keys[n.key]++; } else if (n.row === 'black') black++;
      else turns.push(`K${n.knob + 1}${n.dir > 0 ? '>' : '<'}`);
    }
    const secs = (s.secs ?? s.totalBeats * s.spb).toFixed(0);
    console.log(`${def.title}: ${s.bars.length} bars, ${secs} s, ${s.chart.length} notes (easy ${e.chart.length})`);
    console.log(`   zones ${zones.join('/')}  black ${black}  turns ${turns.join(' ')}  white keys used ${keys.map((c) => (c ? c : '.')).join(' ')}`);
  } catch (err) {
    msgs.push(String(err.stack || err)); bad++;
  }
  console.warn = warn;
  for (const m of msgs) { console.log(`   WARNING ${m}`); bad++; }
}
process.exit(bad ? 1 : 0);
