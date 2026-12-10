#!/bin/bash
# ./rc/make_short.sh rc/season1/e01s02  -> tts, render, mix, compress to out/rc-<name>.mp4
set -e
cd "$(dirname "$0")/.."
D="$1"; N=$(basename "$D")
[ -f "$D/timeline.json" ] && [ "$D/timeline.json" -nt "$D/script.json" ] || .venv/bin/python rc/tts.py "$D" > "$D/tts.log" 2>&1
node rc/render.mjs "$D" > "$D/render.log" 2>&1
.venv/bin/python rc/audio.py "$D" > "$D/audio.log" 2>&1
ffmpeg -v error -y -i "$D/final.mp4" -c:v libx264 -preset slow -crf 28 -maxrate 3500k -bufsize 7M -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "out/rc-$N.mp4"
python3 -c "import os,sys
for f in ('video_silent.mp4','final.mp4','music.wav','sfx.wav'):
    p=os.path.join(sys.argv[1],f)
    os.path.exists(p) and os.remove(p)" "$D"
echo "done $N $(ffprobe -v error -show_entries format=duration -of csv=p=0 out/rc-$N.mp4)s"
