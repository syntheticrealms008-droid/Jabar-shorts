"""Original background music + sound effects, generated from scratch (no samples, no licenses needed),
then mixed with narration and loudness-normalized to YouTube's -14 LUFS.
Usage: python engine/audio.py episodes/<id> [--seed N]"""
import json, subprocess, sys
import numpy as np, soundfile as sf

SR = 44100
ep = sys.argv[1]
seed = int(sys.argv[sys.argv.index('--seed') + 1]) if '--seed' in sys.argv else 1
tl = json.load(open(f"{ep}/timeline.json"))
cuts = json.load(open(f"{ep}/cuts.json")) if __import__('os').path.exists(f"{ep}/cuts.json") else []
dur = tl["duration"]
rng = np.random.default_rng(seed)

def pluck(freq, length, decay=0.996, bright=0.5):
    """Karplus-Strong plucked string (ukulele-ish)."""
    n = int(SR * length); p = max(2, int(SR / freq))
    buf = rng.uniform(-1, 1, p) * bright + rng.uniform(-1, 1, p) * (1 - bright) * 0.3
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = decay * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return out * np.exp(-np.linspace(0, 3.5, n))

def note(m):  # midi -> Hz
    return 440.0 * 2 ** ((m - 69) / 12)

def music(total):
    bpm = 112; beat = 60 / bpm; bar = beat * 4
    keys = [(60, [60, 64, 67]), (67, [67, 71, 74]), (69, [69, 72, 76]), (65, [65, 69, 72])]  # C G Am F
    rot = seed % 4; keys = keys[rot:] + keys[:rot]
    mel_pat = [0, 2, 1, 2, 0, 2, 1, 2]
    out = np.zeros(int(SR * (total + 2)))
    cache = {}
    def add(sig, t, gain):
        i = int(t * SR); j = min(len(out), i + len(sig))
        if i < len(out): out[i:j] += sig[: j - i] * gain
    t, b = 0.0, 0
    while t < total:
        root, chord = keys[b % 4]
        for k in range(8):  # eighth-note arpeggio
            m = chord[mel_pat[k]] + 12
            if m not in cache: cache[m] = pluck(note(m), 0.6)
            add(cache[m], t + k * beat / 2 + (0.012 if k % 2 else 0), 0.22 if k % 2 else 0.3)
        for k in (0, 2):  # bass on beats 1 and 3
            m = root - 24
            if ('b', m) not in cache: cache[('b', m)] = pluck(note(m), 1.2, decay=0.998, bright=0.2)
            add(cache[('b', m)], t + k * beat, 0.55)
        for k in range(4):  # soft shaker on off-beats
            n = int(0.05 * SR); sh = rng.uniform(-1, 1, n) * np.exp(-np.linspace(0, 6, n))
            sh = np.diff(sh, prepend=0)  # crude high-pass
            add(sh, t + k * beat + beat / 2, 0.05)
        t += bar; b += 1
    out = out[: int(SR * total)]
    fade = int(SR * 1.0); out[-fade:] *= np.linspace(1, 0, fade)
    return out / (np.max(np.abs(out)) + 1e-9) * 0.9

def whoosh(length=0.35):
    n = int(SR * length); x = rng.normal(0, 1, n)
    env = np.sin(np.linspace(0, np.pi, n)) ** 2
    # sweep a simple one-pole low-pass from dark to bright
    y = np.zeros(n); a_vals = np.linspace(0.02, 0.35, n); acc = 0.0
    for i in range(n):
        acc += a_vals[i] * (x[i] - acc); y[i] = acc
    return y * env / (np.max(np.abs(y)) + 1e-9)

total = dur
mus = music(total)
fx = np.zeros(int(SR * total))
w = whoosh()
for c in cuts:
    i = int(max(0, c - 0.15) * SR); j = min(len(fx), i + len(w)); fx[i:j] += w[: j - i] * 0.5
sf.write(f"{ep}/music.wav", mus, SR)
sf.write(f"{ep}/sfx.wav", fx, SR)

# mix: narration up front, music ducked underneath, sfx light; normalize to -14 LUFS for YouTube
cmd = ["ffmpeg", "-y", "-loglevel", "error",
       "-i", f"{ep}/video_silent.mp4", "-i", f"{ep}/narration.wav", "-i", f"{ep}/music.wav", "-i", f"{ep}/sfx.wav",
       "-filter_complex",
       "[1:a]aresample=44100,volume=1.0,asplit=2[nar][key];"
       "[2:a]volume=0.16[mus];"
       "[mus][key]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[duck];"
       "[3:a]volume=0.35[fx];"
       "[nar][duck][fx]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]",
       "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
       "-movflags", "+faststart", "-shortest", f"{ep}/final.mp4"]
cmd[-1] = f"{ep}/mix_tmp.mp4"
subprocess.run(cmd, check=True)
# second pass: measure integrated loudness and correct gain to land on -14 LUFS (peak-limited)
import re as _re
meas = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f"{ep}/mix_tmp.mp4", "-af", "ebur128=peak=true", "-f", "null", "-"],
                      capture_output=True, text=True).stderr
I = float(_re.findall(r"I:\s+(-?[\d.]+) LUFS", meas)[-1])
gain = -14.0 - I
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{ep}/mix_tmp.mp4", "-c:v", "copy",
                "-af", f"volume={gain:.2f}dB,alimiter=limit=0.89:level=false", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                "-movflags", "+faststart", f"{ep}/final.mp4"], check=True)
__import__('os').remove(f"{ep}/mix_tmp.mp4")
print(f"final.mp4 written (loudness {I:.1f} -> -14 LUFS target, gain {gain:+.1f} dB)")
