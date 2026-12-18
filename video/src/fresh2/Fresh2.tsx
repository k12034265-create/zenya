// 既存部品なし・本物っぽいジオラマ風の回（2026-12-18）：机の上の町の模型で「眠らない研究所」
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {SceneLint} from '../SceneLint';
import {BgmTrack} from '../Bgm';
import {ZSANS} from '../zfonts';
import {Board, Car, EnvLight, House, Person, Tree, mix, rnd} from './Town';
import {Hospital, LabA, LabB, Pharmacy} from './Places';

export type Line = {start: number; dur: number; text: string};
export const FPS = 30;
const cl = (v: number) => THREE.MathUtils.clamp(v, 0, 1);
const ip = (t: number, a: number[], b: number[]) => interpolate(t, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

// ---------- 空（模型を撮っている部屋の奥の壁のつもりで、ぼけたグラデーション） ----------
const Sky: React.FC<{night: number}> = ({night}) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        toneMapped: false,
        uniforms: {top: {value: new THREE.Color()}, bot: {value: new THREE.Color()}},
        vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} ',
        fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying vec3 vp; void main(){ float h = smoothstep(-0.2,0.7,vp.y); gl_FragColor = vec4(mix(bot, top, h),1.0);} ',
      }),
    [],
  );
  mat.uniforms.top.value.set(mix('#8ec5f0', '#4a5f9c', night));
  mat.uniforms.bot.value.set(mix('#f6e3cf', '#a99ad0', night));
  return (
    <mesh material={mat} userData={{lintSkip: true}}>
      <sphereGeometry args={[90, 32, 16]} />
    </mesh>
  );
};

type Shot = {from: number; pos: [number, number, number][]; look: [number, number, number][]; fov?: number};
const Cam: React.FC<{shot: Shot; k: number}> = ({shot, k}) => {
  const {camera} = useThree();
  const e = Easing.inOut(Easing.sin)(cl(k));
  const p = new THREE.Vector3(...shot.pos[0]).lerp(new THREE.Vector3(...shot.pos[1]), e);
  const l = new THREE.Vector3(...shot.look[0]).lerp(new THREE.Vector3(...(shot.look[1] ?? shot.look[0])), e);
  camera.position.copy(p);
  camera.lookAt(l);
  const pc = camera as THREE.PerspectiveCamera;
  pc.fov = shot.fov ?? 36;
  pc.near = 0.02;
  pc.updateProjectionMatrix();
  return null;
};

// ---------- 2Dの重ね ----------
const card: React.CSSProperties = {fontFamily: ZSANS, background: 'rgba(255,255,255,0.93)', borderRadius: 18, boxShadow: '0 6px 20px rgba(20,25,40,0.22)', color: '#1f2633'};
const Card: React.FC<{on: number; title: string; sub?: string; src?: string; x?: string; y?: number; big?: boolean; ev?: boolean}> = ({on, title, sub, src, x = '50%', y = 60, big, ev}) =>
  on <= 0 ? null : (
    <div style={{...card, position: 'absolute', left: x, top: y, transform: `translate(-50%, ${(1 - on) * 14}px)`, opacity: on, padding: big ? '18px 40px' : ev ? '24px 48px' : '12px 28px', textAlign: 'center', maxWidth: 1760}}>
      <div style={{fontSize: big ? 60 : ev ? 48 : title.length > 24 ? 32 : 38, fontWeight: 900, lineHeight: 1.2, whiteSpace: 'nowrap'}}>{title}</div>
      {sub && <div style={{fontSize: big ? 32 : ev ? 38 : 28, fontWeight: 700, color: '#3d4a5e', marginTop: 4}}>{sub}</div>}
      {src && <div style={{fontSize: ev ? 28 : 20, fontWeight: 600, color: '#7a8494', marginTop: 6}}>{src}</div>}
    </div>
  );
const Chip: React.FC<{text?: string; warn?: boolean}> = ({text, warn}) =>
  !text ? null : (
    <div style={{position: 'absolute', left: 44, top: 36, fontFamily: ZSANS, fontSize: 30, fontWeight: 800, padding: '8px 22px', borderRadius: 999, background: warn ? '#ffe3a3' : 'rgba(255,255,255,0.9)', color: warn ? '#6a4a00' : '#1f2633', boxShadow: '0 4px 14px rgba(20,25,40,0.2)'}}>{text}</div>
  );
// 96回のうち37回
const Grid96: React.FC<{on: number; k: number}> = ({on, k}) => {
  if (on <= 0) return null;
  const okSet = useMemo(() => {
    const idx = Array.from({length: 96}, (_, i) => i).sort((a, b) => rnd(a * 7.7) - rnd(b * 7.7));
    return new Set(idx.slice(0, 37));
  }, []);
  const shown = Math.floor(cl(k) * 96);
  let okN = 0;
  for (let i = 0; i < shown; i++) if (okSet.has(i)) okN++;
  return (
    <div style={{...card, position: 'absolute', right: 70, top: 120, opacity: on, padding: '16px 22px', width: 470}}>
      <div style={{fontSize: 28, fontWeight: 800, marginBottom: 10}}>自動の実験 96回</div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 6}}>
        {Array.from({length: 96}, (_, i) => (
          <div key={i} style={{height: 28, borderRadius: 6, background: i >= shown ? '#e4e8ee' : okSet.has(i) ? '#35c76f' : '#b9c0cc'}} />
        ))}
      </div>
      <div style={{fontSize: 40, fontWeight: 900, marginTop: 10}}>
        狙いどおり <span style={{color: '#1f9a52'}}>{okN}</span> 回
      </div>
    </div>
  );
};
// 50〜100年分 → 5〜10年
const Bars: React.FC<{on: number; k: number}> = ({on, k}) => {
  if (on <= 0) return null;
  const e = Easing.inOut(Easing.cubic)(cl(k));
  return (
    <div style={{...card, position: 'absolute', left: '50%', top: 110, transform: 'translateX(-50%)', opacity: on, padding: '34px 56px', width: 1480, background: 'rgba(255,253,247,0.97)'}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 22, borderBottom: '3px solid #d8d2c4', paddingBottom: 14, marginBottom: 22}}>
        <div style={{fontSize: 46, fontWeight: 900}}>ダリオ・アモデイ</div>
        <div style={{fontSize: 30, fontWeight: 700, color: '#3d4a5e'}}>Anthropic CEO</div>
        <div style={{marginLeft: 'auto', fontSize: 28, fontWeight: 700, color: '#6a5a3a'}}>エッセイ「Machines of Loving Grace」2024年10月</div>
      </div>
      <div style={{fontSize: 38, fontWeight: 800, marginBottom: 18}}>生物学の進歩にかかる時間（エッセイの予想）</div>
      {[
        ['いままでの速さ', 1, '#9aa6b8', '50〜100年分'],
        ['AIがあれば', 1 - e * 0.9, '#3f7cff', e > 0.5 ? '5〜10年に' : ''],
      ].map(([lab, w, c, v], i) => (
        <div key={i} style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12}}>
          <div style={{width: 300, fontSize: 36, fontWeight: 800, whiteSpace: 'nowrap'}}>{lab as string}</div>
          <div style={{width: 820 * (w as number), height: 70, borderRadius: 12, background: c as string}} />
          <div style={{fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap'}}>{v as string}</div>
        </div>
      ))}
      <div style={{fontSize: 24, fontWeight: 600, color: '#7a8494', marginTop: 8}}>※本人の予想（エッセイの内容を要約）。決まった未来ではありません</div>
    </div>
  );
};
// 研究者が結果を選ぶ：結果の札が並び、1つを選ぶ
const Picks: React.FC<{on: number; k: number}> = ({on, k}) => {
  if (on <= 0) return null;
  const pick = 13;
  return (
    <div style={{...card, position: 'absolute', right: 70, top: 110, opacity: on, padding: '16px 20px', width: 520}}>
      <div style={{fontSize: 26, fontWeight: 800, marginBottom: 10}}>ロボットが回した結果</div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8}}>
        {Array.from({length: 24}, (_, i) => {
          const sel = i === pick && k > 0.55;
          return (
            <div key={i} style={{height: 46, borderRadius: 8, background: sel ? '#35c76f' : '#e9edf3', border: sel ? '4px solid #1f9a52' : '4px solid transparent', display: 'flex', alignItems: 'flex-end', padding: 4, gap: 3}}>
              {[0, 1, 2].map((j) => (
                <div key={j} style={{flex: 1, height: 6 + rnd(i * 3 + j) * 26, background: sel ? '#ffffff' : '#9aa6b8', borderRadius: 2}} />
              ))}
            </div>
          );
        })}
      </div>
      <div style={{fontSize: 30, fontWeight: 900, marginTop: 10}}>{k > 0.55 ? 'どれを信じるか → 人が選ぶ' : 'どれを信じる？'}</div>
    </div>
  );
};
const Clock24: React.FC<{on: number; k: number}> = ({on, k}) => {
  if (on <= 0) return null;
  const a = k * 720;
  return (
    <div style={{...card, position: 'absolute', right: 80, top: 110, opacity: on, padding: '18px 26px', textAlign: 'center', width: 330}}>
      <svg width={180} height={180} viewBox="-100 -100 200 200">
        <circle r={92} fill="#f4f6fa" stroke="#1f2633" strokeWidth={6} />
        {Array.from({length: 12}, (_, i) => (
          <line key={i} x1={0} y1={-80} x2={0} y2={-70} stroke="#1f2633" strokeWidth={4} transform={`rotate(${i * 30})`} />
        ))}
        <line x1={0} y1={0} x2={0} y2={-48} stroke="#1f2633" strokeWidth={8} strokeLinecap="round" transform={`rotate(${a / 12})`} />
        <line x1={0} y1={0} x2={0} y2={-72} stroke="#3f7cff" strokeWidth={5} strokeLinecap="round" transform={`rotate(${a})`} />
      </svg>
      <div style={{fontSize: 34, fontWeight: 900}}>24時間 × 週7日</div>
      <div style={{fontSize: 22, fontWeight: 700, color: '#3d4a5e', whiteSpace: 'nowrap'}}>自律実験室</div>
    </div>
  );
};
const DrugTime: React.FC<{on: number; k: number}> = ({on, k}) => {
  if (on <= 0) return null;
  const e = Easing.inOut(Easing.cubic)(cl(k));
  return (
    <div style={{...card, position: 'absolute', left: '50%', top: 130, transform: 'translateX(-50%)', opacity: on, padding: '32px 52px', width: 1440}}>
      <div style={{fontSize: 46, fontWeight: 900, marginBottom: 22}}>新しい薬ができるまで</div>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20}}>
        <div style={{width: 190, fontSize: 40, fontWeight: 800}}>いま</div>
        <div style={{width: 900, height: 70, borderRadius: 12, background: '#9aa6b8'}} />
        <div style={{fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap'}}>10年以上</div>
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
        <div style={{width: 190, fontSize: 40, fontWeight: 800}}>これから</div>
        <div style={{width: 900 * (1 - e * 0.6), height: 70, borderRadius: 12, background: '#3f7cff'}} />
        <div style={{fontSize: 48, fontWeight: 900}}>短く？</div>
      </div>
    </div>
  );
};

// 3日でアイデアと計画：日めくり
const Calendar3: React.FC<{on: number; k: number}> = ({on, k}) => {
  if (on <= 0) return null;
  const days = [['1日目', 'アイデア'], ['2日目', '論文を読む'], ['3日目', '実験の計画']];
  return (
    <div style={{position: 'absolute', left: '50%', top: 150, transform: `translate(-50%, ${(1 - on) * 14}px)`, opacity: on, display: 'flex', gap: 30, fontFamily: ZSANS}}>
      {days.map(([d, w], i) => {
        const a = cl((k - i * 0.28) / 0.18);
        return (
          <div key={i} style={{...card, width: 330, overflow: 'hidden', opacity: 0.25 + a * 0.75, transform: `scale(${0.92 + a * 0.08})`, textAlign: 'center'}}>
            <div style={{background: a > 0.5 ? '#e0574a' : '#b9c0cc', color: '#fff', fontSize: 34, fontWeight: 900, padding: '10px 0'}}>{d}</div>
            <div style={{fontSize: 44, fontWeight: 900, padding: '26px 0 30px'}}>{w}</div>
          </div>
        );
      })}
    </div>
  );
};

// 図解：箱が矢印でつながり、順に光る
type Step = {t: string; s?: string; c?: string; w?: number};
const Flow: React.FC<{on: number; k: number; title?: string; steps: Step[]; top?: number; loop?: boolean}> = ({on, k, title, steps, top = 40, loop}) => {
  if (on <= 0) return null;
  const n = steps.length;
  return (
    <div style={{...card, position: 'absolute', left: '50%', top, transform: `translate(-50%, ${(1 - on) * 14}px)`, opacity: on, padding: '18px 30px 20px', textAlign: 'center'}}>
      {title && <div style={{fontSize: 30, fontWeight: 900, marginBottom: 12, whiteSpace: 'nowrap'}}>{title}</div>}
      <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
        {steps.map((st, i) => {
          const a = cl((k * (n + 0.3) - i) / 0.6);
          const col = st.c ?? '#3f7cff';
          return (
            <React.Fragment key={i}>
              {i > 0 && <div style={{fontSize: 44, fontWeight: 900, color: a > 0.2 ? '#1f2633' : '#c4cad4'}}>→</div>}
              <div style={{width: st.w ?? 250, padding: '14px 10px', borderRadius: 14, background: a > 0.5 ? col : '#eef1f5', color: a > 0.5 ? '#fff' : '#9aa3b0', transform: `scale(${0.94 + a * 0.06})`, boxShadow: a > 0.5 ? '0 4px 12px rgba(20,25,40,0.18)' : 'none'}}>
                <div style={{fontSize: 34, fontWeight: 900, whiteSpace: 'nowrap'}}>{st.t}</div>
                {st.s && <div style={{fontSize: 22, fontWeight: 700, marginTop: 4, whiteSpace: 'nowrap', opacity: 0.92}}>{st.s}</div>}
              </div>
            </React.Fragment>
          );
        })}
        {loop && <div style={{fontSize: 40, fontWeight: 900, color: k > 0.9 ? '#1f2633' : '#c4cad4'}}>↺</div>}
      </div>
    </div>
  );
};
// 図解：分子のつなぎ替え（N を抜いて、2つの環をつなぐ）
const MolDiagram: React.FC<{on: number; k: number}> = ({on, k}) => {
  if (on <= 0) return null;
  const e = Easing.inOut(Easing.cubic)(cl(k));
  const hex = (cx: number) => Array.from({length: 7}, (_, i) => {
    const a = Math.PI / 6 + (i * Math.PI) / 3;
    return `${i ? 'L' : 'M'}${cx + 46 * Math.cos(a)},${100 + 46 * Math.sin(a)}`;
  }).join(' ');
  const gap = 150 * (1 - e);
  const lx = 210 - gap / 2 - 40, rx = 210 + gap / 2 + 40;
  return (
    <div style={{...card, position: 'absolute', left: '50%', top: 36, transform: `translate(-50%, ${(1 - on) * 14}px)`, opacity: on, padding: '16px 34px', textAlign: 'center'}}>
      <div style={{fontSize: 32, fontWeight: 900, whiteSpace: 'nowrap'}}>窒素（N）を1つ抜いて、2つの部品をつなぐ</div>
      <svg width={520} height={190} viewBox="-50 10 520 190">
        <path d={hex(lx - 40)} fill="none" stroke="#1f2633" strokeWidth={7} strokeLinejoin="round" />
        <path d={hex(rx + 40)} fill="none" stroke="#1f2633" strokeWidth={7} strokeLinejoin="round" />
        <line x1={lx + 6} y1={100} x2={rx - 6} y2={100} stroke={e > 0.95 ? '#1f9a52' : '#1f2633'} strokeWidth={7} strokeDasharray={e > 0.95 ? '0' : '10 8'} opacity={e > 0.05 ? 1 : 0} />
        <g opacity={1 - cl(k * 3)} transform={`translate(210, ${100 - cl(k * 3) * 60})`}>
          <circle r={30} fill="#3f7cff" />
          <text y={12} textAnchor="middle" fontSize={34} fontWeight={900} fill="#fff" fontFamily={ZSANS}>N</text>
        </g>
      </svg>
      <div style={{fontSize: 24, fontWeight: 700, color: '#3d4a5e'}}>薬づくりの、新しい近道</div>
    </div>
  );
};
// 図解：年表
const Timeline: React.FC<{on: number; k: number}> = ({on, k}) => {
  if (on <= 0) return null;
  const items = [['2024年10月', 'アモデイのエッセイ', '#7a8494'], ['2026年11月', 'AIの化学反応', '#3f7cff'], ['2026年12月', '24時間の研究所', '#3f7cff'], ['これから', '町の当たり前に？', '#e0884a']];
  return (
    <div style={{...card, position: 'absolute', left: '50%', top: 110, transform: `translate(-50%, ${(1 - on) * 14}px)`, opacity: on, padding: '20px 40px 22px', width: 1500}}>
      <div style={{position: 'relative', height: 150}}>
        <div style={{position: 'absolute', left: 30, right: 30, top: 40, height: 8, borderRadius: 4, background: '#dfe4ea'}} />
        <div style={{position: 'absolute', left: 30, top: 40, height: 8, borderRadius: 4, background: '#3f7cff', width: `${cl(k) * 94}%`}} />
        {items.map(([d, w, c], i) => {
          const a = cl((k * 4.3 - i) / 0.6);
          return (
            <div key={i} style={{position: 'absolute', left: `${[2, 29, 56, 79][i]}%`, top: 0, width: 330, transform: 'translateX(-10%)', opacity: 0.3 + a * 0.7}}>
              <div style={{fontSize: 26, fontWeight: 800, color: c}}>{d}</div>
              <div style={{width: 26, height: 26, borderRadius: 13, background: a > 0.5 ? c : '#dfe4ea', margin: '0 0 8px 6px', border: '4px solid #fff', boxShadow: '0 0 0 2px ' + c}} />
              <div style={{fontSize: 32, fontWeight: 900, whiteSpace: 'nowrap'}}>{w}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
// 図解：夜の時計（人が眠るあいだ）
const NightRun: React.FC<{on: number; k: number}> = ({on, k}) => {
  if (on <= 0) return null;
  const hour = 22 + k * 8;
  const hh = Math.floor(hour) % 24, mm = Math.floor((hour % 1) * 60 / 10) * 10;
  return (
    <div style={{...card, position: 'absolute', right: 80, top: 100, opacity: on, padding: '20px 30px', width: 430, background: 'rgba(24,32,52,0.9)', color: '#fff'}}>
      <div style={{fontSize: 26, fontWeight: 800, color: '#ffd58a'}}>夜の研究所</div>
      <div style={{fontSize: 78, fontWeight: 900, letterSpacing: 2}}>{String(hh).padStart(2, '0')}:{String(mm).padStart(2, '0')}</div>
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 30, fontWeight: 800, marginTop: 6}}>
        <span>人</span><span style={{color: '#9aa6b8'}}>眠っている</span>
      </div>
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 30, fontWeight: 800, marginTop: 6}}>
        <span>ロボット</span><span style={{color: '#4fe08a'}}>動き続ける</span>
      </div>
      <div style={{height: 10, borderRadius: 5, background: '#3a4560', marginTop: 14}}>
        <div style={{height: 10, borderRadius: 5, background: '#4fe08a', width: `${cl(k) * 100}%`}} />
      </div>
    </div>
  );
};
// 図解：左右に分けて比べる
const Split: React.FC<{on: number; k: number; l: [string, string, string]; r: [string, string, string]; top?: number}> = ({on, k, l, r, top = 50}) => {
  if (on <= 0) return null;
  const box = (x: [string, string, string], a: number) => (
    <div style={{width: 560, padding: '18px 24px', borderRadius: 16, background: '#fff', opacity: 0.3 + a * 0.7, transform: `translateY(${(1 - a) * 10}px)`, borderTop: `10px solid ${x[2]}`}}>
      <div style={{fontSize: 28, fontWeight: 800, color: x[2]}}>{x[0]}</div>
      <div style={{fontSize: 40, fontWeight: 900, whiteSpace: 'nowrap'}}>{x[1]}</div>
    </div>
  );
  return (
    <div style={{position: 'absolute', left: '50%', top, transform: 'translateX(-50%)', opacity: on, display: 'flex', gap: 30, fontFamily: ZSANS, color: '#1f2633', filter: 'drop-shadow(0 6px 16px rgba(20,25,40,0.25))'}}>
      {box(l, cl(k * 3))}
      {box(r, cl(k * 3 - 1.2))}
    </div>
  );
};

const wrap2 = (x: string) => {
  if ([...x].length <= 26) return x;
  const mid = x.length / 2;
  let best = -1;
  for (let i = 0; i < x.length; i++) if (x[i] === '、' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  return best > 0 ? x.slice(0, best + 1) + '\n' + x.slice(best + 1) : x;
};
// 長い文は「、」ごとにも割って、1画面2行まで
const segOf = (ln: Line, t: number) => {
  const sents = ln.text.split(/(?<=。)/).filter((x) => x.trim());
  const parts: string[] = [];
  for (const s0 of sents) {
    if ([...s0].length <= 52) parts.push(s0);
    else {
      const cs = s0.split(/(?<=、)/);
      let cur = '';
      for (const c of cs) {
        if ([...(cur + c)].length > 40 && cur) { parts.push(cur); cur = c; } else cur += c;
      }
      if (cur) parts.push(cur);
    }
  }
  const tot = parts.reduce((a, b) => a + b.length, 0);
  let acc = ln.start;
  for (let i = 0; i < parts.length; i++) {
    const d = (ln.dur * parts[i].length) / tot;
    if (t < acc + d || i === parts.length - 1) return {text: wrap2(parts[i]), start: i === 0 ? ln.start : acc};
    acc += d;
  }
  return {text: ln.text, start: ln.start};
};
const Sub: React.FC<{text: string; k: number}> = ({text, k}) => (
  <div style={{position: 'absolute', left: 0, right: 0, bottom: 64, textAlign: 'center', opacity: ip(k, [0, 0.06], [0, 1])}}>
    <span style={{display: 'inline-block', maxWidth: 1560, fontFamily: ZSANS, fontWeight: 900, fontSize: 50, color: '#fff', WebkitTextStroke: '10px #15151c', paintOrder: 'stroke fill', letterSpacing: 1, lineHeight: 1.35, whiteSpace: 'pre-wrap'}}>{text}</span>
  </div>
);

// ---------- 本体 ----------
export const Fresh2: React.FC<{lines: Line[]; total: number; lint?: boolean}> = ({lines, total, lint}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = f / FPS;
  const L = (i: number) => lines[i] ?? {start: 999, dur: 1, text: ''};
  const S = (i: number) => L(i).start;
  const E = (i: number) => L(i).start + L(i).dur;
  const kOf = (i: number) => (t - S(i)) / L(i).dur;
  let cur = 0;
  for (let i = 0; i < lines.length; i++) if (t >= S(i) - 0.25) cur = i;

  // 夜(1)と昼(0)
  const tl = cl((t - S(12)) / (E(12) - S(12)));
  const night =
    t < S(10) ? 1 :
    t < S(11) ? 1 - cl((t - S(10)) / (L(10).dur + 0.8)) :
    t < S(12) ? 0 :
    t < S(13) - 0.1 ? 0.5 - 0.5 * Math.cos(tl * Math.PI * 4) :
    t < S(14) - 0.2 ? 1 :
    t < S(20) ? 0 :
    ip(t, [S(20), E(20)], [0, 0.75]);

  // 実験室Aのようす
  const lab = {
    t,
    night,
    mk1: ip(t, [S(1) + 0.4, S(1) + 2.6], [0, 1]),
    mk2: ip(t, [S(1) + 2.4, E(1)], [0, 1]),
    plan: ip(t, [S(4), E(4)], [0, 1]),
    fill: t < S(5) ? (t < S(0) + 2 ? 0.3 : 0.3) : ip(t, [S(5), E(5) - 0.5], [0, 1]),
    fail: ip(t, [S(7) + 1.5, S(7) + 3.5, S(8) + 0.5, S(8) + 1.2], [0, 1, 1, 0]) + (t >= S(19) && t < E(19) ? ip(t, [S(19) + 0.3, S(19) + 1.2], [0, 1]) : 0),
    ok: ip(t, [S(8) + 1.0, S(8) + 4], [0, 1]) * (t < S(19) ? 1 : 0),
    worker: 1,
  };

  // ショット
  const shots: Shot[] = [
    {from: 0, pos: [[-5.0, 1.0, 0.3], [-5.6, 0.9, -0.9]], look: [[-7, 0.55, -4.4], [-7, 0.5, -4.4]], fov: 32},
    {from: S(0) + L(0).dur * 0.55, pos: [[-6.0, 1.1, -2.9], [-6.3, 1.0, -3.1]], look: [[-6.95, 0.45, -4.3]], fov: 32},
    {from: S(1) - 0.3, pos: [[-7.55, 0.8, -3.2], [-7.7, 0.76, -3.35]], look: [[-7.8, 0.52, -4.15]], fov: 30},
    {from: S(2) - 0.3, pos: [[3, 6.5, 13], [-1, 8, 15]], look: [[0, 0, -1], [0, 0, -1.5]], fov: 38},
    {from: S(3) - 0.3, pos: [[-6.0, 0.75, 0.6], [-7.4, 0.75, 0.6]], look: [[-6.8, 0.65, -4.4], [-7.2, 0.65, -4.4]], fov: 30},
    {from: S(4) - 0.3, pos: [[-7.7, 0.72, -4.45], [-7.8, 0.7, -4.6]], look: [[-8.2, 0.53, -5.6]], fov: 32},
    {from: S(5) - 0.3, pos: [[-7.1, 1.3, -3.95], [-7.1, 1.12, -4.05]], look: [[-7.1, 0.45, -4.25]], fov: 30},
    {from: S(6) - 0.3, pos: [[-5.5, 0.85, -2.7], [-5.75, 0.82, -2.85]], look: [[-6.4, 0.55, -4.35]], fov: 34},
    {from: S(7) - 0.3, pos: [[-6.75, 0.95, -3.7], [-6.85, 0.88, -3.8]], look: [[-7.1, 0.45, -4.25]], fov: 30},
    {from: S(7) + L(7).dur * 0.55, pos: [[-6.6, 0.8, -3.3], [-6.8, 0.75, -3.45]], look: [[-7.4, 0.5, -5.1]], fov: 32},
    {from: S(8) - 0.3, pos: [[-7.5, 0.9, -3.6], [-7.3, 0.85, -3.7]], look: [[-7.1, 0.45, -4.25]], fov: 28},
    {from: S(9) - 0.3, pos: [[-6.4, 0.75, -4.0], [-6.6, 0.72, -4.1]], look: [[-7.5, 0.55, -5.2]], fov: 30},
    {from: S(10) - 0.3, pos: [[-12, 0.35, -0.35], [-10, 0.4, -0.35]], look: [[0, 0.45, 0]], fov: 30},
    {from: S(11) - 0.3, pos: [[9.5, 3.2, 3.2], [7.5, 4.2, 5]], look: [[6, 1.4, -4.7]], fov: 38},
    {from: S(11) + L(11).dur * 0.55, pos: [[-1.5, 3.3, 2.9], [-0.4, 3.4, 2.5]], look: [[6, 1.0, -4.7]], fov: 34},
    {from: S(12) - 0.3, pos: [[12, 2.5, 2.2], [11, 2.6, 1.2]], look: [[4, 0.8, -3]], fov: 36},
    {from: S(13) - 0.3, pos: [[4.4, 0.85, -1.9], [6.4, 0.85, -1.9]], look: [[5.4, 0.5, -4.5], [7.0, 0.5, -4.5]], fov: 38},
    {from: S(14) - 0.3, pos: [[-6, 9, 10], [-3, 9, 11]], look: [[0, 0, 0]], fov: 40},
    {from: S(14) + L(14).dur * 0.5, pos: [[-3, 3.2, -2.6], [1, 3.4, -2.8]], look: [[2, 0.5, 3.5], [4, 0.5, 3.5]], fov: 38},
    {from: S(15) - 0.3, pos: [[-2, 6, -6], [2, 6.5, -6.5]], look: [[1, 0, 4], [2, 0, 4]], fov: 40},
    {from: S(16) - 0.3, pos: [[0.2, 1.0, 0.0], [-0.6, 0.95, 0.0]], look: [[-1.4, 0.6, 3.3]], fov: 36},
    {from: S(17) - 0.3, pos: [[4.0, 3.0, -2.4], [5.5, 3.2, -2.45]], look: [[6.8, 1.1, 4.9]], fov: 40},
    {from: S(18) - 0.3, pos: [[-6.6, 0.85, -3.2], [-6.9, 0.8, -3.4]], look: [[-8.0, 0.55, -5.2]], fov: 32},
    {from: S(19) - 0.3, pos: [[-6.3, 0.95, -2.8], [-6.45, 0.9, -2.9]], look: [[-7.1, 0.5, -4.25]], fov: 32},
    {from: S(20) - 0.3, pos: [[0.6, 3.2, 7.2], [-1.2, 3.6, 7.8]], look: [[-5, 0.5, -4]], fov: 36},
    {from: S(21) - 0.3, pos: [[0, 4, 12], [0, 9, 22]], look: [[0, 0.5, 0], [0, 0, 0]], fov: 36},
  ];
  let si = 0;
  for (let i = 0; i < shots.length; i++) if (t >= shots[i].from) si = i;
  const sEnd = si + 1 < shots.length ? shots[si + 1].from : total / FPS;
  const sk = (t - shots[si].from) / Math.max(0.5, sEnd - shots[si].from);

  // 車と人（道にそって動く。前の向き＝進む向き）
  const speedK = t >= S(12) && t < S(13) ? 4 : 1; // 時間を早送りする所は速く
  const tt = t < S(12) ? t : t < S(13) ? S(12) + (t - S(12)) * 4 : t + (L(12).dur + 0.0) * 3;
  void speedK;
  const wrapX = (x: number) => ((((x + 13) % 26) + 26) % 26) - 13;
  const carCols = ['#d94b3d', '#f1f2f4', '#2f5fa8', '#e8b33a', '#3a3f48', '#7bbfa9'];
  const cars = Array.from({length: 8}, (_, i) => {
    const dir = i % 2 ? -1 : 1;
    const x = wrapX(-13 + i * 3.4 + dir * tt * (1.1 + rnd(i) * 0.4));
    return <Car key={'car' + i} p={[x, 0.0, dir > 0 ? 0.5 : -0.5]} ry={dir > 0 ? 0 : Math.PI} color={carCols[i % 6]} night={night} spin={-tt * 10 * dir} />;
  });
  const coats = ['#c0504d', '#4f81bd', '#9bbb59', '#f0a030', '#8064a2', '#4bacc6', '#e46c8a', '#556070'];
  const people = Array.from({length: 14}, (_, i) => {
    const dir = i % 2 ? -1 : 1;
    const side = i % 4 < 2 ? 1 : -1;
    const x = wrapX(-12 + i * 1.9 + dir * tt * 0.28);
    return <Person key={'pp' + i} p={[x, 0.06, side * (1.45 + (i % 3) * 0.12)]} ry={dir > 0 ? Math.PI / 2 : -Math.PI / 2} coat={coats[i % 8]} walk={tt * 7 + i} seed={i} pants={['#2c2f3a','#4a5a78','#6b5a48','#3a3a3a'][i % 4]} s={0.85} skin={i % 3 ? '#f1c7a5' : '#c99a78'} hair={i % 4 ? '#2a2018' : '#8a6a4a'} />;
  });

  const sunDir = new THREE.Vector3(-6, 10, 7);
  const chip = cur <= 9 ? '2026年11月' : cur >= 11 && cur <= 13 ? '2026年12月' : undefined;
  const fore = cur >= 14 && cur <= 20;

  return (
    <AbsoluteFill style={{background: '#a99ad0'}}>
      <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} camera={{fov: 36, near: 0.02, far: 300, position: [0, 6, 14]}}>
        <Cam shot={shots[si]} k={sk} />
        <EnvLight intensity={0.55 - night * 0.2} />
        <Sky night={night} />
        <hemisphereLight args={[mix('#dff0ff', '#9aa8e6', night), mix('#b3a58f', '#6b6585', night), 0.95 - night * 0.25]} />
        <directionalLight position={sunDir.toArray()} intensity={1.6 - night * 1.15} color={mix('#fff2dc', '#b9c4ff', night)} />
        <ambientLight intensity={0.15} />
        <Board night={night} />
        <LabA s={lab} />
        <LabB t={t} night={night} />
        <Pharmacy night={night} />
        <Hospital night={night} />
        <House x={-11.3} z={4.6} wall={[176, 98, 80]} roof="#3e4a5c" night={night} seed={1} />
        <House x={-8.6} z={4.7} w={2.2} wall={[200, 170, 140]} roof="#7a3b32" night={night} seed={2} />
        <House x={-5.4} z={4.8} w={1.8} wall={[150, 160, 170]} roof="#4c5a3e" night={night} seed={3} />
        <House x={2.0} z={4.7} w={1.6} wall={[190, 120, 100]} roof="#3e4a5c" night={night} seed={4} />
        <House x={-2.8} z={-4.7} w={1.8} wall={[205, 185, 150]} roof="#6a3a2e" night={night} seed={5} />
        <House x={-0.2} z={-4.8} w={1.6} wall={[170, 110, 90]} roof="#3e4a5c" night={night} seed={6} />
        <House x={-11.6} z={-4.4} w={1.8} wall={[185, 175, 160]} roof="#5a3e4c" night={night} seed={7} />
        <House x={11.9} z={4.7} w={1.6} wall={[160, 150, 140]} roof="#7a3b32" night={night} seed={8} />
        {[-12.2, -9.9, -6.8, -3.9, 0.9, 3.2, 10.6, 12.4].map((x, i) => (
          <Tree key={'ts' + i} x={x} z={2.55 + (i % 2) * 0.15} s={0.9 + rnd(i) * 0.3} />
        ))}
        {[-12.3, -4.3, -1.6, 1.3, 10.9, 12.5].map((x, i) => (
          <Tree key={'tn' + i} x={x} z={-2.55 - (i % 2) * 0.15} s={0.9 + rnd(i + 9) * 0.3} c="#4f8e46" />
        ))}
        {Array.from({length: 16}, (_, i) => (
          <Tree key={'tb' + i} x={-12.5 + i * 1.65 + rnd(i) * 0.4} z={i % 2 ? 7.4 : -7.4} s={1.1 + rnd(i + 3) * 0.4} c={i % 3 ? '#5f9e4f' : '#6fae57'} />
        ))}
        {cars}
        {people}
        {/* 薬局と病院に入っていく人（昼） */}
        {night < 0.5 && <Person p={[-1.0, 0.06, ip(t, [S(16), E(16)], [2.15, 3.0])]} ry={0} coat="#e46c8a" walk={t * 7} s={0.85} />}
        {night < 0.5 && <Person p={[6.6, 0.06, ip(t, [S(17), E(17)], [2.1, 2.9])]} ry={0} coat="#4f81bd" walk={t * 7} s={0.85} hair="#8a6a4a" />}
        {lint ? <SceneLint s={f} tag={'3D 町の模型'} /> : null}
      </ThreeCanvas>
      {/* ミニチュア写真のぼかし（上下） */}
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', backdropFilter: 'blur(6px)', WebkitMaskImage: 'linear-gradient(to bottom, black 0%, transparent 30%, transparent 66%, black 100%)', maskImage: 'linear-gradient(to bottom, black 0%, transparent 30%, transparent 66%, black 100%)'}} />
      <Chip text={fore ? '予測 / Forecast' : chip} warn={fore} />
      <MolDiagram on={ip(t, [S(1) + 0.2, S(1) + 0.6, E(1) - 0.2, E(1) + 0.2], [0, 1, 1, 0])} k={ip(t, [S(1) + 0.8, E(1) - 1.0], [0, 1])} />
      <Flow on={ip(t, [S(0) + 0.6, S(0) + 1.0, E(0) - 0.1, E(0) + 0.2], [0, 1, 1, 0])} k={ip(t, [S(0) + 1.0, E(0) - 0.8], [0, 1])} steps={[{t: 'AIが考える', s: '新しい化学反応'}, {t: 'ロボットが試す', s: '実験室で'}, {t: '本当に起きた', s: '2026年11月', c: '#1f9a52'}]} />
      <Card on={ip(t, [S(2) + 0.3, S(2) + 0.7, E(2), E(2) + 0.3], [0, 1, 1, 0])} big title="あなたの町の、薬局と病院は？" sub="研究所が、夜も眠らなくなったら" />
      <Flow on={ip(t, [S(6), S(6) + 0.4, E(6), E(6) + 0.3], [0, 1, 1, 0])} k={ip(t, [S(6) + 0.3, E(6) - 0.5], [0, 1])} loop steps={[{t: 'AIが計画', w: 220}, {t: 'ロボットが実験', w: 270, c: '#e0884a'}, {t: 'AIが分析', w: 220}]} />
      <Flow on={ip(t, [S(10), S(10) + 0.4, E(10), E(10) + 0.3], [0, 1, 1, 0])} k={ip(t, [S(10) + 0.3, E(10) - 0.6], [0, 1])} steps={[{t: 'これまで', s: '人が手で、昼のあいだ', c: '#7a8494', w: 330}, {t: 'これから', s: 'ロボットが、夜も', c: '#3f7cff', w: 330}]} />
      <NightRun on={ip(t, [S(13), S(13) + 0.4, E(13), E(13) + 0.3], [0, 1, 1, 0])} k={kOf(13)} />
      <Flow on={ip(t, [S(16), S(16) + 0.4, E(16), E(16) + 0.3], [0, 1, 1, 0])} k={ip(t, [S(16) + 0.3, E(16) - 0.5], [0, 1])} title="（予測）薬が町に届くまで" steps={[{t: 'AIが作り方', s: '新しい反応を見つける'}, {t: '工場', s: 'その作り方でつくる'}, {t: '町の薬局', s: '棚に並ぶ', c: '#21a35a'}]} />
      <Flow on={ip(t, [S(17), S(17) + 0.4, E(17), E(17) + 0.3], [0, 1, 1, 0])} k={ip(t, [S(17) + 0.3, E(17) - 0.5], [0, 1])} title="（予測）病院で" steps={[{t: '薬の候補', s: 'たくさん', w: 300}, {t: 'ひと晩', s: 'AIとロボットが調べる', w: 300, c: '#5b5fc7'}, {t: 'あなたに合う', s: '数個にしぼる', w: 260, c: '#2f6fb4'}]} />
      <Split on={ip(t, [S(19), S(19) + 0.4, E(19), E(19) + 0.3], [0, 1, 1, 0])} k={kOf(19)} l={['AIが', '間違える', '#e0574a']} r={['気づけるのは、今は', '人間', '#1f9a52']} />
      <Timeline on={ip(t, [S(20), S(20) + 0.4, E(20), E(20) + 0.3], [0, 1, 1, 0])} k={ip(t, [S(20) + 0.3, E(20) - 0.5], [0, 1])} />
      <Card on={ip(t, [S(3), S(3) + 0.4, E(3), E(3) + 0.3], [0, 1, 1, 0])} title="モレキュール・ワン（ポーランド）× グーグル・ディープマインド" ev y={110} sub="AIが考え、ロボットの実験室が試す" src="出典：TechCrunch 2026年11月30日／論文の下書き（ChemRxiv）" />
      <Card on={ip(t, [S(4), S(4) + 0.3, E(4), E(4) + 0.3], [0, 1, 1, 0])} y={36} title="AIが出した、アイデアと計画：3日" />
      <Calendar3 on={ip(t, [S(4), S(4) + 0.3, E(4), E(4) + 0.3], [0, 1, 1, 0])} k={ip(t, [S(4) + 0.3, E(4) - 0.3], [0, 1])} />
      <Card on={ip(t, [S(5), S(5) + 0.3, E(5), E(5) + 0.3], [0, 1, 1, 0])} big title="384通りの実験" sub="組み立てにかかった時間：30分" />
      <Card on={ip(t, [S(7) + 1.4, S(7) + 1.8, E(7), E(7) + 0.3], [0, 1, 1, 0])} title="1回目は失敗" sub="混ぜてはいけない組み合わせを、人もAIも見落とした" />
      <Grid96 on={ip(t, [S(8) + 2.5, S(8) + 2.9, E(8), E(8) + 0.3], [0, 1, 1, 0])} k={ip(t, [S(8) + 2.9, E(8) - 0.5], [0, 1])} />
      <Split on={ip(t, [S(9), S(9) + 0.4, E(9), E(9) + 0.3], [0, 1, 1, 0])} k={kOf(9)} l={['まだ人間がしていたこと', '大事な判断', '#1f9a52']} r={['AIのまちがい', '論文の読み違い', '#e0574a']} />
      <Card on={ip(t, [S(11) + 0.6, S(11) + 1.0, E(11), E(11) + 0.3], [0, 1, 1, 0])} ev y={110} title="ノボ・ノルディスク（デンマークの製薬会社）" sub="約2億5000万ドルの研究所／アメリカ・ボストンの近く" src="2026年12月2日 発表" />
      <Clock24 on={ip(t, [S(12), S(12) + 0.4, E(12), E(12) + 0.3], [0, 1, 1, 0])} k={ip(t, [S(12), E(12)], [0, 2])} />
      <div style={{position: 'absolute', inset: 0, background: 'rgba(40,32,24,0.38)', opacity: ip(t, [S(14) + 0.3, S(14) + 0.9, E(15), E(15) + 0.3], [0, 1, 1, 0])}} />
      <Bars on={ip(t, [S(14) + 0.5, S(14) + 0.9, E(14), E(14) + 0.3], [0, 1, 1, 0])} k={ip(t, [S(14) + 3, S(14) + 7], [0, 1])} />
      <DrugTime on={ip(t, [S(15), S(15) + 0.4, E(15), E(15) + 0.3], [0, 1, 1, 0])} k={ip(t, [S(15) + 1.5, E(15) - 0.5], [0, 1])} />
      <Picks on={ip(t, [S(18), S(18) + 0.4, E(18), E(18) + 0.3], [0, 1, 1, 0])} k={kOf(18)} />
      {t < E(lines.length - 1) + 0.4 && (() => {
        const sg = segOf(L(cur), t);
        return <Sub text={sg.text} k={t - sg.start + 0.25} />;
      })()}
      {lines.map((ln, i) => (
        <Sequence key={i} from={Math.round(ln.start * FPS)} layout="none">
          <Audio src={staticFile(`fresh2/${String(i + 1).padStart(3, '0')}.wav`)} />
        </Sequence>
      ))}
      <BgmTrack totalFrames={total} src="fresh2/bgm.m4a" />
    </AbsoluteFill>
  );
};
