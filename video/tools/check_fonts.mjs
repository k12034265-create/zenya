#!/usr/bin/env node
// フォントの検査（KOH 2026-12-11「もういい加減にフォントを固定してくれ」）
// ショート・サムネのファイルは、字を zheavy()（ヒラギノ角ゴ W9）だけで書く。
//  - fontFamily に zheavy() 以外を書いていたら NG
//  - 字の名前（Noto / Hiragino / sans-serif など）を直接書いていたら NG
//  - ZSANS / ZSERIF / ZMONO（本編の字）を使っていたら NG
// 使い方: node tools/check_fonts.mjs src/ShortEp19.tsx src/Thumb19.tsx
//         引数なし → src/ の中で名前に Short / Thumb / Shorts を含むファイルのうち、
//                     main から変わったもの（git diff）を検査
// 結果: 0 = OK、1 = NG（直すまで見せない）
import fs from 'node:fs'; import path from 'node:path'; import {execSync} from 'node:child_process';
const IS_SHORT_OR_THUMB = /(short|thumb)/i;
let files = process.argv.slice(2);
if (!files.length) {
  let changed = '';
  try { changed = execSync('git diff --name-only origin/main...HEAD -- src; git diff --name-only -- src; git ls-files --others --exclude-standard src', {encoding: 'utf8'}); } catch {}
  files = [...new Set(changed.split('\n').map((s) => s.trim()).filter(Boolean))]
    .map((f) => f.replace(/^video\//, ''))
    .filter((f) => /\.(tsx?|jsx?|mjs)$/.test(f) && IS_SHORT_OR_THUMB.test(path.basename(f)) && fs.existsSync(f));
}
const FONT_NAME = /(Noto|Hiragino|ヒラギノ|IPA|Yu ?Gothic|Meiryo|メイリオ|游ゴシック|Arial|Helvetica|sans-serif|serif|monospace|ZenyaSans|ZenyaSerif|ZenyaMono)/i;
let ng = 0;
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8').split('\n');
  src.forEach((line, i) => {
    const code = line.replace(/\/\/.*$/, '');
    const bad = [];
    if (/\b(ZSANS|ZSERIF|ZMONO)\b/.test(code)) bad.push('本編の字（ZSANS/ZSERIF/ZMONO）をショート・サムネで使っている');
    for (const m of code.matchAll(/font(?:Family|-family)\s*[:=]\s*([^,}\n;]+)/g)) {
      if (!/zheavy\(\)/.test(m[1])) bad.push(`fontFamily が zheavy() ではない: ${m[1].trim().slice(0, 60)}`);
    }
    for (const m of code.matchAll(/(['"`])((?:(?!\1).)*)\1/g)) {
      if (FONT_NAME.test(m[2])) bad.push(`字の名前を直接書いている: ${m[0].slice(0, 60)}`);
    }
    for (const b of bad) { ng++; console.log(`NG ${f}:${i + 1}  ${b}`); }
  });
}
if (!files.length) console.log('check_fonts: 検査するショート・サムネのファイルがありません');
console.log(ng ? `check_fonts: NG ${ng}件（ショート・サムネの字は zheavy() だけにする）` : `check_fonts: OK（${files.length}ファイル）`);
process.exit(ng ? 1 : 0);
