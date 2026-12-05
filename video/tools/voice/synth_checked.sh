#!/bin/sh
# 読みチェックを通った場合だけ声を作る（Mac・クラウド共通）。使い方: synth_checked.sh <jobフォルダ> <出力フォルダ>
# job_full.json: {"speaker":"まい","style":"ノーマル","params":{"speedScale":1.15,"postPhonemeLength":0.45},"lines":[...],"only":[...]}
D=$(cd "$(dirname "$0")" && pwd)
NODE=${NODE:-node}
"$NODE" "$D/check_reading.mjs" "$1" || exit 1
exec "$NODE" "$D/synth_full.mjs" "$1" "$2"
