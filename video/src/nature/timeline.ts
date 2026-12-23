// 大自然の映像：3つの場面の時刻・カメラ・光を決める
import type {Look, Post, V3} from './engine';

export const FPS = 30;
export const DUR = 20; // 秒
export const CUT1 = 6.5, CUT2 = 13.2;

// ---- シェーダーと同じ地形（カメラの高さを地面から決めるため）
const imul = Math.imul;
const h21 = (x: number, y: number) => { const qx = imul(x, 1597334677) >>> 0, qy = imul(y, 3812015801) >>> 0; return (imul((qx ^ qy) >>> 0, 1597334677) >>> 0) / 4294967295; };
function noised(x: number, y: number): [number, number, number] {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10), uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const dx = 30 * fx * fx * (fx * (fx - 2) + 1), dy = 30 * fy * fy * (fy * (fy - 2) + 1);
  const a = h21(ix, iy), b = h21(ix + 1, iy), c = h21(ix, iy + 1), d = h21(ix + 1, iy + 1), k = a - b - c + d;
  return [a + (b - a) * ux + (c - a) * uy + k * ux * uy, dx * (b - a + k * uy), dy * (c - a + k * ux)];
}
export function terrain(px: number, pz: number, oct = 7) {
  let x = px * 0.21 + 3.7, y = pz * 0.21 + 1.3, a = 0, b = 1, d0 = 0, d1 = 0;
  for (let i = 0; i < oct; i++) {
    const n = noised(x, y); d0 += n[1]; d1 += n[2]; a += (b * n[0]) / (1 + d0 * d0 + d1 * d1); b *= 0.5;
    const nx = (0.8 * x + 0.6 * y) * 2, ny = (-0.6 * x + 0.8 * y) * 2; x = nx; y = ny;
  }
  const r = Math.hypot(px, pz); const sm = (e0: number, e1: number, v: number) => { const t = Math.min(1, Math.max(0, (v - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
  const m = sm(1.3, 4.8, r), ring = Math.exp(-((r - 6.2) * (r - 6.2)) / 8);
  const xa = Math.min(1.22, Math.max(0, (a - 0.3) / 1.2));
  return 0.16 * m + 3.3 * Math.pow(xa, 1.6) * (0.07 + 0.93 * m) * (1 + 0.55 * ring);
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const l3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const norm = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ss = (e0: number, e1: number, v: number) => { const t = clamp01((v - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
const dirOf = (azDeg: number, elDeg: number): V3 => { const a = (azDeg * Math.PI) / 180, e = (elDeg * Math.PI) / 180; return [Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a)]; };

export const WL = 0.215;

// 場面1：夜。湖の上を低くすべり、山の上でオーロラがゆれる
function shotA(t: number): Look {
  const u = t / CUT1;
  const cam: V3 = l3([1.75, WL + 0.05, -2.35], [1.15, WL + 0.075, -1.75], u);
  const tgt: V3 = l3([-4.5, 1.35, 3.8], [-4.5, 2.5, 3.8], u * u * (3 - 2 * u));
  return {
    t, cam, tgt, roll: 0, focal: 0.62,
    sun: norm([-0.55, 0.5, -0.35]), sunCol: [0.05, 0.075, 0.12], sunDisk: 0,
    zen: [0.0035, 0.007, 0.02], hor: [0.008, 0.028, 0.04], horSun: [0.008, 0.028, 0.04], glow: [0, 0, 0],
    stars: 1, aur: 1, cl: [3, 4, 0, 0], clOff: [0, 0, 0], clScale: 1, clSteps: 8, clStep: 0.05, birds: 0, shutter: 0.12, csh: 0,
    fog: [0.012, 1.2, 0], god: 0, mist: 0.06, wl: WL, amb: [1, 1, 1], snow: 0.5, cirrus: 0,
  };
}
// 場面2：夜明け。雲海の上を飛び、雲から突き出た峰のむこうに日が出る
function shotB(t: number): Look {
  const u = (t - CUT1) / (CUT2 - CUT1);
  const base: V3 = [23.5, 0, 19.6];
  const cam: V3 = [base[0] + lerp(0, 3.0, u), lerp(1.95, 1.8, u), base[2] + lerp(0, 0.3, u)];
  const tgt: V3 = [cam[0] + 3.0, cam[1] - lerp(0.22, 0.02, u), cam[2] + 0.3];
  const el = lerp(-1.1, 5.4, ss(-0.15, 1, u));
  const w = ss(-2.0, 5.0, el);
  return {
    t, cam, tgt, roll: lerp(-0.035, 0.02, u), focal: 0.95,
    sun: dirOf(4, el), sunCol: mul([1.0, 0.44, 0.15], lerp(1.2, 4.2, w)), sunDisk: 28,
    zen: l3([0.022, 0.045, 0.14], [0.06, 0.13, 0.36], w), hor: l3([0.22, 0.14, 0.2], [0.5, 0.33, 0.33], w), horSun: l3([0.95, 0.32, 0.1], [1.5, 0.62, 0.16], w), glow: l3([0.9, 0.3, 0.08], [1.7, 0.75, 0.25], w),
    stars: lerp(0.14, 0, ss(0, 0.3, u)), aur: 0, cl: [0.6, 1.6, 0.80, 1], clOff: [t * 0.035, t * 0.004, t * 0.012], clScale: 1.15, clSteps: 220, clStep: 0.016, birds: 0, shutter: 0.5, csh: 0.85,
    fog: [0.012, 0.8, 0], god: 0.22, mist: 0, wl: -5, amb: [0.7, 0.7, 0.7], snow: 1.25, cirrus: 0.75,
  };
}
// 場面3：朝。湖の谷。山のすきまから光の筋が差し、もやの上をのぼっていく
function shotC(t: number): Look {
  const u = (t - CUT2) / (DUR - CUT2);
  const e = ss(0, 1, u);
  const cam: V3 = [lerp(0.0, 0.75, u), WL + lerp(0.05, 0.42, e * e * 0.7 + u * 0.3), lerp(1.7, -1.5, u)];
  const tgt: V3 = [cam[0] + 1.0, cam[1] + lerp(0.12, 0.5, e), cam[2] - 3.0];
  return {
    t, cam, tgt, roll: 0, focal: 0.92,
    sun: dirOf(35, 18), sunCol: [4.6, 3.2, 1.9], sunDisk: 30,
    zen: [0.085, 0.2, 0.5], hor: [0.42, 0.5, 0.6], horSun: [1.0, 0.72, 0.42], glow: [1.3, 0.85, 0.42],
    stars: 0, aur: 0, cl: [2.7, 4.3, 0.56, 1], clOff: [t * 0.014, 0, t * 0.008], clScale: 0.62, clSteps: 150, clStep: 0.022, birds: 1, shutter: 0.5, csh: 0,
    fog: [0.018, 0.95, 0], god: 0.35, mist: 0.1, wl: WL, amb: [1, 1, 1], snow: 1.3, cirrus: 0.35,
  };
}

export function lookAt(t: number): Look {
  if (t < CUT1) return shotA(t);
  if (t < CUT2) return shotB(t);
  return shotC(Math.min(t, DUR));
}
export function postAt(t: number): Post {
  const dip = (c: number) => ss(0, 0.22, Math.abs(t - c));
  const fade = ss(0, 0.9, t) * dip(CUT1) * dip(CUT2) * ss(DUR, DUR - 0.9, t);
  if (t < CUT1) return {exp: 3.4, fade, bloom: 1.1, tint: [0.97, 1.0, 1.04], sat: 1.12};
  if (t < CUT2) { const u = (t - CUT1) / (CUT2 - CUT1); return {exp: lerp(1.05, 0.6, ss(0.1, 1, u)), fade, bloom: 0.9, tint: [1.02, 1.0, 0.98], sat: 1.1}; }
  return {exp: 0.95, fade, bloom: 0.8, tint: [1.02, 1.0, 0.97], sat: 1.1};
}
// 1コマぶん：シャッターが開いている間（半コマ）を n 回に分けて重ねる
export function frameLooks(frame: number, n: number): Look[] {
  const out: Look[] = [];
  const cutF = [Math.round(CUT1 * FPS), Math.round(CUT2 * FPS)];
  const sh = lookAt(frame / FPS).shutter;
  for (let i = 0; i < n; i++) {
    let t = (frame + (n > 1 ? (i + 0.5) / n - 0.5 : 0) * sh) / FPS;
    // 場面の変わり目をまたいで混ざらないようにする
    const f0 = frame / FPS;
    for (const c of cutF) { const ct = c / FPS; if (f0 >= ct && t < ct) t = ct; if (f0 < ct && t >= ct) t = ct - 1e-4; }
    out.push(lookAt(Math.max(0, t)));
  }
  return out;
}
