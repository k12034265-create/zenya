#!/bin/bash
# クラウドで AivisSpeech（Macと同じ 1.0.0）と「まい」を用意して、127.0.0.1:10101 で起動する。
# Mac の AivisSpeech は 1.0.0。新しい版だと文の前の間が短くなる（0.29秒→0.10秒）ので、版を合わせる。
# 初回 約5〜8分（Python 3.11 と部品の取得、まいのモデル 約250MB）。2回目以降は起動だけ。
set -e
E=/tmp/aivis-1.0.0
MAI=e9339137-2ae3-4d41-9394-fb757a7e61e6   # AivisHub「まい」
up(){ curl -s -m 2 http://127.0.0.1:10101/version >/dev/null; }
if up; then echo "すでに起動しています"; exit 0; fi
if [ ! -x "$E/.venv/bin/python" ]; then
  git clone -q --depth 1 --branch 1.0.0 https://github.com/Aivis-Project/AivisSpeech-Engine.git "$E" 2>/dev/null || true
  cd "$E"
  uv python install 3.11 >/dev/null 2>&1
  uvx --python 3.11 --from 'poetry<2' poetry env use "$(uv python find 3.11)" >/dev/null
  uvx --python 3.11 --from 'poetry<2' poetry install --only main --no-root >/dev/null 2>&1
fi
# 新しい版の辞書が残っていると 1.0.0 が読めないので、1.0.0 専用の場所を使う
DATA=$HOME/.local/share/AivisSpeech-Engine-Dev
if [ -d "$DATA" ] && [ "$(cat "$DATA/.zenya_version" 2>/dev/null)" != "1.0.0" ]; then
  mv "$DATA" "$DATA.other.$(date +%s)"
fi
mkdir -p "$DATA/Models"; echo 1.0.0 > "$DATA/.zenya_version"
cd "$E"
nohup .venv/bin/python run.py --host 127.0.0.1 --port 10101 > /tmp/aivis-engine.log 2>&1 &
echo "エンジン起動中（初回はBERTの読み込みで1〜2分）…"
for i in $(seq 1 100); do up && break; sleep 3; done
up || { echo "起動できませんでした: /tmp/aivis-engine.log"; exit 1; }
if ! curl -s http://127.0.0.1:10101/speakers | grep -q '"まい"'; then
  curl -s -X POST http://127.0.0.1:10101/aivm_models/install -F "url=https://api.aivis-project.com/v1/aivm-models/$MAI/download?model_type=AIVMX" >/dev/null
fi
curl -s http://127.0.0.1:10101/speakers | grep -q '"まい"' && echo "OK: AivisSpeech 1.0.0 と「まい」の準備ができました" || { echo "まいが入りませんでした"; exit 1; }
