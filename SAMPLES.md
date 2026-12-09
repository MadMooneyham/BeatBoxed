# The recorded instruments

BeatBoxed's acoustic instruments are recordings of real ones, in `samples/<name>/`. Each folder has a few notes
across the instrument's range, a velocity layer or two, and a `manifest.json` that `js/samples.js` reads. The notes
are mono 16-bit FLAC at 44.1 kHz. A song loads only the instruments it uses, and a voice whose recordings
haven't loaded plays its synth voice instead (`INST.<name>Synth` in `js/audio.js`). In a song,
`opts: { synth: true }` keeps the synth voice for good. To compare, add `?samples=off` to the address and every
voice plays its synth.

`tools/build-samples.py` makes the folders from the libraries below. It picks the notes, trims them and makes the
sustained ones loop. It also tunes each note to the pitch it measures and evens out the levels. To remake them:

    python tools/build-samples.py LIBRARIES_DIR [name ...]     (needs numpy, scipy, soundfile)

LIBRARIES_DIR holds the libraries cloned as they are: `vsco2/` is <https://github.com/sgossner/VSCO-2-CE> and
`vcsl/` is <https://github.com/sgossner/VCSL>.

## Credits

Both libraries are by Versilian Studios (Sam Gossner and contributors), released under CC0 1.0 (public domain).
They are credited here with thanks, though CC0 doesn't require it.

| Instrument | Voice in `js/audio.js` | Recordings |
| --- | --- | --- |
| `piano` | `piano` | VCSL: Grand Piano, Kawai |
| `upright-piano` | `piano` with `upright: true` | VCSL: Upright Piano, Yamaha |
| `strings` | `strings` | VSCO 2 CE: Violin, Viola and Cello Sections, sustained with vibrato |
| `pizz` | `pizz`, `strings` with `pizz: true` | VSCO 2 CE: Violin and Cello Sections, pizzicato |
| `trumpet`, `trumpet-stac` | `trumpet`, `brass` | VSCO 2 CE: Trumpet, sustained and staccato |
| `horn` | `horn`, `brass` | VSCO 2 CE: F Horn, sustained |
| `trombone` | `trombone`, `brass` | VSCO 2 CE: Tenor Trombone, sustained |
| `flute` | `flute` | VSCO 2 CE: Flute, sustained with vibrato |
| `clarinet` | `clarinet` | VSCO 2 CE: Clarinet, sustained |
| `oboe` | `oboe` | VSCO 2 CE: Oboe, vibrato |
| `sax` | `sax` | VCSL: Tenor Saxophone, non-vibrato |
| `harp` | `harp` | VSCO 2 CE: Harp |
| `pipe-organ` | `pipeorgan` | VCSL: Pipe Organ, loud registration and pedal |
| `vibes` | `vibes` | VCSL: Vibraphone, soft mallets |
| `glock` | `glock` | VCSL: Glockenspiel |
| `tubular` | `tubular` | VCSL: Tubular Bells |
| `marimba` | `marimba` | VCSL: Marimba |
| `upright` | `upright` | VSCO 2 CE: Solo Contrabass, pizzicato |
