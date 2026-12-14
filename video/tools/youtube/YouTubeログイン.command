#!/bin/bash
# 超知能の前夜：YouTube 公式APIにログインする（最初の1回と、合鍵が切れた時）
cd "$(dirname "$0")"
export PATH="$HOME/Movies/超知能/tools/node/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
node yt.mjs auth && node yt.mjs stats | head -20
echo
echo "終わったら、この窓は閉じてかまいません。"
read -n 1
