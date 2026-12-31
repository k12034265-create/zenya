#!/usr/bin/env node
// 企画と台本の表の検査（KOH 2026-12-29：制作開始前・台本段階で直し、完成後の手戻りを減らす）
// 見るのは書き漏れと、題とサムネの字の重なりだけ。面白いかどうかは測れないので、人（ぷろん・KOH）が読む。
//
// 使い方（video/ で）: node tools/plan_check.mjs <企画.md> [<台本.md> [<読み原稿.txt>]]
//   台本を書く前は 企画.md だけ、台本を見せる前は2つとも、声を頼む前は 読み原稿.txt も渡す
//   設計図を見せる前は --design <設計図.md> を足す（雛形の「冒頭の場所と、最後に戻る姿」の行がある、新しい形の設計図だけ）
//   企画.md に「声と音の基準」の行がある回は、台本の「声の設計」も見る（前からある回は止めない）
// 結果: 0 = 通過（1行を出す。依頼の1行目に貼る）／1 = 止める（直す所を出す）／2 = 使い方の間違い
import fs from 'node:fs';

const args = process.argv.slice(2), di = args.indexOf('--design');
const designFile = di >= 0 ? args.splice(di, 2)[1] : undefined;
const [planFile, scriptFile, readFile] = args;
if (!planFile) { console.error('使い方: node tools/plan_check.mjs <企画.md> [<台本.md> [<読み原稿.txt>]] [--design <設計図.md>]'); process.exit(2); }
if (di >= 0 && !(designFile && scriptFile)) { console.error('--design には 設計図.md と、その前に 台本.md が要ります'); process.exit(2); }
for (const f of [planFile, scriptFile, readFile, designFile].filter(Boolean)) if (!fs.existsSync(f)) { console.error(`ファイルがありません: ${f}`); process.exit(2); }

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

// --- 台本の声の設計（企画.md に「声と音の基準」の行がある回だけ） ---
if (scriptFile && !empty(line(plan, '声と音の基準'))) {
  const text = read(scriptFile), rows = table(text, '声の設計');
  if (!rows?.length) ng.push('台本：「声の設計」が無いか、空');
  else {
    if (rows.length < chapters) ng.push(`台本：「声の設計」が${rows.length}章分しか無い（章の表は${chapters}章）`);
    for (const c of rows) ['語りの温度', '強める句', 'ふつうの間', '特別な間'].forEach((name, i) => { if (empty(c[i + 1])) ng.push(`台本：声の設計「${c[0]}」の「${name}」が空（置かない時は「なし」と書く）`); });
    if (rows.length > 2 && new Set(rows.map((c) => c[1])).size === 1) warn.push(`声の設計：語りの温度が、${rows.length}章とも「${rows[0][1]}」`);
  }
}

// --- 読み原稿：声に出さない注記が混ざっていないか（止める）、話し言葉の単調な所（目安を出すだけ） ---
if (readFile) {
  const lines = fs.readFileSync(readFile, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !/^【[^】]*】/.test(l));
  const NOTE = /^[※#＃*<＜|]|[（(\[［〔][^）)\]］〕]*(強く|弱く|ゆっくり|静かに|間を|間：|秒|ポーズ|無音|SE|BGM|効果音|トーン|囁|ささや)[^）)\]］〕]*[）)\]］〕]/;
  for (const l of lines) if (NOTE.test(l)) ng.push(`読み原稿：声に出さない注記が混ざっている「${l.slice(0, 30)}」。声のお願い.md へ移す`);
  const sents = lines.flatMap((l) => l.match(/[^。！？!?]+[。！？!?]?[」』]?/g) ?? []).map((x) => x.replace(/[「」『』\s]/g, '')).filter(Boolean);
  const bare = (x) => x.replace(/[。！？!?]/g, ''), verb = /(です|ます|ました|ません|でした|でしょう|ください|[うくぐすつぬぶむる]|[いただ]|か|ね|よ|て|で)$/;
  const runs = (key, min) => { const out = []; for (let i = 0; i < sents.length;) { let j = i + 1; const k = key(sents[i]); while (k && j < sents.length && key(sents[j]) === k) j++; if (k && j - i >= min) out.push([sents[i], j - i, k]); i = j; } return out; };
  const show = (a) => a.slice(0, 3).map(([x, n]) => `「${x.slice(0, 14)}…」から${n}文`).join('、');
  const stop = runs((x) => (verb.test(bare(x)) ? '' : '体言止め'), 3), same = runs((x) => bare(x).match(/(ました|ません|でした|でしょう|です|ます)$/)?.[1] ?? '', 4);
  if (stop.length) warn.push(`体言止めの連続（3文以上）が${stop.length}か所：${show(stop)}`);
  if (same.length) warn.push(`同じ文の終わりの連続（4文以上）が${same.length}か所：${show(same)}`);
  const lec = sents.filter((x) => /^(では、|さて、|それでは)|ここで問題です|見ていきましょう|解説します|説明します/.test(x));
  if (lec.length) warn.push(`講義のつなぎが${lec.length}か所：${lec.slice(0, 3).map((x) => `「${x.slice(0, 14)}」`).join('、')}`);
}

// --- 設計図：書き漏れと、機械で分かる食い違い。画の良し悪しは見ない ---
let cuts = 0;
if (designFile) {
  const d = read(designFile), sec = (t, n = 6) => (table(d, t) ?? []).filter((c) => c.some((x) => !empty(x))).map((c) => Array.from({length: Math.max(n, c.length)}, (_, i) => c[i] ?? ''));
  const T = /(\d+):(\d\d(?:\.\d+)?)/g, times = (s) => [...(s ?? '').matchAll(T)].map((m) => +m[1] * 60 + +m[2]);
  const why = (s) => s.replace(/^なし/, '').replace(/[\s　:：（）()。、]/g, '').length >= 4; // 「なし」には理由が要る
  // 1 見せ方の割り当て（混合J）
  for (const h of ['冒頭の場所と、最後に戻る姿', '明るい図解で見せる「なぜ」', '1つの空間でつなぐ所']) {
    const v = line(d, h);
    if (empty(v)) ng.push(`設計図：「${h}」の行が無いか、空`); else if (/^なし/.test(v) && !why(v)) ng.push(`設計図：「${h}」が「なし」なのに、理由が無い`);
  }
  // 2 章の流れ：台本の全部の章に、変化を見せる画と時刻
  const flow = sec('章の流れ', 5);
  if (flow.length < chapters) ng.push(`設計図：「章の流れ」が${flow.length}章分（台本の章の表は${chapters}章）`);
  for (const c of flow) if (empty(c[4]) || !times(c[4]).length) ng.push(`設計図：章「${c[0]}」の「変化を見せる画」に、時刻と起きる事が無い`);
  // 3 冒頭：実物は15秒まで。無ければ、いちばん強い出来事を30秒まで
  const real = line(d, '0〜15秒に出す実物'), alt = line(d, '実物が無い時は');
  const [name, limit, v] = !empty(real) && !/^なし/.test(real) ? ['0〜15秒に出す実物', 15, real] : ['実物が無い時は…いちばん強い具体的な出来事', 30, alt];
  if (empty(v)) ng.push('設計図：冒頭の「0〜15秒に出す実物」も「実物が無い時」の出来事も書かれていない');
  else if (!times(v).length) ng.push(`設計図：「${name}」に、出す時刻（0:00 の形）が無い`);
  else if (Math.min(...times(v)) > limit) ng.push(`設計図：「${name}」が ${v.match(T)[0]}。${limit}秒までに出す`);
  // 4 秒単位の設計図：声の言葉と画の出来事が、1行ごとに組になっているか
  const rows = sec('秒単位の設計図', 7); cuts = rows.length;
  if (!cuts) ng.push('設計図：「秒単位の設計図」の表が無いか、空');
  let prev = -1;
  for (const c of rows) {
    const t = times(c[0])[0], at = c[0] || '時刻なし';
    if (t === undefined) ng.push(`設計図：秒単位の行「${(c[1] || at).slice(0, 12)}」に時刻が無い`);
    else { if (t < prev) ng.push(`設計図：${at} の時刻が、前の行より早い`); if (prev >= 0 && t - prev > 15) warn.push(`設計図：${at} の前が${Math.round(t - prev)}秒空いている`); prev = t; }
    if (empty(c[3])) ng.push(`設計図：${at} の「見える物と動き」が空`);
    if (!empty(c[1]) && empty(c[2])) ng.push(`設計図：${at} の「合わせる言葉」が空`);
    // 大事な字を出しておく時間（資料18の目安。止めない）
    for (const m of (c[5] ?? '').matchAll(/「([^」]+)」[^「]*?(\d+:\d\d(?:\.\d+)?)[〜~–-](\d+:\d\d(?:\.\d+)?)/g)) {
      const [a, b] = [times(m[2])[0], times(m[3])[0]], need = Math.max(2, [...norm(m[1])].length / 4 + 0.5);
      if (b - a < need - 0.05) warn.push(`設計図：字「${m[1].slice(0, 14)}」が${(b - a).toFixed(1)}秒。読むのに${need.toFixed(1)}秒（目安）`);
    }
  }
  // 5 音の設計：曲とパターン記号、0秒から、完全な無音には秒数と理由
  const bgm = line(d, 'BGMの曲名とパターン記号'), snd = sec('音の設計', 5);
  if (empty(bgm)) ng.push('設計図：BGMの曲名が空'); else if (!/(パターン|pattern)\s*[A-H]|[（(][A-H][）)]/i.test(bgm.normalize('NFKC'))) ng.push(`設計図：BGM「${bgm.slice(0, 20)}」にパターン記号（A〜H）が無い`);
  if (!snd.length) ng.push('設計図：「音の設計」の表が無いか、空');
  else if (times(snd[0][0])[0] !== 0) ng.push('設計図：「音の設計」が 0:00 から始まっていない（BGMは0秒から）');
  for (const c of snd) if (!empty(c[4]) && !/^なし/.test(c[4]) && !(/[\d.]+\s*秒/.test(c[4]) && c[4].replace(/[\d.]+\s*秒/, '').replace(/[\s　:：（）()。、]/g, '').length >= 4)) ng.push(`設計図：${c[0]} の「完全な無音」に、秒数か理由が無い`);
}

const what = designFile ? '企画と台本と設計図の表' : scriptFile ? '企画と台本の表' : '企画の表';
for (const w of warn) console.log(`  ! ${w}`);
if (ng.length) { console.log(`${what}：止め（${ng.length}か所）`); for (const m of ng) console.log(`  × ${m}`); process.exit(1); }
console.log(`${what}：通過　企画${sum}/25点・題とサムネ${pairs.length}組${scriptFile ? `・${chapters}章` : ''}${designFile ? `・設計図${cuts}行` : ''}（書き漏れだけの検査。面白さは未判定）`);
