// 18本目 サムネ（1280x720）：左に大きな文字、右に主役の絵（分かれ道のトロッコ）
import React from 'react';
import {AbsoluteFill,Composition,registerRoot} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SoftCam} from './SoftKit';
import {Env,ForkRail,Trolley,SwitchLever} from './RaceKit';
const SANS='"Noto Sans JP","Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const ST:React.CSSProperties={fontFamily:SANS,fontWeight:900,color:'#fff',WebkitTextStroke:'14px #000',paintOrder:'stroke fill' as any,whiteSpace:'nowrap',lineHeight:1.12};
export const Thumb18:React.FC=()=><AbsoluteFill style={{background:'#7cc2f5'}}>
  <ThreeCanvas width={1280} height={720} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping}} camera={{fov:40,position:[0,2,8],near:0.02,far:160}}>
    <SoftCam pos={[-0.2,2.8,8.2]} look={[-2.4,0.4,-1.5]} fov={42}/>
    <Env v="day"><ForkRail/><Trolley z={1.6} t={0.5} look={0.5}/><SwitchLever tilt={0.6}/></Env>
  </ThreeCanvas>
  <div style={{position:'absolute',left:40,top:44,...ST,fontSize:130}}>分かれ道は</div>
  <div style={{position:'absolute',left:40,top:190,...ST,fontSize:230,color:'#ffe08a'}}>3年後</div>
  <div style={{position:'absolute',left:40,bottom:48,...ST,fontSize:84,color:'#8fb4f0'}}>止まる世界</div>
  <div style={{position:'absolute',right:44,bottom:48,...ST,fontSize:84,color:'#ff6b5e'}}>止まらない世界</div>
</AbsoluteFill>;
export const RootT18=()=><Composition id="Thumb18" component={Thumb18} durationInFrames={1} fps={30} width={1280} height={720}/>;
