"""Original score + ambience for a cinematic episode: python cine/audio.py <dir> [--seed N]
Writes music.wav (soft pad + sparse bell twinkles + reverb), sfx.wav (wind, birds, light swells on scene cuts), mixes with narration,
ducks the music under the voice, normalizes to -14 LUFS and muxes into final.mp4 (needs video_silent.mp4)."""
import json, subprocess, sys, re, os
import numpy as np, soundfile as sf

ep = sys.argv[1]; seed = int(sys.argv[sys.argv.index('--seed') + 1]) if '--seed' in sys.argv else 1
SR = 44100
tl = json.load(open(f"{ep}/timeline.json")); dur = tl["duration"] + 0.2
cuts = json.load(open(f"{ep}/cuts.json")) if os.path.exists(f"{ep}/cuts.json") else []
rng = np.random.default_rng(seed)
N = int(dur * SR); tt = lambda n: np.arange(n) / SR
hz = lambda midi: 440.0 * 2 ** ((midi - 69) / 12)

def add(buf, sig, t0):
    i = int(t0 * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(sig)); buf[i:j] += sig[: j - i]

def pad_note(f, length, att=1.5, rel=1.8):
    n = int((length + rel) * SR); t = tt(n); s = np.zeros(n)
    for dt in (-0.004, 0.0, 0.004):                       # gentle chorus
        s += np.sin(2 * np.pi * f * (1 + dt) * t) + 0.35 * np.sin(2 * np.pi * 2 * f * (1 + dt) * t + 0.7) + 0.12 * np.sin(2 * np.pi * 3 * f * t)
    env = np.minimum(1, t / att) * np.where(t < length, 1, np.exp(-(t - length) * 3.0 / rel))
    return s * env / 3.5

def bell(f, amp=1.0):
    t = tt(int(3.2 * SR))
    return amp * (np.sin(2 * np.pi * f * t) * np.exp(-t * 2.0) + 0.35 * np.sin(2 * np.pi * 2.0 * f * t) * np.exp(-t * 3.4) + 0.15 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t * 5.5)) * np.minimum(1, t / 0.004)

def noise_filtered(n, lo, hi):
    x = rng.standard_normal(n); X = np.fft.rfft(x); fr = np.fft.rfftfreq(n, 1 / SR)
    X *= ((fr >= lo) & (fr <= hi)) * 1.0; return np.fft.irfft(X, n)

def reverb(x, secs=2.6, wet=0.45):
    out = []
    for ch in range(2):
        n = int(secs * SR); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 2.6) * (1 - np.exp(-np.arange(n) / SR * 40))
        L = 1 << int(np.ceil(np.log2(len(x) + n))); y = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)[: len(x)]
        out.append(y / (np.abs(y).max() + 1e-9) * np.abs(x).max() * wet + x * (1 - wet * 0.5))
    return np.stack(out, 1)

# ---- score: D - Bm - G - A, 4 beats each at 64 bpm ----
bpm = 64; beat = 60 / bpm; chord_len = 4 * beat
chords = [(50, [62, 66, 69]), (47, [59, 62, 66]), (43, [55, 59, 62]), (45, [57, 61, 64])]
mus = np.zeros(N)
k = 0; t0 = 0.0
while t0 < dur:
    root, tones = chords[(k + seed) % 4]
    add(mus, pad_note(hz(root - 12), chord_len, 2.0, 2.0) * 0.55, t0)
    for m in tones: add(mus, pad_note(hz(m), chord_len, 1.6, 2.2) * 0.42, t0)
    scale = [m + 12 for m in tones] + [tones[0] + 24, tones[1] + 24]
    for b in range(8):
        if rng.random() < 0.62: add(mus, bell(hz(int(rng.choice(scale))), 0.16 if b % 2 == 0 else 0.10), t0 + b * beat / 2)
    t0 += chord_len; k += 1
mus = reverb(mus * 0.9)
fade = np.minimum(1, tt(N) / 2.0) * np.minimum(1, (dur - tt(N)) / 2.5)
mus *= fade[:, None]

# ---- ambience + light swells ----
amb = np.zeros(N)
wind = noise_filtered(N, 120, 900); lfo = 0.55 + 0.45 * np.sin(2 * np.pi * tt(N) / 11.0 + 1.0) ** 2
amb += wind / (np.abs(wind).max() + 1e-9) * lfo * 0.10
for tstart, tend, density in [(0.5, 20.0, 0.5)]:           # morning birds while we are outdoors
    t = tstart
    while t < tend:
        t += rng.exponential(1.0 / density)
        for c in range(rng.integers(2, 5)):
            d = 0.09 + rng.random() * 0.06; n = int(d * SR); tm = tt(n); f0 = rng.uniform(2600, 4200); f1 = f0 + rng.uniform(-900, 1100)
            ph = 2 * np.pi * (f0 * tm + (f1 - f0) * tm ** 2 / (2 * d)); add(amb, np.sin(ph) * np.sin(np.pi * tm / d) ** 2 * 0.045, t + c * (d + 0.07))
swell = np.zeros(N)
for c in cuts:                                              # rising shimmer into each scene change, then a soft bell
    n = int(0.75 * SR); x = noise_filtered(n, 2500, 9000) * (np.linspace(0, 1, n) ** 2.2); add(swell, x / (np.abs(x).max() + 1e-9) * 0.16, c - 0.7)
    add(swell, bell(hz(74), 0.18), c); add(swell, bell(hz(81), 0.10), c + 0.02)
sfx = reverb(amb + swell, 1.6, 0.35)

sf.write(f"{ep}/music.wav", mus.astype(np.float32), SR); sf.write(f"{ep}/sfx.wav", sfx.astype(np.float32), SR)
vid = f"{ep}/video_silent.mp4"
cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", vid, "-i", f"{ep}/narration.wav", "-i", f"{ep}/music.wav", "-i", f"{ep}/sfx.wav", "-filter_complex",
       "[1:a]aresample=44100,pan=stereo|c0=c0|c1=c0,asplit=2[nar][key];[2:a]volume=0.62[mus];[mus][key]sidechaincompress=threshold=0.02:ratio=5:attack=40:release=600[duck];"
       "[3:a]volume=0.8[fx];[nar][duck][fx]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]",
       "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", "-shortest", f"{ep}/mix_tmp.mp4"]
subprocess.run(cmd, check=True)
meas = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f"{ep}/mix_tmp.mp4", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", meas)[-1]); gain = -14.0 - I
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{ep}/mix_tmp.mp4", "-c:v", "copy", "-af", f"volume={gain:.2f}dB,alimiter=limit=0.89:level=false",
                "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", f"{ep}/final.mp4"], check=True)
os.remove(f"{ep}/mix_tmp.mp4"); print(f"final.mp4 written (loudness {I:.1f} -> -14 LUFS, gain {gain:+.1f} dB)")
