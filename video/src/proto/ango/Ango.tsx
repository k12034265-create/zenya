// 演出の試作3（2026-12-18）「AIが暗号の弱点を見つけた」約56秒。試作2で効いた技法を別の題材・新しい舞台で試す。
// 世界：浮かぶ丸い「鍵の街」。建物の扉はみな南京錠でとまり、手紙（データ）が通りを流れる。
// 試作2から持ち込んだ技法：キーワード時刻で動かす（cue）／2Dの札は上の帯、3Dの出来事は画面の下半分／
//   比べる物は同じ画の中に並べる（前の状態の跡を残す）／人は大きく・顔が見える向き／文字は折り返さない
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
const G = 0.6; // 地面の高さ
const GOLD = '#e9b949', TEAL = '#3fb7a6';

const Sky: React.FC<{k: number}> = ({k}) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        toneMapped: false,
        uniforms: {top: {value: new THREE.Color()}, bot: {value: new THREE.Color()}},
        vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} ',
        fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying vec3 vp; void main(){ float h = smoothstep(-0.4,0.8,vp.y); gl_FragColor = vec4(mix(bot, top, h),1.0);} ',
      }),
    [],
  );
  // 不安（くすんだ藤色）→ 掛け替え（明るい若草）
  mat.uniforms.top.value.set(mixc('#9ea7d8', '#8fd0c4', k));
  mat.uniforms.bot.value.set(mixc('#f3e2ec', '#f4f0d8', k));
  return (
    <mesh material={mat} userData={{lintSkip: true}}>
      <sphereGeometry args={[120, 32, 16]} />
    </mesh>
  );
};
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
// 底の中心が at。crack(0〜1) でひびが伸びる、patch(0〜1) でひびに当て板、open で中の歯車を見せる
const crackPts: [number, number][] = [[-0.05, 0.62], [0.08, 0.5], [-0.06, 0.38], [0.1, 0.24], [-0.02, 0.1]];
const Padlock: React.FC<{at: V3; s?: number; kind?: 'old' | 'new'; crack?: number; patch?: number; inner?: number; t?: number; lift?: number; rotY?: number}> = ({at, s = 1, kind = 'old', crack = 0, patch = 0, inner = 0, t = 0, lift = 0, rotY = 0}) => {
  const body = kind === 'old' ? GOLD : TEAL;
  const segs: React.ReactNode[] = [];
  const n = (crackPts.length - 1) * cl(crack);
  for (let i = 0; i < Math.ceil(n); i++) {
    const a = crackPts[i], b = crackPts[i + 1];
    const k = Math.min(1, n - i);
    const bx = a[0] + (b[0] - a[0]) * k, by = a[1] + (b[1] - a[1]) * k;
    const len = Math.hypot(bx - a[0], by - a[1]);
    segs.push(
      <mesh key={i} position={[(a[0] + bx) / 2, (a[1] + by) / 2, kind === 'new' ? 0.42 : 0.36]} rotation={[0, 0, Math.atan2(by - a[1], bx - a[0])]}>
        <boxGeometry args={[len + 0.05, 0.06, 0.03]} />
        <meshStandardMaterial color="#2a1f1a" roughness={0.9} />
      </mesh>,
    );
  }
  return (
    <group position={[at[0], at[1] + lift, at[2]]} scale={s} rotation={[0, rotY, 0]} userData={lift > 0.01 ? {float: true} : {}}>
      <RBox w={1.0} h={0.8} d={0.7} r={0.12} at={[0, 0, 0]} color={body} shadow={false} />
      {/* つる */}
      <mesh position={[0, 0.8 + (kind === 'old' ? 0 : 0.0), 0]}>
        <torusGeometry args={[0.32, 0.07, 12, 32, Math.PI]} />
        <meshStandardMaterial color="#c7ccd4" roughness={0.3} metalness={0.6} />
      </mesh>
      {[-1, 1].map((q) => (
        <mesh key={q} position={[q * 0.32, 0.79, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.04, 12]} />
          <meshStandardMaterial color="#c7ccd4" roughness={0.3} metalness={0.6} />
        </mesh>
      ))}
      {/* 鍵穴 */}
      <mesh position={[0, 0.32, 0.355]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.02, 16]} />
        <meshStandardMaterial color="#3a2c22" />
      </mesh>
      {/* 新しい鍵：前の面の格子（格子＝耐量子暗号のたとえ） */}
      {kind === 'new' &&
        [0, 1, 2, 3].map((i) => (
          <group key={'lt' + i}>
            <mesh position={[-0.3 + i * 0.2, 0.42, 0.37]}>
              <boxGeometry args={[0.04, 0.6, 0.04]} />
              <meshStandardMaterial color="#e8fff9" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.18 + i * 0.16, 0.38]}>
              <boxGeometry args={[0.8, 0.04, 0.04]} />
              <meshStandardMaterial color="#e8fff9" roughness={0.4} />
            </mesh>
          </group>
        ))}
      {segs}
      {/* 当て板 */}
      {patch > 0.01 && (
        <group position={[0.02, 0.36, 0.46]} scale={sm(patch)}>
          <RBox w={0.3} h={0.5} d={0.04} r={0.03} at={[0, -0.25, 0]} color="#7fb3ff" shadow={false} />
          {[[-0.1, 0.17], [0.1, 0.17], [-0.1, -0.17], [0.1, -0.17]].map(([x, y], j) => (
            <mesh key={'rv' + j} position={[x, y, 0.04]}>
              <sphereGeometry args={[0.022, 10, 8]} />
              <meshStandardMaterial color="#e8eef8" metalness={0.5} roughness={0.3} />
            </mesh>
          ))}
        </group>
      )}
      {/* 中の歯車（数学） */}
      {inner > 0.01 && (
        <group position={[0, 0.42, 0.5]} scale={sm(inner) * 1.35} userData={{float: true}}>
          {[0, 1, 2].map((i) => (
            <group key={i} position={[-0.27 + i * 0.27, (i % 2) * 0.12 - 0.06, 0]} rotation={[Math.PI / 2, (i % 2 ? -1 : 1) * t * 1.6, 0]}>
              <mesh>
                <cylinderGeometry args={[0.1, 0.1, 0.05, 20]} />
                <meshStandardMaterial color={['#5b8def', '#f08a5d', '#6cc08b'][i]} roughness={0.5} />
              </mesh>
              {/* 歯（8枚）：丸い板ではなく歯車に見せる */}
              {Array.from({length: 8}, (_, j) => (
                <mesh key={j} position={[Math.cos((j / 8) * Math.PI * 2) * 0.115, 0, Math.sin((j / 8) * Math.PI * 2) * 0.115]} rotation={[0, -(j / 8) * Math.PI * 2, 0]}>
                  <boxGeometry args={[0.05, 0.05, 0.04]} />
                  <meshStandardMaterial color={['#5b8def', '#f08a5d', '#6cc08b'][i]} roughness={0.5} />
                </mesh>
              ))}
              <mesh position={[0, 0.03, 0]}>
                <cylinderGeometry args={[0.03, 0.03, 0.02, 12]} />
                <meshStandardMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
};

// ---------- 手紙（データ） ----------
const Letter: React.FC<{at: V3; lock?: 'old' | 'new'; stop?: number}> = ({at, lock = 'old', stop = 0}) => (
  <group position={at}>
    <RBox w={0.7} h={0.06} d={0.46} r={0.02} at={[0, 0, 0]} color={stop > 0.5 ? '#ec7f6f' : '#fbf8f2'} />
    <mesh position={[0, 0.063, 0.02]} rotation={[-Math.PI / 2, 0, Math.PI]}>
      <circleGeometry args={[0.2, 3]} />
      <meshStandardMaterial color="#e6ddd0" />
    </mesh>
    <Padlock at={[0, 0.07, 0]} s={0.22} kind={lock} />
  </group>
);

// ---------- 建物 ----------
const Phone: React.FC<{at: V3}> = ({at}) => (
  <group>
    <RBox w={1.7} h={3.2} d={0.4} r={0.2} at={at} color="#2c3550" />
    <RBox w={1.45} h={2.75} d={0.06} r={0.12} at={[at[0], at[1] + 0.22, at[2] + 0.2]} color="#a9d8ff" shadow={false} />
    {[0, 1, 2].map((i) => (
      <RBox key={i} w={0.3} h={0.3} d={0.04} r={0.08} at={[at[0] - 0.4 + i * 0.4, at[1] + 2.3, at[2] + 0.25]} color={['#ff9e80', '#ffd36b', '#8fd18f'][i]} shadow={false} />
    ))}
  </group>
);
const House: React.FC<{at: V3; c: string; roof: string; w?: number}> = ({at, c, roof, w = 2.2}) => (
  <group>
    <RBox w={w} h={1.8} d={1.8} r={0.1} at={at} color={c} />
    <mesh position={[at[0], at[1] + 1.8 + 0.45, at[2]]} rotation={[0, Math.PI / 4, 0]}>
      <coneGeometry args={[w * 0.78, 0.9, 4]} />
      <meshStandardMaterial color={roof} roughness={0.7} />
    </mesh>
    <RBox w={0.6} h={1.0} d={0.06} r={0.05} at={[at[0], at[1], at[2] + 0.92]} color="#7a5a44" shadow={false} />
    {[-1, 1].map((q) => (
      <RBox key={q} w={0.42} h={0.42} d={0.05} r={0.04} at={[at[0] + q * 0.68, at[1] + 1.0, at[2] + 0.92]} color="#cfe8ff" shadow={false} />
    ))}
  </group>
);
const Tree: React.FC<{at: V3; s?: number}> = ({at, s = 1}) => (
  <group position={at} scale={s}>
    <mesh position={[0, 0.3, 0]}>
      <cylinderGeometry args={[0.07, 0.09, 0.6, 8]} />
      <meshStandardMaterial color="#8a6447" />
    </mesh>
    <mesh position={[0, 0.85, 0]}>
      <sphereGeometry args={[0.42, 16, 12]} />
      <meshStandardMaterial color="#7cc47f" roughness={0.8} />
    </mesh>
  </group>
);
// 通りの門（ブラウザ）：棒が下りると古い鍵の手紙が止まる
const Gate: React.FC<{at: V3; down: number}> = ({at, down}) => (
  <group>
    {[-1, 1].map((q) => (
      <RBox key={q} w={0.35} h={2.2} d={0.35} r={0.08} at={[at[0], at[1], at[2] + q * 1.15]} color="#4a6fa5" />
    ))}
    <RBox w={0.45} h={0.35} d={2.65} r={0.1} at={[at[0], at[1] + 2.2, at[2]]} color="#4a6fa5" shadow={false} />
    {/* 遮断機の棒（根元を軸に回る） */}
    <group position={[at[0] - 0.3, at[1] + 1.0, at[2] - 1.15]} rotation={[(1 - sm(down)) * 1.35, 0, 0]}>
      <mesh position={[0, 0, 1.15]}>
        <boxGeometry args={[0.12, 0.12, 2.3]} />
        <meshStandardMaterial color={down > 0.5 ? '#e0574a' : '#f2f2f2'} />
      </mesh>
    </group>
  </group>
);
const Coins: React.FC<{at: V3; fall: number}> = ({at, fall}) => (
  <group>
    <Shade w={1.4} d={1.4} at={[at[0], at[1], at[2]]} h={0.8} o={0.25} round />
    {Array.from({length: 8}, (_, i) => {
      const top = i >= 6; // 上の2枚（8枚の4分の1）が落ちる
      const k = top ? sm(fall) : 0;
      return (
        <mesh key={i} position={[at[0] + k * (i === 6 ? 1.6 : 2.3), at[1] + 0.07 + i * 0.15 - k * (i * 0.15 + 0.6) * 0, at[2] + k * 0.6]} rotation={[k * 1.2, 0, k * 0.8]} userData={top && fall > 0.01 ? {float: true} : {}}>
          <cylinderGeometry args={[0.5, 0.5, 0.13, 32]} />
          <meshStandardMaterial color={top ? mixc('#f2c14e', '#c9b7a0', k) : '#f2c14e'} roughness={0.35} metalness={0.4} transparent={top} opacity={top ? 1 - k : 1} />
        </mesh>
      );
    }).filter((_, i) => i < 6 || fall < 0.97)}
    {/* 減った分の跡：元の高さに赤い輪（比べる軸を残す） */}
    {fall > 0.3 &&
      [6, 7].map((i) => (
        <mesh key={'gh' + i} position={[at[0], at[1] + 0.07 + i * 0.15, at[2]]} rotation={[Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
          <torusGeometry args={[0.5, 0.025, 8, 40]} />
          <meshStandardMaterial color="#e0574a" emissive="#e0574a" emissiveIntensity={0.4} transparent opacity={ip(fall, [0.3, 0.8], [0, 1])} />
        </mesh>
      ))}
  </group>
);

// ---------- 2D の重ね（上の帯に置く） ----------
const card: React.CSSProperties = {fontFamily: ZSANS, background: 'rgba(255,255,255,0.95)', borderRadius: 20, boxShadow: '0 8px 24px rgba(20,25,40,0.22)', color: '#1f2633', whiteSpace: 'nowrap'};
const Chip: React.FC<{text?: string; warn?: boolean}> = ({text, warn}) =>
  !text ? null : <div style={{...card, position: 'absolute', left: 44, top: 36, fontSize: 30, fontWeight: 800, padding: '8px 22px', borderRadius: 999, background: warn ? '#ffe3a3' : 'rgba(255,255,255,0.92)', color: warn ? '#6a4a00' : '#1f2633'}}>{text}</div>;
const Top: React.FC<{on: number; title: string; sub?: string; src?: string; accent?: string}> = ({on, title, sub, src, accent = '#1f2633'}) =>
  on <= 0 ? null : (
    <div style={{...card, position: 'absolute', left: '50%', top: 40, transform: `translate(-50%, ${(1 - on) * 14}px)`, opacity: on, padding: '16px 40px', textAlign: 'center'}}>
      <div style={{fontSize: 50, fontWeight: 900, color: accent}}>{title}</div>
      {sub && <div style={{fontSize: 32, fontWeight: 700, color: '#3d4a5e', marginTop: 4}}>{sub}</div>}
      {src && <div style={{fontSize: 22, fontWeight: 600, color: '#7a8494', marginTop: 8}}>{src}</div>}
    </div>
  );
const Hook: React.FC<{on: number}> = ({on}) =>
  on <= 0 ? null : (
    <div style={{position: 'absolute', left: '50%', top: 70, transform: `translate(-50%, 0) scale(${0.8 + 0.2 * on})`, opacity: on, fontFamily: ZSANS, fontSize: 92, fontWeight: 900, color: '#fff', WebkitTextStroke: '14px #2b2350', paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>
      スマホの鍵に、<span style={{color: '#ff8a7a'}}>弱点</span>
    </div>
  );
const Quarter: React.FC<{on: number; k: number}> = ({on, k}) =>
  on <= 0 ? null : (
    <div style={{...card, position: 'absolute', left: '50%', top: 40, transform: 'translateX(-50%)', opacity: on, padding: '18px 36px', display: 'flex', alignItems: 'center', gap: 28}}>
      <div style={{fontSize: 34, fontWeight: 800}}>ビットコインの値段<br /><span style={{fontSize: 24, color: '#7a8494'}}>12月1日の終値 → 12月5日</span></div>
      <svg width={120} height={120} viewBox="-60 -60 120 120">
        <circle r={54} fill="#f2c14e" />
        <path d={`M0 0 L0 -54 A54 54 0 0 1 ${54 * Math.sin(Math.PI / 2 * sm(k))} ${-54 * Math.cos(Math.PI / 2 * sm(k))} Z`} fill="#e3e7ee" />
      </svg>
      <div style={{fontSize: 56, fontWeight: 900, color: '#d0533f'}}>4分の1以上 下落</div>
    </div>
  );
const Agencies: React.FC<{on: number}> = ({on}) =>
  on <= 0 ? null : (
    <div style={{...card, position: 'absolute', left: '50%', top: 40, transform: `translate(-50%, ${(1 - on) * 14}px)`, opacity: on, padding: '18px 40px', textAlign: 'center'}}>
      <div style={{display: 'flex', gap: 16, justifyContent: 'center', marginBottom: 10}}>
        {['NSA', 'CISA', 'ONCD'].map((x) => (
          <div key={x} style={{fontSize: 30, fontWeight: 900, padding: '6px 18px', borderRadius: 10, background: '#e7f1ff', color: '#2f5fa8'}}>{x}</div>
        ))}
      </div>
      <div style={{fontSize: 48, fontWeight: 900}}>「即時かつ広範な脅威ではない」</div>
      <div style={{fontSize: 22, fontWeight: 600, color: '#7a8494', marginTop: 8}}>米国の3機関の共同声明（2026年12月2日）</div>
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

export const Ango: React.FC<{lines: Line[]; chars: CharLine[]; total: number; lint?: boolean}> = ({lines, chars, total, lint}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = f / FPS;
  const L = (n: number) => lines[n - 1] ?? {start: 999, dur: 1, text: ''};
  const S = (n: number) => L(n).start;
  const E = (n: number) => L(n).start + L(n).dur;
  const C = cueOf(chars);
  let cur = 1;
  for (let i = 1; i <= lines.length; i++) if (t >= S(i) - 0.3) cur = i;
  const win = (a: number, b: number, fade = 0.35) => ip(t, [a - fade, a, b, b + fade], [0, 1, 1, 0]);
  const winIn = (a: number, b: number) => ip(t, [a, a + 0.18, b, b + 0.3], [0, 1, 1, 0]);
  const pop = (c: number) => (t < c || t > c + 0.6 ? 0 : Math.sin(((t - c) / 0.6) * Math.PI)); // キーワードの瞬間の「拍」

  const kMath = C(1, '数学'), kWeak = C(2, '弱点'), kDate = C(2, '12月5日');
  const kBase = C(3, '土台'), kLong = C(3, 'ずっと');
  const kQ = C(4, '4分の1');
  const kMar = C(5, '3月15日'), kTrust = C(5, '信用');
  const kNot = C(6, 'すぐに'), kAg = C(6, '3つの機関');
  const kSwap = C(7, '掛け替え'), kQuant = C(7, '量子');
  const kFind = C(8, '見つけた'), kSeal = C(8, '塞ぐ');

  // 塔の錠
  const crack = ip(t, [kWeak, kWeak + 0.9], [0, 1]);
  const inner = win(kMath, S(2) + 0.6, 0.4);
  const towerSwap = sm(ip(t, [kSwap, kSwap + 1.9], [0, 1])); // 古い錠が上がって新しい錠が下りる
  const patch = ip(t, [kSeal - 0.1, kSeal + 0.6], [0, 1]);
  // 手紙の流れ（通り z=3.4、左から右へ）。門の棒が下りたら古い錠の手紙は門の手前で止まる
  const gateDown = ip(t, [kMar, kMar + 0.6], [0, 1]) * (t < S(7) + 0.5 ? 1 : 0) + 0;
  const GATE_X = 3.6;
  // 背景の流れ（手紙）はカメラと同じ「止まる時計」で動かす：キーワードの瞬間は背景が止まり、主役の変化だけが動く（試作3 v2）
  const letters = () => Array.from({length: 6}, (_, i) => {
    const base = -8.4 + ((ct(t) * 1.3 + i * 2.9) % 17.4);
    const stopAt = GATE_X - 0.9 - i * 0.0;
    const blocked = gateDown > 0.5 && t < S(7) + 0.5;
    const x = blocked && base > stopAt - 6 && base < GATE_X + 0.4 ? Math.min(base, stopAt - i * 0.85) : base; // 止まる位置を1通ずつずらして列にする
    const lock: 'old' | 'new' = t > kQuant ? 'new' : 'old';
    return <Letter key={'lt' + i} at={[x, G + 0.002, 3.4 + ((i % 2) - 0.5) * 0.35]} lock={lock} stop={blocked && x <= stopAt ? 1 : 0} />;
  });

  // 人（7行目：錠を掛け替える作業員）
  const work = ip(t, [kSwap - 0.4, E(7)], [0, 1]);

  // --- カメラの時計：キーワードの前後は止まる（試作1→2の学び） ---
  const HOLD = [kMath, kWeak, kDate, kBase, kQ, kMar, kNot, kSwap, kQuant, kFind, kSeal];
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
  // --- カメラ ---
  let pos: V3, look: V3, fov = 38;
  if (t < S(2) - 0.2) {
    const k = sm(kc(kMath + 0.8, E(1))); // v4: 「数学」までは止め、言い終えてから寄る
    pos = lerp3([-8.2, 3.0, 5.6], [-6.6, 2.4, 3.4], k); // スマホの家の錠に寄る
    look = [-5.4, 1.5, -1.0];
    fov = 34;
  } else if (t < S(3) - 0.2) {
    const k = sm(kc(S(2), E(2)));
    pos = lerp3([0.8, 4.6, 6.8], [0.5, 3.9, 5.0], k); // 門の柱が手前に入らない位置
    look = [0, 3.4, -2.0];
    fov = 40;
  } else if (t < S(4) - 0.2) {
    // v4: 下へ回す動きが「土台」の直前に重なっていた → 語の瞬間に土台の画角へ切り替え、そのあとだけ少し動く
    const low = t >= kBase - 0.03;
    const k = low ? sm(kc(kBase + 0.8, E(3) + 1)) : 0;
    pos = low ? lerp3([1.5, 2.0, 2.9], [1.4, 1.8, 3.3], k) : [1.8, 3.9, 3.3]; // 通りより奥に置き、手紙がカメラの真下を通らない
    look = low ? [0, 1.0, -2.0] : [0, 3.0, -2.0];
    fov = 40;
  } else if (t < S(5) - 0.2) {
    const k = sm(kc(S(4), E(4)));
    pos = lerp3([-1.0, 3.6, 10.5], [-2.0, 3.2, 9.5], k);
    look = [-3.6, 1.6, 5.4];
    fov = 36;
  } else if (t < S(6) - 0.2) {
    const k = sm(kc(S(5), E(5)));
    pos = lerp3([8.5, 3.6, 9.0], [7.6, 3.2, 8.2], k);
    look = [2.6, 1.8, 3.2];
    fov = 38;
  } else if (t < S(7) - 0.2) {
    const k = sm(kc(S(6), E(6)));
    pos = lerp3([0, 7.5, 16], [0, 9.0, 19], k); // ゆっくり引いて街全体
    look = [0, 2.6, 0];
    fov = 40;
  } else if (t < S(8) - 0.2) {
    const k = sm(kc(S(7), E(7)));
    pos = lerp3([-6.2, 3.2, 6.4], [-4.4, 4.2, 7.0], k);
    look = lerp3([-0.6, 2.6, -1.2], [0.0, 3.4, -2.0], k);
    fov = 40;
  } else {
    const k = sm(kc(S(8), E(8) + 1));
    pos = lerp3([-3.2, 4.6, 5.2], [-1.0, 5.4, 7.2], k);
    look = [0, 3.6, -2.0];
    fov = 40;
  }

  const chip = cur >= 2 && cur <= 6 ? '2026年12月' : cur === 8 ? '予測' : undefined;
  const calm = ip(t, [S(6), E(7)], [0, 1]);
  const towerOld = 1 - towerSwap;

  return (
    <AbsoluteFill style={{background: '#c9c4e6'}}>
      <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} camera={{fov: 38, near: 0.05, far: 400, position: [0, 6, 14]}}>
        <Cam pos={pos} look={look} fov={fov} />
        <Sky k={calm} />
        <hemisphereLight args={['#f6f2ff', '#bfae9e', 1.15]} />
        <directionalLight position={[6, 12, 8]} intensity={1.55} color="#fff4e2" />
        <ambientLight intensity={0.2} />
        {/* 浮かぶ丸い島 */}
        <mesh position={[0, G / 2, 0]}>
          <cylinderGeometry args={[9.2, 8.6, G, 64]} />
          <meshStandardMaterial color="#efe6f2" roughness={0.9} />
        </mesh>
        <mesh position={[0, -0.8, 0]} userData={{lintSkip: true}}> {/* 先が島の上に出ない高さ（-0.6だと中央に紫の点が出ていた） */}
          <coneGeometry args={[8.5, 2.6, 48]} />
          <meshStandardMaterial color="#b9a3c9" roughness={1} />
        </mesh>
        {/* 通り */}
        <RBox w={17} h={0.03} d={1.7} r={0.05} at={[0, G + 0.002, 3.4]} color="#d6cbe0" shadow={false} />
        {/* 塔：土台の石と大きな錠 */}
        {[0, 1, 2].map((r) =>
          [0, 1, 2, 3].map((c) => {
            const bad = r === 0 && c === 2;
            const glow = bad ? ip(t, [kBase, kBase + 0.4], [0, 1]) * (1 - patch) : 0;
            return (
              <RBox key={'st' + r + c} w={0.82} h={0.42} d={1.6} r={0.08} at={[-1.26 + c * 0.84 + (r % 2) * 0.12, G + r * 0.43, -2.0]} color={bad ? mixc('#cfc4b8', '#e0574a', glow) : ['#cfc4b8', '#d9cfc3', '#c6bbae'][(r + c) % 3]} shadow={r === 0} />
            );
          }),
        )}
        {/* 古い錠（掛け替えで上へ外れる）と新しい錠（上から下りる） */}
        {towerSwap < 0.5 && <Padlock at={[Math.sin(t * 38) * 0.06 * pop(kWeak), G + 1.3, -2.0]} s={2.2 * (1 + 0.07 * pop(kWeak))} crack={crack} inner={inner * 0} t={t} lift={ip(towerSwap, [0, 0.5], [0, 6])} />} {/* 古い錠が上へ抜けきってから新しい錠を下ろす（空中で重ならない） */}
        {towerSwap > 0.5 && <Padlock at={[Math.sin(t * 38) * 0.05 * pop(kFind), G + 1.3, -2.0]} s={2.2 * (1 + 0.07 * pop(kQuant) + 0.06 * pop(kSeal))} kind="new" lift={ip(towerSwap, [0.5, 1], [6, 0])} patch={patch} crack={ip(t, [kFind, kFind + 0.8], [0, 0.6])} />}
        {/* スマホの家 */}
        <Phone at={[-5.5, G, -1.4]} />
        <Padlock at={[-5.5, G + 0.25, -0.9]} s={0.75} inner={inner} t={t} crack={ip(t, [kWeak, kWeak + 0.9], [0, 1]) * towerOld} />
        <House at={[5.6, G, -1.6]} c="#f6d6c4" roof="#c0605a" />
        <Padlock at={[5.6, G + 0.05, -0.6]} s={0.42} kind={t > kSwap + 1.2 ? 'new' : 'old'} />
        <House at={[3.0, G, -5.0]} c="#d7e6c8" roof="#5a7a9a" w={1.8} />
        <House at={[-3.0, G, -5.2]} c="#e7dcf5" roof="#7a5a9a" w={1.8} />
        {[[-7.6, 1.6], [7.8, 1.2], [-8.6, 4.0], [6.8, -3.8], [-7.0, -3.8], [1.6, 6.8]].map((p, i) => (
          <Tree key={'tr' + i} at={[p[0], G, p[1]]} s={1 + (i % 3) * 0.15} />
        ))}
        <Coins at={[-3.6, G, 5.6]} fall={ip(t, [kQ, kQ + 1.0], [0, 1])} />
        <Gate at={[GATE_X, G, 3.4]} down={gateDown} />
        {letters()}
        {/* 作業員：家の錠を掛け替える */}
        {t > S(7) - 0.5 && t < S(8) - 0.2 && (
          <group>
            <Person2 at={[4.4, G, 0.9]} rotY={0.6} s={2.0} outfit="work" hat="hardhat" hatColor="#f2a65a" pose={work > 0.3 ? 'point' : 'none'} face="focus" t={t} hairStyle="short" />
            <Person2 at={[-2.2, G, -0.9]} rotY={-0.5} s={2.0} outfit="work" hat="hardhat" hatColor="#f2d36b" cloth="#4a6a8f" hold="wrench" pose="tool" face="determined" t={t} hairStyle="bob" hair="#4a3226" />
          </group>
        )}
        {/* アカツキ：見つける（2行目）／先回りして塞ぐ（8行目） */}
        {(t >= S(2) - 0.3 && t < E(3) + 0.3) && (
          <group position={lerp3([2.8, 4.6, 1.0], [2.1, 3.9, 0.2], sm(ip(t, [S(2), kWeak], [0, 1])))} userData={{float: true}}>
            <AiNet2 f={f} s={0.55} power={1} col="#3f7cff" />
          </group>
        )}
        {t >= S(8) - 0.3 && (
          <>
            <group position={lerp3([-6.5, 6.5, 2.0], [-1.6, 3.9, 0.7], sm(ip(t, [kFind - 0.1, kFind + 0.8], [0, 1])))} userData={{float: true}}>
              <AiNet2 f={f} s={0.5} power={1} col="#e0574a" />
            </group>
            <group position={lerp3([6.5, 6.5, 2.0], [1.6, 3.7, 0.8], sm(ip(t, [kSeal - 0.8, kSeal], [0, 1])))} userData={{float: true}}>
              <AiNet2 f={f} s={0.5} power={1} col="#3f7cff" />
            </group>
          </>
        )}
        {lint ? <SceneLint s={f} tag={'3D 鍵の街'} /> : null}
      </ThreeCanvas>
      <Chip text={chip} warn={cur === 8} />
      <Hook on={ip(t, [0.15, 0.35, kMath, kMath + 0.3], [0, 1, 1, 0])} />
      <Top on={winIn(kMath, E(1))} title="鍵＝数学の問題" sub="解くのに途方もない時間がかかるから安全" />
      <Top on={winIn(kDate, E(2))} title="OpenAI と Anthropic が共同声明" sub="使われている暗号の一部に弱点（それぞれ別々に発見）" src="2026年12月5日／方法と時期は公表せず" />
      <Top on={winIn(kLong, E(3))} title="弱点は、もとの数学に前からあった" sub="新しく作られた穴ではない（両社の説明）" />
      <Quarter on={winIn(kQ, E(4))} k={ip(t, [kQ, kQ + 1.0], [0, 1])} />
      <Top on={winIn(kMar, E(5))} title="Chrome：2027年3月15日から" sub="P-256 を使う認証局の鍵を信用しない" src="Google 2026年12月3日 発表" accent="#c0392b" />
      <Agencies on={winIn(kAg, E(6))} />
      <Top on={winIn(kQuant, E(7))} title="耐量子暗号" sub="量子計算機でも解きにくい「格子」の問題で作る鍵" accent="#1f8f7a" />
      <Top on={winIn(kSeal, E(8) + 1)} title="見つける AI と、塞ぐ AI" sub="これからの数年の競争" />
      {t < E(lines.length) + 0.4 && <Sub text={subOf(L(cur), chars[cur - 1], t)} />}
      {lines.map((ln, i) => (
        <Sequence key={i} from={Math.round(ln.start * FPS)} layout="none">
          <Audio src={staticFile(`ango/${String(i + 1).padStart(3, '0')}.wav`)} />
        </Sequence>
      ))}
      <BgmTrack totalFrames={total} src="ango/bgm.m4a" />
    </AbsoluteFill>
  );
};
