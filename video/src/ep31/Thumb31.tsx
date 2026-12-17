// ep31 サムネ（1280×720）とショートの字。字は zheavy() だけ＝Macで書き出す。
// 背景は本編の3D（Ep31Bg の 19491 コマ＝AIの客が増えた未来の商店街）。
import React from 'react';
import {AbsoluteFill, Img, staticFile, Composition} from 'remotion';
import {zheavy} from '../zfonts';
const stroke = (w: number) => ({WebkitTextStroke: `${w}px #10131c`, paintOrder: 'stroke fill' as any});
export const Thumb31: React.FC = () => (
  <AbsoluteFill style={{background: '#10131c'}}>
    <Img src={staticFile('ep31/thumbBg.jpg')} style={{position: 'absolute', width: 1600, height: 900, left: -60, top: -110}} />
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(10,14,24,0.88) 0%, rgba(10,14,24,0.6) 46%, rgba(10,14,24,0) 70%)'}} />
    <div style={{position: 'absolute', left: 44, top: 70, fontFamily: zheavy(), fontWeight: 900, color: '#fff', lineHeight: 1.08, ...stroke(10)}}>
      <div style={{fontSize: 92, whiteSpace: 'nowrap'}}>お店の客の</div>
      <div style={{fontSize: 150, whiteSpace: 'nowrap'}}><span style={{color: '#ff3b30'}}>3人に1人</span></div>
      <div style={{fontSize: 92, whiteSpace: 'nowrap'}}>もう人間じゃない</div>
    </div>
    <div style={{position: 'absolute', left: 44, top: 548}}>
      <span style={{display: 'inline-block', background: '#ffd633', color: '#10131c', fontFamily: zheavy(), fontWeight: 900, fontSize: 58, padding: '8px 26px', borderRadius: 8}}>AIが買い物する年末</span>
    </div>
  </AbsoluteFill>
);
// ショート（1080×1920）：上に見出し、真ん中に本編の冒頭（ffmpegではめ込む、y=656〜1264）、下に「続きは本編で」
export const Short31BG: React.FC = () => (
  <AbsoluteFill style={{background: '#14192b'}}>
    <div style={{position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center', fontFamily: zheavy(), fontWeight: 900, color: '#fff', lineHeight: 1.15, ...stroke(8)}}>
      <div style={{fontSize: 80, whiteSpace: 'nowrap'}}>ネットのお店の客</div>
      <div style={{fontSize: 120, whiteSpace: 'nowrap'}}><span style={{color: '#ff3b30'}}>3人に1人</span>は</div>
      <div style={{fontSize: 80, whiteSpace: 'nowrap'}}>人間じゃない</div>
    </div>
    <div style={{position: 'absolute', top: 1420, left: 0, right: 0, textAlign: 'center'}}>
      <span style={{display: 'inline-block', background: '#ffd633', color: '#1a1208', fontFamily: zheavy(), fontWeight: 900, fontSize: 64, padding: '8px 34px', borderRadius: 8}}>続きは本編で</span>
    </div>
  </AbsoluteFill>
);
export const Short31End: React.FC = () => (
  <AbsoluteFill style={{background: '#14192b', alignItems: 'center', justifyContent: 'center'}}>
    <Img src={staticFile('ep31/thumbBg.jpg')} style={{width: 1080, height: 608}} />
    <div style={{marginTop: 60, fontFamily: zheavy(), fontWeight: 900, fontSize: 84, color: '#fff', ...stroke(8)}}>続きは、本編で。</div>
  </AbsoluteFill>
);
export const RootThumb31 = () => <>
  <Composition id="Thumb31" component={Thumb31} durationInFrames={1} fps={30} width={1280} height={720} />
  <Composition id="Short31BG" component={Short31BG} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Short31End" component={Short31End} durationInFrames={1} fps={30} width={1080} height={1920} />
</>;
