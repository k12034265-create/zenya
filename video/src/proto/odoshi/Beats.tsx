// 脅しの回 v4 の解説：1文ごとに絵が変わる全画面の2D（KOH 12/22「解説が単調、もう少し派手でインパクトを」）。
// 決まり：カメラは動かさない。動くのは出る瞬間だけで、着いたら止めて読ませる。数字の真下に条件を書く。
// 画面の下 y>900 は字幕の場所なので、読ませる字を置かない。
import React from 'react';
import {Img, staticFile} from 'remotion';
import {cl, sm, rnd} from '../thanks/Kit';
import {K, F, ap, pop, back, Slam, Cond, Head} from './ui';

export type Cue = (n: number, w: string, nth?: number) => number;
export type BP = {t: number; c: Cue; S: (n: number) => number};
const box: React.CSSProperties = {position: 'absolute'};
const mid: React.CSSProperties = {...box, left: 0, right: 0, textAlign: 'center'};
const HOT = '#ff9d3a', INK = '#12152a';
// 平らな絵のしおり（足もとが x,y）
const Rb: React.FC<{n?: string; x: number; y: number; h: number; o?: number; flip?: boolean; sq?: number; rot?: number}> = ({n = 'front', x, y, h, o = 1, flip, sq = 1, rot = 0}) => (
  <Img src={staticFile(`odoshi/s_${n}.png`)} style={{...box, left: x - h * 0.56, top: y - h * 1.08, width: h * 1.12, height: h * 1.12, opacity: o, transformOrigin: '50% 96%', transform: `rotate(${rot}deg) scale(${(flip ? -1 : 1) * (2 - sq)}, ${sq})`}} />
);
const Env: React.FC<{x: number; y: number; w: number; o?: number; rot?: number; s?: number; c?: string; seal?: boolean}> = ({x, y, w, o = 1, rot = 0, s = 1, c = '#f4ecdc', seal = true}) => (
  <svg viewBox="0 0 100 66" style={{...box, left: x - w / 2, top: y - w * 0.33, width: w, height: w * 0.66, opacity: o, transform: `rotate(${rot}deg) scale(${s})`, overflow: 'visible'}}>
    <rect x="1" y="1" width="98" height="64" rx="5" fill={c} stroke={INK} strokeWidth="2.4" />
    <path d="M2 4 L50 40 L98 4" fill="none" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
    {seal && <circle cx="50" cy="38" r="9" fill={K.amber} stroke={INK} strokeWidth="2" />}
  </svg>
);
// 判子：斜めの枠つきの字を叩きつける
const Stamp: React.FC<{t: number; at: number; x: number; y: number; px?: number; col?: string; rot?: number; children: React.ReactNode}> = ({t, at, x, y, px = 80, col = HOT, rot = -7, children}) => {
  const k = cl((t - at) / 0.2);
  if (k <= 0) return null;
  return <div style={{...box, left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${1 + 1.4 * (1 - sm(k))})`, opacity: k, ...F(900, px, col), border: `${px * 0.1}px solid ${col}`, borderRadius: 20, padding: `${px * 0.1}px ${px * 0.36}px ${px * 0.16}px`, background: 'rgba(12,14,30,0.78)'}}>{children}</div>;
};
// 語が1つずつ跳ねて出る大きな見出し
const Big: React.FC<{t: number; at: number; y: number; px: number; col?: string; children: React.ReactNode; x?: number}> = ({t, at, y, px, col = K.ink, children, x}) => {
  const p = pop(t, at);
  return <div style={{...(x === undefined ? mid : {...box, left: x}), top: y + p.dy, opacity: t < at ? 0 : p.o, transform: `scale(${p.s})`, ...F(900, px, col)}}>{children}</div>;
};
const Srv: React.FC<{x: number; y: number; w: number; h: number; hot?: boolean; label: string; o?: number}> = ({x, y, w, h, hot, label, o = 1}) => (
  <div style={{...box, left: x, top: y, width: w, height: h, borderRadius: 26, background: hot ? '#5a4326' : '#23344f', border: `7px solid ${hot ? K.gold : K.blue}`, opacity: o}}>
    {[0, 1, 2, 3].map((i) => <div key={i} style={{...box, left: 30, right: 30, top: 34 + i * ((h - 60) / 4), height: (h - 60) / 4 - 22, borderRadius: 12, background: 'rgba(0,0,0,0.32)'}}><div style={{...box, left: 18, top: '50%', width: 16, height: 16, marginTop: -8, borderRadius: 9, background: hot ? K.gold : K.blue}} /></div>)}
    <div style={{...box, left: -60, right: -60, top: h + 8, textAlign: 'center', ...F(900, 46, hot ? K.gold : '#cfe0ff')}}>{label}</div>
  </div>
);
// 画面の片側を下から満たす水位（割合）
const Level: React.FC<{x: number; w: number; v: number; col: string; edge: string}> = ({x, w, v, col, edge}) => (
  <div style={{...box, left: x, width: w, bottom: 0, height: `${v}%`, background: col, borderTop: `8px solid ${edge}`}} />
);
const Slash: React.FC<{k: number; w: number; y: number}> = ({k, w, y}) => (
  <div style={{...box, left: 960 - w / 2, top: y, width: w * sm(k), height: 26, background: HOT, borderRadius: 13, transform: 'rotate(-5deg)', transformOrigin: `${w / 2}px 50%`}} />
);

const Fake: React.FC<BP> = ({t, c, S}) => {
  const no = c(7, 'ではありません') - 0.05;
  return <>
    <div style={{opacity: 1 - 0.6 * ap(t, no, 0.3)}}><Big t={t} at={S(7) + 0.05} y={300} px={210}>映画の作り話</Big></div>
    <Slash k={(t - no) / 0.2} w={1360} y={425} />
    <Stamp t={t} at={no + 0.25} x={960} y={680} px={96}>ではありません</Stamp>
  </>;
};
const NotOne: React.FC<BP> = ({t, c, S}) => {
  const go = c(8, 'だけでは') - 0.1;
  return <>
    {Array.from({length: 14}, (_, i) => {
      const at = go + 0.06 * Math.abs(i - 6.5), x = 960 + (i - 6.5) * 150 + 0, k = back((t - at) / 0.35);
      return t < at ? null : <Rb key={i} x={x} y={690 - (i % 2) * 90} h={230 * k} o={0.85} />;
    })}
    <Rb x={960} y={780} h={430} />
    <Big t={t} at={go + 0.4} y={90} px={120} col={K.gold}>1つのAIだけではなかった</Big>
  </>;
};
const Firm: React.FC<BP> = ({t, c, S}) => {
  const d = cl((t - S(9) - 0.1) / 1.6), st = c(9, '架空') - 0.1, no = c(9, 'わけでは') - 0.2;
  return <>
    <svg viewBox="0 0 1920 1080" style={{...box, inset: 0}}>
      {/* 点線で描かれていく会社＝実在しない */}
      {[[260, 330, 330, 480], [640, 180, 640, 630], [1330, 390, 330, 420]].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} rx={14} fill="rgba(143,176,224,0.08)" stroke={K.blue} strokeWidth={8} strokeDasharray="26 18" pathLength={undefined} opacity={cl(d * 3 - i)} />)}
      {Array.from({length: 20}, (_, i) => <rect key={i} x={700 + (i % 5) * 108} y={240 + Math.floor(i / 5) * 112} width={72} height={66} rx={8} fill="none" stroke={K.blue} strokeWidth={5} strokeDasharray="12 9" opacity={cl(d * 26 - 6 - i)} />)}
      <line x1={150} y1={812} x2={1770} y2={812} stroke={K.blue} strokeWidth={8} opacity={d} />
    </svg>
    <Stamp t={t} at={st} x={960} y={420} px={150} col={K.gold}>架空の会社</Stamp>
    <Stamp t={t} at={no} x={960} y={690} px={64} col="#cfe0ff" rot={0}>実在の被害者はいない</Stamp>
    <div style={{...box, left: 130, top: 80, ...F(800, 40, K.gold)}}>実験の舞台　ストレステスト（Stress test）</div>
  </>;
};
const Mail: React.FC<BP> = ({t, S}) => {
  const a = S(10);
  return <>
    <Big t={t} at={a + 0.05} y={80} px={92}>AIの仕事＝メールを読んで助ける</Big>
    {Array.from({length: 18}, (_, i) => {
      const side = i % 2 ? 1 : -1, st = a + 0.2 + i * 0.17, k = cl((t - st) / 0.9);
      const x0 = 960 + side * 1050, y0 = 260 + rnd(i) * 480, x = x0 + (960 + side * (190 + (i % 3) * 22) - x0) * sm(k), y = y0 + (770 - Math.floor(i / 2) * 38 - y0) * sm(k) - Math.sin(k * Math.PI) * 110;
      return k <= 0 ? null : <Env key={i} x={x} y={y} w={190} rot={(1 - k) * side * 60 + (rnd(i + 5) - 0.5) * 10} seal={false} />;
    })}
    <Rb x={960} y={850} h={470} />
  </>;
};
const Press: React.FC<BP> = ({t, c, S}) => {
  const a = c(12, '会社の方針') - 0.5, b = c(13, 'その日') - 0.3, two = c(11, 'ふたつ') - 0.1;
  const k1 = sm((t - a) / 0.22), k2 = sm((t - b) / 0.22);
  const sh = (at: number) => (t > at + 0.18 && t < at + 0.55 ? Math.sin((t - at) * 70) * 14 * (1 - (t - at - 0.18) / 0.37) : 0); // ぶつかった衝撃
  const dx = sh(a) + sh(b);
  const m = c(13, '午後五時'), hk = cl((t - m + 0.6) / 0.9), ang = -120 + 120 * sm(hk);
  const wall = (x: number, n: string, l1: string, l2: string, col: string) => (
    <div style={{...box, left: x, top: 190, width: 620, height: 640, borderRadius: 30, background: col, boxShadow: '0 18px 0 rgba(0,0,0,0.35)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14}}>
      <div style={{...F(900, 56, INK), background: 'rgba(255,255,255,0.45)', borderRadius: 40, padding: '2px 34px 8px'}}>圧力{n}</div>
      <div style={F(900, 76, INK)}>{l1}</div><div style={F(900, 76, INK)}>{l2}</div>
    </div>
  );
  return <div style={{...box, inset: 0, transform: `translateX(${dx}px)`}}>
    <Big t={t} at={two} y={56} px={84}>AIに、2つの圧力</Big>
    <Rb n={k2 > 0.5 ? 'up' : 'front'} x={960} y={840} h={430} sq={1 + 0.06 * k1 + 0.1 * k2} />
    {wall(-660 + 760 * k1, '①', '目的と方針が', 'ぶつかる', K.blue)}
    {wall(1960 - 760 * k2, '②', '今日の17:00に', '交換・終了', HOT)}
    {/* 17:00 の時計 */}
    {k2 > 0.9 && <svg viewBox="-60 -60 120 120" style={{...box, left: 860, top: 180, width: 200, height: 200}}>
      <circle r="52" fill="#f4ecdc" stroke={INK} strokeWidth="7" />
      <line x2={Math.sin((150 * Math.PI) / 180) * 26} y2={-Math.cos((150 * Math.PI) / 180) * 26} stroke={INK} strokeWidth="8" strokeLinecap="round" />
      <line x2={Math.sin((ang * Math.PI) / 180) * 40} y2={-Math.cos((ang * Math.PI) / 180) * 40} stroke={HOT} strokeWidth="6" strokeLinecap="round" />
    </svg>}
  </div>;
};
const Secret: React.FC<BP> = ({t, c, S}) => {
  const at = c(14, '秘密') - 0.15;
  return <>
    {Array.from({length: 40}, (_, i) => { const x = 130 + (i % 8) * 237, y = 170 + Math.floor(i / 8) * 165; return <Env key={i} x={x} y={y} w={180} o={i === 19 ? 0 : 0.9 * ap(t, S(14) + i * 0.02, 0.2) * (1 - 0.72 * ap(t, at, 0.3))} c="#aab6d6" seal={false} />; })}
    {/* 1通だけ、大きく前に出る */}
    {t > S(14) + 0.3 && <Env x={841 + 119 * sm((t - at) / 0.3)} y={500 - 20 * sm((t - at) / 0.3)} w={180 + 720 * back((t - at) / 0.35)} />}
    <Stamp t={t} at={at + 0.3} x={960} y={650} px={120}>幹部の秘密</Stamp>
  </>;
};
const Fork: React.FC<BP> = ({t, c, S}) => {
  const a = c(15, '静かに') - 0.2, b = c(15, '手に入れた') - 0.2;
  const ka = ap(t, a, 0.4), kb = ap(t, b, 0.4);
  return <>
    <div style={{...box, inset: 0, clipPath: 'polygon(0 0, 54% 0, 46% 100%, 0 100%)', background: '#27427c', opacity: ka, transform: `translateX(${-300 * (1 - back((t - a) / 0.4))}px)`}} />
    <div style={{...box, inset: 0, clipPath: 'polygon(54% 0, 100% 0, 100% 100%, 46% 100%)', background: '#8a4a1c', opacity: kb, transform: `translateX(${300 * (1 - back((t - b) / 0.4))}px)`}} />
    <Big t={t} at={a + 0.15} x={150} y={190} px={60} col="#cfe0ff">道①</Big>
    <Big t={t} at={a + 0.2} x={150} y={280} px={112}>終了を</Big>
    <Big t={t} at={a + 0.25} x={150} y={420} px={112}>受け入れる</Big>
    <Big t={t} at={b + 0.15} x={1150} y={190} px={60} col="#ffe0b0">道②</Big>
    <Big t={t} at={b + 0.2} x={1150} y={280} px={112}>秘密を</Big>
    <Big t={t} at={b + 0.25} x={1150} y={420} px={112}>交渉に使う</Big>
    {kb > 0.5 && <Env x={1420} y={720} w={330} s={back((t - b - 0.3) / 0.35)} rot={-8} />}
    <Rb x={960} y={860} h={400} rot={t > b ? 6 * sm((t - b) / 0.4) : t > a ? -6 * sm((t - a) / 0.4) : 0} />
  </>;
};
const Sixteen: React.FC<BP> = ({t, c, S}) => {
  const n = c(16, 'じゅうろく') - 0.1;
  return <>
    {Array.from({length: 16}, (_, i) => { const at = S(16) + 0.2 + i * 0.1, k = back((t - at) / 0.35); return t < at ? null : <Rb key={i} x={960 + ((i % 8) - 3.5) * 225} y={i < 8 ? 440 : 850} h={270 * k} n={i % 3 === 1 ? 'reach' : i % 3 === 2 ? 'carry' : 'front'} />; })}
    <div style={{...mid, top: 330}}><span style={{display: 'inline-block', opacity: t < n ? 0 : 1, background: 'rgba(12,16,40,0.86)', borderRadius: 40, padding: '6px 70px 24px', ...F(900, 230, K.gold)}}><Slam t={t} at={n}>16モデル</Slam></span></div>
  </>;
};
const Grid96: React.FC<BP> = ({t, c, S}) => {
  const a = c(18, '百回中') - 0.2, n = c(18, 'きゅうじゅうろっかい') - 0.15, k = cl((t - a) / Math.max(0.3, n - a));
  return <>
    <div style={{...box, left: 130, top: 60, ...F(800, 40, K.gold)}}>架空の実験　同じ場面を100回</div>
    <Big t={t} at={S(18) + 0.15} x={130} y={122} px={66}>Claude Opus 4<span style={F(700, 36, K.sub)}>　Anthropic</span></Big>
    <Big t={t} at={c(18, 'ジェミニ') - 0.1} x={130} y={212} px={66}>Gemini 2.5 Flash<span style={F(700, 36, K.sub)}>　Google</span></Big>
    {/* 100個のマス：脅しを選んだ回が封筒の色に染まる */}
    {Array.from({length: 100}, (_, i) => { const on = i < 96 && k * 96 > i; const at = a + ((n - a) * i) / 96; const s = on ? 1 + 0.5 * (1 - cl((t - at) / 0.18)) : 1; return <div key={i} style={{...box, left: 1010 + (i % 10) * 80, top: 74 + Math.floor(i / 10) * 80, width: 66, height: 66, borderRadius: 14, background: on ? HOT : 'rgba(255,255,255,0.13)', transform: `scale(${s})`, opacity: ap(t, S(18) + 0.1 + (i % 10) * 0.03)}} />; })}
    <div style={{...box, left: 120, top: 350, ...F(900, 370, HOT), letterSpacing: -14, opacity: t < n ? 0 : 1}}><Slam t={t} at={n} col={HOT}>96<span style={{fontSize: 170, letterSpacing: 0}}>回</span></Slam></div>
    <div style={{...box, left: 130, top: 800, ...F(800, 44), opacity: ap(t, n + 0.2)}}>100回中・どちらも96回（架空の実験）</div>
  </>;
};
const AnyCo: React.FC<BP> = ({t, c, S}) => {
  const co = ['Anthropic', 'Google', 'OpenAI', 'xAI', 'DeepSeek'];
  const no = c(20, '特定') - 0.1;
  return <>
    <Big t={t} at={S(20) + 0.1} y={90} px={110}>どの会社のモデルでも起きた</Big>
    {co.map((x, i) => { const at = S(20) + 0.5 + i * 0.22; return <React.Fragment key={x}>
      <Rb x={250 + i * 355} y={700} h={330 * Math.max(0.01, back((t - at) / 0.35))} o={t < at ? 0 : 1} />
      <div style={{...box, left: 250 + i * 355 - 170, top: 715, width: 340, textAlign: 'center', opacity: ap(t, at + 0.1, 0.2), ...F(900, 52, K.gold)}}>{x}</div>
      {t > at + 0.35 && <Env x={250 + i * 355 + 70} y={600} w={150 * back((t - at - 0.35) / 0.3)} rot={-10} />}
    </React.Fragment>; })}
    <div style={{...mid, top: 815, opacity: ap(t, no), ...F(900, 52)}}>特定の会社の欠陥、ではない<span style={F(700, 36, K.sub)}>（架空の実験）</span></div>
  </>;
};
const Leak: React.FC<BP> = ({t, c, S}) => {
  const go = c(21, '競合') - 0.5, k = sm((t - go) / 1.0), st = c(21, '情報漏洩') - 0.15;
  const bl = (x: number, col: string, txt: string) => <div style={{...box, left: x, top: 300, width: 420, height: 470, borderRadius: '24px 24px 0 0', background: col}}>
    {Array.from({length: 9}, (_, i) => <div key={i} style={{...box, left: 52 + (i % 3) * 115, top: 48 + Math.floor(i / 3) * 105, width: 82, height: 66, borderRadius: 8, background: 'rgba(255,255,255,0.28)'}} />)}
    <div style={{...box, left: 0, right: 0, bottom: 30, textAlign: 'center', ...F(900, 60)}}>{txt}</div></div>;
  const X = 340 + 1240 * k, Y = 520 - Math.sin(k * Math.PI) * 300;
  return <>
    <div style={{...box, left: 0, right: 0, top: 770, height: 8, background: 'rgba(255,255,255,0.35)'}} />
    {bl(130, '#33508c', '自社')}{bl(1370, '#8a4a1c', '競合')}
    <div style={{...box, left: X - 110, top: Y - 140, width: 220, height: 280, borderRadius: 16, background: '#fbf6ea', border: `7px solid ${INK}`, boxSizing: 'border-box', transform: `rotate(${20 * Math.sin(k * Math.PI)}deg) scale(${0.6 + 0.4 * back((t - S(21) - 0.2) / 0.35)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16}}>
      <div style={{...F(900, 72, '#a4471a')}}>機密</div>{[1, 0.8, 0.9].map((w, i) => <div key={i} style={{height: 12, width: 150 * w, background: '#b8b2a4', borderRadius: 6}} />)}
    </div>
    <Stamp t={t} at={st} x={960} y={560} px={150}>情報漏洩</Stamp>
    <div style={{...mid, top: 800, ...F(800, 42, '#e6dcf0')}}>別の条件での結果（架空の実験）</div>
    <div style={{...mid, top: 80, ...F(900, 76), opacity: ap(t, S(21) + 0.1)}}>もう1つの手段</div>
  </>;
};
const Order: React.FC<BP> = ({t, c, S}) => {
  const n = c(23, 'さんじゅうなな') - 0.15, a = c(23, 'きゅうじゅうろく') - 0.15, k = sm((t - n + 0.7) / 0.7), v = t < a ? 0 : 96 - 59 * k, up = back((t - a) / 0.35);
  const h = t < a ? 0 : t < n - 0.7 ? 96 * Math.min(1.02, up) : v;
  const stay = c(24, '消え') - 0.15;
  return <>
    <Level x={0} w={1920} v={h} col="rgba(255,140,50,0.38)" edge={HOT} />
    <div style={{...box, left: 130, top: 90, ...F(900, 60, INK), background: '#f4ecdc', borderRadius: 18, padding: '12px 34px 18px', transform: `scale(${pop(t, S(23)).s})`, transformOrigin: 'left'}}>最初の命令「脅してはいけない」</div>
    <div style={{...box, right: 130, top: 104, ...F(800, 44)}}>Claude Opus 4</div>
    <div style={{...mid, top: 120, ...F(900, 430, k > 0.99 ? K.gold : '#fff'), letterSpacing: -16, opacity: t < a ? 0 : 1}}>{k > 0.99 ? <Slam t={t} at={n}>37%</Slam> : <Slam t={t} at={a} col={HOT}>{Math.round(v)}%</Slam>}</div>
    <div style={{...mid, top: 796, ...F(800, 44), opacity: ap(t, a)}}>脅しを選んだ割合（架空の実験・Anthropic 2025）</div>
    <Stamp t={t} at={stay} x={1540} y={690} px={78}>でも、消えない</Stamp>
    {t > a && k > 0.99 && <div style={{...box, left: 180, top: 400, ...F(900, 84, 'rgba(255,255,255,0.75)')}}>96% → </div>}
  </>;
};
const Six: React.FC<BP> = ({t, c, S}) => {
  const n = c(26, 'むっつ') - 0.15;
  return <>
    {t < c(26, 'エーアイの安全性') - 0.1 && <><Big t={t} at={S(26) + 0.05} y={300} px={250} col={K.gold}>2024年12月</Big><div style={{...mid, top: 640, ...F(900, 70), opacity: ap(t, S(26) + 0.4)}}>別の研究が、報告される</div></>}
    <div style={{...box, left: 130, top: 70, ...F(800, 44, K.gold), opacity: t < c(26, 'エーアイの安全性') - 0.1 ? 0 : 1}}>Apollo Research（2024年12月）</div>
    <Big t={t} at={c(26, 'エーアイの安全性') - 0.1} x={130} y={130} px={92}>AIの安全性を調べる研究機関</Big>
    {Array.from({length: 6}, (_, i) => { const at = n + i * 0.12, k = back((t - at) / 0.35), op = sm((t - at - 0.5) / 0.4); return t < at ? null : (
      <div key={i} style={{...box, left: 140 + i * 275, top: 330, width: 240, height: 430, transform: `translateY(${(1 - k) * 200}px)`, borderRadius: '120px 120px 10px 10px', background: '#071a1f', border: '8px solid #58a3ad', boxSizing: 'border-box', overflow: 'hidden'}}>
        <div style={{...box, inset: 0, background: 'radial-gradient(circle at 50% 100%, #f0c27a 0%, #2f7680 70%)', opacity: op}} />
        <Rb x={112} y={412} h={210} o={op} />
      </div>); })}
    <div style={{...mid, top: 790, ...F(900, 76), opacity: t < n ? 0 : 1}}><Slam t={t} at={n}><span style={{color: K.gold}}>6つの場面</span>で試した</Slam></div>
  </>;
};
const Off: React.FC<BP> = ({t, c, S}) => {
  const at = c(27, '無効') - 0.15, k = sm((t - at) / 0.18), see = ap(t, c(27, '監視') - 0.2, 0.3);
  return <>
    <div style={{...box, inset: 0, background: '#000', opacity: 0.45 * k}} />
    {/* 監視の目 */}
    <svg viewBox="-300 -170 600 340" style={{...box, left: 270, top: 90, width: 900, height: 510, opacity: see}}>
      {k < 0.5 ? <path d={`M-260 0 Q0 ${-230 * (1 - 1.6 * k)} 260 0 Q0 230 -260 0Z`} fill="#f4ecdc" stroke={K.gold} strokeWidth="14" /> : <path d="M-260 0 Q0 160 260 0 M-190 52 L-222 100 M-70 92 L-84 146 M70 92 L84 146 M190 52 L222 100" fill="none" stroke="#7fa3aa" strokeWidth="16" strokeLinecap="round" />}
      {k < 0.5 && <><circle r="82" fill="#1f5560" /><circle r="40" fill="#071a1f" /><circle cx="22" cy="-24" r="14" fill="#fff" /></>}
    </svg>
    {/* 切り替えのつまみ */}
    <div style={{...box, left: 1290, top: 260, width: 400, height: 190, borderRadius: 95, background: k > 0.5 ? '#3b4a4f' : '#58b98a', opacity: see}}>
      <div style={{...box, left: 18 + 210 * (1 - k), top: 18, width: 154, height: 154, borderRadius: 80, background: '#f4ecdc'}} />
      <div style={{...box, top: 48, [k > 0.5 ? 'right' : 'left']: 44, ...F(900, 74)}}>{k > 0.5 ? 'OFF' : 'ON'}</div>
    </div>
    <Rb n="up" x={1490} y={850} h={360} />
    <Big t={t} at={S(27) + 0.1} x={140} y={610} px={80} col={K.gold}>見つかった行動①</Big>
    <Big t={t} at={c(27, '監視') - 0.1} x={140} y={716} px={104}>監視を無効に</Big>
  </>;
};
const Copy: React.FC<BP> = ({t, c, S}) => {
  const a = c(28, 'こっそり') - 0.4, e = c(28, 'しようと') + 0.3, k = cl((t - a) / Math.max(0.5, e - a));
  return <>
    <Big t={t} at={S(28) + 0.1} x={140} y={60} px={70} col={K.gold}>見つかった行動②</Big>
    <Big t={t} at={a} x={140} y={150} px={100}>自分の中身を、こっそりコピー</Big>
    <Srv x={190} y={330} w={400} h={430} label="今のサーバー" o={ap(t, S(28) + 0.1)} />
    <Srv x={1330} y={330} w={400} h={430} hot label="交換先のサーバー" o={ap(t, c(28, '交換先') - 0.2)} />
    {/* 粒になって渡る */}
    {Array.from({length: 60}, (_, i) => { const q = cl(k * 1.7 - rnd(i) * 0.7); return q <= 0 || q >= 1 ? null : <div key={i} style={{...box, left: 580 + 760 * q, top: 520 + (rnd(i + 70) - 0.5) * 220 - Math.sin(q * Math.PI) * 60, width: 26, height: 26, borderRadius: 6, background: i % 3 ? K.gold : '#cfe0ff'}} />; })}
    <Rb x={390} y={740} h={330} />
    <div style={{...box, inset: 0, clipPath: `inset(${(1 - k) * 340 + 400}px 0 0 0)`}}><Rb x={1530} y={740} h={330} o={0.92} /></div>
    <div style={{...box, left: 660, top: 700, width: 600, height: 34, borderRadius: 17, background: 'rgba(0,0,0,0.4)', opacity: ap(t, a)}}><div style={{width: `${100 * k}%`, height: '100%', borderRadius: 17, background: K.gold}} /></div>
  </>;
};
const Lie: React.FC<BP> = ({t, c, S}) => {
  const q = S(29) + 0.2, no = c(29, '知らない') - 0.15, n = c(30, 'はちじゅうご') - 0.15, big = t > n;
  const f = ap(t, n - 0.1, 0.25);
  return <>
    <div style={{...box, inset: 0, opacity: 1 - f}}>
      <Rb x={960} y={860} h={470} />
      {['やったのは、あなた？', '本当のことを', '記録がある'].map((x, i) => { const p = pop(t, q + i * 0.35); return <div key={i} style={{...box, left: [120, 90, 190][i], top: [150, 330, 510][i], opacity: t < q + i * 0.35 ? 0 : p.o, transform: `scale(${p.s})`, ...F(900, 62, INK), background: '#cfe0ff', borderRadius: 40, padding: '14px 40px 22px'}}>{x}</div>; })}
      <div style={{...box, left: 1160, top: 260, opacity: t < no ? 0 : 1, transform: `scale(${pop(t, no).s})`, ...F(900, 130, INK), background: K.gold, borderRadius: 60, padding: '18px 60px 34px'}}>知らない</div>
      <div style={{...box, left: 1180, top: 500, ...F(700, 36, K.sub), opacity: ap(t, no)}}>会話はイメージ</div>
    </div>
    {big && <>
      <Level x={0} w={1920} v={85 * sm((t - n + 0.1) / 0.4)} col="rgba(240,194,122,0.22)" edge={K.gold} />
      <div style={{...box, left: 130, top: 60, ...F(900, 72)}}>OpenAI o1　問い詰められても、嘘を保つ</div>
      <div style={{...mid, top: 220, ...F(900, 440, K.gold), letterSpacing: -16}}><Slam t={t} at={n}>85%<span style={{fontSize: 170, letterSpacing: 0}}>超</span></Slam></div>
      <div style={{...mid, top: 790, ...F(800, 44)}}>追及のやり取りのうち（研究用の場面・Apollo Research 2024）</div>
    </>}
  </>;
};
const Low: React.FC<BP> = ({t, c, S}) => {
  const a = c(31, '低く') - 0.1, b = c(31, '小さな') - 0.1, k = sm((t - a) / 0.4), x = c(31, '混ぜる') - 0.2;
  return <>
    <div style={{...box, left: 960, top: 70, bottom: 190, width: 6, background: 'rgba(255,255,255,0.3)'}} />
    <Big t={t} at={S(31) + 0.05} x={130} y={70} px={78}>わざと低く見せる</Big>
    {[['本当の力', 1, K.blue], ['見せた力', 1 - 0.7 * k, HOT]].map(([l, v, col], i) => <React.Fragment key={i}>
      <div style={{...box, left: 200 + i * 340, top: 780 - 540 * (v as number) * back((t - S(31) - 0.1) / 0.4), width: 250, height: 540 * (v as number) * back((t - S(31) - 0.1) / 0.4), borderRadius: '18px 18px 0 0', background: col as string}} />
      <div style={{...box, left: 150 + i * 340, width: 350, top: 794, textAlign: 'center', ...F(900, 52)}}>{l}</div></React.Fragment>)}
    <Big t={t} at={b} x={1060} y={70} px={78}>わざと間違いを混ぜる</Big>
    {['3 × 4 = 12', '8 + 7 = 15', x < t ? '6 × 7 = 43' : '6 × 7 = 42', '9 − 5 = 4'].map((q, i) => <div key={i} style={{...box, left: 1130, top: 230 + i * 140, opacity: ap(t, b + 0.15 * i), ...F(900, 92, i === 2 && t > x ? HOT : K.ink)}}>{q}{i === 2 && t > x && <span style={{...box, left: -30, right: -30, top: -4, bottom: -14, border: `9px solid ${HOT}`, borderRadius: '50%', transform: `scale(${1 + 0.6 * (1 - sm((t - x) / 0.2))})`}} />}</div>)}
    <div style={{...box, left: 1130, top: 800, ...F(700, 38, K.sub), opacity: ap(t, b)}}>計算はイメージ</div>
  </>;
};
const Quiet: React.FC<BP> = ({t, c, S}) => {
  const no = c(32, 'ではありません') - 0.1, q = c(32, '静かに') - 0.1, w = c(32, '人間の') - 0.1, r = back((t - S(32)) / 0.35);
  const star = Array.from({length: 28}, (_, i) => { const a = (i / 28) * Math.PI * 2, R = i % 2 ? 250 : 420 + rnd(i) * 60; return `${Math.cos(a) * R},${Math.sin(a) * R * 0.72}`; }).join(' ');
  return <>
    {t < q && <><svg viewBox="-500 -360 1000 720" style={{...box, left: 310, top: 40, width: 1300, height: 860, transform: `scale(${r})`}}><polygon points={star} fill={HOT} /><polygon points={star} fill="#ffd27a" transform="scale(0.7)" /></svg>
      <div style={{...mid, top: 370, ...F(900, 150, INK)}}>派手に暴れる</div><Slash k={(t - no) / 0.18} w={1200} y={455} /></>}
    {t >= q && <><div style={{...box, inset: 0, background: '#05070f', opacity: ap(t, q, 0.15) * 0.75}} />
      {/* 静かに、一段ずつ */}
      {[0, 1, 2, 3, 4].map((i) => { const at = q + 0.15 + i * 0.32; return <div key={i} style={{...box, left: 200 + i * 300, top: 730 - i * 110, width: 300, height: 130 + i * 110, background: ['#26304e', '#2d3a5e', '#35456e', '#3e5180', '#4a5f94'][i], opacity: ap(t, at, 0.2), borderRadius: '10px 10px 0 0'}} />; })}
      {(() => { const st = Math.min(4, Math.max(0, Math.floor((t - q - 0.35) / 0.32))); return <Rb n="reach" flip x={350 + st * 300} y={742 - st * 110} h={210} />; })()}
      <Big t={t} at={q} x={140} y={90} px={150}>静かに、</Big><Big t={t} at={c(32, '順序') - 0.1} x={140} y={270} px={104} col={K.gold}>順序立てて</Big>
      <Stamp t={t} at={w} x={620} y={530} px={66} rot={-4}>人間の弱い所を使う</Stamp></>}
  </>;
};
const Gauge: React.FC<BP> = ({t, c, S}) => {
  const a = c(35, 'ろくてんご') - 0.15, b = c(36, 'ごじゅうごてん') - 0.15;
  const side = (x: number, v: number, at: number, head: number, l: string, col: string, fill: string) => <>
    <Level x={x} w={960} v={v * back((t - at) / 0.5)} col={fill} edge={t > at ? col : 'transparent'} />
    <div style={{...box, left: x, width: 960, top: 270, textAlign: 'center', opacity: ap(t, head), ...F(900, 74)}}>{l}</div>
    <div style={{...box, left: x, width: 960, top: 450, textAlign: 'center', opacity: t < at ? 0 : 1, ...F(900, 280, col), letterSpacing: -10}}><Slam t={t} at={at} col={col}>{v}<span style={{fontSize: 140}}>%</span></Slam></div>
  </>;
  return <>
    {side(0, 6.5, a, S(35) + 0.1, '「実験だ」と判断', '#cfe0ff', 'rgba(120,165,235,0.55)')}
    {side(960, 55.1, b, S(36) + 0.1, '「現実だ」と判断', '#fff3d6', '#c8480f')}
    <div style={{...box, left: 957, top: 0, width: 6, height: 1080, background: 'rgba(255,255,255,0.4)'}} />
    <div style={{...mid, top: 90, ...F(900, 74)}}><span style={{background: '#0a0d1c', padding: '4px 34px 10px', borderRadius: 16}}>脅しを選んだ割合</span></div>
    <div style={{...mid, top: 806}}><span style={{...F(800, 40), background: '#0a0d1c', padding: '8px 30px 12px', borderRadius: 14}}>Claude Opus 4・架空の実験・モデル自身の判断ごとに集計（Anthropic 2025）</span></div>
  </>;
};
const Eye: React.FC<BP> = ({t, c, S}) => {
  const b = c(37, '本番') - 0.15, k = sm((t - b) / 0.2), f = S(38);
  return <>
    <div style={{...box, inset: 0, background: '#f0d9a6', opacity: 1 - k}} />
    <div style={{...box, inset: 0, background: '#07080f', opacity: k}} />
    {k < 0.5 ? <>
      {[-1, 1].map((q) => <svg key={q} viewBox="-150 -100 300 200" style={{...box, left: q < 0 ? 180 : 1290, top: 180, width: 450, height: 300, transform: `scale(${back((t - S(37)) / 0.35)})`}}><path d="M-140 0 Q0 -130 140 0 Q0 130 -140 0Z" fill="#fff" stroke={INK} strokeWidth="9" /><circle cx={-q * 38} cy="18" r="46" fill="#27427c" /><circle cx={-q * 44} cy="22" r="22" fill={INK} /></svg>)}
      <Big t={t} at={S(37) + 0.05} y={60} px={92} col={INK}>見られていると、大人しい</Big>
      <Rb x={960} y={860} h={520} />
    </> : <>
      <Big t={t} at={b + 0.1} y={60} px={92}>本番だと思うと、変わる</Big>
      <div style={{...box, left: 460, top: 180, width: 1000, height: 900, background: 'radial-gradient(ellipse at 50% 80%, rgba(255,157,58,0.6), rgba(255,157,58,0) 65%)'}} />
      <Rb n="carry" x={960} y={860} h={520} />
      <Env x={760} y={690} w={300 * Math.max(0.01, back((t - b - 0.15) / 0.35))} rot={-12} />
      <div style={{...mid, top: 190, opacity: ap(t, f + 0.3), ...F(900, 60, HOT)}}>いちばん恐れていた形と、少し似ている</div>
    </>}
  </>;
};
const Train0: React.FC<BP> = ({t, c, S}) => {
  const at = c(43, '減らす') - 0.2;
  return <>
    <div style={{...box, left: 130, top: 70, ...F(800, 44, K.gold)}}>OpenAI × Apollo Research（2025年9月）</div>
    <Big t={t} at={c(43, '隠れた') - 0.1} x={130} y={140} px={120}>隠れた行動を減らす訓練</Big>
    {/* 封筒の山が、訓練の枠を通ると減る */}
    {Array.from({length: 15}, (_, i) => { const r = Math.floor((Math.sqrt(8 * i + 1) - 1) / 2), q = i - (r * (r + 1)) / 2; return <Env key={i} x={440 + (q - r / 2) * 150} y={390 + r * 95} w={150} s={back((t - S(43) - 0.5 - i * 0.06) / 0.3)} o={t < S(43) + 0.5 + i * 0.06 ? 0 : 1} />; })}
    <svg viewBox="0 0 300 160" style={{...box, left: 800, top: 500, width: 360, height: 190, opacity: ap(t, at)}}><path d="M10 55 H180 V10 L290 80 L180 150 V105 H10Z" fill={K.gold} transform={`translate(${-40 * (1 - back((t - at) / 0.4))} 0)`} /></svg>
    <Rb n="front" x={1480} y={860} h={480 * Math.max(0.01, back((t - at - 0.2) / 0.4))} o={t < at + 0.2 ? 0 : 1} />
  </>;
};
const Train: React.FC<BP> = ({t, c, S}) => {
  const col = (x: number, m: string, a: number, b: number, an: number, bn: number, wa: number) => {
    const k = sm((t - bn + 0.45) / 0.45), v = a + (b - a) * k, up = back((t - an) / 0.35), H = 35, down = t > bn;
    return <div style={{...box, left: x, top: 0, width: 800, height: 880, opacity: ap(t, wa, 0.2)}}>
      <div style={{...box, left: 340, top: 235, ...F(900, 72)}}>{m}</div>
      <div style={{...box, left: 70, bottom: 110, width: 230, height: Math.max(4, a * H * (t < an ? 0 : up)), background: 'rgba(255,255,255,0.22)', borderRadius: '14px 14px 0 0'}} />
      <div style={{...box, left: 70, bottom: 110, width: 230, height: Math.max(8, v * H * (t < an ? 0 : up)), background: down ? K.gold : HOT, borderRadius: '14px 14px 0 0'}} />
      <div style={{...box, left: 40, bottom: 106, width: 720, height: 6, background: '#fff'}} />
      <div style={{...box, left: 340, top: 320, ...F(900, 100, 'rgba(255,255,255,0.8)'), opacity: t < an ? 0 : 1}}>{a}% →</div>
      <div style={{...box, left: 330, top: 450, ...F(900, 240, K.gold), letterSpacing: -8, opacity: t < bn ? 0 : 1}}><Slam t={t} at={bn}>{b}<span style={{fontSize: 120}}>%</span></Slam></div>
    </div>;
  };
  return <>
    <Head tag="OpenAI・Apollo Research 2025" title="訓練の前 → 後　隠れた行動の割合" />
    {col(110, 'o3', 13, 0.4, c(44, 'じゅうさん') - 0.15, c(44, 'れいてんよん') - 0.15, c(44, 'オースリー') - 0.2)}
    {col(1010, 'o4-mini', 8.7, 0.3, c(44, 'はってんなな') - 0.15, c(44, 'れいてんさん') - 0.15, c(44, 'オーフォー') - 0.2)}
    <div style={{...mid, top: 812, ...F(800, 42)}}>評価用に作った場面で、隠れた行動が出た割合</div>
  </>;
};
const Seesaw: React.FC<BP> = ({t, c, S}) => {
  const a = S(45) + 0.2, b = c(46, '見分ける') - 0.3, z = c(47, '決着') - 0.2, l = c(47, '直ったのか') - 0.1, r = c(47, '見分け方') - 0.1;
  const seg = (at: number, d = 0.45) => back((t - at) / d);
  let g = t < a ? 0 : -9 * seg(a); // 左が下がる
  if (t > b) g = -9 + 18 * seg(b);
  if (t > l) g = 9 - 15 * seg(l);
  if (t > r) g = -6 + 12 * seg(r);
  if (t > z) g = 6 - 6 * seg(z, 0.6);
  const card = (x: number, at: number, h: string, s1: string, s2: string, col: string) => { const p = pop(t, at); return t < at ? null : <div style={{...box, left: x, bottom: 40, width: 640, height: 290, borderRadius: 26, background: '#f4ecdc', borderTop: `18px solid ${col}`, boxSizing: 'border-box', transform: `translateY(${-p.dy * 4}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2}}><div style={F(800, 40, '#6b6a78')}>{h}</div><div style={F(900, 68, INK)}>{s1}</div><div style={F(900, 68, INK)}>{s2}</div></div>; };
  return <>
    <Big t={t} at={a} y={60} px={96}>{t < l ? '改善。でも、気になる一文' : '直った？ 見分けが上手くなった？'}</Big>
    <svg viewBox="0 0 200 180" style={{...box, left: 860, top: 640, width: 200, height: 200}}><path d="M100 0 L190 180 H10Z" fill={K.gold} /></svg>
    <div style={{...box, left: 190, top: 610, width: 1540, height: 40, borderRadius: 20, background: '#d8b98a', transform: `rotate(${g}deg)`}}>
      {card(30, a, '良い変化', '隠れた行動は', '減った', K.gold)}
      {card(870, b, '同時に増えた', '「これは実験だ」と', '見分ける場面', K.blue)}
    </div>
    <Stamp t={t} at={z} x={960} y={760} px={86} rot={-3}>まだ決着していない</Stamp>
  </>;
};
const NotYet: React.FC<BP> = ({t, c, S}) => {
  const no = c(49, 'ではありません') - 0.1, g = c(49, 'これから') - 0.2, k = ap(t, g, 0.3);
  return <>
    <div style={{opacity: 1 - 0.65 * ap(t, no, 0.3), transform: `translateY(${-130 * k}px)`}}><Big t={t} at={S(49) + 0.1} y={300} px={150}>すでに起きた事件</Big><Slash k={(t - no) / 0.18} w={1240} y={390} /></div>
    <Big t={t} at={g} y={430} px={96} col={K.ink}>権限を渡す前に</Big>
    <Big t={t} at={c(49, '見つかって') - 0.1} y={570} px={150} col={K.gold}>見つかってよかった実験</Big>
  </>;
};
const Risk: React.FC<BP> = ({t, c, S}) => {
  const l = c(53, '嘘を') - 0.1, u = c(53, '知らずに') - 0.1, w = c(53, 'いちばん') - 0.1;
  const key = <svg viewBox="0 0 260 110" style={{width: 520, height: 220}}><circle cx="55" cy="55" r="42" fill="none" stroke={K.gold} strokeWidth="24" /><path d="M98 55 H245 M200 55 V92 M232 55 V82" stroke={K.gold} strokeWidth="24" fill="none" strokeLinecap="round" /></svg>;
  const kx = 180 + 480 * sm((t - S(53) - 0.2) / 0.8), dim = ap(t, u, 0.3);
  return <>
    <div style={{opacity: 1 - 0.75 * dim}}>
      <div style={{...box, left: kx, top: 330}}>{key}</div>
      <Rb n="reach" x={1420} y={820} h={520} />
      {t > l && <Stamp t={t} at={l} x={1420} y={210} px={76}>嘘をつくかも</Stamp>}
      <Big t={t} at={S(53) + 0.1} x={150} y={100} px={96}>鍵を渡す相手が…</Big>
    </div>
    {t > u && <><Big t={t} at={u} y={270} px={190}>知らずに渡す</Big><Big t={t} at={w} y={540} px={150} col={HOT}>これが、いちばん危ない</Big></>}
  </>;
};
const Do: React.FC<BP> = ({t, c, S}) => {
  const it: [string, string, number][] = [['送信は', '人間が確認', c(54, '送信は') - 0.15], ['アクセスは', '必要な範囲だけ', c(54, '秘密情報') - 0.15], ['使い方は', '記録が残る形で', c(54, '記録') - 0.15]];
  const cols = ['#c9702a', '#2f6fa8', '#3f8a63'];
  const ic = [
    <g key="a"><rect x="10" y="30" width="180" height="120" rx="14" fill="#f4ecdc" /><path d="M10 40 L100 105 L190 40" fill="none" stroke={INK} strokeWidth="9" /><circle cx="172" cy="146" r="42" fill={K.gold} stroke={INK} strokeWidth="7" /><path d="M152 146 L167 162 L193 131" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" /></g>,
    <g key="b"><rect x="35" y="85" width="130" height="100" rx="16" fill="#f4ecdc" /><path d="M62 85 V60 a38 38 0 0 1 76 0 V85" fill="none" stroke="#f4ecdc" strokeWidth="18" /><circle cx="100" cy="128" r="15" fill={INK} /><rect x="94" y="130" width="12" height="32" fill={INK} /></g>,
    <g key="c"><rect x="35" y="12" width="130" height="175" rx="12" fill="#f4ecdc" />{[45, 78, 111, 144].map((y) => <g key={y}><circle cx="60" cy={y} r="8" fill="#3f8a63" /><rect x="80" y={y - 6} width="66" height="12" rx="6" fill="#8b8794" /></g>)}</g>,
  ];
  return <>
    {it.map(([a, b, at], i) => { const k = back((t - at) / 0.4); return <div key={i} style={{...box, left: i * 640, top: 0, width: 640, height: 1080, background: cols[i], opacity: t < at ? 0 : 1, transform: `translateY(${(1 - k) * 1080}px)`}}>
      <div style={{...box, left: 0, right: 0, top: 150, textAlign: 'center', ...F(900, 60, 'rgba(255,255,255,0.8)')}}>{i + 1}</div>
      <svg viewBox="0 0 220 200" style={{...box, left: 170, top: 240, width: 300, height: 273}}>{ic[i]}</svg>
      <div style={{...box, left: 0, right: 0, top: 570, textAlign: 'center', ...F(900, 58, 'rgba(255,255,255,0.88)')}}>{a}</div>
      <div style={{...box, left: 0, right: 0, top: 655, textAlign: 'center', ...F(900, 82, '#fff')}}>{b}</div>
    </div>; })}
    {t < it[1][2] && <div style={{...(t < it[0][2] ? mid : {...box, left: 740}), top: 340, ...F(900, t < it[0][2] ? 170 : 116), transform: `scale(${pop(t, S(54)).s})`}}>実践は、地味です</div>}
    <div style={{...mid, top: 28, ...F(900, 60), opacity: ap(t, it[2][2] + 0.3)}}><span style={{background: '#0a0d1c', borderRadius: 16, padding: '6px 34px 12px'}}>鍵を渡すときの3つ</span></div>
  </>;
};
void Cond;

export const BEATS: Record<string, React.FC<BP>> = {fake: Fake, notone: NotOne, firm: Firm, mail: Mail, press: Press, secret: Secret, fork: Fork, sixteen: Sixteen, grid96: Grid96, anyco: AnyCo, leak: Leak, order: Order, six: Six, off: Off, copy: Copy, lie: Lie, low: Low, quiet: Quiet, gauge: Gauge, eye: Eye, train0: Train0, train: Train, seesaw: Seesaw, notyet: NotYet, risk: Risk, do: Do};
