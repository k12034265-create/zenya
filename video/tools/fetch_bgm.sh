#!/bin/bash
# BGMファイルを video/public/bgm/bgm.mp3 に置く。置き場は非公開リポジトリ（音源の権利を確認するまで公開に置かない）。
# 使い方: tools/fetch_bgm.sh   （zenya-notes が ../../zenya-notes にある、または ZENYA_NOTES でパス指定）
set -e
d="$(cd "$(dirname "$0")/.." && pwd)"; mkdir -p "$d/public/bgm"
for s in "${ZENYA_NOTES:-}" "$d/../../zenya-notes" "$HOME/zenya-notes"; do
  [ -n "$s" ] && [ -f "$s/assets/bgm/bgm.mp3" ] && { cp "$s/assets/bgm/bgm.mp3" "$d/public/bgm/bgm.mp3"; echo "置いた: $d/public/bgm/bgm.mp3"; exit 0; }
done
echo "bgm.mp3 が見つからない。zenya-notes の assets/bgm/bgm.mp3 を確認（add_repo で追加）"; exit 1
