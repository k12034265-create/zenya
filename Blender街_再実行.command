#!/bin/bash
ROOT="$(cd "$(dirname "$0")" && pwd)"
LOG="$ROOT/bl/run3_log.txt"; echo "start $(date)" > "$LOG"
BL=""
for p in /Applications/Blender.app /Applications/Blender*.app "$HOME/Applications/Blender.app"; do [ -x "$p/Contents/MacOS/Blender" ] && BL="$p/Contents/MacOS/Blender" && break; done
"$BL" -b -P "$ROOT/bl/make_assets.py" > "$ROOT/bl/blender_log.txt" 2>&1; echo "assets exit $?" >> "$LOG"
"$BL" -b -P "$ROOT/bl/lib_assets.py" > "$ROOT/bl/blender_lib_log.txt" 2>&1; echo "lib exit $?" >> "$LOG"
cp "$ROOT/bl/glb/"*.glb "$ROOT/video/public/glb/" 2>>"$LOG"
export PATH="$ROOT/tools/node/bin:$PATH"
NPX="node $ROOT/tools/npm/bin/npx-cli.js"
cd "$ROOT/video" || exit 1
$NPX remotion still src/indexBl.tsx BlCatalog "$ROOT/bl/catalog.png" > "$ROOT/bl/catalog_full.txt" 2>&1; echo "catalog exit $? $(date)" >> "$LOG"
$NPX remotion still src/indexBl.tsx OpenBl "$ROOT/bl/open_f540.png" --frame=540 > "$ROOT/bl/open_still_full.txt" 2>&1; echo "openstill exit $? $(date)" >> "$LOG"
$NPX remotion render src/indexBl.tsx OpenBl "$ROOT/bl/ep01_opening_bl.mp4" > "$ROOT/bl/open_render_full.txt" 2>&1; echo "render exit $? $(date)" >> "$LOG"
echo "DONE $(date)" >> "$LOG"
