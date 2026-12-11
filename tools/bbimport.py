#!/usr/bin/env python3
"""Make a BeatBoxed song folder from a Suno song: a full mix plus up to 12 stems (SONGS.md, "Importing").

    .venv/bin/python tools/bbimport.py ~/fm1/voice-refs/suno/mountain-king mountain-king

What it does, in order (each step can be overridden in the source folder's import.json, see SONGS.md):
  1. reads every audio file there and tells the stems apart by their names (Suno's: Drums, Bass, Synth ...)
  2. finds the tempo and the beat grid (librosa's beat tracker): the offset of beat 0 and the BPM changes
     (Suno's MIDI, where it came along, gives the tempo hint)
  3. groups every stem into a fullness tier (vocals too: they always play and are never charted)
  4. turns each instrumental stem a chart can follow into notes with Spotify's Basic Pitch, checked against
     Suno's MIDI of the same stem where there is one (the drums: their hits)
  5. finds the key (the scale the notes are laid on the keys by)
  6. measures where the music sweeps (for the knob turns) and finds the sections
  7. mixes each tier's stems together and encodes them to Opus
  8. credits it: the classics their composer; David's originals no one (no artist, no credit line)
  9. writes song.json and analysis/source.json, then tools/make-charts.mjs picks which stem each level follows
     in each section and makes the four charts (charts edited by hand are kept unless --force-charts)
"""
import argparse, json, os, re, subprocess, sys, tempfile, warnings
import numpy as np

warnings.filterwarnings('ignore')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_EXT = ('.wav', '.mp3', '.flac', '.ogg', '.m4a', '.aiff', '.aif', '.opus')
SR = 22050          # analysis rate
HOP = 128           # analysis hop (5.8 ms): the beat grid's resolution before fitting

# Suno's stem names -> a category (and the lead's own names)
CATEGORIES = [
    ('lead', r'\blead\b|melody'), ('backing vocals', r'backing'), ('vocals', r'vocal|voice|vox'),
    ('drums', r'drum'), ('bass', r'bass'), ('guitar', r'guitar'), ('keyboard', r'key|piano|organ'),
    ('percussion', r'perc'), ('strings', r'string'), ('synth', r'synth'), ('fx', r'\bfx\b|effect'),
    ('brass', r'brass|horn|trumpet'), ('woodwinds', r'wood|flute|reed|sax'),
    ('mix', r'full|mix|master|instrumental|song'),
]
# Which tier each kind of stem goes in when import.json doesn't say: the core keeps the harmony and the pulse
# (the music never goes thin to nothing), tier 2 the beat, tier 3 the parts, full the ear candy.
TIER_OF = {'lead': 'tier3', 'bass': 'core', 'keyboard': 'core', 'strings': 'core', 'drums': 'tier2', 'percussion': 'tier2',
           'synth': 'tier3', 'guitar': 'tier3', 'brass': 'tier3', 'woodwinds': 'tier3', 'vocals': 'tier3',
           'backing vocals': 'full', 'fx': 'full', 'other': 'tier3'}
KEY_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']


def say(*a):
    print(*a, flush=True)


def category(name):
    n = name.lower()
    for cat, rx in CATEGORIES:
        if re.search(rx, n):
            return cat
    return 'other'


def load(path, sr=SR, mono=True):
    import librosa
    y, _ = librosa.load(path, sr=sr, mono=mono)
    return y


# ------------------------------------------------------------------------------------------- the beat grid ---
def _segs(bpms):
    """[(beat, bpm, sec)] for a list of [{beat, bpm}], seconds counted from beat 0 (as js/song.js tempoMap)."""
    lst = sorted(bpms, key=lambda b: b['beat'])
    if lst[0]['beat'] > 0:
        lst.insert(0, {'beat': 0, 'bpm': lst[0]['bpm']})
    segs, sec = [], 0.0
    for i, b in enumerate(lst):
        segs.append((b['beat'], b['bpm'], sec))
        if i + 1 < len(lst):
            sec += (lst[i + 1]['beat'] - b['beat']) * 60 / b['bpm']
    return segs


def tempo_map_secs(bpms, beat):
    """Seconds from beat 0 at `beat`."""
    segs = _segs(bpms)
    g = segs[0]
    for s in segs:
        if s[0] <= beat:
            g = s
    return g[2] + (beat - g[0]) * 60 / g[1]


def secs_to_beat(bpms, s):
    """The beat at `s` seconds from beat 0 (the inverse of tempo_map_secs)."""
    segs = _segs(bpms)
    g = segs[0]
    for seg in segs:
        if seg[2] <= s:
            g = seg
    return g[0] + (s - g[2]) * g[1] / 60


def clean_beats(t):
    """Beat times with the tracker's slips mended: a skipped beat filled in, a doubled one dropped."""
    t = list(t)
    out = [t[0]]
    for x in t[1:]:
        recent = np.diff(out[-9:]) if len(out) > 2 else np.diff(t[:9])
        med = float(np.median(recent)) if len(recent) else x - out[-1]
        d = x - out[-1]
        if d < 0.6 * med:
            continue
        k = int(round(d / med))
        if k >= 2 and abs(d / k - med) < 0.15 * med:
            out += [out[-1] + d * j / k for j in range(1, k)]
        out.append(x)
    return np.array(out)


def fit_grid(beats, hint=None):
    """Fit a tempo map to beat times: one steady tempo if it fits within ~12 ms, else a tempo for each bar.
    Returns (bpm list from the first beat, time of the first beat, rms error s, max error s)."""
    n = len(beats)
    i = np.arange(n)
    a, b = np.polyfit(i, beats, 1)                       # time = a*i + b
    resid = beats - (a * i + b)
    rms = float(np.sqrt(np.mean(resid ** 2)))
    if rms < 0.012 and not (hint and hint.get('changes')):
        bpm = 60 / a
        # the roundest tempo that still fits (Suno and most producers use whole BPMs): whole, half, tenth, hundredth
        for cand in (round(bpm), round(bpm * 2) / 2, round(bpm, 1), round(bpm, 2)):
            spb = 60 / cand
            off = float(np.mean(beats - i * spb))
            dev = beats - (off + i * spb)
            off += (dev.max() + dev.min()) / 2          # (centred, so the worst beat is as close as it can be)
            r = float(np.sqrt(np.mean((beats - (off + i * spb)) ** 2)))
            if np.max(np.abs(beats - (off + i * spb))) <= 0.012:
                break
        err = float(np.max(np.abs(beats - (off + i * 60 / cand))))
        return [{'beat': 0, 'bpm': float(cand)}], off, r, err
    # a changing tempo: a bpm for each 4 beats, from the beats' own spacing (each segment's tempo fitted to its beats),
    # neighbours within 0.25 bpm merged
    bpms = []
    for s in range(0, n - 1, 4):
        e = min(n - 1, s + 4)
        seg = beats[s:e + 1]
        k = np.arange(len(seg))
        slope = np.polyfit(k, seg, 1)[0] if len(seg) > 2 else seg[-1] - seg[0]
        bpm = round(60 / slope, 2)
        if bpms and abs(bpms[-1]['bpm'] - bpm) < 0.25:
            continue
        bpms.append({'beat': s, 'bpm': bpm})
    # the grid it gives, anchored on the first beat's best fit
    grid = np.array([tempo_map_secs(bpms, j) for j in range(n)])
    off = float(np.median(beats - grid))
    resid = beats - (off + grid)
    return bpms, off, float(np.sqrt(np.mean(resid ** 2))), float(np.max(np.abs(resid)))


def steady_search(oenv, fps, t0, span=2.5):
    """The steady tempo (within `span` BPM of t0, to 0.01) and phase that put the most onset energy on the beats."""
    t = np.arange(len(oenv)) / fps
    w = np.maximum(0, oenv - np.median(oenv))
    best = None
    for bpm in (np.arange(t0 - span, t0 + span, 0.01) if span >= 0.01 else [t0]):
        spb = 60 / bpm
        h = np.bincount(((t % spb) / spb * 240).astype(int) % 240, weights=w, minlength=240)
        h = h + np.roll(h, 1) + np.roll(h, -1)
        i = int(np.argmax(h))
        if best is None or h[i] > best[0]:
            best = (h[i], bpm, (i + 0.5) / 240 * spb)
    return best[1], best[2]


def local_shifts(oenv, fps, times, win=16):
    """For each stretch of `win` beats of a grid: how far (s) the onsets sit from it there, and how clearly."""
    out = []
    shifts = np.arange(-0.07, 0.0701, 0.002)
    for s in range(0, len(times) - win + 1, win // 2):
        tt = times[s:s + win]
        sc = [np.mean(np.interp((tt + d) * fps, np.arange(len(oenv)), oenv)) for d in shifts]
        i = int(np.argmax(sc))
        out.append((float(np.mean(tt)), float(shifts[i]), float(sc[i] / (np.mean(sc) + 1e-9))))
    return out


def refine_attacks(path, times):
    """Sample-accurate: the median distance from each grid beat to the drum attack that starts there (attacks
    begin sharply, while onset detectors peak some milliseconds late). None if too few clean attacks."""
    import soundfile as sf
    y, sr = sf.read(path, always_2d=True)
    y = np.abs(y).max(axis=1)
    devs = []
    for tt in times:
        a, b = int((tt - 0.04) * sr), int((tt + 0.06) * sr)
        if a < int(0.05 * sr) or b > len(y):
            continue
        seg = y[a:b]
        if seg.max() < 0.05 or y[a - int(0.05 * sr):a].max() > 0.5 * seg.max():
            continue
        devs.append((a + int(np.argmax(seg > seg.max() / 3))) / sr - tt)
    return (float(np.median(devs)), len(devs)) if len(devs) >= 12 else (None, len(devs))


def find_grid(ybeat, ykick, yharm, attack_path, hint):
    """The beat grid: (bpms from beat 0, offset of beat 0 in s, beats a bar, report)."""
    import librosa
    import scipy.ndimage as ndi
    fps = SR / HOP
    oenv = librosa.onset.onset_strength(y=ybeat, sr=SR, hop_length=HOP)
    t0 = float(librosa.feature.tempo(onset_envelope=oenv, sr=SR, hop_length=HOP, start_bpm=hint.get('bpm', 120))[0])
    if 'bpm' in hint:
        t0 = float(hint['bpm'])
    else:
        while t0 < 85: t0 *= 2          # (a half-time beat: dubstep's 70 is 140)
        while t0 > 190: t0 /= 2
    bpm, phase = steady_search(oenv, fps, t0)
    locked = False
    if hint.get('midiOnsets') is not None and len(hint['midiOnsets']) > 64:
        # a MIDI with no beat map (Mureka's) still has its drum hits at their true times: over a whole song they
        # pin the tempo to a few hundredths of a BPM, closer than the audio's onsets can
        mt = np.asarray(hint['midiOnsets'])
        cands = np.arange(bpm - 1, bpm + 1, 0.005)
        c = np.array([abs(np.exp(2j * np.pi * mt * b / 60).mean()) for b in cands])
        if c.max() > 4 / np.sqrt(len(mt)):          # (noise sits near 1/sqrt(hits): ~0.04 for 600)
            bpm = float(cands[int(np.argmax(c))])
            # and the phase: where the hits gather in the beat (the onsets then true it up, within 70 ms)
            phase = float(np.angle(np.exp(2j * np.pi * mt * bpm / 60).mean()) / (2 * np.pi) * 60 / bpm) % (60 / bpm)
            locked = True
    spb = 60 / bpm
    secs = len(ybeat) / SR
    grid = np.arange(phase, secs, spb)
    sh = local_shifts(oenv, fps, grid)
    clear = [x for x in sh if x[2] > 1.15] or sh
    spread = (np.percentile([x[1] for x in clear], 90) - np.percentile([x[1] for x in clear], 10)) if clear else 0
    mode = 'steady'
    if hint.get('steady') or (spread < 0.03 and not hint.get('changes')):
        # (a steady tempo, known or measured: a made song (Mureka) never drifts, so the tracker is not asked)
        # steady: the stretches' shifts, fitted with a line, true the tempo and phase up
        if locked and clear:                 # (the tempo is the MIDI's: the onsets only true the phase up)
            grid = grid + float(np.median([x[1] for x in clear]))
        elif len(clear) >= 3:
            a, b = np.polyfit([x[0] for x in clear], [x[1] for x in clear], 1)
            grid = grid + (a * grid + b)
        beats = grid
    else:
        # the tempo moves: librosa's tracker with a tempo curve, each beat moved onto its onset
        mode = 'changing'
        curve = librosa.feature.tempo(onset_envelope=oenv, sr=SR, hop_length=HOP, aggregate=None, start_bpm=t0, std_bpm=1.0, ac_size=8.0)
        curve = ndi.median_filter(curve, size=int(8 * fps) | 1)
        curve = curve * 2 ** np.round(np.log2(t0 / np.median(curve)))
        _, beats = librosa.beat.beat_track(onset_envelope=oenv, sr=SR, hop_length=HOP, units='time', tightness=300, bpm=curve, trim=False)
        snapped = []
        for b in beats:
            f0, f1 = int((b - 0.035) * fps), int((b + 0.035) * fps)
            if f0 >= 0 and f1 < len(oenv):
                b = (f0 + int(np.argmax(oenv[f0:f1]))) / fps
            snapped.append(b)
        # where the drums rest (an intro, a break) the tracker guesses: those beats go, and clean_beats fills the
        # gap evenly from the beats either side
        rms = librosa.feature.rms(y=ybeat, frame_length=2048, hop_length=HOP)[0]
        loud = np.percentile(rms, 90)
        keep = [b for b in snapped if rms[min(len(rms) - 1, int(b * fps))] > 0.08 * loud]
        beats = clean_beats(np.array(keep if len(keep) >= 16 else snapped))
    bpms, first, rms, err = fit_grid(np.asarray(beats), {**hint, 'changes': mode == 'changing'})
    n = int(secs / (60 / bpms[0]['bpm'])) + 8
    # the downbeat: of the beats of a bar, the one where the kick lands and the harmony moves most
    bpb = int(hint.get('beatsPerBar', 4))
    kenv = librosa.onset.onset_strength(y=ykick, sr=SR, hop_length=HOP, fmax=160, n_mels=32)
    chroma = librosa.feature.chroma_cqt(y=yharm, sr=SR, hop_length=HOP * 4)
    nov = np.r_[0, np.sum(np.abs(np.diff(chroma, axis=1)), axis=0)]
    nov = nov / (nov.mean() + 1e-9) * kenv.mean()
    score = np.zeros(bpb)
    for j in range(n):
        t = first + tempo_map_secs(bpms, j)
        f = int(t * fps)
        if 0 <= f < len(kenv) - 3:
            score[j % bpb] += kenv[max(0, f - 2):f + 3].max()
        f4 = int(t * fps / 4)
        if 0 <= f4 < len(nov) - 2:
            score[j % bpb] += nov[max(0, f4 - 1):f4 + 2].max()
    phase = int(hint['downbeat']) % bpb if 'downbeat' in hint else int(np.argmax(score))
    # the onsets peak late: the drum attacks give beat 0 to the sample
    shift, clean = refine_attacks(attack_path, [first + tempo_map_secs(bpms, j) for j in range(n)]) if attack_path else (None, 0)
    if shift is not None and -0.06 < shift < 0.015:   # (attacks start before the onset peak: a later "attack" is something else)
        first += shift
    # beat 0: the first downbeat at or after the audio's start (the grid carried back to before the first tracked beat)
    spb0 = 60 / bpms[0]['bpm']
    k = phase
    while first + (k - bpb) * spb0 >= -1e-3 and k - bpb >= -10000:
        k -= bpb
    # the bpm list counted from the new beat 0 (beat k of the tracked beats): the tempo in force there, then the rest
    shifted = [{'beat': round(b['beat'] - k, 4), 'bpm': b['bpm']} for b in bpms]
    before = [b for b in shifted if b['beat'] <= 0]
    lst = [{'beat': 0, 'bpm': (before[-1] if before else shifted[0])['bpm']}] + [b for b in shifted if b['beat'] > 0]
    offset = first + tempo_map_secs(bpms, k) if k >= 0 else first + k * spb0
    report = {'mode': mode, 'fitRmsMs': round(rms * 1000, 1), 'fitMaxMs': round(err * 1000, 1), 'attackShiftMs': None if shift is None else round(shift * 1000, 1),
              'cleanAttacks': clean, 'downbeatScores': [round(float(x), 2) for x in score], 'downbeat': phase}
    return lst, round(float(offset), 4), bpb, report


# --------------------------------------------------------------------------------------------------- the key ---
def find_key(y, notes=()):
    """Krumhansl-Schmuckler on the harmony's chroma and the lead's notes (by length), the lead counting double:
    the key is what the melody's notes are laid on the keys by."""
    import librosa
    chroma = librosa.feature.chroma_cqt(y=librosa.effects.harmonic(y), sr=SR).sum(axis=1)
    chroma = chroma / (chroma.sum() + 1e-9)
    if len(notes):
        lead = np.zeros(12)
        for s, e, p, *_ in notes:
            lead[p % 12] += e - s
        chroma = chroma + 2 * lead / (lead.sum() + 1e-9)
    major = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
    minor = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
    # the key also has to lay the melody on white keys: a scale that holds more of the lead's notes wins
    # (a minor tune with a raised seventh is "harmonic minor", which keeps its leading tone white)
    scales = {'major': (major, [0, 2, 4, 5, 7, 9, 11]), 'minor': (minor, [0, 2, 3, 5, 7, 8, 10]),
              'harmonic minor': (minor, [0, 2, 3, 5, 7, 8, 11])}
    fitw = lead / (lead.sum() + 1e-9) if len(notes) else None
    best = None
    for r in range(12):
        for mode, (prof, iv) in scales.items():
            c = np.corrcoef(np.roll(prof, r), chroma)[0, 1]
            if fitw is not None:
                c += 1.5 * sum(fitw[(r + i) % 12] for i in iv)
            if best is None or c > best[0] + 1e-9:
                best = (c, f'{KEY_NAMES[r]} {mode}')
    return best[1]


# -------------------------------------------------------------------------------------------------- the lead ---
def lead_notes(path, lo=None, hi=None):
    """The lead stem as notes (Basic Pitch), made one at a time: overlapping notes keep the strongest."""
    from basic_pitch.inference import predict
    import contextlib, io
    with contextlib.redirect_stdout(io.StringIO()):
        _, _, events = predict(path, onset_threshold=0.5, frame_threshold=0.3, minimum_note_length=70,
                               minimum_frequency=lo, maximum_frequency=hi, melodia_trick=True)
    ev = sorted(([float(s), float(e), int(p), float(a)] for s, e, p, a, *_ in events), key=lambda x: (x[0], -x[3]))
    out = []
    for s, e, p, a in ev:
        if out and s < out[-1][1] - 0.03:                 # overlaps the last kept note
            last = out[-1]
            if s - last[0] < 0.045:                       # (the same onset: a chord or a ghost; keep the stronger)
                if a * (e - s) > last[3] * (last[1] - last[0]):
                    out[-1] = [last[0], e, p, a]
                continue
            if a < 0.6 * last[3] and e <= last[1]:        # (a quiet note inside a long one: its echo)
                continue
            last[1] = s                                   # (a new note cuts the old one short)
        out.append([s, e, p, a])
    out = [n for n in out if n[1] - n[0] >= 0.05]
    # how sharp each note's attack is in the lead stem (spectral flux at its start, against the stem's usual): a
    # held note's wobble or vibrato reads as a new note to Basic Pitch, but has no attack
    import librosa
    y = load(path)
    oenv = librosa.onset.onset_strength(y=y, sr=SR, hop_length=HOP)
    ref = np.median(oenv[oenv > np.percentile(oenv, 50)]) + 1e-9
    fps = SR / HOP
    for n in out:
        f0, f1 = max(0, int((n[0] - 0.03) * fps)), int((n[0] + 0.05) * fps) + 1
        n.append(round(float(oenv[f0:f1].max() / ref) if f1 > f0 and f0 < len(oenv) else 0.0, 2))
    return out


# ----------------------------------------------------------------------------------- per-beat measurements ---
def per_beat(y, bpms, offset, total_beats):
    """For each beat from 0: the loudness (dB) and the brightness (log2 of the spectral centroid)."""
    import librosa
    S = np.abs(librosa.stft(y, n_fft=2048, hop_length=512))
    cent = librosa.feature.spectral_centroid(S=S, sr=SR)[0]
    rms = librosa.feature.rms(S=S)[0]
    fps = SR / 512
    loud, bright = [], []
    for b in range(int(total_beats) + 1):
        t0 = offset + tempo_map_secs(bpms, b)
        t1 = offset + tempo_map_secs(bpms, b + 1)
        f0, f1 = int(t0 * fps), max(int(t0 * fps) + 1, int(t1 * fps))
        seg = slice(max(0, f0), max(1, min(len(rms), f1)))
        r = float(np.mean(rms[seg])) if f0 < len(rms) else 0.0
        c = float(np.median(cent[seg])) if f0 < len(cent) else 0.0
        loud.append(round(20 * np.log10(r + 1e-6), 1))
        bright.append(round(float(np.log2(max(c, 20.0))), 3))
    return loud, bright


# ------------------------------------------------------------------------------------------------ encoding ---
def mixdown(paths, gains, length):
    """Stems summed into one stereo array at 48 kHz."""
    import librosa
    acc = np.zeros((length, 2), dtype=np.float32)
    for p, g in zip(paths, gains):
        y, _ = librosa.load(p, sr=48000, mono=False)
        if y.ndim == 1:
            y = np.vstack([y, y])
        y = y.T[:length]
        acc[:len(y)] += y * g
    return acc


def encode(wav, out, kbps):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-c:a', 'libopus', '-b:a', f'{kbps}k', '-vbr', 'on',
                    '-application', 'audio', out], check=True)


# -------------------------------------------------------------------------------- the stems a chart can follow ---
MELODIC = ('lead', 'synth', 'keyboard', 'guitar', 'brass', 'woodwinds', 'strings', 'bass', 'other')   # (never vocals: they always play)
GM_DRUM = {35: 'kick', 36: 'kick', 37: 'snare', 38: 'snare', 39: 'snare', 40: 'snare', 42: 'hat', 44: 'hat', 46: 'hat',
           41: 'tom', 43: 'tom', 45: 'tom', 47: 'tom', 48: 'tom', 50: 'tom', 49: 'cymbal', 51: 'cymbal', 52: 'cymbal',
           53: 'cymbal', 55: 'cymbal', 57: 'cymbal', 59: 'cymbal'}


def onset_env(path):
    """A stem's onset strength (librosa), and a function: how sharp the attack at a time is, against the stem's usual."""
    import librosa
    y = load(path)
    oenv = librosa.onset.onset_strength(y=y, sr=SR, hop_length=HOP)
    ref = np.median(oenv[oenv > np.percentile(oenv, 50)]) + 1e-9
    fps = SR / HOP

    def attack_at(t):
        f0, f1 = max(0, int((t - 0.03) * fps)), int((t + 0.05) * fps) + 1
        return round(float(oenv[f0:f1].max() / ref), 2) if f1 > f0 and f0 < len(oenv) else 0.0
    return y, oenv, attack_at


def read_midi(path):
    """Suno's MIDI of a stem: its tempo map's mean BPM and its notes [start s, end s, pitch, velocity, channel]."""
    import mido
    m = mido.MidiFile(path)
    tpb = m.ticks_per_beat
    tempos, raw = [], []
    for tr in m.tracks:
        tick, on = 0, {}
        for msg in tr:
            tick += msg.time
            if msg.type == 'set_tempo':
                tempos.append((tick, msg.tempo))
            elif msg.type == 'note_on' and msg.velocity > 0:
                on.setdefault((msg.channel, msg.note), []).append((tick, msg.velocity))
            elif msg.type in ('note_off', 'note_on'):
                k = (msg.channel, msg.note)
                if on.get(k):
                    t0, v = on[k].pop(0)
                    raw.append((t0, tick, msg.note, v, msg.channel))
    tempos = sorted(set(tempos)) or [(0, 500000)]
    if tempos[0][0] > 0:
        tempos.insert(0, (0, 500000))
    starts, sec = [], 0.0
    for i, (tk, tp) in enumerate(tempos):
        starts.append(sec)
        if i + 1 < len(tempos):
            sec += (tempos[i + 1][0] - tk) / tpb * tp / 1e6
    ticks = [t for t, _ in tempos]

    def to_sec(tick):
        import bisect
        i = max(0, bisect.bisect_right(ticks, tick) - 1)
        return starts[i] + (tick - ticks[i]) / tpb * tempos[i][1] / 1e6
    notes = sorted([to_sec(a), to_sec(b), p, v, ch] for a, b, p, v, ch in raw)
    span = to_sec(ticks[-1] + tpb) - 0
    beats = (ticks[-1] + tpb) / tpb
    # (one tempo for the whole file is a placeholder, not beat tracking: Mureka writes a flat 120 BPM)
    return {'bpm': round(60 * beats / span, 3) if span > 0 else None, 'notes': notes, 'beatMap': len(tempos) > 2}


def midi_for(src, stem_name, cat):
    """The MIDI that goes with a stem: the same name with .mid, else <kind>.mid (lead.mid, bass.mid ...)."""
    for f in os.listdir(src):
        base, ext = os.path.splitext(f)
        if ext.lower() in ('.mid', '.midi') and (base == stem_name or base.lower() == cat or base.lower() == stem_name.lower()):
            return os.path.join(src, f)
    return None


def compare_midi(notes, mid, attack_at):
    """Basic Pitch's notes against Suno's MIDI of the same stem, as two opinions. Each note gets src: 'both' (they
    agree), 'audio' (Basic Pitch only) or 'pitch' (both hear a note, at different pitches: mp is the MIDI's). A
    MIDI note Basic Pitch missed comes in as src 'midi' if the audio has an attack there."""
    import bisect
    ms = [m[0] for m in mid]
    used = set()
    for n in notes:
        s, p = n[0], n[2]
        i0, i1 = bisect.bisect_left(ms, s - 0.07), bisect.bisect_right(ms, s + 0.07)
        near = list(range(i0, i1))
        if not near:
            n.append('audio'); n.append(None)
            continue
        same = [i for i in near if mid[i][2] % 12 == p % 12]
        if same:
            used.add(min(same, key=lambda i: abs(ms[i] - s)))
            n.append('both'); n.append(None)
        else:
            i = min(near, key=lambda i: (abs(mid[i][2] - p), abs(ms[i] - s)))
            used.add(i)
            n.append('pitch'); n.append(int(mid[i][2]))
    bp = [n[0] for n in notes]
    vels = sorted(m[3] for m in mid)
    vmin = vels[len(vels) // 3] if vels else 0
    extra, last = [], -1.0
    for i, (s, e, p, v, ch) in enumerate(mid):
        if i in used or v < vmin or s - last < 0.045:
            continue
        j = bisect.bisect_left(bp, s - 0.07)
        if j < len(bp) and abs(bp[j] - s) < 0.07:
            continue
        atk = attack_at(s)
        if atk < 1.1:
            continue
        extra.append([s, e, int(p), round(v / 127, 3), atk, 'midi', None])
        last = s
    return sorted(notes + extra, key=lambda n: n[0])


def drum_notes(path, mid):
    """A drum stem as hits: kick, snare, hat, tom or cymbal. From its MIDI where there is one (each hit checked
    against the audio's attacks), else from the audio's onsets, told apart by where their energy sits."""
    import librosa
    y, oenv, attack_at = onset_env(path)
    out = []
    if mid:
        last = {}
        for s, e, p, v, ch in mid:
            kind = GM_DRUM.get(int(p)) or ('kick' if p < 37 else 'tom' if p < 49 else 'cymbal')
            if s - last.get(kind, -1) < 0.06:
                continue
            last[kind] = s
            atk = attack_at(s)
            out.append([s, s + 0.1, None, round(v / 127, 3), atk, 'both' if atk >= 1.1 else 'midi', kind])
        return out
    on = librosa.onset.onset_detect(onset_envelope=oenv, sr=SR, hop_length=HOP, units='time', backtrack=False)
    S = np.abs(librosa.stft(y, n_fft=1024, hop_length=HOP))
    freqs = librosa.fft_frequencies(sr=SR, n_fft=1024)
    lo, mid_b, hi = freqs < 150, (freqs >= 150) & (freqs < 2500), freqs >= 5000
    for t in on:
        f = min(S.shape[1] - 1, int(t * SR / HOP) + 1)
        col = S[:, f]
        e = [col[lo].sum(), col[mid_b].sum() * 0.6, col[hi].sum() * 1.5]
        kind = ('kick', 'snare', 'hat')[int(np.argmax(e))]
        atk = attack_at(t)
        out.append([float(t), float(t) + 0.1, None, round(min(1.0, atk / 4), 3), atk, 'audio', kind])
    return out


def envelope(y, rate=50):
    """A stem's waveform for the editor: its peak level 50 times a second, 0-255, as base64."""
    import base64
    step = SR // rate
    n = len(y) // step
    pk = np.abs(y[:n * step]).reshape(n, step).max(axis=1)
    pk = pk / (pk.max() + 1e-9)
    return base64.b64encode((np.sqrt(pk) * 255).astype(np.uint8).tobytes()).decode()


def find_sections(y, bpms, offset, total_beats, bpb):
    """The song's sections, by where its sound changes (bar by bar: timbre, harmony, loudness), cut on four-bar
    lines and at least four bars long, named by loudness: the loudest parts chorus, the quietest break, a quiet
    start intro and a quiet end outro."""
    import librosa
    nbar = int(total_beats // bpb)
    if nbar < 8:
        return [{'beat': 0, 'name': 'song'}]
    S = librosa.feature.melspectrogram(y=y, sr=SR, hop_length=512)
    mf = librosa.feature.mfcc(S=librosa.power_to_db(S), n_mfcc=13)
    ch = librosa.feature.chroma_stft(y=y, sr=SR, hop_length=512)
    rms = librosa.feature.rms(y=y, hop_length=512)[0]
    fps = SR / 512
    feats, loud = [], []
    for b in range(nbar):
        t0, t1 = offset + tempo_map_secs(bpms, b * bpb), offset + tempo_map_secs(bpms, (b + 1) * bpb)
        f0 = max(0, int(t0 * fps)); f1 = max(f0 + 1, min(len(rms), int(t1 * fps)))
        r = float(rms[f0:f1].mean()) if f0 < len(rms) else 1e-6
        feats.append(np.r_[mf[:, f0:f1].mean(1) / 40, ch[:, f0:f1].mean(1), [np.log(r + 1e-6) / 2]])
        loud.append(r)
    F = np.nan_to_num(np.array(feats).T)
    k = max(2, min(14, round(nbar / 8)))
    bounds = librosa.segment.agglomerative(F, k)
    starts = sorted(set([0] + [int(round(b / 4) * 4) for b in bounds if b > 0]))
    starts = [s for s in starts if s < nbar]
    keep = [starts[0]]
    for s in starts[1:]:
        if s - keep[-1] >= 4:
            keep.append(s)
    if nbar - keep[-1] < 4 and len(keep) > 1:
        keep.pop()
    ends = keep[1:] + [nbar]
    lv = [float(np.mean(loud[a:b])) for a, b in zip(keep, ends)]
    q1, q3, med = np.percentile(lv, 25), np.percentile(lv, 75), np.median(lv)
    out = []
    for i, (a, l) in enumerate(zip(keep, lv)):
        name = 'chorus' if l >= q3 else 'break' if l <= q1 else 'verse'
        if i == 0 and l < med: name = 'intro'
        elif i == len(keep) - 1 and l < med and len(keep) > 2: name = 'outro'
        out.append({'beat': a * bpb, 'name': name})
    return out


KNOWN_CLASSICS = {   # (folder names that say a song is a classic: the composer for its credit)
    'mountain': 'Edvard Grieg', 'peer gynt': 'Edvard Grieg', 'nachtmusik': 'Wolfgang Amadeus Mozart',
    'bacchanale': 'Camille Saint-Saëns', 'samson': 'Camille Saint-Saëns', 'ode to joy': 'Ludwig van Beethoven',
    'fifth': 'Ludwig van Beethoven', 'canon': 'Johann Pachelbel', 'swan lake': 'Pyotr Ilyich Tchaikovsky',
    'toccata': 'Johann Sebastian Bach', 'entertainer': 'Scott Joplin', 'can-can': 'Jacques Offenbach',
    'can can': 'Jacques Offenbach', 'habanera': 'Georges Bizet', 'carmen': 'Georges Bizet', 'planets': 'Gustav Holst',
    'mars': 'Gustav Holst', 'bald mountain': 'Modest Mussorgsky', 'scheherazade': 'Nikolai Rimsky-Korsakov',
    'nimrod': 'Edward Elgar', 'greensleeves': 'Traditional', 'steamboat': 'The Leighton Brothers',
}


# ------------------------------------------------------------------------------------------------------ main ---
# ------------------------------------------------------------------------------------- splitting a full mix ---
SPLIT_NAMES = {'drums': 'Drums', 'bass': 'Bass', 'vocals': 'Vocals', 'guitar': 'Guitar', 'piano': 'Piano', 'other': 'Other'}


def split_mix(mix, model_name='htdemucs_6s'):
    """A song that came as one full mix (Mureka gives no stems): Demucs splits it into drums, bass, vocals, guitar,
    piano and other (htdemucs_6s; htdemucs gives four). The stems go into a cache in the worktree (git ignores it),
    named so the rest of the import treats them like Suno's, and are made again only when the mix changes."""
    st = os.stat(mix)
    cache = os.path.join(ROOT, '.stems-cache', f'{os.path.splitext(os.path.basename(mix))[0]}-{model_name}-{st.st_size}-{int(st.st_mtime)}')
    done = os.path.join(cache, 'done')
    if os.path.exists(done):
        say(f'the stems split from the mix earlier ({model_name}), from {cache}')
        return sorted(os.path.join(cache, f) for f in os.listdir(cache) if f.endswith('.wav'))
    try:
        import torch
        from demucs.pretrained import get_model
        from demucs.apply import apply_model
    except ImportError:
        sys.exit('This song is one full mix, and splitting it into stems needs Demucs, which is not installed in .venv '
                 '(SONGS.md, "The tools it needs"). Or put stems beside the mix.')
    import librosa
    import soundfile as sf
    say(f'splitting the full mix into stems with Demucs ({model_name}); a few minutes on the CPU')
    model = get_model(model_name)
    model.eval()
    y, _ = librosa.load(mix, sr=model.samplerate, mono=False)
    if y.ndim == 1:
        y = np.stack([y, y])
    wav = torch.from_numpy(y[:2].astype(np.float32))
    ref = wav.mean(0)
    mean, std = ref.mean(), ref.std() + 1e-8
    with torch.no_grad():
        out = apply_model(model, ((wav - mean) / std)[None], device='cpu', shifts=1, split=True, overlap=0.25, progress=False)[0]
    out = out * std + mean
    os.makedirs(cache, exist_ok=True)
    files = []
    for name, src in zip(model.sources, out):
        f = os.path.join(cache, f'{SPLIT_NAMES.get(name, name.title())}.wav')
        sf.write(f, src.numpy().T, model.samplerate, subtype='PCM_16')
        files.append(f)
    open(done, 'w').write(model_name + '\n')
    return sorted(files)


# ---------------------------------------------------------------------------------------------- zipped songs ---
ZIP_KEEP = ('.wav', '.mp3', '.flac', '.ogg', '.mid', '.midi')
ZIP_MAX_BYTES = 6 * 1024 ** 3        # (a song's stems are well under this: anything bigger is refused, not unpacked)


def unzip_song(zpaths, label=None):
    """A song that came zipped (Mureka's stems.zip and the small zip of its MIDI beside it, or a whole song folder
    zipped): every zip given is one song, all unpacked together. A zip is downloaded, so it is data and nothing more:
    only audio and MIDI come out, by name alone, flattened into a fresh folder of its own in .stems-cache/ (never
    David's folder, never over a file already there). An entry with an absolute path or ".." refuses its zip;
    symlinks, __MACOSX/ and dotfiles are skipped. It is unpacked again only when a zip changes."""
    import zipfile, shutil, hashlib
    if isinstance(zpaths, str):
        zpaths = [zpaths]
    zpaths = sorted(zpaths)
    sig = hashlib.sha1('|'.join(f'{os.path.basename(z)}:{os.stat(z).st_size}:{int(os.stat(z).st_mtime)}' for z in zpaths).encode()).hexdigest()[:12]
    stem = re.sub(r'[^A-Za-z0-9_-]+', '_', label or os.path.splitext(os.path.basename(zpaths[0]))[0])[:60]
    out = os.path.join(ROOT, '.stems-cache', f'zip-{stem}-{sig}')
    zpath = ', '.join(os.path.basename(z) for z in zpaths)
    done = os.path.join(out, '.done')
    if os.path.exists(done):
        say(f'{zpath}: unpacked earlier, into {out}')
        return out
    zs = [zipfile.ZipFile(z) for z in zpaths]
    try:
        # every entry of every zip is checked before anything is written: a refused zip leaves nothing behind
        if sum(i.file_size for z in zs for i in z.infolist()) > ZIP_MAX_BYTES:
            sys.exit(f'{zpath}: over {ZIP_MAX_BYTES >> 30} GB unpacked: not unpacking it')
        for zp, z in zip(zpaths, zs):
            for i in z.infolist():
                name = i.filename.replace('\\', '/')
                if name.startswith('/') or re.match(r'^[A-Za-z]:', name) or '..' in name.split('/'):
                    sys.exit(f'{zp}: the entry "{i.filename}" points outside the zip: not unpacking it')
        if os.path.exists(out):                   # (a run that stopped halfway: our own folder, made again)
            shutil.rmtree(out)
        os.makedirs(out)
        taken, skipped = [], []
        for z in zs:
            for i in z.infolist():
                name = i.filename.replace('\\', '/')
                parts = [p for p in name.split('/') if p]
                if i.is_dir():
                    continue
                mode = (i.external_attr >> 16) & 0o170000
                base = parts[-1] if parts else ''
                if mode == 0o120000 or '__MACOSX' in parts or any(p.startswith('.') for p in parts) or ':' in base:
                    skipped.append(i.filename); continue
                if not base.lower().endswith(ZIP_KEEP):
                    skipped.append(i.filename); continue
                target = os.path.join(out, base)
                if os.path.exists(target):
                    skipped.append(i.filename + ' (a file of that name came out already)'); continue
                with z.open(i) as fi, open(target, 'xb') as fo:     # ('x': never over a file that is there)
                    shutil.copyfileobj(fi, fo, 1 << 20)
                taken.append(base)
    finally:
        for z in zs:
            z.close()
    say(f'{zpath}: unpacked {len(taken)} audio and MIDI files into {out}'
        + (f' ({len(skipped)} other entries left in the zip)' if skipped else ''))
    if not taken:
        shutil.rmtree(out)
        sys.exit(f'{zpath}: no audio in it')
    open(done, 'w').write(zpath + '\n')
    return out


def song_source(path):
    """The folder the stems are read from, and the name the song goes by: a folder as it is (with loose stems; a
    zip beside them is left alone), a zip unpacked, or a folder holding only zips, all of them unpacked together."""
    path = os.path.abspath(os.path.expanduser(path))
    if os.path.isfile(path) and path.lower().endswith('.zip'):
        return unzip_song(path), os.path.splitext(os.path.basename(path))[0], os.path.dirname(path)
    if not os.path.isdir(path):
        sys.exit(f'Not a folder or a zip: {path}')
    loose = [f for f in os.listdir(path) if f.lower().endswith(AUDIO_EXT) and ':' not in f]
    zips = sorted(f for f in os.listdir(path) if f.lower().endswith('.zip') and ':' not in f)
    name = os.path.basename(path.rstrip('/'))
    if loose:
        if zips:
            say(f'{name}: taking the loose files, not {", ".join(zips)}')
        return path, name, path
    if zips:                                     # (all the zips in a song's folder are that one song)
        return unzip_song([os.path.join(path, z) for z in zips], name), name, path
    return path, name, path


def id_from(name):
    """A song id from a zip's or folder's name: HallOfTheMountainKingDubstep -> hall-of-the-mountain-king-dubstep."""
    s = re.sub(r'(?<=[a-z0-9])(?=[A-Z][a-z])|(?<=[a-z])(?=[A-Z][A-Z][a-z])|(?<=[A-Z])(?=[A-Z][a-z]{2})', '-', name)  # (AuDHD stays one)
    s = re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
    return s[:60].strip('-') or 'song'


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('source', help='the folder with the stems (or a full mix), or a zip of them')
    ap.add_argument('id', nargs='?', help="the song's id: its folder under songs/ (lower case, digits, dashes); "
                                          "by default made from the zip's or the folder's name")
    ap.add_argument('--songs', default=os.path.join(ROOT, 'songs'))
    ap.add_argument('--force-charts', action='store_true', help='remake the charts even where they were edited by hand')
    ap.add_argument('--skip-audio', action='store_true', help="keep the encoded audio (only re-analyse)")
    ap.add_argument('--kbps', type=int, default=128, help='Opus bitrate for each tier (default 128)')
    ap.add_argument('--original', action='store_true', help="one of David's own songs: no artist credited")
    ap.add_argument('--classic', metavar='COMPOSER', help='a classic: its composer is credited')
    ap.add_argument('--title', help="the song's title, if the folder's name won't do")
    ap.add_argument('--bpm', type=float, help='the tempo, if the importer gets it wrong (it still finds the phase)')
    ap.add_argument('--maker', help='what made the version: Suno or Mureka (by default told from the stems)')
    ap.add_argument('--genre', help='its genre, for the menu')
    ap.add_argument('--after', help='what it is after, e.g. "Edvard Grieg, Peer Gynt (1875)"')
    ap.add_argument('--split', action='store_true', help='split the full mix into stems (Demucs) even though there are stems')
    ap.add_argument('--split-model', default='htdemucs_6s', help='the Demucs model (htdemucs_6s: six stems; htdemucs: four)')
    args = ap.parse_args()
    src, src_name, src_dir = song_source(args.source)
    if src_name.lower() in ('stems', 'song', 'mureka', 'download'):
        src_name = os.path.basename(src_dir.rstrip('/')) or src_name   # (a zip named only "stems": its folder's name)
    args.id = args.id or id_from(src_name)
    say(f'song id: {args.id}')
    if not any(f.lower().endswith(AUDIO_EXT) for f in os.listdir(src)):
        sys.exit(f'No audio in {src}')
    if not re.fullmatch(r'[a-z0-9-]{1,60}', args.id):
        sys.exit('The id must be lower case letters, digits and dashes.')
    dest = os.path.join(args.songs, args.id)
    os.makedirs(os.path.join(dest, 'audio'), exist_ok=True)
    os.makedirs(os.path.join(dest, 'charts'), exist_ok=True)
    os.makedirs(os.path.join(dest, 'analysis'), exist_ok=True)
    hint = {}
    for d in (src, src_dir):                 # (an import.json beside a zip counts too; one inside it never comes out)
        if os.path.exists(os.path.join(d, 'import.json')):
            hint = json.load(open(os.path.join(d, 'import.json')))
            break
    old = {}
    if os.path.exists(os.path.join(dest, 'song.json')):
        old = json.load(open(os.path.join(dest, 'song.json')))

    # 1. the files
    files = sorted(f for f in os.listdir(src) if f.lower().endswith(AUDIO_EXT))
    if not files:
        sys.exit(f'No audio in {src}')
    stems, mix = [], None
    # Mureka's layout: lower-case names with underscores (brass_and_winds), and *_lyrics.mid beside the sung stems;
    # its "lead" stem is sung phrases, so it counts as vocals (never charted)
    names = [f.lower() for f in os.listdir(src)]
    mureka = any(f.endswith('_lyrics.mid') or os.path.splitext(f)[0] in ('brass_and_winds', 'sound_effects', 'backing_vocal', 'flutes') for f in names)
    maker = args.maker or hint.get('maker') or ('Mureka' if mureka else 'Suno')
    mureka = mureka or maker == 'Mureka'
    for f in files:
        base = os.path.splitext(f)[0]
        m = re.search(r'\(([^()]+)\)\s*$', base)
        name = m.group(1).strip() if m else base
        if '_' in name or name.islower():
            name = name.replace('_', ' ').strip().capitalize()
        cat = hint.get('categories', {}).get(name) or category(name)
        if mureka and cat == 'lead' and name not in hint.get('categories', {}):
            cat = 'vocals'
        if cat == 'mix':
            mix = os.path.join(src, f)
        else:
            stems.append({'name': name, 'base': base, 'file': os.path.join(src, f), 'cat': cat})
    # one file and nothing else (Mureka's way: no stems), or --split: the mix is split into stems first
    if len(files) == 1 and stems and not mix:
        mix, stems = stems[0]['file'], []
    if mix and (args.split or not stems):
        stems = []
        for f in split_mix(mix, args.split_model):
            name = os.path.splitext(os.path.basename(f))[0]
            stems.append({'name': name, 'base': name, 'file': f, 'cat': hint.get('categories', {}).get(name) or category(name), 'split': True})
    say(f'{len(stems)} stems' + (' split from the full mix' if stems and stems[0].get('split') else
                                 ', and the full mix' if mix else ', no full mix (the stems are summed)'))
    import librosa
    import soundfile as sf
    ys = {s['name']: load(s['file']) for s in stems}
    length = max(len(y) for y in ys.values())
    for k in ys:
        ys[k] = np.pad(ys[k], (0, length - len(ys[k])))
    ymix = load(mix) if mix else np.sum(list(ys.values()), axis=0)
    ymix = np.pad(ymix, (0, max(0, length - len(ymix))))[:length]
    secs = length / SR
    peak = float(np.max(np.abs(ymix))) or 1.0
    for s in stems:
        y = ys[s['name']]
        frames = librosa.feature.rms(y=y, frame_length=2048, hop_length=1024)[0]
        s['active'] = round(float(np.mean(frames > peak * 0.01)), 3)       # (louder than -40 dB under the mix's peak)
        s['level'] = round(float(20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-9)), 1)
    for st in stems:
        if float(np.max(np.abs(ys[st['name']]))) < 10 ** (-50 / 20):
            st['active'] = 0.0                     # (a stem peaking under -50 dBFS is silent: it is left out)
    gone = [st['name'] for st in stems if not (st['active'] > 0.005 or st['name'] in hint.get('tiers', {}))]
    if gone:
        say(f'  left out, silent or nearly: {", ".join(gone)}')
    stems = [s for s in stems if s['active'] > 0.005 or s['name'] in hint.get('tiers', {})]

    # 2. the grid
    # (0.15: split drums are cleaner than Suno's, silent between hits, so they count as active less of the time)
    drums = [s for s in stems if s['cat'] == 'drums' and s['active'] > 0.15] or [s for s in stems if s['cat'] == 'percussion' and s['active'] > 0.15]
    ybeat = np.sum([ys[s['name']] for s in drums], axis=0) if drums else ymix
    harm = [s for s in stems if s['cat'] not in ('drums', 'percussion', 'fx', 'lead')]
    yharm = np.sum([ys[s['name']] for s in harm], axis=0) if harm else ymix
    timing_hint = {k: hint[k] for k in ('bpm', 'beatsPerBar', 'downbeat', 'changes', 'steady') if k in hint}
    if args.bpm:
        timing_hint['bpm'] = args.bpm
    if mureka and 'changes' not in timing_hint:
        timing_hint['steady'] = True          # (Mureka renders to one tempo: a 'changing' fit there is the tracker lost)
    # Suno's MIDI carries its own beat tracking: its tempo is a good hint (its beat 0 sits at the very start of the
    # audio, not on a beat, so the phase still comes from the drums)
    midi_bpm = None
    mids = sorted(f for f in os.listdir(src) if f.lower().endswith(('.mid', '.midi')) and '_lyrics' not in f.lower())
    if mids:
        first = read_midi(os.path.join(src, mids[0]))
        if first['beatMap']:
            midi_bpm = first['bpm']
            if midi_bpm and 'bpm' not in timing_hint:
                timing_hint['bpm'] = midi_bpm
        else:
            dm = next((f for f in mids if os.path.splitext(f)[0].lower() in ('drums', 'drum', 'percussion')), None)
            if dm and 'bpm' not in timing_hint:
                timing_hint['midiOnsets'] = [n[0] for n in read_midi(os.path.join(src, dm))['notes']]
                say(f'  the MIDI has no beat map (one tempo, {first["bpm"]} BPM: a placeholder); its drum hits pin the audio\'s tempo')
            else:
                say(f'  the MIDI has no beat map (one tempo, {first["bpm"]} BPM: a placeholder), so the tempo comes from the audio alone')
    if 'timing' in hint:          # the whole grid given by hand
        bpms, offset, bpb, rep = hint['timing']['bpms'], hint['timing']['offset'], hint['timing'].get('beatsPerBar', 4), {'given': True}
    else:
        bpms, offset, bpb, rep = find_grid(ybeat, ybeat, yharm, drums[0]['file'] if len(drums) == 1 else None, timing_hint)
    say(f'tempo {", ".join(f"{b["bpm"]}@{b["beat"]}" for b in bpms[:6])}{" …" if len(bpms) > 6 else ""} '
        f'({len(bpms)} change{"s" if len(bpms) > 1 else ""}); beat 0 at {offset:.3f} s; fit {rep})')
    total_beats = secs_to_beat(bpms, secs - offset)
    if midi_bpm:
        say(f'  the MIDI says {midi_bpm} BPM on average' + (f' (found {bpms[0]["bpm"]}: they agree)' if len(bpms) == 1 and abs(bpms[0]['bpm'] - midi_bpm) < 0.1 else ''))

    # 3. the tiers: every stem plays in one (the vocals too: they are never charted and never drop out)
    tiers = {'core': [], 'tier2': [], 'tier3': [], 'full': []}
    for s in stems:
        t = hint.get('tiers', {}).get(s['name']) or TIER_OF.get(s['cat'], 'tier3')
        tiers[t].append(s)
    if not tiers['core']:                 # (something must always play: the most present stem)
        rest = [s for t in ('tier2', 'tier3', 'full') for s in tiers[t]]
        best = max(rest, key=lambda s: s['active'])
        for t in tiers:
            if best in tiers[t]: tiers[t].remove(best)
        tiers['core'].append(best)
    # with few, coarse stems (a split mix) the top tier may be empty: the least present part of tier 3 (never the
    # vocals) goes up to it, so a run of misses takes away something small first
    if not tiers['full'] and not any(s['name'] in hint.get('tiers', {}) for s in stems):
        movable = [s for s in tiers['tier3'] if s['cat'] != 'vocals']
        if len(tiers['tier3']) >= 2 and movable:
            s = min(movable, key=lambda s: s['active'] * 10 ** (s['level'] / 20))
            tiers['tier3'].remove(s); tiers['full'].append(s)
    say('; '.join(f'{t}: {", ".join(s["name"] for s in v) or "-"}' for t, v in tiers.items()))

    # 4. the stems a chart can follow, as notes: Basic Pitch on the audio, Suno's MIDI as a second opinion
    never = set(hint.get('neverChart', []))
    cands = [s for s in stems if s['name'] not in never and s['active'] > 0.05 and
             (s['cat'] in MELODIC or s['cat'] == 'drums' or s['name'] in hint.get('chartable', []))]
    chart_stems, all_notes = {}, []
    work = []
    for s in cands:
        mpath = midi_for(src, s['base'], s['cat']) or midi_for(src, s['name'], s['cat'])
        mid = read_midi(mpath) if mpath else None
        bp = None if s['cat'] == 'drums' else lead_notes(s['file'])
        work.append((s, mpath, mid, bp))
    # Suno's MIDI runs on its own clock (its time 0 sits near the first beat, not the audio's start): the shift
    # that lines its onsets up with Basic Pitch's, over every stem, is applied to all of it
    shift = 0.0
    pairs = [(np.array([n[0] for n in bp]), np.array(sorted(m[0] for m in mid['notes']))) for s, _, mid, bp in work if mid and bp]
    if pairs:
        def matches(d):
            c = 0
            for a, m in pairs:
                j = np.clip(np.searchsorted(m, a - d), 1, len(m) - 1)
                c += int(np.sum(np.minimum(np.abs(m[j] - (a - d)), np.abs(m[j - 1] - (a - d))) < 0.04))
            return c
        grid = np.arange(-1.0, 1.0, 0.005)
        counts = [matches(d) for d in grid]
        shift = float(grid[int(np.argmax(counts))])
        say(f'  the MIDI runs {abs(shift) * 1000:.0f} ms {"behind" if shift > 0 else "ahead of"} the audio: moved to match '
            f'({max(counts)} onsets line up, against {matches(0.0)} unmoved)')
    for s, mpath, mid, bp in work:
        if mid:
            mid['notes'] = [[a + shift, b + shift, p, v, ch] for a, b, p, v, ch in mid['notes']]
        if s['cat'] == 'drums':
            raw = drum_notes(s['file'], mid['notes'] if mid else None)
            kind = 'drums'
        else:
            _, _, attack_at = onset_env(s['file'])
            raw = compare_midi(bp, mid['notes'], attack_at) if mid else [n + ['audio', None] for n in bp]
            kind = 'melodic'
            all_notes += [n for n in raw if n[5] != 'midi']
        notes = []
        for st, en, p, a, atk, srcs, extra in raw:
            n = {'beat': round(secs_to_beat(bpms, st - offset), 4), 'end': round(secs_to_beat(bpms, en - offset), 4),
                 'amp': round(a, 3), 'attack': atk, 'sec': round(st, 4)}
            if p is not None: n['pitch'] = int(p)
            if kind == 'drums': n['drum'] = extra
            elif extra is not None: n['mp'] = extra
            if mid: n['src'] = srcs
            if n['beat'] >= -0.5: notes.append(n)
        loud_s, _ = per_beat(ys[s['name']], bpms, offset, total_beats)
        agree = sum(1 for n in notes if n.get('src') == 'both')
        chart_stems[s['name']] = {'cat': s['cat'], 'kind': kind, 'active': s['active'], 'level': s['level'],
                                  'midi': os.path.basename(mpath) if mpath else None, 'notes': notes, 'loud': loud_s,
                                  'env': envelope(ys[s['name']])}
        say(f'  {s["name"]}: {len(notes)} notes' + (f' ({agree} agreed with the MIDI, {len(notes) - agree} not)' if mid else ' (no MIDI)'))
    if not chart_stems:
        sys.exit('No stem a chart could follow: name one in import.json ("chartable": ["Synth"]).')

    # 5. the key, from the harmony and the melody: a stem named lead, else the vocals, which carry the tune though
    #    they're never charted (pooling every instrument's notes blurs it: they count only without a melody stem)
    key = hint.get('key')
    if not key:
        # (the vocals only where they carry a line most of the song: a classic may be instrumental)
        mel = next((s for s in stems if s['cat'] == 'lead'), None) or next((s for s in stems if s['cat'] == 'vocals' and s['active'] >= 0.35), None)
        key_notes = [n[:5] for n in lead_notes(mel['file'])] if mel else []
        if mel: say(f'  the key from the melody ({mel["name"]})')
        key = find_key(yharm, key_notes or all_notes)
    say(f'key {key}')

    # 6. per beat: the whole song's loudness and brightness, the effects', the vocals' (where a chart should be
    #    careful), and the sections
    loud, bright = per_beat(ymix, bpms, offset, total_beats)
    fxs = [s for s in stems if s['cat'] == 'fx' and s['active'] > 0.05]
    fxloud, fxbright = per_beat(np.sum([ys[s['name']] for s in fxs], axis=0), bpms, offset, total_beats) if fxs else (None, None)
    vox = [s for s in stems if s['cat'] == 'vocals' and s['active'] > 0.05]
    voxloud = per_beat(np.sum([ys[s['name']] for s in vox], axis=0), bpms, offset, total_beats)[0] if vox else None
    sections = find_sections(ymix, bpms, offset, total_beats, bpb)
    say('sections: ' + ', '.join(f'{x["name"]}@{x["beat"]}' for x in sections))

    # 7. the audio: each tier's stems mixed, then Opus
    stems_out = {}
    if not args.skip_audio:
        L48 = int(round(secs * 48000))
        groups = [(t, tiers[t]) for t in tiers if tiers[t]]
        mixes = {t: mixdown([s['file'] for s in ss], [float(hint.get('gains', {}).get(s['name'], 1.0)) for s in ss], L48) for t, ss in groups}
        # everything at once must not clip: one gain for all, so the balance stays Suno's
        total = np.max(np.abs(np.sum(list(mixes.values()), axis=0)))
        trim = min(1.0, 10 ** (-1 / 20) / max(total, 1e-9))
        with tempfile.TemporaryDirectory() as tmp:
            for t, a in mixes.items():
                sf.write(os.path.join(tmp, f'{t}.wav'), a * trim, 48000, subtype='FLOAT')
                encode(os.path.join(tmp, f'{t}.wav'), os.path.join(dest, 'audio', f'{t}.ogg'), args.kbps)
        say(f'encoded {", ".join(t for t, _ in groups)}: all together peak {20 * np.log10(total + 1e-9):.1f} dB, '
            f'trimmed {20 * np.log10(trim):.1f} dB')
        del mixes
        if os.path.exists(os.path.join(dest, 'audio', 'lead.ogg')):
            os.remove(os.path.join(dest, 'audio', 'lead.ogg'))       # (BeatBoxed Next's first format had a lead stem)
    for t, ss in tiers.items():
        if ss:
            stems_out[t] = [{'file': f'audio/{t}.ogg', 'from': [s['name'] for s in ss]}]
    for art in ('cover.jpg', 'cover.png', 'art.jpg', 'art.png', 'artwork.jpg', 'artwork.png'):
        if os.path.exists(os.path.join(src, art)):
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(src, art), '-vf', 'scale=512:512:force_original_aspect_ratio=decrease',
                            os.path.join(dest, 'art.jpg')], check=True)
            break

    # 8. the credit: the classics are their composer's; David's originals carry none (he asked not to be named)
    kind = 'original' if args.original else 'classic' if args.classic else hint.get('kind') or old.get('kind')
    composer = args.classic or hint.get('artist') or old.get('artist')
    if not kind:
        folder = src_name.lower()
        for k in sorted(KNOWN_CLASSICS, key=len, reverse=True):
            if k in folder:
                kind, composer = 'classic', composer or KNOWN_CLASSICS[k]
                break
    if not kind:
        sys.exit(f'Is "{src_name}" one of David\'s own songs or a classic? Run again with --original, '
                 f'or --classic "Composer Name" (or put "kind" in its import.json).')
    artist = '' if kind == 'original' else composer or ''

    # 9. song.json (import.json's details win, then what was there before; timing and sections set by hand are kept)
    meta = {k: hint[k] for k in ('title', 'credit', 'genre', 'vibe', 'after', 'theme', 'fullness', 'sections', 'preview') if k in hint}
    meta.update({k: v for k, v in (('title', args.title), ('genre', args.genre), ('after', args.after)) if v})
    secs_old = old.get('sections') if old.get('sectionsLocked') else None
    song = {
        'format': 2, 'id': args.id, 'kind': kind,
        'title': meta.get('title') or old.get('title') or src_name,
        'artist': artist,
        'credit': meta.get('credit') or '',
        'after': meta.get('after') or old.get('after'),
        'genre': meta.get('genre') or old.get('genre', ''),
        'vibe': meta.get('vibe') or old.get('vibe', ''),
        'key': key,
        'theme': meta.get('theme') or old.get('theme') or {'scene': 'eclipse', 'hues': [280, 190], 'corona': 300},
        'length': round(secs, 3),
        'timing': old.get('timing') if old.get('timing', {}).get('locked') else {'offset': offset, 'bpms': bpms, 'meter': [{'beat': 0, 'beats': bpb}]},
        'stems': stems_out,
        'fullness': meta.get('fullness') or old.get('fullness'),
        'sections': secs_old or meta.get('sections') or sections,
        'sectionsLocked': True if secs_old else None,
        'preview': meta.get('preview') or old.get('preview'),
    }
    if os.path.exists(os.path.join(dest, 'art.jpg')):
        song['artwork'] = 'art.jpg'
    song = {k: v for k, v in song.items() if v is not None}
    with open(os.path.join(dest, 'song.json'), 'w') as f:
        json.dump(song, f, indent=1, ensure_ascii=False)
        f.write('\n')
    source = {
        'about': 'What tools/bbimport.py measured; tools/make-charts.mjs makes the charts from it.',
        'format': 2, 'key': song['key'], 'timingReport': rep, 'midiBpm': midi_bpm, 'midiShift': round(shift, 3),
        'tiers': {t: [s['name'] for s in v] for t, v in tiers.items()},
        'sections': sections,
        'stems': chart_stems,
        'perBeat': {'from': 0, 'loud': loud, 'bright': bright, 'fxLoud': fxloud, 'fxBright': fxbright, 'voxLoud': voxloud},
    }
    with open(os.path.join(dest, 'analysis', 'source.json'), 'w') as f:
        json.dump(source, f, separators=(',', ':'))
    say(f'wrote {dest}/song.json and analysis/source.json')
    cmd = ['node', os.path.join(ROOT, 'tools', 'make-charts.mjs'), dest] + (['--force'] if args.force_charts else [])
    subprocess.run(cmd, check=True)


if __name__ == '__main__':
    main()
