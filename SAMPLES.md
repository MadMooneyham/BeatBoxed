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

LIBRARIES_DIR holds the libraries as they come: `vsco2/` is <https://github.com/sgossner/VSCO-2-CE>, `vcsl/` is
<https://github.com/sgossner/VCSL>, `virtuosity_drums/` is <https://github.com/sfzinstruments/virtuosity_drums>,
`karoryfer.black-and-green-guitars/` is <https://github.com/sfzinstruments/karoryfer.black-and-green-guitars>
(its `.gitattributes` makes git write every file with CRLF line ends, which breaks the WAVs: clone it with
`git -c core.autocrlf=false clone --config core.eol=lf`, or take the files out with `git cat-file blob HEAD:<path>`),
and `vocalset/data_by_vowel/` is from VocalSet's `VocalSet1-2.zip` (<https://zenodo.org/records/1442513>). That
archive's offsets wrap past 4 GB, so ordinary unzip tools fail on most of it; any extractor that tolerates that works.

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
| `guitar`, `guitar-stac` | `guitar` (`mute: true` the muted notes; `drive` through the same amp as the synth) | Black And Green Guitars (Karoryfer Lecolds, recorded by Brian Wood, CC0 1.0): the green Gretsch Anniversary, plucked (two dynamics) and muted |

| `rhodes` | `keys` | jRhodes3d (Jeff Learman, samples CC BY 4.0): a 1977 Rhodes Mark I Stage 73, two velocity layers |
| `congas`, `bongos`, `shaker`, `cowbell`, `tambourine`, `claves`, `woodblock` | `conga`, `bongo`, `shaker`, `cowbell`, `tambourine`, `claves`, `woodblock` | VCSL: one-shots, velocity layers and round robins |

## Drum kits

`kit-studio` and `kit-lofi` are Virtuosity Drums (Versilian Studios and Karoryfer Samples, CC0 1.0): kick, snare,
cross-stick, closed and open hi-hat, two toms, ride and crash, four velocity layers with three round robins each.
`kit-studio` mixes the close kick and snare microphones with the overheads; `kit-lofi` is the library's own lo-fi
microphone. A song plays its kit's pieces on one with `drums: 'studio'` or `drums: 'lofi'` (DESIGN.md).

## Choir

`choir-ah`, `choir-oh` and `choir-oo` are made from VocalSet: Julia Wilkins, Prem Seetharaman, Alison Wahl and Bryan
Pardo, "VocalSet: A Singing Voice Dataset", ISMIR 2018, <https://zenodo.org/records/1442513>, licensed CC BY 4.0
(<https://creativecommons.org/licenses/by/4.0/>). From its twenty singers' long tones, each choir note here is
several singers on that pitch, each tuned by a few cents, entering a few milliseconds apart, summed and looped, in
two layers (soft and strong). Those mixes are changes to the original recordings. The voice is `choir`, with
`opts.vowel` `'ah'`, `'oh'` or `'oo'`.
