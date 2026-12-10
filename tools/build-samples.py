#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
"""Make BeatBoxed's sampled instruments (samples/<name>/) from free sample libraries.

Each instrument below picks a few notes from a library (every few semitones, a velocity layer or two), trims
them, makes the sustained ones loop seamlessly (a crossfade baked in, so a held note holds as long as a song
wants), evens out the notes' levels and writes them as mono 16-bit FLAC at 44.1 kHz with a manifest.json the
engine reads (js/samples.js). Pitches come from the file names, checked against the sound itself: a library's
octave numbering is settled by a vote of the measured pitches.

    python tools/build-samples.py LIBRARIES_DIR [name ...]      (needs numpy, scipy, soundfile)

LIBRARIES_DIR holds the libraries as cloned (vsco2/, vcsl/, sfzinstruments' repos, vocalset/): see SAMPLES.md.
"""
import json, math, re, sys
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import resample_poly

SR = 44100
OUT = Path(__file__).resolve().parents[1] / 'samples'
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
NOTE_RE = r'(?P<n>[A-G])(?P<acc>#|b)?(?P<oct>-?\d)'
LNOTE_RE = r'(?P<n>[a-g])(?P<acc>b)?(?P<oct>\d)'          # (lower case, flats only: Karoryfer's 'ab3')

# ---- the instruments ---------------------------------------------------------------------------------------
# src: folder(s) in the library dir; pick: a regex on the file name with a NOTE_RE group and optional (?P<vel>..)
# and (?P<rr>..); vels: which velocity values to keep, quietest first; step: semitones between kept notes; lo/hi:
# the range kept (MIDI); secs: the longest a note is kept; loop: make it loop (sustained instruments); credit.
VSCO = 'VSCO 2 Community Edition (Versilian Studios, CC0 1.0)'
VCSL = 'Versilian Community Sample Library (Versilian Studios, CC0 1.0)'
KARO = 'Black And Green Guitars (Karoryfer Lecolds, recorded by Brian Wood, CC0 1.0): the green Gretsch Anniversary'
INSTRUMENTS = {
    'piano': dict(src=['vcsl/Chordophones/Zithers/Grand Piano, Kawai/Sustains'], pick=rf'GPiano_sus_{NOTE_RE}_v(?P<vel>\d)_rr1',
                  vels=['2', '4'], step=3, lo=33, hi=99, secs=4.5, credit=VCSL + ': Grand Piano, Kawai'),
    'upright-piano': dict(src=['vcsl/Chordophones/Zithers/Upright Piano, Yamaha/Sustains'], pick=rf'Upright1_Sus_{NOTE_RE}_vl(?P<vel>\d)_rr1',
                  vels=['1', '2'], step=3, lo=33, hi=99, secs=4, credit=VCSL + ': Upright Piano, Yamaha'),
    'strings': dict(src=['vsco2/Strings/Cello Section/susvib', 'vsco2/Strings/Viola Section/susvib', 'vsco2/Strings/Violin Section/susVib'],
                  pick=rf'(?:susvib|ViolaEns_susvib|VlnEns_susVib)_{NOTE_RE}_v(?P<vel>\d)', vels=['1'], step=3, lo=36, hi=96, secs=6, loop=True,
                  prefer=['VlnEns', 'ViolaEns', 'susvib'], credit=VSCO + ': Violin, Viola and Cello Sections, sustained'),
    'pizz': dict(src=['vsco2/Strings/Cello Section/pizzT', 'vsco2/Strings/Violin Section/Pizz'], pick=rf'(?:pizzT|VlnEns_Pizz)_{NOTE_RE}_v(?P<vel>\d)_(?:RR|rr)1',
                  vels=['2'], step=3, lo=36, hi=96, secs=1.5, prefer=['VlnEns', 'pizzT'], credit=VSCO + ': Violin and Cello Sections, pizzicato'),
    'trumpet': dict(src=['vsco2/Brass/Trumpet/sus'], pick=rf'Sum_SHTrumpet_sus_{NOTE_RE}_v(?P<vel>\d)_rr1', vels=['1', '3'], step=2, lo=52, hi=84,
                  secs=4, loop=True, credit=VSCO + ': Trumpet, sustained'),
    'trumpet-stac': dict(src=['vsco2/Brass/Trumpet/stac'], pick=rf'Sum_SHTrumpet_stac_{NOTE_RE}_v(?P<vel>\d)_rr1', vels=['2'], step=2, lo=52, hi=84,
                  secs=1, credit=VSCO + ': Trumpet, staccato'),
    'horn': dict(src=['vsco2/Brass/F Horn/sus'], pick=rf'MOHorn_sus_{NOTE_RE}_v(?P<vel>\d)_1', vels=['2'], step=3, lo=34, hi=77, secs=5, loop=True,
                  credit=VSCO + ': F Horn, sustained'),
    'trombone': dict(src=['vsco2/Brass/Tenor Trombone/sus'], pick=rf'tenortbn_sus_{NOTE_RE}_v(?P<vel>\d)_1', vels=['2'], step=3, lo=34, hi=72, secs=5,
                  loop=True, credit=VSCO + ': Tenor Trombone, sustained'),
    'flute': dict(src=['vsco2/Woodwinds/Flute/susvib'], pick=rf'LDFlute_susvib_{NOTE_RE}_v(?P<vel>\d)_1', vels=['1'], step=3, lo=59, hi=96, secs=5,
                  loop=True, credit=VSCO + ': Flute, sustained with vibrato'),
    'clarinet': dict(src=['vsco2/Woodwinds/Clarinet/susLong'], pick=rf'DCClar_susLong_{NOTE_RE}_v(?P<vel>\d)_rr1', vels=['2'], step=3, lo=50, hi=91,
                  secs=5, loop=True, credit=VSCO + ': Clarinet, sustained'),
    'oboe': dict(src=['vsco2/Woodwinds/Oboe/Vib'], pick=rf'Oboe_Vib_{NOTE_RE}_v(?P<vel>\d)_Main', vels=['1'], step=3, lo=58, hi=91, secs=5, loop=True,
                  credit=VSCO + ': Oboe, vibrato'),
    'harp': dict(src=['vsco2/Strings/Harp'], pick=rf'KSHarp_{NOTE_RE}_mf', step=3, lo=24, hi=103, secs=4, credit=VSCO + ': Harp'),
    'pipe-organ': dict(src=['vcsl/Aerophones/Edge-blown Aerophones/Pipe Organ/Loud', 'vcsl/Aerophones/Edge-blown Aerophones/Pipe Organ/Loud Pedal'],
                  pick=rf'Rode_(?:Man3Open|Pedal)_{NOTE_RE}', step=3, lo=24, hi=96, secs=5, loop=True, prefer=['Man3Open', 'Pedal'],
                  credit=VCSL + ': Pipe Organ (loud registration, with pedal)'),
    'sax': dict(src=['vcsl/Aerophones/Reed Aerophones/Tenor Saxophone/Non-Vibrato'], pick=rf'BrettTenor_NV_Main_{NOTE_RE}_vl(?P<vel>\d)_rr1',
                  vels=['2', '3'], step=3, lo=44, hi=80, secs=4, loop=True, credit=VCSL + ': Tenor Saxophone'),
    'rhodes': dict(src=['jlearman.jRhodes3d/jRhodes3d-mono'], pick=rf'A_\d+__{NOTE_RE}_(?P<vel>\d)', vels=['2', '4'], step=5,
                  lo=29, hi=96, secs=4, credit='jRhodes3d (Jeff Learman, samples CC BY 4.0): a 1977 Rhodes Mark I Stage 73'),
    'vibes': dict(src=['vcsl/Idiophones/Struck Idiophones/Vibraphone/Soft Mallets'], pick=rf'Vibes_soft_{NOTE_RE}_v(?P<vel>\d)_rr1_Main',
                  vels=['2'], step=3, lo=53, hi=89, secs=4, credit=VCSL + ': Vibraphone, soft mallets'),
    'glock': dict(src=['vcsl/Idiophones/Struck Idiophones/Glockenspiel'], pick=rf'glock_loud_{NOTE_RE}_01', step=3, lo=72, hi=108, secs=3,
                  credit=VCSL + ': Glockenspiel'),
    'tubular': dict(src=['vcsl/Idiophones/Struck Idiophones/Tubular Bells 1'], pick=rf'chimes_{NOTE_RE}_(?P<vel>ff|f)_rr1', vels=['f', 'ff'], step=2,
                  lo=60, hi=77, secs=6, shift=12, credit=VCSL + ': Tubular Bells'),
    'marimba': dict(src=['vcsl/Idiophones/Struck Idiophones/Marimba'], pick=rf'Marimba_hit_Outrigger_{NOTE_RE}_(?P<vel>med)_01', vels=['med'], step=3,
                  lo=45, hi=96, secs=2.5, credit=VCSL + ': Marimba'),
    'guitar': dict(src=['karoryfer.black-and-green-guitars/Samples/green/ord'], pick=rf'twang_{LNOTE_RE}_(?P<vel>mf|f)_rr1',
                  vels=['mf', 'f'], step=3, lo=40, hi=88, secs=3, credit=KARO + ', plucked'),
    'guitar-stac': dict(src=['karoryfer.black-and-green-guitars/Samples/green/stac'], pick=rf'staccato_{LNOTE_RE}_rr1',
                  step=3, lo=40, hi=88, secs=0.6, credit=KARO + ', muted'),
    'upright': dict(src=['vsco2/Strings/Solo Contrabass/Pizz'], pick=rf'BKCtbss_Pizz_{NOTE_RE}_v(?P<vel>\d)_rr1', vels=['1', '3'], step=3, lo=28, hi=60,
                  secs=2.5, credit=VSCO + ': Solo Contrabass, pizzicato'),
}

# ---- reading, pitch, trimming, looping -----------------------------------------------------------------------
def midi_of(m):
    return 12 * (int(m['oct']) + 1) + NOTE[m['n'].upper()] + {'#': 1, 'b': -1}.get(m['acc'] or '', 0)

def load(path):
    x, sr = sf.read(path, always_2d=True, dtype='float32')
    x = x.mean(axis=1)
    if sr != SR:
        g = math.gcd(SR, sr); x = resample_poly(x, SR // g, sr // g).astype('float32')
    return x

def onset(x):
    """Where the note starts: 1 ms before it first gets within 40 dB of its peak."""
    p = np.abs(x).max() or 1.0
    i = int(np.argmax(np.abs(x) > p * 0.01))
    return max(0, i - SR // 1000)

def pitch(x):
    """The fundamental (Hz) of a steady stretch after the attack, by normalised autocorrelation (YIN's
    cumulative-mean difference), or None when there is no clear one."""
    a = onset(x) + int(0.12 * SR)
    w = x[a:a + int(0.25 * SR)]
    if len(w) < 4096 or np.abs(w).max() < 1e-4:
        return None
    lo, hi = int(SR / 4200), int(SR / 25)
    n = len(w) - hi
    if n < 1024: return None
    d = np.array([np.sum((w[:n] - w[t:t + n]) ** 2) for t in range(hi)])
    d[0] = 1; cm = d * np.arange(hi) / np.maximum(np.cumsum(d), 1e-12); cm[0] = 1
    t = lo + int(np.argmin(cm[lo:]))
    for k in range(lo, hi):                      # (the first dip under the threshold: not an octave below)
        if cm[k] < 0.15:
            t = k
            while t + 1 < hi and cm[t + 1] < cm[t]: t += 1
            break
    if cm[t] > 0.4: return None
    if 1 <= t < hi - 1:                          # parabolic interpolation
        a_, b_, c_ = cm[t - 1], cm[t], cm[t + 1]
        den = a_ - 2 * b_ + c_
        if den > 1e-12: t = t + max(-1.0, min(1.0, 0.5 * (a_ - c_) / den))
    return SR / t if t > 0 else None

def zero_near(x, i, span=400):
    i0, i1 = max(1, i - span), min(len(x) - 1, i + span)
    z = np.where((x[i0 - 1:i1 - 1] <= 0) & (x[i0:i1] > 0))[0]
    return i if len(z) == 0 else i0 + int(z[np.argmin(np.abs(z + i0 - i))])

def make_loop(x, f0):
    """A seamless loop in the steady part: about a second long, ends on rising zero crossings, and the last
    120 ms crossfaded (equal power) into what comes before the loop's start. Returns (x cut at the loop's end,
    loopStart, loopEnd) in samples."""
    a = onset(x); n = len(x)
    start = a + int(0.35 * (n - a)); end = min(n - 1, start + int(1.2 * SR))
    if end - start < int(0.4 * SR):
        start = a + int(0.2 * (n - a)); end = n - int(0.05 * SR)
    if f0:                                        # whole periods, so the pitch doesn't hiccup
        per = SR / f0; end = start + int(round(round((end - start) / per) * per))
    start, end = zero_near(x, start), zero_near(x, end)
    X = min(int(0.12 * SR), start - a - 1, (end - start) // 3)
    y = x[:end].copy()
    if X > 64:
        t = np.linspace(0, 1, X, dtype='float32')
        y[end - X:end] = x[end - X:end] * np.cos(t * np.pi / 2) + x[start - X:start] * np.sin(t * np.pi / 2)
    return y, start, end

def trim(x, secs, loop):
    a = onset(x); x = x[a:]
    if not loop:
        n = min(len(x), int(secs * SR))
        x = x[:n].copy()
        f = min(n // 4, int(0.25 * SR)); x[n - f:] *= np.linspace(1, 0, f, dtype='float32') ** 2   # a gentle end
        # and nothing past where it has died away
        env = np.maximum.accumulate(np.abs(x[::-1]))[::-1]
        last = int(np.argmax(env < np.abs(x).max() * 10 ** (-60 / 20))) or n
        x = x[:max(last, SR // 10)]
    else:
        x = x[:int(secs * SR)]
    return x

def build(name, cfg, libs):
    files = []
    for d in cfg['src']:
        files += sorted([*(libs / d).glob('*.wav'), *(libs / d).glob('*.flac')])
    if not files:
        print(f'{name}: no files under {cfg["src"]}'); return None
    rx = re.compile(cfg['pick'])
    cands = []                                     # (midi by name, vel, path, preference)
    for p in files:
        m = rx.search(p.name)
        if not m: continue
        vel = m.groupdict().get('vel')
        if cfg.get('vels') and vel not in cfg['vels']: continue
        pref = next((i for i, s in enumerate(cfg.get('prefer', [])) if s in p.name), 0)
        cands.append((midi_of(m), vel, p, pref))
    if not cands:
        print(f'{name}: nothing matched {cfg["pick"]}'); return None
    # the library's octave numbering: the shift (in octaves) that most of the measured pitches agree on
    votes = {}
    for midi, vel, p, _ in cands[:: max(1, len(cands) // 12)]:
        f = pitch(load(p))
        if f:
            k = round((69 + 12 * math.log2(f / 440) - midi) / 12)
            votes[k] = votes.get(k, 0) + 1
    shift = 12 * max(votes, key=votes.get) if votes else 0
    if 'shift' in cfg: shift = cfg['shift']          # (bells: their strike tone fools the measuring)
    vels = cfg.get('vels') or [None]
    # the notes to keep: from lo up, every `step`, the nearest the library has
    have = {}
    for midi, vel, p, pref in cands:
        m = midi + shift
        if cfg['lo'] - cfg['step'] <= m <= cfg['hi'] + cfg['step']:
            key = (m, vel)
            if key not in have or pref < have[key][1]: have[key] = (p, pref)
    notes = sorted({m for m, _ in have})
    if not notes:
        print(f'{name}: no notes in {cfg["lo"]}..{cfg["hi"]} (octave shift {shift:+d})'); return None
    keep = []
    want = cfg['lo']
    while want <= cfg['hi']:
        m = min(notes, key=lambda k: abs(k - want))
        if not keep or keep[-1] != m: keep.append(m)
        want += cfg['step']
    out = OUT / name; out.mkdir(parents=True, exist_ok=True)
    for f in out.glob('*.flac'): f.unlink()
    zones, peaks = [], []
    for m in keep:
        for vi, vel in enumerate(vels):
            hit = have.get((m, vel))
            if not hit: continue
            x = load(hit[0])
            f0 = pitch(x)
            cents = 0.0
            if f0:
                cents = 1200 * math.log2(f0 / (440 * 2 ** ((m - 69) / 12)))
                if abs(cents) > 60: cents = 0.0           # (a measurement gone astray: trust the name)
            x = trim(x, cfg['secs'], cfg.get('loop'))
            z = dict(note=m, vel=vi, tune=round(-cents, 1))
            if cfg.get('loop'):
                x, ls, le = make_loop(x, f0)
                z.update(loopStart=round(ls / SR, 5), loopEnd=round(le / SR, 5))
            peaks.append(float(np.sqrt(np.mean(x[: int(0.5 * SR)] ** 2)) + 1e-9))
            zones.append((z, x))
    # level: every note of the top layer as loud as their median (the instrument even across its range), the
    # lower layers keeping their distance below it; then the whole set peaking at -1 dBFS
    top = len(vels) - 1
    med = float(np.median([pk for (z, _), pk in zip(zones, peaks) if z['vel'] == top]))
    by_note_top = {z['note']: pk for (z, _), pk in zip(zones, peaks) if z['vel'] == top}
    for (z, x), pk in zip(zones, peaks):
        ref = by_note_top.get(z['note'], pk)
        x *= (med / ref)
    peak = max(np.abs(x).max() for _, x in zones) or 1
    total = 0
    for z, x in zones:
        x *= 10 ** (-1 / 20) / peak
        fn = f"{z['note']}{'' if len(vels) == 1 else 'ab'[z['vel']] if len(vels) == 2 else z['vel']}.flac"
        sf.write(out / fn, x, SR, subtype='PCM_16', format='FLAC')
        z['file'] = fn; total += (out / fn).stat().st_size
    man = dict(name=name, sampleRate=SR, layers=len(vels), loop=bool(cfg.get('loop')), credit=cfg['credit'],
               zones=[z for z, _ in zones])
    (out / 'manifest.json').write_text(json.dumps(man, indent=1))
    print(f'{name}: {len(zones)} notes, octave shift {shift:+d}, {total // 1024} KB')
    return total

# ---- percussion: one-shots ----------------------------------------------------------------------------------
# Each set has pieces (a regex on the file name each, with an optional (?P<vel>..) group whose values sort quietest
# first), every velocity layer and up to `rr` round robins of each kept, so a run of hits never repeats one sound.
PCT = 'vcsl/Membranophones/Struck Membranophones/'
IDI = 'vcsl/Idiophones/Struck Idiophones/'
HITS = {
    'congas': dict(src=[PCT + 'Conga'], pieces={'quinto': r'Quinto_HitN_v(?P<vel>\d)', 'conga': r'^Conga_HitN_v(?P<vel>\d)',
                   'tumba': r'Tumba_HitN_v(?P<vel>\d)', 'slap': r'^Conga_HitFM_v(?P<vel>\d)'}, secs=0.8, credit=VCSL + ': Conga'),
    'bongos': dict(src=[PCT + 'Bongos'], pieces={'hi': r'BongoH_Hit1_v(?P<vel>\d)', 'lo': r'BongoL_Hit1_v(?P<vel>\d)'}, secs=0.6,
                   credit=VCSL + ': Bongos'),
    'shaker': dict(src=[IDI + 'Shaker, Small'], pieces={'down': r'ShakerHighFaster_Down', 'up': r'ShakerHighFaster_Up'}, secs=0.35,
                   credit=VCSL + ': Shaker, small'),
    'cowbell': dict(src=[IDI + 'Cowbells'], pieces={'hit': r'Cowbell1_Hit_v(?P<vel>\d)'}, secs=0.8, credit=VCSL + ': Cowbell'),
    'tambourine': dict(src=[IDI + 'Tambourine 1'], pieces={'hit': r'Tamb1_Hit_v(?P<vel>\d)'}, secs=0.8, credit=VCSL + ': Tambourine'),
    'claves': dict(src=[IDI + 'Claves'], pieces={'hit': r'Claves1_Hit_v(?P<vel>\d)'}, secs=0.4, credit=VCSL + ': Claves'),
    'woodblock': dict(src=[IDI + 'Woodblock'], pieces={'hit': r'wood_click_(?P<vel>pp|mp|f|ff)'}, secs=0.4, credit=VCSL + ': Woodblock'),
}
VEL_ORDER = {'pp': 0, 'p': 1, 'mp': 2, 'mf': 3, 'f': 4, 'ff': 5, 'fff': 6}

def build_hits(name, cfg, libs, rr=4):
    files = []
    for d in cfg['src']:
        files += sorted((libs / d).glob('*.wav'))
    out = OUT / name; out.mkdir(parents=True, exist_ok=True)
    for f in out.glob('*.flac'): f.unlink()
    zones, total = [], 0
    for piece, pat in cfg['pieces'].items():
        rx = re.compile(pat)
        by_vel = {}
        for p in files:
            m = rx.search(p.name)
            if m: by_vel.setdefault(m.groupdict().get('vel') or '', []).append(p)
        vels = sorted(by_vel, key=lambda v: VEL_ORDER.get(v, int(v) if v.isdigit() else 0))
        if not vels:
            print(f'{name}/{piece}: nothing matched {pat}'); continue
        hits = []
        for vi, v in enumerate(vels):
            for ri, p in enumerate(by_vel[v][:rr]):
                hits.append((vi, ri, trim(load(p), cfg['secs'], False)))
        peak = max(np.abs(x).max() for _, _, x in hits) or 1        # (the piece's loudest hit at -1 dBFS)
        for vi, ri, x in hits:
            x *= 10 ** (-1 / 20) / peak
            fn = f'{piece}-{vi}{"abcdefgh"[ri]}.flac'
            sf.write(out / fn, x, SR, subtype='PCM_16', format='FLAC')
            zones.append(dict(piece=piece, vel=vi, layers=len(vels), file=fn)); total += (out / fn).stat().st_size
    (out / 'manifest.json').write_text(json.dumps(dict(name=name, sampleRate=SR, kind='hits', credit=cfg['credit'], zones=zones), indent=1))
    print(f'{name}: {len(zones)} hits, {total // 1024} KB')
    return total

# ---- drum kits: Virtuosity Drums (Versilian Studios and Karoryfer, CC0), its microphones mixed ------------------
# A piece: its files (a regex on the name without the mic prefix, a (?P<vel>) group), the mics mixed and how much of
# each (every mic recorded the same take, so they line up), how long it rings. Its hits, softest to loudest, split
# into `layers` bands, each band's loudest `rr` kept as its round robins (the library's own, or neighbouring
# velocities where it has none: a hair's difference in strength, as a drummer's hits have).
VD = 'virtuosity_drums/Samples'
VDC = 'Virtuosity Drums (Versilian Studios and Karoryfer Samples, CC0 1.0)'
CLOSE_KICK = {'kickmic': 1, 'oh': 0.45, 'snaremic': 0.15}
CLOSE_SNARE = {'snaremic': 1, 'oh': 0.55, 'kickmic': 0.1}
OVER = {'oh': 1, 'snaremic': 0.25}
TOMS = {'oh': 1, 'mid': 0.6, 'snaremic': 0.3}
PIECES = {
    'kick': (r'^kick_snoff_vl(?P<vel>\d+)(?:_rr\d)?$', CLOSE_KICK, 0.9),
    'snare': (r'^snare_center_vl(?P<vel>\d+)(?:_rr\d)?$', CLOSE_SNARE, 0.9),
    'rim': (r'^snare_crossstick_vl(?P<vel>\d+)(?:_rr\d)?$', CLOSE_SNARE, 0.4),
    'hat': (r'^hh_closed_vl(?P<vel>\d+)(?:_rr\d)?$', OVER, 0.5),
    'open': (r'^hh_open_vl(?P<vel>\d+)(?:_rr\d)?$', OVER, 1.4),
    'tomhi': (r'^htom_center_vl(?P<vel>\d+)$', TOMS, 1.4),
    'tomlo': (r'^ltom_center_vl(?P<vel>\d+)$', TOMS, 1.6),
    'ride': (r'^ride_ride_vl(?P<vel>\d+)(?:_rr\d)?$', OVER, 2.5),
    'crash': (r'^crash_crash_vl(?P<vel>\d+)(?:_rr\d)?$', OVER, 3.0),
}
KITS = {
    'kit-studio': dict(mics=None, credit=VDC + ': close and overhead microphones'),
    'kit-lofi': dict(mics={'lofi': 1}, credit=VDC + ': its lo-fi microphone'),
}

def build_kit(name, cfg, libs, layers=4, rr=3):
    base = libs / VD
    out = OUT / name; out.mkdir(parents=True, exist_ok=True)
    for f in out.glob('*.flac'): f.unlink()
    zones, total = [], 0
    for piece, (pat, mics, secs) in PIECES.items():
        mics = cfg['mics'] or mics
        ref = next(iter(mics))
        rx = re.compile(pat)
        found = []
        for p in sorted(base.glob(f'{ref}/*/{ref}_*.flac')):
            m = rx.search(p.name[len(ref) + 1:-5])
            if m: found.append((int(m['vel']), p.name[len(ref) + 1:]))
        if not found:
            print(f'{name}/{piece}: nothing matched'); continue
        found.sort()
        nb = min(layers, len(found))
        bands = [found[round(i * len(found) / nb):round((i + 1) * len(found) / nb)] for i in range(nb)]
        keep = bands
        hits = []
        for vi, band in enumerate(bands):
            for ri, (_, stem) in enumerate(band[::-1][:rr]):
                mix = None
                for mic, w in mics.items():
                    f = next(base.glob(f'{mic}/*/{mic}_{stem}'), None)
                    if f is None: continue
                    x = load(f) * w
                    mix = x if mix is None else (np.pad(mix, (0, max(0, len(x) - len(mix)))) + np.pad(x, (0, max(0, len(mix) - len(x)))))
                hits.append((vi, ri, trim(mix, secs, False)))
        peak = max(np.abs(x).max() for _, _, x in hits) or 1
        for vi, ri, x in hits:
            x *= 10 ** (-1 / 20) / peak
            fn = f'{piece}-{vi}{"abcdefgh"[ri]}.flac'
            sf.write(out / fn, x, SR, subtype='PCM_16', format='FLAC')
            zones.append(dict(piece=piece, vel=vi, layers=len(keep), file=fn)); total += (out / fn).stat().st_size
    (out / 'manifest.json').write_text(json.dumps(dict(name=name, sampleRate=SR, kind='hits', credit=cfg['credit'], zones=zones), indent=1))
    print(f'{name}: {len(zones)} hits, {total // 1024} KB')
    return total

# ---- the choir: VocalSet (Wilkins, Seetharaman, Wahl and Pardo, ISMIR 2018; CC BY 4.0) ---------------------------
# Twenty singers (nine women, eleven men) each hold three notes on a vowel, softly (pp) and strongly (forte). A choir
# note here is several of them on the same pitch: each singer's steady middle, tuned to the note (a few cents), the
# entries a few tens of milliseconds apart, summed, then looped. Two layers (pp, forte), one set per vowel.
VOCALSET = 'vocalset/data_by_vowel'
VSC = 'VocalSet (Wilkins, Seetharaman, Wahl and Pardo, 2018; CC BY 4.0), its long tones'
CHOIRS = {'choir-ah': 'a', 'choir-oh': 'o', 'choir-oo': 'u'}
ANCHORS = [48, 60, 65, 72, 77]                         # (what the long tones ask for: C3 C4 F4 for the men, C4 C5 F5 the women)

def segments(x, min_secs=0.9):
    """The held notes of a long-tone take: runs of 50 ms frames within 30 dB of its peak, at least min_secs."""
    hop = SR // 20
    e = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2)) for i in range(0, len(x) - hop, hop)])
    on = e > e.max() * 10 ** (-30 / 20)
    runs, i = [], 0
    while i < len(on):
        if not on[i]: i += 1; continue
        j = i
        while j < len(on) and on[j]: j += 1
        if (j - i) * hop >= min_secs * SR: runs.append((i * hop, j * hop))
        i = j
    return runs

def retune(x, cents):
    if abs(cents) < 0.5: return x
    from fractions import Fraction
    r = Fraction(2 ** (cents / 1200)).limit_denominator(2000)        # (a playback-rate change: up shortens)
    return resample_poly(x, r.denominator, r.numerator).astype('float32')

def build_choir(name, vowel, libs, per_note=5, secs=3.0):
    rng = np.random.default_rng(7)
    held = {}                                           # (note, layer) -> [(singer, tuned steady part)]
    for f in sorted((libs / VOCALSET / vowel).glob(f'*_long_*_{vowel}.wav')):
        singer, _, dyn = f.stem.split('_')[:3]
        layer = 0 if dyn == 'pp' else 1
        x = load(f)
        for a, b in segments(x):
            s0 = a + int(0.3 * SR); part = x[s0:min(b - int(0.15 * SR), s0 + int(secs * SR))]
            if len(part) < int(0.8 * SR): continue
            f0 = pitch(np.concatenate([np.zeros(SR // 1000 + 1), part, np.zeros(SR // 2)]))
            if not f0: continue
            m = 69 + 12 * math.log2(f0 / 440); note = min(ANCHORS, key=lambda a: abs(a - m))
            if abs(m - note) > 1.2: continue                  # (nowhere near what was asked: not a take to trust)
            held.setdefault((note, layer), []).append((singer, retune(part, -100 * (m - note))))
    out = OUT / name; out.mkdir(parents=True, exist_ok=True)
    for f in out.glob('*.flac'): f.unlink()
    zones, total = [], 0
    count = lambda n, l: len({s for s, _ in held.get((n, l), [])})
    notes = sorted({n for n, _ in held if count(n, 0) + count(n, 1) >= 4})
    for n in notes:                                     # (a layer short of singers borrows the other's)
        for l in (0, 1):
            if count(n, l) < 2: held[(n, l)] = held.get((n, l), []) + held.get((n, 1 - l), [])
    mixes = []
    for note in notes:
        for layer in (0, 1):
            singers = {}
            for s, part in held[(note, layer)]: singers.setdefault(s, part)
            pick = list(singers.items())[:per_note]
            n = min(len(p) for _, p in pick) + int(0.05 * SR)
            mix = np.zeros(n, dtype='float32')
            for _, p in pick:
                d = int(rng.uniform(0, 0.04) * SR); seg = p[:n - d]
                seg = seg / (np.sqrt(np.mean(seg ** 2)) + 1e-9)         # (each singer as loud as the others)
                mix[d:d + len(seg)] += seg * rng.uniform(0.8, 1.0)
            f = int(0.1 * SR); mix[:f] *= np.linspace(0, 1, f, dtype='float32') ** 2   # (the entry: the voice's attack is the player's envelope)
            y, ls, le = make_loop(np.concatenate([np.zeros(SR // 1000, dtype='float32'), mix]), 440 * 2 ** ((note - 69) / 12))
            mixes.append((dict(note=note, vel=layer, tune=0.0, loopStart=round(ls / SR, 5), loopEnd=round(le / SR, 5), singers=len(pick)), y))
    if not mixes:
        print(f'{name}: no notes'); return 0
    # the forte layer as loud across the range; pp keeping its distance below; the set peaking at -1 dBFS
    rms = lambda y: float(np.sqrt(np.mean(y ** 2))) + 1e-9
    top = {z['note']: rms(y) for z, y in mixes if z['vel'] == 1}; med = float(np.median(list(top.values())))
    for z, y in mixes: y *= med / top[z['note']] * (0.5 if z['vel'] == 0 else 1)   # (pp: 6 dB under forte)
    peak = max(np.abs(y).max() for _, y in mixes)
    for z, y in mixes:
        y *= 10 ** (-1 / 20) / peak
        fn = f"{z['note']}{'ab'[z['vel']]}.flac"
        sf.write(out / fn, y, SR, subtype='PCM_16', format='FLAC')
        z['file'] = fn; zones.append(z); total += (out / fn).stat().st_size
    (out / 'manifest.json').write_text(json.dumps(dict(name=name, sampleRate=SR, layers=2, loop=True, credit=VSC, zones=zones), indent=1))
    print(f'{name}: notes {notes}, {len(zones)} zones, {total // 1024} KB')
    return total

if __name__ == '__main__':
    libs = Path(sys.argv[1]).expanduser()
    names = sys.argv[2:] or list(INSTRUMENTS) + list(HITS) + list(KITS) + list(CHOIRS)
    def one(n):
        if n in INSTRUMENTS: return build(n, INSTRUMENTS[n], libs)
        if n in HITS: return build_hits(n, HITS[n], libs)
        if n in CHOIRS: return build_choir(n, CHOIRS[n], libs)
        return build_kit(n, KITS[n], libs)
    total = sum(one(n) or 0 for n in names)
    print(f'total {total // 1048576} MB')
