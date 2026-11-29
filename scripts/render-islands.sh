#!/bin/sh
# usage: scripts/render-islands.sh <blend-dir> [names...]   -> public/islands/<name>.png (8-frame strip) + .json
set -e
BLENDER=/Applications/Blender.app/Contents/MacOS/Blender
SK="$HOME/.claude/skills/picture-to-pixel/scripts"
dir="$1"; shift
[ $# -eq 0 ] && set -- usapang-1 usapang-2 usapang-3 usapang-4 kanegosyo kasosyo
for n in "$@"; do
  "$BLENDER" -b "$dir/$n.blend" --python "$SK/pixel_sprites.py" -- --collection Island --name "$n" \
    --style hq-iso --palette none --tile-width 52 --max-materials 32 --chroma 1.2 --saturation 1.25 \
    --frames 1-8 --fps 8 --no-preview --out public/islands | grep -iE "error|px|colour|$n" | tail -2
done
