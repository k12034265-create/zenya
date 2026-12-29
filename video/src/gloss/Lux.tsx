// 影・艶パターン3（core.ts の共通の計算）を、Remotion の3Dの場面にまとめて効かせる層。ふつうは LitCanvas.tsx を使えば自動で入る。
// 場面の部品・カメラ・時間には触らない。光は userData.key の平行光1つだけを影つきの主光源にする。
// 主光源は userData.key を付けた平行光。無ければ、いちばん強い平行光を主光源にする（付け忘れても影は落ちる）。
import React from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {GTAOPass} from 'three/examples/jsm/postprocessing/GTAOPass.js';
import {FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js';
import {FINAL, fixedNoise, makeEnv, police} from './core';
import {LIGHT} from '../iro';
import type {SkyC} from '../iro';

export type Cam = {p: [number, number, number]; l: [number, number, number]; fov?: number; roll?: number};
type Rig = {color: THREE.WebGLRenderTarget; geo: THREE.WebGLRenderTarget; out: THREE.WebGLRenderTarget; ao: GTAOPass; quad: FullScreenQuad; env: THREE.Texture; normal: THREE.MeshNormalMaterial};
export type Box = {at: THREE.Vector3; half: number};
// 影を作る範囲：カットの始め・中・終わりのカメラに写る所。カットの間は動かさない（影のふちが揺れないように）
export const boxOf = (cam: (k: number) => Cam, aspect: number): Box => {
  const q = [0, 0.25, 0.5, 0.75, 1].map(cam), at = new THREE.Vector3(...q[2].l);
  const half = Math.max(...q.map((c) => {const l = new THREE.Vector3(...c.l), d = l.distanceTo(new THREE.Vector3(...c.p)); return l.distanceTo(at) + d * Math.tan(((c.fov ?? 42) * Math.PI) / 360) * Math.max(1, aspect) * 1.35;}));
  return {at, half: Math.min(80, Math.max(5, half))};
};
// 仕上げの1枚に、形の奥行きも書く版。このあと字・光・湯気を、元の動画と同じ混ぜ方で上に描くため
const LAST = new THREE.ShaderMaterial({
  uniforms: {...THREE.UniformsUtils.clone(FINAL.uniforms), tD: {value: null}, nf: {value: new THREE.Vector2(0.8, 1500)}}, vertexShader: FINAL.vertexShader, depthTest: true, depthFunc: THREE.AlwaysDepth, depthWrite: true,
  fragmentShader: FINAL.fragmentShader.replace('uniform sampler2D tC;', 'uniform sampler2D tC; uniform highp sampler2D tD; uniform vec2 nf;').replace('float a = mix(1.0, q, ao);', 'float a = mix(1.0, q, ao); a = mix(a, 1.0, smoothstep(40.0, 70.0, nf.x * nf.y / (nf.y - (nf.y - nf.x) * texture2D(tD, vUv).r))); /* 遠い雲や地面は、奥行きの粗さで横じまになるので、隅の陰をかけない */').replace('c = neutral(max(c, 0.0) * exposure);', 'c = max(c, 0.0) * exposure; c = mix(c, 1.0 - 0.14 * exp((0.86 - c) / 0.14), step(0.86, c)); // 明るい所は色ごとに抑える。元の動画の黄色や金色をくすませない').replace('void main(){', 'void main(){ gl_FragDepth = min(1.0, texture2D(tD, vUv).r + 0.00004); /* 奥行きの読み取りが粗いと、遠くの字が板に負けて消えないように */'),
});
const inherit = (o: THREE.Object3D | null, k: string) => {for (; o; o = o.parent) if (o.userData[k]) return true; return false;};

export const useHold = (on: boolean) => {
  const f = useCurrentFrame();
  return React.useMemo(() => (on ? delayRender(`3D ${f}`, {timeoutInMilliseconds: 280000}) : -1), [f, on]); // 描き終わるまで撮らせない
};
// クラウド（画の計算をCPUでする所）だけの近道。①先に奥行きだけを描き、隠れて見えない所の影を計算しない ②隅の陰は半分の大きさで計算する
const PRE = ([THREE.FrontSide, THREE.DoubleSide, THREE.BackSide] as const).map((side) => new THREE.MeshBasicMaterial({colorWrite: false, side}));
let soft: boolean | null = null;
const isSoft = (gl: THREE.WebGLRenderer) => {if (soft === null) {const g = gl.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); soft = /swiftshader/i.test(String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER))); console.log('LUX soft=' + soft);} return soft;};
const depthFirst = (gl: THREE.WebGLRenderer, scene: THREE.Scene, c: THREE.PerspectiveCamera) => {
  scene.traverse((o) => {const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if ((o as THREE.Mesh).isMesh && m?.isMeshStandardMaterial && !m.transparent && !m.alphaTest && !m.userData.clear && m.depthWrite && m.depthTest && !m.polygonOffset && !m.wireframe) o.layers.enable(m.side === THREE.DoubleSide ? 6 : m.side === THREE.BackSide ? 7 : 5);});
  const bg = scene.background; scene.background = null; gl.clear(); gl.autoClear = false;
  PRE.forEach((m, i) => {c.layers.set(5 + i); scene.overrideMaterial = m; gl.render(scene, c);}); // この層には光が無いので影の地図は作られない。影は、次の色の描画で毎コマ作り直す（ここで autoUpdate を止めると、影が最初のコマのまま残る）
  scene.overrideMaterial = null; scene.background = bg; c.layers.set(0);
};
// 主光源をさがす。userData.key の付いた平行光 → いちばん強い平行光 → 1つも無ければ、標準の日差しを足す（どの場面でも影が落ちるように）
const lightsOf = (scene: THREE.Scene) => {
  const dl: THREE.DirectionalLight[] = [], hl: THREE.HemisphereLight[] = [];
  scene.traverse((o) => {if ((o as THREE.DirectionalLight).isDirectionalLight) dl.push(o as THREE.DirectionalLight); if ((o as THREE.HemisphereLight).isHemisphereLight) hl.push(o as THREE.HemisphereLight);});
  let key = dl.filter((l) => l.userData.key).pop() ?? [...dl].sort((a, b) => b.intensity - a.intensity)[0];
  if (!key) {key = new THREE.DirectionalLight('#fff0cf', 2.9 * LIGHT.key); key.userData = {key: true, dir: [-7, 10, 8]}; scene.add(key, key.target); if (!hl.length) {hl.push(new THREE.HemisphereLight('#e4f3ff', '#8a7a9a', 1.5 * LIGHT.fill)); scene.add(hl[0]);}}
  return {key, hemi: hl[hl.length - 1] ?? null};
};
// 光の向き。userData.dir → 置いてある場所から見た向き（下で場所を動かすので、最初の向きを覚えておく）→ 標準の向き
const seen = new WeakMap<THREE.DirectionalLight, {t0: THREE.Vector3; put: THREE.Vector3; d: THREE.Vector3}>();
const dirOf = (l: THREE.DirectionalLight) => {
  if (l.userData.dir) return new THREE.Vector3(...(l.userData.dir as [number, number, number])).normalize();
  const m = seen.get(l); if (m && l.position.equals(m.put)) return m.d.clone();
  const t0 = m?.t0 ?? l.target.position.clone(), d = l.position.clone().sub(t0); if (d.lengthSq() < 1e-4 || l.position.equals(THREE.Object3D.DEFAULT_UP)) d.set(-7, 10, 8);
  seen.set(l, {t0, put: l.position, d: d.normalize()}); return d.clone();
};
export const Lux: React.FC<{hold: number; box: Box; sky?: SkyC; ready?: boolean}> = ({hold, box, sky, ready = true}) => {
  const {gl, scene, camera} = useThree(), rig = React.useRef<Rig | null>(null), {width: W, height: H} = useVideoConfig();
  React.useEffect(() => {
    if (!ready) return;
    const c = camera as THREE.PerspectiveCamera; c.aspect = W / H; c.near = Math.max(c.near, 0.8); c.updateProjectionMatrix(); c.updateMatrixWorld();
    const {key: k, hemi} = lightsOf(scene), u = k.userData, d = dirOf(k);
    const at = u.at ? new THREE.Vector3(...(u.at as [number, number, number])) : box.at, half = (u.half as number) ?? box.half, D = half * 6, dist = c.position.distanceTo(box.at);
    {
      const s = k.shadow, q = s.camera;
      k.position.copy(at).addScaledVector(d, D * 0.5); const m = seen.get(k); if (m) m.put = k.position.clone(); k.target.position.copy(at); k.target.updateMatrixWorld(); k.updateMatrixWorld(); k.castShadow = true;
      if (s.mapSize.x !== 4096) s.mapSize.set(4096, 4096);
      s.radius = (2 * Math.tan((u.soft as number) ?? 0.022) * D) / (2 * half); s.bias = -0.00025; s.normalBias = half * 0.0035;
      q.left = q.bottom = -half; q.right = q.top = half; q.near = 0; q.far = D; q.updateProjectionMatrix();
    }
    scene.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh) return; const a = m.material as THREE.MeshStandardMaterial;
      m.receiveShadow = !!a.isMeshStandardMaterial && !inherit(m, 'noRecv'); // noRecv：家の中の人など、軒の影で顔が沈む物
      m.castShadow = !!a.isMeshStandardMaterial && !(a.transparent && a.opacity < 0.7) && !inherit(m, 'noCast');
      if (m.userData.shadow) m.visible = false; // 手で置いていたぼかし影は、計算の影と二重になるので消す
    });
    if (!rig.current) {
      const size = gl.getDrawingBufferSize(new THREE.Vector2()), w = size.x, h = size.y, dt = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
      const geo = new THREE.WebGLRenderTarget(w, h, {minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.HalfFloatType, depthTexture: dt});
      const half2 = isSoft(gl) ? 2 : 1, aw = Math.round(w / half2), ah = Math.round(h / half2), ao = new GTAOPass(scene, c, aw, ah); ao.setGBuffer(dt, geo.texture);
      ao.output = (GTAOPass as unknown as {OUTPUT: {Denoise: number}}).OUTPUT.Denoise;
      (ao as unknown as {pdMaterial: THREE.ShaderMaterial}).pdMaterial.uniforms.tNoise.value = fixedNoise();
      const wh = (x: string) => '#' + new THREE.Color(x).lerp(new THREE.Color('#fff6e4'), 0.55).getHexString(); // 映り込みの空は白に寄せる（金色や赤い空で物の色が濁らないように）
      const g = '#' + (hemi?.groundColor ?? new THREE.Color('#8a7a9a')).getHexString();
      const env = makeEnv(gl, {top: !u.room && sky ? wh(sky.top) : '#fff0d8', mid: !u.room && sky ? wh(sky.mid) : '#ffe2b4', low: g, panels: [{dir: [d.x, d.y, d.z], w: 6, h: 6, color: '#fff4dc', k: 5, bars: !!u.room}]});
      rig.current = {color: new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType, samples: 4}), geo, out: new THREE.WebGLRenderTarget(aw, ah, {type: THREE.HalfFloatType}), ao, quad: new FullScreenQuad(LAST), env, normal: new THREE.MeshNormalMaterial({side: THREE.DoubleSide})};
    }
    const R = rig.current;
    // 半透明の物（字・光・湯気）は層1に分ける。ガラスは層0のまま
    scene.traverse((o) => {const m = (o as THREE.Mesh).material as THREE.Material | undefined; if ((o as THREE.Light).isLight) o.layers.enable(1); else if (m) o.layers.set(m.transparent && !m.userData?.clear ? 1 : 0);});
    c.layers.set(0);
    gl.autoClear = true; gl.toneMapping = THREE.NoToneMapping; gl.shadowMap.enabled = true;
    police(scene, R.env, true);
    gl.setRenderTarget(R.color); gl.setClearColor(0x000000, 1); if (isSoft(gl)) depthFirst(gl, scene, c); gl.render(scene, c); gl.autoClear = true; gl.shadowMap.autoUpdate = true;
    // 形だけを描いて隅の陰を計算する。空・海・ガラス・光・字は外す
    const off: THREE.Object3D[] = [];
    scene.traverse((o) => {const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (o.visible && m && (m.userData?.clear || (m as THREE.ShaderMaterial).isShaderMaterial || inherit(o, 'noAO'))) {off.push(o); o.visible = false;}});
    const bg = scene.background, fog = scene.fog, auto = gl.shadowMap.autoUpdate; scene.background = null; scene.fog = null; gl.shadowMap.autoUpdate = false;
    scene.overrideMaterial = R.normal; gl.setRenderTarget(R.geo); gl.setClearColor(0x7777ff, 1); gl.clear(); gl.render(scene, c);
    scene.overrideMaterial = null; scene.background = bg; scene.fog = fog; gl.shadowMap.autoUpdate = auto; off.forEach((o) => {o.visible = true;});
    const r = Math.min(1.1, Math.max(0.3, dist * 0.035));
    R.ao.updateGtaoMaterial({radius: r, distanceExponent: 1.4, thickness: r * 1.6, scale: 1.25, samples: 16, distanceFallOff: 1, screenSpaceRadius: false} as never);
    R.ao.updatePdMaterial({lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: isSoft(gl) ? 3.5 : 7, radiusExponent: 1.4, rings: 2, samples: 16} as never);
    R.ao.render(gl, R.out, R.color, 0, false);
    const v = LAST.uniforms; v.tD.value = R.geo.depthTexture; v.tC.value = R.color.texture; v.tA.value = R.out.texture; v.ao.value = 0.9; v.tint.value.set((u.shade as string) ?? LIGHT.shade); v.px.value.set(1 / R.color.width, 1 / R.color.height); v.exposure.value = (u.expo as number) ?? 1; v.nf.value.set(c.near, c.far);
    gl.setRenderTarget(null); R.quad.render(gl);
    c.layers.set(1); gl.autoClear = false; gl.shadowMap.autoUpdate = false; scene.background = null; gl.render(scene, c); scene.background = bg; gl.autoClear = true; gl.shadowMap.autoUpdate = auto; c.layers.set(0);
    gl.getContext().readPixels(0, 0, 1, 1, gl.getContext().RGBA, gl.getContext().UNSIGNED_BYTE, new Uint8Array(4)); // 描き終わるまで待つ
    if (hold >= 0) continueRender(hold);
  }, [hold, ready]); // eslint-disable-line
  return null;
};
