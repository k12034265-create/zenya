// 脅しの回の解説（2D）の共通部品：色・字・跳ねる出方・数字の着地。
import React from 'react';
import {ZSANS} from '../../zfonts';
import {cl, sm} from '../thanks/Kit';

// ---- 見た目（藍の紙・琥珀・クリーム） ----
export const K = {bg0: '#5a6b9e', bg1: '#43527f', card: '#f4ecdc', card2: '#e9dfca', ink: '#f3ead8', inkD: '#26243a', sub: '#b9c2d9', amber: '#e3a04a', gold: '#f0c27a', dim: '#7a86ab', line: '#7484b3', blue: '#8fb0e0'};
export const F = (w: number, px: number, col = K.ink): React.CSSProperties => ({fontFamily: ZSANS, fontWeight: w, fontSize: px, color: col, lineHeight: 1.25, whiteSpace: 'nowrap'});
export const ap = (t: number, at: number, d = 0.35) => sm((t - at) / d);
export const Head: React.FC<{tag: string; title: string; en?: string}> = ({tag, title, en}) => (
  <div style={{position: 'absolute', left: 130, top: 84}}>
    <div style={{...F(800, 34, K.gold), letterSpacing: 2}}>{tag}</div>
    <div style={{...F(900, 68), marginTop: 6}}>{title}{en && <span style={{...F(700, 34, K.sub), marginLeft: 22}}>{en}</span>}</div>
  </div>
);
export const Cond: React.FC<{x: string; top?: number}> = ({x, top = 846}) => (
  <div style={{position: 'absolute', left: 130, top, ...F(700, 34, K.sub), borderLeft: `8px solid ${K.amber}`, paddingLeft: 18}}>{x}</div>
);
export const Card: React.FC<{x: number; y: number; w: number; h: number; o?: number; border?: string; children?: React.ReactNode; dy?: number; bg?: string; s?: number; ry?: number}> = ({x, y, w, h, o = 1, border = K.amber, children, dy = 0, bg = K.card, s: sc = 1, ry = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 26, background: bg, border: `6px solid ${border}`, opacity: o, transform: `translateY(${dy}px) perspective(1600px) rotateY(${ry}deg) scale(${sc})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, boxShadow: '0 14px 0 rgba(0,0,0,0.28), 0 0 60px rgba(0,0,0,0.25)'}}>{children}</div>
);
export const Ico: React.FC<{kind: 'env' | 'doc'}> = ({kind}) => kind === 'env' ? (
  <div style={{position: 'relative', width: 170, height: 110, background: '#efe3c8', border: `5px solid ${K.inkD}`, borderRadius: 10, overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 20, top: -70, width: 120, height: 120, border: `5px solid ${K.inkD}`, transform: 'rotate(45deg)', background: '#e8dcbf'}} />
    <div style={{position: 'absolute', left: 68, top: 40, width: 34, height: 34, borderRadius: 99, background: K.amber}} />
  </div>
) : (
  <div style={{width: 110, height: 140, background: '#fbf6ea', border: `5px solid ${K.inkD}`, borderRadius: 8, display: 'flex', flexDirection: 'column', gap: 12, padding: '22px 16px', boxSizing: 'border-box'}}>
    {[1, 0.8, 1, 0.6].map((w, i) => <div key={i} style={{height: 8, width: `${w * 100}%`, background: K.dim, borderRadius: 4}} />)}
  </div>
);
// v4（KOH 12/22「解説が単調」）：跳ねて出る・数字は叩きつける・章ごとに背景の色を変える。出た後は止めて読ませる。
export const back = (x: number) => { const c = cl(x), k = 1.9; return 1 + (k + 1) * Math.pow(c - 1, 3) + k * Math.pow(c - 1, 2); };
export const pop = (t: number, at: number) => ({o: 0.1 + 0.9 * ap(t, at, 0.18), dy: (1 - ap(t, at, 0.3)) * 60, s: 0.7 + 0.3 * back((t - at) / 0.38)});
// 数字の着地：大きく出て一気に縮み、光の輪が広がる
export const Slam: React.FC<{t: number; at: number; children: React.ReactNode; col?: string}> = ({t, at, children, col = K.gold}) => {
  const k = cl((t - at) / 0.22), ring = cl((t - at) / 0.6);
  if (t < at - 0.01) return <span style={{opacity: 0.1}}>{children}</span>;
  return (
    <span style={{position: 'relative', display: 'inline-block', transform: `scale(${1 + 0.9 * (1 - sm(k))})`, transformOrigin: 'center'}}>
      {ring < 1 && <span style={{position: 'absolute', left: '50%', top: '50%', width: 40 + 700 * ring, height: 40 + 700 * ring, marginLeft: -(20 + 350 * ring), marginTop: -(20 + 350 * ring), borderRadius: '50%', border: `${10 * (1 - ring)}px solid ${col}`, opacity: 1 - ring}} />}
      {children}
    </span>
  );
};

