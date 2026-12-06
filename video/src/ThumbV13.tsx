// 13本目（超知能が人類を攻撃したら）のサムネ候補：本編の3Dを背景に、左に大きい白文字（1語だけ赤）＋黄色い帯
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill,delayRender,continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {World,C0,D0,W0} from './VSworld';
import {zfontsReady} from './zfonts';
import {st,at} from './vsscript';
const SANS='"Hiragino Sans","Noto Sans CJK JP",sans-serif';
const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
const cam=(o:THREE.Vector3,p:number[],l:number[],fov:number)=>({pos:o.clone().add(V(p[0],p[1],p[2])),look:o.clone().add(V(l[0],l[1],l[2])),fov});
const SET=[
  {s:()=>st('o1')+2.9,c:()=>cam(C0,[-5.5,4.2,7.5],[-2.6,0.9,0],38),a:'最初の一手は、',b:'爆弾',b2:'じゃない',band:'もしも超知能が、人類を攻撃したら'},
  {s:()=>st('d6')+1.0,c:()=>cam(W0,[-1.9,1.85,2.0],[-0.75,1.0,-0.2],40),a:'人類は、',b:'勝てる',b2:'のか',band:'超知能の攻撃を、五手で予想'},
  {s:()=>st('a8')+9.6,c:()=>cam(D0,[5.6,1.7,0.9],[-1.0,1.25,1.4],36),a:'AIの攻撃は、',b:'静かに',b2:'来る',band:'ロボットが出てくるのは、最後'},
];
export const ThumbV13:React.FC<{v:number}>=({v})=>{const [h]=React.useState(()=>delayRender('font'));React.useEffect(()=>{zfontsReady().then(()=>continueRender(h));},[h]);
  const S=SET[v-1];const s=S.s();
  return <AbsoluteFill style={{background:'#000'}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.15}} camera={{fov:40,position:[0,1.6,6],near:0.02,far:200}}><World s={s} cam={S.c()} aiCol={v===3?'#ff4a3e':undefined}/></ThreeCanvas>
    <AbsoluteFill style={{background:'linear-gradient(to right, rgba(2,3,8,.88) 0%, rgba(2,3,8,.6) 38%, rgba(2,3,8,0) 62%)'}}/>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 60% 50%, rgba(0,0,0,0) 50%, rgba(0,0,0,.5) 100%)'}}/>
    <div style={{position:'absolute',left:80,top:250}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:118,color:'#fff',lineHeight:1.12,whiteSpace:'nowrap',textShadow:'0 6px 24px rgba(0,0,0,.9)'}}>{S.a}</div>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:168,color:'#fff',lineHeight:1.12,whiteSpace:'nowrap',textShadow:'0 6px 24px rgba(0,0,0,.9)'}}><span style={{color:'#ff3b30'}}>{S.b}</span>{S.b2}</div>
      <div style={{display:'inline-block',marginTop:34,fontFamily:SANS,fontWeight:900,fontSize:50,color:'#1d2330',background:'#ffd23f',padding:'10px 30px',whiteSpace:'nowrap'}}>{S.band}</div>
    </div>
  </AbsoluteFill>;};
