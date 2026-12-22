#!/bin/sh
# 声を作る／台本を直した後に作り直す、の1本道（2026-12-20 KOH「声の行単位キャッシュ、タイミングずれを自動で防ぐ」）
# 使い方（video/ で）: sh tools/voice/voice_update.sh <jobフォルダ> public/<回> --src src/proto/<回>/Full.tsx [--src ...] [--allow-renumber]
#   1) 読みチェック → 声（文ごとのキャッシュ：変わった文だけ作る）→ 間をつけて timeline.json
#   2) 語の時刻 chars.json（行ごとのキャッシュ：声が変わった行だけ測り直し、ほかの行は新しい行の頭に足し直す）
#   3) タイミング検査（cue の語が消えていないか・行の数・時刻の食い違い。× があれば 1 で止まる）
# 画面と字幕は timeline.json / chars.json から決まるので、ここが通れば行が伸び縮みしても絵と字幕はついてくる。
set -e
D=$(cd "$(dirname "$0")" && pwd)
JOB="$1"; OUT="$2"; shift 2
NODE=${NODE:-node}
sh "$D/synth_checked.sh" "$JOB" "$OUT"
python3 -I "$D/../cue/align.py" "$OUT"
"$NODE" "$D/check_timing.mjs" "$OUT" "$@"
