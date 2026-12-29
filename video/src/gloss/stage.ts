// 影・艶パターン3を、Remotion を使わない three.js（1枚のcanvasに自分で描く作り方）で使う版。計算は core.ts と同じ物。
//   initGL(1920, 1080) → const S = stage(look, 物, 物…) → renderStage(S, {pos, at, fov}) → canvas3() を写す
// WebGLRenderer を回ごとに書かずに、これを使う。影・隅の陰・艶の許可は、renderStage が毎コマ必ずかける（外す引数は無い）。
import * as THREE from 'three';
import {GTAOPass} from 'three/examples/jsm/postprocessing/GTAOPass.js';
import {FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js';
import {FINAL, fixedNoise, makeEnv, police} from './core';
import type {Look, V3} from './core';
export * from './core';

// 1つの場面＝Scene＋Look。太陽（平行光）は1つを使い回す（影の地図が大きいため）
export type Stage = {s: THREE.Scene; look: Look; env: THREE.Texture | null; hemi: THREE.HemisphereLight; sunMul: number; fillMul: number; exposure?: number; ao?: number};
export type Cam = {pos: V3; at: V3; fov: number; roll?: number};
type Kid = THREE.Object3D | null | undefined | false | Kid[];
type Rig = {color: THREE.WebGLRenderTarget; geo: THREE.WebGLRenderTarget; out: THREE.WebGLRenderTarget; ao: GTAOPass; quad: FullScreenQuad; normal: THREE.MeshNormalMaterial};
let GL: THREE.WebGLRenderer, R: Rig | null = null, sun: THREE.DirectionalLight;
export const cam = new THREE.PerspectiveCamera(32, 16 / 9, 0.05, 400);
export const canvas3 = () => GL.domElement;
export const initGL = (w: number, h: number, canvas: HTMLCanvasElement = document.createElement('canvas')) => {
  canvas.width = w; canvas.height = h; cam.aspect = w / h; R = null;
  GL = new THREE.WebGLRenderer({canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'}); GL.setSize(w, h, false);
  GL.shadowMap.enabled = true; GL.shadowMap.type = THREE.PCFShadowMap; GL.toneMapping = THREE.NoToneMapping;
  sun = new THREE.DirectionalLight('#fff', 1); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.00025;
  return GL.getContext().getParameter(GL.getContext().VERSION) as string;
};
export const stage = (look: Look, ...kids: Kid[]): Stage => {
  const s = new THREE.Scene(); s.background = new THREE.Color(look.bg); if (look.fog) s.fog = new THREE.Fog(...look.fog);
  const hemi = new THREE.HemisphereLight(look.sky, look.ground, look.fill); s.add(hemi);
  const add = (k: Kid) => {if (Array.isArray(k)) k.forEach(add); else if (k) s.add(k);}; add(kids);
  return {s, look: {...look}, env: null, hemi, sunMul: 1, fillMul: 1}; // 写しを持つ。場面が光の向きを変えても、ほかの場面や作り直しに残らない
};
export const setCam = (c: Cam) => {cam.position.set(...c.pos); cam.fov = c.fov; cam.up.set(Math.sin(c.roll ?? 0), Math.cos(c.roll ?? 0), 0); cam.near = 0.03; cam.far = 260; cam.updateProjectionMatrix(); cam.lookAt(...c.at); cam.updateMatrixWorld(); return cam;};
const _v = new THREE.Vector3();
/** 3Dの点を画面の座標へ */
export const proj = (c: Cam, p: V3): [number, number] => {setCam(c); _v.set(...p).project(cam); return [((_v.x + 1) / 2) * GL.domElement.width, ((1 - _v.y) / 2) * GL.domElement.height];};
export const renderStage = (S: Stage, cm: Cam) => {
  const {look, s} = S, c = setCam(cm);
  if (!R) {
    const w = GL.domElement.width, h = GL.domElement.height, dt = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    const geo = new THREE.WebGLRenderTarget(w, h, {minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.HalfFloatType, depthTexture: dt});
    const ao = new GTAOPass(s, c, w, h); ao.setGBuffer(dt, geo.texture); ao.output = (GTAOPass as unknown as {OUTPUT: {Denoise: number}}).OUTPUT.Denoise;
    (ao as unknown as {pdMaterial: THREE.ShaderMaterial}).pdMaterial.uniforms.tNoise.value = fixedNoise();
    R = {color: new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType, samples: 4}), geo, out: new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType}), ao, quad: new FullScreenQuad(FINAL), normal: new THREE.MeshNormalMaterial({side: THREE.DoubleSide})};
  }
  if (!S.env) S.env = makeEnv(GL, look.env);
  const d = _v.set(...look.sun).normalize(), T = look.target ?? [0, 0, 0], B = look.box, D = B * 6, sh = sun.shadow, k = sh.camera;
  if (sun.parent !== s) s.add(sun, sun.target);
  sun.color.set(look.sunColor); sun.intensity = look.sunK * S.sunMul; sun.target.position.set(...T); sun.position.set(T[0] + d.x * D * 0.5, T[1] + d.y * D * 0.5, T[2] + d.z * D * 0.5);
  sh.radius = (2 * Math.tan(look.soft) * D) / (2 * B); sh.normalBias = B * 0.0035; k.left = k.bottom = -B; k.right = k.top = B; k.near = 0; k.far = D; k.updateProjectionMatrix();
  S.hemi.color.set(look.sky); S.hemi.groundColor.set(look.ground); S.hemi.intensity = look.fill * S.fillMul;
  GL.autoClear = true; GL.toneMapping = THREE.NoToneMapping; s.updateMatrixWorld(true);
  police(s, S.env, true);
  s.traverse((o) => { // 影の付け忘れを無くす。落とさない・受けない物だけ userData に印を付ける
    const m = o as THREE.Mesh; if (!m.isMesh) return; const a = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial;
    m.castShadow = !!a.isMeshStandardMaterial && !(a.transparent && a.opacity < 0.7) && !o.userData.noCast; m.receiveShadow = !!a.isMeshStandardMaterial && !o.userData.noRecv;
  });
  GL.setRenderTarget(R.color); GL.render(s, c);
  // 形だけを描いて隅の陰を計算する。ガラス・半透明・線は外す
  const off: [THREE.Object3D, number][] = [];
  s.traverse((o) => {
    const q = (o as THREE.Mesh).material, m = Array.isArray(q) ? q[0] : q, L = o as unknown as {isLine?: boolean; isSprite?: boolean};
    if (o.visible && m && (o.userData.noAO || m.userData?.clear || m.transparent || L.isLine || L.isSprite)) {off.push([o, o.layers.mask]); o.layers.mask = 0;}
  });
  const bg = s.background; s.background = null; GL.shadowMap.autoUpdate = false;
  s.overrideMaterial = R.normal; GL.setRenderTarget(R.geo); GL.setClearColor(0x7777ff, 1); GL.clear(); GL.render(s, c);
  s.overrideMaterial = null; s.background = bg; GL.shadowMap.autoUpdate = true; off.forEach(([o, m]) => {o.layers.mask = m;});
  R.ao.scene = s; R.ao.camera = c;
  R.ao.updateGtaoMaterial({radius: look.aoR, distanceExponent: 1.4, thickness: look.aoR * 1.6, scale: 1.25, samples: 16, distanceFallOff: 1, screenSpaceRadius: false} as never);
  R.ao.updatePdMaterial({lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 7, radiusExponent: 1.4, rings: 2, samples: 16} as never);
  R.ao.render(GL, R.out, R.color, 0, false);
  const u = FINAL.uniforms; u.tC.value = R.color.texture; u.tA.value = R.out.texture; u.ao.value = S.ao ?? look.ao; u.tint.value.set(look.shade); u.px.value.set(1 / R.color.width, 1 / R.color.height); u.exposure.value = S.exposure ?? look.exposure ?? 1;
  GL.setRenderTarget(null); R.quad.render(GL);
};
