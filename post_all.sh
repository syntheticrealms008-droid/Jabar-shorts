#!/bin/bash
# For each history episode: wait for its build, run the Three.js finishing pass, compress for hosting.
cd "$(dirname "$0")"; mkdir -p out
for e in "$@"; do
  until grep -q "I: .*LUFS" episodes/$e/build.log 2>/dev/null; do sleep 10; done
  node engine/fx3d.mjs episodes/$e > episodes/$e/fx.log 2>&1
  ffmpeg -y -loglevel error -i episodes/$e/final_3d.mp4 -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -c:a copy -movflags +faststart out/$e.mp4
  echo "done $e"
done
echo POST_ALL_DONE
