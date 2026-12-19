// 第3本（2026-12-19 再試作）：新しい題材「AIが公開データから準惑星を見つけた」。新しい舞台＝丘の上の観測所と、写真乾板の光の机。
// 事実：Anthropic 2026-12-08 の記事（1区画あたり最大2万5,000通り・5時間弱・冥王星の約3分の1）、冥王星は1930年発見で1914年の写真に写っていた。
// 画面の組み方：3D観測所 → 3Dの乾板がずれて点が重なる（寄り）→ 点から丸く開いて全画面の扇の図 → 左右に分けて「時間」と「大きさ」
//               → 3Dの古い乾板と虫めがね → 年表（紙）→ 3Dの観測所に戻って、空に「？」の光
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {SceneLint} from '../../SceneLint';
import {BgmTrack} from '../../Bgm';
import {ZSANS} from '../../zfonts';
import {RBox, Shade, Magnifier} from '../../SoftKit';
import {AiNet2} from '../../AiNet2';
import {Person2} from '../../Person2';
import {Tree, Bush, StreetLamp} from '../../TownKit';
import {CharLine, Line, cueOf} from '../cue';
import {Panel, Iris, DTitle, Src, Split, Timeline, Icon, C2, easeOut} from '../kit2/Diag';

export const FPS = 30;
const cl = (v: number) => THREE.MathUtils.clamp(v, 0, 1);
const ip = (t: number, a: number[], b: number[]) => interpolate(t, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const sm = (x: number) => Easing.inOut(Easing.cubic)(cl(x));
type V3 = [number, number, number];
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const Cam: React.FC<{pos: V3; look: V3; fov: number}> = ({pos, look, fov}) => {
  const {camera} = useThree();
  camera.position.set(...pos);
  camera.lookAt(new THREE.Vector3(...look));
  const pc = camera as THREE.PerspectiveCamera;
  pc.fov = fov;
  pc.near = 0.02;
  pc.far = 600;
  pc.updateProjectionMatrix();
  return null;
};
const card: React.CSSProperties = {fontFamily: ZSANS, background: 'rgba(255,255,255,0.95)', borderRadius: 20, boxShadow: '0 8px 24px rgba(20,25,40,0.22)', color: '#1f2633', whiteSpace: 'nowrap'};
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

// ================= 舞台A：丘の上の観測所（夕暮れ〜夜） =================
const Stars: React.FC<{n?: number; r?: number; tw: number}> = ({n = 160, r = 120, tw}) => (
  <group>
    {Array.from({length: n}, (_, i) => {
      const a = rnd(i) * Math.PI * 2, e = 0.08 + rnd(i + 99) * 1.2;
      const p: V3 = [Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r * 0.7 + 4, -Math.abs(Math.sin(a)) * Math.cos(e) * r - 20];
      const s = 0.18 + rnd(i + 7) * 0.32;
      return (
        <mesh key={i} position={p} userData={{lintSkip: true}}>
          <sphereGeometry args={[s * (0.85 + 0.15 * Math.sin(tw * 2 + i)), 6, 4]} />
          <meshBasicMaterial color={i % 9 ? '#fff8e8' : '#bfe0ff'} toneMapped={false} />
        </mesh>
      );
    })}
  </group>
);
// 空の写真1枚（星の点つきの板）。glow で縁が光る
const SkyTile: React.FC<{at: V3; s?: number; seed: number; on: number; glow?: number; mark?: number; q?: number; t: number}> = ({at, s = 1, seed, on, glow = 0, mark = 0, q = 0, t}) =>
  on < 0.01 ? null : (
    <group position={at} scale={s * (0.6 + 0.4 * easeOut(on))} userData={{float: true}}>
      <mesh userData={{lintSkip: true}}>
        <planeGeometry args={[2.2, 1.5]} />
        <meshBasicMaterial color="#0d1630" transparent opacity={0.82 * on} toneMapped={false} />
      </mesh>
      {[[-1.1, 0, 0.03, 1.56], [1.1, 0, 0.03, 1.56], [0, 0.75, 2.26, 0.03], [0, -0.75, 2.26, 0.03]].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, 0.005]} userData={{lintSkip: true}}>
          <planeGeometry args={[w || 0.03, h]} />
          <meshBasicMaterial color={glow > 0.5 ? '#ffb347' : '#8fc3ff'} transparent opacity={on * (0.5 + 0.5 * glow)} toneMapped={false} />
        </mesh>
      ))}
      {Array.from({length: 14}, (_, i) => (
        <mesh key={'s' + i} position={[(rnd(seed * 31 + i) - 0.5) * 2.0, (rnd(seed * 17 + i) - 0.5) * 1.3, 0.01]} userData={{lintSkip: true}}>
          <circleGeometry args={[0.025 + rnd(seed + i) * 0.02, 8]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={on} toneMapped={false} />
        </mesh>
      ))}
      {mark > 0.01 && (
        <group position={[0.35, 0.15, 0.02]}>
          <mesh userData={{lintSkip: true}}>
            <circleGeometry args={[0.07, 16]} />
            <meshBasicMaterial color="#ffb347" toneMapped={false} />
          </mesh>
          <mesh scale={1 + 0.15 * Math.sin(t * 5)} userData={{lintSkip: true}}>
            <ringGeometry args={[0.18 + 0.2 * (1 - mark), 0.22 + 0.2 * (1 - mark), 32]} />
            <meshBasicMaterial color="#ffb347" transparent opacity={mark} toneMapped={false} />
          </mesh>
        </group>
      )}
      {q > 0.01 && (
        <mesh position={[(rnd(seed) - 0.5) * 1.4, (rnd(seed + 3) - 0.5) * 0.8, 0.02]} scale={q * (1 + 0.2 * Math.sin(t * 4 + seed))} userData={{lintSkip: true}}>
          <circleGeometry args={[0.15, 16]} />
          <meshBasicMaterial color="#ffe27a" toneMapped={false} />
        </mesh>
      )}
    </group>
  );
const TILES: V3[] = Array.from({length: 12}, (_, i) => [-5.0 + (i % 6) * 2.64, 9.4 + Math.floor(i / 6) * 1.9, -6 - (i % 3) * 0.4] as V3);
const MANY: V3[] = Array.from({length: 40}, (_, i) => [-17 + (i % 10) * 3.8, 5.2 + Math.floor(i / 10) * 2.4, -12 - (i % 4) * 0.8] as V3);
const Observatory: React.FC<{t: number; f: number; slit: number}> = ({t, f, slit}) => (
  <group>
    {/* 丘 */}
    <mesh position={[0, -18, -2]} userData={{lintSkip: true}}>
      <sphereGeometry args={[20, 64, 32]} />
      <meshStandardMaterial color="#5c7a5a" roughness={1} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, 0]} userData={{lintSkip: true}}>
      <circleGeometry args={[300, 48]} />
      <meshStandardMaterial color="#557055" roughness={1} />
    </mesh>
    {/* 遠くの丘と町の灯り（人が暮らしている） */}
    {[[-40, -60, 26], [30, -70, 30], [0, -90, 34]].map(([x, z, r], i) => (
      <mesh key={'h' + i} position={[x, -r * 0.82, z]} userData={{lintSkip: true}}>
        <sphereGeometry args={[r, 40, 20]} />
        <meshStandardMaterial color={['#2f4237', '#34483c', '#2a3a33'][i]} roughness={1} />
      </mesh>
    ))}
    {Array.from({length: 60}, (_, i) => (
      <mesh key={'w' + i} position={[-50 + rnd(i + 300) * 100, 0.4 + rnd(i + 400) * 2.5, -30 - rnd(i + 500) * 25]} userData={{lintSkip: true}}>
        <boxGeometry args={[0.35, 0.25, 0.1]} />
        <meshBasicMaterial color={i % 5 ? '#ffd27a' : '#fff1c8'} toneMapped={false} />
      </mesh>
    ))}
    {/* 扉までの小道 */}
    <mesh rotation={[-Math.PI / 2 + 0.25, 0, 0]} position={[0, 1.96, 2.6]} userData={{lintSkip: true}}>
      <planeGeometry args={[0.9, 3.2]} />
      <meshStandardMaterial color="#b9a88a" roughness={1} />
    </mesh>
    {/* 小さな望遠鏡（三脚） */}
    <group position={[-1.2, 1.72, 1.4]}>
      {[0, 2.1, 4.2].map((a) => (
        <mesh key={a} position={[Math.sin(a) * 0.15, 0.35, Math.cos(a) * 0.15]} rotation={[Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35]}>
          <cylinderGeometry args={[0.02, 0.02, 0.75, 6]} />
          <meshStandardMaterial color="#444b57" />
        </mesh>
      ))}
      <mesh position={[0.05, 0.85, 0]} rotation={[0, 0, -0.9]}>
        <cylinderGeometry args={[0.07, 0.09, 0.8, 16]} />
        <meshStandardMaterial color="#e8ecf2" metalness={0.3} roughness={0.4} />
      </mesh>
    </group>
    {/* 建物：円い壁・ドーム・扉・窓 */}
    <group position={[0, 2.0, -2]}>
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[2.2, 2.3, 2.4, 48]} />
        <meshStandardMaterial color="#efe7d8" roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.4, 0]}>
        <sphereGeometry args={[2.25, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#d7dde6" roughness={0.7} metalness={0.05} />
      </mesh>
      {/* ドームの細い開き（スリット） */}
      <mesh position={[0, 3.6, 1.25]} rotation={[-0.62, 0, 0]} userData={{lintSkip: true}}>
        <planeGeometry args={[0.7, 2.3 * (0.3 + 0.7 * slit)]} />
        <meshBasicMaterial color="#121a33" toneMapped={false} />
      </mesh>
      <RBox w={0.9} h={1.5} d={0.12} r={0.04} at={[0, 0, 2.24]} color="#6c4f3a" shadow={false} />
      {[-1.25, 1.25].map((x) => (
        <mesh key={x} position={[x, 1.4, 1.86]} rotation={[0, x > 0 ? 0.6 : -0.6, 0]} userData={{lintSkip: true}}>
          <circleGeometry args={[0.26, 20]} />
          <meshBasicMaterial color="#ffd98a" toneMapped={false} />
        </mesh>
      ))}
    </group>
    <Shade w={5.8} d={5.8} at={[0, 2.0, -2]} round o={0.25} />
    {/* 道と木・街灯 */}
    {[-4.8, 4.6, -6.6, 6.2].map((x, i) => (
      <Tree key={i} at={[x, 1.2 - Math.abs(x) * 0.12, -1 + (i % 2) * 1.8]} s={2.1} seed={i + 5} />
    ))}
    <Bush at={[-2.8, 1.75, 0.6]} s={1.6} seed={3} />
    <Bush at={[2.9, 1.75, 0.7]} s={1.5} seed={4} />
    <StreetLamp at={[1.6, 1.9, 1.6]} h={2.4} on />
    {/* 扉の前で空を見上げる観測所の人 */}
    <Person2 at={[1.15, 1.48, 2.5]} rotY={-0.35} s={1} pose="point" face="awe" outfit="coat" cloth="#5a6f9a" hairStyle="short" t={t} />
    {/* 小さな望遠鏡の前のAI（主役は1つ） */}
    <group position={[-2.6, 3.4, 1.6]}>
      <AiNet2 f={f} s={0.3} col="#3f7cff" />
    </group>
  </group>
);

// ================= 舞台B：写真乾板の光の机（x=100） =================
// 5枚の乾板。星の位置は同じ。動く天体だけ1枚ごとに少しずれて写る → ずらして重ねると1点に集まる
const Plate: React.FC<{y: number; dx: number; idx: number; o: number}> = ({y, dx, idx, o}) => (
  <group position={[dx, y, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
      <planeGeometry args={[2.4, 1.6]} />
      <meshStandardMaterial color="#20304d" transparent opacity={0.3} roughness={0.2} depthWrite={false} />
    </mesh>
    {Array.from({length: 10}, (_, i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[(rnd(i * 3) - 0.5) * 2.2, 0.004, (rnd(i * 5) - 0.5) * 1.4]} userData={{lintSkip: true}}>
        <circleGeometry args={[0.014 + rnd(i) * 0.01, 8]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.4} toneMapped={false} />
      </mesh>
    ))}
    {/* 動く天体（かすか）：1枚ごとに右へ 0.16 ずつ */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.5 + idx * 0.16, 0.005, 0.1]} userData={{lintSkip: true}}>
      <circleGeometry args={[0.045, 14]} />
      <meshBasicMaterial color="#ffb347" transparent opacity={o} toneMapped={false} />
    </mesh>
  </group>
);
const LightTable: React.FC<{shift: number; glow: number; t: number}> = ({shift, glow}) => (
  <group position={[100, 0, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} userData={{lintSkip: true}}>
      <planeGeometry args={[20, 14]} />
      <meshStandardMaterial color="#6a6280" roughness={1} />
    </mesh>
    <RBox w={3.6} h={0.8} d={2.6} r={0.06} at={[0, 0, 0]} color="#5b4a3c" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.805, 0]} userData={{lintSkip: true}}>
      <planeGeometry args={[3.0, 2.0]} />
      <meshBasicMaterial color="#f4f1e6" toneMapped={false} />
    </mesh>
    {Array.from({length: 5}, (_, i) => (
      <Plate key={i} idx={i} y={0.83 + i * 0.03} dx={-(i * 0.16) * shift} o={0.9} />
    ))}
    {/* 重なった点の光 */}
    {glow > 0.01 && (
      <mesh position={[-0.5, 0.83 + 4 * 0.03 + 0.02, 0.1]} rotation={[-Math.PI / 2, 0, 0]} scale={0.5 + 0.5 * glow} userData={{lintSkip: true}}>
        <circleGeometry args={[0.07, 20]} />
        <meshBasicMaterial color="#ffcf6a" transparent opacity={glow} toneMapped={false} />
      </mesh>
    )}
    {/* 机の上の小物：ノート・ペン */}
    <RBox w={0.6} h={0.03} d={0.45} r={0.01} at={[1.45, 0.8, 0.95]} color="#e9e0cc" shadow={false} />
    <RBox w={0.5} h={0.02} d={0.03} r={0.01} at={[1.45, 0.83, 0.95]} color="#3f5ea8" shadow={false} />
  </group>
);
// 古い乾板（1914年）と虫めがね（x=200）
const OldPlate: React.FC<{t: number}> = () => (
  <group position={[200, 0, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} userData={{lintSkip: true}}>
      <planeGeometry args={[20, 14]} />
      <meshStandardMaterial color="#7a6552" roughness={1} />
    </mesh>
    <RBox w={3.0} h={0.8} d={2.2} r={0.06} at={[0, 0, 0]} color="#7a5f45" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.805, 0]} userData={{lintSkip: true}}>
      <planeGeometry args={[1.6, 1.2]} />
      <meshBasicMaterial color="#f2ead2" toneMapped={false} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.81, 0]} userData={{lintSkip: true}}>
      <planeGeometry args={[1.3, 1.0]} />
      <meshStandardMaterial color="#2b2720" roughness={0.4} />
    </mesh>
    {Array.from({length: 22}, (_, i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[(rnd(i * 7) - 0.5) * 1.2, 0.815, (rnd(i * 11) - 0.5) * 0.9]} userData={{lintSkip: true}}>
        <circleGeometry args={[0.01 + rnd(i) * 0.01, 8]} />
        <meshBasicMaterial color="#f8f2e0" toneMapped={false} />
      </mesh>
    ))}
    <Magnifier at={[0.18, 0.8, 0.06]} s={1.6} rotY={0.5} />
    {/* 古い札（紙のラベル） */}
    <RBox w={0.5} h={0.012} d={0.18} r={0.005} at={[-0.55, 0.8, 0.58]} color="#e8dcc0" shadow={false} />
  </group>
);

export const Sky: React.FC<{lines: Line[]; chars: CharLine[]; total: number; lint?: boolean}> = ({lines, chars, total, lint}) => {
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

  const kData = C(1, '公開データ'), kPlanet = C(1, '準惑星');
  const kShift = C(2, 'ずらして'), kTry = C(2, '2万5000通り');
  const kHours = C(3, '5時間'), kThird = C(3, '3分の1');
  const k16 = C(4, '16年'), kNotice = C(4, '気づき');
  const kSleep = Math.max(C(5, '眠って'), S(5) - 0.05), kHow = C(5, 'どれだけ');

  // 場面
  const sceneB = t >= S(2) - 0.2 && t < S(4) - 0.2; // 光の机
  const sceneOld = t >= S(4) - 0.2 && t < kSleep; // 古い乾板
  const sceneA2 = t >= kSleep; // 観測所に戻る
  const fan = ip(t, [kTry, kTry + 0.55], [0, 1]) * (1 - ip(t, [S(4) - 0.4, S(4) - 0.1], [0, 1])); // 扇の図（全画面）→ 左右の比べへ
  const splitK = ip(t, [S(3) - 0.1, S(3) + 0.45], [0, 1]); // 字幕が変わる瞬間に左右比べへ（時計の針は「5時間」で動く）
  const tl = ip(t, [k16, k16 + 0.55], [0, 1]) * (1 - ip(t, [kSleep, kSleep + 0.5], [0, 1]));

  const tilesOn = (i: number) => ip(t, [kData + i * 0.05, kData + i * 0.05 + 0.5], [0, 1]);
  const mark = ip(t, [kPlanet, kPlanet + 0.6], [0, 1]);
  const shift = sm(ip(t, [kShift, kShift + 1.0], [0, 1]));
  const glow = ip(t, [kShift + 0.8, kShift + 1.2], [0, 1]);

  let pos: V3, look: V3, fov = 40;
  if (sceneA2) {
    const k = sm(ip(t, [kHow + 0.8, E(5) + 1], [0, 1]));
    pos = lerp3([0, 5.2, 21], [0, 6.0, 25], k);
    look = [0, 6.6, -6];
    fov = 46;
  } else if (sceneOld) {
    pos = [200.9, 2.1, 1.6];
    look = [200.05, 0.8, 0.05];
    fov = 36;
  } else if (sceneB) {
    const k = sm(ip(t, [kShift + 1.2, kTry - 0.3], [0, 1]));
    pos = lerp3([101.4, 2.7, 2.4], [100.6, 2.4, 1.6], k);
    look = lerp3([100.0, 0.9, 0.0], [99.7, 1.0, 0.05], k);
    fov = 38;
  } else {
    const k = sm(ip(t, [kPlanet + 0.8, S(2) - 0.2], [0, 1]));
    const k0 = sm(ip(t, [0, kData - 0.3], [0, 1])); // 最初の語までは、丘へゆっくり近づく（語の前に止まる）
    pos = lerp3(lerp3([0, 3.4, 18.5], [0, 4.2, 14.5], k0), [-0.4, 5.6, 10.5], k);
    look = lerp3([0, 5.0, -3], [-0.8, 7.2, -5], k);
    fov = 44;
  }
  const night = sceneA2 ? 1 : ip(t, [0, kData], [0.55, 0.85]);
  const skyCol = '#' + new THREE.Color('#6f86c4').lerp(new THREE.Color('#34508f'), night).getHexString();

  return (
    <AbsoluteFill style={{background: '#34508f'}}>
      <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} camera={{fov: 40, near: 0.02, far: 600, position: [0, 4, 14]}}>
        <Cam pos={pos} look={look} fov={fov} />
        <color attach="background" args={[sceneB ? '#5d5870' : sceneOld ? '#6a5848' : skyCol]} />
        <hemisphereLight args={['#c9d6ff', '#4a3f35', sceneB || sceneOld ? 0.7 : 0.75]} />
        <directionalLight position={[-6, 10, 8]} intensity={sceneB || sceneOld ? 0.6 : 0.9} color="#ffe6c8" />
        <ambientLight intensity={0.2} />
        {!sceneB && !sceneOld && (
          <>
            <Stars tw={t} />
            <Observatory t={t} f={f} slit={ip(t, [kData - 0.4, kData], [0, 1])} />
            {!sceneA2 && TILES.map((p, i) => <SkyTile key={i} at={[p[0] * (0.4 + 0.6 * tilesOn(i)), 3.8 + (p[1] - 3.8) * tilesOn(i), p[2]]} seed={i + 1} on={tilesOn(i)} glow={i === 3 ? mark : 0} mark={i === 3 ? mark : 0} t={t} />)}
            {sceneA2 && MANY.map((p, i) => <SkyTile key={i} at={p} s={1.2} seed={i + 20} on={ip(t, [kSleep + rnd(i) * 0.4, kSleep + 0.4 + rnd(i) * 0.4], [0, 1])} q={i % 5 === 2 ? ip(t, [kHow + rnd(i + 5) * 0.8, kHow + 0.3 + rnd(i + 5) * 0.8], [0, 1]) : 0} t={t} />)}
            <pointLight position={[1.6, 4.4, 1.8]} intensity={4} distance={6} color="#ffd98a" />
          </>
        )}
        {sceneB && (
          <>
            <pointLight position={[100, 3.2, 1.0]} intensity={8} distance={7} color="#fff1d8" />
            <LightTable shift={shift} glow={glow} t={t} />
          </>
        )}
        {sceneOld && (
          <>
            <pointLight position={[200.3, 2.6, 0.8]} intensity={8} distance={6} color="#ffe2b0" />
            <OldPlate t={t} />
          </>
        )}
        {lint ? <SceneLint s={f} tag={'3D 観測所'} /> : null}
      </ThreeCanvas>

      {/* 冒頭の一言 */}
      {t < kData + 0.4 && (
        <div style={{position: 'absolute', left: '50%', top: 64, transform: 'translate(-50%, 0)', opacity: ip(t, [0.15, 0.35, kData, kData + 0.3], [0, 1, 1, 0]), fontFamily: ZSANS, fontSize: 88, fontWeight: 900, color: '#fff', WebkitTextStroke: '14px #1d2a4f', paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>
          AIが、<span style={{color: '#ffb347'}}>新しい準惑星</span>を見つけた
        </div>
      )}
      {/* ① 3Dの上の短い札 */}
      {t > kData && t < S(2) && (
        <div style={{...card, position: 'absolute', left: 60, top: 60, padding: '12px 28px', opacity: winIn(kData, kPlanet - 0.1), fontSize: 40, fontWeight: 900}}>
          誰でも見られる<span style={{color: C2.blue}}>望遠鏡の公開データ</span>
          <div style={{fontSize: 24, fontWeight: 700, color: C2.sub, marginTop: 4}}>何年分もの空の写真</div>
        </div>
      )}
      {t > kPlanet && t < S(2) && (
        <div style={{...card, position: 'absolute', left: 60, top: 60, padding: '12px 28px', opacity: winIn(kPlanet, S(2) - 0.3), fontSize: 44, fontWeight: 900}}>
          新しい<span style={{color: '#e08a1e'}}>準惑星</span>
          <div style={{fontSize: 24, fontWeight: 700, color: C2.sub, marginTop: 4}}>Anthropic 2026年12月8日の記事より</div>
        </div>
      )}
      {/* ② 光の机：ずらす前と後 */}
      {sceneB && t < kTry && (
        <div style={{...card, position: 'absolute', left: 60, top: 60, padding: '12px 28px', fontSize: 40, fontWeight: 900, opacity: ip(t, [S(2), S(2) + 0.3], [0, 1])}}>
          {t < kShift ? '同じ空の写真を重ねる' : <>少しずつ<span style={{color: '#e08a1e'}}>ずらして</span>重ねる</>}
          <div style={{fontSize: 24, fontWeight: 700, color: C2.sub, marginTop: 4}}>{t < kShift ? '動く天体は、1枚ごとに少しずれて写る' : '動く天体の点が1つに重なって、明るくなる'}</div>
        </div>
      )}
      {/* ③ 扇の図（全画面）：重なった点から丸く開く */}
      <Iris cx={760} cy={560} k={fan}>
        <Panel kind="night">
          <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 760px 600px, #4a6fb0 0%, #2f5590 45%, #284a80 100%)'}} />
          <DTitle dark text="1区画ごとに、動き方を総当たり" sub="向きと速さを変えて、ずらし方を試す" />
          <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
            {Array.from({length: 72}, (_, i) => {
              const a = (i / 72) * Math.PI * 2, len = 120 + (i % 4) * 90, kk = easeOut(ip(t, [kTry + 0.2 + (i % 12) * 0.03, kTry + 0.9 + (i % 12) * 0.03], [0, 1]));
              return <line key={i} x1={760} y1={600} x2={760 + Math.cos(a) * len * kk} y2={600 + Math.sin(a) * len * kk} stroke={i % 4 === 0 ? '#ffb347' : 'rgba(150,200,255,0.55)'} strokeWidth={i % 4 === 0 ? 4 : 2} />;
            })}
            <circle cx={760} cy={600} r={14} fill="#ffcf6a" />
          </svg>
          <div style={{position: 'absolute', left: 1180, top: 420, fontFamily: ZSANS, color: '#fff'}}>
            <div style={{fontSize: 34, fontWeight: 800, opacity: 0.8}}>試した動き方（1区画あたり）</div>
            <div style={{fontSize: 120, fontWeight: 900, color: '#ffb347', lineHeight: 1.1}}>
              {t < kTry ? '0' : Math.round(25000 * easeOut(ip(t, [kTry, kTry + 1.2], [0, 1]))).toLocaleString()}
            </div>
            <div style={{fontSize: 40, fontWeight: 900}}>最大 2万5,000通り</div>
          </div>
          <Src dark text="Anthropic「A new dwarf planet hidden in public data」2026年12月8日" />
        </Panel>
        {/* 左右の比べ：時間と大きさ */}
        {splitK > 0 && (
          <Split
            k={splitK}
            lt="かかった時間"
            rt="大きさ"
            left={
              <svg width={960} height={1080}>
                <circle cx={480} cy={540} r={190} fill="#fff" stroke={C2.ink} strokeWidth={8} />
                {Array.from({length: 12}, (_, i) => <line key={i} x1={480 + Math.sin((i / 12) * Math.PI * 2) * 170} y1={540 - Math.cos((i / 12) * Math.PI * 2) * 170} x2={480 + Math.sin((i / 12) * Math.PI * 2) * 186} y2={540 - Math.cos((i / 12) * Math.PI * 2) * 186} stroke={C2.ink} strokeWidth={5} />)}
                {(() => {
                  const a = (4.8 / 12) * Math.PI * 2 * easeOut(ip(t, [kHours, kHours + 1.0], [0, 1]));
                  const x = 480 + Math.sin(a) * 150, y = 540 - Math.cos(a) * 150;
                  return <path d={`M480 540 L480 390 A150 150 0 ${a > Math.PI ? 1 : 0} 1 ${x} ${y} Z`} fill={C2.orange} opacity={0.75} />;
                })()}
                <circle cx={480} cy={540} r={12} fill={C2.ink} />
                <text x={480} y={820} textAnchor="middle" fontFamily={ZSANS} fontSize={84} fontWeight={900} fill={C2.ink} opacity={ip(t, [kHours, kHours + 0.3], [0, 1])}>5時間弱</text>
              </svg>
            }
            right={
              <svg width={960} height={1080}>
                <circle cx={360} cy={520} r={200} fill="#c9c2b5" />
                <text x={360} y={790} textAnchor="middle" fontFamily={ZSANS} fontSize={44} fontWeight={900} fill={C2.ink}>冥王星</text>
                <g opacity={ip(t, [kThird, kThird + 0.3], [0, 1])} transform={`translate(720 ${520 + 200 - 67}) scale(${0.6 + 0.4 * easeOut(ip(t, [kThird, kThird + 0.5], [0, 1]))})`}>
                  <circle cx={0} cy={0} r={67} fill="#e9a25a" />
                </g>
                <line x1={360} y1={720} x2={720} y2={720} stroke={C2.sub} strokeWidth={3} strokeDasharray="8 8" opacity={ip(t, [kThird, kThird + 0.3], [0, 1])} />
                <text x={720} y={790} textAnchor="middle" fontFamily={ZSANS} fontSize={44} fontWeight={900} fill="#c0701e" opacity={ip(t, [kThird, kThird + 0.3], [0, 1])}>直径で、およそ3分の1</text>
                <text x={720} y={840} textAnchor="middle" fontFamily={ZSANS} fontSize={28} fontWeight={700} fill={C2.sub} opacity={ip(t, [kThird, kThird + 0.3], [0, 1])}>直径 約700〜900km</text>
              </svg>
            }
          />
        )}
      </Iris>
      {/* ④ 古い乾板の札 */}
      {sceneOld && t < k16 + 0.15 && (
        <div style={{...card, position: 'absolute', left: 60, top: 60, padding: '12px 28px', fontSize: 40, fontWeight: 900, opacity: ip(t, [S(4) - 0.1, S(4) + 0.2], [0, 1])}}>
          1914年の写真乾板
          <div style={{fontSize: 24, fontWeight: 700, color: C2.sub, marginTop: 4}}>冥王星は、もう写っていた</div>
        </div>
      )}
      {/* ④ 年表（紙）：虫めがねの位置から開く */}
      <Iris cx={1000} cy={520} k={tl}>
        <Panel kind="paper">
          <DTitle text={t < kNotice ? '冥王星：写ってから、見つかるまで' : '16年間、誰も気づかなかった'} />
          <Timeline
            x={260}
            y={560}
            w={1400}
            draw={ip(t, [k16, k16 + 0.8], [0, 1])}
            span={[0.2, 0.8]}
            ticks={[
              {at: 0.2, label: '1914年', sub: '写真に写っていた', on: ip(t, [k16 + 0.1, k16 + 0.4], [0, 1]), up: true},
              {at: 0.8, label: '1930年', sub: '2枚の写真を見比べて発見', on: ip(t, [k16 + 0.4, k16 + 0.7], [0, 1]), up: true, color: '#c0701e'},
            ]}
          />
          <div style={{position: 'absolute', left: 260 + 1400 * 0.5 - 140, top: 610, width: 280, textAlign: 'center', fontFamily: ZSANS, fontSize: 64, fontWeight: 900, color: '#c0701e', opacity: ip(t, [k16 + 0.6, k16 + 0.9], [0, 1])}}>16年</div>
          <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
            <g opacity={ip(t, [kNotice, kNotice + 0.3], [0, 1])}>
              <Icon kind="eye" x={890} y={740} s={150} on={ip(t, [kNotice, kNotice + 0.4], [0, 1])} />
              <Icon kind="cross" x={990} y={720} s={70} on={ip(t, [kNotice + 0.1, kNotice + 0.4], [0, 1])} />
            </g>
          </svg>
          <Src text="写真：1914年（ドイツ）ほか／発見：1930年 ローウェル天文台" />
        </Panel>
      </Iris>
      {/* ⑤ 最後の問い */}
      {sceneA2 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', opacity: ip(t, [kHow + 0.2, kHow + 0.6], [0, 1]), fontFamily: ZSANS, fontSize: 80, fontWeight: 900, color: '#fff', WebkitTextStroke: '12px #1d2a4f', paintOrder: 'stroke fill'}}>
          眠っている記録に、<span style={{color: '#ffe27a'}}>あといくつ？</span>
        </div>
      )}
      {t < E(lines.length) + 0.4 && <Sub text={subOf(L(cur), chars[cur - 1], t)} />}
      {lines.map((ln, i) => (
        <Sequence key={i} from={Math.round(ln.start * FPS)} layout="none">
          <Audio src={staticFile(`sky/${String(i + 1).padStart(3, '0')}.wav`)} />
        </Sequence>
      ))}
      <BgmTrack totalFrames={total} src="sky/bgm.m4a" />
    </AbsoluteFill>
  );
};
