#!/bin/bash
# 書き出したmp4のBGMが入っているか、音量を測って確かめる。見せる前に必ず実行。
# 使い方: tools/check_bgm.sh 動画.mp4
# 判定: 声の切れ目（BGMだけ鳴っている所）で、冒頭3〜29秒が後半より2dB以上大きければ合格（0.16→0.09の段差）。
# 中身は tools/bgm_level.mjs（gate_check と同じ測り方）。区間の平均では声に埋もれて誤検出するのでやめた（2026-12-12）。
f="$1"; [ -f "$f" ] || { echo "使い方: $0 動画.mp4"; exit 2; }
exec node "$(dirname "$0")/bgm_level.mjs" "$f"
