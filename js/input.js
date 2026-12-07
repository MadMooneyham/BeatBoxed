// Input: the FM-1 over Web MIDI (Penumbra 1.14), and the computer keyboard / mouse wheel as a fallback.
//
// Penumbra sends (MANUAL.md section 9):
//   white keys  notes on MIDI CHANNEL (N), as VOX plays them: in the scene's key, so which note a key sends
//               depends on the scene and the octave. We learn the sixteen keys once (KEY LEARN).
//   black keys  notes 36..46 on channel N+1, black 1..11 left to right, whatever the scene.
//   knobs       with SYSTEM > KNOBS on CC RELATIVE (or ABSOLUTE), HOME's seven knobs send CC 74..80 on N.
//
// Out of this come two kinds of event for the game: { kind: 'lane', lane, t } and { kind: 'turn', dir, t },
// with t in performance.now() milliseconds.

const KNOB_CCS = [74, 75, 76, 77, 78, 79, 80];
const KEYS = { KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3, Space: 4 };
const STORE = 'beatboxed.keymap';

export class Input {
  constructor() {
    this.listeners = new Set();
    this.channel = 1;                 // Penumbra's MIDI CHANNEL
    this.keymap = JSON.parse(localStorage.getItem(STORE) || 'null');   // { note: whiteIndex }
    this.seenLo = 999; this.seenHi = -1;
    this.absLast = {};
    this.devices = [];
    this.lastMsg = '';
    this.learning = null;
    window.addEventListener('keydown', (e) => this.onKey(e));
    window.addEventListener('wheel', (e) => {
      if (!this.wheelOn) return;
      this.emit({ kind: 'turn', dir: e.deltaY < 0 ? 1 : -1, t: performance.now(), src: 'wheel' });
    }, { passive: true });
  }

  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit(ev) { for (const fn of this.listeners) fn(ev); }

  async connectMidi() {
    if (!navigator.requestMIDIAccess) { this.midiError = 'This browser has no Web MIDI (use Chrome or Edge).'; return false; }
    try {
      this.midi = await navigator.requestMIDIAccess({ sysex: false });
    } catch (err) {
      this.midiError = 'MIDI access was refused.'; return false;
    }
    const hook = () => {
      this.devices = [];
      for (const inp of this.midi.inputs.values()) {
        inp.onmidimessage = (m) => this.onMidi(m);
        this.devices.push(inp.name);
      }
      this.onDevices?.(this.devices);
    };
    this.midi.onstatechange = hook;
    hook();
    return true;
  }

  onMidi(m) {
    const [st, d1, d2] = m.data, ty = st & 0xf0, ch = (st & 0x0f) + 1;
    const t = m.timeStamp || performance.now();
    this.lastMsg = `ch${ch} ${ty === 0x90 ? 'note on' : ty === 0x80 ? 'note off' : ty === 0xb0 ? 'CC' : ty.toString(16)} ${d1} ${d2 ?? ''}`;
    this.onRaw?.(this.lastMsg);
    const N = this.channel, B = (N % 16) + 1;
    if (ty === 0x90 && d2 > 0) {
      if (ch === B && d1 >= 36 && d1 <= 46) {
        if (this.learning) return;
        this.emit({ kind: 'lane', lane: 4, t, src: 'midi', key: `black ${d1 - 35}` });
      } else if (ch === N) {
        if (this.learning) { this.learning(d1); return; }
        const w = this.whiteIndex(d1);
        this.emit({ kind: 'lane', lane: Math.min(3, w >> 2), t, src: 'midi', key: `white ${w + 1}` });
      }
    } else if (ty === 0xb0 && ch === N) {
      const k = KNOB_CCS.indexOf(d1);
      if (k < 0) return;
      let dir;
      if (d2 === 64) return;
      // RELATIVE sends 64 +/- n; ABSOLUTE sends the value. Tell them apart by what each knob has sent.
      if (this.knobMode === 'abs') {
        const last = this.absLast[k]; this.absLast[k] = d2;
        if (last === undefined || last === d2) return;
        dir = d2 > last ? 1 : -1;
      } else {
        dir = d2 > 64 ? 1 : -1;
      }
      this.emit({ kind: 'turn', dir, t, src: 'midi', knob: k });
    }
  }

  /** A white key's note -> its index 0..15 (left to right). */
  whiteIndex(note) {
    if (this.keymap && note in this.keymap) return this.keymap[note];
    if (this.keymap) {                 // a scene or octave change: the nearest learned note
      let best = 0, bd = 1e9;
      for (const [n, w] of Object.entries(this.keymap)) { const d = Math.abs(n - note); if (d < bd) { bd = d; best = w; } }
      return best;
    }
    // Not learned yet: spread the notes seen so far over the keyboard.
    this.seenLo = Math.min(this.seenLo, note); this.seenHi = Math.max(this.seenHi, note);
    if (this.seenHi - this.seenLo < 6) return 7;
    return Math.round(((note - this.seenLo) / (this.seenHi - this.seenLo)) * 15);
  }

  /** KEY LEARN: press the white keys left to right. onStep(i) after each, resolves with the map. */
  learnKeys(onStep) {
    return new Promise((resolve) => {
      const map = {};
      let i = 0;
      this.learning = (note) => {
        if (note in map) return;       // the same key twice: ignore
        map[note] = i++;
        onStep(i);
        if (i === 16) {
          this.learning = null;
          this.keymap = map;
          localStorage.setItem(STORE, JSON.stringify(map));
          resolve(map);
        }
      };
      this.cancelLearn = () => { this.learning = null; resolve(null); };
    });
  }

  onKey(e) {
    if (e.repeat && e.code !== 'ArrowLeft' && e.code !== 'ArrowRight') return;
    if (e.target?.tagName === 'INPUT' || e.target?.tagName === 'SELECT') return;
    const t = e.timeStamp || performance.now();
    if (e.code in KEYS) {
      e.preventDefault();
      this.emit({ kind: 'lane', lane: KEYS[e.code], t, src: 'key', key: e.code });
    } else if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') {
      e.preventDefault();
      this.emit({ kind: 'turn', dir: e.code === 'ArrowRight' ? 1 : -1, t, src: 'key' });
    } else {
      this.onOtherKey?.(e);
    }
  }
}
