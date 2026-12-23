// 影・艶テスト動画：6場面×5秒。fx=false で、影・艶を足す前の描き方と比べられる
import React from 'react';
import {AbsoluteFill, Composition, Sequence, registerRoot, useCurrentFrame} from 'remotion';
import {ZSANS} from '../zfonts';
import {Lit} from './Engine';
import {S1, S2, S3, Scene} from './Indoor';
import {S4, S5, S6} from './Outdoor';

const SC: Scene[] = [S1, S2, S3, S4, S5, S6], LEN = 150, FPS = 30;
const Shot: React.FC<{s: Scene; fx: boolean; n: number}> = ({s, fx, n}) => {
  const f = useCurrentFrame(), u = f / (LEN - 1), {Set, Move} = s;
  return (
    <AbsoluteFill>
      <Lit look={s.look} fx={fx} cam={s.cam(u * u * (3 - 2 * u))}><Set /><Move t={f / FPS} /></Lit>
      <div style={{position: 'absolute', left: 44, top: 36, width: 66, height: 66, lineHeight: '64px', textAlign: 'center', borderRadius: 18, background: 'rgba(52,36,26,.55)', fontFamily: ZSANS, fontWeight: 700, fontSize: 44, color: '#fff'}}>{n}</div>
    </AbsoluteFill>
  );
};
const Main: React.FC<{fx: boolean}> = ({fx}) => <AbsoluteFill>{SC.map((s, i) => <Sequence key={i} from={i * LEN} durationInFrames={LEN}><Shot s={s} fx={fx} n={i + 1} /></Sequence>)}</AbsoluteFill>;
registerRoot(() => <Composition id="Gloss" component={Main} durationInFrames={SC.length * LEN} fps={FPS} width={1920} height={1080} defaultProps={{fx: true}} />);
