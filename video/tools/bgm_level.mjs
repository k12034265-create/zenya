#!/usr/bin/env node
// BGMの音量の段差（頭30秒0.16 → 32秒以降0.09）を、声の切れ目で測る。
// 区間の平均で測ると声に埋もれて差が出ない（声が入った試作で「差0.2dB」と誤検出した、2026-12-12）。
// やり方：0.1秒ごとの音量(RMS)を出し、区間の中で静かな方から15%の所（＝声の切れ目でBGMだけが鳴っている所）を、その区間のBGMの音量とみなす。
// 使い方: node tools/bgm_level.mjs 動画.mp4   → 結果を1行出し、OKなら0・NGなら1で終わる
// gate_check.mjs からも bgmCheck() を使う。
import {spawnSync} from 'node:child_process';

const levels = (file, ss, t) => {
  const r = spawnSync('ffmpeg', ['-nostats', '-hide_banner', '-ss', String(ss), '-t', String(t), '-i', file, '-vn',
    '-af', 'aresample=44100,asetnsamples=4410,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level:file=-',
    '-f', 'null', '-'], {encoding: 'utf8', maxBuffer: 64 << 20});
  return [...String(r.stdout || '').matchAll(/RMS_level=(-?[\d.]+|-inf)/g)].map((m) => (m[1] === '-inf' ? -120 : Number(m[1])));
};
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : NaN; };

export function bgmCheck(file, dur) {
  const has = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', file], {encoding: 'utf8'}).stdout.trim();
  if (!has) return {ok: false, msg: '音声の流れが無い'};
  const bStart = dur >= 100 ? 40 : 32;
  const bLen = Math.min(60, dur - bStart - 1);
  if (bLen < 4) {
    // 短いショート（約37秒未満）は段差の区間が無いので、声の切れ目にBGMが鳴っているかだけ測る（2026-12-20 声の回）
    const L0 = levels(file, 0.5, Math.max(1, dur - 1)); const L = L0.filter((v) => v > -75);
    if (L.length < 20) return {ok: false, msg: `ほぼ無音（音のある0.1秒が${L.length}）。BGMが入っていない`};
    const q = pct(L, 0.15);
    if (q < -60) return {ok: false, msg: `声の切れ目がほぼ無音（${q.toFixed(1)}dB）。BGMが入っていない`};
    return {ok: true, msg: `短いショート：声の切れ目でBGM ${q.toFixed(1)}dB（段差は測らない、${dur.toFixed(1)}秒）`};
  }
  // 完全な無音（BGMを切った一瞬の無音の演出など）は除いて、静かな方から15%の所を取る
  const A0 = levels(file, 3, 26), B0 = levels(file, bStart, bLen);
  const silent = B0.filter((v) => v <= -75).length / (B0.length || 1);
  if (silent > 0.1) return {ok: false, msg: `声の切れ目が無音（後の区間の${Math.round(silent * 100)}%が無音）。BGMが入っていない`};
  const A = A0.filter((v) => v > -75), B = B0.filter((v) => v > -75);
  if (A.length < 20 || B.length < 20) return {ok: false, msg: `ほぼ無音（音のある0.1秒が 頭${A.length}・後${B.length}）。BGMが入っていない`};
  const a = pct(A, 0.15), b = pct(B, 0.15);
  if (b < -60) return {ok: false, msg: `声の切れ目がほぼ無音（後 ${b.toFixed(1)}dB）。BGMが入っていない`};
  const d = a - b;
  const m = `声の切れ目で 頭${a.toFixed(1)}dB→後${b.toFixed(1)}dB`;
  // 0.16→0.09 は約 -5dB。声の重なりで少し縮むので 2dB 以上を合格にする
  if (d >= 2.0) return {ok: true, msg: `BGM段差+${d.toFixed(1)}dB（${m}）`};
  return {ok: false, msg: `頭と後の差が${d.toFixed(1)}dB（${m}）。BGMが無いか、音量が0.16→0.09になっていない`};
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const f = process.argv[2];
  if (!f) { console.error('使い方: node tools/bgm_level.mjs 動画.mp4'); process.exit(2); }
  const dur = Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], {encoding: 'utf8'}).stdout.trim());
  const r = bgmCheck(f, dur);
  console.log((r.ok ? 'OK: ' : 'NG: ') + r.msg);
  process.exit(r.ok ? 0 : 1);
}
