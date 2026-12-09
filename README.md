# Jabar Shorts

Studio for a faceless YouTube Shorts channel of short, true, funny history stories. Everything is original and generated in code:
narration (Kokoro TTS), animation (SVG drawn in headless Chromium), music and sound effects (synthesized with numpy), and an
optional Three.js finishing pass (3D camera parallax, dust, bloom, grade).

## Setup
```bash
npm install                       # fonts + three.js
npx esbuild node_modules/three/build/three.module.js --bundle --format=iife --global-name=THREE --minify --outfile=engine/three.iife.js
python3 -m venv .venv && .venv/bin/pip install kokoro-onnx soundfile numpy
mkdir models && cd models         # model files: github.com/thewh1teagle/kokoro-onnx releases (model-files-v1.0)
#   kokoro-v1.0.onnx, voices-v1.0.bin
```
Needs `ffmpeg` and Playwright with Chromium.

## Build an episode
```bash
./make.sh episodes/003-marathon-1904 3     # narration -> frames -> music/sfx mix -> final.mp4 (-14 LUFS)
node engine/fx3d.mjs episodes/003-marathon-1904   # Three.js finishing pass -> final_3d.mp4
```
Each `episodes/<id>/` holds `script.json` (title, hook, lines), `scenes.js` (the drawn scenes), `timeline.json` (word timings).

## Videos
Finished videos live in `videos/` and are served from `raw.githubusercontent.com` for scheduling.
`schedule.json` / `SCHEDULE.md` hold each episode's title, description, tags and publish time (2:00 PM Eastern, one per day).
