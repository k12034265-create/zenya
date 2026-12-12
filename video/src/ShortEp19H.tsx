// ep19 ショートの字の部分（ヒラギノ角ゴ W9 で描き直し、2026-12-11）
// 背景の静止画（上の見出し・下の「続きは本編で」）と最後の画面。動画部分は ffmpeg ではめ込む。
// 字は zheavy() だけ。Mac で書き出す（クラウドではエラーで止まる＝わざと）。
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {zheavy} from './zfonts';
const stroke = {WebkitTextStroke: '8px #1a1208', paintOrder: 'stroke fill' as any};
export const Short19BG: React.FC = () => (
  <AbsoluteFill style={{background: '#14192b'}}>
    <div style={{position: 'absolute', top: 330, left: 0, right: 0, textAlign: 'center', fontFamily: zheavy(), fontWeight: 900, color: '#fff', lineHeight: 1.15, ...stroke}}>
      <div style={{fontSize: 84, whiteSpace: 'nowrap'}}>AIに負けるまでの間隔</div>
      <div style={{fontSize: 116, whiteSpace: 'nowrap'}}>19年→9年→<span style={{color: '#ff3b30'}}>1年</span></div>
    </div>
    <div style={{position: 'absolute', top: 1480, left: 0, right: 0, textAlign: 'center'}}>
      <span style={{display: 'inline-block', background: '#ffd633', color: '#1a1208', fontFamily: zheavy(), fontWeight: 900, fontSize: 64, padding: '8px 34px', borderRadius: 8}}>続きは本編で</span>
    </div>
  </AbsoluteFill>
);
export const Short19End: React.FC = () => (
  <AbsoluteFill style={{background: '#14192b', alignItems: 'center', justifyContent: 'center'}}>
    <Img src={staticFile('ep19/thumbA.jpg')} style={{width: 1080, height: 608}} />
    <div style={{marginTop: 60, fontFamily: zheavy(), fontWeight: 900, fontSize: 84, color: '#fff', ...stroke}}>続きは、本編で。</div>
  </AbsoluteFill>
);
