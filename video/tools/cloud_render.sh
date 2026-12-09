#!/bin/bash
# クラウドで速く書き出す：動画を P 個に区切り、別々のChrome（各1並列）で同時に書き出してからつなぐ。
# （1つのChromeを並列にすると画面が3x3に崩れるため、この形にする）
# 使い方: tools/cloud_render.sh <entry.ts> <Composition> <out.mp4> [P=4] [追加のremotion引数...]
#   例: tools/cloud_render.sh src/indexK.ts CineK out/kodomo_full.mp4 4
# 音は区切りごとに無圧縮（PCM）で書き出し、つなぐ時にまとめてAACにする（つなぎ目でプチッとならないように）。
set -euo pipefail
ENTRY=$1; COMP=$2; OUT=$3; P=${4:-$(nproc)}; shift 4 || shift $#
EXTRA=("$@")
cd "$(dirname "$0")/.."
W=$(mktemp -d /tmp/zr_XXXX)
echo "[1/3] まとめる（bundle）"
npx remotion bundle "$ENTRY" --out-dir "$W/bundle" >/dev/null
TOTAL=$(node -e "require('@remotion/renderer').selectComposition({serveUrl:'$W/bundle',id:'$COMP',browserExecutable:process.env.CHROME||undefined}).then(c=>console.log(c.durationInFrames))")
FROM=${FROM:-0}; TO=${TO:-$((TOTAL-1))}   # 一部だけ試すとき: FROM=3000 TO=3599
TOTAL=$((TO-FROM+1))
echo "コマ数: $TOTAL  並列: $P"
N=$(( (TOTAL + P - 1) / P ))
echo "[2/3] $P 個に分けて同時に書き出す"
S=$(date +%s); pids=()
for i in $(seq 0 $((P-1))); do
  a=$((FROM+i*N)); b=$((a+N-1)); [ $b -gt $TO ] && b=$TO; [ $a -gt $b ] && continue
  npx remotion render "$W/bundle" "$COMP" "$W/part_$(printf %02d $i).mkv" --frames=$a-$b --concurrency=1 --gl=swangle --audio-codec=pcm-16 "${EXTRA[@]}" > "$W/part_$i.log" 2>&1 &
  pids+=($!)
done
fail=0; for p in "${pids[@]}"; do wait $p || fail=1; done
[ $fail = 0 ] || { echo "区切りの書き出しに失敗。ログ: $W/part_*.log"; exit 1; }
echo "  映像 $(( $(date +%s)-S ))秒"
echo "[3/3] つなぐ"
ls "$W"/part_*.mkv | sed "s/^/file '/;s/$/'/" > "$W/list.txt"
mkdir -p "$(dirname "$OUT")"
if ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$W/part_00.mkv" | grep -q .; then
  ffmpeg -v error -y -f concat -safe 0 -i "$W/list.txt" -c:v copy -c:a aac -b:a 320k -movflags +faststart "$OUT"
else
  ffmpeg -v error -y -f concat -safe 0 -i "$W/list.txt" -c copy -movflags +faststart "$OUT"
fi
F=$(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 "$OUT")
echo "できた: $OUT（$F / $TOTAL コマ, 合計 $(( $(date +%s)-S ))秒）"
[ "$F" = "$TOTAL" ] || { echo "コマ数が合わない"; exit 1; }
