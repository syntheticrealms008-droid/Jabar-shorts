#!/bin/bash
# Build an episode end to end: ./make.sh episodes/<id> [music-seed]
set -e
cd "$(dirname "$0")"
EP="$1"; SEED="${2:-1}"
[ -f "$EP/timeline.json" ] || .venv/bin/python tts.py "$EP"
node engine/render.mjs "$EP"
.venv/bin/python engine/audio.py "$EP" --seed "$SEED"
ffmpeg -hide_banner -nostats -i "$EP/final.mp4" -af ebur128=peak=true -f null - 2>&1 | grep -A8 Summary | grep -E ' I:'
# optional Three.js finishing pass -> $EP/final_3d.mp4 (set FX3D=1)
[ "${FX3D:-0}" = 1 ] && node engine/fx3d.mjs "$EP" || true
