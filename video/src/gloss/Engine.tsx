// 影と艶のテスト動画の土台。計算の中身は core.ts。場面を <Lit> で囲むと、次の4つがまとめて効く。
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
import {FINAL, fixedNoise, makeEnv, police} from './core';
import type {Look, V3} from './core';
export * from './core';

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
