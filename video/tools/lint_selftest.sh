#!/bin/bash
# 失敗の見本集の検査が効いているかの自己テスト（検査を直したら回す。2026-12-16）
# 悪い作りを置いた0〜2秒で7種類が全部出て、正しく置いた2〜4秒では何も出ないことを確かめる
# 使い方（video/ で）: GL=swangle CHROME=… tools/lint_selftest.sh
set -u; cd "$(dirname "$0")/.."
OUT=/tmp/lint_selftest; mkdir -p $OUT
node check_geom.mjs --entry src/indexLintTest.tsx --id LintSelfTest --step 1 --same 3 --out $OUT/geom > $OUT/log 2>&1
RC=0
for k in 字が地に溶ける 壁と同じ面 車輪が寝ている 座りの浮き 札が主役にかぶる 同じ舞台が長い; do
  grep -q "$k" $OUT/geom.txt && echo "○ $k を見つけた" || { echo "× $k を見つけられない"; RC=1; }
done
# 正しく置いた後半（2秒〜）に、知らせるだけ以外の × が出ていないこと
if grep -E '^× 0:0[2-9]' $OUT/geom.txt; then echo "× 正しく置いた物を問題にした（誤検出）"; RC=1; else echo "○ 正しく置いた物は通った"; fi
# 書き出し後の検査：BGMの差・暗さ・冒頭の否定
printf '超知能は、ただの機械ではありません。\nそれは道具でもありません。\n' > $OUT/t.txt
node tools/check_opening.mjs $OUT/t.txt > /dev/null && { echo "× 冒頭の否定2回を見逃した"; RC=1; } || echo "○ 冒頭の否定 を見つけた"
exit $RC
