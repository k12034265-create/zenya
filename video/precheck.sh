#!/bin/bash
# 見せる前の自動チェック一括（全編・ショートの書き出し前後に必ず回す。1つでも ×（問題）があれば見せない）
# 使い方: cd video && GL=swangle ./precheck.sh --entry src/index16f.ts --id Cine16F [--mp4 書き出し済み.mp4] [--step 0.5] [--out precheck_out]
# 全編の後（標準 2026-12-20）: ./precheck.sh --geom-from <lint_scenes の出力> --geom-from <--cuts の出力> --mp4 本編.mp4 --script 台本 --out precheck_out
#   （当たり検査は tools/lint_scenes.mjs で場面ができた時に済ませておく。ここでは全編を回し直さない）
#   1) check_geom.mjs : 3Dの浮き・めり込み・ちらつき／人が物や人に食い込む(貫通)／人の向きと進行方向のずれ(後ろ向き歩き)  … 書き出し前でも回せる
#   1b) check_vehicles.mjs : 車・トラック・バスの前の向きと進む向きのずれ（横滑り・後ろ向き）
#   2) --mp4 を渡したとき: jitter_check.py（揺れ・ちらつき）、解像度(1080p必須)、明るさ（暗すぎたら×）・16コマシート
#   3) --script 台本（timeline.json か lines.ts）: 冒頭30秒の否定の言い回し（2回以上で×）
# 何を止めるかの見本は zenya-notes の rules/資料/失敗の見本集.md
set -u
OUT=precheck_out;MP4="";SCRIPT="";ARGS=();GEOMFROM=()
while [ $# -gt 0 ]; do case "$1" in --mp4) MP4="$2";shift 2;; --script) SCRIPT="$2";shift 2;; --out) OUT="$2";shift 2;; --geom-from) GEOMFROM+=("$2");shift 2;; *) ARGS+=("$1");shift;; esac; done
mkdir -p "$OUT";RC=0
if [ ${#GEOMFROM[@]} -gt 0 ]; then
  # 当たり検査はクラウドで先に回した結果を使う（tools/lint_scenes.mjs の出力フォルダ。場面ごと＋切り替わりの前後 --cuts を並べて渡せる）
  # 2026-12-20 KOH「場面ができたらクラウドで先行検査、全編完成後は最終確認だけ、Macは書き出し専用」
  OUT="$OUT" node -e '
    const fs=require("fs");let bad=0,warn=0,step=[],body=[],id="";
    for(const d of process.argv.slice(1)){const t=fs.readFileSync(d+"/geom.txt","utf8").split("\n");const m=t[0].match(/幾何検査 (\S+)\s+サンプル間隔(\S+)秒\s+問題\(見せない\) (\d+)件／注意 (\d+)件/);
      if(!m){console.error("geom.txt の形が違う: "+d);process.exit(2);} id=m[1];step.push(m[2]);bad+=+m[3];warn+=+m[4];body.push("--- "+d+"："+t[0],...t.slice(1).filter(Boolean));}
    fs.writeFileSync(process.env.OUT+"/geom.txt","幾何検査 "+id+"  サンプル間隔"+step.join("と")+"秒  問題(見せない) "+bad+"件／注意 "+warn+"件\n"+body.join("\n")+"\n");process.exit(bad?1:0);' "${GEOMFROM[@]}"; G=$?
  [ $G -ne 0 ] && RC=1
  SUM="幾何検査: $(head -1 "$OUT/geom.txt" 2>/dev/null || echo '実行失敗')"
  if grep -q '車の向きも' "${GEOMFROM[0]}/geom.txt"; then SUM="$SUM
車の向き: lint_scenes --vehicles の結果に含む"; else SUM="$SUM
車の向き: 未実施（動く車がある回は lint_scenes に --vehicles を付ける）"; fi
else
node check_geom.mjs "${ARGS[@]}" --out "$OUT/geom" > "$OUT/geom.log" 2>&1; G=$?
[ $G -ne 0 ] && RC=1
SUM="幾何検査: $(head -1 "$OUT/geom.txt" 2>/dev/null || echo '実行失敗(geom.log を見る)')"
# 車・トラック・バスの向きと進む向きのずれ（SceneLint が VehicleLint も出す）
node check_vehicles.mjs "${ARGS[@]}" --out "$OUT/vehicle" > "$OUT/vehicle.log" 2>&1; V=$?
[ $V -ne 0 ] && RC=1
SUM="$SUM
車の向き: $(head -1 "$OUT/vehicle.txt" 2>/dev/null || echo '実行失敗(vehicle.log を見る)')"
fi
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
