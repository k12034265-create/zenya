#!/usr/bin/env node
// 影・艶パターン3が、回の3Dの場面ぜんぶに入っているかをコードから調べる（KOH 2026-12-29「指示の有無に依存しない形に」）。
// 3Dを描く入口（<ThreeCanvas>・<Canvas>・new WebGLRenderer）を1つずつ見て、影と隅の陰と艶の許可が付いているかを確かめる。
// 使い方（video/ で）: node tools/look_check.mjs <回のコードのフォルダ・入口のファイル・.tgz> [もう1つ…]   0＝全部入り、1＝抜けがある、3＝3Dの入口が無い
// わざと入れない場面は、その行か上の行に「影艶なし：理由」と書く（結果にも出る）。
// gate_check.mjs（完成の S1）と、回の bundle（zbundle.mjs・remotion.config.ts）からも呼ぶ。
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const CODE = /\.(tsx?|jsx?|mjs)$/;
const SKIP = new Set(['node_modules', '.git', 'old', '.kit', 'lint', 'tools', 'mac', 'out']);
// コメントを空白に。行の数は変えない
const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`\\])\/\/[^\n]*/g, (m, a) => a + ' '.repeat(m.length - a.length));
const walk = (d, out) => { for (const e of fs.readdirSync(d, {withFileTypes: true})) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(p, out); } else if (CODE.test(e.name) && fs.statSync(p).size < 600e3 && !/bundle|\.min\./.test(e.name)) out.add(p); } };
const resolveImport = (from, spec) => {
  const b = path.resolve(path.dirname(from), spec);
  return [b, ...['.tsx', '.ts', '.jsx', '.js', '.mjs', '/index.tsx', '/index.ts', '/index.js'].map((x) => b + x)].find((f) => CODE.test(f) && fs.existsSync(f) && fs.statSync(f).isFile());
};
const follow = (set) => {   // 読みこんでいる先（共通の gloss など）も、中身を確かめるためにたどる
  const q = [...set], all = new Set(set);
  while (q.length) { const f = q.pop(); const s = fs.readFileSync(f, 'utf8');
    for (const m of s.matchAll(/(?:from|import|require\()\s*['"](\.[^'"]+)['"]/g)) { const r = resolveImport(f, m[1]); if (r && !all.has(r)) { all.add(r); q.push(r); } } }
  return all;
};

export function lookCheck(inputs) {
  const tmp = [], own = new Set(), entry = new Set();
  try {
    for (const p0 of [].concat(inputs)) {
      let p = path.resolve(p0);
      if (/\.(tgz|tar|tar\.gz)$/.test(p)) { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'look-')); tmp.push(d); execFileSync('tar', ['xf', p, '-C', d]); p = d; }
      if (fs.statSync(p).isDirectory()) { const n = new Set(); walk(p, n); n.forEach((f) => { own.add(f); entry.add(f); }); } else if (CODE.test(p)) { entry.add(p); own.add(p); }
    }
    const all = follow(own), text = new Map([...all].map((f) => [f, fs.readFileSync(f, 'utf8')])), code = new Map([...text].map(([f, s]) => [f, strip(s)]));
    const any = (re) => [...code.values()].some((s) => re.test(s));
    // 中身：やわらかい影（PCSS）・隅の陰（GTAO）・艶の許可。共通の gloss でも、回の中の写しでもよい
    const has = {影: any(/zPcss/), 隅の陰: any(/new GTAOPass\(/), 艶: any(/envMapIntensity|\bgloss\(/)}, lack = Object.entries(has).filter(([, v]) => !v).map(([k]) => k);
    const sites = [], bad = [], skip = [];
    // 見る所：回のコードと、回のコードが名指しで読みこんだ共通の部品（src/ 直下の昔の部品は、読みこまれただけでは数えない）
    const shared = (f) => /\/video\/src\/(?!proto\/)/.test(f.split(path.sep).join('/')) && !entry.has(f);
    const used = new Set(); for (const [f, s] of code) if (!shared(f)) for (const m of s.matchAll(/import\s*(?:type\s*)?\{([^}]*)\}\s*from\s*['"](\.[^'"]+)['"]/g)) { const r = resolveImport(f, m[2]); if (r) m[1].split(',').forEach((n) => used.add(r + '#' + n.trim().split(/\s+as\s+/)[0])); }
    const usesIt = (f, s, i) => { const n = [...s.slice(0, i).matchAll(/export\s+(?:const|function)\s+(\w+)/g)].pop()?.[1]; return used.has(`${f}#${n}`); };
    for (const [f, s] of code) {
      const at = (i) => { const n = s.slice(0, i).split('\n').length; return {n, where: `${path.basename(path.dirname(f))}/${path.basename(f)}:${n}`}; };
      const excuse = (n) => { const L = text.get(f).split('\n'); const m = `${L[n - 2] ?? ''}\n${L[n - 1]}`.match(/影艶なし[:：]\s*([^*\n]{3,}?)\s*(\*\/|$)/m); return m?.[1]; };
      const put = (i, ok, why) => { if (shared(f) && !usesIt(f, s, i)) return; const {n, where} = at(i); if (ok) return sites.push(where); const r = excuse(n); if (r) skip.push(`${where} 影艶なし：${r}`); else bad.push(`${where} ${why}`); };
      for (const m of s.matchAll(/<(ThreeCanvas|Canvas)\b/g)) {
        const e = s.indexOf(`</${m[1]}>`, m.index), body = s.slice(m.index, e < 0 ? undefined : e);
        put(m.index, /<(Lux|Pipe)\b/.test(body) && !lack.length, `の <${m[1]}> に影・艶が入っていない${lack.length ? `（${lack.join('・')} が無い）` : ''}。src/gloss/LitCanvas の <LitCanvas> に替える`);
      }
      for (const m of s.matchAll(/new\s+(?:\w+\.)?WebGLRenderer\s*\(/g)) put(m.index, !lack.length, `自前の描画に ${lack.join('・')} が無い。gloss/stage.ts の initGL・renderStage を使う`);
      for (const m of s.matchAll(/<Lit\b[^>]*\bfx=\{false\}/g)) put(m.index, false, 'の fx={false} は影・艶を切る指定');
      for (const m of s.matchAll(/_no(?:sh|ao)\s*=\s*(?:true|1)\b/g)) put(m.index, false, `の ${m[0]} は影か隅の陰を切る指定`);
    }
    const ok = !bad.length && sites.length > 0;
    return {ok, none: !sites.length && !bad.length, sites, bad, skip, msg: bad.length ? `影・艶の抜け ${bad.length}か所` : sites.length ? `3Dの入口${sites.length}か所すべてに影・隅の陰・艶${skip.length ? `（わざと外した所${skip.length}）` : ''}` : '3Dの入口が見つからない'};
  } finally { tmp.forEach((d) => fs.rmSync(d, {recursive: true, force: true})); }
}

// 回のコード（src/proto/ の中）をまとめる時の見張り。抜けがあれば、書き出す前に止める。前からある src/ 直下の回は対象外
export function lookGuard(entry) {
  if (!entry || !path.resolve(entry).split(path.sep).join('/').includes('/src/proto/')) return;
  const r = lookCheck(entry);
  if (r.bad.length) throw new Error(`影・艶パターン3が入っていない3Dがあります（標準、全部の回）。\n  ${r.bad.join('\n  ')}\n  わざと外すなら、その行の上に「// 影艶なし：理由」と書く。`);
}

if (/look_check\.mjs$/.test(process.argv[1] ?? '')) {
  const a = process.argv.slice(2);
  if (!a.length) { console.error('使い方: node tools/look_check.mjs <回のコード>'); process.exit(2); }
  const r = lookCheck(a);
  console.log(`${r.ok ? 'OK' : 'NG'}: ${r.msg}`);
  for (const l of r.bad) console.log('  × ' + l);
  for (const l of r.skip) console.log('  - ' + l);
  process.exit(r.ok ? 0 : r.none ? 3 : 1);
}
