// 声の回のサムネ3案（1280×720）。絵は Gemini（文字なし）、字は zheavy() だけ（Mac で書き出す）。
import React from 'react';
import {AbsoluteFill, Composition, Img, staticFile} from 'remotion';
import {zheavy} from '../../zfonts';
const stW = {WebkitTextStroke: '12px #14101a', paintOrder: 'stroke fill' as any};
const stD = {WebkitTextStroke: '10px #fffaf0', paintOrder: 'stroke fill' as any};
export const ThumbVoice: React.FC<{v: number}> = ({v}) => (
  <AbsoluteFill>
    <Img src={staticFile(`voice/thumb/bg${v}.jpg`)} style={{width: 1280, height: 720}} />
    {v === 1 && (
      <>
        <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(20,14,18,0.72), rgba(20,14,18,0.35) 48%, rgba(0,0,0,0) 70%)'}} />
        <div style={{position: 'absolute', left: 56, top: 70, fontFamily: zheavy(), fontWeight: 900, color: '#fff', lineHeight: 1.12, ...stW}}>
          <div style={{fontSize: 76, whiteSpace: 'nowrap'}}>話そうとするだけで</div>
          <div style={{fontSize: 132, whiteSpace: 'nowrap'}}>言葉が<span style={{color: '#ffb04a'}}>文字</span>に</div>
        </div>
        <div style={{position: 'absolute', left: 60, bottom: 74, background: '#2f6dff', color: '#fff', fontFamily: zheavy(), fontWeight: 900, fontSize: 46, padding: '8px 26px', borderRadius: 10}}>1分に62語</div>
      </>
    )}
    {v === 2 && (
      <div style={{position: 'absolute', left: 60, top: 120, fontFamily: zheavy(), fontWeight: 900, color: '#1c2440', lineHeight: 1.12, ...stD}}>
        <div style={{fontSize: 84, whiteSpace: 'nowrap'}}>声を失っても</div>
        <div style={{fontSize: 128, whiteSpace: 'nowrap'}}>言葉が<span style={{color: '#e8701e'}}>文字</span>に</div>
        <div style={{fontSize: 52, whiteSpace: 'nowrap', marginTop: 18, color: '#2f6dff'}}>AIが話そうとする信号を読む</div>
      </div>
    )}
    {v === 3 && (
      <div style={{position: 'absolute', left: 60, top: 150, fontFamily: zheavy(), fontWeight: 900, color: '#fff', lineHeight: 1.12, ...stW}}>
        <div style={{fontSize: 80, whiteSpace: 'nowrap'}}>話そうとする信号が</div>
        <div style={{fontSize: 136, whiteSpace: 'nowrap', color: '#ffb04a'}}>文字になる</div>
        <div style={{fontSize: 50, whiteSpace: 'nowrap', marginTop: 22}}>家で2年、使った人がいる</div>
      </div>
    )}
  </AbsoluteFill>
);
export const ThumbComps: React.FC = () => (
  <>
    {[1, 2, 3].map((v) => (
      <Composition key={v} id={`VTHUMB${v}`} component={ThumbVoice as any} width={1280} height={720} fps={30} durationInFrames={1} defaultProps={{v}} />
    ))}
  </>
);
