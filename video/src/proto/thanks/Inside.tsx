// 「ありがとう」の回の室内の舞台（町の建物の中）：図書館・研究室（階段・試験の机・計器）・記録庫の引き出し・カフェの席・仕事場の机・電車の座席。
// それぞれ世界の遠い場所に置き、扉や窓を抜けて入る。素材は部屋と同じ木・紙・粘土。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {C, V3, mat, emat, rgeo, rnd, RB, Blob, Block, BW, BH, Phone, chatTex, Mug, Plant, Steam, ctex, font, cl, sm, ip, paperTex, Sign, Silhouette, useNumTex, roundRect} from './Kit';

export const LIB: V3 = [0, 0, 400];
export const LAB: V3 = [0, 0, 500];
export const ARCH_IN: V3 = [0, 0, 600];
export const CAFE_IN: V3 = [0, 0, 700];
export const OFFICE_IN: V3 = [0, 0, 800];
export const TRAIN_IN: V3 = [0, 0, 900];

// 室内の箱（床・壁3面・天井）。front は開ける
const Box: React.FC<{w: number; d: number; h: number; wall: string; floor: string; ceil?: boolean}> = ({w, d, h, wall, floor, ceil = true}) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={mat(floor, 0.9)} name="floor" userData={{lintSkip: true}}><planeGeometry args={[w, d]} /></mesh>
    <mesh position={[0, h / 2, -d / 2]} material={mat(wall, 0.95)} userData={{lintSkip: true}}><planeGeometry args={[w, h]} /></mesh>
    <mesh position={[-w / 2, h / 2, 0]} rotation={[0, Math.PI / 2, 0]} material={mat(wall, 0.95)} userData={{lintSkip: true}}><planeGeometry args={[d, h]} /></mesh>
    <mesh position={[w / 2, h / 2, 0]} rotation={[0, -Math.PI / 2, 0]} material={mat(wall, 0.95)} userData={{lintSkip: true}}><planeGeometry args={[d, h]} /></mesh>
    {ceil && <mesh position={[0, h, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat('#f6eee0', 1)} userData={{lintSkip: true}}><planeGeometry args={[w, d]} /></mesh>}
  </group>
);

// ---- 図書館：背の高い棚の列。1段だけ空いた棚（ありがとう×100回の実験） ----
const bookCol = (i: number) => ['#b5654c', '#6f8f6c', '#e0b04a', '#7a8fa6', '#efe2c8', '#8a6a52', '#c98a4a', '#5f7f8f'][i % 8];
const ShelfRow: React.FC<{at: V3; len: number; seed: number; gap?: number}> = ({at, len, seed, gap = -1}) => {
  const levels = [0.35, 0.95, 1.55, 2.15, 2.75];
  return (
    <group position={at}>
      <Blob at={[0, 0, 0]} w={len + 0.3} d={0.8} round={false} o={0.25} />
      <mesh geometry={rgeo(len, 3.3, 0.55, 0.03)} position={[0, 1.65, -0.05]} material={mat(C.woodDark, 0.85)} name="libShelf" />
      {levels.map((y, li) => {
        const items: React.ReactNode[] = [];
        let x = -len / 2 + 0.08, i = 0;
        while (x < len / 2 - 0.1) {
          const w = 0.06 + rnd(seed + li * 50 + i) * 0.05, h = 0.36 + rnd(seed + li * 70 + i) * 0.14;
          const isGap = li === 2 && gap >= 0 && x > gap - 0.45 && x < gap + 0.45;
          if (!isGap) items.push(<mesh key={i} geometry={rgeo(w, h, 0.34, 0.01)} position={[x + w / 2, y + h / 2, 0.12]} material={mat(bookCol(seed + li + i * 3), 0.9)} userData={{lintSkip: true}} />);
          x += w + 0.008; i++;
        }
        return <group key={li}><mesh position={[0, y - 0.02, 0.1]} material={mat(C.wood, 0.85)} userData={{lintSkip: true}}><boxGeometry args={[len - 0.08, 0.04, 0.46]} /></mesh>{items}</group>;
      })}
    </group>
  );
};
export const Library: React.FC<{t: number; ghost: number; pile: number; line: number; handK: number}> = ({t, ghost, pile, line, handK}) => {
  const tag = useMemo(() => paperTex('lib-tag', 'ありがとう×100回\nの実験', {w: 512, h: 220, bg: '#fbf6ea', px: 62, border: '#c9a77a'}), []);
  const books = ['礼儀と成績', '口調と答え', '迎合の研究', '感謝と信頼', '記憶のしくみ'];
  const bt = useMemo(() => books.map((b, i) => paperTex('lib-b' + i, b, {w: 160, h: 512, bg: bookCol(i * 3 + 1), fg: '#fbf6ea', px: 44})), []);
  return (
    <group position={LIB}>
      <Box w={16} d={18} h={5} wall="#efe0c4" floor="#b98a5e" />
      {/* 高い窓から光 */}
      {[-5, 0, 5].map((x) => <mesh key={x} position={[x, 3.6, -8.98]} material={emat('#fff4dc', 1.0)} userData={{lintSkip: true}}><planeGeometry args={[2.2, 1.6]} /></mesh>)}
      {[-6, -2, 2, 6].map((z, i) => <ShelfRow key={z} at={[-3.6, 0, z]} len={6} seed={i * 40} />)}
      {[-6, -2, 6].map((z, i) => <ShelfRow key={z} at={[3.6, 0, z]} len={6} seed={i * 40 + 200} />)}
      <ShelfRow at={[3.6, 0, 2]} len={6} seed={777} gap={0.2} />
      {/* 空いた段：点線の形と小さな札 */}
      <group position={[3.6 + 0.2, 1.55, 2.12]}>
        <mesh position={[0, 0.25, 0]} userData={{lintSkip: true}}><planeGeometry args={[0.8, 0.46]} /><meshBasicMaterial map={dashTex()} transparent opacity={ghost} depthWrite={false} /></mesh>
        <mesh position={[0, -0.14, 0.24]} rotation={[-0.2, 0, 0]} userData={{lintSkip: true}}><planeGeometry args={[0.5, 0.215]} /><meshStandardMaterial map={tag} roughness={0.9} transparent opacity={ghost} /></mesh>
      </group>
      {/* 近い証拠を積み上げる：閲覧机に5冊が積まれていく */}
      <group position={[0.2, 0, 3.8]}>
        <Blob at={[0, 0, 0]} w={2.4} d={1.2} round={false} />
        <mesh geometry={rgeo(2.2, 0.06, 1.0, 0.02)} position={[0, 0.76, 0]} material={mat(C.wood)} name="readDesk" />
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <mesh key={i} position={[a * 1.0, 0.37, b * 0.42]} material={mat(C.woodDark)} name="leg"><cylinderGeometry args={[0.035, 0.03, 0.74, 8]} /></mesh>)}
        {books.map((b, i) => {
          const k = sm(pile * 5 - i);
          if (k <= 0) return null;
          return (
            <group key={i} position={[0.35 + (1 - k) * 1.2, 0.79 + i * 0.075 + (1 - k) * 0.5, (1 - k) * -0.6]} rotation={[0, (i - 2) * 0.12, 0]}>
              <mesh geometry={rgeo(0.5, 0.07, 0.34, 0.01)} position={[0, 0.035, 0]} material={mat(bookCol(i * 3 + 1), 0.9)} userData={{lintSkip: true}} />
              <mesh position={[0, 0.036, 0.171]} userData={{lintSkip: true}}><planeGeometry args={[0.46, 0.06]} /><meshBasicMaterial color="#fbf6ea" /></mesh>
            </group>
          );
        })}
        {/* 背表紙の名前が読める小さな立て札 */}
        {/* 境目の線：ここまで言える／ここから言えない */}
        <group position={[-0.4, 0.792, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[1, cl(line), 1]} position={[0, 0, 0]} material={emat('#c8503a', 0.9)} userData={{lintSkip: true}}><planeGeometry args={[0.03, 0.9]} /></mesh>
          {line > 0.5 && <>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.42, 0.002, 0.38]}><planeGeometry args={[0.5, 0.14]} /><meshBasicMaterial map={paperTex('lib-ok', '言える', {w: 256, h: 72, bg: '#fbf6ea', px: 50, fg: '#2f6a4a'})} transparent opacity={sm(line * 2 - 1)} /></mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.48, 0.002, 0.38]}><planeGeometry args={[0.6, 0.14]} /><meshBasicMaterial map={paperTex('lib-ng', '言えない', {w: 300, h: 72, bg: '#fbf6ea', px: 50, fg: '#a0402a'})} transparent opacity={sm(line * 2 - 1)} /></mesh>
          </>}
        </group>
        <Mug at={[-0.8, 0.79, -0.2]} t={t} c="#6f8f6c" />
      </group>
      {/* 研究者の手（本を置く） */}
      {/* 本棚の向こうを歩く人の影（壁） */}
      <Silhouette at={[-7.98, 1.4, -2 + ((t * 0.6) % 8)]} rotY={Math.PI / 2} h={2.4} wall ph={t * 0.8} o={0.16} />
      {/* 天井の照明 */}
      {[-4, 4].map((z) => <mesh key={z} position={[0, 4.6, z]} material={emat('#ffe7b8', 0.9)} userData={{lintSkip: true}}><sphereGeometry args={[0.35, 16, 8, 0, 6.283, 0, Math.PI / 2]} /></mesh>)}
      <pointLight position={[0, 4, 3]} intensity={6} distance={14} decay={1.5} color="#ffe2b0" />
    </group>
  );
};
const dashTex = () => ctex('dash', 320, 184, (g) => { g.clearRect(0, 0, 320, 184); g.setLineDash([16, 12]); g.lineWidth = 8; g.strokeStyle = '#6d4426'; roundRect(g, 8, 8, 304, 168, 12); g.stroke(); g.fillStyle = 'rgba(109,68,38,0.7)'; g.font = font(900, 90); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('？', 160, 96); });

// ---- 研究室：礼儀の8段の木の階段（高さ＝成績） ----
// lv: 各段の高さ 0..1（成績）。crumble: 失礼な段が崩れる 0..1
export const STEP_SCORE = [0.42, 0.55, 0.78, 0.86, 0.88, 0.86, 0.84, 0.8];
export const STAIRS_AT: V3 = [LAB[0] - 5, 0, LAB[2] - 2];
export const Stairs: React.FC<{grow: number; crumble: number; ball: number; t: number}> = ({grow, crumble, ball, t}) => {
  const labs = ['とても失礼', '', '', 'ふつう', '', '', '', 'とても丁寧'];
  const ltex = useMemo(() => labs.map((l, i) => (l ? paperTex('stl' + i, l, {w: 320, h: 96, bg: '#fbf6ea', px: 48}) : null)), []);
  const cols = ['#cfa77a', '#d8b386', '#e2bb86', '#e8c48e', '#ebc994', '#e8c48e', '#e2bb86', '#d8b386'];
  const hOf = (j: number) => 0.2 + 2.0 * STEP_SCORE[j] * sm(grow * 8 - j);
  const fallOf = (j: number) => (j < 2 ? sm(crumble * 1.6 - j * 0.35) : 0);
  return (
    <group position={STAIRS_AT}>
      {STEP_SCORE.map((sc, i) => {
        const h = hOf(i), fall = fallOf(i);
        const keep = h * (1 - 0.45 * fall);
        return (
          <group key={i} position={[(i - 3.5) * 0.62, 0, 0]}>
            <Blob at={[0, 0, 0]} w={0.62} d={0.62} round={false} />
            <mesh geometry={rgeo(0.54, 1, 0.54, 0.04)} position={[0, keep / 2, 0]} scale={[1, keep, 1]} material={mat(cols[i], 0.9)} name="step" />
            {/* 崩れる上の部分（3つの塊が落ちる） */}
            {fall > 0.001 && [0, 1, 2].map((q) => (
              <mesh key={q} geometry={rgeo(0.26, 0.2, 0.26, 0.03)} position={[(q - 1) * 0.2 + fall * (q - 1) * 0.5, Math.max(0.1, h - 0.1 - q * 0.15 - fall * (h - 0.1 - q * 0.05)), fall * 0.35 * (q % 2 ? 1 : -1) + 0.1]} rotation={[fall * q, 0, fall * (q - 1) * 1.2]} material={mat(cols[i], 0.9)} userData={{lintSkip: true}} />
            ))}
            {ltex[i] && <mesh position={[0, 0.005, 0.5]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}><planeGeometry args={[0.6, 0.18]} /><meshStandardMaterial map={ltex[i]!} roughness={0.9} /></mesh>}
          </group>
        );
      })}
      {/* 段の上を進む玉（答え） */}
      {ball > 0 && (() => {
        const x = ball * 7.0, i = Math.min(7, Math.floor(x)), fx = x - i;
        const h = (j: number) => hOf(j) * (1 - 0.45 * fallOf(j));
        const y = h(i) + (i < 7 ? (h(i + 1) - h(i)) * sm(fx) : 0) + Math.abs(Math.sin(fx * Math.PI)) * 0.15;
        return <mesh position={[(i + fx - 3.5) * 0.62, y + 0.12, 0]} material={mat('#e0b04a', 0.6)} userData={{lintSkip: true}}><sphereGeometry args={[0.12, 18, 14]} /></mesh>;
      })()}
      {/* 成績の目盛りの柱 */}
      <mesh position={[-2.75, 1.25, -0.45]} material={mat(C.woodDark)} name="scalePole"><boxGeometry args={[0.08, 2.5, 0.08]} /></mesh>
      {[0.5, 1.0, 1.5, 2.0].map((y) => <mesh key={y} position={[0.0, y, -0.32]} material={new THREE.MeshBasicMaterial({color: '#6d4426', transparent: true, opacity: 0.18})} userData={{lintSkip: true}}><planeGeometry args={[5.2, 0.012]} /></mesh>)}
      <mesh position={[-2.75, 2.65, -0.42]} userData={{lintSkip: true}}><planeGeometry args={[0.7, 0.22]} /><meshBasicMaterial map={paperTex('seiseki', '成績', {w: 240, h: 76, px: 54})} /></mesh>
    </group>
  );
};

// ---- 試験の机：50問のカード（5×10）を2組。丁寧＝40問正解、失礼＝42問正解。差の2枚だけ浮く ----
export const Exam: React.FC<{flip: number; diff: number}> = ({flip, diff}) => {
  const L = useMemo(() => new Set(Array.from({length: 50}, (_, i) => i).filter((i) => rnd(i * 7 + 3) < 0.8).slice(0, 40)), []);
  const R = useMemo(() => { const s = new Set(L); let add = 0; for (let i = 0; i < 50 && add < 2; i++) if (!s.has(i) && i > 8) { s.add(i); add++; } while (s.size > 42) s.delete([...s][0]); return s; }, [L]);
  const extra = useMemo(() => [...R].filter((i) => !L.has(i)), [L, R]);
  const lab = useMemo(() => [paperTex('ex-l', 'とても丁寧', {w: 400, h: 100, bg: '#fbf6ea', px: 56}), paperTex('ex-r', 'とても失礼', {w: 400, h: 100, bg: '#fbf6ea', px: 56})], []);
  const tray = (set: Set<number>, x: number, li: number) => (
    <group position={[x, 0.79, 0]}>
      <mesh geometry={rgeo(2.3, 0.04, 1.3, 0.02)} position={[0, 0.02, 0]} material={mat('#d9c09a', 0.9)} userData={{lintSkip: true}} />
      {Array.from({length: 50}, (_, i) => {
        const cx = (i % 10) * 0.21 - 0.945, cz = Math.floor(i / 10) * 0.24 - 0.48;
        const k = sm(flip * 12 - (i % 10) * 0.6 - Math.floor(i / 10) * 0.4);
        const ok = set.has(i);
        const isX = li === 1 && extra.includes(i);
        const up = isX ? sm(diff) * 0.25 : 0;
        return (
          <group key={i} position={[cx, 0.05 + up, cz]} rotation={[0, 0, Math.PI * k]}>
            <mesh geometry={rgeo(0.18, 0.012, 0.2, 0.01)} material={k > 0.5 ? (ok ? (isX && diff > 0.1 ? emat('#ffcf5a', 0.95) : mat(diff > 0.1 ? '#a8c8a0' : '#6fae7a', 0.8)) : mat('#e8ddd0', 0.8)) : mat('#f3ead8', 0.8)} userData={{lintSkip: true}} />
          </group>
        );
      })}
      <mesh position={[0, 0.095, 0.82]} rotation={[-0.6, 0, 0]}><planeGeometry args={[0.9, 0.225]} /><meshStandardMaterial map={lab[li]} roughness={0.9} /></mesh>
    </group>
  );
  return (
    <group position={[LAB[0] + 5.5, 0, LAB[2] + 1.5]}>
      <Blob at={[0, 0, 0]} w={6} d={2} round={false} />
      <mesh geometry={rgeo(5.6, 0.06, 1.8, 0.02)} position={[0, 0.76, 0]} material={mat(C.wood)} name="examDesk" />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <mesh key={i} position={[a * 2.6, 0.37, b * 0.75]} material={mat(C.woodDark)} name="leg"><cylinderGeometry args={[0.04, 0.035, 0.74, 8]} /></mesh>)}
      {tray(L, -1.35, 0)}
      {tray(R, 1.35, 1)}
    </group>
  );
};
export const EXAM_AT: V3 = [LAB[0] + 5.5, 0.8, LAB[2] + 1.5];

// ---- 3つの計器：口調のつまみを回しても針がほぼ動かない ----
export const GAUGE_AT: V3 = [LAB[0] + 5.2, 0, LAB[2] - 6.6];
const dialTex = () => ctex('dial', 512, 512, (g) => {
  g.fillStyle = '#fbf6ea'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill();
  g.strokeStyle = '#3a2c22'; g.lineWidth = 6;
  for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.15 + 0.7 * (i / 10)); g.beginPath(); g.moveTo(256 + Math.cos(a) * 200, 256 + Math.sin(a) * 200); g.lineTo(256 + Math.cos(a) * (i % 5 ? 175 : 160), 256 + Math.sin(a) * (i % 5 ? 175 : 160)); g.stroke(); }
  g.fillStyle = '#3a2c22'; g.font = font(800, 40); g.textAlign = 'center'; g.fillText('成績', 256, 360);
});
export const Gauges: React.FC<{turn: number; t: number; human: number}> = ({turn, t, human}) => {
  const names = ['GPT-4o mini', 'Gemini 2.0 Flash', 'Llama 4 Scout'];
  const ntex = useMemo(() => names.map((n, i) => paperTex('gn' + i, n, {w: 512, h: 110, bg: '#3a2c22', fg: '#fbf6ea', px: 50})), []);
  const ktex = useMemo(() => paperTex('knob-l', '丁寧 ← 口調 → 失礼', {w: 640, h: 100, bg: '#fbf6ea', px: 52}), []);
  const amp = [0.035, 0.0, 0.03];
  return (
    <group position={GAUGE_AT}>
      <mesh geometry={rgeo(7.2, 3.2, 0.3, 0.1)} position={[0, 2.3, 0]} material={mat(C.wood, 0.85)} name="gaugeBoard" />
      {[-3.2, 3.2].map((x) => <mesh key={x} position={[x, 0.35, 0]} material={mat(C.woodDark)} name="gaugeLeg"><boxGeometry args={[0.22, 0.7, 0.26]} /></mesh>)}
      <Blob at={[0, 0, 0]} w={7.4} d={0.8} round={false} o={0.2} />
      {names.map((n, i) => (
        <group key={i} position={[(i - 1) * 2.3, 2.6, 0.17]}>
          <mesh userData={{lintSkip: true}}><circleGeometry args={[0.85, 40]} /><meshStandardMaterial map={dialTex()} roughness={0.9} /></mesh>
          <group position={[0, 0, 0.02]} rotation={[0, 0, -0.05 + Math.sin(turn * Math.PI * 2) * amp[i] + Math.sin(t * 7 + i) * 0.004]}>
            <mesh position={[0, 0.33, 0]} material={mat('#c8503a', 0.6)} userData={{lintSkip: true}}><planeGeometry args={[0.04, 0.66]} /></mesh>
          </group>
          <mesh position={[0, -1.05, 0]} userData={{lintSkip: true}}><planeGeometry args={[1.9, 0.41]} /><meshStandardMaterial map={ntex[i]} roughness={0.9} /></mesh>
          {i === 2 && human > 0.01 && <mesh position={[0.7, 0.7, 0.03]} material={emat('#ffcf5a', 0.6 + 0.4 * human)} userData={{lintSkip: true}}><circleGeometry args={[0.07 * human + 0.001, 14]} /></mesh>}
        </group>
      ))}
      {/* つまみ（台の上） */}
      <group position={[0, 0.8, 1.4]}>
        <Blob at={[0, -0.8, 0]} w={2.6} d={1.2} round={false} />
        <mesh geometry={rgeo(2.4, 0.8, 1.0, 0.05)} position={[0, -0.4, 0]} material={mat(C.woodLight)} name="knobStand" />
        <group position={[0, 0.06, 0]} rotation={[0, -1.4 * Math.sin(turn * Math.PI * 2), 0]}>
          <mesh material={mat('#6d4426', 0.6)} position={[0, 0.06, 0]} userData={{lintSkip: true}}><cylinderGeometry args={[0.28, 0.32, 0.12, 24]} /></mesh>
          <mesh position={[0, 0.13, 0.2]} material={mat('#f2d06a')} userData={{lintSkip: true}}><boxGeometry args={[0.05, 0.02, 0.16]} /></mesh>
        </group>
        <mesh position={[0, 0.005, 0.42]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.6, 0.25]} /><meshStandardMaterial map={ktex} roughness={0.9} /></mesh>
      </group>
    </group>
  );
};
export const Lab: React.FC<{t: number; noSigns?: boolean; children?: React.ReactNode}> = ({t, noSigns, children}) => (
  <group>
    <group position={LAB}>
      <Box w={22} d={16} h={5.5} wall="#ead8bd" floor="#c99a6b" />
      {[-7, -2, 3, 8].map((x) => <mesh key={x} position={[x, 3.4, -7.98]} material={emat('#fff4dc', 1.0)} userData={{lintSkip: true}}><planeGeometry args={[2.4, 2.0]} /></mesh>)}
      {/* 言語の札（英・中・日） */}
      {/* 壁に掛けた札（壁は検査の対象外の面なので、札も壁付けとして外す） */}
      <group userData={{lintSkip: true}} visible={!noSigns}>{['英語', '中国語', '日本語'].map((l, i) => <Sign key={i} at={[-5.6 + i * 1.3, 3.4, -7.984]} w={1.1} h={0.45} tex={paperTex('lang' + i, l, {w: 256, h: 104, px: 54})} />)}</group>
      {/* 研究室の生活感：壁の本棚・ラグ・作業机（ノートとマグ、書き込む研究者の手） */}
      <group position={[-10.6, 0, 3.2]} rotation={[0, Math.PI / 2, 0]}><ShelfRow at={[0, 0, 0]} len={5.5} seed={701} /></group>
      <group position={[10.6, 0, 3.8]} rotation={[0, -Math.PI / 2, 0]}><ShelfRow at={[0, 0, 0]} len={5.0} seed={733} /></group>
      <mesh position={[-5, 0.006, -2]} rotation={[-Math.PI / 2, 0, 0]} material={mat('#b86a4a', 0.95)} userData={{lintSkip: true}}><circleGeometry args={[3.6, 48]} /></mesh>
      <group position={[-1.2, 0, 5.2]}>
        <Blob at={[0, 0, 0]} w={2.6} d={1.3} round={false} o={0.25} />
        <mesh geometry={rgeo(2.4, 0.06, 1.0, 0.02)} position={[0, 0.76, 0]} material={mat(C.wood, 0.85)} name="labDesk" />
        {[[-1.1, -0.42], [1.1, -0.42], [-1.1, 0.42], [1.1, 0.42]].map(([x, z], i) => <mesh key={i} position={[x, 0.37, z]} material={mat(C.woodDark)} name="leg"><boxGeometry args={[0.06, 0.74, 0.06]} /></mesh>)}
        {[0, 1, 2].map((i) => <mesh key={i} position={[-0.6 + i * 0.32, 0.795 + i * 0.004, 0.05 - i * 0.03]} rotation={[-Math.PI / 2, 0, 0.1 * i - 0.1]} material={mat(C.paper, 0.95)} userData={{lintSkip: true}}><planeGeometry args={[0.3, 0.4]} /></mesh>)}
        <Mug at={[0.7, 0.79, -0.15]} t={t} c="#6a8a6a" />
        {/* 3つのモデルを試す3台の画面 */}
        <group position={[-0.25, 0.79, -0.38]}>
          <mesh position={[0, 0.006, 0]} material={mat(C.woodDark)} name="monBase"><boxGeometry args={[0.14, 0.012, 0.1]} /></mesh>
          <mesh position={[0, 0.08, 0]} material={mat(C.woodDark)} name="monStand"><boxGeometry args={[0.03, 0.15, 0.03]} /></mesh>
          <mesh geometry={rgeo(0.23, 0.18, 0.03, 0.01)} position={[0, 0.24, 0]} material={mat('#5a5048', 0.8)} name="monitor" />
          <mesh position={[0, 0.24, 0.0165]} material={emat('#d7e8f2', 0.9)} userData={{lintSkip: true}}><planeGeometry args={[0.2, 0.15]} /></mesh>
        </group>
        <group position={[0, 0.79, -0.38]}>
          <mesh position={[0, 0.006, 0]} material={mat(C.woodDark)} name="monBase"><boxGeometry args={[0.14, 0.012, 0.1]} /></mesh>
          <mesh position={[0, 0.08, 0]} material={mat(C.woodDark)} name="monStand"><boxGeometry args={[0.03, 0.15, 0.03]} /></mesh>
          <mesh geometry={rgeo(0.23, 0.18, 0.03, 0.01)} position={[0, 0.24, 0]} material={mat('#5a5048', 0.8)} name="monitor" />
          <mesh position={[0, 0.24, 0.0165]} material={emat('#f2e6c8', 0.9)} userData={{lintSkip: true}}><planeGeometry args={[0.2, 0.15]} /></mesh>
        </group>
        <group position={[0.25, 0.79, -0.38]}>
          <mesh position={[0, 0.006, 0]} material={mat(C.woodDark)} name="monBase"><boxGeometry args={[0.14, 0.012, 0.1]} /></mesh>
          <mesh position={[0, 0.08, 0]} material={mat(C.woodDark)} name="monStand"><boxGeometry args={[0.03, 0.15, 0.03]} /></mesh>
          <mesh geometry={rgeo(0.23, 0.18, 0.03, 0.01)} position={[0, 0.24, 0]} material={mat('#5a5048', 0.8)} name="monitor" />
          <mesh position={[0, 0.24, 0.0165]} material={emat('#dcefd8', 0.9)} userData={{lintSkip: true}}><planeGeometry args={[0.2, 0.15]} /></mesh>
        </group>
      </group>
      <Plant at={[-9.5, 0, -6.5]} s={2.2} t={t} />
      <Plant at={[9.6, 0, -6.6]} s={2.0} t={t + 3} />
      {/* 窓の外を通る人の影（壁） */}
      <Silhouette at={[-10.98, 1.5, -4 + ((t * 0.7) % 9)]} rotY={Math.PI / 2} h={2.6} wall ph={t} o={0.14} />
      <pointLight position={[0, 4.5, 0]} intensity={8} distance={18} decay={1.4} color="#ffe2b0" />
    </group>
    {children}
  </group>
);

// ---- 会話のノート（口調の続き）：丸い言葉の石の列には丸い石、角ばった列には角ばった石が続く ----
export const NOTE_AT: V3 = [-0.4, 0.74, -1.5];
export const Notebook: React.FC<{at: V3; soft: number; rough: number; turn: number}> = ({at, soft, rough, turn}) => {
  const row = (z: number, kind: 'soft' | 'rough', n: number, k: number) =>
    Array.from({length: n}, (_, i) => {
      const a = sm(k * n - i);
      if (a <= 0) return null;
      const x = -0.27 + i * 0.075;
      const c = kind === 'soft' ? ['#f2b45a', '#e9c27a', '#f0a070', '#e7b88a'][i % 4] : ['#8a8a92', '#7a7076', '#9a8e88', '#6e6a72'][i % 4];
      return kind === 'soft'
        ? <mesh key={i} position={[x, 0.012 + 0.03 * (1 - a), z]} scale={[a, a * 0.55, a]} material={mat(c, 0.8)} userData={{lintSkip: true}}><sphereGeometry args={[0.03, 14, 10]} /></mesh>
        : <mesh key={i} position={[x, 0.016 + 0.03 * (1 - a), z]} rotation={[i, i * 2, i * 0.7]} scale={a} material={mat(c, 0.7)} userData={{lintSkip: true}}><tetrahedronGeometry args={[0.032, 0]} /></mesh>;
    });
  return (
    <group position={at}>
      <Blob at={[0, 0, 0]} w={0.75} d={0.5} round={false} o={0.25} />
      <mesh geometry={rgeo(0.72, 0.016, 0.48, 0.008)} position={[0, 0.008, 0]} material={mat('#8a5a3a', 0.85)} name="note" />
      {[-1, 1].map((q) => <mesh key={q} position={[q * 0.175, 0.0175, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mat(C.paper, 0.95)} userData={{lintSkip: true}}><planeGeometry args={[0.34, 0.44]} /></mesh>)}
      {/* めくれる紙 */}
      <group position={[0, 0.018, 0]} rotation={[0, 0, -Math.PI * sm(turn)]}>
        <mesh position={[0.17, 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} material={new THREE.MeshStandardMaterial({color: C.paper, roughness: 0.95, side: THREE.DoubleSide})} userData={{lintSkip: true}}><planeGeometry args={[0.34, 0.44]} /></mesh>
      </group>
      {/* 左のページ：優しい会話 → 優しい続き。右のページ：荒い会話 → 荒い続き */}
      <group position={[-0.02, 0.02, 0]} scale={[0.55, 1, 1]}>
        {[-0.14, -0.06, 0.02, 0.1].map((z, r) => <group key={r}>{row(z, 'soft', 7, cl(soft * 4 - r))}</group>)}
      </group>
      <group position={[0.33, 0.02, 0]} scale={[0.55, 1, 1]}>
        {[-0.14, -0.06, 0.02, 0.1].map((z, r) => <group key={r}>{row(z, 'rough', 7, cl(rough * 4 - r))}</group>)}
      </group>
    </group>
  );
};

// ---- 記録庫の中：3つの引き出し ----
export const DRAWER_AT: V3 = [ARCH_IN[0], 0, ARCH_IN[2] - 3];
export const ArchiveInside: React.FC<{noFut?: boolean; t: number; open: [number, number, number]; fill: [number, number, number]; lock: number; carry: number}> = ({noFut, t, open, fill, lock, carry}) => {
  const labs = ['今の会話', '記憶', '将来の\n学習候補'];
  const tex = useMemo(() => labs.map((l, i) => paperTex('dr' + i, l, {w: 400, h: 200, bg: '#fbf6ea', px: l.includes('\n') ? 58 : 70, border: '#c9a77a'})), []);
  return (
    <group>
      <group position={ARCH_IN}>
        <Box w={14} d={12} h={5} wall="#efdcc0" floor="#b98a5e" />
        {/* 奥の壁の小さな仕切り棚（たくさんの記録） */}
        <group position={[0, 0, -5.8]}>
          {Array.from({length: 48}, (_, i) => <mesh key={i} position={[-5.2 + (i % 12) * 0.95, 0.8 + Math.floor(i / 12) * 0.95, 0.15]} material={mat(i % 5 === 2 ? '#e0b04a' : '#d9c09a', 0.9)} userData={{lintSkip: true}}><boxGeometry args={[0.85, 0.85, 0.3]} /></mesh>)}
        </group>
        <mesh position={[5, 3.4, -5.95]} material={emat('#fff4dc', 1.0)} userData={{lintSkip: true}}><planeGeometry args={[2, 1.6]} /></mesh>
        <pointLight position={[0, 4.2, 0]} intensity={7} distance={14} decay={1.5} color="#ffe2b0" />
      </group>
      {/* 3つの大きな引き出し（横に並ぶ） */}
      <group position={DRAWER_AT}>
        <Blob at={[0, 0, 0]} w={6.6} d={1.6} round={false} />
        <mesh geometry={rgeo(6.4, 1.4, 1.4, 0.06)} position={[0, 0.7, 0]} material={mat(C.wood, 0.85)} name="cabinet" />
        {[0, 1, 2].map((i) => {
          const o = sm(open[i]);
          return (
            <group key={i} position={[(i - 1) * 2.1, 0.75, 0.725 + o * 0.9]}>
              <mesh geometry={rgeo(1.9, 1.1, 1.2, 0.05)} position={[0, 0, -0.6]} material={mat(C.woodLight, 0.85)} userData={{lintSkip: true}} />
              <mesh position={[0, 0.556, -0.6]} rotation={[-Math.PI / 2, 0, 0]} material={mat('#8a5a3a', 0.9)} userData={{lintSkip: true}}><planeGeometry args={[1.7, 1.0]} /></mesh>
              <mesh position={[0, 0.12, 0.012]} userData={{lintSkip: true}}><planeGeometry args={[1.2, 0.6]} /><meshStandardMaterial map={tex[i]} roughness={0.9} /></mesh>
              <mesh position={[0, -0.3, 0.03]} material={mat('#6d4426')} userData={{lintSkip: true}}><boxGeometry args={[0.4, 0.06, 0.06]} /></mesh>
              {/* 中身：1=ブロック、2=小さなメモ、3=封筒の写し */}
              {i === 0 && fill[0] > 0.01 && <Block at={[0, 0.56 - 0.12 * (1 - sm(fill[0])) + 0.25 * (1 - sm(fill[0])), -0.5]} s={2.2} float />}
              {i === 1 && fill[1] > 0.01 && [0, 1, 2].map((k) => <mesh key={k} position={[-0.3 + k * 0.3, 0.57 + 0.3 * (1 - sm(fill[1] * 3 - k)), -0.5]} rotation={[-Math.PI / 2, 0, (k - 1) * 0.2]} material={mat(['#f2d06a', '#9ec7e0', '#f2a6a0'][k])} userData={{lintSkip: true}}><planeGeometry args={[0.24 * sm(fill[1] * 3 - k) + 0.001, 0.24]} /></mesh>)}
              {i === 2 && fill[2] > 0.01 && [0, 1, 2, 3].map((k) => <mesh key={k} geometry={rgeo(0.5, 0.02, 0.34, 0.01)} position={[0, 0.57 + k * 0.025 + 0.3 * (1 - sm(fill[2] * 4 - k)), -0.5 + k * 0.03]} rotation={[0, (k - 1.5) * 0.12, 0]} material={mat('#f6ecd6', 0.9)} userData={{lintSkip: true}} />)}
            </group>
          );
        })}
        {/* 3つ目の引き出しの「設定」スイッチ */}
        <group position={[2.1, 1.55, 0.3]}>
          <mesh geometry={rgeo(0.6, 0.3, 0.2, 0.04)} material={mat('#3a2c22', 0.6)} userData={{lintSkip: true}} />
          <mesh position={[-0.12 + 0.24 * sm(lock), 0.0, 0.11]} material={mat('#f2d06a', 0.6)} userData={{lintSkip: true}}><boxGeometry args={[0.18, 0.18, 0.06]} /></mesh>
          <mesh position={[0, 0.26, 0]} userData={{lintSkip: true}}><planeGeometry args={[0.8, 0.22]} /><meshBasicMaterial map={paperTex('dr-set', '設定しだい', {w: 360, h: 100, bg: '#fbf6ea', px: 56})} /></mesh>
        </group>
      </group>
      {/* ずっと後で：封筒の写しの一部だけが奥の「将来の改善」の箱へ運ばれる */}
      <group position={[DRAWER_AT[0] + 4.6, 0, DRAWER_AT[2] - 1.2]}>
        <RB w={1.6} h={1.0} d={1.2} c="#d9c09a" shadow name="futureBox" />
        <mesh visible={!noFut} position={[0, 1.2, 0]}><planeGeometry args={[1.8, 0.4]} /><meshBasicMaterial map={paperTex('fut', 'ずっと後の改善', {w: 480, h: 104, bg: '#fbf6ea', px: 54})} /></mesh>
        {carry > 0.01 && carry < 0.999 && <mesh geometry={rgeo(0.5, 0.02, 0.34, 0.01)} position={[-2.5 * (1 - sm(carry)), 1.05 + Math.sin(Math.PI * carry) * 0.6, 0.3 * (1 - sm(carry))]} material={mat('#f6ecd6', 0.9)} userData={{lintSkip: true}} />}
      </group>
      {/* 職員の手（引き出しを開ける） */}
    </group>
  );
};

// ---- ほかの暮らしの手元：カフェの席・仕事場の机・電車の座席 ----
// 答えのカード（裏返すと同じ文面）：star で星がつく、flip で裏返る
const ansTex = (star: boolean) => ctex('ans' + (star ? 's' : ''), 512, 340, (g) => {
  g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, 512, 340);
  g.strokeStyle = '#c9a77a'; g.lineWidth = 10; g.strokeRect(5, 5, 502, 330);
  g.fillStyle = '#3a2c22'; g.font = font(800, 40); g.textAlign = 'left';
  ['冷蔵庫の残り物なら', '卵と玉ねぎで', 'オムレツができます。'].forEach((l, i) => g.fillText(l, 36, 90 + i * 66));
  if (star) { g.fillStyle = '#e0a020'; g.font = font(900, 80); g.textAlign = 'right'; g.fillText('★', 490, 90); }
});
export const AnswerCard: React.FC<{at: V3; rot?: V3; star: number; s?: number; stand?: boolean}> = ({at, rot = [0, 0, 0], star, s = 1, stand}) => (
  <group position={at} rotation={rot} scale={s}>
    {stand && <mesh geometry={rgeo(0.3, 0.03, 0.12, 0.01)} position={[0, -0.19, 0]} material={mat(C.woodDark)} userData={{lintSkip: true}} />}
    <mesh geometry={rgeo(0.52, 0.35, 0.012, 0.01)} material={mat('#e9dcc4')} userData={{lintSkip: true}} />
    <mesh position={[0, 0, 0.007]} userData={{lintSkip: true}}><planeGeometry args={[0.5, 0.33]} /><meshStandardMaterial map={ansTex(star > 0.5)} roughness={0.9} /></mesh>
    <mesh position={[0, 0, -0.007]} rotation={[0, Math.PI, 0]} userData={{lintSkip: true}}><planeGeometry args={[0.5, 0.33]} /><meshStandardMaterial map={ansTex(false)} roughness={0.9} /></mesh>
  </group>
);
export const Cafe: React.FC<{t: number; type: number; star: number; cup: number}> = ({t, type, star, cup}) => {
  const tx = chatTex('cafe', [{me: false, text: 'オムレツはいかが？'}, {me: true, text: 'ありがとう！'}, ...(star > 0.5 ? [{me: false, text: 'どういたしまして', tone: 'star' as const}] : [])]);
  return (
    <group position={CAFE_IN}>
      <Box w={10} d={8} h={4} wall="#e9d2b4" floor="#a87a50" />
      {/* 大きな窓（外の通り：自転車と人の影が横切る） */}
      <mesh position={[0, 2.0, -3.98]} material={mat('#cfe6f2', 0.3)} userData={{lintSkip: true}}><planeGeometry args={[7, 2.6]} /></mesh>
      <mesh position={[((t * 1.6) % 12) - 6, 1.4, -3.96]} material={new THREE.MeshBasicMaterial({color: '#4a4048', transparent: true, opacity: 0.35})} userData={{lintSkip: true}}><planeGeometry args={[0.6, 1.6]} /></mesh>
      <group position={[0, 0, 0]}>
        <Blob at={[0, 0, 0]} w={1.6} d={1.6} />
        <mesh position={[0, 0.37, 0]} material={mat('#6b625a')} name="cafeTableLeg"><cylinderGeometry args={[0.06, 0.06, 0.74, 10]} /></mesh>
        <mesh position={[0, 0.76, 0]} material={mat(C.woodLight)} name="cafeTop"><cylinderGeometry args={[0.7, 0.7, 0.05, 32]} /></mesh>
        <Phone at={[0.1, 0.792, 0.1]} rot={[-Math.PI / 2, 0, 0.2]} tex={tx} s={1.6} />
        {/* 店員の手がカップを置く */}
        <group position={[-0.35, 0.785 + 0.2 * (1 - sm(cup)), -0.15 - 0.4 * (1 - sm(cup))]}>
          <mesh position={[0, 0.045, 0]} material={mat('#f3f0e6')} userData={{lintSkip: true}}><cylinderGeometry args={[0.05, 0.042, 0.09, 16]} /></mesh>
          <mesh position={[0, 0.003, 0]} material={mat('#f3f0e6')} userData={{lintSkip: true}}><cylinderGeometry args={[0.09, 0.09, 0.006, 20]} /></mesh>
        </group>
        <AnswerCard at={[0.42, 0.79 + 0.19 * 0.9, -0.3]} rot={[0, -0.3, 0]} star={star} s={0.9} stand />
        <Mug at={[-0.45, 0.785, 0.3]} t={t} c="#c98a4a" steam={0.8} />
      </group>
      {/* 奥のカウンターとコーヒー機 */}
      <RB w={4} h={1.0} d={0.7} at={[2.5, 0, -2.8]} c={C.woodDark} shadow name="cafeCounter" />
      <RB w={0.6} h={0.6} d={0.5} at={[2.0, 1.0, -2.8]} c="#b8b0a4" name="coffeeMachine" />
      <Steam at={[2.0, 1.65, -2.6]} t={t} s={2} />
      <Plant at={[-4.2, 0, -3.2]} s={2} t={t} />
      <pointLight position={[0, 3.5, 0]} intensity={5} distance={10} decay={1.5} color="#ffd9a0" />
    </group>
  );
};

export const Office: React.FC<{t: number; type: number; star: number}> = ({t, type, star}) => (
  <group position={OFFICE_IN}>
    <Box w={10} d={8} h={3.6} wall="#e6dccb" floor="#b9a07e" />
    <mesh position={[0, 1.9, -3.98]} material={mat('#cfe6f2', 0.3)} userData={{lintSkip: true}}><planeGeometry args={[8, 2.2]} /></mesh>
    <group>
      <Blob at={[0, 0, 0]} w={2.2} d={1.2} round={false} />
      <mesh geometry={rgeo(2.0, 0.05, 1.0, 0.02)} position={[0, 0.74, 0]} material={mat(C.woodLight)} name="officeDesk" />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <mesh key={i} position={[a * 0.92, 0.36, b * 0.42]} material={mat('#6b625a')} name="leg"><cylinderGeometry args={[0.03, 0.03, 0.72, 8]} /></mesh>)}
      {/* ノートPC（画面に会話） */}
      <group position={[0, 0.765, -0.1]}>
        <mesh geometry={rgeo(0.6, 0.02, 0.4, 0.01)} position={[0, 0.01, 0]} material={mat('#c8c2b8', 0.5)} name="laptop" />
        <group position={[0, 0.02, -0.2]} rotation={[-0.25, 0, 0]}>
          <mesh geometry={rgeo(0.6, 0.4, 0.015, 0.01)} position={[0, 0.2, 0]} material={mat('#c8c2b8', 0.5)} userData={{lintSkip: true}} />
          <mesh position={[0, 0.2, 0.009]} userData={{lintSkip: true}}><planeGeometry args={[0.55, 0.35]} /><meshBasicMaterial map={chatTex('office', [{me: false, text: '資料の要約です。'}, {me: true, text: 'ありがとう、助かる'}, ...(star > 0.5 ? [{me: false, text: 'お役に立てて何より', tone: 'star' as const}] : [])])} toneMapped={false} /></mesh>
        </group>
      </group>
      <AnswerCard at={[0.72, 0.765 + 0.19 * 0.9, -0.2]} rot={[0, -0.4, 0]} star={star} s={0.9} stand />
      <Plant at={[-0.8, 0.765, -0.3]} s={0.6} t={t} />
    </group>
    {/* 同僚の影（奥の壁） */}
    <Silhouette at={[-3 + ((t * 0.5) % 6), 1.3, -3.96]} h={2.4} wall ph={t * 0.7} o={0.18} />
    <pointLight position={[0, 3.2, 0.5]} intensity={5} distance={10} decay={1.5} color="#fff0d0" />
  </group>
);
// 電車の座席（窓の外を町が流れる）
export const TrainSeat: React.FC<{t: number; type: number; star: number; tod: number}> = ({t, type, star}) => {
  const tx = chatTex('train', [{me: false, text: '乗り換えは次の駅です'}, {me: true, text: 'ありがとう'}, ...(star > 0.5 ? [{me: false, text: '良い一日を', tone: 'star' as const}] : [])]);
  return (
    <group position={TRAIN_IN}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={mat('#8a7a6a', 0.9)} userData={{lintSkip: true}}><planeGeometry args={[12, 3]} /></mesh>
      <mesh position={[0, 2.4, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat('#f6eee0')} userData={{lintSkip: true}}><planeGeometry args={[12, 3]} /></mesh>
      {/* 窓のある壁（奥） */}
      <mesh position={[0, 0.45, -1.5]} material={mat('#efe2c8')} userData={{lintSkip: true}}><planeGeometry args={[12, 0.9]} /></mesh>
      <mesh position={[0, 2.1, -1.5]} material={mat('#efe2c8')} userData={{lintSkip: true}}><planeGeometry args={[12, 0.6]} /></mesh>
      {/* 窓の外：流れる家と電柱 */}
      <group position={[0, 0, -6]}>
        <mesh position={[0, 1.2, -6]} material={mat('#bfe0f2', 1)} userData={{lintSkip: true}}><planeGeometry args={[40, 10]} /></mesh>
        {Array.from({length: 12}, (_, i) => {
          const x = ((i * 3.4 - t * 7) % 40 + 40) % 40 - 20;
          return <group key={i} position={[x, 0, -1 - (i % 3)]}>
            <mesh geometry={rgeo(2.4, 2.2 + (i % 3) * 0.6, 2, 0.1)} position={[0, 1.1, 0]} material={mat(C.walls[i % 6])} userData={{lintSkip: true}} />
            {i % 4 === 0 && <mesh position={[1.4, 2.5, 2.5]} material={mat('#9a8f84')} userData={{lintSkip: true}}><cylinderGeometry args={[0.06, 0.06, 5, 6]} /></mesh>}
          </group>;
        })}
        <mesh position={[0, -0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mat(C.grass)} userData={{lintSkip: true}}><planeGeometry args={[40, 12]} /></mesh>
      </group>
      {/* 窓のしきり */}
      {[-4.5, -1.5, 1.5, 4.5].map((x) => <mesh key={x} position={[x, 1.4, -1.5]} material={mat('#efe2c8')} userData={{lintSkip: true}}><boxGeometry args={[0.3, 1.2, 0.05]} /></mesh>)}
      {/* 座席（長いす） */}
      <RB w={10} h={0.45} d={0.6} at={[0, 0, -1.1]} c="#5f8a6a" name="seat" />
      <mesh geometry={rgeo(10, 0.6, 0.12, 0.05)} position={[0, 0.8, -1.38]} material={mat('#5f8a6a')} userData={{lintSkip: true}} />
      {/* 乗客の影（壁と床）と吊り革 */}
      {[-3, 2.5].map((x, i) => <Silhouette key={i} at={[x, 0.012, -0.3]} rotY={0.3} h={1.6} ph={0} o={0.2} />)}
      {Array.from({length: 8}, (_, i) => <group key={i} position={[-4.2 + i * 1.2, 2.2, 0.2]} rotation={[Math.sin(t * 2 + i) * 0.08, 0, 0]}><mesh position={[0, -0.15, 0]} material={mat('#ddd')} userData={{lintSkip: true}}><boxGeometry args={[0.02, 0.3, 0.02]} /></mesh><mesh position={[0, -0.36, 0]} material={mat('#f2d06a')} userData={{lintSkip: true}}><torusGeometry args={[0.07, 0.015, 6, 14]} /></mesh></group>)}
      {/* 乗客の手元 */}
      <group position={[0, 0.45, -0.7]}>
        <Phone at={[0, 0.25, 0.1]} rot={[-1.0, 0, 0]} tex={tx} s={1.5} held />
      </group>
      <pointLight position={[0, 2.2, 0]} intensity={4} distance={8} decay={1.5} color="#fff0d0" />
    </group>
  );
};
