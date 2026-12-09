// アカツキ改良版の見本（旧 AiNet と並べて比べる／単体・近寄りも見る）
import React from 'react';
import {Composition,AbsoluteFill,useCurrentFrame} from 'remotion';
import {Sky,Canvas3,SANS} from './Pilot';
import {AiNet} from './AIDesign';
import {AiNet2} from './AiNet2';
const Both:React.FC=()=>{const f=useCurrentFrame()+40;return <AbsoluteFill style={{background:'#02040d'}}><Sky/><Canvas3 cam={[0,0.4,9]} look={[0,0,0]}>
  <AiNet f={f} p={[-2.6,0.2,0]} s={1.4} n={130}/><AiNet2 f={f} p={[2.6,0.2,0]} s={1.4} n={130}/></Canvas3>
  <div style={{position:'absolute',left:480,top:900,transform:'translateX(-50%)',color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:50}}>旧 AiNet</div>
  <div style={{position:'absolute',left:1440,top:900,transform:'translateX(-50%)',color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:50}}>改良版 AiNet2</div></AbsoluteFill>;};
const Solo:React.FC=()=>{const f=useCurrentFrame()+40;return <AbsoluteFill style={{background:'#02040d'}}><Sky/><Canvas3 cam={[0,0.2,7.2]} look={[0,0,0]}><AiNet2 f={f} p={[0,0,0]} s={1.7} n={150}/></Canvas3></AbsoluteFill>;};
export const RootAk:React.FC=()=><><Composition id="AkBoth" component={Both} durationInFrames={90} fps={30} width={1920} height={1080}/><Composition id="AkSolo" component={Solo} durationInFrames={150} fps={30} width={1920} height={1080}/></>;
