// 父の髪型えらび（確認用）
import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Person2} from '../../Person2';
import {Cam} from '../wx/WX';
const HS = ['wavy', 'receding', 'curly', 'perm', 'manbun', 'side', 'short', 'bangs'] as const;
export const HairTest: React.FC = () => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#e8dccc'}}>
      <ThreeCanvas width={width} height={height} linear={false} camera={{fov: 30, position: [0, 1.4, 6]}}>
        <Cam pos={[0, 1.25, 5.2]} look={[0, 1.15, 0]} fov={34} />
        <hemisphereLight args={['#fff', '#887', 1]} />
        <directionalLight position={[2, 4, 5]} intensity={1.2} />
        {HS.map((h, i) => (
          <Person2 key={h} at={[(i - 3.5) * 0.85, 0, 0]} rotY={0.35} s={2.2} hairStyle={h as any} hair="#4a4440" glasses outfit="cardigan" face="smile" t={2} />
        ))}
      </ThreeCanvas>
      <div style={{position: 'absolute', bottom: 40, width: '100%', display: 'flex', justifyContent: 'space-around', fontSize: 34, fontWeight: 800}}>{HS.map((h) => <span key={h}>{h}</span>)}</div>
    </AbsoluteFill>
  );
};
