#!/bin/sh
# 部品を作る前に、既存の部品（キット）を検索する。使い方: tools/kit_lookup.sh 人 Person 椅子 ...
cd "$(dirname "$0")/.."
for k in "$@"; do
  echo "== $k =="
  grep -n -i -- "$k" 部品キット_メモ.md | cut -c1-200 | head -8
  grep -n -i -E "^export (const|function) [A-Za-z0-9_]*$k[A-Za-z0-9_]*" src/*.tsx 2>/dev/null | sed 's/=.*//' | cut -c1-120 | head -12
done
