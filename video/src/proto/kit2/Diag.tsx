// 2D図解キット（2026-12-19 再試作）。白いカードを重ねるだけにしないための「画面の組み方」の部品。
// どれも 1920×1080 の座標で置く。k や on は 0〜1（出し入れ・進み具合）を親が時刻から渡す。
// 使い分けの目安：数の比べ＝BarRace / 仕組み・許可＝Flow（青図）/ 年代＝Timeline / 比べ＝Split / 1対多＝IconRow
// 3D→2D のつなぎ＝Iris（3Dの物の位置から丸く開く）。2D→3D は Iris を逆に（k を 1→0）。
import React from 'react';
import {ZSANS} from '../../zfonts';

const cl = (v: number) => Math.max(0, Math.min(1, v));
export const easeOut = (x: number) => 1 - Math.pow(1 - cl(x), 3);
export const C2 = {ink: '#1f2633', sub: '#5a6575', paper: '#f7f3ea', blue: '#2f7fd0', ai: '#4aa8ff', orange: '#ff8a3c', red: '#d9473b', green: '#3aa66a', bp: '#14406e', bpLine: 'rgba(255,255,255,0.85)', bpGrid: 'rgba(255,255,255,0.10)'};

// ---------- 背景の面 ----------
export const Panel: React.FC<{kind: 'paper' | 'blueprint' | 'night'; on?: number; children?: React.ReactNode}> = ({kind, on = 1, children}) => {
  const bg = kind === 'paper' ? C2.paper : kind === 'blueprint' ? C2.bp : '#0f1a33';
  return (
    <div style={{position: 'absolute', inset: 0, opacity: on, background: bg, overflow: 'hidden'}}>
      {kind === 'blueprint' && (
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          {Array.from({length: 49}, (_, i) => <line key={'v' + i} x1={i * 40} y1={0} x2={i * 40} y2={1080} stroke={i % 5 ? C2.bpGrid : 'rgba(255,255,255,0.2)'} strokeWidth={1} />)}
          {Array.from({length: 28}, (_, i) => <line key={'h' + i} x1={0} y1={i * 40} x2={1920} y2={i * 40} stroke={i % 5 ? C2.bpGrid : 'rgba(255,255,255,0.2)'} strokeWidth={1} />)}
        </svg>
      )}
      {kind === 'paper' && (
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: 0.5}}>
          {Array.from({length: 60}, (_, i) => <circle key={i} cx={(i * 397) % 1920} cy={(i * 211) % 1080} r={1.5} fill="#d9cfbd" />)}
        </svg>
      )}
      {children}
    </div>
  );
};

// ---------- 丸く開く（3Dの物の位置から図へ）----------
export const Iris: React.FC<{cx: number; cy: number; k: number; children: React.ReactNode}> = ({cx, cy, k, children}) => {
  if (k <= 0.001) return null;
  const r = easeOut(k) * 2300;
  return <div style={{position: 'absolute', inset: 0, clipPath: `circle(${r}px at ${cx}px ${cy}px)`}}>{children}</div>;
};

// ---------- 見出し（図の上に1行）----------
export const DTitle: React.FC<{text: string; sub?: string; on?: number; dark?: boolean; y?: number}> = ({text, sub, on = 1, dark, y = 70}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', opacity: on, transform: `translateY(${(1 - on) * 16}px)`, fontFamily: ZSANS}}>
    <div style={{fontSize: 58, fontWeight: 900, color: dark ? '#fff' : C2.ink, letterSpacing: 1}}>{text}</div>
    {sub && <div style={{fontSize: 30, fontWeight: 700, color: dark ? 'rgba(255,255,255,0.75)' : C2.sub, marginTop: 6}}>{sub}</div>}
  </div>
);
export const Src: React.FC<{text: string; dark?: boolean; on?: number}> = ({text, dark, on = 1}) => (
  <div style={{position: 'absolute', right: 48, bottom: 200, fontFamily: ZSANS, fontSize: 22, fontWeight: 600, opacity: on, color: dark ? 'rgba(255,255,255,0.7)' : '#7a8494'}}>{text}</div>
);

// ---------- アイコン（SVG、中心0,0・大きさ s）----------
export type IconKind = 'person' | 'ai' | 'lock' | 'unlock' | 'globe' | 'card' | 'clock' | 'doc' | 'server' | 'switch' | 'shield' | 'planet' | 'scope' | 'plate' | 'cursor' | 'eye' | 'brain' | 'check' | 'cross';
export const Icon: React.FC<{kind: IconKind; s?: number; color?: string; on?: number; x?: number; y?: number; dark?: boolean}> = ({kind, s = 80, color, on = 1, x = 0, y = 0, dark}) => {
  const c = color ?? (kind === 'ai' ? C2.ai : dark ? '#fff' : C2.ink);
  const st = {stroke: c, strokeWidth: 6, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const g = (() => {
    switch (kind) {
      case 'person': return <><circle cx={0} cy={-22} r={16} fill={c} /><path d="M-26 34 Q-26 2 0 2 Q26 2 26 34 Z" fill={c} /></>;
      case 'ai': return <><circle cx={0} cy={0} r={34} fill={c} opacity={0.25} /><circle cx={0} cy={0} r={26} fill={c} />{[[-10, -8], [9, -11], [12, 9], [-8, 11], [0, 0]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={3.6} fill="#fff" />)}<path d="M-10 -8 L0 0 L9 -11 M0 0 L12 9 M0 0 L-8 11" stroke="#fff" strokeWidth={2} /></>;
      case 'lock': return <><rect x={-26} y={-4} width={52} height={40} rx={8} fill={c} /><path d="M-15 -4 V-18 A15 15 0 0 1 15 -18 V-4" {...st} /></>;
      case 'unlock': return <><rect x={-26} y={-4} width={52} height={40} rx={8} fill={c} /><path d="M-15 -4 V-18 A15 15 0 0 1 15 -18 V-26" {...st} /></>;
      case 'globe': return <><circle cx={0} cy={0} r={32} {...st} /><ellipse cx={0} cy={0} rx={14} ry={32} {...st} /><path d="M-32 0 H32 M-27 -16 H27 M-27 16 H27" {...st} strokeWidth={4} /></>;
      case 'card': return <><rect x={-34} y={-24} width={68} height={48} rx={7} fill="#fff" stroke={c} strokeWidth={4} /><rect x={-34} y={-24} width={68} height={12} rx={4} fill={C2.blue} /><rect x={-26} y={-4} width={18} height={20} rx={3} fill="#9ec3f0" /><path d="M-2 0 H24 M-2 10 H18" stroke={c} strokeWidth={4} /></>;
      case 'clock': return <><circle cx={0} cy={0} r={32} {...st} /><path d="M0 -18 V0 L13 9" {...st} /></>;
      case 'doc': return <><path d="M-22 -32 H12 L24 -20 V32 H-22 Z" fill="#fff" stroke={c} strokeWidth={4} /><path d="M-12 -10 H14 M-12 2 H14 M-12 14 H6" stroke={c} strokeWidth={4} /></>;
      case 'server': return <>{[-22, 0, 22].map((yy) => <g key={yy}><rect x={-30} y={yy - 9} width={60} height={18} rx={4} fill={c} /><circle cx={20} cy={yy} r={3} fill="#7cf2a0" /></g>)}</>;
      case 'switch': return <><rect x={-28} y={-10} width={56} height={44} rx={8} fill={c} /><path d="M0 -4 L-14 -34" stroke={c} strokeWidth={7} strokeLinecap="round" /><circle cx={-15} cy={-36} r={8} fill={C2.red} /></>;
      case 'shield': return <path d="M0 -34 L28 -22 V2 Q28 24 0 36 Q-28 24 -28 2 V-22 Z" fill={c} />;
      case 'planet': return <><circle cx={0} cy={0} r={22} fill={c} /><ellipse cx={0} cy={0} rx={38} ry={10} {...st} strokeWidth={4} transform="rotate(-18)" /></>;
      case 'scope': return <><rect x={-30} y={-10} width={50} height={20} rx={6} fill={c} transform="rotate(-25)" /><path d="M-4 6 L-18 34 M-4 6 L10 34" {...st} /></>;
      case 'plate': return <><rect x={-30} y={-30} width={60} height={60} rx={4} fill="#20262f" stroke={c} strokeWidth={3} />{[[-12, -8], [10, 12], [6, -18], [-18, 16]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={2.5} fill="#fff" />)}</>;
      case 'cursor': return <path d="M-14 -26 L18 6 L2 8 L10 26 L2 30 L-6 12 L-16 22 Z" fill={c} />;
      case 'eye': return <><path d="M-34 0 Q0 -30 34 0 Q0 30 -34 0 Z" {...st} /><circle cx={0} cy={0} r={10} fill={c} /></>;
      case 'brain': return <path d="M-6 -28 Q-30 -28 -28 -6 Q-36 10 -20 22 Q-10 34 -2 24 V-26 M6 -28 Q30 -28 28 -6 Q36 10 20 22 Q10 34 2 24 V-26" {...st} />;
      case 'check': return <><circle cx={0} cy={0} r={30} fill={C2.green} /><path d="M-13 0 L-3 11 L15 -10" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" /></>;
      case 'cross': return <><circle cx={0} cy={0} r={30} fill={C2.red} /><path d="M-11 -11 L11 11 M11 -11 L-11 11" stroke="#fff" strokeWidth={7} strokeLinecap="round" /></>;
    }
  })();
  const sc = (s / 80) * (0.6 + 0.4 * easeOut(on));
  return <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={cl(on * 1.5)}>{g}</g>;
};

// ---------- 棒の比べ（全画面でも、半分の面でも）----------
export type Bar = {label: string; value: number; show: string; color: string; k: number; icon?: IconKind};
export const BarRace: React.FC<{bars: Bar[]; max: number; x: number; y: number; w: number; rowH?: number; dark?: boolean; lw?: number; below?: boolean}> = ({bars, max, x, y, w, rowH = 150, dark, lw: LW = 300, below}) => (
  <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
    {bars.map((b, i) => {
      const yy = y + i * rowH, lw = LW, bw = (w - lw - (below ? 0 : 40)) * (b.value / max) * easeOut(b.k);
      return (
        <g key={i} opacity={cl(b.k * 4)}>
          {b.icon && <Icon kind={b.icon} x={x + 40} y={yy + 40} s={64} dark={dark} color={b.color} />}
          <text x={x + (b.icon ? 90 : 0)} y={yy + 54} fontFamily={ZSANS} fontSize={40} fontWeight={800} fill={dark ? '#fff' : C2.ink}>{b.label}</text>
          <rect x={x + lw} y={yy + 8} width={Math.max(6, bw)} height={72} rx={14} fill={b.color} />
          <text x={below ? x + lw : x + lw + Math.max(6, bw) + 20} y={below ? yy + 130 : yy + 60} fontFamily={ZSANS} fontSize={50} fontWeight={900} fill={b.color} opacity={cl(b.k * 2 - 0.4)}>{b.show}</text>
        </g>
      );
    })}
  </svg>
);

// ---------- 流れ図（青図の上でよく使う）----------
export type FNode = {id: string; x: number; y: number; label: string; sub?: string; icon?: IconKind; color?: string; on: number; hl?: number};
export type FEdge = {from: string; to: string; k: number; blocked?: number; color?: string; label?: string; bend?: number};
export const Flow: React.FC<{nodes: FNode[]; edges: FEdge[]; dark?: boolean}> = ({nodes, edges, dark}) => {
  const N = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const line = dark ? C2.bpLine : C2.ink;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <defs>
        <marker id="ah" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill={line} /></marker>
      </defs>
      {edges.map((e, i) => {
        const a = N[e.from], b = N[e.to];
        if (!a || !b || e.k <= 0) return null;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
        const x1 = a.x + ux * 95, y1 = a.y + uy * 95, x2 = b.x - ux * 95, y2 = b.y - uy * 95;
        const stopAt = e.blocked ? 0.55 : 1; // 止められた線は途中の壁で止まる
        const kk = easeOut(e.k) * stopAt;
        const ex = x1 + (x2 - x1) * kk, ey = y1 + (y2 - y1) * kk;
        const col = e.color ?? line;
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={col} strokeWidth={3} strokeDasharray="10 12" opacity={0.3} />
            <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={col} strokeWidth={9} strokeLinecap="round" markerEnd={e.blocked ? undefined : kk > 0.95 ? 'url(#ah)' : undefined} />
            {e.blocked ? (
              <g opacity={cl((e.k - 0.5) * 3)}>
                <rect x={ex - 8} y={ey - 60} width={16} height={120} rx={6} fill={C2.red} transform={`rotate(${(Math.atan2(uy, ux) * 180) / Math.PI} ${ex} ${ey})`} />
                <g transform={`translate(${ex + 44} ${ey - 64})`}><Icon kind="cross" s={64} on={cl((e.k - 0.6) * 3)} /></g>
              </g>
            ) : null}
            {e.label && <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 22} textAnchor="middle" fontFamily={ZSANS} fontSize={30} fontWeight={800} fill={col} opacity={cl(e.k * 2)}>{e.label}</text>}
          </g>
        );
      })}
      {nodes.map((n) => (
        <g key={n.id} opacity={cl(n.on * 2)} transform={`translate(${n.x} ${n.y}) scale(${0.85 + 0.15 * easeOut(n.on) + 0.08 * Math.sin(Math.PI * cl(n.hl ?? 0))})`}>
          <rect x={-120} y={-88} width={240} height={176} rx={26} fill={dark ? 'rgba(255,255,255,0.08)' : '#fff'} stroke={n.color ?? line} strokeWidth={n.hl ? 7 : 4} />
          {n.icon && <Icon kind={n.icon} y={-26} s={76} color={n.color} dark={dark} />}
          <text y={46} textAnchor="middle" fontFamily={ZSANS} fontSize={32} fontWeight={900} fill={dark ? '#fff' : C2.ink}>{n.label}</text>
          {n.sub && <text y={78} textAnchor="middle" fontFamily={ZSANS} fontSize={22} fontWeight={700} fill={dark ? 'rgba(255,255,255,0.7)' : C2.sub}>{n.sub}</text>}
        </g>
      ))}
    </svg>
  );
};

// ---------- 年表 ----------
export type Tick = {at: number; label: string; sub?: string; on: number; color?: string; up?: boolean};
export const Timeline: React.FC<{x: number; y: number; w: number; ticks: Tick[]; draw: number; dark?: boolean; span?: [number, number]}> = ({x, y, w, ticks, draw, dark, span}) => {
  const ln = dark ? '#fff' : C2.ink;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <line x1={x} y1={y} x2={x + w * easeOut(draw)} y2={y} stroke={ln} strokeWidth={8} strokeLinecap="round" />
      {span && <rect x={x + w * span[0]} y={y - 14} width={w * (span[1] - span[0]) * cl(draw * 3 - 2)} height={28} rx={14} fill={C2.orange} opacity={0.55} />}
      {ticks.map((tk, i) => {
        const xx = x + w * tk.at, up = tk.up ?? i % 2 === 0;
        return (
          <g key={i} opacity={cl(tk.on * 2)}>
            <circle cx={xx} cy={y} r={14 + 6 * Math.sin(Math.PI * cl(tk.on))} fill={tk.color ?? ln} />
            <line x1={xx} y1={y} x2={xx} y2={up ? y - 70 : y + 70} stroke={tk.color ?? ln} strokeWidth={4} />
            <text x={xx} y={up ? y - 128 : y + 132} textAnchor="middle" fontFamily={ZSANS} fontSize={54} fontWeight={900} fill={tk.color ?? ln}>{tk.label}</text>
            {tk.sub && <text x={xx} y={up ? y - 86 : y + 176} textAnchor="middle" fontFamily={ZSANS} fontSize={28} fontWeight={700} fill={dark ? 'rgba(255,255,255,0.8)' : C2.sub}>{tk.sub}</text>}
          </g>
        );
      })}
    </svg>
  );
};

// ---------- 左右に分けて比べる（中の線が滑って開く）----------
export const Split: React.FC<{k: number; left: React.ReactNode; right: React.ReactNode; lt?: string; rt?: string; lc?: string; rc?: string}> = ({k, left, right, lt, rt, lc = '#eef4fb', rc = '#fff3e6'}) => {
  const mid = 960, half = 960 * easeOut(k);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', left: mid - half, top: 0, width: half, height: 1080, background: lc, overflow: 'hidden'}}>
        <div style={{position: 'absolute', right: 0, top: 0, width: 960, height: 1080}}>{left}{lt && <div style={{position: 'absolute', top: 60, left: 0, right: 0, textAlign: 'center', fontFamily: ZSANS, fontSize: 48, fontWeight: 900, color: C2.ink}}>{lt}</div>}</div>
      </div>
      <div style={{position: 'absolute', left: mid, top: 0, width: half, height: 1080, background: rc, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 960, height: 1080}}>{right}{rt && <div style={{position: 'absolute', top: 60, left: 0, right: 0, textAlign: 'center', fontFamily: ZSANS, fontSize: 48, fontWeight: 900, color: C2.ink}}>{rt}</div>}</div>
      </div>
      <div style={{position: 'absolute', left: mid - 4, top: 0, width: 8, height: 1080 * easeOut(k), background: C2.ink}} />
    </div>
  );
};

// ---------- 1対多（人1人にAI8体 など）----------
export const IconRow: React.FC<{items: {kind: IconKind; on: number; color?: string}[]; x: number; y: number; gap?: number; s?: number; dark?: boolean}> = ({items, x, y, gap = 120, s = 96, dark}) => (
  <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
    {items.map((it, i) => <Icon key={i} kind={it.kind} x={x + i * gap} y={y} s={s} on={it.on} color={it.color} dark={dark} />)}
  </svg>
);
