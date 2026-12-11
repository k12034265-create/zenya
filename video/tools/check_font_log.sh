#!/bin/bash
# 書き出しのログで、実際にヒラギノ角ゴ W9 が使われたかを確かめる（ショート・サムネ用）。
# 書き出しは --log=verbose をつけてログを残す:
#   npx remotion render ... --log=verbose 2>&1 | tee render.log
#   bash tools/check_font_log.sh render.log
# 結果: 0 = OK（ZENYA_FONT_OK がある・MISSING が無い）、1 = NG
set -u
LOG="${1:?ログのファイルを指定}"
if grep -q 'ZENYA_FONT_MISSING' "$LOG"; then echo "check_font_log: NG ヒラギノ W9 が無い所で書き出した（$LOG）"; exit 1; fi
if ! grep -q 'ZENYA_FONT_OK HiraginoSans-W9' "$LOG"; then echo "check_font_log: NG ログにヒラギノ W9 の確認が無い（--log=verbose を付けたか、zfonts.ts が入っているか）"; exit 1; fi
echo "check_font_log: OK ヒラギノ角ゴ W9 で書き出し済み"
