// 影と艶の土台。場面を <Lit> で囲むと、次の4つがまとめて効く。
//  1 影：平行光は1つだけ。影のふちは、物から離れるほど広がる（PCSS）
//  2 隅の陰：GTAO。家具の下・棚の奥・壁と床の境目にだけ落ちる。色は真っ黒でなく、場面ごとの影の色
//  3 艶は許可制：gloss() で作った材質だけが映り込みを持つ。それ以外は毎回つや消しに直す（髪・肌・布・紙・粘土）
//  4 映り込み：場面ごとに作る小さな「空と窓」。艶のある物だけに見せる
// fx=false にすると、影・艶を足す前の描き方（ふつうの影・全部つや消し）になる。重さと見た目を比べるため。
import React from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {GTAOPass} from 'three/examples/jsm/postprocessing/GTAOPass.js';
import {FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js';

export type V3 = [number, number, number];

// ---- 1 影：PCSS。shadowRadius が正のとき＝やわらかさ、負のとき＝three.js のふつうの影 ----
const PCSS = /* glsl */ `
  float zIgn(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
  vec2 zDisk(int i, float n, float a){ float r = sqrt((float(i) + 0.5) / n), t = float(i) * 2.39996323 + a; return r * vec2(cos(t), sin(t)); }
  float zPcss(sampler2D m, vec2 size, vec3 c, float soft){
    // 面の傾きに合わせて比べる深さをずらす。丸い物や斜めの面が自分自身を「影」と数え違えないように
    vec3 dx = dFdx(c), dy = dFdy(c); float det = dx.x * dy.y - dx.y * dy.x;
    vec2 g = abs(det) < 1e-14 ? vec2(0.0) : vec2(dy.y * dx.z - dx.y * dy.z, dx.x * dy.z - dy.x * dx.z) / det; g *= min(1.0, 0.35 / max(length(g), 1e-5));
    float a = zIgn(gl_FragCoord.xy) * 6.2831853, sum = 0.0, cnt = 0.0, look = clamp(soft * 0.2, 3.0 / size.x, 0.035);
    for (int i = 0; i < 32; i++){ vec2 o = zDisk(i, 32.0, a); o *= length(o) * look; // 真ん中ほど細かく探す。細い物の影が抜けないように
      float d = unpackRGBAToDepth(texture2D(m, c.xy + o)); if (d < c.z + dot(g, o) - length(o) * 0.03){ sum += d; cnt += 1.0; } }
    if (cnt < 0.5) return 1.0;
    float w = clamp((c.z - sum / cnt) * soft, 1.6 / size.x, 0.035), s = 0.0;
    for (int i = 0; i < 64; i++){ vec2 o = zDisk(i, 64.0, a) * w; s += step(c.z + dot(g, o) - length(o) * 0.03, unpackRGBAToDepth(texture2D(m, c.xy + o))); }
    return s / 64.0;
  }
`;
const CH = THREE.ShaderChunk as unknown as Record<string, string>;
if (!CH.shadowmap_pars_fragment.includes('zPcss')) {
  CH.shadowmap_pars_fragment = CH.shadowmap_pars_fragment
    .replace('float getShadow(', PCSS + '\nfloat getShadow(')
    .replace('#if defined( SHADOWMAP_TYPE_PCF )', 'if (shadowRadius > 0.0) return mix(1.0, zPcss(shadowMap, shadowMapSize, shadowCoord.xyz, shadowRadius), shadowIntensity);\n#if defined( SHADOWMAP_TYPE_PCF )');
}

// ---- 3 艶の許可 ----
type G = {color?: string; rough?: number; metal?: number; env?: number; map?: THREE.Texture; roughMap?: THREE.Texture; vertexColors?: boolean; emissive?: string; emissiveMap?: THREE.Texture; ei?: number};
// 艶のある材質。rough は 0＝鏡、1＝つや消し。env は映り込みの強さ
export const gloss = (o: G) => {
  const m = new THREE.MeshStandardMaterial({color: o.color ?? '#ffffff', roughness: o.rough ?? 0.3, metalness: o.metal ?? 0, map: o.map ?? null, roughnessMap: o.roughMap ?? null, vertexColors: !!o.vertexColors, emissive: o.emissive ?? '#000000', emissiveMap: o.emissiveMap ?? null, emissiveIntensity: o.ei ?? 1});
  m.userData = {gloss: true, rough: o.rough ?? 0.3, metal: o.metal ?? 0, env: o.env ?? 1};
  return m;
};
// ガラス・水の膜。うすい色の上に、映り込みと光の点だけをはっきり乗せる。
// body＝色の明るさ。明るい場所のガラスはふちが暗く（0.3）、暗い場所では明るく見える（1前後）。0 なら場面の光で照らす（海の水面）
export const glass = (o: {color?: string; opacity?: number; rim?: number; rough?: number; env?: number; vertexColors?: boolean; side?: THREE.Side; body?: number}) => {
  const m = gloss({color: o.color ?? '#dff0f2', rough: o.rough ?? 0.05, env: o.env ?? 1.4, vertexColors: o.vertexColors});
  Object.assign(m, {transparent: true, opacity: o.opacity ?? 0.1, depthWrite: false, side: o.side ?? THREE.DoubleSide, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor});
  m.userData.clear = true;
  const rim = {value: o.rim ?? 0.35}, body = {value: o.body ?? 0.3};
  m.onBeforeCompile = (s) => {
    s.uniforms.zRim = rim; s.uniforms.zBody = body;
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float zRim; uniform float zBody;\nvoid main() {').replace('#include <opaque_fragment>', /* glsl */ `
      float zN = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
      float zA = clamp(diffuseColor.a + zRim * zN * zN * zN, 0.0, 1.0);
      vec3 zS = clamp(totalSpecular, 0.0, 40.0); if (zBody <= 0.0) zS *= smoothstep(0.25, 0.9, diffuseColor.a) * 0.7 / (1.0 + max(zS.r, max(zS.g, zS.b))); // 海：日の照り返しを白くつぶさない
      gl_FragColor = vec4((zBody > 0.0 ? diffuseColor.rgb * zBody : totalDiffuse) * zA + zS, zA);`);
  };
  m.customProgramCacheKey = () => 'zglass';
  return m;
};
// つや消し。粘土・紙・布・肌・髪
const mats = new Map<string, THREE.MeshStandardMaterial>();
export const matte = (color: string, o: {map?: THREE.Texture; glow?: number; key?: string} = {}) => {
  const k = color + (o.key ?? '') + (o.glow ?? 0);
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({color, roughness: 1, metalness: 0, map: o.map ?? null, emissive: o.glow ? color : '#000000', emissiveIntensity: o.glow ?? 0}));
  return mats.get(k)!;
};

export const police = (root: THREE.Object3D, env: THREE.Texture | null, fx: boolean) => root.traverse((ob) => {
  const mesh = ob as THREE.Mesh; if (!mesh.isMesh) return;
  (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((q) => {
    const m = q as THREE.MeshStandardMaterial; if (!m.isMeshStandardMaterial) return;
    const u = m.userData, on = !!u.gloss && fx, want = on ? env : null;
    if (m.envMap !== want) {m.envMap = want; m.needsUpdate = true;}
    m.roughness = on ? u.rough : 1; m.metalness = on ? u.metal : 0; m.envMapIntensity = on ? u.env : 0;
  });
});

// ---- 4 映り込みの元。空のグラデーション＋窓（明るい板）＋地面 ----
export type EnvSpec = {top: string; mid: string; low: string; panels: {dir: V3; w: number; h: number; color: string; k: number; bars?: boolean}[]};
export const makeEnv = (gl: THREE.WebGLRenderer, e: EnvSpec) => {
  const s = new THREE.Scene(), c = (x: string) => new THREE.Color(x);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 24), new THREE.ShaderMaterial({side: THREE.BackSide, uniforms: {a: {value: c(e.top)}, b: {value: c(e.mid)}, d: {value: c(e.low)}}, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 p; uniform vec3 a; uniform vec3 b; uniform vec3 d; void main(){ vec3 q = p.y > 0.0 ? mix(b, a, smoothstep(0.0, 0.7, p.y)) : mix(b, d, smoothstep(0.0, 0.25, -p.y)); gl_FragColor = vec4(q, 1.0); }'}));
  s.add(sky);
  e.panels.forEach((q) => {
    const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({color: c(q.color).multiplyScalar(q.k), side: THREE.DoubleSide});
    const nx = q.bars ? 2 : 1, ny = q.bars ? 2 : 1;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry((q.w / nx) * (q.bars ? 0.9 : 1), (q.h / ny) * (q.bars ? 0.9 : 1)), m);
      p.position.set((i - (nx - 1) / 2) * (q.w / nx), (j - (ny - 1) / 2) * (q.h / ny), 0); g.add(p);
    }
    g.position.copy(new THREE.Vector3(...q.dir).normalize().multiplyScalar(10)); g.lookAt(0, 0, 0); s.add(g);
  });
  const p = new THREE.PMREMGenerator(gl), rt = p.fromScene(s, 0, 0.1, 50); p.dispose();
  return rt.texture;
};

// ---- 仕上げの1枚 ----
export const FINAL = new THREE.ShaderMaterial({
  uniforms: {tC: {value: null}, tA: {value: null}, ao: {value: 1}, tint: {value: new THREE.Color()}, px: {value: new THREE.Vector2()}, exposure: {value: 1}},
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: /* glsl */ `
    varying vec2 vUv; uniform sampler2D tC; uniform sampler2D tA; uniform float ao; uniform vec3 tint; uniform float exposure; uniform vec2 px;
    bool bad(vec3 c){ uvec3 b = floatBitsToUint(c) & 0x7f800000u; return b.r == 0x7f800000u || b.g == 0x7f800000u || b.b == 0x7f800000u; } // Mac では NaN の比較が省かれるので、ビットで見分ける
    vec3 at(vec2 o){ vec3 c = texture2D(tC, vUv + o * px).rgb; return bad(c) ? vec3(-1.0) : max(c, 0.0); }
    vec3 neutral(vec3 c){ // 明るい所だけをなだらかに抑え、パステルの色は変えない（Khronos PBR Neutral の明るい側だけ）
      float p = max(c.r, max(c.g, c.b)); if (p < 0.86) return c;
      float d = 0.14, n = 1.0 - d * d / (p + d - 0.86); c *= n / p;
      float g = 1.0 - 1.0 / (0.15 * (p - n) + 1.0); return mix(c, vec3(n), g);
    }
    void main(){
      // 1画素だけ計算できなかった点（黒い粒）は、まわりの4点で埋める
      vec3 c = at(vec2(0.0)), sum = vec3(0.0); float n = 0.0, lo = 1e9;
      for (int i = 0; i < 4; i++){ vec2 o = i == 0 ? vec2(1.0, 0.0) : i == 1 ? vec2(-1.0, 0.0) : i == 2 ? vec2(0.0, 1.0) : vec2(0.0, -1.0); vec3 e = at(o); if (e.r >= 0.0){ sum += e; n += 1.0; lo = min(lo, e.r + e.g + e.b); } }
      if (n > 0.0 && (c.r < 0.0 || c.r + c.g + c.b < 0.4 * lo)) c = sum / n;
      c = max(c, 0.0);
      // 陰は3×3でならす。輪郭のギザギザと、細かい布目のちらつきを防ぐ
      float q = 0.0; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++){ float e = texture2D(tA, vUv + vec2(x, y) * px).r; if ((floatBitsToUint(e) & 0x7f800000u) == 0x7f800000u) e = 1.0; q += e * (x == 0 ? 2.0 : 1.0) * (y == 0 ? 2.0 : 1.0) / 16.0; }
      float a = mix(1.0, q, ao); a = mix(a, 1.0, smoothstep(1.0, 2.5, max(c.r, max(c.g, c.b)))); // 光っている所には陰をかけない
      c *= mix(tint, vec3(1.0), a);
      c = neutral(max(c, 0.0) * exposure);
      gl_FragColor = vec4(mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0031308)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)), 1.0);
    }`,
  depthTest: false, depthWrite: false,
});
// 陰のならしに使う模様。three.js の既定は起動のたびに変わる乱数で、並列で書き出すとコマごとにちらつくので、決まった模様に差しかえる
export const fixedNoise = () => {
  const d = new Uint8Array(64 * 64 * 4);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 64 * 64; i++) {const a = r() * Math.PI * 2; d.set([(Math.cos(a) * 0.5 + 0.5) * 255, (Math.sin(a) * 0.5 + 0.5) * 255, r() * 255, 255], i * 4);}
  const t = new THREE.DataTexture(d, 64, 64); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t;
};

export type Look = {
  sun: V3; sunColor: string; sunK: number; soft: number; // 光の来る向き・色・強さ・影のやわらかさ（光の見かけの大きさ、ラジアン）
  box: number; target?: V3; // 影を作る範囲（半分の幅）とその中心
  sky: string; ground: string; fill: number; // まわりからの光（上・下の色と強さ）。影を真っ黒にしない
  ao: number; aoR: number; shade: string; // 隅の陰の濃さ・届く距離・色
  env: EnvSpec; exposure?: number; bg: string; fog?: [string, number, number];
};
type Rig = {color: THREE.WebGLRenderTarget; geo: THREE.WebGLRenderTarget; out: THREE.WebGLRenderTarget; ao: GTAOPass; quad: FullScreenQuad; env: THREE.Texture | null; normal: THREE.MeshNormalMaterial};

const Pipe: React.FC<{look: Look; fx: boolean; hold: number; cam: {pos: V3; at: V3; fov: number}}> = ({look, fx, hold, cam}) => {
  const {gl, scene, camera} = useThree(), rig = React.useRef<Rig | null>(null), {width: W, height: H} = useVideoConfig();
  React.useEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.position.set(...cam.pos); c.fov = cam.fov; c.near = 0.05; c.far = 120; c.aspect = W / H; c.updateProjectionMatrix(); c.lookAt(...cam.at); c.updateMatrixWorld();
    if (!rig.current) {
      const size = gl.getDrawingBufferSize(new THREE.Vector2()), w = size.x, h = size.y, dt = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
      const geo = new THREE.WebGLRenderTarget(w, h, {minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.HalfFloatType, depthTexture: dt});
      const ao = new GTAOPass(scene, c, w, h); ao.setGBuffer(dt, geo.texture);
      ao.output = (GTAOPass as unknown as {OUTPUT: {Denoise: number}}).OUTPUT.Denoise;
      const P = ao as unknown as {pdMaterial: THREE.ShaderMaterial}; P.pdMaterial.uniforms.tNoise.value = fixedNoise();
      rig.current = {color: new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType, samples: 4}), geo, out: new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType}), ao, quad: new FullScreenQuad(FINAL), env: fx ? makeEnv(gl, look.env) : null, normal: new THREE.MeshNormalMaterial({side: THREE.DoubleSide})};
    }
    const R = rig.current;
    gl.autoClear = true; gl.toneMapping = THREE.NoToneMapping;
    police(scene, R.env, fx);
    gl.setRenderTarget(R.color); gl.render(scene, c);
    if (fx) {
      // 形だけを描いて陰を計算する。ガラス・水・空・光の飾りは外す
      const off: THREE.Object3D[] = [];
      scene.traverse((o) => {const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (o.visible && m && (o.userData.noAO || m.userData?.clear || m.transparent)) {off.push(o); o.visible = false;}});
      const bg = scene.background, auto = gl.shadowMap.autoUpdate; scene.background = null; gl.shadowMap.autoUpdate = false;
      scene.overrideMaterial = R.normal; gl.setRenderTarget(R.geo); gl.setClearColor(0x7777ff, 1); gl.clear(); gl.render(scene, c);
      scene.overrideMaterial = null; scene.background = bg; gl.shadowMap.autoUpdate = auto; off.forEach((o) => {o.visible = true;});
      R.ao.updateGtaoMaterial({radius: look.aoR, distanceExponent: 1.4, thickness: look.aoR * 1.6, scale: 1.25, samples: 16, distanceFallOff: 1, screenSpaceRadius: false} as never);
      R.ao.updatePdMaterial({lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 7, radiusExponent: 1.4, rings: 2, samples: 16} as never);
      R.ao.render(gl, R.out, R.color, 0, false);
    }
    const u = FINAL.uniforms; u.tC.value = R.color.texture; u.tA.value = R.out.texture; u.ao.value = fx ? look.ao : 0; u.tint.value.set(look.shade); u.px.value.set(1 / R.color.width, 1 / R.color.height); u.exposure.value = look.exposure ?? 1;
    gl.setRenderTarget(null); R.quad.render(gl);
    gl.getContext().readPixels(0, 0, 1, 1, gl.getContext().RGBA, gl.getContext().UNSIGNED_BYTE, new Uint8Array(4)); // 描き終わるまで待つ
    continueRender(hold);
  }, [hold]); // eslint-disable-line
  return null;
};

export const Lit: React.FC<{look: Look; fx: boolean; cam: {pos: V3; at: V3; fov: number}; children: React.ReactNode}> = ({look, fx, cam, children}) => {
  const f = useCurrentFrame(), {width, height} = useVideoConfig();
  const hold = React.useMemo(() => delayRender(`3D ${f}`, {timeoutInMilliseconds: 280000}), [f]); // このコマを描き終わるまで撮らせない
  const d = new THREE.Vector3(...look.sun).normalize(), T = look.target ?? [0, 0, 0], B = look.box, D = B * 6;
  const soft = (2 * Math.tan(look.soft) * D) / (2 * B); // 奥行きの差（0〜1）→影の地図の上での広がり
  return (
    <AbsoluteFill style={{background: look.bg}}>
      <ThreeCanvas width={width} height={height} dpr={1} frameloop="never" shadows={{type: THREE.PCFShadowMap}} gl={{antialias: false, preserveDrawingBuffer: true}}>
        <color attach="background" args={[look.bg]} />
        {look.fog && <fog attach="fog" args={look.fog} />}
        <hemisphereLight args={[look.sky, look.ground, look.fill]} />
        <Sun pos={[T[0] + d.x * D * 0.5, T[1] + d.y * D * 0.5, T[2] + d.z * D * 0.5]} at={T} box={B} far={D} color={look.sunColor} k={look.sunK} radius={fx ? soft : -1} />
        {children}
        <Pipe look={look} fx={fx} hold={hold} cam={cam} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
const Sun: React.FC<{pos: V3; at: V3; box: number; far: number; color: string; k: number; radius: number}> = ({pos, at, box, far, color, k, radius}) => {
  const l = React.useMemo(() => {
    const q = new THREE.DirectionalLight(color, k), s = q.shadow, c = s.camera;
    q.position.set(...pos); q.target.position.set(...at); q.castShadow = true;
    s.mapSize.set(4096, 4096); s.radius = radius; s.bias = -0.00025; s.normalBias = box * 0.0035;
    c.left = c.bottom = -box; c.right = c.top = box; c.near = 0; c.far = far; c.updateProjectionMatrix();
    return q;
  }, []); // eslint-disable-line
  return <><primitive object={l} /><primitive object={l.target} /></>;
};
