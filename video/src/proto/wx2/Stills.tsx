// 再設計の代表の静止画3枚（コマ0=冒頭の台風と研究者／1=観測室の見せ場／2=海岸の町の着地）。映像はまだ作らない。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, staticFile, delayRender, continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {ZSANS} from '../../zfonts';
import {AiNet2} from '../../AiNet2';
import {Person2} from '../../Person2';
import {Cam, GC, GR, FACE, ll, useImgTex, canvasTex, trackPts, TRACKS, rnd, V3} from '../wx/WX';
import {House} from '../../TownKit';
import {PS2, Room2, Outside, globeCloudTex, typhoonTex, Sandbags, Boards, Arrow, Sign, TOWN_C} from './Art';

export const tangent = (p: V3, up = new THREE.Vector3(0, 0, 1)) => new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(up, new THREE.Vector3(...p).normalize()));

// 世界の中に立つ大きな光の板
export const bigTex = (text: string, sub: string, accent: string) =>
  canvasTex('wx2-big' + text + sub, 1024, 512, (g) => {
    g.fillStyle = 'rgba(14,24,40,0.88)';
    g.beginPath();
    g.roundRect(8, 8, 1008, 496, 40);
    g.fill();
    g.strokeStyle = accent;
    g.lineWidth = 10;
    g.stroke();
    g.textAlign = 'center';
    g.fillStyle = '#ffffff';
    g.font = `900 210px ${ZSANS}`;
    g.fillText(text, 512, 270);
    g.fillStyle = accent;
    g.font = `800 72px ${ZSANS}`;
    g.fillText(sub, 512, 420);
  });
export const Board: React.FC<{at: V3; w: number; tex: THREE.Texture; cam: V3}> = ({at, w, tex, cam}) => (
  <mesh position={at} rotation={[0, Math.atan2(cam[0] - at[0], cam[2] - at[2]), 0]} userData={{lintSkip: true}}>
    <planeGeometry args={[w, w / 2]} />
    <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} />
  </mesh>
);

export const Typhoon3D: React.FC<{lat: number; lon: number; s: number}> = ({lat, lon, s}) => {
  const tex = typhoonTex();
  const p = ll(lat, lon, GR + 0.02);
  return (
    <group position={p} rotation={tangent(p)}>
      {[0, 1, 2].map((k) => (
        <mesh key={k} position={[0, 0, 0.012 + k * 0.016]} rotation={[0, 0, k * 0.5]} scale={s * (1 - k * 0.22)} userData={{lintSkip: true}}>
          <planeGeometry args={[1, 1]} />
          <meshLambertMaterial map={tex} transparent opacity={k === 0 ? 1 : 0.7} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

// 字幕は台本（git外の public/wx2/timeline.json）から取る：[行, 文の番号]
const SUB_AT: [number, number][] = [[0, 1], [3, 2], [5, 2]];
const useSubs = () => {
  const [subs, setSubs] = React.useState<string[]>(['', '', '']);
  const [h] = React.useState(() => delayRender('wx2 timeline'));
  React.useEffect(() => {
    fetch(staticFile('wx2/timeline.json'))
      .then((r) => r.json())
      .then((tl) => {
        setSubs(SUB_AT.map(([l, k]) => (tl.lines[l].text.split(/(?<=。)/)[k] || '').trim()));
        continueRender(h);
      })
      .catch(() => continueRender(h));
  }, []);
  return subs;
};

export const WX2S: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const shot = Math.min(2, f);
  const SUB = useSubs();
  const earth = useImgTex('wx/earth.png');
  const clouds = globeCloudTex();
  const tubes = useMemo(() => Array.from({length: TRACKS}, (_, i) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trackPts(i).map((p) => new THREE.Vector3(...p))), 60, 0.009, 6, false)), []);
  // 不確かさの帯（51本の外側を結ぶ）
  const fan = useMemo(() => {
    const L = trackPts(-1, -1.4), Rr = trackPts(-1, 1.4);
    const pos: number[] = [];
    for (let k = 0; k < L.length - 1; k++) {
      const a = L[k], b = Rr[k], c = L[k + 1], d = Rr[k + 1];
      pos.push(...a, ...b, ...c, ...b, ...d, ...c);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    return g;
  }, []);
  // 衛星の画面（台風の渦）
  const sat = canvasTex('wx2-sat', 768, 432, (g) => {
    g.fillStyle = '#0d1b2e';
    g.fillRect(0, 0, 768, 432);
    g.fillStyle = '#2f4a38';
    g.beginPath();
    g.ellipse(640, 90, 200, 120, 0.4, 0, Math.PI * 2);
    g.fill();
    const img = (typhoonTex() as THREE.CanvasTexture).image as HTMLCanvasElement;
    g.drawImage(img, 230, 80, 300, 300);
    g.fillStyle = '#9fe0ff';
    g.font = `800 34px ${ZSANS}`;
    g.fillText('衛星', 24, 48);
  });

  const cams: {pos: V3; look: V3; fov: number}[] = [
    {pos: [0.35, 1.75, -4.0], look: [-1.9, 1.6, -9.4], fov: 44},
    {pos: [3.0, 2.5, 6.9], look: [-0.3, 2.35, -0.6], fov: 40},
    {pos: [50.2, -3.3, -30.6], look: [40.5, -4.6, -41.5], fov: 46},
  ];
  const {pos, look, fov} = cams[shot];
  const warm = shot === 2 ? 1 : 0;

  return (
    <AbsoluteFill style={{background: '#8d9aab'}}>
      <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} camera={{fov: 40, near: 0.05, far: 600, position: [0, 3, 8]}}>
        <Cam pos={pos} look={look} fov={fov} />
        {shot === 0 && (
          <>
            <hemisphereLight args={['#cdd8e6', '#6f6a62', 0.85]} />
            <directionalLight position={[-6, 8, -14]} intensity={0.9} color="#d6e2f2" />
            <ambientLight intensity={0.3} />
            <pointLight position={[-2.2, 1.7, -6.4]} intensity={2.2} distance={5} color="#9ccfff" />
          </>
        )}
        {shot === 1 && (
          <>
            <hemisphereLight args={['#f1f6ff', '#9c9286', 1.0]} />
            <directionalLight position={[-5, 9, 7]} intensity={1.15} color="#fff1e0" />
            <ambientLight intensity={0.25} />
            <pointLight position={[0, 2.3, 2.4]} intensity={3} distance={6} color="#bfe0ff" />
          </>
        )}
        {shot === 2 && (
          <>
            <hemisphereLight args={['#c7cfdc', '#7d6c58', 0.75]} />
            <directionalLight position={[30, 14, 40]} intensity={1.7} color="#ffcf96" />
            <ambientLight intensity={0.25} />
          </>
        )}
        <Outside warm={warm} lit={shot === 2 ? 1 : 0.4} cam={pos} people={shot === 2 ? <TownPeople /> : null} />
        <Room2 scr={1} ped={shot === 1 ? 1 : 0.3} satTex={sat} />
        {/* 地球の模型 */}
        <group position={GC} rotation={[0, FACE, 0]}>
          <mesh>
            <sphereGeometry args={[GR, 96, 64]} />
            <meshStandardMaterial map={earth} roughness={0.75} color={shot === 1 ? '#ffffff' : '#8796a6'} />
          </mesh>
          <mesh userData={{lintSkip: true}}>
            <sphereGeometry args={[GR + 0.012, 96, 64]} />
            <meshStandardMaterial map={clouds} transparent depthWrite={false} roughness={0.9} />
          </mesh>
          <Typhoon3D lat={16} lon={137} s={0.46} />
          {shot === 1 && (
            <mesh geometry={fan} userData={{lintSkip: true}}>
              <meshBasicMaterial color="#ffb347" transparent opacity={0.4} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
            </mesh>
          )}
          {shot === 1 &&
            tubes.map((g, i) => (
              <mesh key={i} geometry={g} userData={{lintSkip: true}}>
                <meshBasicMaterial color={i % 9 === 0 ? '#ffb347' : '#ffffff'} transparent opacity={0.75} toneMapped={false} />
              </mesh>
            ))}
        </group>
        {shot === 1 && <Board at={[-1.55, 3.85, 0.9]} w={1.6} tex={bigTex('51通り', '条件を少しずつ変えて', '#ffb347')} cam={pos} />}
        {/* アカツキ */}
        {shot === 1 && (
          <group position={[1.15, 4.0, 0.5]}>
            <AiNet2 f={shot === 1 ? 40 : 10} s={shot === 1 ? 0.62 : 0.38} col="#2f6dff" power={shot === 1 ? 1 : 0.35} />
            <mesh userData={{lintSkip: true}}>
              <sphereGeometry args={[shot === 1 ? 0.74 : 0.45, 32, 24]} />
              <meshBasicMaterial color="#6fa0ff" transparent opacity={0.2} depthWrite={false} toneMapped={false} />
            </mesh>
          </group>
        )}
        {shot === 1 && (
          <mesh position={[0.6, 3.45, 0.3]} rotation={[0, 0, 0.5]} userData={{lintSkip: true}}>
            <cylinderGeometry args={[0.12, 0.5, 0.6, 24, 1, true]} />
            <meshBasicMaterial color="#7fb8ff" transparent opacity={0.22} toneMapped={false} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        )}
        {/* 研究者 */}
        {shot === 0 && <Person2 at={[-1.55, 0, -7.15]} rotY={0.3} s={PS2} pose="tablet" outfit="labcoat" hairStyle="bob" hair="#4a362b" face="worried" t={2} />}
        {shot === 0 && <Person2 at={[-5.8, 0, -3.9]} rotY={2.0} s={PS2} pose="tablet" outfit="labcoat" hairStyle="bun" hair="#5a4030" face="focus" t={2} />}
        {shot === 1 && <Person2 at={[-2.3, 0, 2.0]} rotY={0.6} s={PS2} pose="tablet" outfit="labcoat" hairStyle="bob" hair="#4a362b" face="awe" look={[0.6, 0.5, 0]} t={2} />}
        {shot === 1 && <Person2 at={[3.2, 0, 0.5]} rotY={-0.35} s={PS2} pose="tablet" outfit="labcoat" hairStyle="bun" hair="#5a4030" face="focus" t={2} />}
      </ThreeCanvas>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 56, textAlign: 'center'}}>
        <span style={{display: 'inline-block', maxWidth: 1840, fontFamily: ZSANS, fontWeight: 900, fontSize: 50, color: '#fff', WebkitTextStroke: '10px #15151c', paintOrder: 'stroke fill', lineHeight: 1.35}}>{SUB[shot]}</span>
      </div>
    </AbsoluteFill>
  );
};

// 町の人々：窓に板を打つ・土のうを積む・避難の道を歩く家族
const FHouse: React.FC<{at: V3; wall: string; roof: string; boards?: boolean}> = ({at, wall, roof, boards}) => (
  <group position={at} scale={2.5}>
    <House at={[0, 0, 0]} wall={wall} roof={roof} />
    {boards && [-1, 1].map((q) => <Boards key={q} at={[q * 0.392, 0.575, 0.6]} w={0.3} h={0.3} />)}
  </group>
);
const TownPeople: React.FC = () => {
  const g = -6;
  return (
    <group>
      <FHouse at={[45.8, g, -41.6]} wall="#f2c4a8" roof="#4a6a9a" boards />
      <FHouse at={[40.2, g, -41.6]} wall="#bcd8b4" roof="#b35a4a" />
      <Sandbags at={[45.8, g, -39.65]} n={8} />
      <Sandbags at={[40.2, g, -39.65]} n={5} />
      <Person2 at={[47.0, g, -39.5]} rotY={Math.PI - 0.6} s={2.0} pose="operate" holdR="wrench" outfit="work" hairStyle="short" hair="#3a3230" face="determined" t={2} />
      <Person2 at={[42.6, g, -38.3]} rotY={1.35} s={2.0} pose="carryBox" hold="box" outfit="hoodie" hairStyle="short" hair="#5a4030" face="determined" t={2} cloth="#5a7fb0" />
      <Person2 at={[40.6, g, -38.9]} rotY={1.5} s={1.95} pose="carryBox" hold="box" outfit="apron" hairStyle="pony" hair="#4d3426" face="focus" t={2} cloth="#d98a5a" />
      {/* 避難の道：道に描いた矢印と看板、高台の学校へ歩く家族 */}
      {[32, 35.5, 39, 42.5].map((x, k) => (
        <Arrow key={k} at={[x, g + 0.02, -37.2]} rotY={-Math.PI / 2} s={1.6} />
      ))}
      <Sign at={[38.9, g, -36.2]} rotY={1.0} text="避難所" sub="高台の学校へ →" s={2.0} />
      <Person2 at={[36.4, g, -37.6]} rotY={Math.PI / 2 - 0.2} s={2.0} walk={1} pose="none" outfit="coat" hairStyle="short" hair="#3a3230" face="focus" backpack="#4a6a9a" t={2.1} />
      <Person2 at={[35.3, g, -37.0]} rotY={Math.PI / 2 - 0.2} s={1.35} kid walk={1} pose="none" outfit="tee" hairStyle="twin" hair="#5a4030" face="smile" backpack="#e06a5a" t={2.3} />
      <Person2 at={[34.0, g, -37.7]} rotY={Math.PI / 2 - 0.2} s={1.95} walk={1} pose="none" outfit="cardigan" hairStyle="bob" hair="#4d3426" face="focus" bag t={2.0} />
      <Person2 at={[31.5, g, -37.4]} rotY={Math.PI / 2} s={1.9} old cane walk={0.6} pose="none" outfit="sweater" hairStyle="short" hair="#cfcfcf" face="focus" t={2} />
    </group>
  );
};
