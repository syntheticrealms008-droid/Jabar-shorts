#!/bin/bash
# run the Three.js finishing pass over the given episode folders (default: 3-6)
cd "$(dirname "$0")"
EPS=("$@"); [ ${#EPS[@]} -eq 0 ] && EPS=(episodes/003-marathon-1904 episodes/004-eiffel-con episodes/005-project-pigeon episodes/006-wojtek)
for EP in "${EPS[@]}"; do echo "== $EP"; node engine/fx3d.mjs "$EP"; done
echo ALL_FX_DONE
