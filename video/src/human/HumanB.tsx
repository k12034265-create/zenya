// 階段テストB案：Blender で作ったリグ済みの大人（MPFB/MakeHuman, CC0）＋歩行アニメ（Quaternius UAL, CC0）。
// 骨盤の回転・胴・腕・頭は歩行アニメのまま、脚だけ footplan の接地点へ合わせる。
import React from 'react';
import * as THREE from 'three';
import {GLTF, GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {continueRender, delayRender, staticFile} from 'remotion';
import {Body, Pose, Vec, knee} from './footplan';
import dims from './b.json';

const J = dims.joints as Record<string, number[]>, S = dims.shoe;
const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// Blender は -Y が前、Z が上
export const BODY_B: Body = {
  heel: S.heel - J.ball_l[1], toe: J.ball_l[1] - S.toe, ankleBack: J.foot_l[1] - J.ball_l[1], ankleH: J.foot_l[2] - S.bottom, side: 0.095,
  hipSide: J.thigh_l[0], hipDrop: J.pelvis[2] - J.thigh_l[2], thigh: dist(J.thigh_l, J.calf_l), shin: dist(J.calf_l, J.foot_l),
};
// 足は「つま先の関節」で曲がる。関節は靴底より少し上にあるので、その分も入れて足首の位置を出す
const JB = {y: J.ball_l[2] - S.bottom, dy: J.foot_l[2] - J.ball_l[2], dz: J.ball_l[1] - J.foot_l[1]};
const ankleOf = (f: Pose['feet'][0]): Vec => {
  const b = f.toePitch, p = f.pitch;
  return [f.ball[0], f.ball[1] + JB.y * Math.cos(b) + JB.dy * Math.cos(p) - JB.dz * Math.sin(p), f.ball[2] + JB.y * Math.sin(b) + JB.dy * Math.sin(p) + JB.dz * Math.cos(p)];
};
const V = (a: Vec) => new THREE.Vector3(...a);
const X = new THREE.Vector3(1, 0, 0);
const basis = (dir: THREE.Vector3, side: THREE.Vector3) => {
  const d = dir.clone().normalize(), s = side.clone().addScaledVector(d, -side.dot(d)).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(s, d, s.clone().cross(d)));
};

export type Rig = {root: THREE.Object3D; b: Record<string, THREE.Object3D>; rest: Record<string, {q: THREE.Quaternion; p: THREE.Vector3}>; mix: THREE.AnimationMixer; walk: THREE.AnimationAction; idle: THREE.AnimationAction};
export const setup = (g: GLTF): Rig => {
  const root = g.scene, b: Rig['b'] = {}, rest: Rig['rest'] = {};
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if ((o as THREE.Bone).isBone) {b[o.name] = o; rest[o.name] = {q: o.getWorldQuaternion(new THREE.Quaternion()), p: o.getWorldPosition(new THREE.Vector3())};}
    const m = o as THREE.SkinnedMesh;
    if (m.isMesh) {
      m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true;
      const mt = m.material as THREE.MeshStandardMaterial;
      mt.metalness = 0; mt.roughness = Math.max(mt.roughness ?? 0.8, 0.75);
      if (/short|eyebrow/.test(m.name)) {mt.transparent = false; mt.alphaTest = 0.35; mt.side = THREE.DoubleSide;} else {mt.transparent = false;}
      mt.depthWrite = true; // 透過ありで書き出された材質は奥行きを書かず、裏の面が透けて見える
      if (/shoe/.test(m.name)) m.name = 'shoeB';
    }
  });
  const mix = new THREE.AnimationMixer(root), act = (n: string) => mix.clipAction(g.animations.find((a) => a.name === n)!);
  const walk = act('Walk'), idle = act('Idle');
  walk.play(); idle.play();
  return {root, b, rest, mix, walk, idle};
};

const setWorldQ = (o: THREE.Object3D, q: THREE.Quaternion) => {
  o.quaternion.copy(o.parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q));
  o.updateMatrixWorld(true);
};
const turnX = (o: THREE.Object3D, a: number) => setWorldQ(o, new THREE.Quaternion().setFromAxisAngle(X, a).multiply(o.getWorldQuaternion(new THREE.Quaternion())));

export const apply = (r: Rig, pose: Pose, t: number) => {
  // 親（向きの回転など）の影響を受けないよう、いったん外して人の座標で組む
  const par = r.root.parent; if (par) par.remove(r.root);
  const go = Math.min(1, Math.max(0, pose.go)), wd = r.walk.getClip().duration, id = r.idle.getClip().duration;
  const ph = pose.phase + dims.Walk.frontL;
  r.walk.time = (ph - Math.floor(ph)) * wd; r.idle.time = t % id;
  r.walk.setEffectiveWeight(go); r.idle.setEffectiveWeight(1 - go);
  r.mix.update(0);
  r.root.updateMatrixWorld(true);
  const {b, rest} = r, up = Math.max(0, pose.slope), dn = Math.max(0, -pose.slope);
  b.pelvis.position.copy(b.pelvis.parent!.worldToLocal(V(pose.hip)));
  b.pelvis.updateMatrixWorld(true);
  // 階段では少し前へ傾け、下りは足元を見る
  // 借りた動きは前かがみ気味なので、背中と首を少し起こす
  turnX(b.spine_01, -0.12 + 0.1 * up + 0.02 * dn); turnX(b.spine_03, -0.05 + 0.04 * up); turnX(b.neck_01, -0.08 + 0.08 * dn); turnX(b.head, 0.06 + 0.12 * dn);
  pose.feet.forEach((f, i) => {
    const s = i ? 'r' : 'l', sg = i ? -1 : 1, th = b[`thigh_${s}`], ca = b[`calf_${s}`], fo = b[`foot_${s}`], ba = b[`ball_${s}`];
    const R = (n: string) => rest[`${n}_${s}`];
    const h = th.getWorldPosition(new THREE.Vector3()), an = ankleOf(f), a = V(an), k = V(knee([h.x, h.y, h.z], an, BODY_B.thigh, BODY_B.shin, sg * 0.12));
    let side = k.clone().sub(h).cross(a.clone().sub(k)); if (side.lengthSq() < 1e-8) side = X.clone(); if (side.x < 0) side.negate(); side.normalize();
    const go2 = (o: THREE.Object3D, n: string, m: string, d: THREE.Vector3) => setWorldQ(o, basis(d, side).multiply(basis(R(m).p.clone().sub(R(n).p), X).invert()).multiply(R(n).q));
    go2(th, 'thigh', 'calf', k.clone().sub(h)); go2(ca, 'calf', 'foot', a.clone().sub(k));
    const pitch = (n: number, q: THREE.Quaternion) => new THREE.Quaternion().setFromAxisAngle(X, n).multiply(q);
    setWorldQ(fo, pitch(f.pitch, R('foot').q)); setWorldQ(ba, pitch(f.toePitch, R('ball').q));
  });
  if (par) par.add(r.root);
};

let cache: Promise<GLTF> | null = null;
export const HumanB: React.FC<{pose: Pose; t: number; onReady?: () => void}> = ({pose, t, onReady}) => {
  const [rig, set] = React.useState<Rig | null>(null);
  const [wait] = React.useState(() => delayRender('human b.glb'));
  React.useEffect(() => {
    cache = cache ?? new GLTFLoader().loadAsync(staticFile('human/b.glb'));
    cache.then((g) => set(setup(g)));
  }, []);
  React.useEffect(() => {if (rig) {onReady?.(); continueRender(wait);}}, [rig, wait]);
  if (rig) apply(rig, pose, t);
  return rig ? <primitive object={rig.root} /> : null;
};
