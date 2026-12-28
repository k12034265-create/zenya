// HumanA の仕事着。胴の面と足の位置から、上着・エプロン・ベルト・えり・ネクタイ・反射材などを組み立てる。
// 腰から下はスカートと同じ布の計算（skirt.ts）なので、歩いても座っても足が突き抜けない。
import * as THREE from 'three';
import {cl, ramp, sm} from './looks';
import {Leg, skirtRings} from './skirt';

// 高さ s は腰の中心からの高さ（m）。すそは腰より下なので負。胸の下 0.25、肩 0.42、おしりの下 -0.1、ひざ上 -0.25 くらい
export type Coat = {
  c: string; len: number; // 色、腰の中心から下の長さ（0.3＝白衣、0.05＝背広、0.4＝法服）
  v?: number; // 胸の開き（V字）の一番下の高さ。書かなければ首元まで閉じる
  open?: number; // V字より下の前の開き（角度）。0＝閉じる
  lapel?: string; // 折りえりの色
  sleeve?: 'none' | 'fit' | 'wide' | 'puff'; // なし（ベスト）・ふつう・広い袖・ふくらんだ袖
  flare?: number; // すその広がり（1＝ふつう）
  buttons?: string; double?: boolean; // ボタンの色、2列
  front?: string; // 前立ての色
  bands?: [number, number, string][]; // 反射材など：下の高さ・上の高さ・色
  braces?: string; // 肩から下りる縦の帯
};
export type Cloth = {
  coat?: Coat;
  collar?: string; // シャツのえり
  vneck?: string; // 首元のV字の開き（中の色）
  tie?: string; scarf?: string; // ネクタイ、首に巻いた布
  apron?: {c: string; len?: number; pocket?: string};
  belt?: string; buckle?: string;
  pocket?: string; pen?: string; badge?: string; // 胸のポケット（色）、さしたペン、名札や記章（色）
  lanyard?: string; // 首からさげる社員証
  stetho?: string; // 聴診器
  sleeveBand?: string; legBand?: string; // 袖・すその反射材
  gloves?: string; boots?: string; watch?: string;
  sash?: [string, string]; // たすき（地の色、ふちの色）。本人の右の肩から左の腰へ
  armband?: string; // 左の腕章
  flag?: boolean; // 左の胸に日の丸の布
  pockets?: string; // すその上の、左右のポケット
  puffLegs?: boolean; // 宇宙服の足
};
type V3 = THREE.Vector3;
type Limb = (p: [V3, V3, V3], side: V3, rad: (u: number) => [number, number], o?: {from?: number; to?: number; bend?: number; n?: number; dome?: [boolean, boolean]}) => THREE.BufferGeometry;
export type Ctx = {
  surf: (h: number, t: number, off: number) => V3; // 胴の面の上の点（h は 0〜0.45、t は角度で π/2 が正面）
  pel: V3; legs: Leg[]; sway: [number, number]; seat: number; lite: boolean; limb: Limb;
  arms: {j: [V3, V3, V3]; side: V3; s: number; w: V3; q: THREE.Quaternion}[]; longSleeve: boolean;
};
export type Piece = {g: THREE.BufferGeometry; c: string; r?: number; n?: string};

const F = Math.PI / 2, JOIN = 0.05; // 正面の角度、胴の面から布へ変わる高さ
export const tint = (c: string, k: number) => {const q = new THREE.Color(c); return '#' + (k > 1 ? q.lerp(new THREE.Color('#ffffff'), k - 1) : q.multiplyScalar(k)).getHexString();};
const PANT = (u: number) => ramp(u, [[0, 0.1], [0.25, 0.098], [0.55, 0.082], [1, 0.078]]) + 0.008;

// 点の格子を、少し厚みのある1枚の布にする。ふちは丸く見える
export const sheet = (P: V3[][], th: number, axis: V3) => {
  const R = P.length, C = P[0].length, uv: number[] = [], pos: number[] = [], idx: number[] = [], N: V3[][] = P.map((row, i) => row.map((p, j) => {
    const di = P[Math.min(R - 1, i + 1)][j].clone().sub(P[Math.max(0, i - 1)][j]), dj = row[Math.min(C - 1, j + 1)].clone().sub(row[Math.max(0, j - 1)]), n = di.cross(dj);
    const out = p.clone().sub(axis); out.y = 0;
    if (n.lengthSq() < 1e-14) n.copy(out); if (n.dot(out) < 0) n.negate();
    return n.normalize();
  }));
  const at = (i: number, j: number, k: number) => k * R * C + i * C + j;
  [th, 0].forEach((d) => P.forEach((row, i) => row.forEach((p, j) => {uv.push(j / (C - 1), (i / (R - 1)) * 0.5); pos.push(p.x + N[i][j].x * d, p.y + N[i][j].y * d, p.z + N[i][j].z * d);})));
  const quad = (a: number, b: number, c: number, d: number) => idx.push(a, b, c, a, c, d);
  // 表の向きを、外向きにそろえる
  const [i0, j0] = [Math.floor((R - 1) / 2), Math.floor((C - 1) / 2)], e1 = P[Math.min(R - 1, i0 + 1)][j0].clone().sub(P[i0][j0]), e2 = P[i0][Math.min(C - 1, j0 + 1)].clone().sub(P[i0][j0]), flip = e2.cross(e1).dot(N[i0][j0]) < 0;
  const q = (a: number, b: number, c: number, d: number) => (flip ? quad(d, c, b, a) : quad(a, b, c, d));
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < C - 1; j++) {q(at(i, j, 0), at(i, j + 1, 0), at(i + 1, j + 1, 0), at(i + 1, j, 0)); q(at(i + 1, j, 1), at(i + 1, j + 1, 1), at(i, j + 1, 1), at(i, j, 1));}
  for (let j = 0; j < C - 1; j++) {q(at(0, j, 1), at(0, j + 1, 1), at(0, j + 1, 0), at(0, j, 0)); q(at(R - 1, j, 0), at(R - 1, j + 1, 0), at(R - 1, j + 1, 1), at(R - 1, j, 1));}
  for (let i = 0; i < R - 1; i++) {q(at(i, 0, 1), at(i, 0, 0), at(i + 1, 0, 0), at(i + 1, 0, 1)); q(at(i, C - 1, 0), at(i, C - 1, 1), at(i + 1, C - 1, 1), at(i + 1, C - 1, 0));}
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
};
const lin = (a: number, b: number, n: number) => Array.from({length: n + 1}, (_, i) => a + ((b - a) * i) / n);

export const dress = (x: Ctx, w: Cloth): Piece[] => {
  const out: Piece[] = [], {pel, lite} = x, Q = lite ? 0.45 : 1, m = (n: number) => Math.max(2, Math.round(n * Q));
  // 胴から足へ続く1枚の布の面。at(高さ, 角度, 浮かせる量)
  const drape = (off: number, len: number, flare = 1, pleat = 0.006) => {
    const L = len + JOIN * 0.9, big = sm((len - 0.02) / 0.2);
    const R = len > 0 ? skirtRings({pel, legs: x.legs, rad: PANT, sway: [x.sway[0] * big, x.sway[1] * big], seat: x.seat, len: L, lite, hem: [0.212 + 0.05 * big * flare, 0.176 + 0.05 * big * flare], pleat}).map((r) => r.pts) : [];
    const N = R.length - 1, S = R.length ? R[0].length : 1;
    const ring = (n: number, a: number) => {const k = Math.min(N - 1, Math.floor(n)), u = n - k, q = (((a / (Math.PI * 2)) % 1) + 1) % 1 * S, i = Math.floor(q) % S, v = q - Math.floor(q), j = (i + 1) % S; return R[k][i].clone().lerp(R[k][j], v).lerp(R[k + 1][i].clone().lerp(R[k + 1][j], v), u);};
    const raw = (s: number, t: number): V3 => {
      if (s >= JOIN || !R.length) return x.surf(Math.max(0, s), t, off);
      const J = x.surf(JOIN, t, off), a = Math.atan2(J.z - pel.z, J.x - pel.x), u = cl((JOIN - s) / (JOIN + len));
      // つなぎ目では胴の面に、すそでは足の上の布にそろえる
      return ring(u * N, a).add(J.sub(ring(0, a)).multiplyScalar(1 - sm(u / 0.9) * 0.75));
    };
    return (s: number, t: number, e = 0) => {
      const p = raw(s, t); if (!e) return p;
      const n = raw(s - 0.004, t).sub(raw(s + 0.004, t)).cross(raw(s, t + 0.02).sub(raw(s, t - 0.02))), o = p.clone().sub(pel); o.y = 0;
      if (n.dot(o) < 0) n.negate();
      return p.addScaledVector(n.normalize(), e);
    };
  };
  type D = ReturnType<typeof drape>;
  const grid = (d: D, ss: number[], cols: number, range: (s: number) => [number, number], e = 0) => ss.map((s) => {const [a, b] = range(s); return lin(a, b, cols).map((t) => d(s, t, e));});
  const add = (P: V3[][], th: number, c: string, r = 0.9, n?: string) => out.push({g: sheet(P, th, pel), c, r, n});
  const body = drape(0.006, 0);
  let skin: D = body, lift = 0; // いちばん外の布と、その上に物を置く高さ

  if (w.vneck) add(grid(body, lin(0.44, 0.3, m(10)), m(8), (s) => {const h = 0.62 * cl((s - 0.3) / 0.13) ** 0.8 + 0.01; return [F - h, F + h];}), 0.002, w.vneck, 0.75);
  if (w.tie) {
    if (!w.collar) add(grid(body, lin(0.392, 0.425, 3), m(56), () => [0, Math.PI * 2], 0.002), 0.004, w.tie, 0.8);
    add(grid(body, [0.375, 0.362, 0.345, 0.335, 0.33, 0.3, 0.25, 0.2, 0.15, 0.13, 0.112, 0.1], 6, (s) => {const h = s > 0.334 ? 0.12 - (0.375 - s) * 0.6 : s < 0.13 ? 0.17 * (s - 0.096) / 0.034 : 0.085 + (0.334 - s) * 0.42; return [F - h, F + h];}, 0.006), 0.007, w.tie, 0.8);
  }
  if (w.coat) {
    const C = w.coat, off = 0.012 + (C.sleeve === 'puff' ? 0.012 : 0), d = drape(off, C.len, C.flare), top = 0.43, open = C.open ?? 0, v = C.v ?? 9, thick = C.sleeve === 'puff' ? 0.014 : 0.008;
    // 前の開き：V字の下は open、上へ行くほど広がる
    const gap = (s: number) => (open || C.v ? 0.012 : 0.002) + (s > v ? open + 0.62 * ((s - v) / (top - v)) ** 0.85 : open * (s < 0 ? 1 + 0.35 * cl(-s / 0.2) : 1));
    const ss = [...lin(top, JOIN, m(20)), ...lin(JOIN, -C.len, m(Math.max(3, C.len * 60))).slice(1)], both = (s: number): [number, number] => [F + gap(s), F + Math.PI * 2 - gap(s)];
    add(grid(d, ss, m(72), both), thick, C.c, 0.88, '上着');
    const E = thick + 0.001;
    if (C.lapel) [1, -1].forEach((q) => {
      const lo = v - 0.012;
      add(lin(top - 0.004, lo, m(16)).map((s) => {const u = (s - lo) / (top - lo), wd = 0.03 + 0.36 * Math.sin(Math.PI * cl(u * 0.7)) * (1 - 0.5 * sm((u - 0.74) / 0.1)); return lin(gap(Math.max(s, v)) - 0.01, gap(Math.max(s, v)) + wd, 6).map((a) => d(s, F + q * a, E));}), 0.006, C.lapel!, 0.85);
    });
    if (C.front) add(grid(d, lin(Math.min(v, top) - 0.005, -C.len * 0.98, m(20)), 4, () => [F - 0.11, F + 0.11], E), 0.004, C.front, 0.85);
    (C.bands ?? []).forEach(([a, b, c]) => add(grid(d, lin(b, a, 3), m(72), both, E), 0.003, c, 0.45));
    if (C.braces) [1, -1].forEach((q) => add(lin(0.4, 0.07, m(14)).map((s) => lin(0.42, 0.62, 3).map((a) => d(s, F + q * a, E))), 0.003, C.braces!, 0.45));
    if (C.buttons) {
      const n = C.double ? 4 : 3, hi = Math.min(v, 0.36) - 0.03, rows = lin(hi, Math.max(0.03, hi - 0.24), n - 1);
      rows.forEach((s) => (C.double ? [0.3, -0.3] : [C.front ? 0 : -(gap(s) + 0.07)]).forEach((a) => {const g = new THREE.SphereGeometry(1, 12, 8); g.scale(0.011, 0.011, 0.007); const p = d(s, F + a, E + (C.front ? 0.004 : 0.002)), o = d(s, F + a, 0.03).sub(p); g.lookAt(o); g.translate(p.x, p.y, p.z); out.push({g, c: C.buttons!, r: 0.4});}));
    }
    skin = d; lift = E;
    if (C.sleeve !== 'none') x.arms.forEach((a) => {
      const wide = C.sleeve === 'wide', puff = C.sleeve === 'puff', r = (u: number) => (puff ? 0.079 - 0.014 * u + 0.0035 * Math.cos(u * 40) : ramp(u, wide ? [[0, 0.07], [0.3, 0.073], [0.7, 0.08], [1, 0.094]] : [[0, 0.068], [0.2, 0.07], [0.55, 0.065], [1, 0.059]]));
      const end = wide ? 0.9 : puff ? 0.97 : x.longSleeve ? 0.925 : 0.95;
      out.push({g: x.limb(a.j, a.side, (u) => [r(u), r(u) * 1.05], {to: end, bend: 0.06, n: puff ? 60 : 32, dome: [true, false]}), c: C.c, r: 0.88, n: '腕' + (a.s > 0 ? 0 : 1)});
      if (w.sleeveBand) out.push({g: x.limb(a.j, a.side, (u) => [r(u) + 0.004, r(u) * 1.05 + 0.004], {from: 0.62, to: 0.72, bend: 0.06, n: 6}), c: w.sleeveBand, r: 0.45});
    });
  }
  if (w.apron) {
    const A = w.apron, len = A.len ?? 0.2, d = drape(0.013, len, -0.7, 0.003), bib = (s: number) => (s > 0.075 ? 0.66 : 0.66 + 0.62 * sm((0.075 - s) / 0.03));
    add(grid(d, [...lin(0.3, 0.08, m(12)), ...lin(0.07, JOIN, 3), ...lin(JOIN, -len, m(14)).slice(1)], m(28), (s) => [F - bib(s), F + bib(s)]), 0.006, A.c, 0.92, 'エプロン');
    add(grid(d, lin(0.085, 0.052, 2), m(60), () => [0, Math.PI * 2], 0.007), 0.004, tint(A.c, 0.82), 0.9); // 腰のひも
    const neck = [1, -1].map((q) => lin(0, 1, m(20)).map((u) => {const s = 0.29 + 0.15 * Math.sin(Math.PI * Math.min(1, u)), a = 0.52 + (Math.PI - 0.52) * sm(u) * 1; return lin(-0.012, 0.012, 2).map((e) => d(s - (u > 0.5 ? 0 : 0), F + q * (a + e / 0.17), 0.004));}));
    neck.forEach((P) => add(P.slice(0, m(20)), 0.004, tint(A.c, 0.82), 0.9));
    if (A.pocket) add(grid(d, lin(-0.01, -0.09, 5), 10, () => [F - 0.42, F + 0.42], 0.007), 0.004, A.pocket, 0.92);
    skin = d; lift = 0.007;
  }
  if (w.collar) [1, -1].forEach((q) => add(lin(0, 1, 6).map((u) => lin(0, 1, m(16)).map((k) => {const lo = 0.35 + 0.062 * Math.abs(k - 0.3) ** 1.1 * (k > 0.3 ? 1 : 1.5), s = 0.43 + (lo - 0.43) * u; return body(s, F + q * (0.04 + (w.coat && (w.coat.v ?? 9) < 0.3 ? 0.5 : 0.75) * k + 0.08 * (1 - u)), 0.009 + 0.007 * u);})), 0.005, w.collar!, 0.85));
  if (w.scarf) {
    add(grid(skin, lin(0.375, 0.435, 4), m(48), () => [0, Math.PI * 2], lift + 0.006), 0.014, w.scarf, 0.95);
    add(grid(skin, lin(0.39, 0.27, 6), 5, (s) => {const h = 0.1 + (0.39 - s) * 1.1; return [F + 0.12 - h, F + 0.12 + h];}, lift + 0.012), 0.008, w.scarf, 0.95);
  }
  if (w.belt) {
    add(grid(skin, lin(0.052, 0.09, 3), m(72), () => [0, Math.PI * 2], lift + 0.002), 0.007, w.belt, 0.6);
    if (w.buckle) add(grid(skin, lin(0.046, 0.096, 3), 4, () => [F - 0.16, F + 0.16], lift + 0.009), 0.007, w.buckle, 0.35);
  }
  if (w.pockets) [1, -1].forEach((q) => add(grid(skin, lin(0.045, -0.035, 4), 6, () => [F + q * 0.42, F + q * 0.95], lift + 0.001), 0.007, w.pockets!, 0.9));
  if (w.sash) {
    // 前は右の肩から左の腰へ、後ろも同じ肩から同じ腰へ
    const [c, e] = w.sash, path = (u: number, back: boolean): [number, number] => {const s = 0.425 - 0.375 * u, k = u + 0.06 * Math.sin(Math.PI * u); return [s, back ? 2.3 + (2 * Math.PI - 1.45 - 2.3) * k : 0.78 + (-1.45 - 0.78) * k];};
    [false, true].forEach((back) => ([[-1, 1, c, 0.004, 0], [-1, -0.8, e, 0.002, 0.004], [0.8, 1, e, 0.002, 0.004]] as [number, number, string, number, number][]).forEach(([a, b, col, th, up]) => add(lin(0, 1, m(30)).map((u) => {const [s, q] = path(u, back); return lin(a, b, b - a > 1 ? 6 : 2).map((k) => skin(Math.min(0.44, s + 0.042 * k * (0.55 + 0.45 * u)), F + q + (back ? 1 : -1) * 0.17 * k * (1 - 0.35 * u), lift + 0.008 + up));}), th, col, 0.75)));
  }
  if (w.pocket) add(grid(skin, lin(0.27, 0.205, 4), 5, () => [F - 0.0 + 0.32, F + 0.72].map((a) => Math.PI - a) as [number, number], lift + 0.001), 0.005, w.pocket, 0.9);
  if (w.flag) {
    const s0 = 0.262, a0 = F - 0.42, at = (r: number, q: number) => skin(s0 + r * Math.sin(q), a0 + (r * Math.cos(q)) / 0.2, lift + 0.0075);
    add(grid(skin, lin(s0 + 0.03, s0 - 0.03, 5), 6, () => [a0 - 0.23, a0 + 0.23], lift + 0.001), 0.005, '#fbfaf5', 0.8);
    add(lin(0.0005, 0.018, 3).map((r) => lin(0, Math.PI * 2, 24).map((q) => at(r, q))), 0.0025, '#d9403a', 0.8);
  }
  if (w.pen) [0.0, 0.1].forEach((e, i) => add(grid(skin, lin(0.3, 0.23, 3), 2, () => [F - 0.42 - e, F - 0.47 - e], lift + 0.007), 0.007, i ? tint(w.pen!, 0.55) : w.pen!, 0.5));
  if (w.badge) add(grid(skin, lin(0.33, 0.295, 3), 4, () => [F + 0.3, F + 0.62], lift + 0.002), 0.007, w.badge, 0.35);
  if (w.lanyard) {
    [1, -1].forEach((q) => add(lin(0, 1, m(16)).map((u) => {const s = 0.42 - 0.155 * u, a = 0.95 * (1 - u) ** 0.8; return lin(-0.035, 0.035, 2).map((e) => skin(s, F + q * a + e, lift + 0.003));}), 0.003, w.lanyard!, 0.8));
    add(grid(skin, lin(0.27, 0.185, 4), 5, () => [F - 0.2, F + 0.2], lift + 0.008), 0.006, '#fbf8f0', 0.6);
    add(grid(skin, lin(0.255, 0.222, 3), 3, () => [F + 0.02, F + 0.14], lift + 0.0145), 0.002, tint(w.lanyard, 1.2), 0.6);
    [0.211, 0.2].forEach((h) => add(grid(skin, lin(h, h - 0.006, 1), 3, () => [F - 0.13, F + 0.13], lift + 0.0145), 0.002, '#9aa3b5', 0.7));
  }
  if (w.stetho) {
    // 首の後ろを通り、胸の前で合わさって、先が右の胸に下がる
    const pt = (s: number, a: number) => skin(s, F + a, lift + 0.013), path: V3[] = [...[1, 0.8, 0.6, 0.4, 0.2, 0].map((u) => pt(0.24 + 0.185 * Math.sin((1 - u) * Math.PI / 2), 0.12 + 0.95 * (1 - u))), pt(0.435, 1.9), pt(0.44, Math.PI), pt(0.435, -1.9), ...[0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => pt(0.24 + 0.185 * Math.cos(u * Math.PI / 2), -0.12 - 0.95 * (1 - u)))];
    const C = new THREE.CatmullRomCurve3(path), D2 = new THREE.CatmullRomCurve3([pt(0.24, 0.12), pt(0.215, 0), pt(0.18, -0.05), pt(0.135, -0.02), pt(0.11, 0.12), pt(0.125, 0.3)]), D3 = new THREE.CatmullRomCurve3([pt(0.24, -0.12), pt(0.22, -0.05), pt(0.2, -0.03)]);
    out.push({g: new THREE.TubeGeometry(C, lite ? 24 : 70, 0.0085, 8), c: w.stetho, r: 0.5}, {g: new THREE.TubeGeometry(D2, 30, 0.0085, 8), c: w.stetho, r: 0.5}, {g: new THREE.TubeGeometry(D3, 10, 0.0085, 8), c: w.stetho, r: 0.5});
    const g = new THREE.CylinderGeometry(0.026, 0.03, 0.014, 24), p = pt(0.13, 0.36), o = skin(0.13, F + 0.36, lift + 0.05).sub(p); g.rotateX(F); g.lookAt(o); g.translate(p.x, p.y, p.z); out.push({g, c: '#d5dbe2', r: 0.3});
  }
  const X = new THREE.Vector3(1, 0, 0);
  if (w.puffLegs) x.legs.forEach((l, i) => out.push({g: x.limb(l, X, (u) => {const r = 0.102 - 0.01 * u + 0.004 * Math.cos(u * 40); return [r * 0.93, r * 1.04];}, {to: 0.9, n: 64, dome: [true, false]}), c: w.coat?.c ?? '#fff', r: 0.88, n: '足' + i}));
  if (w.boots) x.legs.forEach((l, i) => {const r = (u: number) => ramp(u, [[0.66, 0.088], [0.75, 0.084], [1.04, 0.076]]) + 0.008 * sm(1 - Math.abs(u - 0.69) / 0.025); out.push({g: x.limb(l, X, (u) => [r(u), r(u) * 1.06], {from: 0.67, to: 1.03, n: 24}), c: w.boots!, r: 0.6, n: '足' + i});});
  if (w.legBand) x.legs.forEach((l) => {const r = w.puffLegs ? 0.104 : 0.086; out.push({g: x.limb(l, X, () => [r * 0.95, r * 1.03], {from: w.boots ? 0.5 : 0.62, to: w.boots ? 0.57 : 0.69, n: 5}), c: w.legBand!, r: 0.45});});
  if (w.armband) {const a = x.arms[0], r = w.coat && w.coat.sleeve !== 'none' ? 0.076 : 0.069; out.push({g: x.limb(a.j, a.side, () => [r, r * 1.04], {from: 0.22, to: 0.42, bend: 0.06, n: 8}), c: w.armband, r: 0.7});}
  if (w.watch) {const a = x.arms[0]; out.push({g: x.limb(a.j, a.side, () => [0.058, 0.061], {from: 0.9, to: 0.955, bend: 0.055, n: 4}), c: w.watch, r: 0.5}); const g = new THREE.CylinderGeometry(0.03, 0.032, 0.016, 24), o = new THREE.Vector3(a.s * 0.062, 0.028, 0), g2 = new THREE.CylinderGeometry(0.023, 0.023, 0.004, 24), o2 = new THREE.Vector3(a.s * 0.071, 0.028, 0); [[g, o, w.watch], [g2, o2, '#2f3a56']].forEach(([k, d, c]: any) => {k.rotateZ(F); k.applyQuaternion(a.q); d.applyQuaternion(a.q).add(a.w); k.translate(d.x, d.y, d.z); out.push({g: k, c, r: 0.4});});}
  return out;
};
