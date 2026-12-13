// 自動サムネの型（1920x1080・Macで書き出す）
// 背景の1枚（画像生成 or 本編の3Dの静止画）に、チャンネルの決まりどおりの字を重ねる。
//  - 字はヒラギノ角ゴ W9（zheavy()）だけ。白の極太＋黒フチ、強い1語だけ赤（[ ] で囲んだ所）
//  - 左寄せ・背景の主役は右。下に黄色い小さな帯
//  - 発光は抑えめ（影だけ）。亀裂は effect:'crack' のときだけ薄く
// 書き出しは tools/mac/gen_thumb.mjs から（props は JSON で渡す）。
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {zheavy} from './zfonts';

export type AutoThumbProps = {
  bg: string; // public/ の中の画像（staticFile に渡す名前）
  lines: string[]; // 1行ずつ。[ ] で囲んだ所が赤
  band?: string; // 下の黄色い帯
  side?: 'left' | 'right'; // 字を置く側（既定 left）
  effect?: 'none' | 'crack';
  shade?: number; // 字の側の暗さ 0〜1（既定 0.85）
};

const RED = '#EF2B2B';
const YELLOW = '#FACC15';
const MAX_W = 1120; // 字の行の最大幅（px）

// W9 は全角1文字≒1em、半角≒0.6em で幅を見積もり、1行が MAX_W に収まる大きさにする
const emWidth = (s: string) => [...s.replace(/[\[\]]/g, '')].reduce((a, c) => a + (/[\x20-\x7e]/.test(c) ? 0.62 : 1), 0);
const fitSize = (s: string, max: number) => Math.floor(Math.min(max, MAX_W / Math.max(1, emWidth(s))));

const Line: React.FC<{text: string; size: number}> = ({text, size}) => {
  const parts = text.split(/(\[[^\]]+\])/).filter(Boolean);
  return (
    <div
      style={{
        fontFamily: zheavy(),
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.1,
        letterSpacing: -2,
        whiteSpace: 'nowrap',
        color: '#FFFFFF',
        WebkitTextStroke: `${Math.round(size * 0.1)}px #0A0A0F`,
        paintOrder: 'stroke fill',
        filter: 'drop-shadow(0 10px 22px rgba(0,0,0,0.8))',
      }}
    >
      {parts.map((p, i) =>
        p.startsWith('[') ? (
          <span key={i} style={{color: RED}}>
            {p.slice(1, -1)}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </div>
  );
};

// 薄い亀裂（決まった形。乱数なしで毎回同じ）
const Crack: React.FC<{side: 'left' | 'right'}> = ({side}) => {
  const cx = side === 'left' ? 1480 : 440;
  const d = [
    `M ${cx} 540 L ${cx - 120} 420 L ${cx - 190} 300 L ${cx - 320} 210`,
    `M ${cx} 540 L ${cx + 140} 470 L ${cx + 260} 360 L ${cx + 420} 330`,
    `M ${cx} 540 L ${cx + 60} 680 L ${cx + 30} 820 L ${cx + 120} 1000`,
    `M ${cx} 540 L ${cx - 160} 620 L ${cx - 300} 600 L ${cx - 420} 700`,
    `M ${cx - 190} 300 L ${cx - 150} 180`,
    `M ${cx + 260} 360 L ${cx + 300} 250`,
    `M ${cx + 30} 820 L ${cx - 60} 900`,
  ];
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
      {d.map((p, i) => (
        <path key={'w' + i} d={p} stroke="rgba(255,255,255,0.55)" strokeWidth={5} fill="none" strokeLinejoin="round" />
      ))}
      {d.map((p, i) => (
        <path key={'r' + i} d={p} stroke="rgba(239,43,43,0.45)" strokeWidth={14} fill="none" strokeLinejoin="round" opacity={0.5} />
      ))}
    </svg>
  );
};

export const AutoThumb: React.FC<AutoThumbProps> = ({bg, lines, band, side = 'left', effect = 'none', shade = 0.85}) => {
  const left = side === 'left';
  const sizes = lines.map((l, i) => fitSize(l, i === lines.length - 1 ? 190 : 150));
  const dir = left ? '90deg' : '270deg';
  return (
    <AbsoluteFill style={{backgroundColor: '#05060A'}}>
      <Img src={staticFile(bg)} style={{position: 'absolute', inset: 0, width: 1920, height: 1080, objectFit: 'cover'}} />
      {effect === 'crack' ? <Crack side={side} /> : null}
      {/* 字の側だけ暗く（読みやすさ）。主役の側はそのまま */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(${dir}, rgba(4,6,12,${shade}) 0%, rgba(4,6,12,${shade * 0.8}) 42%, rgba(4,6,12,${shade * 0.15}) 70%, rgba(4,6,12,0) 100%)`,
        }}
      />
      {/* 周りを少し落とす（映画調） */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)'}} />
      <div
        style={{
          position: 'absolute',
          top: 70,
          bottom: 70,
          ...(left ? {left: 72} : {right: 72}),
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: left ? 'flex-start' : 'flex-end',
          gap: 6,
        }}
      >
        {lines.map((l, i) => (
          <Line key={i} text={l} size={sizes[i]} />
        ))}
        {band ? (
          <div
            style={{
              marginTop: 34,
              background: YELLOW,
              color: '#0F172A',
              borderRadius: 12,
              padding: '12px 30px',
              fontFamily: zheavy(),
              fontWeight: 900,
              fontSize: fitSize(band, 52),
              whiteSpace: 'nowrap',
              boxShadow: '0 10px 26px rgba(0,0,0,0.55)',
            }}
          >
            {band}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
