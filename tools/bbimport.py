#!/usr/bin/env python3
"""Make a BeatBoxed song folder from a Suno song: a full mix plus up to 12 stems (SONGS.md, "Importing").

    .venv/bin/python tools/bbimport.py ~/fm1/voice-refs/suno/mountain-king mountain-king

What it does, in order (each step can be overridden in the source folder's import.json, see SONGS.md):
  1. reads every audio file there and tells the stems apart by their names (Suno's: Drums, Bass, Synth ...)
  2. finds the tempo and the beat grid (librosa's beat tracker): the offset of beat 0 and the BPM changes
  3. finds the key (the scale the melody is laid on the keys by)
  4. picks the lead stem (the player's part) and groups the others into fullness tiers
  5. turns the lead into notes with Spotify's Basic Pitch
  6. measures where the music sweeps (risers, filter moves), for the knob turns
  7. mixes each tier's stems together and encodes them, and the lead, to Opus
  8. writes song.json and analysis/source.json, then tools/make-charts.mjs makes the four charts
     (a chart edited by hand in the editor is kept unless --force-charts)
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
TIER_OF = {'bass': 'core', 'keyboard': 'core', 'strings': 'core', 'drums': 'tier2', 'percussion': 'tier2',
           'synth': 'tier3', 'guitar': 'tier3', 'brass': 'tier3', 'woodwinds': 'tier3', 'vocals': 'tier3',
           'backing vocals': 'full', 'fx': 'full', 'other': 'tier3'}
LEAD_ORDER = ['lead', 'vocals', 'synth', 'keyboard', 'guitar', 'woodwinds', 'brass', 'strings']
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


def steady_search(oenv, fps, t0):
    """The steady tempo (within 2.5 BPM of t0, to 0.01) and phase that put the most onset energy on the beats."""
    t = np.arange(len(oenv)) / fps
    w = np.maximum(0, oenv - np.median(oenv))
    best = None
    for bpm in np.arange(t0 - 2.5, t0 + 2.5, 0.01):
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
    spb = 60 / bpm
    secs = len(ybeat) / SR
    grid = np.arange(phase, secs, spb)
    sh = local_shifts(oenv, fps, grid)
    clear = [x for x in sh if x[2] > 1.15] or sh
    spread = (np.percentile([x[1] for x in clear], 90) - np.percentile([x[1] for x in clear], 10)) if clear else 0
    mode = 'steady'
    if spread < 0.03 and not hint.get('changes'):
        # steady: the stretches' shifts, fitted with a line, true the tempo and phase up
        if len(clear) >= 3:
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
    if shift is not None and abs(shift) < 0.06:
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


# ------------------------------------------------------------------------------------------------------ main ---
def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('source', help='the folder with the full mix and the stems')
    ap.add_argument('id', help="the song's id: its folder under songs/ (lower case, digits, dashes)")
    ap.add_argument('--songs', default=os.path.join(ROOT, 'songs'))
    ap.add_argument('--force-charts', action='store_true', help='remake the charts even where they were edited by hand')
    ap.add_argument('--skip-audio', action='store_true', help="keep the encoded audio (only re-analyse)")
    ap.add_argument('--kbps', type=int, default=128, help='Opus bitrate for each tier and the lead (default 128)')
    args = ap.parse_args()
    if not re.fullmatch(r'[a-z0-9-]{1,60}', args.id):
        sys.exit('The id must be lower case letters, digits and dashes.')
    src = os.path.abspath(os.path.expanduser(args.source))
    dest = os.path.join(args.songs, args.id)
    os.makedirs(os.path.join(dest, 'audio'), exist_ok=True)
    os.makedirs(os.path.join(dest, 'charts'), exist_ok=True)
    os.makedirs(os.path.join(dest, 'analysis'), exist_ok=True)
    hint = {}
    if os.path.exists(os.path.join(src, 'import.json')):
        hint = json.load(open(os.path.join(src, 'import.json')))
    old = {}
    if os.path.exists(os.path.join(dest, 'song.json')):
        old = json.load(open(os.path.join(dest, 'song.json')))

    # 1. the files
    files = sorted(f for f in os.listdir(src) if f.lower().endswith(AUDIO_EXT))
    if not files:
        sys.exit(f'No audio in {src}')
    stems, mix = [], None
    for f in files:
        name = os.path.splitext(f)[0]
        cat = hint.get('categories', {}).get(name) or category(name)
        if cat == 'mix':
            mix = os.path.join(src, f)
        else:
            stems.append({'name': name, 'file': os.path.join(src, f), 'cat': cat})
    say(f'{len(stems)} stems' + (', and the full mix' if mix else ', no full mix (the stems are summed)'))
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
    stems = [s for s in stems if s['active'] > 0.005 or s['name'] in hint.get('tiers', {})]

    # 2. the grid
    drums = [s for s in stems if s['cat'] == 'drums' and s['active'] > 0.3] or [s for s in stems if s['cat'] == 'percussion' and s['active'] > 0.3]
    ybeat = np.sum([ys[s['name']] for s in drums], axis=0) if drums else ymix
    harm = [s for s in stems if s['cat'] not in ('drums', 'percussion', 'fx', 'lead')]
    yharm = np.sum([ys[s['name']] for s in harm], axis=0) if harm else ymix
    timing_hint = {k: hint[k] for k in ('bpm', 'beatsPerBar', 'downbeat', 'changes') if k in hint}
    if 'timing' in hint:          # the whole grid given by hand
        bpms, offset, bpb, rep = hint['timing']['bpms'], hint['timing']['offset'], hint['timing'].get('beatsPerBar', 4), {'given': True}
    else:
        bpms, offset, bpb, rep = find_grid(ybeat, ybeat, yharm, drums[0]['file'] if len(drums) == 1 else None, timing_hint)
    say(f'tempo {", ".join(f"{b["bpm"]}@{b["beat"]}" for b in bpms[:6])}{" …" if len(bpms) > 6 else ""} '
        f'({len(bpms)} change{"s" if len(bpms) > 1 else ""}); beat 0 at {offset:.3f} s; fit {rep})')
    total_beats = secs_to_beat(bpms, secs - offset)

    # 3. the lead and the tiers
    lead = None
    if hint.get('lead'):
        lead = next((s for s in stems if s['name'] == hint['lead']), None)
    if not lead:
        for cat in LEAD_ORDER:
            cands = [s for s in stems if s['cat'] == cat and s['active'] > 0.15]
            if cands:
                lead = max(cands, key=lambda s: s['active'])
                break
    if not lead:
        sys.exit('No stem could be the lead: name one in import.json ("lead": "Synth").')
    tiers = {'core': [], 'tier2': [], 'tier3': [], 'full': []}
    for s in stems:
        if s is lead:
            continue
        t = hint.get('tiers', {}).get(s['name']) or TIER_OF.get(s['cat'], 'tier3')
        tiers[t].append(s)
    if not tiers['core']:                 # (something must always play: the most present stem)
        rest = [s for t in ('tier2', 'tier3', 'full') for s in tiers[t]]
        best = max(rest, key=lambda s: s['active'])
        for t in tiers:
            if best in tiers[t]: tiers[t].remove(best)
        tiers['core'].append(best)
    say('lead: ' + lead['name'] + '; ' + '; '.join(f'{t}: {", ".join(s["name"] for s in v) or "-"}' for t, v in tiers.items()))

    # 5. the lead's notes
    notes = lead_notes(lead['file'])
    srcnotes = []
    for s, e, p, a, atk in notes:
        b0 = secs_to_beat(bpms, s - offset)
        b1 = secs_to_beat(bpms, e - offset)
        srcnotes.append({'beat': round(b0, 4), 'end': round(b1, 4), 'pitch': p, 'amp': round(a, 3), 'attack': atk, 'sec': round(s, 4)})
    say(f'{len(srcnotes)} lead notes (Basic Pitch)')

    # 5b. the key, from the harmony and the lead's notes
    key = hint.get('key') or find_key(yharm, notes)
    say(f'key {key}')

    # 6. per beat: the full mix's loudness and brightness, and the lead's loudness (where it rests)
    loud, bright = per_beat(ymix, bpms, offset, total_beats)
    fxs = [s for s in stems if s['cat'] == 'fx' and s['active'] > 0.05]
    fxloud, fxbright = per_beat(np.sum([ys[s['name']] for s in fxs], axis=0), bpms, offset, total_beats) if fxs else (None, None)
    leadloud, _ = per_beat(ys[lead['name']], bpms, offset, total_beats)

    # 7. the audio: each tier's stems mixed, then Opus
    stems_out = {}
    if not args.skip_audio:
        L48 = int(round(secs * 48000))
        groups = [(t, tiers[t]) for t in tiers if tiers[t]] + [('lead', [lead])]
        mixes = {t: mixdown([s['file'] for s in ss], [float(hint.get('gains', {}).get(s['name'], 1.0)) for s in ss], L48) for t, ss in groups}
        # everything at once (every tier and the lead) must not clip: one gain for all, so the balance stays
        total = np.max(np.abs(np.sum(list(mixes.values()), axis=0)))
        trim = min(1.0, 10 ** (-1 / 20) / max(total, 1e-9))
        with tempfile.TemporaryDirectory() as tmp:
            for t, a in mixes.items():
                sf.write(os.path.join(tmp, f'{t}.wav'), a * trim, 48000, subtype='FLOAT')
                encode(os.path.join(tmp, f'{t}.wav'), os.path.join(dest, 'audio', f'{t}.ogg'), args.kbps)
        say(f'encoded {", ".join(t for t, _ in groups)}: all together peak {20 * np.log10(total + 1e-9):.1f} dB, '
            f'trimmed {20 * np.log10(trim):.1f} dB')
        del mixes
    for t, ss in list(tiers.items()) + [('lead', [lead])]:
        if ss:
            entry = {'file': f'audio/{t}.ogg', 'from': [s['name'] for s in ss]}
            stems_out[t] = entry if t == 'lead' else [entry]
    for art in ('cover.jpg', 'cover.png', 'art.jpg', 'art.png', 'artwork.jpg', 'artwork.png'):
        if os.path.exists(os.path.join(src, art)):
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(src, art), '-vf', 'scale=512:512:force_original_aspect_ratio=decrease',
                            os.path.join(dest, 'art.jpg')], check=True)
            break

    # 8. song.json (import.json's details win, then what was there before: the title, the credit, the theme; timing fixed by hand is kept)
    meta = {k: hint[k] for k in ('title', 'artist', 'credit', 'genre', 'vibe', 'after', 'theme', 'fullness', 'sections', 'preview') if k in hint}
    song = {
        'format': 2, 'id': args.id,
        'title': meta.get('title') or old.get('title') or args.id.replace('-', ' ').title(),
        'artist': meta.get('artist') or old.get('artist', ''),
        'credit': meta.get('credit') or old.get('credit', 'Suno version by David'),
        'after': meta.get('after') or old.get('after'),
        'genre': meta.get('genre') or old.get('genre', ''),
        'vibe': meta.get('vibe') or old.get('vibe', ''),
        'key': key,  # found again each import; import.json's key wins
        'theme': meta.get('theme') or old.get('theme') or {'scene': 'eclipse', 'hues': [280, 190], 'corona': 300},
        'length': round(secs, 3),
        'timing': old.get('timing') if old.get('timing', {}).get('locked') else {'offset': offset, 'bpms': bpms, 'meter': [{'beat': 0, 'beats': bpb}]},
        'stems': stems_out,
        'fullness': meta.get('fullness') or old.get('fullness'),
        'sections': meta.get('sections') or old.get('sections'),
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
        'key': song['key'], 'timingReport': rep, 'lead': lead['name'],
        'stems': [{k: s[k] for k in ('name', 'cat', 'active', 'level')} for s in stems],
        'notes': srcnotes,
        'perBeat': {'from': 0, 'loud': loud, 'bright': bright, 'leadLoud': leadloud, 'fxLoud': fxloud, 'fxBright': fxbright},
    }
    with open(os.path.join(dest, 'analysis', 'source.json'), 'w') as f:
        json.dump(source, f, separators=(',', ':'))
    say(f'wrote {dest}/song.json and analysis/source.json')
    cmd = ['node', os.path.join(ROOT, 'tools', 'make-charts.mjs'), dest] + (['--force'] if args.force_charts else [])
    subprocess.run(cmd, check=True)


if __name__ == '__main__':
    main()
