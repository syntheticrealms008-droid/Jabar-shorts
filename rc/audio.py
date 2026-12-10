"""Return Cycle sound: python rc/audio.py <dir> [--seed N]. Reads timeline.json + events.json (+ narration.wav, video_silent.mp4)
Builds rain, washer hum (driven by 'hum' events), slam impacts, whooshes, clock ticks, heartbeat, sparkle/clink bells and a dark drone score,
ducks them under the voices, normalises to -14 LUFS and muxes final.mp4."""
import json, subprocess, sys, re, os
import numpy as np, soundfile as sf

ep = sys.argv[1]; seed = int(sys.argv[sys.argv.index('--seed') + 1]) if '--seed' in sys.argv else 3
SR = 44100; rng = np.random.default_rng(seed)
tl = json.load(open(f"{ep}/timeline.json")); ev = json.load(open(f"{ep}/events.json"))
dur = tl["duration"] + 0.2; N = int(dur * SR); tt = lambda n: np.arange(n) / SR
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def add(buf, sig, t0, g=1.0):
    i = int(t0 * SR)
    if i >= len(buf) or i + len(sig) <= 0: return
    a = max(0, -i); j = min(len(buf), i + len(sig)); buf[i + a: j] += sig[a: j - i] * g
def noise_f(n, lo, hi):
    x = rng.standard_normal(n); X = np.fft.rfft(x); fr = np.fft.rfftfreq(n, 1 / SR); X *= ((fr >= lo) & (fr <= hi)); return np.fft.irfft(X, n)
def norm(x): return x / (np.abs(x).max() + 1e-9)
def reverb(x, secs=2.4, wet=0.4):
    out = []
    for ch in range(2):
        n = int(secs * SR); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 2.7) * (1 - np.exp(-np.arange(n) / SR * 40))
        L = 1 << int(np.ceil(np.log2(len(x) + n))); y = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)[: len(x)]
        out.append(y / (np.abs(y).max() + 1e-9) * np.abs(x).max() * wet + x * (1 - wet * 0.5))
    return np.stack(out, 1)
def bell(f, amp=1.0, decay=2.0, length=3.2):
    t = tt(int(length * SR)); return amp * (np.sin(2 * np.pi * f * t) * np.exp(-t * decay) + 0.35 * np.sin(2 * np.pi * 2.01 * f * t) * np.exp(-t * decay * 1.7) + 0.15 * np.sin(2 * np.pi * 3.02 * f * t) * np.exp(-t * decay * 2.8)) * np.minimum(1, t / 0.004)
def thump(f=52, length=0.7, amp=1.0):
    t = tt(int(length * SR)); fr = f * (1 + 1.4 * np.exp(-t * 18)); return amp * np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 6.5)

# ---- rain bed
rain = noise_f(N, 1800, 9000) * 0.5 + noise_f(N, 300, 1500) * 0.25
rain *= (0.8 + 0.2 * np.sin(2 * np.pi * tt(N) / 7.3)) * np.minimum(1, tt(N) / 0.5) * np.minimum(1, (dur - tt(N)) / 1.2)
for _ in range(int(dur * 9)):                       # a few louder drops
    t0 = rng.uniform(0, dur); n = int(0.03 * SR); d = noise_f(n, 2500, 8000) * np.exp(-np.arange(n) / SR * 120); add(rain, d, t0, 0.5)
rain = norm(rain) * 0.20

# ---- washer hum, level driven by events
lvl = np.zeros(N); pts = sorted([(e["t"], e["level"]) for e in ev if e["type"] == "hum"])
cur = 0.0; last_t = 0.0
for t0, v in pts:
    i = int(t0 * SR); lvl[int(last_t * SR): i] = cur; last_t = t0; cur = v
lvl[int(last_t * SR):] = cur
from numpy import convolve
k = int(0.5 * SR); lvl = convolve(lvl, np.ones(k) / k, mode="same")
t = tt(N); trem = 0.75 + 0.25 * np.sin(2 * np.pi * 5.8 * t)
f0 = 58 + 8 * np.clip(lvl, 0, 1.2)
ph = 2 * np.pi * np.cumsum(f0) / SR
hum = (np.sin(ph) + 0.5 * np.sin(2 * ph + 0.4) + 0.3 * np.sin(3 * ph + 1.1) + 0.12 * np.sin(5 * ph)) * trem
hum += 0.15 * noise_f(N, 80, 400) * lvl
hum = hum / 2.0 * np.clip(lvl, 0, 1.3) * 0.5
# ---- impacts, whooshes, ticks, bells, heartbeat
fx = np.zeros(N); fxr = np.zeros(N)
for e in ev:
    tm = e["t"]
    if e["type"] == "slam": add(fx, thump(48 if e.get("big") else 60, 0.7, 0.9 if e.get("big") else 0.55), tm); n = int(0.25 * SR); add(fx, noise_f(n, 200, 3000) * np.exp(-np.arange(n) / SR * 22) * 0.5, tm)
    elif e["type"] == "cut": add(fx, thump(70, 0.4, 0.5), tm)
    elif e["type"] == "whoosh": n = int(0.7 * SR); x = noise_f(n, 500, 6000) * np.sin(np.linspace(0, np.pi, n)) ** 2 * np.linspace(0.3, 1, n); add(fx, x / np.abs(x).max() * 0.5, tm)
    elif e["type"] == "tick": add(fx, noise_f(int(0.03 * SR), 1500, 5000) * np.exp(-np.arange(int(0.03 * SR)) / SR * 140) * 3, tm); add(fx, thump(95, 0.25, 0.9), tm + 0.012)
    elif e["type"] == "sparkle":
        for i, m in enumerate([86, 90, 93, 98, 102, 105, 110, 114]): add(fxr, bell(hz(m), 0.14, 2.4, 2.6), tm + i * 0.07)
        add(fxr, bell(hz(62), 0.25, 1.4, 3.0), tm); n = int(0.9 * SR); add(fx, norm(noise_f(n, 3000, 9000)) * np.linspace(0, 1, n) ** 2 * np.exp(-np.linspace(0, 1, n) * 1.5) * 0.25, tm - 0.5)
    elif e["type"] == "clink": add(fxr, bell(hz(100), 0.3, 5.0, 1.6), tm); add(fxr, bell(hz(107.1), 0.2, 6.0, 1.4), tm + 0.01)
    elif e["type"] == "lullaby":                    # the "wash song": a music-box tune that returns in every episode
        tune = [74, 78, 81, 78, 76, 73, 74, None]
        for rep in range(3):
            for j, m in enumerate(tune):
                if m is not None: add(fxr, bell(hz(m), 0.17 * (0.85 ** rep), 3.0, 2.6), tm + (rep * len(tune) + j) * 0.78)
    elif e["type"] == "rewind":                     # tape-rewind: falling whine, hiss and accelerating clicks that stop on a hard tick
        n = int(1.5 * SR); u = np.linspace(0, 1, n); f = 2200 * np.exp(-u * 2.6) + 180; ph = 2 * np.pi * np.cumsum(f) / SR
        add(fx, np.sin(ph) * 0.22 * np.sin(np.pi * u) ** 0.6 + norm(noise_f(n, 900, 7000)) * 0.12 * (1 - u * 0.6), tm - 0.05)
        ck = 0.0
        for k in range(18):
            ck += 0.12 * (1 - k / 22); nn = int(0.012 * SR); add(fx, noise_f(nn, 1500, 6000) * np.exp(-np.arange(nn) / SR * 200) * 2.2, tm + 0.05 + ck)
    elif e["type"] == "flip":                       # paper flip
        nn = int(0.22 * SR); add(fx, noise_f(nn, 1500, 8000) * np.sin(np.linspace(0, np.pi, nn)) * 0.9, tm); add(fx, thump(180, 0.12, 0.35), tm + 0.2)
    elif e["type"] == "stinger":                    # the reveal: sub boom, dark bell cluster, bright shimmer
        add(fx, thump(36, 1.8, 1.3), tm); add(fxr, bell(hz(62), 0.3, 1.0, 3.5), tm); add(fxr, bell(hz(68), 0.22, 1.0, 3.5), tm + 0.01); add(fxr, bell(hz(74), 0.12, 1.2, 3.0), tm + 0.02)
        nn = int(1.0 * SR); add(fx, norm(noise_f(nn, 2500, 9000)) * np.linspace(0, 1, nn) ** 2.5 * 0.3, tm - 0.9)
    elif e["type"] == "logo": add(fx, thump(40, 1.6, 1.1), tm); add(fxr, bell(hz(62), 0.35, 0.9, 3.5), tm); add(fxr, bell(hz(69), 0.2, 0.9, 3.5), tm + 0.02)
meta = [e for e in ev if e["type"] == "meta"]
for b in (meta[0]["beats"] if meta else []):
    tm = b["t0"]; per = 60.0 / b["bpm"]
    while tm < b["t1"]:
        g = min(1, (tm - b["t0"]) / 1.2) * 0.8 + 0.2; add(fx, thump(46, 0.35, 0.75 * g), tm); add(fx, thump(52, 0.3, 0.5 * g), tm + 0.22); tm += per
# ---- dark drone score: D minor, slow, plus sparse low piano-ish bells
mus = np.zeros(N)
def pad(f, length, att=2.0, rel=2.5):
    n = int((length + rel) * SR); tm = tt(n); s = np.zeros(n)
    for dt in (-0.005, 0.0, 0.005): s += np.sin(2 * np.pi * f * (1 + dt) * tm) + 0.3 * np.sin(2 * np.pi * 2 * f * (1 + dt) * tm + 0.6)
    return s * np.minimum(1, tm / att) * np.where(tm < length, 1, np.exp(-(tm - length) * 3 / rel)) / 3.5
chords = [[38, 45, 53], [36, 43, 51], [34, 41, 49], [38, 45, 52]]
for k, tm in enumerate(range(0, int(dur), 8)):
    for m in chords[k % 4]: add(mus, pad(hz(m), 8.0), tm, 0.5)
bn = [62, 65, 57, 62, 65, 60, 58]
for k, tm in enumerate(np.arange(1.2, dur - 2.5, 5.3)): add(mus, bell(hz(bn[k % len(bn)]), 0.28, 1.5, 3.2), tm)
mus = reverb(mus, 3.0, 0.5) * 0.30
fxs = reverb(fx, 1.2, 0.2); fxs += reverb(fxr, 2.4, 0.5)
bed = np.stack([rain, rain], 1) * 1.0 + np.stack([hum, hum], 1) * 1.0
sf.write(f"{ep}/music.wav", (mus + bed).astype(np.float32), SR); sf.write(f"{ep}/sfx.wav", fxs.astype(np.float32), SR)
vid = f"{ep}/video_silent.mp4"
cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", vid, "-i", f"{ep}/narration.wav", "-i", f"{ep}/music.wav", "-i", f"{ep}/sfx.wav", "-filter_complex",
       "[1:a]aresample=44100,highpass=f=70,pan=stereo|c0=c0|c1=c0,asplit=2[nar][key];[2:a]volume=0.9[mus];[mus][key]sidechaincompress=threshold=0.025:ratio=4:attack=30:release=500[duck];"
       "[3:a]volume=0.9[fx];[nar]volume=1.25[narv];[narv][duck][fx]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]",
       "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", "-shortest", f"{ep}/mix_tmp.mp4"]
subprocess.run(cmd, check=True)
meas = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f"{ep}/mix_tmp.mp4", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", meas)[-1]); gain = -14.0 - I
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{ep}/mix_tmp.mp4", "-c:v", "copy", "-af", f"volume={gain:.2f}dB,alimiter=limit=0.89:level=false", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", f"{ep}/final.mp4"], check=True)
os.remove(f"{ep}/mix_tmp.mp4"); print(f"final.mp4 written (loudness {I:.1f} -> -14 LUFS, gain {gain:+.1f} dB)")
