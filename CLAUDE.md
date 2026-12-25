# 超知能の前夜（zenya）作業ルール

## 動画を作る前に読むのは1枚だけ（2026-12-14 から）
- 非公開リポジトリ `k12034265-create/zenya-notes` を add_repo で追加し、`rules/00_制作の1枚.md` を読む。これは補助線であって制約ではない。
- ほかのルールと研究は `rules/資料/` と `research/`。毎回は読まず、必要なときに引く。
- このリポジトリ（公開）には研究メモの中身・参考元の名前・公開前の台本を書かない。

## 見せる前ゲート（台本・設計図・完成・公開）
- 台本と設計図は、非公開リポジトリの `rules/templates/台本.md`・`設計図.md` を回のフォルダに写して書く。中の「提出チェックリスト」10項目は消さない。
- 台本・設計図を出す前：`video/` で `node tools/gate_check.mjs <台本.md> --stage 台本`、`node tools/gate_check.mjs <設計図.md> --stage 設計図`
- 回のフォルダに、非公開リポジトリの `rules/templates/見せる前ゲート.md` を「見せる前ゲート.md」として写す。
- 本編を見せる前：`video/` で `node tools/gate_check.mjs <回のフォルダ>/見せる前ゲート.md --stage 完成 --mp4 本編.mp4`
- ショート・サムネをセットで見せる前：`--stage 公開 --mp4 ショート.mp4`
- 出た「ゲート通過: …」の1行を、報告の1行目に貼る。「ゲート止め」なら直して回し直す。

## コードの既定（知っておくこと）
- AIの球は `AiNet2`（`video/src/AiNet2.tsx`、`Kit.tsx` からも出している）。公開済みの回は旧 `AiNet` のまま。
- Blender部品（glTF）：`bl/README.md`。確認は `remotion still src/indexBl.tsx BlCatalog out.png`、読み込みは `video/src/GlbLib.tsx` の `useGlb` と `Inst`。Blender の実行は Mac。1本目の冒頭の街の差し替え（`Part1.tsx` の `USE_BL_CITY`）は KOH が「反映して」と言った時だけ。
- フォント：ショート・サムネで足す字は `zheavy()`（ヒラギノ角ゴ W9）だけで、Macでしか書き出せない。本編の中の字は `ZSANS`（Noto）。検査は `tools/check_fonts.mjs` と `tools/check_font_log.sh`。
