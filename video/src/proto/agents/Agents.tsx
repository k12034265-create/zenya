// 追加の試し（2026-12-19）「AIの社員証」約25秒。KOHの観察（同じ舞台で状態が進む／3Dの具体＋2Dの数字を重ねる）を検証する。
// 舞台は1つ：断面の見える3階建ての社屋。状況提示→接近→変化（札・通信の壁・回線を切る）→俯瞰して1:8を図解。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {SceneLint} from '../../SceneLint';
import {BgmTrack} from '../../Bgm';
import {ZSANS} from '../../zfonts';
import {RBox, Shade} from '../../SoftKit';
import {AiNet2} from '../../AiNet2';
import {Person2} from '../../Person2';
import {CharLine, Line, cueOf} from '../cue';

export const FPS = 30;
const cl = (v: number) => THREE.MathUtils.clamp(v, 0, 1);
const ip = (t: number, a: number[], b: number[]) => interpolate(t, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const sm = (x: number) => Easing.inOut(Easing.cubic)(cl(x));
const mixc = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), cl(k)).getHexString();
type V3 = [number, number, number];
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];


const Cam: React.FC<{pos: V3; look: V3; fov: number}> = ({pos, look, fov}) => {
  const {camera} = useThree();
  camera.position.set(...pos);
  camera.lookAt(new THREE.Vector3(...look));
  const pc = camera as THREE.PerspectiveCamera;
  pc.fov = fov;
  pc.near = 0.05;
  pc.far = 400;
  pc.updateProjectionMatrix();
  return null;
};

// ---------- 南京錠 ----------
const card: React.CSSProperties = {fontFamily: ZSANS, background: 'rgba(255,255,255,0.95)', borderRadius: 20, boxShadow: '0 8px 24px rgba(20,25,40,0.22)', color: '#1f2633', whiteSpace: 'nowrap'};
const Chip: React.FC<{text?: string; warn?: boolean}> = ({text, warn}) =>
  !text ? null : <div style={{...card, position: 'absolute', left: 44, top: 36, fontSize: 30, fontWeight: 800, padding: '8px 22px', borderRadius: 999, background: warn ? '#ffe3a3' : 'rgba(255,255,255,0.92)', color: warn ? '#6a4a00' : '#1f2633'}}>{text}</div>;
const Big: React.FC<{on: number; side: 'left' | 'right'; label: string; num: string; col: string}> = ({on, side, label, num, col}) =>
  on <= 0 ? null : (
    <div style={{...card, position: 'absolute', [side]: 70, top: 150, opacity: on, transform: `scale(${0.7 + 0.3 * Math.min(1, on * 1.4) + 0.08 * Math.sin(Math.min(1, on) * Math.PI)})`, transformOrigin: side === 'left' ? 'left top' : 'right top', padding: '14px 34px', textAlign: 'center'}}>
      <div style={{fontSize: 30, fontWeight: 800, color: '#3d4a5e'}}>{label}</div>
      <div style={{fontSize: 76, fontWeight: 900, color: col, lineHeight: 1.1}}>{num}</div>
    </div>
  );
const Top: React.FC<{on: number; title: string; sub?: string; src?: string; accent?: string}> = ({on, title, sub, src, accent = '#1f2633'}) =>
  on <= 0 ? null : (
    <div style={{...card, position: 'absolute', left: '50%', top: 40, transform: `translate(-50%, ${(1 - on) * 14}px)`, opacity: on, padding: '16px 40px', textAlign: 'center'}}>
      <div style={{fontSize: 50, fontWeight: 900, color: accent}}>{title}</div>
      {sub && <div style={{fontSize: 32, fontWeight: 700, color: '#3d4a5e', marginTop: 4}}>{sub}</div>}
      {src && <div style={{fontSize: 22, fontWeight: 600, color: '#7a8494', marginTop: 8}}>{src}</div>}
    </div>
  );
const wrap2 = (x: string) => {
  if ([...x].length <= 26) return x;
  const mid = x.length / 2;
  let best = -1;
  for (let i = 0; i < x.length; i++) if (x[i] === '、' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  return best > 0 ? x.slice(0, best + 1) + '\n' + x.slice(best + 1) : x;
};
const subOf = (ln: Line, ch: CharLine | undefined, t: number) => {
  const sents = ln.text.split(/(?<=。)/).filter((x) => x.trim());
  if (!ch || sents.length < 2) return wrap2(ln.text);
  let pos = 0, cur = sents[0];
  for (const s of sents) {
    if (t >= ch.t[pos] - 0.1) cur = s;
    pos += s.length;
  }
  return wrap2(cur);
};
const Sub: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', left: 0, right: 0, bottom: 56, textAlign: 'center'}}>
    <span style={{display: 'inline-block', maxWidth: 1600, fontFamily: ZSANS, fontWeight: 900, fontSize: 50, color: '#fff', WebkitTextStroke: '10px #15151c', paintOrder: 'stroke fill', letterSpacing: 1, lineHeight: 1.35, whiteSpace: 'pre-wrap'}}>{text}</span>
  </div>
);


const FLOOR_H = 2.0, BW = 8.4, BD = 3.6, BASE = 0.5;
const DOT = '#5fb8ff', DOT_OFF = '#9aa3ad', TAG = '#fffdf6', HL = '#ff9a3c';
// 1フロア2人×3階＝6人。1人のそばに8体（人1人にAI約8体＝報告の数の比を絵にしただけ）
const PEOPLE: {x: number; fl: number}[] = [];
for (let fl = 0; fl < 3; fl++) for (const x of [-2.2, 1.8]) PEOPLE.push({x, fl});
const dotsOf = (p: {x: number; fl: number}) =>
  Array.from({length: 8}, (_, j) => [p.x + 0.75 + (j % 4) * 0.42, BASE + p.fl * FLOOR_H + 0.92 + Math.floor(j / 4) * 0.5, -0.2 + ((j % 2) - 0.5) * 0.2] as V3);

const Building: React.FC<{glass: number; trunk: number; flash: number}> = ({glass, trunk, flash}) => (
  <group>
    {/* 台座 */}
    <mesh position={[0, BASE / 2, 0]}>
      <cylinderGeometry args={[7.2, 7.0, BASE, 64]} />
      <meshStandardMaterial color="#e9e2d3" roughness={0.9} />
    </mesh>
    {/* 床3枚＋屋上 */}
    {[0, 1, 2, 3].map((i) => (
      <RBox key={'fl' + i} w={BW} h={0.14} d={BD} r={0.05} at={[0, BASE + i * FLOOR_H, -0.4]} color={i === 3 ? '#cfd8e3' : '#f4efe6'} shadow={false} />
    ))}
    {/* 奥の壁・横の壁 */}
    <RBox w={BW} h={FLOOR_H * 3} d={0.14} r={0.04} at={[0, BASE, -2.2]} color="#dfe7ef" shadow={false} />
    <RBox w={0.14} h={FLOOR_H * 3} d={BD} r={0.04} at={[-BW / 2 + 0.07, BASE, -0.4]} color="#d3dde8" shadow={false} />
    <RBox w={0.14} h={FLOOR_H * 3} d={BD} r={0.04} at={[BW / 2 - 0.07, BASE, -0.4]} color="#d3dde8" shadow={false} />
    {/* 机 */}
    {PEOPLE.map((p, i) => (
      <RBox key={'dk' + i} w={0.8} h={0.42} d={0.5} r={0.05} at={[p.x + 0.2, BASE + p.fl * FLOOR_H + 0.14, -1.2]} color="#c9a57a" shadow={false} />
    ))}
    {/* 回線の幹（右の壁ぞい）：切ると暗くなる */}
    <mesh position={[BW / 2 - 0.35, BASE + FLOOR_H * 1.5, -1.9]}>
      <cylinderGeometry args={[0.09, 0.09, FLOOR_H * 3, 16]} />
      <meshStandardMaterial color={mixc('#59616b', '#5fb8ff', trunk)} emissive={mixc('#000000', '#2f7fd0', trunk)} roughness={0.5} />
    </mesh>
    {/* 外への通信を止める、うすい殻（既定で閉じている） */}
    {glass > 0.01 && (
      <mesh position={[0, BASE + FLOOR_H * 1.5 + 0.05, -0.4]} userData={{lintSkip: true}}>
        <boxGeometry args={[BW + 0.9, FLOOR_H * 3 + 0.5, BD + 0.9]} />
        <meshStandardMaterial color="#9fd6ff" transparent opacity={(0.14 + 0.22 * flash) * glass} depthWrite={false} roughness={0.1} />
      </mesh>
    )}
    {glass > 0.01 &&
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([qx, qz], i) => (
        <mesh key={'sp' + i} position={[qx * (BW / 2 + 0.45), BASE + FLOOR_H * 1.5 + 0.05, -0.4 + qz * (BD / 2 + 0.45)]} userData={{lintSkip: true}}>
          <boxGeometry args={[0.08, FLOOR_H * 3 + 0.5, 0.08]} />
          <meshStandardMaterial color={mixc('#6fa8e0', '#ff8a00', flash)} transparent opacity={0.85 * glass} />
        </mesh>
      ))}
  </group>
);

// 外の世界：遠くの小さな建物
const Outside: React.FC = () => (
  <group>
    {[[-11, -4], [-9.5, -9], [10.5, -5], [12, -10], [0, -13], [-4.5, -15], [6, -15]].map(([x, z], i) => (
      <group key={'os' + i}>
        <RBox w={1.6} h={1.2 + (i % 3) * 0.8} d={1.6} r={0.12} at={[x, 0, z]} color={['#f2c9a8', '#bcd8c8', '#c8c4e8', '#f1dfa0'][i % 4]} />
        <Shade w={2.2} d={2.2} at={[x, 0.005, z]} round o={0.2} />
      </group>
    ))}
  </group>
);

const Lever: React.FC<{at: V3; down: number}> = ({at, down}) => (
  <group position={at}>
    <RBox w={0.9} h={0.9} d={0.6} r={0.08} at={[0, 0, 0]} color="#4b5563" />
    <mesh position={[0, 0.97, 0.18]} userData={{lintSkip: true}}>
      <sphereGeometry args={[0.07, 16, 12]} />
      <meshStandardMaterial color="#2b313a" />
    </mesh>
    <group position={[0, 0.97, 0.18]} rotation={[-0.9 + down * 1.8, 0, 0]} userData={{float: true}}>
      <mesh position={[0, 0.385, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.64, 12]} />
        <meshStandardMaterial color="#c9ced6" metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.75, 0]}>
        <sphereGeometry args={[0.11, 20, 14]} />
        <meshStandardMaterial color="#e2483d" roughness={0.4} />
      </mesh>
    </group>
  </group>
);

const Ratio: React.FC<{on: number; k: number}> = ({on, k}) =>
  on <= 0 ? null : (
    <div style={{...card, position: 'absolute', left: '50%', top: 40, transform: `translate(-50%, ${(1 - on) * 14}px)`, opacity: on, padding: '18px 40px', textAlign: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18, justifyContent: 'center'}}>
        <div style={{fontSize: 40, fontWeight: 900}}>社員 約5,300人</div>
        <div style={{fontSize: 36, color: '#7a8494'}}>：</div>
        <div style={{fontSize: 40, fontWeight: 900, color: '#2f7fd0'}}>AI 約4万3,000体（同時）</div>
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center', marginTop: 12}}>
        <svg width={44} height={56} viewBox="0 0 44 56"><circle cx={22} cy={14} r={11} fill="#ff9a3c" /><rect x={6} y={28} width={32} height={26} rx={12} fill="#ff9a3c" /></svg>
        <div style={{fontSize: 34, fontWeight: 800, margin: '0 8px'}}>1人に</div>
        {Array.from({length: 8}, (_, i) => (
          <svg key={i} width={34} height={34} viewBox="0 0 34 34" style={{opacity: ip(k, [i / 8, (i + 1) / 8], [0.15, 1])}}><circle cx={17} cy={17} r={14} fill="#5fb8ff" /></svg>
        ))}
        <div style={{fontSize: 34, fontWeight: 800, marginLeft: 8}}>約8体</div>
      </div>
      <div style={{fontSize: 22, fontWeight: 600, color: '#7a8494', marginTop: 8}}>Anthropic の社内報告（2026年12月15日・外部の検証なし）／1人8体は割り算</div>
    </div>
  );

export const Agents: React.FC<{lines: Line[]; chars: CharLine[]; total: number; lint?: boolean}> = ({lines, chars, total, lint}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = f / FPS;
  const L = (n: number) => lines[n - 1] ?? {start: 999, dur: 1, text: ''};
  const S = (n: number) => L(n).start;
  const E = (n: number) => L(n).start + L(n).dur;
  const C = cueOf(chars);
  let cur = 1;
  for (let i = 1; i <= lines.length; i++) if (t >= S(i) - 0.3) cur = i;
  const winIn = (a: number, b: number) => ip(t, [a, a + 0.18, b, b + 0.3], [0, 1, 1, 0]);

  const kPeople = C(1, '5300人'), kAI = C(1, '4万3000体');
  const kTag = C(2, 'ふだ'), kOut = C(2, '外への通信'), kClose = C(2, '閉じて');
  const kAdmin = C(3, '管理する人'), kCut = C(3, '切れる'), kEight = C(3, '8体'), kRatioS = C(3, '人1人に');

  // 状態（前→変化→後）
  const peopleOn = (i: number) => ip(t, [kPeople + i * 0.06, kPeople + i * 0.06 + 0.25], [0, 1]);
  const dotOn = (n: number) => ip(t, [kAI + n * 0.012, kAI + n * 0.012 + 0.2], [0, 1]);
  const tagPop = Math.sin(Math.PI * Math.min(1, Math.max(0, (t - kTag - 0.05) / 0.4))); // v3: 札が付いた瞬間に一度ふくらむ
  const tagOn = (n: number) => ip(t, [kTag + n * 0.012, kTag + n * 0.012 + 0.2], [0, 1]);
  const ray = ip(t, [kOut, kOut + 0.6], [0, 1]); // 外へ伸びる線
  const glass = ip(t, [0, 0.3], [0, 1]); // v3: 殻は最初からある（「最初から閉じて」と合わせ、2行目頭の出現が「ふだ」の直前の動きにならないように）
  const rayLen = ray; // 線は殻の内側までしか伸びない // 殻で止まる
  const lever = ip(t, [kCut, kCut + 0.35], [0, 1]) * (1 - ip(t, [kEight, kEight + 0.4], [0, 1]));
  const live = 1 - lever;
  const hl = ip(t, [kEight, kEight + 0.5], [0, 1]); // 1人と8体を強調

  // カメラの時計：キーワードの前後は止まる
  const HOLD = [kPeople, kAI, kTag, kOut, kClose, kAdmin, kCut, kEight];
  const rate = (x: number) => {
    let r = 1;
    for (const c of HOLD) {
      const a = c - 0.45, b = c - 0.2, d = c + 0.8, e = c + 1.05;
      const v = x < a || x > e ? 1 : x < b ? 0.5 + 0.5 * Math.cos(((x - a) / (b - a)) * Math.PI) : x <= d ? 0 : 0.5 - 0.5 * Math.cos(((x - d) / (e - d)) * Math.PI);
      r = Math.min(r, v);
    }
    return r;
  };
  const ctab = useMemo(() => {
    const n = Math.ceil(total) + 2, a = new Float32Array(n);
    for (let i = 1; i < n; i++) a[i] = a[i - 1] + rate((i - 0.5) / FPS) / FPS;
    return a;
  }, [total, lines]);
  const ct = (x: number) => ctab[Math.max(0, Math.min(ctab.length - 1, Math.round(x * FPS)))];
  const kc = (a: number, b: number) => ip(ct(t), [ct(a), ct(b)], [0, 1]);

  let pos: V3, look: V3, fov = 38;
  if (t < S(2) - 0.2) {
    // 状況提示（全景）→ 接近
    const k = sm(kc(kAI + 0.8, E(1) + 0.6)); // v3b: 数の語の間は全景で止め、言い終えてから寄る
    pos = lerp3([0, 6.4, 16.5], [1.2, 4.6, 11.0], k);
    look = lerp3([0, 2.6, -1], [0.6, 2.9, -0.8], k);
    fov = 40;
  } else if (t < S(3) - 0.2) {
    // 変化：2階に寄る（札）→ 右へ回って外への線と殻
    // v3c: 札・外への線の間は寄りで止める。「閉じて」の瞬間に右の殻の見える画角へ切り替え（回す動きを語の直前に置かない）
    const after = t >= kClose - 0.03;
    const d = after ? sm(kc(kClose + 0.8, E(2) + 1.5)) * 0.25 : 0;
    pos = after ? lerp3([6.8, 4.4, 8.6], [7.4, 4.6, 9.4], d / 0.25) : [0.8, 3.4, 6.2];
    look = after ? [3.2, 2.8, -0.8] : [0.8, 2.75, -0.6];
    fov = 38;
  } else {
    // 管理する人とレバー → 俯瞰して結果
    const k1 = sm(kc(S(3), kCut + 0.8));
    const k2 = sm(kc(kCut + 0.8, kEight));
    pos = lerp3(lerp3([-1.2, 2.3, 10.2], [-1.8, 2.6, 9.2], k1), [0, 4.6, 14.5], k2);
    look = lerp3(lerp3([-3.8, 1.5, 2.2], [-3.4, 1.9, 1.4], k1), [0, 3.4, -0.8], k2);
    fov = 40;
  }

  const chip = '2026年12月';
  let n = 0;
  const dots: React.ReactNode[] = [];
  const rays: React.ReactNode[] = [];
  PEOPLE.forEach((p, pi) => {
    const isHL = pi === 0; // 1階の左の人（最後の俯瞰で札に隠れない）
    dotsOf(p).forEach((d, j) => {
      const o = dotOn(n), tg = tagOn(n);
      const col = isHL && hl > 0 ? mixc(live > 0.5 ? DOT : DOT_OFF, HL, hl) : live > 0.5 ? DOT : DOT_OFF;
      if (o > 0.01)
        dots.push(
          <group key={'d' + n} position={[d[0], d[1] + Math.sin(t * 2 + n) * 0.03 * live, d[2]]} scale={o} userData={{float: true}}>
            <mesh>
              <sphereGeometry args={[0.13, 20, 14]} />
              <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.55 * live + 0.05} roughness={0.35} />
            </mesh>
            {tg > 0.01 && (
              <group position={[0, -0.23, 0.02]} scale={tg * (1 + 0.2 * tagPop)}>
                <mesh>
                  <boxGeometry args={[0.3, 0.14, 0.015]} />
                  <meshStandardMaterial color={TAG} emissive="#ffffff" emissiveIntensity={0.15} />
                </mesh>
                {/* 社員証らしく：青い帯と顔の丸（出始めの小さいうちは出さない：面が重なってちらつく） */}
                {tg > 0.6 && (<>
                <mesh position={[0, 0.045, 0.009]}>
                  <boxGeometry args={[0.3, 0.035, 0.004]} />
                  <meshStandardMaterial color="#2f6fd0" />
                </mesh>
                <mesh position={[-0.08, -0.02, 0.009]}>
                  <boxGeometry args={[0.06, 0.06, 0.004]} />
                  <meshStandardMaterial color="#9ec3f0" />
                </mesh>
                </>)}
              </group>
            )}
          </group>,
        );
      if (ray > 0.01 && j % 4 === 3 && t < kCut) {
        const len = 0.15 + 1.75 * rayLen; // 手前（開いた断面）へ伸び、殻の内側で止まる
        rays.push(
          <mesh key={'r' + n} position={[d[0], d[1], d[2] + 0.14 + len / 2]} rotation={[Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
            <cylinderGeometry args={[0.045, 0.045, Math.max(0.01, len), 8]} />
            <meshStandardMaterial color="#ffb14a" emissive="#ff8a00" emissiveIntensity={0.6} />
          </mesh>,
        );
      }
      n++;
    });
  });

  return (
    <AbsoluteFill style={{background: '#d9efe9'}}>
      <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} camera={{fov: 38, near: 0.05, far: 400, position: [0, 6, 14]}}>
        <Cam pos={pos} look={look} fov={fov} />
        <color attach="background" args={['#d6ece8']} />
        <hemisphereLight args={['#f4fbff', '#c9b9a2', 1.15]} />
        <directionalLight position={[-6, 12, 8]} intensity={1.5} color="#fff4e2" />
        <ambientLight intensity={0.22} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} userData={{lintSkip: true}}>
          <circleGeometry args={[60, 64]} />
          <meshStandardMaterial color="#cfe3d8" roughness={1} />
        </mesh>
        <Outside />
        <Building flash={ip(t, [kClose, kClose + 0.15, kClose + 0.9], [0, 1, 0])} glass={glass} trunk={live * ip(t, [kAI, kAI + 0.6], [0, 1])} />
        <Shade w={15} d={15} at={[0, 0.003, 0]} round o={0.18} />
        {PEOPLE.map((p, i) =>
          peopleOn(i) > 0.01 ? (
            <group key={'p' + i} scale={[1, peopleOn(i), 1]} position={[0, BASE + p.fl * FLOOR_H + 0.14, 0]}>
              <Person2 at={[p.x - 0.45, 0, -0.5]} rotY={0.35} s={1.45} pose={i % 2 ? 'typing' : 'tablet'} face={i === 0 && hl > 0.5 ? 'smile' : 'focus'} cloth={i === 0 && hl > 0.5 ? '#ff9a3c' : undefined} t={t} outfit={i % 2 ? 'shirt' : 'tee'} hairStyle={i % 3 === 0 ? 'bob' : 'short'} />
            </group>
          ) : null,
        )}
        {dots}
        {rays}
        {/* 管理する人とレバー（左手前の地面） */}
        <RBox w={2.6} h={0.12} d={2.2} r={0.06} at={[-5.0, BASE, 3.0]} color="#e6d9c3" /> {/* 台座(高さBASE)の上に置く：前は台座に埋まっていた */}
        <Lever at={[-4.4, BASE + 0.12, 2.9]} down={lever} />
        <Person2 at={[-5.4, BASE + 0.12, 3.2]} rotY={0.9} s={1.9} pose={lever > 0.1 ? 'point' : 'none'} face={lever > 0.1 ? 'determined' : 'focus'} t={t} outfit="shirtTie" hairStyle="short" />
        {lint ? <SceneLint s={f} tag={'3D 社屋'} /> : null}
      </ThreeCanvas>
      <Chip text={chip} />
      {t < kPeople + 0.35 && (
        <div style={{position: 'absolute', left: '50%', top: 70, transform: 'translate(-50%, 0)', opacity: ip(t, [0.15, 0.35, kPeople, kPeople + 0.3], [0, 1, 1, 0]), fontFamily: ZSANS, fontSize: 92, fontWeight: 900, color: '#fff', WebkitTextStroke: '14px #1d3a52', paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>
          社員1人に、<span style={{color: '#5fb8ff'}}>AI 8体</span>
        </div>
      )}
      <Big on={winIn(kPeople, E(1))} side="left" label="社員" num="約5,300人" col="#e0702a" />
      <Big on={winIn(kAI, E(1))} side="right" label="同時に動くAI" num="約4万3,000体" col="#2f7fd0" />
      {t > kPeople && t < E(1) + 0.3 && <div style={{position: 'absolute', left: '50%', top: 40, transform: 'translate(-50%,0)', opacity: winIn(kPeople, E(1)), ...card, padding: '10px 30px', fontSize: 26, fontWeight: 700, color: '#5a6575'}}>Anthropic の社内（2026年12月15日 同社の報告・外部の検証なし）</div>}
      <Top on={winIn(kTag, kOut - 0.1)} title="1体ずつに身元の札" sub="だれが動かしているかを、外の仕組みが決める" />
      <Top on={winIn(kClose, E(2))} title="外への通信は、最初から閉じている" sub="開けるときだけ許可する" accent="#2f7fd0" />
      <Top on={winIn(kCut, kRatioS - 0.1)} title="管理する人が、回線ごと切れる" accent="#c0392b" />
      <Ratio on={winIn(kEight, E(3) + 1.2)} k={ip(t, [kEight, kEight + 1.0], [0, 1])} />
      {t < E(lines.length) + 0.4 && <Sub text={subOf(L(cur), chars[cur - 1], t)} />}
      {lines.map((ln, i) => (
        <Sequence key={i} from={Math.round(ln.start * FPS)} layout="none">
          <Audio src={staticFile(`agents/${String(i + 1).padStart(3, '0')}.wav`)} />
        </Sequence>
      ))}
      <BgmTrack totalFrames={total} src="agents/bgm.m4a" />
    </AbsoluteFill>
  );
};
