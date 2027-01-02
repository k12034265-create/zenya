# 超知能の前夜（zenya）作業ルール

## 動画を作る前に読むのは1枚だけ（2026-12-14 から）
- 非公開リポジトリ `k12034265-create/zenya-notes` を add_repo で追加し、`rules/00_制作の1枚.md` を読む。これは補助線であって制約ではない。
- ほかのルールと研究は `rules/資料/` と `research/`。毎回は読まず、必要なときに引く。
- このリポジトリ（公開）には研究メモの中身・参考元の名前・公開前の台本を書かない。

## 見せる前ゲート（完成・公開の2段階）
- 回のフォルダに、非公開リポジトリの `rules/templates/見せる前ゲート.md` を「見せる前ゲート.md」として写す。
- 本編を見せる前：`video/` で `node tools/gate_check.mjs <回のフォルダ>/見せる前ゲート.md --stage 完成 --mp4 本編.mp4`
- ショート・サムネをセットで見せる前：`--stage 公開 --mp4 ショート.mp4`
- 止めるのは事故（崩れ・読めない字・字幕の間違い・音の故障）と、事実・権利の確かめ漏れだけ。テンポ・声の間・効果音・色・締め・影艶は、測れた数字を参考に出すだけで止めない（KOH 2027-01-02 方針リセット）。数字を良くするために作品を変えない。
- 出た「ゲート通過: …」の1行を、報告の1行目に貼る。「ゲート止め」なら直して回し直す。

## コードの既定（知っておくこと）
- AIの球は `AiNet2`（`video/src/AiNet2.tsx`、`Kit.tsx` からも出している）。公開済みの回は旧 `AiNet` のまま。
- Blender部品（glTF）：`bl/README.md`。確認は `remotion still src/indexBl.tsx BlCatalog out.png`、読み込みは `video/src/GlbLib.tsx` の `useGlb` と `Inst`。Blender の実行は Mac。1本目の冒頭の街の差し替え（`Part1.tsx` の `USE_BL_CITY`）は KOH が「反映して」と言った時だけ。
- 影・艶パターン3：3Dは `video/src/gloss/` の入口（`LitCanvas`、Remotion なしは `stage.ts`）で描く。書かなくても全部入る。回ごとに写さない。`src/proto/` の回は抜けがあると bundle が止まる。使い方は `video/src/gloss/README.md`。
- フォント：ショート・サムネで足す字は `zheavy()`（ヒラギノ角ゴ W9）だけで、Macでしか書き出せない。本編の中の字は `ZSANS`（Noto）。検査は `tools/check_fonts.mjs` と `tools/check_font_log.sh`。
- 色：これから作る動画は、ありがとうの回の頃・パステル寄り（KOH 2026-12-27）。`video/src/iro.ts` を読みこんで使う（読みこんだ回だけ色が変わる）。確認は `video/` で `python3 tools/iro_check.py 本編.mp4`。公開済みの回は変えない。
- 効果音：字と物の動きの表（秒・種類・大事さ）を書き、`video/` で `python3 tools/se/se_mix.py 動きの表.json 声だけ.wav --out 効果音.wav --table se.json` で置く。音選びと音量は自動、本数の上限と下限は無い。環境音は敷かない。目録は `tools/se/library.json`。音のファイルはこのリポジトリに入れない。
