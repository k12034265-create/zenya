// 人物デザインの確認（共通部品 Person2）：コマ0=全身の並び／1=顔の寄り（斜め前）／2=横と後ろ
import React from 'react';
import {AbsoluteFill, useVideoConfig, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Person2} from '../../Person2';
import {Cam} from '../wx/WX';
const CAST: any[] = [
  {name: '研究者（女性）', hairStyle: 'lowbun', hair: '#4a3428', outfit: 'labcoat', glasses: true, face: 'smile'},
  {name: '研究者（男性）', hairStyle: 'crop', hair: '#2e2622', outfit: 'labcoat', face: 'smile'},
  {name: '父', hairStyle: 'dad', hair: '#4e3e34', outfit: 'cardigan', top: '#5f7d9a', glasses: true, face: 'smile'},
  {name: '娘', hairStyle: 'girl', hair: '#6b4a36', outfit: 'tee', top: '#e88a6a', face: 'happy', kid: true, s: 1.75},
  {name: '町の人（母）', hairStyle: 'bobA', hair: '#5a3e2e', outfit: 'cardigan', top: '#c98a5a', face: 'smile'},
  {name: '町の人（若い女性）', hairStyle: 'pony2', hair: '#3e2c22', outfit: 'apron', top: '#7fa88a', face: 'happy'},
  {name: '町の人（若い男性）', hairStyle: 'crop', hair: '#3a2e26', outfit: 'hoodie', top: '#4a6a9a', face: 'smile'},
  {name: '町の人（年配の男性）', hairStyle: 'gray', hair: '#b8b4ae', outfit: 'sweater', top: '#8a6a4a', face: 'smile', old: true},
];
export const HairTest: React.FC = () => {
  const {width, height} = useVideoConfig();
  const f = useCurrentFrame();
  const cams: any[] = [
    {pos: [0, 1.15, 7.4], look: [0, 0.72, 0], fov: 30},
    {pos: [0.35, 1.32, 3.4], look: [0.05, 1.22, 0], fov: 46},
    {pos: [0, 1.15, 7.4], look: [0, 0.72, 0], fov: 30},
  ];
  const c = cams[f];
  return (
    <AbsoluteFill style={{background: '#efe3d0'}}>
      <ThreeCanvas width={width} height={height} linear={false} camera={{fov: 30, position: [0, 1.4, 6]}}>
        <Cam pos={c.pos} look={c.look} fov={c.fov} />
        <hemisphereLight args={['#fff4e6', '#8a7060', 0.7]} />
        <directionalLight position={[3, 4, 5]} intensity={1.3} color="#fff0dc" />
        <ambientLight intensity={0.2} />
        {CAST.map((p, i) => {
          const x = (i - 3.5) * 0.66;
          const ry = f === 0 ? 0.35 : f === 1 ? 0.3 : i % 2 ? Math.PI : Math.PI / 2;
          const y = f === 1 ? (p.kid ? 0.42 : 0) : 0;
          return <Person2 key={i} at={[x, y, 0]} rotY={ry} s={p.s ?? 2.2} {...p} t={2} />;
        })}
      </ThreeCanvas>
      {f !== 1 && (
        <div style={{position: 'absolute', bottom: 120, width: '100%', display: 'flex', justifyContent: 'space-evenly', fontSize: 26, fontWeight: 800, color: '#4a3a30'}}>
          {CAST.map((p) => <span key={p.name} style={{width: 210, textAlign: 'center'}}>{p.name}</span>)}
        </div>
      )}
    </AbsoluteFill>
  );
};
