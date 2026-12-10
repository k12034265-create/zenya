#!/bin/bash
# 長い動画をクラウドで書き出す：CHUNKコマずつの区切りを P 本同時に書き出す。できた区切りは飛ばすので、途中で止まっても続きから再開できる。
# 使い方: tools/chunk_render.sh <entry.ts> <Composition> <区切りの置き場> <out.mp4> [P=4] [CHUNK=900]
set -uo pipefail
ENTRY=$1; COMP=$2; PD=$3; OUT=$4; P=${5:-4}; CH=${6:-900}
cd "$(dirname "$0")/.."
mkdir -p "$PD"
if [ ! -d "$PD/bundle" ]; then npx remotion bundle "$ENTRY" --out-dir "$PD/bundle" >/dev/null || exit 1; fi
TOTAL=$(node -e "require('@remotion/renderer').selectComposition({serveUrl:'$PD/bundle',id:'$COMP',browserExecutable:process.env.CHROME||undefined}).then(c=>console.log(c.durationInFrames))")
NCH=$(( (TOTAL+CH-1)/CH )); echo "コマ数 $TOTAL / 区切り $NCH"
job(){ i=$1; a=$((i*CH)); b=$((a+CH-1)); [ $b -ge $TOTAL ] && b=$((TOTAL-1)); f="$PD/part_$(printf %03d $i).mkv"
  [ -s "$f" ] && return 0
  CHROME_ARG=(); [ -n "${CHROME:-}" ] && CHROME_ARG=(--browser-executable="$CHROME")
  npx remotion render "$PD/bundle" "$COMP" "$f.tmp.mkv" --frames=$a-$b --concurrency=1 --gl=swangle --audio-codec=pcm-16 "${CHROME_ARG[@]}" > "$PD/log_$i.txt" 2>&1 && mv "$f.tmp.mkv" "$f" && echo "区切り $i できた"; }
export -f job; export PD CH TOTAL COMP CHROME
seq 0 $((NCH-1)) | xargs -P $P -I{} bash -c 'job {}'
miss=0; for i in $(seq 0 $((NCH-1))); do [ -s "$PD/part_$(printf %03d $i).mkv" ] || miss=1; done
[ $miss = 0 ] || { echo "まだ足りない区切りがある"; exit 1; }
ls "$PD"/part_*.mkv | sed "s/^/file '/;s/$/'/" > "$PD/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$PD/list.txt" -c:v copy -c:a aac -b:a 320k -movflags +faststart "$OUT" && echo "できた: $OUT"
