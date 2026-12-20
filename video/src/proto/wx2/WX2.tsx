// 「AIが天気を当てる」物語版の見せ場（2026-12-19）。いま動かすのは4行目の山場だけ：
// 3行目の答えの白い1本 →「でも」で消える →「ヨーロッパの気象機関」→「51通り」で51本が伸びる →「広がる」で不確かさの帯が開く。
// 1本（GraphCast の説明）と51本（ECMWF AIFS ENS）は同じ画面に同時に出さない。字幕と声は git 外の public/wx2/。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {SceneLint} from '../../SceneLint';
import {BgmTrack} from '../../Bgm';
import {ZSANS} from '../../zfonts';
import {AiNet2} from '../../AiNet2';
import {Person2} from '../../Person2';
import {CharLine, Line, cueOf} from '../cue';
import {Cam, GC, GR, FACE, ll, useImgTex, canvasTex, trackPts, TRACKS, rnd, V3} from '../wx/WX';
import {PS2, Room2, Outside, globeCloudTex, typhoonTex} from './Art';
import {bigTex, tangent} from './Stills';

export const FPS = 30;
const cl = (v: number) => THREE.MathUtils.clamp(v, 0, 1);
const ip = (t: number, a: number[], b: number[]) => interpolate(t, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const eo = (x: number) => Easing.out(Easing.cubic)(cl(x));
const sm = (x: number) => Easing.inOut(Easing.cubic)(cl(x));
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const bump = (t: number, k: number, d = 0.5) => Math.sin(Math.PI * ip(t, [k, k + d], [0, 1]));

// 語の前後はカメラを止める：動いてよい窓（語の0.8秒後〜次の語の0.5秒前）だけ進む「時計」
const moveClock = (t: number, keys: number[], from: number, to: number) => {
  let done = 0, total = 0;
  const ws: [number, number][] = [];
  const ks = [from - 0.8, ...keys, to + 0.5];
  for (let i = 0; i < ks.length - 1; i++) {
    const a = ks[i] + 0.8, b = ks[i + 1] - 0.5;
    if (b > a) ws.push([a, b]);
  }
  for (const [a, b] of ws) {
    total += b - a;
    done += Math.max(0, Math.min(t, b) - a);
  }
  return total > 0 ? done / total : 0;
};

export const WX2: React.FC<{lines: Line[]; chars: CharLine[]; total: number; lint?: boolean}> = ({lines, chars, total, lint}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = f / FPS;
  const cue = cueOf(chars);
  const kRoad = cue(3, '一本の道'), kDemo = cue(4, 'でも'), kIppon = cue(4, '一本では'), kEu = cue(4, 'ヨーロッパ');
  const k51 = cue(4, '51通り'), kHiro = cue(4, '広がる'), kFu = cue(4, '不確か');

  const earth = useImgTex('wx/earth.png');
  const clouds = globeCloudTex();
  const tubes = useMemo(() => Array.from({length: TRACKS}, (_, i) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trackPts(i).map((p) => new THREE.Vector3(...p))), 60, 0.009, 6, false)), []);
  const one = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trackPts(0, 0).map((p) => new THREE.Vector3(...p))), 80, 0.02, 8, false), []);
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
  const sat = canvasTex('wx2-sat-anim', 768, 432, (g) => {
    g.fillStyle = '#0d1b2e';
    g.fillRect(0, 0, 768, 432);
    g.fillStyle = '#9fe0ff';
    g.font = `800 34px ${ZSANS}`;
    g.fillText('衛星', 24, 48);
  });

  // ---- カメラ ----
  // A（白い1本〜ヨーロッパ）：模型と研究者・窓の外の台風を入れた中くらいの画。語の間だけ少し寄る
  // B（51通りから）：模型の進路に寄った画。語の間だけさらに寄る
  const shotB = t >= k51;
  const mA = sm(moveClock(t, [kDemo, kIppon, kEu], kRoad, k51));
  const mB = sm(moveClock(t, [kHiro, kFu], k51, kFu + 1.6));
  const pos: V3 = shotB ? lerp3([0.95, 3.25, 4.4], [0.75, 3.25, 3.9], mB) : lerp3([2.3, 2.55, 5.9], [1.95, 2.55, 5.2], mA);
  const look: V3 = shotB ? lerp3([-0.45, 2.95, 0.3], [-0.5, 3.0, 0.4], mB) : lerp3([-0.6, 2.45, -0.4], [-0.6, 2.5, -0.3], mA);
  // 語の瞬間に主役へ「拍」：広がる・不確かで一段ずつ寄る（戻らない）
  const fov = 40 - 2.5 * eo(ip(t, [kHiro, kHiro + 0.4], [0, 1])) - 2 * eo(ip(t, [kFu, kFu + 0.4], [0, 1]));

  // ---- 物の状態 ----
  const oneO = t < kDemo ? 1 : 1 - ip(t, [kDemo, kDemo + 0.45], [0, 1]);
  const grow = ip(t, [k51, k51 + 1.1], [0, 1]);
  const fanO = 0.55 * ip(t, [kHiro, kHiro + 0.4], [0, 1]);
  const euO = ip(t, [kEu, kEu + 0.3], [0, 1]) * (1 - ip(t, [k51 - 0.05, k51 + 0.15], [0, 1]));
  const n51O = ip(t, [k51, k51 + 0.3], [0, 1]) * (1 - ip(t, [kFu, kFu + 0.35], [0, 1]));
  const tySpin = 0.25 * t;

  return (
    <AbsoluteFill style={{background: '#8d9aab'}}>
      <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} camera={{fov: 40, near: 0.05, far: 600, position: [0, 3, 8]}}>
        <Cam pos={pos} look={look} fov={fov} />
        <hemisphereLight args={['#f1f6ff', '#9c9286', 1.0]} />
        <directionalLight position={[-5, 9, 7]} intensity={1.15} color="#fff1e0" />
        <ambientLight intensity={0.25} />
        <pointLight position={[0, 2.3, 2.4]} intensity={3} distance={6} color="#bfe0ff" />
        <Outside warm={0} lit={0.4} cam={pos} />
        <Room2 scr={1} ped={1} satTex={sat} />
        {/* 地球の模型：雲の筋と台風。進路は台風の位置から伸びる */}
        <group position={GC} rotation={[0, FACE, 0]}>
          <mesh>
            <sphereGeometry args={[GR, 96, 64]} />
            <meshStandardMaterial map={earth} roughness={0.75} />
          </mesh>
          <mesh userData={{lintSkip: true}}>
            <sphereGeometry args={[GR + 0.012, 96, 64]} />
            <meshStandardMaterial map={clouds} transparent depthWrite={false} roughness={0.9} />
          </mesh>
          <TyOnGlobe spin={tySpin} pulse={bump(t, kIppon, 0.6) + 0.6 * bump(t, k51, 0.5)} />
          {/* 「一本では」：台風のまわりに広がる輪 */}
          {t > kIppon && t < kIppon + 0.8 && (
            <mesh position={ll(16, 137, GR + 0.05)} rotation={tangent(ll(16, 137, GR + 0.05))} scale={0.5 + 2.4 * eo(ip(t, [kIppon, kIppon + 0.8], [0, 1]))} userData={{lintSkip: true}}>
              <ringGeometry args={[0.2, 0.25, 48]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.95 * (1 - ip(t, [kIppon, kIppon + 0.8], [0, 1]))} depthWrite={false} toneMapped={false} />
            </mesh>
          )}
          {/* 3行目の答え：白い1本の道（「でも」で消える） */}
          {oneO > 0.01 && (
            <mesh geometry={one} userData={{lintSkip: true}}>
              <meshBasicMaterial color="#ffffff" transparent opacity={oneO} toneMapped={false} />
            </mesh>
          )}
          {/* 51通り：同時に伸びる */}
          {grow > 0.001 &&
            tubes.map((g, i) => {
              const cnt = g.index ? g.index.count : 0;
              const lead = Math.min(1, grow * (0.9 + 0.2 * rnd(i + 70)));
              g.setDrawRange(0, Math.floor((cnt * lead) / 6) * 6);
              return (
                <mesh key={i} geometry={g} userData={{lintSkip: true}}>
                  <meshBasicMaterial color={i % 9 === 0 ? '#ffb347' : '#ffffff'} transparent opacity={0.6 + 0.4 * bump(t, kHiro, 0.7)} toneMapped={false} />
                </mesh>
              );
            })}
          {fanO > 0.01 && (
            <mesh geometry={fan} scale={1 + 0.004 * bump(t, kFu, 0.6)} userData={{lintSkip: true}}>
              <meshBasicMaterial color="#ffb347" transparent opacity={fanO + 0.25 * bump(t, kFu, 0.6)} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
            </mesh>
          )}
        </group>
        {/* 世界の中の大きな板 */}
        {euO > 0.01 && <BoardO at={[-1.95, 3.55, 1.0]} w={2.2} tex={bigTex2('ヨーロッパの気象機関', '2025年から 毎日運用', '#7fc4ff')} cam={pos} o={euO} bump={bump(t, kEu, 0.4)} />}
        {n51O > 0.01 && <BoardO at={t >= k51 ? [-0.95, 3.62, 2.05] : [-1.95, 4.05, 1.25]} w={t >= k51 ? 0.95 : 1.5} tex={bigTex('51通り', '条件を少しずつ変えて', '#ffb347')} cam={pos} o={n51O} bump={bump(t, k51, 0.4)} />}
        {/* アカツキ：模型の上で計算の光を降ろす */}
        <group position={[1.15, 4.0, 0.5]} userData={{float: true}}>
          <AiNet2 f={f} s={0.62 * (1 + 0.15 * bump(t, k51, 0.5))} col="#2f6dff" power={1} />
          <mesh userData={{lintSkip: true}}>
            <sphereGeometry args={[0.74, 32, 24]} />
            <meshBasicMaterial color="#6fa0ff" transparent opacity={0.2 + 0.2 * bump(t, k51, 0.5)} depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
        <mesh position={[0.6, 3.45, 0.3]} rotation={[0, 0, 0.5]} userData={{lintSkip: true}}>
          <cylinderGeometry args={[0.12, 0.5, 0.6, 24, 1, true]} />
          <meshBasicMaterial color="#7fb8ff" transparent opacity={0.22} toneMapped={false} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        {/* 研究者：見上げる →「51通り」で指さす →「不確か」で顔が曇る。同僚はタブレットで確かめる */}
        <Person2 at={[-2.3, 0, 2.0]} rotY={0.6} s={PS2} pose={t > k51 + 0.2 ? 'point' : 'tablet'} outfit="labcoat" hairStyle="bob" hair="#4a362b" face={t > kFu ? 'worried' : t > k51 ? 'awe' : 'focus'} t={t} />
        <Person2 at={[3.2, 0, 0.5]} rotY={-0.35} s={PS2} pose="tablet" outfit="labcoat" hairStyle="bun" hair="#5a4030" face="focus" t={t} />
        {lint ? <SceneLint s={f} tag={'3D 観測室'} /> : null}
      </ThreeCanvas>
      {lines.map((ln, li) =>
        t >= ln.start - 0.2 && t < ln.start + ln.dur + 0.3 ? (
          <div key={li} style={{position: 'absolute', left: 0, right: 0, bottom: 56, textAlign: 'center'}}>
            <span style={{display: 'inline-block', maxWidth: 1840, fontFamily: ZSANS, fontWeight: 900, fontSize: 50, color: '#fff', WebkitTextStroke: '10px #15151c', paintOrder: 'stroke fill', lineHeight: 1.35, whiteSpace: 'pre-wrap'}}>
              {(() => {
                const sents = ln.text.split(/(?<=。)/).filter((x) => x.trim());
                const ch = chars[li];
                let p2 = 0, cur = sents[0];
                for (const sn of sents) {
                  if (ch && t >= ch.t[p2] - 0.1) cur = sn;
                  p2 += sn.length;
                }
                return cur;
              })()}
            </span>
          </div>
        ) : null,
      )}
      {lines.map((ln, i) => (
        <Sequence key={i} from={Math.round(ln.start * FPS)} layout="none">
          <Audio src={staticFile(`wx2/${String(i + 1).padStart(3, '0')}.wav`)} />
        </Sequence>
      ))}
      <BgmTrack totalFrames={total} src="wx2/bgm.m4a" />
    </AbsoluteFill>
  );
};

// 台風（模型の上）：回りながら、語の瞬間にふくらむ
const TyOnGlobe: React.FC<{spin: number; pulse: number}> = ({spin, pulse}) => {
  const p = ll(16, 137, GR + 0.02);
  return (
    <group position={p} rotation={tangent(p)}>
      <group rotation={[0, 0, -spin]} scale={1 + 0.3 * pulse}>
        <Typhoon3DLocal s={0.46} />
      </group>
    </group>
  );
};
const Typhoon3DLocal: React.FC<{s: number}> = ({s}) => {
  // Stills の Typhoon3D と同じ3枚重ね（球の面に沿った向きの中で回す）
  const tex = typhoonTex();
  return (
    <group>
      {[0, 1, 2].map((k) => (
        <mesh key={k} position={[0, 0, 0.012 + k * 0.016]} rotation={[0, 0, k * 0.5]} scale={s * (1 - k * 0.22)} userData={{lintSkip: true}}>
          <planeGeometry args={[1, 1]} />
          <meshLambertMaterial map={tex} transparent opacity={k === 0 ? 1 : 0.7} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

// 不透明度つきの板（出るときに少しふくらむ）
const BoardO: React.FC<{at: V3; w: number; tex: THREE.Texture; cam: V3; o: number; bump: number}> = ({at, w, tex, cam, o, bump}) => (
  <mesh position={at} rotation={[0, Math.atan2(cam[0] - at[0], cam[2] - at[2]), 0]} scale={(0.85 + 0.15 * eo(o)) * (1 + 0.15 * bump)} userData={{lintSkip: true}}>
    <planeGeometry args={[w, w / 2]} />
    <meshBasicMaterial map={tex} transparent opacity={o} toneMapped={false} depthWrite={false} />
  </mesh>
);
// 長い文字の板（見出しが長いので字を小さめに）
const bigTex2 = (text: string, sub: string, accent: string) =>
  canvasTex('wx2-big2' + text + sub, 1024, 512, (g) => {
    g.fillStyle = 'rgba(14,24,40,0.9)';
    g.beginPath();
    g.roundRect(8, 8, 1008, 496, 40);
    g.fill();
    g.strokeStyle = accent;
    g.lineWidth = 10;
    g.stroke();
    g.textAlign = 'center';
    g.fillStyle = '#ffffff';
    g.font = `900 90px ${ZSANS}`;
    g.fillText(text, 512, 225);
    g.fillStyle = accent;
    g.font = `800 84px ${ZSANS}`;
    g.fillText(sub, 512, 380);
  });
