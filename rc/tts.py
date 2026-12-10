"""Multi-voice narration for Return Cycle: .venv/bin/python rc/tts.py rc/<dir>
Each line: {id, who, text, say?, pause?}; spec.voices maps who -> {voice, speed}. Writes narration.wav + timeline.json (line + word timings)."""
import json, re, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ep = sys.argv[1]
spec = json.load(open(f"{ep}/script.json"))
import os
GV = json.load(open("rc/voices.json")) if os.path.exists("rc/voices.json") else {}
spec["voices"] = {**GV, **spec.get("voices", {})}
# a line that starts a new page needs a beat of silence before it for the ink wipe
_panel = -1
for _ln in spec["lines"]:
    _sh = _ln.get("shot", "same")
    if _sh != "same" or _panel < 0:
        _panel += 1
        if _panel > 0 and _panel % 4 == 0: _ln["pause"] = max(_ln.get("pause", 0), 0.85)

k = Kokoro("models/kokoro-v1.0.onnx", "models/voices-v1.0.bin")
LEAD, TAIL, GAP, sr = spec.get("lead", 0.6), spec.get("tail", 2.8), 0.16, 24000

def syllables(w):
    w = re.sub(r"[^a-z0-9]", "", w.lower())
    if w.isdigit(): return max(2, len(w))
    return max(1, len(re.findall(r"[aeiouy]+", w)) - (1 if w.endswith("e") and len(w) > 3 else 0))

def trim(a, sr, thr=0.01):
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0: return a
    return a[max(0, idx[0] - int(0.02 * sr)): min(len(a), idx[-1] + int(0.06 * sr))]

chunks, words, lines, t = [np.zeros(int(LEAD * sr), dtype=np.float32)], [], [], LEAD
for i, ln in enumerate(spec["lines"]):
    v = spec["voices"][ln["who"]]
    if ln.get("pause"):
        chunks.append(np.zeros(int(ln["pause"] * sr), dtype=np.float32)); t += ln["pause"]
    a, _ = k.create(ln.get("say", ln["text"]), voice=v["voice"], speed=ln.get("speed", v.get("speed", 1.0)), lang="en-gb" if v["voice"].startswith("b") else "en-us")
    a = trim(a.astype(np.float32), sr)
    if v.get("gain"): a = a * v["gain"]
    dur = len(a) / sr
    toks = ln["text"].split()
    weights = [syllables(w) + (1.2 if re.search(r"[.,!?…]$", w) else 0) for w in toks]
    total, acc = sum(weights), 0.0
    for w, wt in zip(toks, weights):
        s0 = t + dur * acc / total; acc += wt
        words.append({"w": w, "start": round(s0, 3), "end": round(t + dur * acc / total, 3), "line": i})
    lines.append({"i": i, "id": ln["id"], "who": ln["who"], "text": ln["text"], "start": round(t, 3), "end": round(t + dur, 3)})
    chunks += [a, np.zeros(int(GAP * sr), dtype=np.float32)]
    t += dur + GAP
chunks.append(np.zeros(int(TAIL * sr), dtype=np.float32))
audio = np.concatenate(chunks)
sf.write(f"{ep}/narration.wav", audio, sr)
json.dump({"duration": round(len(audio) / sr, 3), "lines": lines, "words": words, "title": spec["title"]}, open(f"{ep}/timeline.json", "w"), indent=1)
print(f"narration {len(audio)/sr:.1f}s, {len(words)} words")
for l in lines: print(f"  {l['id']:>3} {l['who']:<8} {l['start']:6.2f} -> {l['end']:6.2f}  {l['text'][:60]}")
