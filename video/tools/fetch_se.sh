#!/bin/bash
# 効果音を video/public/se/ に置く（ファイルは再配布禁止なので git に入れない）。
# 置き場の順：1) 引数のフォルダ 2) Mac ~/Movies/超知能/素材/se 3) クラウド /mnt/project-files/assets_audio/se
# どこにも無いときは入手先URLを表示する（効果音ラボ、商用・収益化OK・クレジット不要・再配布禁止）。
set -e
cd "$(dirname "$0")/.."
dst=public/se; mkdir -p "$dst"
files="data-analysis1.mp3 logo-animation1.mp3 decision40.mp3 decision13.mp3"
for src in "$1" "$HOME/Movies/超知能/素材/se" "/mnt/project-files/assets_audio/se"; do
  [ -n "$src" ] && [ -f "$src/data-analysis1.mp3" ] && { for f in $files; do cp "$src/$f" "$dst/"; done; echo "OK: $src から $dst へ置きました"; exit 0; }
done
echo "NG: 効果音が見つかりません。次のページの「データ解析」「文字アニメーション1」を正規の手順で保存し、$dst に置いてください："
echo "  https://soundeffect-lab.info/sound/anime/"
echo "  https://soundeffect-lab.info/sound/button/ （ピロン=decision40、ピン=decision13）"
exit 1
