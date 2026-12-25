// 台本・設計図の「提出チェックリスト」10項目の検査（KOH 2026-12-26「毎回外せない形に」）
// gate_check.mjs の --stage 台本／設計図、完成の C5 から呼ぶ。項目はここに固定してあり、表から行を消しても抜けられない。
// 見るのは「表があるか・10項目そろうか・結果と根拠が書いてあるか」まで。答えが本当かは、ぷろんとKOHが読んで決める。
import fs from 'node:fs';

// key = 項目の列にこの言葉があれば、その項目とみなす（言い回しの少しの違いは許す）
export const ITEMS = [
  ['冒頭30秒で続きが気になるか', /冒頭/],
  ['各章にその章だけの新しい情報があるか', /各章/],
  ['1〜2分ごとに新しい発見や視点の変化があるか', /1\s*[〜~ー-]\s*2\s*分/],
  ['同じ主張の繰り返しで尺を保っていないか', /同じ主張/],
  ['展開が予想できてしまわないか', /予想でき/],
  ['疑問に答えながら次の疑問を生み、回収しているか', /次の疑問/],
  ['当たり障りのない表現が残っていないか', /当たり障り/],
  ['数字に条件・出典・時点があり、実名か', /実名/],
  ['ナレーションだけ聞いても面白いか', /ナレーションだけ/],
  ['尺は情報量から逆算したか', /逆算/],
];
const FIRST = /初めて出る|初出/;
const MIN_EV = 12;                                   // 根拠の短さの下限（字）
const PLACE = /[0-9０-９]|「[^」]+」|[一二三四五六七八九十]章/;   // 根拠がどこを指すか：時刻・章・行・数・台本の言葉

const norm = (s) => s.normalize('NFKC').replace(/[*`_\s　]/g, '').replace(/<br\/?>/gi, '');
const cellsOf = (l) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((s) => s.trim());
const isSep = (l) => /^\|?[\s:|-]+\|?$/.test(l.trim()) && l.includes('-');

// 本文の表を、見出し（## …）つきで全部拾う。雛形の説明（<!-- -->）とコードの囲みの中は見ない
const tables = (text) => {
  const out = []; let head = ''; let cur = null;
  const body = text.replace(/<!--[\s\S]*?-->/g, '').replace(/^```[\s\S]*?^```/gm, '');
  for (const l of body.split('\n')) {
    const h = l.match(/^#{1,6}\s+(.+?)\s*$/);
    if (h) { head = h[1]; cur = null; continue; }
    if (!l.trim().startsWith('|')) { cur = null; continue; }
    if (isSep(l)) continue;
    if (!cur) { cur = {head, cols: cellsOf(l), rows: []}; out.push(cur); } else cur.rows.push(cellsOf(l));
  }
  return out;
};

// kind: '台本' | '設計図'。戻り値 {ng: [...], ok, weak: [△の項目名]}
export const checklistCheck = (file, kind) => {
  const ng = []; const weak = []; let ok = 0;
  const ts = tables(fs.readFileSync(file, 'utf8'));

  const lists = ts.filter((t) => /チェックリスト/.test(t.head));
  if (!lists.length) {
    ng.push(`「提出チェックリスト」の表が無い（zenya-notes rules/templates/${kind}.md の表を写して埋める。別のファイルに付けただけでは不可）`);
  } else {
    if (new Set(lists.map((t) => t.head)).size > 1) ng.push('「提出チェックリスト」が2つある（1つにする）');
    // 途中に空行が入って表が割れても、続きの1行目（cols になる）を落とさない
    const rows = lists.flatMap((t) => [t.cols, ...t.rows]).map((r) => {
      const at = /^\d{1,2}$/.test(r[0]) ? 1 : 0;       // 先頭が番号の列なら飛ばす
      return {item: norm(r[at] || ''), mark: norm(r[at + 1] || '').replace(/[〇◯]/g, '○'), ev: norm(r.slice(at + 2).join(' '))};
    });
    const seen = new Map();
    ITEMS.forEach(([name, key], i) => {
      const label = `${i + 1}「${name}」`;
      const hit = rows.filter((r) => key.test(r.item));
      if (!hit.length) { ng.push(`${label} の行が無い（10項目は消さない）`); return; }
      if (hit.length > 1) { ng.push(`${label} の行が2つある`); return; }
      const {mark, ev} = hit[0];
      if (mark === '×') { ng.push(`${label} が×。直してから出す`); return; }
      if (mark !== '○' && mark !== '△') { ng.push(`${label} の結果が「${mark || '空欄'}」（○ か △ を書く）`); return; }
      if (!ev) { ng.push(`${label} の根拠が空`); return; }
      if ([...ev].length < MIN_EV || !PLACE.test(ev)) { ng.push(`${label} の根拠に、どこを見たかが無い（時刻・章・行番号・台本の言葉・数のどれかを書く）：${ev}`); return; }
      if (seen.has(ev)) { ng.push(`${label} の根拠が、${seen.get(ev)} と同じ文（項目ごとに書く）`); return; }
      seen.set(ev, i + 1); ok++;
      if (mark === '△') weak.push(`${i + 1} ${name}`);
    });
  }

  if (kind === '設計図') {
    const t = ts.find((x) => !/チェックリスト/.test(x.head) && x.cols.some((c) => FIRST.test(c)));
    if (!t || !t.rows.length) ng.push('「章ごとに、初めて出る事実・数字・仕組み」の表が無い（章ごとに1行）');
    else {
      const c = t.cols.findIndex((x) => FIRST.test(x));
      for (const r of t.rows) if (norm(r[c] || '').replace(/^[-ー—―…]+$/, '').length < 4) ng.push(`「${r[0]}」の章に、初めて出る事実が書かれていない（無いなら、その章は削るか直す）`);
    }
  }
  return {ng, ok, weak};
};
