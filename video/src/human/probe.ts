// 出来上がった靴の頂点そのものを測る：段へのめり込みと、乗っている足の支点のずれ。1コマ1行を console に出す。
import * as THREE from 'three';
import {BODY_A} from './HumanA';
import {BODY_B} from './HumanB';
import {ST as BASE, planOf, stOf, type P} from './StairTest';

const world = (o: THREE.Object3D) => {
  const out: THREE.Vector3[] = [];
  o.traverse((c) => {
    const m = c as THREE.SkinnedMesh;
    if (!m.isMesh) return;
    const n = m.geometry.attributes.position.count;
    for (let i = 0; i < n; i++) {const q = new THREE.Vector3(); m.getVertexPosition(i, q); out.push(q.applyMatrix4(m.matrixWorld));}
  });
  return out;
};
let ST: typeof BASE; // 段の寸法。probe のたびに入れる
const top = (x: number) => (x < 0 ? 0 : Math.min(ST.n, Math.floor(x / ST.run + 1e-6) + 1) * ST.rise);

export const probe = (scene: THREE.Scene, p: P, f: number) => {
  if (!scene.getObjectByName(p.who === 'A' ? 'shoe0' : 'shoeB')) return; // モデルの読み込み待ち
  ST = stOf(p);
  scene.updateMatrixWorld(true);
  const pose = planOf(p).at(f / 30), sides: THREE.Vector3[][] = [[], []];
  if (p.who === 'A') [0, 1].forEach((i) => {sides[i] = world(scene.getObjectByName(`shoe${i}`)!);});
  else {
    const all = world(scene.getObjectByName('shoeB')!), n = all.length;
    // 休みの姿勢の左右で分ける
    const m = scene.getObjectByName('shoeB') as THREE.SkinnedMesh, r = m.geometry.attributes.position;
    for (let i = 0; i < n; i++) sides[r.getX(i) > 0 ? 0 : 1].push(all[i]);
  }
  const rows = sides.map((vs, i) => {
    let pen = 0, low = 1e9;
    vs.forEach((q) => {pen = Math.max(pen, Math.min(top(q.x) - q.y, top(q.x) - q.y > 0.03 ? Math.abs(q.x - Math.round(q.x / ST.run) * ST.run) : 1)); low = Math.min(low, q.y - top(q.x));});
    // 接地している部分の靴底：毎コマ同じ頂点の平均の位置を見る
    const ft = pose.feet[i], idx = patch(p, i, ft.pivot, vs, f);
    const c = idx.reduce((s, k) => s.add(vs[k]), new THREE.Vector3()).multiplyScalar(1 / Math.max(1, idx.length));
    return [ft.planted ? 1 : 0, ft.id, ft.pivot, +(pen * 1000).toFixed(2), +(low * 1000).toFixed(2), +(c.x * 1000).toFixed(2), +(c.y * 1000).toFixed(2), +(c.z * 1000).toFixed(2), idx.length];
  });
  console.log('PROBE ' + JSON.stringify([p.who, p.dir, f, rows]));
};

// 測る頂点は、両足が平らに乗っている0コマ目に決め、以後ずっと同じものを使う。
// ball＝拇指球からつま先（かかとが上がっても床に残る所）、heel＝かかとの端
const picks = new Map<string, number[]>();
const patch = (p: P, i: number, pivot: string, vs: THREE.Vector3[], f: number) => {
  const key = (v: string) => p.who + p.dir + i + v;
  if (f === 0) {
    const lo = Math.min(...vs.map((q) => q.y)), dir = p.dir === 'up' ? 1 : -1, z = vs.map((q) => dir * q.x), a = Math.min(...z), b = Math.max(...z), B = p.who === 'A' ? BODY_A : BODY_B;
    const pick = (from: number, to: number) => vs.map((_, n) => n).filter((n) => vs[n].y < lo + 0.006 && z[n] >= from && z[n] <= to);
    picks.set(key('ball'), pick(b - B.toe + 0.008, b - 0.012)); picks.set(key('heel'), pick(a, a + 0.02));
  }
  return picks.get(key(pivot)) ?? [];
};
