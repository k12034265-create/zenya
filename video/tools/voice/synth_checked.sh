#!/bin/sh
# 読みチェックを通った場合だけ声を作る（Mac・クラウド共通）。使い方: synth_checked.sh <jobフォルダ> <出力フォルダ>
# job_full.json: {"speaker":"まい","style":"ノーマル","params":{"speedScale":1.15,"intonationScale":1.2,"tempoDynamicsScale":1.15},"chapters":[章の頭の行番号],"pause":{"行番号":秒},"lines":[...],"only":[...]}
# 既定で文ごとに合成し、pace.mjs が間を付けて NNN.wav と timeline.json（動画・字幕の割り付け）を作る。旧来の行まるごとは "pace": false
D=$(cd "$(dirname "$0")" && pwd)
NODE=${NODE:-node}
"$NODE" "$D/check_reading.mjs" "$1" || exit 1
exec "$NODE" "$D/synth_full.mjs" "$1" "$2"
