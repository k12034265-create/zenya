#!/bin/bash
# 見せる前の自動チェック一括（全編・ショートの書き出し前後に必ず回す。1つでも ×（問題）があれば見せない）
# 使い方: cd video && GL=swangle ./precheck.sh --entry src/index16f.ts --id Cine16F [--mp4 書き出し済み.mp4] [--step 0.5] [--out precheck_out]
#   1) check_geom.mjs : 3Dの浮き・めり込み・ちらつき／人が物や人に食い込む(貫通)／人の向きと進行方向のずれ(後ろ向き歩き)  … 書き出し前でも回せる
#   1b) check_vehicles.mjs : 車・トラック・バスの前の向きと進む向きのずれ（横滑り・後ろ向き）
#   2) --mp4 を渡したとき: jitter_check.py（揺れ・ちらつき）、解像度(1080p必須)、明るさ（暗すぎたら×）・16コマシート
#   3) --script 台本（timeline.json か lines.ts）: 冒頭30秒の否定の言い回し（2回以上で×）
# 何を止めるかの見本は zenya-notes の rules/資料/失敗の見本集.md
set -u
OUT=precheck_out;MP4="";SCRIPT="";ARGS=()
while [ $# -gt 0 ]; do case "$1" in --mp4) MP4="$2";shift 2;; --script) SCRIPT="$2";shift 2;; --out) OUT="$2";shift 2;; *) ARGS+=("$1");shift;; esac; done
mkdir -p "$OUT";RC=0
# SKIP_GEOM=1：同じコードで回した geom.txt と vehicle.txt が OUT にあれば使い回す（書き出し後に --mp4 の検査だけ足すとき）
if [ "${SKIP_GEOM:-}" = 1 ] && [ -f "$OUT/geom.txt" ]; then G=$(head -1 "$OUT/geom.txt" | grep -q "問題(見せない) 0件" && echo 0 || echo 1); else
node check_geom.mjs "${ARGS[@]}" --out "$OUT/geom" > "$OUT/geom.log" 2>&1; G=$?; fi
[ $G -ne 0 ] && RC=1
SUM="幾何検査: $(head -1 "$OUT/geom.txt" 2>/dev/null || echo '実行失敗(geom.log を見る)')"
# 車・トラック・バスの向きと進む向きのずれ（SceneLint が VehicleLint も出す）
if [ "${SKIP_GEOM:-}" = 1 ] && [ -f "$OUT/vehicle.txt" ]; then V=$(head -1 "$OUT/vehicle.txt" | grep -q "問題(見せない) 0件" && echo 0 || echo 1); else
node check_vehicles.mjs "${ARGS[@]}" --out "$OUT/vehicle" > "$OUT/vehicle.log" 2>&1; V=$?; fi
[ $V -ne 0 ] && RC=1
SUM="$SUM
車の向き: $(head -1 "$OUT/vehicle.txt" 2>/dev/null || echo '実行失敗(vehicle.log を見る)')"
if [ -n "$MP4" ]; then
  python3 jitter_check.py "$MP4" "$OUT/jitter" > "$OUT/jitter.log" 2>&1; J=$?
  JN=$(grep -o '揺れの疑い [0-9]*' "$OUT/jitter/report.txt" 2>/dev/null | grep -o '[0-9]*$' || echo '?')
  SUM="$SUM
揺れ検査: 疑い ${JN}か所（0でなければ $OUT/jitter の画像を拡大で見て、意図した動きか本物の揺れかを分けて書く）"
  [ $J -ne 0 ] && RC=1
  # 解像度（投稿用は1080p必須）
  WH=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$MP4" | head -1 | sed 's/x$//')
  case "$WH" in 1920x1080|1080x1920) SUM="$SUM
解像度: $WH OK";; *) SUM="$SUM
解像度: $WH ×（投稿用は1080p）";RC=1;; esac
  # 16コマシートと明るさ（基準回と並べて目で比べる。判定はしない）
  D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$MP4")
  ffmpeg -v error -y -i "$MP4" -vf "fps=16/$D,scale=480:-1,tile=4x4" -frames:v 1 "$OUT/16コマ.jpg"
  ffmpeg -v error -i "$MP4" -vf "fps=1/4,scale=160:-1,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=$OUT/bright.y" -f null -
  # 暗さ（2026-12-16 見本集 #3「暗いのはデザインと3Dの問題」）: 4秒ごとの明るさ(0〜255)で、60未満を暗いコマとする。
  #   平均80未満・暗いコマ25%超・暗いコマが30秒以上続く、のどれかで ×（基準回ep13は平均127・暗い16%、KOHが暗いと言った回は平均72・38%）。基準回でも20秒の暗さはあるので30秒で止める
  BR=$(grep -o 'YAVG=[0-9.]*' "$OUT/bright.y" | cut -d= -f2 | awk '{s+=$1; if($1<60){k++;r++; if(r>mx)mx=r}else r=0; n++} END{if(n){a=s/n;p=100*k/n;bad=(a<80||p>25||mx*4>=32); printf "平均%.0f 暗いコマ%d%% いちばん長い暗さ%d秒 %s", a, p, mx*4, bad?"×（明るくする：壁・空・光を明るい色に）":"OK"}}')
  SUM="$SUM
明るさ: $BR（16コマシート $OUT/16コマ.jpg）"
  case "$BR" in *×*) RC=1;; esac
else SUM="$SUM
揺れ検査: 未実施（--mp4 を渡す。書き出し後に必ず回す）"; fi
if [ -n "$SCRIPT" ]; then OP=$(node tools/check_opening.mjs "$SCRIPT" 2>&1); [ $? -ne 0 ] && RC=1
  SUM="$SUM
$(echo "$OP" | head -1)"
else SUM="$SUM
冒頭の否定: 未実施（--script に timeline.json か lines.ts を渡す）"; fi
echo "$SUM"|tee "$OUT/summary.txt"
[ $RC -eq 0 ] && echo "判定: OK" || echo "判定: ×（見せない。summary.txt と geom.txt の × を直す）"
exit $RC
