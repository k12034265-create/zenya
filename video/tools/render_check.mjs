#!/usr/bin/env node
// 書き出したら確かめる（数値の検査と、目で見る一覧画像）。gate_check.mjs が毎回自動で呼ぶ。単体でも使える。
//   真っ黒のコマ（blackdetect）／止まったままのコマ（freezedetect）／声のはずの所の無音（silencedetect）
//   全体の音量（統合ラウドネス、YouTube は -14 LUFS 前後にそろえる）／最後で映像と音の長さのずれ
//   声とBGMの差（推定）。24dBより大きいとBGMが聞こえない＝止める（2026-12-15 KOH「BGMが聞こえない」28dB、見本集 #6）。14dBより小さいと知らせる
//   30秒ごとに1枚抜いた一覧画像（区切りの見落とし・字化け・端の切れを目で見る用）
// 使い方: node tools/render_check.mjs 動画.mp4 [--sheet 一覧.jpg]
// 結果: 1行目に要約。問題があれば exit 1。
import {spawnSync} from 'node:child_process';

const run = (args) => spawnSync('ffmpeg', ['-nostats', '-hide_banner', ...args], {encoding: 'utf8', maxBuffer: 256 << 20});
const probe = (args) => spawnSync('ffprobe', ['-v', 'error', ...args], {encoding: 'utf8'}).stdout.trim();
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : NaN; };

// 基準（変えるときはここだけ）
export const LIMITS = {
  blackSec: 1.0,     // これ以上の真っ黒は止める（最後の3秒は除く）
  freezeSec: 8.0,    // これ以上まったく動かない所は止める
  silenceSec: 3.0,   // これ以上の無音は止める（一瞬の無音の演出は3秒未満）
  lufs: [-17, -11],  // 統合ラウドネスの許容（目安 -14）
  avDiff: 0.5,       // 映像と音の長さのずれ（秒）
  voiceGapMax: 18,   // 声とBGMの差がこれより大きい＝BGMが聞こえない（止める）。2026-12-20 KOH「22dBで入ってないように聞こえた、12〜16dBを起点に」
  voiceGapMin: 10,   // これより小さい＝BGMが声の邪魔（知らせるだけ）
  bgmFloorMin: -38,  // 声の切れ目のBGM（静かな方15%）がこれより小さい＝BGMが無い／聞こえない（止める）。天気10分：v6 約-39で「入ってない」、v8 約-33で「少しうるさい」→ 目安 -35前後
  phoneFloorMin: -40, // 天気10分：v6 -49で聞こえない、v8 -36で少しうるさい。 スマホのスピーカーの見立て（300Hz以下を落とす）で、声の切れ目のBGMがこれより小さい＝スマホでは聞こえない（止める）
};

export function renderCheck(file, {sheet} = {}) {
  const ng = []; const info = []; const warn = [];
  const vdur = Number(probe(['-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0', file])) || NaN;
  const adur = Number(probe(['-select_streams', 'a:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0', file])) || NaN;
  const dur = Number(probe(['-show_entries', 'format=duration', '-of', 'csv=p=0', file]));
  const fps = probe(['-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', file]);
  if (Number.isNaN(adur)) ng.push('音声の流れが無い');
  else if (Math.abs(vdur - adur) > LIMITS.avDiff) ng.push(`映像${vdur.toFixed(2)}秒と音${adur.toFixed(2)}秒の長さが${Math.abs(vdur - adur).toFixed(2)}秒ずれている`);

  // 1回の読み込みで 黒・止まり・無音・ラウドネス を全部測る
  const r = run(['-i', file,
    '-vf', `blackdetect=d=${LIMITS.blackSec}:pix_th=0.10,freezedetect=n=0.003:d=${LIMITS.freezeSec}`,
    '-af', `silencedetect=noise=-50dB:d=${LIMITS.silenceSec},ebur128=framelog=quiet`,
    '-f', 'null', '-']);
  const log = String(r.stderr || '');
  const blacks = [...log.matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])])
    .filter(([s]) => s < dur - 3);
  for (const [s, e] of blacks) ng.push(`真っ黒 ${mmss(s)}〜${mmss(e)}（${(e - s).toFixed(1)}秒）`);
  const fz = [...log.matchAll(/freeze_start: ([\d.]+)/g)].map((m) => Number(m[1]));
  const fe = [...log.matchAll(/freeze_end: ([\d.]+)/g)].map((m) => Number(m[1]));
  fz.forEach((s, i) => ng.push(`止まったまま ${mmss(s)}〜${fe[i] != null ? mmss(fe[i]) : '最後'}`));
  const ss = [...log.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]));
  const se = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
  ss.forEach((s, i) => { if (s < dur - 3) ng.push(`無音 ${mmss(s)}〜${se[i] != null ? mmss(se[i]) : '最後'}`); });
  const im = [...log.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop();
  const lufs = im ? Number(im[1]) : NaN;
  if (Number.isNaN(lufs)) ng.push('音量（LUFS）が測れない');
  else if (lufs < LIMITS.lufs[0] || lufs > LIMITS.lufs[1]) ng.push(`音量 ${lufs}LUFS（${LIMITS.lufs[0]}〜${LIMITS.lufs[1]}に。目安-14）`);

  // 声とBGMの差（推定）：0.1秒ごとの音量で、静かな方15%＝声の切れ目のBGM、BGMより8dB以上大きい所の中央値＝声
  const st = Math.min(40, dur * 0.2), len = Math.min(300, dur - st - 1);
  const lv = run(['-ss', String(st), '-t', String(len), '-i', file, '-vn', '-af',
    'aresample=44100,asetnsamples=4410,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level:file=-', '-f', 'null', '-']);
  const L = [...String(lv.stdout || '').matchAll(/RMS_level=(-?[\d.]+|-inf)/g)].map((m) => (m[1] === '-inf' ? -120 : Number(m[1]))).filter((v) => v > -75);
  let gap = NaN;
  if (L.length > 50) {
    const bgm = pct(L, 0.15);
    const voiced = L.filter((v) => v > bgm + 8);
    if (voiced.length > 20) gap = pct(voiced, 0.5) - bgm;
  }
  // BGMの有無・大きさは差だけでなく絶対の音量でも見る（差だけだと、声もBGMも小さい／低音だけのBGMが通ってしまう）
  const lvl = (af) => [...String(run(['-ss', String(st), '-t', String(len), '-i', file, '-vn', '-af',
    `${af}aresample=44100,asetnsamples=4410,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level:file=-`, '-f', 'null', '-']).stdout || '')
    .matchAll(/RMS_level=(-?[\d.]+|-inf)/g)].map((m) => (m[1] === '-inf' ? -120 : Number(m[1])));
  const floor = L.length > 50 ? pct(L, 0.15) : NaN;
  const P = lvl('highpass=f=300:poles=2,highpass=f=300:poles=2,'); const phone = P.length > 50 ? pct(P, 0.15) : NaN;
  if (!Number.isNaN(floor) && floor < LIMITS.bgmFloorMin) ng.push(`声の切れ目のBGM ${floor.toFixed(0)}dB＝BGMが無いか小さすぎる（${LIMITS.bgmFloorMin}dB以上に）`);
  if (!Number.isNaN(phone) && phone < LIMITS.phoneFloorMin) ng.push(`スマホの見立て（300Hz以下カット）で声の切れ目のBGM ${phone.toFixed(0)}dB＝スマホでは聞こえない（${LIMITS.phoneFloorMin}dB以上に。低音だけの曲は高い音を足すか曲を替える）`);
  if (!Number.isNaN(gap) && gap > LIMITS.voiceGapMax) ng.push(`声とBGMの差 約${gap.toFixed(0)}dB＝BGMが聞こえない（${LIMITS.voiceGapMin}〜${LIMITS.voiceGapMax}dBに、推定）`);
  else if (!Number.isNaN(gap) && gap < LIMITS.voiceGapMin) warn.push(`声とBGMの差 約${gap.toFixed(0)}dB＝BGMが大きめ（${LIMITS.voiceGapMin}〜${LIMITS.voiceGapMax}dB、推定）`);

  if (sheet) {
    const n = Math.max(1, Math.ceil(dur / 30)); const cols = 6; const rows = Math.ceil(n / cols);
    const t = run(['-y', '-i', file, '-vf', `fps=1/30,scale=320:-1,tile=${cols}x${rows}:padding=4:color=white`, '-frames:v', '1', '-q:v', '3', sheet]);
    if (t.status !== 0) warn.push('一覧画像を作れなかった'); else info.push(`一覧=${sheet.split('/').pop()}`);
  }

  info.unshift(`${mmss(dur)}・${fps}fps・${Number.isNaN(lufs) ? '?' : lufs}LUFS` + (Number.isNaN(gap) ? '' : `・声とBGMの差 約${gap.toFixed(0)}dB`) + (Number.isNaN(floor) ? '' : `・切れ目のBGM ${floor.toFixed(0)}dB（スマホ見立て ${Number.isNaN(phone) ? '?' : phone.toFixed(0)}dB）`));
  return {ok: ng.length === 0, ng, warn, info, lufs, gap, floor, phone, dur};
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const f = process.argv[2];
  const i = process.argv.indexOf('--sheet');
  if (!f) { console.error('使い方: node tools/render_check.mjs 動画.mp4 [--sheet 一覧.jpg]'); process.exit(2); }
  const res = renderCheck(f, {sheet: i > 0 ? process.argv[i + 1] : undefined});
  console.log(`${res.ok ? '書き出し確認OK' : '書き出し確認NG'}: ${res.info.join('・')}`);
  for (const l of res.ng) console.log('  × ' + l);
  for (const l of res.warn) console.log('  ! ' + l);
  process.exit(res.ok ? 0 : 1);
}
