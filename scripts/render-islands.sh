#!/bin/sh
# usage: scripts/render-islands.sh <blend-dir> [names...]   -> public/islands/<name>.png (8-frame strip) + .json
# Renderer: the blender-pixel-assets skill; set PIXEL_SPRITES to its scripts/pixel_sprites.py.
set -e
BLENDER=/Applications/Blender.app/Contents/MacOS/Blender
dir="$1"; shift
[ $# -eq 0 ] && set -- usapang-1 usapang-2 usapang-3 usapang-4 kanegosyo-1 kanegosyo-2 kanegosyo-3 kanegosyo-4 kasosyo-1 kasosyo-2 kasosyo-3 kasosyo-4 sedpi-1
for n in "$@"; do
  "$BLENDER" -b "$dir/$n.blend" --python "$PIXEL_SPRITES" -- --collection Island --name "$n" \
    --start-angle 270 --tile-width 66 --colors 64 --saturation 1.15 --frames 1-8 --fps 8 --no-preview --out public/islands 2>&1 | grep -iE "^Traceback|Error:|wrote" || true
done
