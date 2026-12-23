// 影・艶パターン3（gloss/Engine.tsx の共通の仕組み）を、この回の場面にまとめて足す層。
// 場面の部品・カメラ・時間には触らない。ありがとうの回の Lux を、この回の色の出し方（ACES）に合わせた版：
// 光は userData.key の平行光1つだけを影つきの主光源にする。字・画面・灯りは元の描き方のまま後から重ねる。
import React from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {GTAOPass} from 'three/examples/jsm/postprocessing/GTAOPass.js';
import {FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js';
import {FINAL, fixedNoise, makeEnv, police} from './Engine';

const ACES = /* glsl */ `
  vec3 zFit(vec3 v){ vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
  vec3 zAces(vec3 c){
    const mat3 I = mat3(vec3(0.59719, 0.07600, 0.02840), vec3(0.35458, 0.90834, 0.13383), vec3(0.04823, 0.01566, 0.83777));
    const mat3 O = mat3(vec3(1.60475, -0.10208, -0.00327), vec3(-0.53108, 1.10813, -0.07276), vec3(-0.07367, -0.00605, 1.07602));
    return clamp(O * zFit(I * (c / 0.6)), 0.0, 1.0);
  }
`;
const swap = (s: string, a: string, b: string) => {if (!s.includes(a)) throw new Error('Lux: shader ' + a); return s.replace(a, b);};
let frag = FINAL.fragmentShader;
frag = swap(frag, 'uniform sampler2D tC;', 'uniform sampler2D tC; uniform sampler2D tD;');
frag = swap(frag, 'vec3 neutral(vec3 c){', ACES + '\nvec3 neutral(vec3 c){');
// 奥に何も無い所（空・背景の幕）は、陰も色の調整もかけず元の色のまま
frag = swap(frag, 'c = neutral(max(c, 0.0) * exposure);', 'float zd = texture2D(tD, vUv).r; if (zd < 0.999999) c = zAces(max(c, 0.0) * exposure); else c = clamp(texture2D(tC, vUv).rgb, 0.0, 1.0);');
frag = swap(frag, 'void main(){', 'void main(){ gl_FragDepth = texture2D(tD, vUv).r;');
const LAST = new THREE.ShaderMaterial({
  uniforms: {...THREE.UniformsUtils.clone(FINAL.uniforms), tD: {value: null}}, vertexShader: FINAL.vertexShader, depthTest: true, depthFunc: THREE.AlwaysDepth, depthWrite: true, fragmentShader: frag,
});

export type Key = {dir: [number, number, number]; at: [number, number, number]; half: number; shade?: string; room?: boolean; sky?: [string, string]; env: string};
type Rig = {color: THREE.WebGLRenderTarget; geo: THREE.WebGLRenderTarget; out: THREE.WebGLRenderTarget; ao: GTAOPass; quad: FullScreenQuad; envs: Map<string, THREE.Texture>; normal: THREE.MeshNormalMaterial};
const inherit = (o: THREE.Object3D | null, k: string) => {for (; o; o = o.parent) if (o.userData[k]) return true; return false;};
// 手で置いていたぼかし影（計算の影と二重になる）
const fakeShadow = (m: THREE.Mesh) => {const a = m.material as THREE.MeshBasicMaterial; return !!m.userData.shadow || (m.renderOrder === 1 && !!a.isMeshBasicMaterial && a.transparent && !!a.map);};
// 空や背景の大きな幕（最初の描画に入れて、色は変えない）
const isBack = (m: THREE.Mesh, a: THREE.Material) => {if (!(a as THREE.MeshBasicMaterial).isMeshBasicMaterial || a.transparent) return false; const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); return g.boundingSphere!.radius > 30;};

export const useHold = (on: boolean) => {
  const f = useCurrentFrame();
  return React.useMemo(() => (on ? delayRender(`3D ${f}`, {timeoutInMilliseconds: 280000}) : -1), [f, on]); // 描き終わるまで撮らせない
};
export const Lux: React.FC<{hold: number; k: Key}> = ({hold, k: cfg}) => {
  const {gl, scene, camera} = useThree(), rig = React.useRef<Rig | null>(null), {width: W, height: H} = useVideoConfig();
  React.useEffect(() => {
    const c = camera as THREE.PerspectiveCamera; c.aspect = W / H; c.updateProjectionMatrix(); c.updateMatrixWorld();
    let key: THREE.DirectionalLight | null = null;
    scene.traverse((o) => {const l = o as THREE.DirectionalLight; if (l.isDirectionalLight && l.userData.key) key = l;});
    const k = key as THREE.DirectionalLight | null, d = new THREE.Vector3(...cfg.dir).normalize();
    const at = new THREE.Vector3(...cfg.at), half = cfg.half, D = half * 6, dist = c.position.distanceTo(at);
    if (k) {
      const s = k.shadow, q = s.camera;
      k.position.copy(at).addScaledVector(d, D * 0.5); k.target.position.copy(at); k.target.updateMatrixWorld(); k.updateMatrixWorld(); k.castShadow = true;
      if (s.mapSize.x !== 4096) s.mapSize.set(4096, 4096);
      s.radius = (2 * Math.tan(0.022) * D) / (2 * half); s.bias = -0.00025; s.normalBias = half * 0.0035;
      q.left = q.bottom = -half; q.right = q.top = half; q.near = 0; q.far = D; q.updateProjectionMatrix();
    }
    scene.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh) return; const a = m.material as THREE.MeshStandardMaterial;
      m.receiveShadow = !!a.isMeshStandardMaterial;
      m.castShadow = !!a.isMeshStandardMaterial && !(a.transparent && a.opacity < 0.7) && !inherit(m, 'noCast');
      if (fakeShadow(m)) m.visible = false;
    });
    if (!rig.current) {
      const size = gl.getDrawingBufferSize(new THREE.Vector2()), w = size.x, h = size.y, dt = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
      const geo = new THREE.WebGLRenderTarget(w, h, {minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.HalfFloatType, depthTexture: dt});
      const ao = new GTAOPass(scene, c, w, h); ao.setGBuffer(dt, geo.texture);
      ao.output = (GTAOPass as unknown as {OUTPUT: {Denoise: number}}).OUTPUT.Denoise;
      (ao as unknown as {pdMaterial: THREE.ShaderMaterial}).pdMaterial.uniforms.tNoise.value = fixedNoise();
      rig.current = {color: new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType, samples: 4}), geo, out: new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType}), ao, quad: new FullScreenQuad(LAST), envs: new Map(), normal: new THREE.MeshNormalMaterial({side: THREE.DoubleSide})};
    }
    const R = rig.current;
    let env = R.envs.get(cfg.env);
    if (!env) {
      const wh = (x: string) => '#' + new THREE.Color(x).lerp(new THREE.Color('#fff6e4'), 0.55).getHexString();
      const sky = cfg.sky ?? ['#6d7fae', '#f0b56a'];
      env = makeEnv(gl, {top: cfg.room ? '#fff0d8' : wh(sky[0]), mid: cfg.room ? '#ffe2b4' : wh(sky[1]), low: '#6a5a62', panels: [{dir: [d.x, d.y, d.z], w: 6, h: 6, color: '#fff4dc', k: 5, bars: !!cfg.room}]});
      R.envs.set(cfg.env, env);
    }
    // 層1＝字・画面・灯り・光の輪（元の描き方で後から重ねる）。層0＝形のある物と空
    scene.traverse((o) => {
      if ((o as THREE.Light).isLight) {o.layers.enable(1); return;}
      const mesh = o as THREE.Mesh, m = mesh.material as THREE.Material | undefined; if (!m || Array.isArray(m)) return;
      const late = !!m.userData?.top || (m.transparent && !m.userData?.clear) || (m.toneMapped === false && !isBack(mesh, m));
      o.layers.set(late ? 1 : 0);
    });
    c.layers.set(0);
    const tm = gl.toneMapping;
    gl.autoClear = true; gl.shadowMap.enabled = true;
    police(scene, env, true);
    gl.setRenderTarget(R.color); gl.setClearColor(0x000000, 1); gl.render(scene, c);
    // 形だけを描いて隅の陰を計算する。空・ガラス・光・字は外す
    const off: THREE.Object3D[] = [];
    scene.traverse((o) => {const mesh = o as THREE.Mesh, m = mesh.material as THREE.Material | undefined; if (o.visible && m && !Array.isArray(m) && (m.userData?.clear || (m as THREE.ShaderMaterial).isShaderMaterial || (mesh.isMesh && isBack(mesh, m)) || inherit(o, 'noAO'))) {off.push(o); o.visible = false;}});
    const bg = scene.background, fog = scene.fog, auto = gl.shadowMap.autoUpdate; scene.background = null; scene.fog = null; gl.shadowMap.autoUpdate = false;
    scene.overrideMaterial = R.normal; gl.setRenderTarget(R.geo); gl.setClearColor(0x7777ff, 1); gl.clear(); gl.render(scene, c);
    scene.overrideMaterial = null; scene.background = bg; scene.fog = fog; gl.shadowMap.autoUpdate = auto; off.forEach((o) => {o.visible = true;});
    const r = Math.min(1.1, Math.max(0.12, dist * 0.035));
    R.ao.updateGtaoMaterial({radius: r, distanceExponent: 1.4, thickness: r * 1.6, scale: 1.25, samples: 16, distanceFallOff: 1, screenSpaceRadius: false} as never);
    R.ao.updatePdMaterial({lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 7, radiusExponent: 1.4, rings: 2, samples: 16} as never);
    R.ao.render(gl, R.out, R.color, 0, false);
    const v = LAST.uniforms; v.tD.value = R.geo.depthTexture; v.tC.value = R.color.texture; v.tA.value = R.out.texture; v.ao.value = 0.85; v.tint.value.set(cfg.shade ?? '#6a4a5a'); v.px.value.set(1 / R.color.width, 1 / R.color.height); v.exposure.value = 1;
    gl.setRenderTarget(null); gl.setClearColor(0x000000, 1); R.quad.render(gl);
    c.layers.set(1); gl.autoClear = false; gl.shadowMap.autoUpdate = false; scene.background = null; gl.render(scene, c); scene.background = bg; gl.autoClear = true; gl.shadowMap.autoUpdate = auto; c.layers.set(0);
    gl.toneMapping = tm;
    gl.getContext().readPixels(0, 0, 1, 1, gl.getContext().RGBA, gl.getContext().UNSIGNED_BYTE, new Uint8Array(4)); // 描き終わるまで待つ
    if (hold >= 0) continueRender(hold);
  }, [hold]); // eslint-disable-line
  return null;
};
