#!/usr/bin/env node
// 声に出す原稿（.txt）に、「強く」「間をあけて」「BGM」などの注記が混ざっていないかを見る。混ざると、声がそのまま読んでしまう。
// 企画の点数・題とサムネの組の数・章の表・声の設計・設計図の書き漏れの検査は、2027-01-02 の方針リセットで外した（前の版は git の履歴）。
//
// 使い方（video/ で）: node tools/plan_check.mjs <読み原稿.txt>
// 結果: 0 = 通過／1 = 止める（直す所を出す）／2 = 使い方の間違い
import fs from 'node:fs';

const readFile = process.argv.slice(2).find((f) => /\.txt$/i.test(f));
if (!readFile) { console.error('使い方: node tools/plan_check.mjs <読み原稿.txt>（企画・台本・設計図の表の検査は外した）'); process.exit(2); }
if (!fs.existsSync(readFile)) { console.error(`ファイルがありません: ${readFile}`); process.exit(2); }

const ng = [];
const lines = fs.readFileSync(readFile, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !/^【[^】]*】/.test(l));
const NOTE = /^[※#＃*<＜|]|[（(\[［〔][^）)\]］〕]*(強く|弱く|ゆっくり|静かに|間を|間：|秒|ポーズ|無音|SE|BGM|効果音|トーン|囁|ささや)[^）)\]］〕]*[）)\]］〕]/;
for (const l of lines) if (NOTE.test(l)) ng.push(`読み原稿：声に出さない注記が混ざっている「${l.slice(0, 30)}」。声のお願い.md へ移す`);
if (ng.length) { console.log(`読み原稿：止め（${ng.length}か所）`); for (const m of ng) console.log(`  × ${m}`); process.exit(1); }
console.log(`読み原稿：通過（${lines.length}行、注記の混ざり無し）`);
