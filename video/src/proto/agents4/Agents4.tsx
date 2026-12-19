// AIの社員証 第4改善版（2026-12-19 再試作）。GPTの独立評価（3D空間の作り込み・2D図解の多様化）とKOHの承認を受けて。
// 同じ台本・同じ声。画面の組み方を5種類に分ける：
//  ① 3Dの街と本社 → 「5300人」で正面の壁が持ち上がり、中のオフィスが見える（人形の家）＋右に2Dの棒（3Dと2Dを同時に）
//  ② 1台の机に寄る（3Dの寄り）→「ふだ」で社員証がAIに付く
//  ③ AIの位置から丸く開いて青図（2Dの流れ図）→「閉じて」で外への矢印が壁で止まる（門は最初から鍵の形）
//  ④ 管理室（3D）＋右半分に青図の仕組み →「切れる」でレバーと回線が同時に止まる
//  ⑤ 紙の面に 人1人とAI8体のアイコン（2D全画面）
import React from 'react';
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
import {Desk, OfficeChair, Plant, Window as RWindow, Whiteboard, WallClock, Bookshelf} from '../../RoomKit';
import {DesktopPC} from '../../InfraKit';
import {Tree, Bush, StreetLamp, Bench, Cloud, Car} from '../../TownKit';
import {CharLine, Line, cueOf} from '../cue';
import {Panel, Iris, DTitle, Src, BarRace, Flow, IconRow, C2, easeOut} from '../kit2/Diag';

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
  pc.far = 500;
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

// ================= 舞台①：街と本社（実寸：人 s=1 ≒ 1.7） =================
const FH = 3.0, BW = 12, BD = 5.2, NF = 3; // 階の高さ・幅・奥行き・階数
const CARPET = ['#dfe8e3', '#e6e0ef', '#efe5d6'];
// 各階の机（x）。人とAIの位置もここから決める
const DESKS = [-4.2, -1.4, 1.4, 4.2];
const AI_DOT = '#5fb8ff', AI_OFF = '#a4acb6';

const Floor: React.FC<{fl: number; t: number; people: number; ai: number; live: number}> = ({fl, t, people, ai, live}) => {
  const y = fl * FH;
  return (
    <group position={[0, y, 0]}>
      {/* 床（カーペット）と天井の明かり */}
      <RBox w={BW - 0.3} h={0.03} d={BD - 0.3} r={0.01} at={[0, 0.2, 0]} color={CARPET[fl]} shadow={false} />
      {[-3.6, 0, 3.6].map((x) => (
        <mesh key={x} position={[x, FH - 0.04, -0.4]} userData={{lintSkip: true}}>
          <boxGeometry args={[2.2, 0.04, 0.5]} />
          <meshStandardMaterial color="#fffdf2" emissive="#fff6d8" emissiveIntensity={0.9} />
        </mesh>
      ))}
      {/* 奥の壁の窓 */}
      {[-4.2, -1.4, 1.4, 4.2].map((x) => (
        <RWindow key={x} at={[x, 0.2, -BD / 2 + 0.16]} w={1.9} h={1.4} sill={0.95} />
      ))}
      {/* 机・椅子・パソコン・人 */}
      {DESKS.map((x, i) => (
        <group key={i}>
          <Desk at={[x, 0.2, -0.7]} w={1.6} d={0.8} />
          <DesktopPC at={[x - 0.25, 0.2 + 0.79, -0.85]} on={1} />
          <OfficeChair at={[x - 0.2, 0.2, 0.15]} rotY={Math.PI} />
          {people > 0.01 && (
            <group scale={[1, ease(people - i * 0.06), 1]} position={[0, 0.2, 0]}>
              <Person2 at={[x + 0.45, 0, 0.0]} rotY={Math.PI + 0.35} s={1} pose={(i + fl) % 3 === 0 ? 'typing' : (i + fl) % 3 === 1 ? 'tablet' : 'think'} t={t} outfit={(i + fl) % 2 ? 'shirt' : 'tee'} hairStyle={(i + fl) % 3 === 0 ? 'bob' : 'short'} face="focus" />
            </group>
          )}
          {/* AI：1人のそばに8体（人1人に約8体を絵にした数） */}
          {Array.from({length: 8}, (_, j) => {
            const o = ease((ai - (fl * 4 + i) * 0.012 - j * 0.01) * 1.0);
            if (o < 0.01) return null;
            const ax = x - 0.7 + (j % 4) * 0.46, ay = 2.05 + Math.floor(j / 4) * 0.42 + Math.sin(t * 2 + j + i) * 0.03 * live, az = -0.9 + ((j % 2) - 0.5) * 0.2;
            const col = live > 0.5 ? AI_DOT : AI_OFF;
            return (
              <mesh key={j} position={[ax, ay, az]} scale={o} userData={{float: true}}>
                <sphereGeometry args={[0.13, 18, 12]} />
                <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.6 * live + 0.05} roughness={0.35} />
              </mesh>
            );
          })}
        </group>
      ))}
      {/* 壁ぎわの小物 */}
      <Plant at={[-BW / 2 + 0.6, 0.2, -BD / 2 + 0.7]} s={1.1} seed={fl} />
      <Plant at={[BW / 2 - 0.6, 0.2, -BD / 2 + 0.7]} s={1.0} seed={fl + 3} />
    </group>
  );
};
const ease = (x: number) => easeOut(cl(x));

const HQ: React.FC<{t: number; open: number; people: number; ai: number; live: number}> = ({t, open, people, ai, live}) => (
  <group>
    {/* 土台・床板・屋根 */}
    <RBox w={BW + 0.6} h={0.2} d={BD + 0.6} r={0.05} at={[0, 0, 0]} color="#d9d2c3" />
    {Array.from({length: NF}, (_, fl) => (
      <RBox key={'sl' + fl} w={BW} h={0.14} d={BD} r={0.03} at={[0, fl * FH + 0.06, 0]} color="#ece6da" shadow={false} />
    ))}
    <RBox w={BW + 0.3} h={0.3} d={BD + 0.3} r={0.06} at={[0, NF * FH, 0]} color="#c9d3de" shadow={false} />
    <RBox w={2.4} h={0.6} d={1.6} r={0.08} at={[2.6, NF * FH + 0.3, -0.8]} color="#aeb9c6" shadow={false} />
    {/* 奥の壁・横の壁 */}
    <RBox w={BW} h={NF * FH} d={0.16} r={0.03} at={[0, 0.2, -BD / 2 + 0.08]} color="#f3efe7" shadow={false} />
    {[-1, 1].map((s) => (
      <RBox key={s} w={0.18} h={NF * FH} d={BD} r={0.03} at={[s * (BW / 2 - 0.09), 0.2, 0]} color="#e7ded0" shadow={false} />
    ))}
    {Array.from({length: NF}, (_, fl) => (
      <Floor key={fl} fl={fl} t={t} people={people} ai={ai} live={live} />
    ))}
    {/* 正面の壁（窓の格子・入口・ひさし）：「5300人」で持ち上がって中が見える */}
    {open < 0.999 && (
      <group position={[0, open * (NF * FH + 3), BD / 2 + 0.08 + open * 1.5]}>
        {Array.from({length: NF}, (_, fl) => (
          <group key={fl} position={[0, fl * FH, 0]}>
            <RBox w={BW} h={FH} d={0.12} r={0.03} at={[0, 0.06, 0]} color="#f6f1e8" shadow={false} />
            {Array.from({length: 6}, (_, i) =>
              fl === 0 && (i === 2 || i === 3) ? null : (
                <group key={i}>
                  <mesh position={[-BW / 2 + 1 + i * 2, 1.55, 0.07]} userData={{lintSkip: true}}>
                    <planeGeometry args={[1.5, 1.5]} />
                    <meshStandardMaterial color="#a9d2ef" emissive="#cfe9ff" emissiveIntensity={0.25} roughness={0.15} />
                  </mesh>
                  <RBox w={1.6} h={0.08} d={0.1} r={0.02} at={[-BW / 2 + 1 + i * 2, 0.76, 0.08]} color="#ffffff" shadow={false} />
                  <RBox w={0.06} h={1.5} d={0.08} r={0.01} at={[-BW / 2 + 1 + i * 2, 0.84, 0.09]} color="#ffffff" shadow={false} />
                </group>
              ),
            )}
          </group>
        ))}
        {/* 入口とひさし */}
        <mesh position={[0, 1.25, 0.08]} userData={{lintSkip: true}}>
          <planeGeometry args={[2.6, 2.3]} />
          <meshStandardMaterial color="#7fb3d9" roughness={0.2} />
        </mesh>
        <RBox w={3.4} h={0.16} d={1.2} r={0.05} at={[0, 2.5, 0.6]} color="#3e6c8f" shadow={false} />
      </group>
    )}
  </group>
);

const Street: React.FC<{t: number}> = ({t}) => (
  <group>
    {/* 地面：芝・歩道・車道 */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} userData={{lintSkip: true}}>
      <planeGeometry args={[200, 200]} />
      <meshStandardMaterial color="#bfdcab" roughness={1} />
    </mesh>
    <RBox w={60} h={0.08} d={4.2} r={0.02} at={[0, -0.02, BD / 2 + 3.1]} color="#e8e1d2" shadow={false} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, BD / 2 + 8.6]} userData={{lintSkip: true}}>
      <planeGeometry args={[60, 6.6]} />
      <meshStandardMaterial color="#6f7782" roughness={0.95} />
    </mesh>
    {Array.from({length: 14}, (_, i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-26 + i * 4, 0.012, BD / 2 + 8.6]} userData={{lintSkip: true}}>
        <planeGeometry args={[1.8, 0.16]} />
        <meshStandardMaterial color="#f4f1e8" />
      </mesh>
    ))}
    {/* 縁石 */}
    <RBox w={60} h={0.16} d={0.22} r={0.03} at={[0, -0.02, BD / 2 + 5.2]} color="#cfc8b8" shadow={false} />
    {/* 木・植え込み・街灯・ベンチ */}
    {[-9.5, -7.6, 8.2, 10.4].map((x, i) => (
      <Tree key={i} at={[x, 0, BD / 2 + 2.6 - (i % 2) * 1.2]} s={2.6} seed={i + 2} />
    ))}
    {[-7.2, 7.2].map((x, i) => (
      <Bush key={i} at={[x, 0, BD / 2 + 1.0]} s={1.8} seed={i} />
    ))}
    <StreetLamp at={[-6.4, 0, BD / 2 + 4.8]} h={4.2} />
    <StreetLamp at={[6.4, 0, BD / 2 + 4.8]} h={4.2} />
    <Bench at={[8.6, 0, BD / 2 + 3.8]} rotY={Math.PI} />
    {/* 歩道を歩く人（暮らしの気配） */}
    {t < 9.5 && <Person2 at={[-5 + 0.9 * t, 0.06, BD / 2 + 3.6]} rotY={Math.PI / 2} s={1} walk={t * 6} outfit="coat" cloth="#7a8fb8" hairStyle="short" t={t} />}
    {t < 9.5 && <Person2 at={[5 - 0.8 * t, 0.06, BD / 2 + 2.4]} rotY={-Math.PI / 2} s={1} walk={t * 5.5} outfit="hoodie" cloth="#e7a04a" hairStyle="bob" hair="#4a3226" bag t={t} />}
    {/* 止まっている車（道の向きにそろえる） */}
    <Car at={[-11, 0, BD / 2 + 7.2]} rotY={Math.PI / 2} color="#e7a04a" s={2.2} />
    <Car at={[12.5, 0, BD / 2 + 10.0]} rotY={-Math.PI / 2} color="#5b8fd6" s={2.2} />
    {/* 遠くの街並み */}
    {[[-20, -14, 6, '#f2c9a8'], [-13, -18, 9, '#bcd8c8'], [15, -15, 7, '#c8c4e8'], [21, -10, 5, '#f1dfa0'], [6, -22, 11, '#d8e2ee'], [-4, -24, 8, '#f0d2c4']].map(([x, z, h, c], i) => (
      <group key={i}>
        <RBox w={5} h={h as number} d={5} r={0.2} at={[x as number, 0, z as number]} color={c as string} />
        {Array.from({length: Math.floor((h as number) / 1.6)}, (_, k) => (
          <mesh key={k} position={[x as number, 1 + k * 1.6, (z as number) + 2.52]} userData={{lintSkip: true}}>
            <planeGeometry args={[3.6, 0.6]} />
            <meshStandardMaterial color="#9cc6e6" />
          </mesh>
        ))}
      </group>
    ))}
    <Cloud at={[-14, 16, -30]} s={4} drift={t * 0.1} seed={1} />
    <Cloud at={[16, 18, -34]} s={5} drift={t * 0.1} seed={2} />
  </group>
);

// ================= 舞台②：1台の机の寄り（x=100 に別に置く） =================
const IdCard: React.FC<{k: number; pop: number}> = ({k, pop}) => (
  <group scale={0.8 * (1 + 0.25 * pop)}>
    <RBox w={0.34} h={0.22} d={0.02} r={0.02} at={[0, 0, 0]} color="#ffffff" shadow={false} />
    {k > 0.6 && (
      <>
        <mesh position={[0, 0.17, 0.012]} userData={{lintSkip: true}}>
          <planeGeometry args={[0.34, 0.06]} />
          <meshStandardMaterial color="#2f6fd0" />
        </mesh>
        <mesh position={[-0.09, 0.09, 0.012]} userData={{lintSkip: true}}>
          <planeGeometry args={[0.09, 0.09]} />
          <meshStandardMaterial color="#9ec3f0" />
        </mesh>
        {[0.12, 0.07].map((y, i) => (
          <mesh key={i} position={[0.06, y, 0.012]} userData={{lintSkip: true}}>
            <planeGeometry args={[0.14 - i * 0.04, 0.02]} />
            <meshStandardMaterial color="#5a6575" />
          </mesh>
        ))}
      </>
    )}
  </group>
);
const DeskSet: React.FC<{t: number; f: number; card: number; pop: number}> = ({t, f, card, pop}) => {
  // カードは右上の空中から、AIの下へ（付いた後は紐でぶら下がる）
  const cp = lerp3([1.4, 2.4, 0.4], [0.5, 1.13, -0.38], sm(card));
  return (
    <group position={[100, 0, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 0]} userData={{lintSkip: true}}>
        <planeGeometry args={[14, 10]} />
        <meshStandardMaterial color="#e6e0ef" roughness={1} />
      </mesh>
      <RBox w={8} h={3.2} d={0.14} r={0.02} at={[0, 0, -1.4]} color="#f3efe7" shadow={false} />
      <RWindow at={[-1.6, 0, -1.32]} w={1.8} h={1.3} sill={1.0} />
      <Whiteboard at={[1.9, 1.0, -1.32]} w={1.6} h={1.0} drawn />
      <WallClock at={[0.3, 2.55, -1.333]} r={0.16} hour={10} />
      <Desk at={[0, 0, -0.5]} w={1.8} d={0.8} />
      <DesktopPC at={[-0.35, 0.79, -0.7]} on={1} />
      <Plant at={[-1.5, 0, -0.9]} s={1.1} seed={4} />
      <Bookshelf at={[3.0, 0, -1.1]} w={1.0} h={1.8} seed={2} />
      <OfficeChair at={[-0.3, 0, 0.35]} rotY={Math.PI} />
      <Person2 at={[1.25, 0, -0.15]} rotY={-Math.PI * 0.62} s={1} pose="tablet" t={t} outfit="shirt" hairStyle="bob" face={card > 0.9 ? "smile" : "focus"} />
      {/* 主役のAI（1画面に1つ） */}
      <group position={[0.5, 1.62, -0.45]}>
        <AiNet2 f={f} s={0.16} col="#3f7cff" />
      </group>
      {/* 社員証と紐 */}
      {card > 0.01 && (
        <group position={cp} userData={{float: true}}>
          <IdCard k={card} pop={pop} />
        </group>
      )}
      {card > 0.95 && (
        <mesh position={[0.5, 1.355, -0.4]} userData={{lintSkip: true}}>
          <cylinderGeometry args={[0.006, 0.006, 0.09, 6]} />
          <meshStandardMaterial color="#2f6fd0" />
        </mesh>
      )}
    </group>
  );
};

// ================= 舞台④：管理室（x=-100） =================
const BigLever: React.FC<{down: number}> = ({down}) => (
  <group>
    <RBox w={0.9} h={1.2} d={0.4} r={0.06} at={[0, 0, 0]} color="#e7e2d8" />
    {[-0.3, -0.1, 0.1, 0.3].map((x, i) => (
      <mesh key={i} position={[x, 0.45, 0.205]} rotation={[0, 0, 0.6]} userData={{lintSkip: true}}>
        <planeGeometry args={[0.09, 0.3]} />
        <meshStandardMaterial color="#2b2b2b" />
      </mesh>
    ))}
    <mesh position={[0, 0.45, 0.203]} userData={{lintSkip: true}}>
      <planeGeometry args={[0.86, 0.22]} />
      <meshStandardMaterial color="#f2c230" />
    </mesh>
    <mesh position={[0, 0.9, 0.24]} userData={{lintSkip: true}}>
      <sphereGeometry args={[0.07, 16, 12]} />
      <meshStandardMaterial color="#2b313a" />
    </mesh>
    <group position={[0, 0.9, 0.24]} rotation={[-0.6 + down * 1.5, 0, 0]} userData={{float: true}}>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 0.5, 12]} />
        <meshStandardMaterial color="#c9ced6" metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.58, 0]}>
        <sphereGeometry args={[0.09, 20, 14]} />
        <meshStandardMaterial color="#e2483d" roughness={0.4} />
      </mesh>
    </group>
  </group>
);
const AdminRoom: React.FC<{t: number; lever: number; live: number}> = ({t, lever, live}) => (
  <group position={[-100, 0, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} userData={{lintSkip: true}}>
      <planeGeometry args={[14, 10]} />
      <meshStandardMaterial color="#d3dbe4" roughness={1} />
    </mesh>
    <RBox w={9} h={3.4} d={0.14} r={0.02} at={[0, 0, -1.6]} color="#e9eef3" shadow={false} />
    {/* 壁の大きな画面：3つの階のAI（切ると灰色） */}
    <RBox w={3.6} h={2.0} d={0.08} r={0.04} at={[-2.0, 1.0, -1.5]} color="#26303d" shadow={false} />
    {Array.from({length: 3}, (_, r) =>
      Array.from({length: 12}, (_, c) => (
        <mesh key={r + '-' + c} position={[-3.55 + c * 0.28, 1.45 + r * 0.55, -1.44]} userData={{lintSkip: true}}>
          <circleGeometry args={[0.08, 16]} />
          <meshBasicMaterial color={live > 0.5 ? '#5fb8ff' : '#59626e'} toneMapped={false} />
        </mesh>
      )),
    )}
    {/* 回線の束（壁の上をはしる）：切ると暗く */}
    <mesh position={[2.6, 2.9, -1.45]} rotation={[0, 0, Math.PI / 2]} userData={{lintSkip: true}}>
      <cylinderGeometry args={[0.07, 0.07, 3.6, 12]} />
      <meshStandardMaterial color={mixc('#59616b', '#5fb8ff', live)} emissive={mixc('#000000', '#2f7fd0', live)} />
    </mesh>
    {/* 操作卓 */}
    <Desk at={[-2.0, 0, -0.5]} w={2.4} d={0.8} top="#5a6472" />
    <DesktopPC at={[-2.6, 0.79, -0.7]} on={1} />
    <DesktopPC at={[-1.5, 0.79, -0.7]} on={1} accent="#f0a040" />
    <Plant at={[-4.4, 0, -1.1]} s={1.1} seed={6} />
    {/* 大きなレバー（壁ぎわ）と管理する人 */}
    <group position={[0.0, 0, -1.2]}>
      <BigLever down={lever} />
    </group>
    <Person2 at={[-0.75, 0, -0.45]} rotY={0.7} s={1} pose={lever > 0.05 ? 'point' : 'none'} face={lever > 0.05 ? 'determined' : 'focus'} t={t} outfit="shirtTie" hairStyle="short" />
  </group>
);

export const Agents4: React.FC<{lines: Line[]; chars: CharLine[]; total: number; lint?: boolean}> = ({lines, chars, total, lint}) => {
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

  // 状態
  const open = sm(ip(t, [kPeople, kPeople + 0.7], [0, 1])); // 正面の壁が上がる
  const people = ip(t, [kPeople, kPeople + 0.6], [0, 1.3]);
  const ai = ip(t, [kAI, kAI + 0.9], [0, 1.3]);
  const cardK = ip(t, [kTag, kTag + 0.45], [0, 1]);
  const pop = Math.sin(Math.PI * cl((t - kTag - 0.4) / 0.4));
  const lever = ip(t, [kCut, kCut + 0.35], [0, 1]);
  const live = 1 - lever;

  // 場面の区切り
  const sceneB = t >= S(2) - 0.2; // 机の寄り
  const irisBP = ip(t, [kOut, kOut + 0.55], [0, 1]) * (1 - ip(t, [S(3) - 0.35, S(3) + 0.15], [0, 1])); // 青図（全画面）
  const sceneC = t >= S(3) - 0.35; // 管理室
  const irisEnd = ip(t, [kRatioS - 0.05, kRatioS + 0.45], [0, 1]); // 字幕が「人1人に」へ変わる瞬間に開く（8体の印は語の瞬間） // 紙の面

  // カメラ（語の前後は止める。動かすのは語のあと）
  let pos: V3, look: V3, fov = 40;
  if (!sceneB) {
    const k = sm(ip(t, [kAI + 0.8, S(2) - 0.2], [0, 1]));
    pos = lerp3([3.2, 6.2, 26], [2.4, 5.6, 21], k);
    look = lerp3([3.6, 4.2, 0], [3.2, 4.4, 0], k);
    fov = 40;
  } else if (!sceneC) {
    const k = sm(ip(t, [S(2) - 0.2, kTag - 0.5], [0, 1])); // 寄りは「ふだ」の前に済ませ、語の間は止める
    pos = lerp3([101.9, 2.1, 3.9], [101.5, 1.95, 3.3], k);
    look = [100.15, 1.3, -0.4];
    fov = 36;
  } else {
    const k = sm(ip(t, [kCut + 0.8, kEight - 0.3], [0, 1]));
    pos = lerp3([-98.6, 1.8, 4.4], [-98.6, 2.0, 5.0], k);
    look = [-98.6, 1.2, -0.8];
    fov = 42;
  }

  // 青図（③）のノード
  const bpNodes = [
    {id: 'ai', x: 420, y: 560, label: 'AI', sub: '身元の札つき', icon: 'ai' as const, on: ip(t, [kOut, kOut + 0.3], [0, 1])},
    {id: 'gate', x: 960, y: 560, label: '社内の門', sub: '最初から閉', icon: 'lock' as const, color: '#ffcf6a', on: ip(t, [kOut + 0.1, kOut + 0.4], [0, 1]), hl: ip(t, [kClose, kClose + 0.6], [0, 1])},
    {id: 'net', x: 1500, y: 560, label: '外のネット', icon: 'globe' as const, on: ip(t, [kOut + 0.2, kOut + 0.5], [0, 1])},
  ];
  const bpEdges = [
    {from: 'ai', to: 'gate', k: ip(t, [kOut + 0.3, kOut + 1.0], [0, 1])},
    {from: 'gate', to: 'net', k: ip(t, [kClose, kClose + 0.8], [0, 1]), blocked: 1, color: '#ff9a7a'},
  ];
  // 管理の青図（④の右半分）
  const adOn = ip(t, [kAdmin, kAdmin + 0.4], [0, 1]) * (1 - irisEnd);
  const adNodes = [
    {id: 'adm', x: 1240, y: 330, label: '管理する人', icon: 'person' as const, on: adOn},
    {id: 'sw', x: 1640, y: 330, label: '切りかえ', icon: 'switch' as const, on: adOn, hl: ip(t, [kCut, kCut + 0.6], [0, 1])},
    {id: 'line', x: 1640, y: 680, label: '回線', icon: 'server' as const, color: live > 0.5 ? '#7cc4ff' : '#8a93a0', on: adOn},
    {id: 'ais', x: 1240, y: 680, label: 'AI 4万3000体', icon: 'ai' as const, color: live > 0.5 ? undefined : '#8a93a0', on: adOn},
  ];
  const adEdges = [
    {from: 'adm', to: 'sw', k: adOn},
    {from: 'sw', to: 'line', k: adOn},
    {from: 'line', to: 'ais', k: adOn, blocked: lever > 0.05 ? 1 : 0, color: live > 0.5 ? '#7cc4ff' : '#ff9a7a'},
  ];

  return (
    <AbsoluteFill style={{background: '#cfe6f3'}}>
      <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} camera={{fov: 40, near: 0.05, far: 500, position: [0, 6, 20]}}>
        <Cam pos={pos} look={look} fov={fov} />
        <color attach="background" args={[sceneB && !sceneC ? '#efe9dc' : sceneC ? '#e3e9ef' : '#cfe6f3']} />
        <fog attach="fog" args={['#cfe6f3', 40, 120]} />
        <hemisphereLight args={['#f6fbff', '#cbb89c', 1.05]} />
        <directionalLight position={[-8, 16, 12]} intensity={1.6} color="#fff1dc" />
        <directionalLight position={[10, 6, 8]} intensity={0.45} color="#dfeaff" />
        <ambientLight intensity={0.18} />
        {!sceneB && (
          <>
            <Street t={t} />
            <HQ t={t} open={open} people={people} ai={ai} live={1} />
            <Shade w={BW + 2} d={BD + 2} at={[0, 0.002, 0]} o={0.22} />
          </>
        )}
        {sceneB && !sceneC && (
          <>
            <pointLight position={[100.5, 2.6, 1.2]} intensity={6} distance={6} color="#fff3dd" />
            <DeskSet t={t} f={f} card={cardK} pop={pop} />
          </>
        )}
        {sceneC && (
          <>
            <pointLight position={[-99.5, 2.8, 1.4]} intensity={5} distance={7} color="#fff3dd" />
            <AdminRoom t={t} lever={lever} live={live} />
          </>
        )}
        {lint ? <SceneLint s={f} tag={'3D 社員証4'} /> : null}
      </ThreeCanvas>

      {/* ① 冒頭の一言 */}
      {t < kPeople + 0.35 && (
        <div style={{position: 'absolute', left: '50%', top: 70, transform: 'translate(-50%, 0)', opacity: ip(t, [0.15, 0.35, kPeople, kPeople + 0.3], [0, 1, 1, 0]), fontFamily: ZSANS, fontSize: 92, fontWeight: 900, color: '#fff', WebkitTextStroke: '14px #1d3a52', paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>
          社員1人に、<span style={{color: '#5fb8ff'}}>AI 8体</span>
        </div>
      )}
      {/* ① 右の2D：棒で比べる（3Dと同時） */}
      {t > kPeople && t < S(2) && (
        <div style={{position: 'absolute', inset: 0, opacity: winIn(kPeople, S(2) - 0.5)}}>
          <div style={{...card, position: 'absolute', left: 1080, top: 170, width: 790, height: 520, transform: `translateX(${(1 - easeOut(ip(t, [kPeople, kPeople + 0.4], [0, 1]))) * 120}px)`}} />
          <div style={{position: 'absolute', left: 1120, top: 196, fontFamily: ZSANS, fontSize: 36, fontWeight: 900, color: C2.ink}}>いま同時に動いている数</div>
          <BarRace
            x={1120}
            y={280}
            w={720}
            rowH={175}
            lw={200}
            below
            max={43000}
            bars={[
              {label: '社員', value: 5300, show: '約5,300人', color: C2.orange, k: ip(t, [kPeople, kPeople + 0.6], [0, 1]), icon: 'person'},
              {label: 'AI', value: 43000, show: '約4万3,000体', color: C2.blue, k: ip(t, [kAI, kAI + 0.9], [0, 1]), icon: 'ai'},
            ]}
          />
          <div style={{position: 'absolute', left: 1120, top: 640, fontFamily: ZSANS, fontSize: 22, fontWeight: 600, color: '#7a8494'}}>Anthropic の社内（2026年12月15日 同社の報告・外部の検証なし）</div>
        </div>
      )}
      {/* ② 寄りの札 */}
      {sceneB && !sceneC && t < kOut && (
        <div style={{...card, position: 'absolute', left: 60, top: 60, padding: '14px 30px', opacity: winIn(kTag, kOut - 0.05), fontSize: 44, fontWeight: 900}}>
          1体ずつに<span style={{color: C2.blue}}>身元の札</span>
          <div style={{fontSize: 26, fontWeight: 700, color: C2.sub, marginTop: 4}}>だれが動かしているかを、外の仕組みが決める</div>
        </div>
      )}
      {/* ③ 青図：AIの位置（画面の右寄り）から丸く開く */}
      <Iris cx={1180} cy={330} k={irisBP}>
        <Panel kind="blueprint">
          <DTitle dark text={t < kClose ? '外への通信は？' : '外への通信は、最初から閉じている'} sub={t < kClose ? undefined : '必要なときだけ許可して開ける'} on={1} />
          <Flow dark nodes={bpNodes} edges={bpEdges} />
        </Panel>
      </Iris>
      {/* ④ 管理室＋右半分の青図 */}
      {sceneC && adOn > 0.01 && (
        <div style={{position: 'absolute', left: 1040, top: 0, width: 880, height: 1080, opacity: adOn, clipPath: `inset(0 0 0 ${(1 - easeOut(adOn)) * 100}%)`}}>
          <div style={{position: 'absolute', left: -1040, top: 0, width: 1920, height: 1080}}>
            <div style={{position: 'absolute', left: 1040, top: 0, width: 880, height: 1080, background: C2.bp}} />
            <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
              {Array.from({length: 23}, (_, i) => <line key={i} x1={1040 + i * 40} y1={0} x2={1040 + i * 40} y2={1080} stroke={C2.bpGrid} />)}
              {Array.from({length: 28}, (_, i) => <line key={'h' + i} x1={1040} y1={i * 40} x2={1920} y2={i * 40} stroke={C2.bpGrid} />)}
            </svg>
            <div style={{position: 'absolute', left: 1040, width: 880, top: 90, textAlign: 'center', fontFamily: ZSANS, fontSize: 44, fontWeight: 900, color: '#fff'}}>{lever > 0.05 ? '回線ごと、止まる' : '止める仕組み'}</div>
            <Flow dark nodes={adNodes} edges={adEdges} />
          </div>
        </div>
      )}
      {/* ⑤ 紙の面：人1人とAI8体 */}
      <Iris cx={960} cy={540} k={irisEnd}>
        <Panel kind="paper">
          <DTitle text="人1人に、AIはおよそ8体" sub="社員 約5,300人 ： AI 約4万3,000体（同時）" />
          <IconRow
            x={330}
            y={580}
            gap={155}
            s={140}
            items={[{kind: 'person', on: ip(t, [kEight, kEight + 0.3], [0, 1]), color: C2.orange}, ...Array.from({length: 8}, (_, i) => ({kind: 'ai' as const, on: ip(t, [kEight + 0.25 + i * 0.08, kEight + 0.45 + i * 0.08], [0, 1])}))]}
          />
          <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
            <line x1={410} y1={470} x2={410} y2={690} stroke="#c9c0ae" strokeWidth={4} strokeDasharray="8 8" />
          </svg>
          <Src text="43,000 ÷ 5,300 の割り算（報告の比ではない）／Anthropic 2026年12月15日・外部の検証なし" />
        </Panel>
      </Iris>
      <div style={{...card, position: 'absolute', left: 44, top: 30, fontSize: 28, fontWeight: 800, padding: '6px 20px', borderRadius: 999, opacity: irisBP > 0.5 ? 0 : 1}}>2026年12月</div>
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
