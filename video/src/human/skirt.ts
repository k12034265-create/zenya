// HumanA のスカート。腰のまわりを縦の筋に分け、筋ごとに、腰から「足と裾広がりの形」の上へ布をぴんと張って、決まった長さで切る。
// 足を先に決めてから布をかけるので、歩いても段を上っても座っても、足が布を突き抜けない。
import * as THREE from 'three';
import {cl, sm} from './looks';

export type Leg = [THREE.Vector3, THREE.Vector3, THREE.Vector3]; // 付け根・ひざ・足首
export type SkirtIn = {
  pel: THREE.Vector3; legs: Leg[];
  rad: (u: number) => number; // 脚の太さ（0＝付け根、1＝足首）
  sway: [number, number]; // 裾の遅れ（左右・前後、m）
  seat: number; // 座る時、腰の中心から座面まで
  len?: number; lite?: boolean;
  hem?: [number, number]; pleat?: number; // すその広がり（横・前後の半径）と、ひだの深さ。上着やエプロンに使う時に変える
};
const TOP = 0.045, GAP = 0.012; // 腰の中心より上の重なり、足と布のすき間
const D = 0.012; // 裾の厚み

type P2 = [number, number]; // 筋の中の座標：外への距離・高さ
export const skirtRings = ({pel, legs, rad, sway, seat, len = 0.3, lite, hem: wide = [0.266, 0.232], pleat = 0.014}: SkirtIn) => {
  const N = lite ? 7 : 20, S = lite ? 28 : 84, M = lite ? 7 : 14;
  // 両ひざとも上がっている割合（座る・ずり落ちる）
  const up = Math.min(...legs.map(([h, k]) => Math.acos(cl((h.y - k.y) / h.distanceTo(k), -1, 1)))), flat = sm((up / (Math.PI / 2) - 0.45) / 0.4);
  // 布を支える玉：両足のももとひざ、その間（足の間に布が落ちこまないように）
  const balls: [number, number, number, number][] = [];
  for (let i = 0; i <= M; i++) {
    const u = i / M, [p, q] = legs.map(([h, k]) => h.clone().lerp(k, u).sub(pel)), r = rad(u / 2) + GAP * sm(u / 0.3);
    for (let j = 0; j <= 4; j++) {const m = p.clone().lerp(q, j / 4); balls.push([m.x, m.y, m.z, r]);}
  }
  const cols = Array.from({length: S}, (_, i) => {
    const t = (i / S) * Math.PI * 2, x = Math.cos(t), z = Math.sin(t), oval = (rx: number, rz: number) => 1 / Math.hypot(x / rx, z / rz);
    const start: P2 = [oval(0.176, 0.14), TOP], hem: P2 = [oval(wide[0] - 0.02 * flat, wide[1] - 0.03 * flat) + sway[0] * x + sway[1] * z * (1 - flat), TOP - len];
    const pts: P2[] = [[start[0] + (hem[0] - start[0]) * 0.55, TOP - len * 0.5], hem];
    balls.forEach(([bx, by, bz, r]) => {
      const out = bx * x + bz * z, off = Math.abs(bz * x - bx * z);
      if (out < 0.02) return;
      if (off >= r) {pts.push([out - (off - r), by - 2 * (off - r)]); return;} // 足のわきへは、なだらかに落とす
      const c = Math.sqrt(r * r - off * off);
      for (let a = -1; a <= 8; a++) {const e = (a * Math.PI) / 14; pts.push([out + c * Math.cos(e), by + c * Math.sin(e)]);}
    });
    // 外側をなぞる：今の点から見て、いちばん上に見える点へ順に進む
    const line: P2[] = [start];
    for (let c = start, g = 0; g < 60; g++) {
      let best: P2 | null = null, hi = -Math.PI / 2 + 1e-3;
      pts.forEach((p) => {const dx = p[0] - c[0], dy = p[1] - c[1]; if (dx < 1e-5) return; const e = Math.atan2(dy, dx); if (e > hi) {hi = e; best = p;}});
      if (!best) break;
      line.push(best); c = best;
    }
    line.push([line[line.length - 1][0], line[line.length - 1][1] - 1]); // その先はまっすぐ垂れる
    // 布の長さで切る。座る時は座面で止める
    const stop = -seat + 0.003 - (1 - flat) * 2, L: number[] = [0];
    for (let n = 1; n < line.length; n++) L.push(L[n - 1] + Math.hypot(line[n][0] - line[n - 1][0], line[n][1] - line[n - 1][1]));
    const at = (s: number): P2 => {let n = 1; while (n < L.length - 1 && L[n] < s) n++; const k = cl((s - L[n - 1]) / (L[n] - L[n - 1] || 1)); return [line[n - 1][0] + (line[n][0] - line[n - 1][0]) * k, line[n - 1][1] + (line[n][1] - line[n - 1][1]) * k];};
    let end = len * 1.04;
    if (at(end)[1] < stop) {let a = 0, b = end; for (let n = 0; n < 24; n++) {const m = (a + b) / 2; if (at(m)[1] < stop) b = m; else a = m;} end = a;}
    return Array.from({length: N + 1}, (_, n) => at((n / N) * end));
  });
  // となりの筋となじませてから、ひだを付ける（外へだけふくらむ）
  for (let g = 0; g < 2; g++) {
    const old = cols.map((c) => c.map((p) => [...p] as P2));
    cols.forEach((c, i) => c.forEach((p, n) => {if (n) [0, 1].forEach((k) => {p[k] = old[i][n][k] * 0.5 + (old[(i + 1) % S][n][k] + old[(i + S - 1) % S][n][k]) * 0.25;});}));
  }
  return Array.from({length: N + 1}, (_, n) => {
    const pts = cols.map((c, i) => {const t = (i / S) * Math.PI * 2, r = c[n][0] + pleat * (n / N) * (0.5 + 0.5 * Math.cos(t * 12)); return new THREE.Vector3(pel.x + Math.cos(t) * r, pel.y + c[n][1], pel.z + Math.sin(t) * r);});
    return {c: pts.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(S), dir: new THREE.Vector3(0, -1, 0), pts};
  });
};
export const skirtGeo = (o: SkirtIn) => {
  const R = skirtRings(o), S = R[0].pts.length, last = R[R.length - 1], pos: number[] = [], idx: number[] = [];
  // 裾は内へ折り返し、すぐ上でふたをする（どこから見ても中は見えない）
  const inner = (d: number, up: number) => last.pts.map((p) => {const m = last.c.clone().sub(p); return p.clone().addScaledVector(m, d / m.length()).addScaledVector(last.dir, -up);});
  const rows = [...R.map((r) => r.pts), inner(D * 0.5, -0.003), inner(D, 0), inner(D * 1.6, 0.035)];
  rows.forEach((row) => row.forEach((p) => pos.push(p.x, p.y, p.z)));
  for (let k = 0; k < rows.length - 1; k++) for (let i = 0; i < S; i++) {const j = (i + 1) % S, a = k * S + i, b = k * S + j; idx.push(a, b, a + S, b, b + S, a + S);}
  const m = rows[rows.length - 1].reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(S), n = pos.length / 3, k = (rows.length - 1) * S;
  pos.push(m.x, m.y, m.z);
  for (let i = 0; i < S; i++) idx.push(k + i, k + ((i + 1) % S), n);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
};
