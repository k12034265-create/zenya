// 「AIが2000年前の文字を読み解く」サムネイル案（16:9、主役は右・大きな字は左、数字とキーワードを強調、余白あり）。
// 字は zheavy()（ヒラギノ角ゴ W9）だけ。Mac で書き出す。絵は本編の地下書庫の同じ部品。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {zheavy} from '../../zfonts';
import {AiNet2} from '../../AiNet2';
import {Cam, V3} from '../wx/WX';
import {BAND, CUBBIES, Band, ClipOn, ColTags, Desk, HeroScroll, Room, Ruler, SCR, Shelves} from './Art';

type Kind = 'A' | 'B' | 'C';

const Scene: React.FC<{kind: Kind}> = ({kind}) => {
  const sc: V3 = [SCR.x, SCR.y, SCR.z];
  const cams: Record<Kind, {pos: V3; look: V3; fov: number}> = {
    A: {pos: [1.45, 2.14, 1.5], look: [0.72, 2.16, 0], fov: 38},
    B: {pos: [0.12, 1.12, 0.82], look: [sc[0] - 0.2, sc[1] - 0.02, sc[2]], fov: 36},
    C: {pos: [1.05, 2.05, 2.15], look: [0.3, 2.45, 0], fov: 46},
  };
  const c = cams[kind];
  const lit = (i: number) => (kind === 'A' ? 1 : kind === 'C' ? (i % 2 === 0 ? 1 : 0) : 0);
  const xray = kind === 'B' ? 1 : 0;
  return (
    <ThreeCanvas width={1920} height={1080} linear={false} gl={{antialias: true}} camera={{fov: 45, near: 0.03, far: 100, position: [0, 2, 4]}}>
      <ClipOn />
      <Cam pos={c.pos} look={c.look} fov={c.fov} />
      <color attach="background" args={['#6a5238']} />
      <hemisphereLight args={['#fff0d8', '#7a5236', 1.45]} />
      <directionalLight position={[1.8, 6.5, -7]} intensity={1.8} color="#ffe2a8" />
      <ambientLight intensity={0.42} />
      <directionalLight position={[-1.5, 1.2, 4]} intensity={0.45} color="#ffcf9a" />
      <pointLight position={[0.8, 1.2, 0.05]} intensity={1.6} distance={2.2} decay={1.6} color="#ffc27a" />
      <pointLight position={[-1.7, 2.2, 1.4]} intensity={2.4} distance={4.5} decay={1.4} color="#ffcf8f" />
      {kind !== 'B' && <pointLight position={[0.5, 2.1, 0.9]} intensity={3} distance={2.6} decay={1.4} color="#ffe2b0" />}
      {kind === 'B' && <pointLight position={[sc[0], sc[1] + 0.12, sc[2] + 0.1]} intensity={0.9} distance={0.9} color="#8fd0ff" />}
      <Room sun={kind === 'B' ? 0.3 : 0.9} lamp={1} />
      <Shelves lit={lit} />
      <Desk lampOn={1} />
      {kind === 'B' ? (
        <HeroScroll xray={xray} ringX={0.02} ringO={1} trace={0.45} glow={0} chips={0} />
      ) : (
        <HeroScroll xray={0} ringX={0} ringO={0} trace={0} glow={0} chips={0} />
      )}
      {kind !== 'B' && <Band un={1} reveal={1} ghost={kind === 'C' ? 1 : 0} last={kind === 'A' ? 1 : 0} o={1} dark={0} />}
      {kind === 'C' && <Ruler k={1} o={1} />}
      {kind !== 'B' && <ColTags n={22} lastGold={kind === 'A' ? 1 : 0} />}
      {kind === 'A' && (
        <group position={[BAND.x0 + BAND.w * 0.72, BAND.y + 0.02, BAND.z + 0.16]} userData={{float: true}}>
          <AiNet2 f={30} s={0.085} col="#2f6dff" power={0.9} />
          <pointLight intensity={0.3} distance={0.4} color="#9cc4ff" />
        </group>
      )}
    </ThreeCanvas>
  );
};

const T: React.FC<{size: number; color?: string; children: React.ReactNode; style?: React.CSSProperties}> = ({size, color = '#fff', children, style}) => (
  <div style={{fontFamily: zheavy(), fontSize: size, lineHeight: 1.08, whiteSpace: 'nowrap', color, WebkitTextStroke: `${Math.max(8, size * 0.075)}px #2a1608`, paintOrder: 'stroke fill', textShadow: '0 8px 24px rgba(30,14,4,0.55)', ...style}}>{children}</div>
);
const Gold: React.FC<{size: number; children: React.ReactNode; style?: React.CSSProperties}> = ({size, children, style}) => (
  <div style={{position: 'relative', fontFamily: zheavy(), fontSize: size, lineHeight: 1.05, whiteSpace: 'nowrap', ...style}}>
    <div style={{position: 'absolute', inset: 0, color: '#2a1608', WebkitTextStroke: `${Math.max(10, size * 0.085)}px #2a1608`, textShadow: '0 8px 24px rgba(30,14,4,0.55)'}}>{children}</div>
    <div style={{position: 'relative', background: 'linear-gradient(180deg,#fff3c4 8%,#ffc83c 62%,#f0902a 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>{children}</div>
  </div>
);
const Tag: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{display: 'inline-block', fontFamily: zheavy(), fontSize: 40, color: '#fff', background: 'rgba(42,22,8,0.82)', border: '3px solid rgba(255,230,180,0.8)', borderRadius: 18, padding: '8px 26px', whiteSpace: 'nowrap'}}>{children}</div>
);

export const ThumbScroll: React.FC<{kind: Kind}> = ({kind}) => (
  <AbsoluteFill style={{background: '#2a1608'}}>
    <Scene kind={kind} />
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(34,18,8,0.93) 0%, rgba(34,18,8,0.84) 34%, rgba(34,18,8,0.35) 50%, rgba(34,18,8,0) 62%)'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 70% at 62% 48%, rgba(0,0,0,0) 55%, rgba(24,12,4,0.45) 100%)'}} />
    {kind === 'A' && (
      <div style={{position: 'absolute', left: 84, top: 120}}>
        <T size={74}>2000年前の</T>
        <T size={196} style={{marginTop: 10}}>文字を</T>
        <Gold size={196} style={{marginTop: 6}}>読む</Gold>
        <div style={{marginTop: 44}}>
          <Tag>ただし、読めたのは一部</Tag>
        </div>
      </div>
    )}
    {kind === 'B' && (
      <div style={{position: 'absolute', left: 84, top: 120}}>
        <T size={74}>炭の巻物を</T>
        <T size={206} style={{marginTop: 10}}>開かずに</T>
        <Gold size={206} style={{marginTop: 6}}>読んだ</Gold>
        <div style={{marginTop: 44, display: 'flex', gap: 18}}>
          <Tag>X線 × AI</Tag>
        </div>
      </div>
    )}
    {kind === 'C' && (
      <div style={{position: 'absolute', left: 84, top: 112}}>
        <T size={74}>読めたのは</T>
        <T size={150} style={{marginTop: 10}}>巻物の下の</T>
        <Gold size={290} style={{marginTop: 4}}>8cm</Gold>
        <div style={{marginTop: 34}}>
          <Tag>全部ではない・2000年前の巻物</Tag>
        </div>
      </div>
    )}
  </AbsoluteFill>
);
