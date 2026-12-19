// 新しい制作方式の検証（2026-12-19）「AIが天気を当てる」。舞台は気象観測室という1つのミニチュア世界。
// いま作るのは見せ場（3行目：6時間ずつ未来へ→雲・渦・台風→51本の進路）だけ。ほかの行は台本のみ。
// 数字と言葉は隅の札ではなく、地球の模型のそばに立つ大きな光の板として世界の中に置く。
// 陸地の形は Natural Earth（パブリックドメイン）を正距円筒の画像にして球に貼る（public/wx/earth.png、git外）。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, delayRender, continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {SceneLint} from '../../SceneLint';
import {BgmTrack} from '../../Bgm';
import {ZSANS} from '../../zfonts';
import {RBox, Shade} from '../../SoftKit';
import {AiNet2} from '../../AiNet2';
import {Person2} from '../../Person2';
import {Desk, OfficeChair, Plant} from '../../RoomKit';
import {DesktopPC} from '../../InfraKit';
import {CharLine, Line, cueOf} from '../cue';

export const FPS = 30;
const cl = (v: number) => THREE.MathUtils.clamp(v, 0, 1);
const ip = (t: number, a: number[], b: number[]) => interpolate(t, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const sm = (x: number) => Easing.inOut(Easing.cubic)(cl(x));
const eo = (x: number) => Easing.out(Easing.cubic)(cl(x));
type V3 = [number, number, number];
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// 地球の模型
const GC: V3 = [0, 2.05, 0]; // 中心
const GR = 1.45; // 半径
const FACE = 2.356; // 西太平洋（経度135度）を正面(+z)へ向ける回転
// 緯度・経度 → 球の上の点（three の SphereGeometry の貼り方に合わせる）
const ll = (lat: number, lon: number, r = GR): V3 => {
  const phi = ((lon + 180) / 360) * Math.PI * 2, th = ((90 - lat) / 180) * Math.PI;
  return [-r * Math.cos(phi) * Math.sin(th), r * Math.cos(th), r * Math.sin(phi) * Math.sin(th)];
};

const texCache: Record<string, THREE.Texture> = {};
const useImgTex = (file: string) =>
  useMemo(() => {
    if (texCache[file]) return texCache[file];
    const h = delayRender('tex ' + file);
    const t = new THREE.TextureLoader().load(staticFile(file), () => continueRender(h));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    texCache[file] = t;
    return t;
  }, [file]);
const canvasTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  if (texCache[key]) return texCache[key];
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  texCache[key] = t;
  return t;
};
// 雲の帯（白いぼかしの粒を緯度の帯に並べる。左右はつながるように両端に描く）
const cloudTex = () =>
  canvasTex('wx-cloud', 2048, 1024, (g) => {
    g.clearRect(0, 0, 2048, 1024);
    const bands = [[-55, 0.9], [-40, 0.7], [-8, 0.5], [8, 0.6], [42, 0.9], [55, 0.8]];
    let k = 0;
    for (const [lat, dens] of bands) {
      for (let i = 0; i < 70 * dens; i++, k++) {
        const x = rnd(k) * 2048, y = ((90 - lat) / 180) * 1024 + (rnd(k + 500) - 0.5) * 90;
        const r = 18 + rnd(k + 900) * 46;
        for (const dx of [-2048, 0, 2048]) {
          const gr = g.createRadialGradient(x + dx, y, 0, x + dx, y, r);
          gr.addColorStop(0, 'rgba(255,255,255,0.85)');
          gr.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = gr;
          g.beginPath();
          g.ellipse(x + dx, y, r * 1.8, r, 0, 0, Math.PI * 2);
          g.fill();
        }
      }
    }
  });
// 渦（低気圧の渦巻き）
const swirlTex = (key: string, col: string) =>
  canvasTex(key, 512, 512, (g) => {
    g.clearRect(0, 0, 512, 512);
    g.translate(256, 256);
    for (let arm = 0; arm < 3; arm++) {
      g.beginPath();
      for (let i = 0; i <= 120; i++) {
        const a = (i / 120) * Math.PI * 3.2 + (arm * Math.PI * 2) / 3, r = 14 + i * 1.95;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.strokeStyle = col;
      g.lineWidth = 22;
      g.lineCap = 'round';
      g.globalAlpha = 0.9;
      g.stroke();
    }
    g.globalAlpha = 1;
    g.fillStyle = 'rgba(30,50,90,0.9)';
    g.beginPath();
    g.arc(0, 0, 14, 0, Math.PI * 2);
    g.fill();
  });
// 世界の中に立つ光の板（文字は大きく）
const panelTex = (text: string, sub: string, accent: string) =>
  canvasTex('wx-p-' + text + sub + accent, 1024, 512, (g) => {
    g.clearRect(0, 0, 1024, 512);
    g.fillStyle = 'rgba(14,32,64,0.78)';
    g.beginPath();
    g.roundRect(8, 8, 1008, 496, 48);
    g.fill();
    g.strokeStyle = accent;
    g.lineWidth = 10;
    g.stroke();
    g.textAlign = 'center';
    g.fillStyle = '#ffffff';
    g.font = `900 ${sub ? 210 : 230}px ${ZSANS}`;
    g.fillText(text, 512, sub ? 270 : 330);
    if (sub) {
      g.font = `800 84px ${ZSANS}`;
      g.fillStyle = accent;
      g.fillText(sub, 512, 420);
    }
  });

const Cam: React.FC<{pos: V3; look: V3; fov: number}> = ({pos, look, fov}) => {
  const {camera} = useThree();
  camera.position.set(...pos);
  camera.lookAt(new THREE.Vector3(...look));
  const pc = camera as THREE.PerspectiveCamera;
  pc.fov = fov;
  pc.near = 0.02;
  pc.far = 300;
  pc.updateProjectionMatrix();
  return null;
};
// カメラに向く板
const Board: React.FC<{at: V3; w: number; tex: THREE.Texture; o: number; cam: V3}> = ({at, w, tex, o, cam}) => {
  if (o <= 0.01) return null;
  const yaw = Math.atan2(cam[0] - at[0], cam[2] - at[2]);
  return (
    <mesh position={at} rotation={[0, yaw, 0]} scale={0.85 + 0.15 * eo(o)} userData={{lintSkip: true}}>
      <planeGeometry args={[w, w / 2]} />
      <meshBasicMaterial map={tex} transparent opacity={o} toneMapped={false} depthWrite={false} />
    </mesh>
  );
};

// 観測室（丸い部屋・窓の帯・壁の画面・机）
const Room: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} userData={{lintSkip: true}}>
      <circleGeometry args={[11, 64]} />
      <meshStandardMaterial color="#dfe6ee" roughness={0.9} />
    </mesh>
    {/* 床の同心円の線（観測室らしさ） */}
    {[2.4, 4.2].map((r) => (
      <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} userData={{lintSkip: true}}>
        <ringGeometry args={[r, r + 0.05, 96]} />
        <meshBasicMaterial color="#9fb6cc" />
      </mesh>
    ))}
    {/* 奥の丸い壁 */}
    <mesh position={[0, 2.4, 0]} userData={{lintSkip: true}}>
      <cylinderGeometry args={[9, 9, 4.8, 64, 1, true, Math.PI * 0.55, Math.PI * 0.9]} />
      <meshStandardMaterial color="#cbd8e6" roughness={0.95} side={THREE.BackSide} />
    </mesh>
    {/* 窓の帯（外は明るい空） */}
    {Array.from({length: 9}, (_, i) => {
      const a = Math.PI * 0.6 + i * 0.1 * Math.PI;
      return (
        <mesh key={i} position={[Math.sin(a) * 8.95, 3.3, Math.cos(a) * 8.95]} rotation={[0, a + Math.PI, 0]} userData={{lintSkip: true}}>
          <planeGeometry args={[2.2, 1.5]} />
          <meshBasicMaterial color="#bfe0ff" toneMapped={false} />
        </mesh>
      );
    })}
    {/* 壁の画面（観測の帯グラフ） */}
    {[-0.32, 0, 0.32].map((d, i) => {
      const a = Math.PI + d;
      return (
        <group key={i} position={[Math.sin(a) * 8.9, 1.55, Math.cos(a) * 8.9]} rotation={[0, a + Math.PI, 0]}>
          <mesh userData={{lintSkip: true}}>
            <planeGeometry args={[2.4, 1.1]} />
            <meshBasicMaterial color="#1d3557" toneMapped={false} />
          </mesh>
          {Array.from({length: 10}, (_, k) => (
            <mesh key={k} position={[-1.0 + k * 0.22, -0.4 + (0.15 + rnd(k + i * 9) * 0.6) / 2, 0.01]} userData={{lintSkip: true}}>
              <planeGeometry args={[0.13, 0.15 + rnd(k + i * 9) * 0.6]} />
              <meshBasicMaterial color={['#7fd1ff', '#ffd166', '#9be7a0'][i]} toneMapped={false} />
            </mesh>
          ))}
        </group>
      );
    })}
    {/* 台座 */}
    <mesh position={[0, 0.2, 0]}>
      <cylinderGeometry args={[0.95, 1.1, 0.4, 48]} />
      <meshStandardMaterial color="#e9eef4" roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.405, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
      <ringGeometry args={[0.55, 0.9, 48]} />
      <meshBasicMaterial color="#7fc4ff" toneMapped={false} />
    </mesh>
    <mesh position={[0, 0.5, 0]}>
      <cylinderGeometry args={[0.08, 0.12, 0.2, 16]} />
      <meshStandardMaterial color="#b8c4d2" metalness={0.4} roughness={0.4} />
    </mesh>
    <Shade w={2.6} d={2.6} at={[0, 0, 0]} round o={0.2} />
    {/* 研究者の机と、奥の同僚の机 */}
    <Desk at={[-3.4, 0, 2.1]} rotY={2.4} w={1.4} d={0.7} />
    <DesktopPC at={[-3.5, 0.795, 2.05]} rotY={2.4} on={1} />
    <Desk at={[3.4, 0, -1.6]} rotY={-0.9} w={1.6} d={0.75} />
    <DesktopPC at={[3.5, 0.795, -1.75]} rotY={-0.9} on={1} accent="#ffd166" />
    <Person2 at={[3.05, 0, -0.95]} rotY={-0.9 + Math.PI} s={1} pose="typing" outfit="labcoat" hairStyle="bun" hair="#3a2a20" face="focus" t={0} />
    <Plant at={[-5.2, 0, -2.4]} s={1.3} seed={2} />
    <Plant at={[5.6, 0, 1.6]} s={1.2} seed={5} />
  </group>
);

const TRACKS = 51;
// 台風の進路（北西へ進んでから北東へ曲がる。先へ行くほど少しずつ広がる）
const trackPts = (i: number): V3[] => {
  const v1 = (rnd(i * 3 + 1) - 0.5) * 2, v2 = (rnd(i * 7 + 2) - 0.5) * 2;
  const pts: V3[] = [];
  for (let k = 0; k <= 40; k++) {
    const s = k / 40;
    const lat = 15 + s * 26 + v2 * 7 * s * s;
    const lon = 138 - 10 * s + 34 * s * s + v1 * 14 * s * s;
    pts.push(ll(lat, lon, GR + 0.018));
  }
  return pts;
};

export const WX: React.FC<{lines: Line[]; chars: CharLine[]; total: number; lint?: boolean}> = ({lines, chars, total, lint}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = f / FPS;
  const C = cueOf(chars);
  const L3 = lines[2] ?? {start: 999, dur: 1, text: ''};
  const k6 = C(3, '6時間'), kFut = C(3, '未来'), kCloud = C(3, '雲'), kVort = C(3, '渦'), kTy = C(3, '台風'), k51 = C(3, '51本'), kExt = C(3, '伸び');
  const earth = useImgTex('wx/earth.png');
  const clouds = cloudTex();
  const swirlW = swirlTex('wx-sw', 'rgba(255,255,255,1)');
  const swirlT = swirlTex('wx-ty', 'rgba(255,236,214,1)');
  const tubes = useMemo(
    () =>
      Array.from({length: TRACKS}, (_, i) => {
        const curve = new THREE.CatmullRomCurve3(trackPts(i).map((p) => new THREE.Vector3(...p)));
        return new THREE.TubeGeometry(curve, 60, i === 25 ? 0.014 : 0.008, 6, false);
      }),
    [],
  );

  // 地球の回り（「未来」から回り始め、「雲」の前に止める）
  const rotY = FACE - 0.55 + 0.55 * eo(ip(t, [kFut, kCloud - 0.6], [0, 1]));
  const cloudOn = ip(t, [kCloud, kCloud + 0.5], [0.15, 0.9]);
  // 「渦」の前後は雲の流れを止める（語の直前に画を動かさない）
  const cloudDrift = Math.max(0, Math.min(t, kVort - 0.6) - kCloud) * 0.06;
  const vort = eo(ip(t, [kVort, kVort + 0.6], [0, 1]));
  const ty = eo(ip(t, [kTy, kTy + 0.8], [0, 1]));
  const grow = eo(ip(t, [k51, k51 + 0.6], [0, 1])) * 0.62 + eo(ip(t, [kExt, kExt + 0.7], [0, 1])) * 0.38;
  // 時間の板：+6時間 から +10日 まで（「未来」から「台風」の少し後まで数える）
  // 「渦」「台風」の前は数えるのを止め、台風が出たあとに +10日 まで進める
  const steps = Math.floor(1 + ip(t, [kFut, kCloud - 0.6], [0, 19]) + ip(t, [kTy + 0.3, kTy + 1.1], [0, 20]));
  const hrs = steps * 6;
  const clock = hrs < 24 ? `+${hrs}時間` : `+${Math.floor(hrs / 24)}日`;

  // アカツキ：研究者の机から模型の真上へ（頼まれて動く。6時間の語の前に着く）
  const aiP = lerp3([-2.4, 2.1, 1.4], [0.0, 4.0, 0.2], sm(ip(t, [L3.start - 1.2, k6 - 0.8], [0, 1])));
  // カメラ：全景（研究者・模型・アカツキ）→「台風」の0.8秒後から台風へ寄る（51本の0.5秒前に止める）
  const push = sm(ip(t, [kTy + 0.8, k51 - 0.8], [0, 1]));
  const tyW = ((): V3 => {
    const p = ll(15, 138, GR);
    const c = Math.cos(rotY), s = Math.sin(rotY);
    return [GC[0] + p[0] * c + p[2] * s, GC[1] + p[1], GC[2] - p[0] * s + p[2] * c];
  })();
  const pos = lerp3([-0.6, 3.1, 8.4], [0.9, 3.0, 5.0], push);
  const look = lerp3([-0.5, 2.1, 0], [tyW[0] * 0.6, tyW[1] + 0.35, tyW[2] * 0.5], push);
  const fov = 40;

  const pressure: [number, number, number][] = [[48, 170, 0.32], [52, -35, 0.3], [-48, 70, 0.34], [-50, -120, 0.3], [40, 120, 0.22]];

  return (
    <AbsoluteFill style={{background: '#cbd8e6'}}>
      <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} camera={{fov: 40, near: 0.02, far: 300, position: [0, 3, 8]}}>
        <Cam pos={pos} look={look} fov={fov} />
        <color attach="background" args={['#cbd8e6']} />
        <hemisphereLight args={['#f4f8ff', '#b9a998', 1.0]} />
        <directionalLight position={[-5, 9, 7]} intensity={1.2} color="#fff4e6" />
        <ambientLight intensity={0.25} />
        <pointLight position={[0, 2.2, 2.6]} intensity={3} distance={6} color="#bfe0ff" />
        <Room />
        {/* 研究者：頼んだあと、模型を見上げる → 進路が伸びると指さす */}
        <Person2 at={[-2.7, 0, 1.6]} rotY={2.4} s={1} pose={t > kExt ? 'point' : t > k6 ? 'none' : 'tablet'} outfit="labcoat" hairStyle="bob" hair="#2e2622" face={t > k51 ? 'awe' : 'focus'} t={t} />
        {/* 地球の模型 */}
        <group position={GC} rotation={[0, rotY, 0]}>
          <mesh>
            <sphereGeometry args={[GR, 96, 64]} />
            <meshStandardMaterial map={earth} roughness={0.75} />
          </mesh>
          <mesh rotation={[0, -cloudDrift, 0]} userData={{lintSkip: true}}>
            <sphereGeometry args={[GR + 0.03, 96, 64]} />
            <meshStandardMaterial map={clouds} transparent opacity={cloudOn} depthWrite={false} />
          </mesh>
          {/* 低気圧の渦 */}
          {pressure.map(([la, lo, s], i) => {
            const p = ll(la, lo, GR + 0.045);
            const n = new THREE.Vector3(...p).normalize();
            const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
            const e = new THREE.Euler().setFromQuaternion(q);
            return vort > 0.01 ? (
              <group key={i} position={p} rotation={e}>
                <mesh rotation={[0, 0, -(2.2 * eo(ip(t, [kVort, kVort + 1.0], [0, 1])) + 0.12 * Math.max(0, t - kVort)) * (la > 0 ? 1 : -1)]} scale={s * 2.2 * (vort + 0.25 * Math.sin(Math.PI * ip(t, [kVort, kVort + 0.5], [0, 1])))} userData={{lintSkip: true}}>
                  <planeGeometry args={[1, 1]} />
                  <meshBasicMaterial map={swirlW} transparent opacity={vort} depthWrite={false} toneMapped={false} />
                </mesh>
                {t > kVort && t < kVort + 0.8 && (
                  <mesh position={[0, 0, 0.005]} scale={s * (0.6 + 2.6 * eo(ip(t, [kVort, kVort + 0.8], [0, 1])))} userData={{lintSkip: true}}>
                    <ringGeometry args={[0.42, 0.5, 40]} />
                    <meshBasicMaterial color="#ffffff" transparent opacity={0.9 * (1 - ip(t, [kVort, kVort + 0.8], [0, 1]))} depthWrite={false} toneMapped={false} />
                  </mesh>
                )}
              </group>
            ) : null;
          })}
          {/* 台風 */}
          {ty > 0.01 &&
            (() => {
              const p = ll(15, 138, GR + 0.05);
              const n = new THREE.Vector3(...p).normalize();
              const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n));
              return (
                <group position={p} rotation={e}>
                  <mesh rotation={[0, 0, -(3.0 * eo(ip(t, [kTy, kTy + 1.2], [0, 1])) + 0.15 * Math.max(0, t - kTy))]} scale={0.42 * ty * (1 + 0.5 * Math.sin(Math.PI * ip(t, [kTy, kTy + 0.6], [0, 1])))} userData={{lintSkip: true}}>
                    <planeGeometry args={[1, 1]} />
                    <meshBasicMaterial map={swirlT} transparent opacity={0.95} depthWrite={false} toneMapped={false} />
                  </mesh>
                  <mesh position={[0, 0, 0.01]} scale={ty * (1 + 0.3 * Math.sin(Math.PI * ip(t, [kTy, kTy + 0.6], [0, 1])))} userData={{lintSkip: true}}>
                    <ringGeometry args={[0.25, 0.27, 48]} />
                    <meshBasicMaterial color="#ff8a3c" transparent opacity={0.9} toneMapped={false} />
                  </mesh>
                  {t > kTy && t < kTy + 0.9 && (
                    <mesh position={[0, 0, 0.012]} scale={0.6 + 3.4 * eo(ip(t, [kTy, kTy + 0.9], [0, 1]))} userData={{lintSkip: true}}>
                      <ringGeometry args={[0.2, 0.26, 48]} />
                      <meshBasicMaterial color="#ff8a3c" transparent opacity={0.95 * (1 - ip(t, [kTy, kTy + 0.9], [0, 1]))} depthWrite={false} toneMapped={false} />
                    </mesh>
                  )}
                </group>
              );
            })()}
          {/* 51本の進路 */}
          {grow > 0.001 &&
            tubes.map((g, i) => {
              const cnt = g.index ? g.index.count : 0;
              const lead = Math.min(1, grow * (0.9 + 0.2 * rnd(i + 70)));
              g.setDrawRange(0, Math.floor((cnt * lead) / 6) * 6);
              return (
                <mesh key={i} geometry={g} userData={{lintSkip: true}}>
                  <meshBasicMaterial color={i === 25 ? '#ff8a3c' : '#ffffff'} transparent opacity={i === 25 ? 1 : 0.55 + 0.45 * Math.sin(Math.PI * ip(t, [kExt, kExt + 0.7], [0, 1]))} toneMapped={false} />
                </mesh>
              );
            })}
        </group>
        {/* アカツキ（地球規模の計算をするAI）。計算中は光が強まる */}
        <group position={aiP} userData={{float: true}}>
          <AiNet2 f={f} s={0.32} col="#3f7cff" power={t > k6 ? 1 : 0.6} />
        </group>
        {/* 計算の光：アカツキから模型へ降りる筋（6時間の語で現れる） */}
        {t > k6 && (
          <mesh position={[0, 3.2, 0.15]} userData={{lintSkip: true}}>
            <cylinderGeometry args={[0.04, 0.5, 1.2, 24, 1, true]} />
            <meshBasicMaterial color="#7fb8ff" transparent opacity={0.28 * ip(t, [k6, k6 + 0.3], [0, 1])} toneMapped={false} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        )}
        {/* 世界の中の大きな板：時間 → 51本 */}
        <Board at={[1.9, 3.6, 1.0]} w={2.3} tex={panelTex(t < k6 ? '+0時間' : clock, '先の空', '#7fc4ff')} o={ip(t, [k6, k6 + 0.3], [0, 1]) * (1 - ip(t, [kTy + 1.3, kTy + 1.6], [0, 1]))} cam={pos} />
        <Board at={[tyW[0] - 1.25, tyW[1] + 0.75, tyW[2] + 0.25]} w={1.5} tex={panelTex('51本', '少しずつ違う進路', '#ffb347')} o={ip(t, [k51, k51 + 0.3], [0, 1])} cam={pos} />
        {lint ? <SceneLint s={f} tag={'3D 観測室'} /> : null}
      </ThreeCanvas>
      {t >= L3.start - 0.2 && t < L3.start + L3.dur + 0.3 && (
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 56, textAlign: 'center'}}>
          <span style={{display: 'inline-block', maxWidth: 1600, fontFamily: ZSANS, fontWeight: 900, fontSize: 50, color: '#fff', WebkitTextStroke: '10px #15151c', paintOrder: 'stroke fill', lineHeight: 1.35, whiteSpace: 'pre-wrap'}}>
            {(() => {
              const sents = L3.text.split(/(?<=。)/).filter((x) => x.trim());
              const ch = chars[2];
              let pos2 = 0, cur = sents[0];
              for (const s of sents) {
                if (ch && t >= ch.t[pos2] - 0.1) cur = s;
                pos2 += s.length;
              }
              return cur;
            })()}
          </span>
        </div>
      )}
      {lines.map((ln, i) => (
        <Sequence key={i} from={Math.round(ln.start * FPS)} layout="none">
          <Audio src={staticFile(`wx/${String(i + 1).padStart(3, '0')}.wav`)} />
        </Sequence>
      ))}
      <BgmTrack totalFrames={total} src="wx/bgm.m4a" />
    </AbsoluteFill>
  );
};
