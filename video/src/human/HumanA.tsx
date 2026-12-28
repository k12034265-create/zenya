// 階段テストA案：Three.js だけで組んだ人。骨格から毎コマ計算し、足は footplan の接地点に固定する。
// 脚・腕・胴は関節をまたぐ1枚の面で作るので、曲げてもすき間が出ない。
import React from 'react';
import * as THREE from 'three';
import {Body, Pose, Vec, knee} from './footplan';
import {Book, FaceName, HEAD_R, Hand, Head, LOOK_A, Look, Phone, cl, matOf, ramp} from './looks';
import {Act, ActName, ACTS} from './acts';
import {Leg, skirtGeo} from './skirt';
import {Cloth, dress} from './wear';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const v = (a: Vec) => V(a[0], a[1], a[2]);
const X = V(1, 0, 0);
const sm = (n: number) => {const u = cl(n); return u * u * (3 - 2 * u);};

export const HEIGHT_A = 1.62; // 頭のてっぺんまでの高さ
// 3頭身ほどのデフォルメ。今までの人（Person2）の比率に合わせ、脚は短く、頭は大きい
export const BODY_A: Body = {heel: 0.13, toe: 0.085, ankleBack: 0.082, ankleH: 0.075, side: 0.088, hipSide: 0.09, hipDrop: 0.02, thigh: 0.28, shin: 0.265};
const TY = 0.9; // 胴の高さ
const SEAT_A = 0.112; // 腰の中心から座面まで
// スカートの時の素足の太さ
export const bareLeg = (u: number) => ramp(u, [[0, 0.082], [0.25, 0.076], [0.5, 0.064], [0.68, 0.061], [1, 0.047]]);

// ---- 断面をつないだ管 ----
type Ring = {c: THREE.Vector3; a: THREE.Vector3; b: THREE.Vector3; pow?: number}; // 中心・横の半径ベクトル・前の半径ベクトル
let SEG = 28, FINE = 1; // 軽い版では減らす（組み立ての直前に決める）
const tube = (rings: Ring[], cap: [boolean, boolean] = [true, true]) => {
  const pos: number[] = [], idx: number[] = [], uv: number[] = [], S = SEG; // uv は迷彩などの模様用。前と後ろで左右対称
  rings.forEach((r, n) => {
    for (let i = 0; i < S; i++) {
      const t = (i / S) * Math.PI * 2, e = 2 / (r.pow ?? 2), c = Math.cos(t), s = Math.sin(t);
      const x = Math.sign(c) * Math.abs(c) ** e, y = Math.sign(s) * Math.abs(s) ** e;
      uv.push(Math.abs((2 * i) / S - 1) * 0.3, (n / rings.length) * 0.55);
      pos.push(r.c.x + r.a.x * x + r.b.x * y, r.c.y + r.a.y * x + r.b.y * y, r.c.z + r.a.z * x + r.b.z * y);
    }
  });
  for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < S; i++) {
    const j = (i + 1) % S, a = k * S + i, b = k * S + j, c = a + S, d = b + S;
    idx.push(a, c, b, b, c, d);
  }
  ([[cap[0], 0], [cap[1], rings.length - 1]] as [boolean, number][]).forEach(([on, k]) => {
    if (!on) return;
    const n = pos.length / 3, c = rings[k].c;
    pos.push(c.x, c.y, c.z); uv.push(0.15, k ? 0.55 : 0);
    for (let i = 0; i < S; i++) {const j = (i + 1) % S; k ? idx.push(n, k * S + j, k * S + i) : idx.push(n, i, j);}
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
};
// 管の一部だけを少し浮かせてなぞる面（しま模様・胸当て・肩ひも）。at が行 i・列 j の「輪の番号（小数）と角度」を返す
const patch = (rings: Ring[], rows: number, cols: number, off: number, at: (i: number, j: number) => [number, number]) => {
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) {
    const [n, t] = at(i / rows, j / cols), k = Math.min(rings.length - 2, Math.floor(n)), u = n - k, A = rings[k], B = rings[k + 1], e = 2 / (A.pow ?? 2);
    const c = A.c.clone().lerp(B.c, u), a = A.a.clone().lerp(B.a, u), b = A.b.clone().lerp(B.b, u), x = Math.cos(t), y = Math.sin(t);
    c.addScaledVector(a, Math.sign(x) * Math.abs(x) ** e * (1 + off / a.length())).addScaledVector(b, Math.sign(y) * Math.abs(y) ** e * (1 + off / b.length()));
    pos.push(c.x, c.y, c.z);
    if (i && j) {const w = cols + 1, q = i * w + j; idx.push(q, q - 1, q - w - 1, q, q - w - 1, q - w);}
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
};
// 胴の輪の高さ（腰の中心から、TY を掛ける前）。模様の位置を高さで決めるために使う
const TEE_H = [0, 0.006, 0.05, 0.1, 0.18, 0.27, 0.33, 0.385, 0.425, 0.452, 0.465];
const teeAt = (h: number) => {let i = 1; while (i < TEE_H.length - 1 && TEE_H[i] < h) i++; return i - 1 + cl((h - TEE_H[i - 1]) / (TEE_H[i] - TEE_H[i - 1]));};
// 3点（付け根・関節・先）を通る手足。関節は丸く曲げる
const limb = (p: [THREE.Vector3, THREE.Vector3, THREE.Vector3], side: THREE.Vector3, rad: (u: number) => [number, number], o: {from?: number; to?: number; bend?: number; n?: number; dome?: [boolean, boolean]} = {}) => {
  const [a, k, b] = p, r = o.bend ?? 0.085, d1 = k.clone().sub(a), d2 = b.clone().sub(k), l1 = d1.length(), l2 = d2.length();
  const k1 = k.clone().addScaledVector(d1, -r / l1), k2 = k.clone().addScaledVector(d2, r / l2);
  const at = (s: number) => {
    if (s < l1 - r) return a.clone().addScaledVector(d1, s / l1);
    if (s > l1 + r) return k.clone().addScaledVector(d2, (s - l1) / l2);
    const u = (s - l1 + r) / (2 * r);
    return k1.clone().multiplyScalar((1 - u) ** 2).addScaledVector(k, 2 * u * (1 - u)).addScaledVector(k2, u * u);
  };
  const n = Math.max(5, Math.round((o.n ?? 30) * FINE)), f = (o.from ?? 0) * (l1 + l2), t = (o.to ?? 1) * (l1 + l2);
  const ring = (s: number, k = 1, off = 0): Ring => {
    const c = at(s), tan = at(s + 0.004).sub(at(s - 0.004)).normalize();
    const sd = side.clone().addScaledVector(tan, -side.dot(tan)).normalize(), fr = sd.clone().cross(tan).normalize();
    const [rx, rz] = rad(s / (l1 + l2));
    return {c: c.addScaledVector(tan, off * rx), a: sd.multiplyScalar(rx * k), b: fr.multiplyScalar(rz * k)};
  };
  const rings = Array.from({length: n + 1}, (_, i) => ring(f + ((t - f) * i) / n));
  // 端を丸く閉じる（肩・股・手首）
  const round = (s: number, d: number) => (FINE < 1 ? [0.9, 0.5] : [0.98, 0.9, 0.75, 0.55, 0.3]).map((e) => ring(s, Math.sqrt(1 - e * e), d * e));
  if (o.dome?.[0]) rings.unshift(...round(f, -1));
  if (o.dome?.[1]) rings.push(...round(t, 1).reverse());
  return tube(rings);
};

// ---- 靴：拇指球を原点に、つま先側だけ別に曲がる ----
const shoeRings = (pitch: number, toe: number, f: number, lo: (u: number) => number, hi: (u: number) => number, w: (u: number) => number) => {
  const B = BODY_A, N = FINE < 1 ? 12 : 26;
  return tube(Array.from({length: N + 1}, (_, i) => {
    const u = i / N, e = 0.5 - 0.5 * Math.cos(Math.PI * u), z = -B.heel + (B.heel + B.toe) * e; // 端を細かく
    const end = Math.sqrt(Math.max(0.0004, 1 - Math.abs(2 * e - 1) ** 7));
    const y0 = lo(e), y1 = y0 + (hi(e) - y0) * (0.35 + 0.65 * end), h = (y1 - y0) / 2;
    const k = sm((z + 0.025) / 0.05), a = pitch + (toe - pitch) * k;
    const rot = (y: number, zz: number) => V(0, y * Math.cos(a) - zz * Math.sin(a), y * Math.sin(a) + zz * Math.cos(a));
    return {c: rot((y0 + y1) / 2, z).add(V(f * 0.008 * Math.sin(Math.PI * e), 0, 0)), a: V(w(e) * end, 0, 0), b: rot(h, 0), pow: 2.7};
  }));
};
const W = (e: number) => ramp(e, [[0, 0.05], [0.25, 0.053], [0.65, 0.064], [1, 0.05]]);
const TOP = (e: number) => ramp(e, [[0, 0.088], [0.36, 0.098], [0.72, 0.08], [1, 0.058]]);

const Mesh: React.FC<{g: THREE.BufferGeometry; m: THREE.Material; n?: string}> = ({g, m, n}) => <mesh userData={{part: n}} geometry={g} material={m} castShadow receiveShadow />;

const OUT = 0.13; // つま先の開き。支点（拇指球）を軸に回すので、接地はずれない
const ankle = (f: Pose['feet'][0], s: number): Vec => {
  const x = f.ankle[0] - f.ball[0], z = f.ankle[2] - f.ball[2], a = s * OUT;
  return [f.ball[0] + x * Math.cos(a) + z * Math.sin(a), f.ankle[1], f.ball[2] - x * Math.sin(a) + z * Math.cos(a)];
};

export type HumanProps = {
  pose: Pose; t: number; look?: Partial<Look>; lite?: boolean; seed?: number;
  // 姿勢。k（0→1）で from（なければ歩き・立ちの腕）から移る
  act?: ActName | Act; actFrom?: ActName | Act; k?: number;
  face?: FaceName; faceFrom?: FaceName; faceK?: number;
  eyes?: [number, number]; // 目線（左右・上下、-1〜1）
  turn?: number; // 顔だけ左右へ向ける（+ が本人の左）
  cloth?: Cloth; // 仕事着（wear.ts）。書かなければ今までどおり
  gear?: (r: Rig) => React.ReactNode; // 手に持つ道具・背負う物。毎コマ、手や胸の場所を受け取って描く（gear.tsx）
  onHead?: React.ReactNode; // 頭に付ける物（頭の中心が原点、半径 HEAD_R）
};
export type Spot = {p: THREE.Vector3; q: THREE.Quaternion};
export type Rig = {hand: [Spot, Spot]; chest: Spot; head: Spot; floor: number; t: number}; // hand は [左手, 右手] の手首
const actOf = (a?: ActName | Act) => (typeof a === 'string' ? ACTS[a] : a);
type Arm = {q1: THREE.Quaternion; q2: THREE.Quaternion; qW: THREE.Quaternion};
const DOWN = V(0, -1, 0), UP = 0.205, LO = 0.185; // 上腕・前腕

export const HumanA: React.FC<HumanProps> = ({pose, t, look: lk, lite = false, seed = 0, act, actFrom, k: ak = 1, face, faceFrom, faceK, eyes, turn = 0, cloth, gear, onHead}) => {
  const L = {...LOOK_A, ...lk}, B = BODY_A, {feet, hip, go, slope} = pose;
  const MT = {skin: matOf(L.skin, 0.7), hand: cloth?.gloves ? matOf(cloth.gloves, 0.8) : matOf(L.skin, 0.7), tee: matOf(L.top, 0.9), jean: matOf(L.bottom, 0.95), sock: matOf(L.socks, 0.95), stripe: matOf(L.stripe ?? L.top, 0.9), over: matOf(L.overalls ?? L.bottom, 0.95), shoe: matOf(L.shoe, 0.6), sole: matOf('#e9dfcd', 0.8)};
  const parts = React.useMemo(() => {
    SEG = lite ? 12 : 28; FINE = lite ? 0.35 : 1;
    const A1 = actOf(act), A0 = actOf(actFrom), k1 = sm(ak), wT = (q: 'trunk' | 'head' | 'bounce' | 'roll') => (A0?.[q] ?? 0) * (1 - k1) + (A1?.[q] ?? 0) * k1;
    const W1 = (L.teen ? 0.92 : 1) * (L.build ?? 1); // 高校生は肩と胴を少し細く、頭を少し大きく
    const breathe = Math.sin(t * 1.9) * 0.002;
    // 動きは腰から始まり、胸・腕・頭の順に少し遅れて伝わる
    const sig = (dt: number) => {const p = pose.past(dt), a = p.swing[0] * p.go, b = p.swing[1] * p.go; return {d: cl((a - b) / 0.7, -1, 1), a, b, load: cl(p.hip[0] / 0.03, -1, 1) * p.go, vy: ((p.hip[1] - pose.past(dt + 0.04).hip[1]) / 0.04) * p.go};};
    const s0 = sig(0), s1 = sig(0.06), s2 = sig(0.1), s3 = sig(0.15);
    const up = Math.max(0, slope), dn = Math.max(0, -slope);
    // 骨盤は前の足の側が前へ出て、浮いた足の側が少し下がる。胸は遅れて逆へねじれ、乗った足の側へ傾く
    const qP = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.04 * go + 0.07 * up + 0.5 * (pose.trunk ?? 0), -0.17 * s0.d, -0.06 * s0.load, 'YXZ'));
    const qC = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.05 * go + 0.15 * up + 0.03 * dn + 0.1 * s1.vy * (up + dn) - 0.025 * up + (pose.trunk ?? 0) + wT('trunk'), 0.17 * s1.d, 0.045 * s1.load + wT('roll'), 'YXZ'));
    const pel = v(hip).add(V(0, -0.028 * wT('bounce') * (0.5 + 0.5 * Math.cos(t * 9)), 0)), qM = qP.clone().slerp(qC, 0.5);
    const waist = pel.clone().add(V(0, 0.1 * TY, 0).applyQuaternion(qP)), chest = waist.clone().add(V(0, 0.17 * TY, 0).applyQuaternion(qM)), neck = chest.clone().add(V(0, 0.2 * TY, 0.0).applyQuaternion(qC));
    const ring = (c: THREE.Vector3, q: THREE.Quaternion, y: number, rx: number, rz: number, z = 0, pow = 2.3): Ring => ({c: c.clone().add(V(0, y * TY, z).applyQuaternion(q)), a: V(rx * W1, 0, 0).applyQuaternion(q), b: V(0, 0, rz * (0.5 + 0.5 * W1)).applyQuaternion(q), pow});
    const teeR = [
      ring(pel, qP, 0.0, 0.186, 0.146), ring(pel, qP, 0.006, 0.192, 0.152), ring(pel, qP, 0.05, 0.191, 0.152), ring(waist, qP.clone().slerp(qC, 0.25), 0, 0.186, 0.148), ring(waist, qM, 0.08, 0.183, 0.144, 0.002),
      ring(chest, qC, 0, 0.182, 0.14 + breathe, 0.003), ring(chest, qC, 0.06, 0.179, 0.134 + breathe, 0.003), ring(chest, qC, 0.115, 0.168, 0.122, -0.002), ring(chest, qC, 0.155, 0.14, 0.102, -0.004), ring(chest, qC, 0.182, 0.1, 0.082, -0.005), ring(chest, qC, 0.195, 0.072, 0.066, -0.005), ring(chest, qC, 0.19, 0.058, 0.054, -0.005),
    ], tee = tube(teeR);
    const TAU = Math.PI * 2, stripes = L.stripe ? [0.035, 0.115, 0.195, 0.275, 0.355].map((h) => patch(teeR, 3, SEG * 2, 0.0025, (i, j) => [teeAt(h + 0.038 * i), j * TAU])) : [];
    const overs: THREE.BufferGeometry[] = [], buttons: THREE.Vector3[] = [];
    if (L.overalls) {
      const M = Math.PI / 2, bib = (dir: number, top: number, half: number) => patch(teeR, 14, 14, 0.009, (i, j) => [teeAt(0.05 + (top - 0.05) * i), dir * M + (j - 0.5) * 2 * half]);
      overs.push(patch(teeR, 4, SEG * 2, 0.009, (i, j) => [teeAt(0.075 * i), j * TAU]), bib(1, 0.3, 0.62), bib(-1, 0.21, 0.5));
      // 肩ひも：左右の位置を変えずに、胸から肩を越えて背中へ
      const wide = (n: number) => {const k = Math.min(9, Math.floor(n)); return teeR[k].a.length() + (teeR[k + 1].a.length() - teeR[k].a.length()) * (n - k);};
      [1, -1].forEach((s) => overs.push(patch(teeR, 28, 3, 0.012, (i, j) => {
        const x = (0.062 + 0.034 * j) * W1; let hi = teeAt(0.385); while (hi < 9.6 && wide(hi) > x) hi += 0.02;
        const f = i < 0.5, u = f ? i * 2 : 2 - i * 2, lo = teeAt(f ? 0.265 : 0.19), n = lo + (hi - lo) * u, a = Math.acos(cl((x / wide(n)) ** 1.15));
        return [n, s > 0 ? (f ? a : -a) : Math.PI - (f ? a : -a)];
      })));
      [1, -1].forEach((s) => {const q = patch(teeR, 1, 1, 0.016, () => [teeAt(0.28), M - s * 0.45]).attributes.position; buttons.push(V(q.getX(0), q.getY(0), q.getZ(0)));});
    }
    const pants = tube([ring(pel, qP, -0.1, 0.06, 0.05, -0.004), ring(pel, qP, -0.085, 0.125, 0.1, -0.004), ring(pel, qP, -0.05, 0.166, 0.134, -0.003), ring(pel, qP, 0, 0.18, 0.142), ring(pel, qP, 0.05, 0.178, 0.138)]);
    // 顔は進む先の足元へ。体のねじれは打ち消す
    const look = 0.06 + 0.02 * go + 0.1 * up + 0.28 * dn - 0.07 * s2.vy * (up + dn) + wT('head'), qH = new THREE.Quaternion().setFromEuler(new THREE.Euler(look, turn + 0.05 * s3.d + 0.03 * Math.sin(t * 0.9) * go, 0.03 * s2.load + 0.6 * wT('roll'), 'YXZ'));
    const head = neck.clone().add(V(0, 0.012, 0.004)).add(V(0, HEAD_R * 0.93, 0.012).applyQuaternion(qH));
    const nk = tube([ring(chest, qC, 0.13, 0.062, 0.06, -0.005), ring(neck, qC, 0, 0.06, 0.058, -0.003), {c: head.clone().add(V(0, -HEAD_R * 0.8, -0.012).applyQuaternion(qH)), a: V(0.06, 0, 0), b: V(0, 0, 0.058).applyQuaternion(qH)}]);
    const skirt = L.wear === 'skirt', bare = L.wear !== 'pants', bones: Leg[] = [];
    const legs = feet.map((f, i) => {
      const s = i ? -1 : 1, ank = ankle(f, s), h = pel.clone().add(V(s * B.hipSide, -B.hipDrop, 0).applyQuaternion(qP)), a = v(ank);
      const k = v(knee([h.x, h.y, h.z], ank, B.thigh, B.shin, s * 0.14, pose.kneeUp ?? 0));
      const plane = k.clone().sub(h).cross(a.clone().sub(k)), side = plane.lengthSq() > 1e-6 ? plane.normalize() : X.clone();
      if (side.x < 0) side.negate();
      bones.push([h, k, a]);
      if (bare) return limb([h, k, a], side, (u) => [bareLeg(u), bareLeg(u) * 1.03], {to: 1.035, n: 40, dome: [true, false]});
      return limb([h, k, a], side, (u) => [ramp(u, [[0, 0.088], [0.25, 0.086], [0.55, 0.074], [1, 0.07]]), ramp(u, [[0, 0.1], [0.25, 0.096], [0.55, 0.078], [1, 0.074]])], {to: 1.035, n: 40, dome: [true, false]});
    });
    const socks = bare ? bones.map(([h, k, a]) => limb([h, k, a], X, (u) => {const r = bareLeg(u) + 0.005 + 0.004 * sm(1 - Math.abs(u - 0.745) / 0.02); return [r, r * 1.03];}, {from: 0.725, to: 1.035, n: 22})) : [];
    // 中は同じ色の短いズボン。低い角度から見ても素足のつけ根は見えない
    const shorts = skirt ? bones.map(([h, k, a]) => limb([h, k, a], X, (u) => [bareLeg(u) + 0.004, bareLeg(u) * 1.03 + 0.004], {to: 0.3, n: 14, dome: [true, false]}))
      : bare ? bones.map(([h, k, a]) => limb([h, k, a], X, (u) => [ramp(u, [[0, 0.09], [0.42, 0.094]]), ramp(u, [[0, 0.1], [0.42, 0.1]])], {to: 0.42, n: 18, dome: [true, false]})) : [];
    const skirtG = skirt ? skirtGeo({pel, legs: bones, rad: bareLeg, sway: [-0.02 * s2.load, -0.03 * s2.d * Math.sin(pose.phase * Math.PI) + 0.012 * go * Math.sin(t * 5.6)], seat: SEAT_A, lite}) : null;
    const arms = [0, 1].map((i) => {
      const s = i ? -1 : 1, sh = chest.clone().add(V(s * 0.186 * W1, 0.112 * TY, -0.004).applyQuaternion(qC));
      // 反対の足と一緒に前へ。肩→ひじ→手首の順に遅れ、手首は力を抜いて残る
      const amp = 1 + 0.12 * Math.sin(t * 2.3 + i * 2), f = (i ? s2.a - s2.b : s2.b - s2.a) * 0.46 * amp, g = (i ? s3.a - s3.b : s3.b - s3.a) * 0.46 * amp;
      const a1 = cl(f, -0.5, 0.5) + 0.02 - 0.05 * up, el = 0.22 + 0.1 * go + 0.55 * cl(g + 0.08, 0, 0.5) + 0.12 * dn, wr = cl((f - g) * 1.6, -0.35, 0.35) + 0.12;
      const fq1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(-a1, 0, s * (0.13 + 0.05 * dn), 'ZXY')), fq2 = fq1.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-el, 0, -s * 0.1)));
      const walk: Arm = {q1: fq1, q2: fq2, qW: fq2.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(wr, 0, s * 0.06)))};
      // 決まった姿勢：手首の場所を胸の座標で決め、ひじは逆算する
      const target = (A?: Act): Arm => {
        const h = A?.arms[i]; if (!h) return walk;
        const m = ([x, y, z]: Vec) => V(x * s, y, z), mv = A!.move ? A!.move(t, i) : [0, 0, 0] as Vec;
        const inv = qC.clone().invert(), o = sh.clone().sub(chest).applyQuaternion(inv), p = m([h.p[0] * W1 + mv[0], h.p[1] + mv[1], h.p[2] + mv[2]]), d = p.clone().sub(o), len = d.length(), max = (UP + LO) * 0.985;
        if (len > max) p.copy(o).addScaledVector(d, max / len);
        const pole = m(h.pole), e = v(knee([o.x, o.y, o.z], [p.x, p.y, p.z], UP, LO, pole.x, pole.y, pole.z));
        const aim = (dir: THREE.Vector3, ref: THREE.Vector3) => {const y = dir.clone().normalize().negate(), x = ref.clone().addScaledVector(y, -ref.dot(y)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)));};
        const bendAxis = e.clone().sub(o).cross(p.clone().sub(e)); if (bendAxis.lengthSq() < 1e-8) bendAxis.set(-1, 0, 0);
        bendAxis.normalize().negate();
        const y = m(h.f).normalize().negate(), th = m(h.th), z = th.addScaledVector(y, -th.dot(y)).normalize();
        const qh = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z));
        return {q1: qC.clone().multiply(aim(e.clone().sub(o), bendAxis)), q2: qC.clone().multiply(aim(p.clone().sub(e), bendAxis)), qW: qC.clone().multiply(qh)};
      };
      const from = target(A0), to = target(A1), q1 = from.q1.clone().slerp(to.q1, k1), q2 = from.q2.clone().slerp(to.q2, k1), qW = from.qW.clone().slerp(to.qW, k1);
      const e = sh.clone().addScaledVector(DOWN.clone().applyQuaternion(q1), UP), w = e.clone().addScaledVector(DOWN.clone().applyQuaternion(q2), LO), side = X.clone().applyQuaternion(q1);
      return {
        skin: limb([sh, e, w], side, (u) => [ramp(u, [[0, 0.05], [0.5, 0.047], [1, 0.036]]), ramp(u, [[0, 0.052], [0.5, 0.049], [1, 0.04]])], {from: 0.24, bend: 0.055, dome: [false, true]}),
        slv: L.sleeve === 'long'
          ? limb([sh, e, w], side, (u) => [ramp(u, [[0, 0.06], [0.2, 0.062], [0.55, 0.057], [0.9, 0.052], [0.97, 0.045]]), ramp(u, [[0, 0.066], [0.2, 0.065], [0.55, 0.059], [0.9, 0.054], [0.97, 0.047]])], {to: 0.97, bend: 0.06, n: 32, dome: [true, false]})
          : limb([sh, e, w], side, (u) => [ramp(u, [[0, 0.06], [0.2, 0.064], [0.4, 0.067]]), ramp(u, [[0, 0.067], [0.4, 0.068]])], {to: 0.4, bend: 0.055, n: 14, dome: [true, false]}),
        w, q: qW, s, j: [sh, e, w] as [THREE.Vector3, THREE.Vector3, THREE.Vector3], side,
      };
    });
    const wears = cloth ? dress({surf: (h, a, off) => {const n = teeAt(h), k = Math.min(teeR.length - 2, Math.floor(n)), u = n - k, A = teeR[k], b = teeR[k + 1], e = 2 / (A.pow ?? 2), x = Math.cos(a), y = Math.sin(a), ra = A.a.clone().lerp(b.a, u), rb = A.b.clone().lerp(b.b, u); return A.c.clone().lerp(b.c, u).addScaledVector(ra, Math.sign(x) * Math.abs(x) ** e * (1 + off / ra.length())).addScaledVector(rb, Math.sign(y) * Math.abs(y) ** e * (1 + off / rb.length()));},
      pel, legs: bones, sway: [-0.02 * s2.load, -0.03 * s2.d * Math.sin(pose.phase * Math.PI) + 0.012 * go * Math.sin(t * 5.6)], seat: SEAT_A, lite, limb, arms, longSleeve: L.sleeve === 'long'}, cloth) : [];
    const shoes = feet.map((f, i) => {
      const s = i ? -1 : 1, x = {p: f.ball};
      return {...x, up: shoeRings(f.pitch, f.toePitch, s, () => 0.014, TOP, W), so: shoeRings(f.pitch, f.toePitch, s, () => 0, () => 0.024, (e) => W(e) + 0.0035)};
    });
    const hood = L.hood ? tube([ring(chest, qC, 0.135, 0.14, 0.115, -0.02), ring(chest, qC, 0.165, 0.15, 0.13, -0.03), ring(chest, qC, 0.2, 0.135, 0.125, -0.03), ring(chest, qC, 0.215, 0.105, 0.1, -0.02), ring(chest, qC, 0.19, 0.075, 0.07, -0.01)], [false, false]) : null;
    const book = new THREE.Vector3().addVectors(arms[0].w, arms[1].w).multiplyScalar(0.5).add(V(0, 0.035, 0.085).applyQuaternion(qC));
    return {wears, chest, tee, stripes, overs, buttons, pants, nk, legs, socks, shorts, skirtG, arms, shoes, head, qH, qC, hood, book, sway: cl(s3.d * 0.5 + s3.load * 0.3, -1, 1), floor: Math.min(...feet.map((f) => f.ball[1]))};
  }, [pose, t, act, actFrom, ak, turn, lite, JSON.stringify(L), JSON.stringify(cloth)]); // eslint-disable-line
  React.useEffect(() => () => {[...parts.wears.map((w) => w.g), parts.tee, parts.pants, parts.nk, ...parts.stripes, ...parts.overs, ...parts.legs, ...parts.socks, ...parts.shorts, ...(parts.skirtG ? [parts.skirtG] : []), ...parts.arms.flatMap((a) => [a.skin, a.slv]), ...parts.shoes.flatMap((s) => [s.up, s.so]), ...(parts.hood ? [parts.hood] : [])].forEach((g) => g.dispose());}, [parts]);
  return (
    <group>
      <Mesh n="胴" g={parts.tee} m={MT.tee} />{parts.stripes.map((g, i) => <Mesh key={i} g={g} m={MT.stripe} />)}{parts.overs.map((g, i) => <Mesh key={i} g={g} m={MT.over} />)}
      {parts.buttons.map((p, i) => <mesh key={i} position={p} scale={0.012} material={matOf('#e8c15a', 0.5)} castShadow><sphereGeometry args={[1, 14, 10]} /></mesh>)}
      {parts.wears.map((w, i) => <Mesh key={'w' + i} n={w.n} g={w.g} m={matOf(w.c, w.r ?? 0.88)} />)}
      <Mesh n="腰" g={parts.pants} m={MT.jean} /><Mesh g={parts.nk} m={MT.skin} />{parts.hood && <Mesh g={parts.hood} m={MT.tee} />}
      {parts.legs.map((g, i) => <Mesh key={i} n={'足' + i} g={g} m={L.wear === 'pants' ? MT.jean : MT.skin} />)}
      {parts.socks.map((g, i) => <Mesh key={i} g={g} m={MT.sock} />)}{parts.shorts.map((g, i) => <Mesh key={i} g={g} m={MT.jean} />)}{parts.skirtG && <Mesh g={parts.skirtG} m={MT.jean} />}
      {parts.arms.map((a, i) => (
        <group key={i}>
          <Mesh n={'腕' + i} g={a.skin} m={L.sleeve === 'long' ? MT.hand : MT.skin} /><Mesh n={'腕' + i} g={a.slv} m={MT.tee} />
          <group position={a.w} quaternion={a.q} userData={{hand: i + 1}}><group scale={1.12}><Hand s={a.s} skin={MT.hand} lite={lite} shape={ak > 0.5 ? actOf(act)?.arms[i]?.hand : undefined} /></group>{i === 1 && act === 'phone' && ak > 0.3 && <Phone />}</group>
        </group>
      ))}
      {parts.shoes.map((s, i) => <group key={i} position={s.p} rotation={[0, (i ? -1 : 1) * OUT, 0]} name={`shoe${i}`}><Mesh n={'くつ' + i} g={s.up} m={MT.shoe} /><Mesh g={s.so} m={MT.sole} /></group>)}
      <group position={parts.head} quaternion={parts.qH} ><Head look={L} face={face} faceFrom={faceFrom} faceK={faceK} t={t} seed={seed} lite={lite} sway={parts.sway} eyes={eyes} />{onHead}</group>
      {gear?.({hand: [{p: parts.arms[0].w, q: parts.arms[0].q}, {p: parts.arms[1].w, q: parts.arms[1].q}], chest: {p: parts.chest, q: parts.qC}, head: {p: parts.head, q: parts.qH}, floor: parts.floor, t})}
      {act === 'readBook' && ak > 0.3 && <group position={parts.book} quaternion={parts.qC}><group rotation={[0.5, 0, 0]}><Book /></group></group>}
      {act === 'cane' && ak > 0.3 && (() => {const g = parts.arms[1].w.clone().add(V(0, -0.02, 0.07).applyQuaternion(parts.qC)), h = g.y + 0.05 - parts.floor; return (
        <group>
          <mesh position={[g.x, parts.floor + h / 2, g.z]} material={matOf('#7a5236')} castShadow><cylinderGeometry args={[0.011, 0.009, h, 12]} /></mesh>
          <mesh position={[g.x, parts.floor + h, g.z]} rotation={[Math.PI / 2, 0, 0]} material={matOf('#7a5236')} castShadow><capsuleGeometry args={[0.014, 0.09, 6, 12]} /></mesh>
        </group>);})()}
    </group>
  );
};
