#!/bin/bash
# 書き出したmp4のBGMが入っているか、音量を測って確かめる。見せる前に必ず実行。
# 使い方: tools/check_bgm.sh 動画.mp4 [BGMなしの声だけ音量(任意)]
# 判定: 冒頭3〜29秒の平均音量が 40〜100秒の平均より1dB以上大きければ合格（0.16→0.09の段差）。ほぼ無音なら不合格。
set -e
f="$1"; [ -f "$f" ] || { echo "使い方: $0 動画.mp4"; exit 2; }
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
m(){ ffmpeg -nostats -hide_banner -ss "$1" -t "$2" -i "$f" -af volumedetect -vn -f null - 2>&1 | grep mean_volume | sed 's/.*mean_volume: //;s/ dB//'; }
a=$(m 3 26); b=$(m 40 60)
echo "長さ ${dur}s / 冒頭3〜29秒の平均 ${a} dB / 40〜100秒の平均 ${b} dB"
awk -v a="$a" -v b="$b" 'BEGIN{ if(a<-60||b<-60){print "NG: ほぼ無音。BGMも声も入っていない"; exit 1}
 d=a-b; if(d>=1.0){printf "OK: 冒頭が %.1f dB 大きい（BGMの段差あり）\n",d}else{printf "NG: 冒頭との差 %.1f dB。BGMが入っていない可能性。声のみ版と比べて確認\n",d; exit 1} }'
