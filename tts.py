"""Narrate an episode: one clip per line, then build narration.wav and timeline.json
with per-word timings (estimated by syllable weight inside each line)."""
import json, re, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ep = sys.argv[1]
spec = json.load(open(f"{ep}/script.json"))
k = Kokoro("models/kokoro-v1.0.onnx", "models/voices-v1.0.bin")
voice, speed = spec.get("voice", "am_michael"), spec.get("speed", 1.1)
lang = "en-gb" if voice.startswith("b") else "en-us"
GAP, LEAD, TAIL = 0.18, 0.25, 0.9   # pause between lines, silence before/after

def syllables(w):
    w = re.sub(r"[^a-z0-9]", "", w.lower())
    if w.isdigit(): return max(2, len(w))
    return max(1, len(re.findall(r"[aeiouy]+", w)) - (1 if w.endswith("e") and len(w) > 3 else 0))

def trim(a, sr, thr=0.01):
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0: return a, 0.0
    s, e = max(0, idx[0] - int(0.02*sr)), min(len(a), idx[-1] + int(0.06*sr))
    return a[s:e], s / sr

chunks, words, lines, t, sr = [], [], [], LEAD, 24000
chunks.append(np.zeros(int(LEAD*sr), dtype=np.float32))
for i, ln in enumerate(spec["lines"]):
    a, sr = k.create(ln.get("say", ln["text"]), voice=voice, speed=speed, lang=lang)
    a, _ = trim(a.astype(np.float32), sr)
    dur = len(a) / sr
    toks = ln["text"].split()
    weights = [syllables(w) + (1.2 if re.search(r"[.,!?…]$", w) else 0) for w in toks]
    total, acc = sum(weights), 0.0
    for w, wt in zip(toks, weights):
        start = t + dur * acc / total; acc += wt
        words.append({"w": w, "start": round(start, 3), "end": round(t + dur * acc / total, 3), "line": i})
    lines.append({"i": i, "scene": ln["scene"], "text": ln["text"], "start": round(t, 3), "end": round(t + dur, 3)})
    chunks += [a, np.zeros(int(GAP*sr), dtype=np.float32)]
    t += dur + GAP
chunks.append(np.zeros(int(TAIL*sr), dtype=np.float32))
audio = np.concatenate(chunks)
sf.write(f"{ep}/narration.wav", audio, sr)
json.dump({"duration": round(len(audio)/sr, 3), "lines": lines, "words": words, "title": spec["title"]},
          open(f"{ep}/timeline.json", "w"), indent=1)
print(f"narration {len(audio)/sr:.1f}s, {len(words)} words, {len(lines)} lines")
