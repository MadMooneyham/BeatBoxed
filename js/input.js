// Input: the FM-1 running BeatBoxed's controller firmware (firmware/, PROTOCOL.md), and the computer keyboard /
// mouse wheel as a fallback. The firmware sends every key as a fixed note, so no learning or guessing:
//   keys      notes 53..79 on channel 1: F3..G5, chromatic, as the keys are laid out (16 white, 11 black)
//   knobs     CC 74..80, relative (64 + n clockwise, 64 - n back)
//   MASTER    CC 7, 0..127
//   buttons   CC 20..33 (FX SEL ENV LFO EDIT GLO HOME SAVE ARP SEQ PLAY REC OCT- OCT+), 127 down / 0 up
// and takes back the key and button lights and what its screen shows (FM1Link, below).
//
// Out of this come events for the game: { kind: 'key', row: 'white' | 'black', index, t },
// { kind: 'turn', dir, knob, t }, { kind: 'button', name, down, t }, { kind: 'master', value },
// with t in performance.now() milliseconds.

const NOTE0 = 53;                                   // F3
const KNOB_CCS = [74, 75, 76, 77, 78, 79, 80];      // K1-K4, SELECT, ALGORITHM, PRESETS
export const BUTTONS = ['FX', 'SEL', 'ENV', 'LFO', 'EDIT', 'GLO', 'HOME', 'SAVE', 'ARP', 'SEQ', 'PLAY', 'REC', 'OCT-', 'OCT+'];
const BTN_CC0 = 20;
const WHITE_PC = [0, 2, 4, 5, 7, 9, 11];

// key k (0 = F3) -> { row, index } and back
export const KEYS = [];
export const KEY_OF = { white: [], black: [] };
for (let k = 0, w = 0, b = 0; k < 27; k++) {
  const white = WHITE_PC.includes((5 + k) % 12), row = white ? 'white' : 'black', index = white ? w++ : b++;
  KEYS.push({ row, index });
  KEY_OF[row][index] = k;
}

const KB = {};
'KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK'.split(' ').forEach((c, i) => { KB[c] = ['white', i]; });
'Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus'.split(' ').forEach((c, i) => { KB[c] = ['black', i]; });

export class Input {
  constructor() {
    this.listeners = new Set();
    this.devices = [];          // port names
    this.fm1 = null;            // { input, output } of the BeatBoxed FM-1, when one is connected
    this.otherFm1 = null;       // the name of an FM-1 running some other firmware, if any
    this.lastMsg = '';
    window.addEventListener('keydown', (e) => this.onKey(e));
    window.addEventListener('keyup', (e) => {       // let go of a key (a hold ends)
      if (e.code in KB) this.emit({ kind: 'release', row: KB[e.code][0], index: KB[e.code][1], t: e.timeStamp || performance.now(), src: 'key' });
    });
    window.addEventListener('wheel', (e) => {
      if (this.wheelOn) this.emit({ kind: 'turn', dir: e.deltaY < 0 ? 1 : -1, knob: 0, t: performance.now(), src: 'wheel' });
    }, { passive: true });
  }

  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit(ev) { for (const fn of this.listeners) fn(ev); }

  async connectMidi() {
    if (!navigator.requestMIDIAccess) { this.midiError = 'This browser has no Web MIDI (use Chrome or Edge).'; return false; }
    try { this.midi = await navigator.requestMIDIAccess({ sysex: false }); }
    catch { this.midiError = 'MIDI access was refused.'; return false; }
    this.midi.onstatechange = () => this.hook();
    this.hook();
    return true;
  }

  /** (Re)attach to the ports: the BeatBoxed FM-1 by its USB name, "BeatBoxed FM-1". */
  hook() {
    this.devices = []; this.fm1 = null; this.otherFm1 = null;
    const outs = [...this.midi.outputs.values()];
    for (const inp of this.midi.inputs.values()) {
      if (inp.state === 'disconnected') continue;
      this.devices.push(inp.name);
      if (/beatboxed/i.test(inp.name)) {
        inp.onmidimessage = (m) => this.onMidi(m);
        this.fm1 = { input: inp, output: outs.find((o) => o.name === inp.name) ?? null };
      } else {
        inp.onmidimessage = null;
        if (/fm-1/i.test(inp.name)) this.otherFm1 = inp.name;
      }
    }
    this.onDevices?.(this);
  }

  onMidi(m) {
    const [st, d1, d2] = m.data, ty = st & 0xf0, t = m.timeStamp || performance.now();
    this.lastMsg = `${ty === 0x90 ? 'note on' : ty === 0x80 ? 'note off' : ty === 0xb0 ? 'CC' : ty.toString(16)} ${d1} ${d2 ?? ''}`;
    this.onRaw?.(this.lastMsg);
    if ((st & 0x0f) !== 0) return;                  // channel 1 only
    if (ty === 0x90 && d2 > 0 && d1 >= NOTE0 && d1 < NOTE0 + 27) {
      const { row, index } = KEYS[d1 - NOTE0];
      this.emit({ kind: 'key', row, index, t, src: 'midi' });
    } else if ((ty === 0x80 || (ty === 0x90 && d2 === 0)) && d1 >= NOTE0 && d1 < NOTE0 + 27) {   // let go (a hold ends)
      const { row, index } = KEYS[d1 - NOTE0];
      this.emit({ kind: 'release', row, index, t, src: 'midi' });
    } else if (ty === 0xb0) {
      const k = KNOB_CCS.indexOf(d1);
      if (k >= 0) { if (d2 !== 64) this.emit({ kind: 'turn', dir: d2 > 64 ? 1 : -1, knob: k, t, src: 'midi' }); }
      else if (d1 === 7) this.emit({ kind: 'master', value: d2 / 127 });
      else if (d1 >= BTN_CC0 && d1 < BTN_CC0 + BUTTONS.length) this.emit({ kind: 'button', name: BUTTONS[d1 - BTN_CC0], down: d2 >= 64, t, src: 'midi' });
    }
  }

  onKey(e) {
    if (e.repeat && e.code !== 'ArrowLeft' && e.code !== 'ArrowRight') return;
    if (e.target?.tagName === 'INPUT' || e.target?.tagName === 'SELECT') return;
    const t = e.timeStamp || performance.now();
    if (e.code in KB && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      this.emit({ kind: 'key', row: KB[e.code][0], index: KB[e.code][1], t, src: 'key' });
    } else if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') {
      e.preventDefault();
      this.emit({ kind: 'turn', dir: e.code === 'ArrowRight' ? 1 : -1, knob: 0, t, src: 'key' });
    } else {
      this.onOtherKey?.(e);
    }
  }
}

/** What the game sends back to the FM-1: key lights (sent only when they change) and its screen. */
export class FM1Link {
  constructor(input) { this.input = input; this.lights = new Array(27).fill(0); this.scr = {}; }
  get out() { return this.input.fm1?.output ?? null; }
  send(bytes) { try { this.out?.send(bytes); } catch { /* unplugged */ } }

  /** Key lights: [27] values, 0 dark, 1 dim, 2 lit (by key k, 0 = F3). */
  setLights(want) {
    if (!this.out) return;
    for (let k = 0; k < 27; k++) {
      if (want[k] === this.lights[k]) continue;
      this.lights[k] = want[k];
      this.send([0x90, NOTE0 + k, want[k] === 2 ? 100 : want[k] === 1 ? 24 : 0]);
    }
  }
  allOff() { this.lights.fill(0); this.send([0xb0, 123, 0]); }

  /** The FM-1's screen: CC 102 fullness, 103/104 combo, 105 judgement, 106 state (0 menu, 1 playing, 2 results). */
  screen({ full, combo, state }) {
    const s = this.scr;
    if (state !== undefined && state !== s.state) { s.state = state; this.send([0xb0, 106, state]); }
    if (full !== undefined) {
      const v = Math.round(full * 127);
      if (v !== s.full) { s.full = v; this.send([0xb0, 102, v]); }
    }
    if (combo !== undefined && combo !== s.combo) {
      s.combo = combo;
      const c = Math.min(16383, combo);
      this.send([0xb0, 103, c >> 7]); this.send([0xb0, 104, c & 127]);
    }
  }
  judge(j) { this.send([0xb0, 105, { marvelous: 1, perfect: 1, great: 2, good: 3, miss: 4, ok: 1, ng: 4 }[j] ?? 0]); }
  button(name, lit) { const i = BUTTONS.indexOf(name); if (i >= 0) this.send([0xb0, BTN_CC0 + i, lit ? 127 : 0]); }
}
