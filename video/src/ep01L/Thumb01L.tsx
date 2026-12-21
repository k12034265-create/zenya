// ep01L サムネ（1280×720）とショートの字。字は zheavy() だけ＝Macで書き出す。
// 背景 A＝Geminiの絵（ep01L/thumbBgA.jpg）、B＝本編の3D（時計の逆回し、ep01L/thumbBgB.jpg）
import React from 'react';
import {AbsoluteFill, Img, staticFile, Composition} from 'remotion';
import {zheavy} from '../zfonts';
const stroke = (w: number) => ({WebkitTextStroke: `${w}px #10131c`, paintOrder: 'stroke fill' as any});
const Thumb: React.FC<{bg: string}> = ({bg}) => (
  <AbsoluteFill style={{background: '#10131c'}}>
    <Img src={staticFile(bg)} style={{position: 'absolute', width: 1280, height: 720, objectFit: 'cover'}} />
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(10,14,24,0.86) 0%, rgba(10,14,24,0.55) 44%, rgba(10,14,24,0) 66%)'}} />
    <div style={{position: 'absolute', left: 44, top: 64, fontFamily: zheavy(), fontWeight: 900, color: '#fff', lineHeight: 1.08, ...stroke(10)}}>
      <div style={{fontSize: 96, whiteSpace: 'nowrap'}}>AIを止められたのは</div>
      <div style={{fontSize: 170, whiteSpace: 'nowrap'}}><span style={{color: '#ff3b30'}}>何時</span>まで？</div>
    </div>
    <div style={{position: 'absolute', left: 44, top: 540}}>
      <span style={{display: 'inline-block', background: '#ffd633', color: '#10131c', fontFamily: zheavy(), fontWeight: 900, fontSize: 60, padding: '8px 26px', borderRadius: 8}}>生まれて最初の24時間</span>
    </div>
  </AbsoluteFill>
);
export const Thumb01LA: React.FC = () => <Thumb bg="ep01L/thumbBgA.jpg" />;
export const Thumb01LB: React.FC = () => <Thumb bg="ep01L/thumbBgB.jpg" />;
// ショート（1080×1920）：上に見出し、真ん中に本編の冒頭（ffmpegではめ込む、y=656〜1264）、下に「続きは本編で」
export const Short01LBG: React.FC = () => (
  <AbsoluteFill style={{background: '#14192b'}}>
    <div style={{position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center', fontFamily: zheavy(), fontWeight: 900, color: '#fff', lineHeight: 1.15, ...stroke(8)}}>
      <div style={{fontSize: 84, whiteSpace: 'nowrap'}}>超知能が生まれて</div>
      <div style={{fontSize: 124, whiteSpace: 'nowrap'}}><span style={{color: '#ff3b30'}}>最初の24時間</span></div>
    </div>
    <div style={{position: 'absolute', top: 1330, left: 0, right: 0, textAlign: 'center'}}>
      <span style={{display: 'inline-block', background: '#ffd633', color: '#1a1208', fontFamily: zheavy(), fontWeight: 900, fontSize: 64, padding: '8px 34px', borderRadius: 8}}>続きは本編で</span>
    </div>
  </AbsoluteFill>
);
export const Short01LEnd: React.FC = () => (
  <AbsoluteFill style={{background: '#14192b', alignItems: 'center', justifyContent: 'center'}}>
    <Img src={staticFile('ep01L/thumbBgB.jpg')} style={{width: 1080, height: 608}} />
    <div style={{marginTop: 60, fontFamily: zheavy(), fontWeight: 900, fontSize: 80, color: '#fff', ...stroke(8), textAlign: 'center', lineHeight: 1.2}}>止められた最後の瞬間は<br/>何時だった？</div>
    <div style={{marginTop: 40, fontFamily: zheavy(), fontWeight: 900, fontSize: 64, color: '#ffd633', ...stroke(6)}}>続きは、本編で。</div>
  </AbsoluteFill>
);
export const RootThumb01L = () => <>
  <Composition id="Thumb01LA" component={Thumb01LA} durationInFrames={1} fps={30} width={1280} height={720} />
  <Composition id="Thumb01LB" component={Thumb01LB} durationInFrames={1} fps={30} width={1280} height={720} />
  <Composition id="Short01LBG" component={Short01LBG} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="Short01LEnd" component={Short01LEnd} durationInFrames={1} fps={30} width={1080} height={1920} />
</>;
