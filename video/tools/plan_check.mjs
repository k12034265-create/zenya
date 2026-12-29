#!/usr/bin/env node
// 企画と台本の表の検査（KOH 2026-12-29：制作開始前・台本段階で直し、完成後の手戻りを減らす）
// 見るのは書き漏れと、題とサムネの字の重なりだけ。面白いかどうかは測れないので、人（ぷろん・KOH）が読む。
//
// 使い方（video/ で）: node tools/plan_check.mjs <企画.md> [<台本.md>]
//   台本を書く前は 企画.md だけ、台本を見せる前は2つとも渡す
// 結果: 0 = 通過（1行を出す。依頼の1行目に貼る）／1 = 止める（直す所を出す）／2 = 使い方の間違い
import fs from 'node:fs';

const [planFile, scriptFile] = process.argv.slice(2);
if (!planFile) { console.error('使い方: node tools/plan_check.mjs <企画.md> [<台本.md>]'); process.exit(2); }
for (const f of [planFile, scriptFile].filter(Boolean)) if (!fs.existsSync(f)) { console.error(`ファイルがありません: ${f}`); process.exit(2); }

const ITEMS = ['自分事化', '意外性', '具体性', '展開力', '独自性'];
const PASS = 20, LOW = 3, PAIRS = 3, THUMB_MAX = 15, SAME = 0.6;
const ng = [], warn = [];
const read = (f) => fs.readFileSync(f, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
const empty = (s) => !s || /^(-|ー|—|…|未.*|TODO.*|あとで.*|\?|？)$/i.test(s.trim());
// 見出し（## …）の節の中の表を、見出し行と区切り行を除いて返す
const table = (text, title) => {
  const sec = text.split(/^## /m).find((s) => s.startsWith(title));
  if (sec === undefined) return null;
  return sec.split('\n').filter((l) => /^\s*\|/.test(l)).map((l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())).slice(2);
};
const line = (text, head) => text.match(new RegExp(`^- ${head}[^：\\n]*：[ 　]*(.*)$`, 'm'))?.[1].trim();

// --- 企画 ---
const plan = read(planFile);
const score = table(plan, '企画の点数');
let sum = 0;
if (!score) ng.push('企画：「企画の点数」の表が無い');
else for (const it of ITEMS) {
  const r = score.find((c) => c[0].startsWith(it));
  const p = Number(r?.[1]?.normalize('NFKC') || NaN);
  if (!Number.isInteger(p) || p < 1 || p > 5) { ng.push(`企画：${it}の点が無い（1〜5の整数）`); continue; }
  sum += p;
  if (empty(r[2])) ng.push(`企画：${it}に、その点の理由が無い`);
  if (p <= LOW && empty(r[3])) ng.push(`企画：${it}が${p}点なのに、直し方が無い`);
}
if (score && sum < PASS && empty(line(plan, '20点未満で進める理由'))) ng.push(`企画：${sum}点。${PASS}点以上に直すか、「20点未満で進める理由」を書く`);
for (const h of ['前の回の数字から', '見る人が得る答え', '選んだ組と理由', '45〜64歳', 'スマホの一覧']) if (empty(line(plan, h))) ng.push(`企画：「${h}…」の行が空`);

const pairs = (table(plan, '題とサムネの組み合わせ') ?? []).filter((c) => c.slice(1).some((x) => !empty(x)));
if (pairs.length < PAIRS) ng.push(`企画：題とサムネの組が${pairs.length}組（${PAIRS}組以上）`);
const norm = (s) => s.normalize('NFKC').replace(/[\s「」『』【】、。,.!?・…〜~\-]/g, '');
const grams = (s) => { const a = [...norm(s)]; return a.length < 2 ? a : a.slice(1).map((c, i) => a[i] + c); };
for (const [id, title, thumb, ...rest] of pairs) {
  if ([title, thumb, rest[0], rest[1]].some(empty)) { ng.push(`企画：組${id}に空欄がある（題・サムネの字・浮かぶ疑問・答える所）`); continue; }
  const g = grams(thumb), t = new Set(grams(title)), same = g.filter((x) => t.has(x)).length / g.length;
  if (same >= SAME) ng.push(`企画：組${id}のサムネの字「${thumb}」が、題と${Math.round(same * 100)}%同じ。題に無い事件・数字・矛盾にする`);
  const n = [...norm(thumb)].length;
  if (n > THUMB_MAX) warn.push(`組${id}のサムネの字が${n}字（${THUMB_MAX}字までが目安）`);
}

// --- 台本の章の表 ---
let chapters = 0;
if (scriptFile) {
  const rows = table(read(scriptFile), '章の表');
  if (!rows?.length) ng.push('台本：「章の表」が無いか、空');
  else {
    chapters = rows.length;
    const col = ['視聴者の疑問', '起きる変化', '次を見る理由'];
    for (const r of rows) col.forEach((name, i) => {
      const v = r[i + 1];
      if (empty(v)) ng.push(`台本：章「${r[0]}」の「${name}」が空。書けない章は、削るか組み直す`);
      else if (rows.some((q) => q !== r && q[i + 1] === v && rows.indexOf(q) < rows.indexOf(r))) ng.push(`台本：章「${r[0]}」の「${name}」が、前の章と同じ文`);
      else if (i === 1 && /(説明|解説|紹介)(する|します)?。?$/.test(v)) ng.push(`台本：章「${r[0]}」の変化が「${v}」。説明は変化ではない。何が起きるかを書く`);
    });
  }
}

const what = scriptFile ? '企画と台本の表' : '企画の表';
for (const w of warn) console.log(`  ! ${w}`);
if (ng.length) { console.log(`${what}：止め（${ng.length}か所）`); for (const m of ng) console.log(`  × ${m}`); process.exit(1); }
console.log(`${what}：通過　企画${sum}/25点・題とサムネ${pairs.length}組${scriptFile ? `・${chapters}章` : ''}（書き漏れだけの検査。面白さは未判定）`);
