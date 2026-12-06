// AIの姿キット（HeroKit）の映画風の見本。約30秒、6秒×5場面。上下の黒い帯・霧・ゆっくりしたカメラ・人の後ろ姿
// 1 夜明けの海に昇る暁の光球 → 2 黒い太陽の下の街 → 3 草原の夜空の銀河の核 → 4 砂の上の光の門へ歩く人 → 5 サーバーの通路の奥の蒼の核
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SoftCam,ramp,ease} from './SoftKit';
import {DawnSun,EclipseSun,GalaxyCore,HaloGate,AzureCore,Swarm} from './HeroKit';
import {Person} from './TownKit';
import {PERSON_S as _P} from './LifeKit';
import {RackRow} from './InfraKit';
import {TextRoot} from './TextFit';
import {SceneLint} from './SceneLint';

const FPS=30;const SC=6;export const HCINE_DUR=5*SC*FPS;
const LINT=!!(getInputProps() as any).lint;
const SERIF='"Hiragino Mincho ProN","Noto Serif CJK JP",serif';
const P=_P;
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
// 人の後ろ姿（暗い色だけの人形）
const Sil:React.FC<{at:number[],rotY?:number,walk?:number,kid?:boolean,c?:string}>=({at,rotY=Math.PI,walk=0,kid=false,c='#0e1322'})=><Person at={at} rotY={rotY} s={P} cloth={c} pants={c} skin={c} hair={c} walk={walk} kid={kid} face="none"/>;
const SKY=[
  'linear-gradient(180deg,#0b1430 0%,#2a2f5a 28%,#a8604e 44%,#f2b070 51%,#f2b070 53%,#141a2e 54%,#0a0f1e 100%)',
  'linear-gradient(180deg,#05070d 0%,#141a2c 55%,#3a3046 72%,#0a0c14 100%)',
  'radial-gradient(ellipse at 50% 30%,#1a2c5c 0%,#0a1230 50%,#03050d 100%)',
  'linear-gradient(180deg,#1a1430 0%,#5a3a5a 45%,#d88a6a 66%,#3a2a3a 67%,#120e18 100%)',
  'linear-gradient(180deg,#03050a 0%,#0a1020 100%)',
];
const FOG=['#6a4a54','#141a2c','#0a1230','#3a2a3a','#05080f'];
const Lights:React.FC<{c?:string,i?:number,from?:number[]}>=({c='#ffffff',i=1.2,from=[4,6,5]})=><><ambientLight intensity={0.35} color="#8fa8e8"/><directionalLight position={from as any} intensity={i} color={c}/></>;

const Shot:React.FC<{sc:number,L:number,t:number}>=({sc,L,t})=>{
  const k=ease(L/SC);
  if(sc===0){const rise=-0.6+3.2*ease(clamp((L-0.3)/5.2));
    return <>
      <SoftCam pos={mix([0.4,1.3,8],[0.2,1.15,6.6],k)} look={[0,1.45,-40]} fov={38}/><Lights c="#ffcf9a" i={1.0} from={[0,3,-10]}/>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,-100]} userData={{lintSkip:true}}><planeGeometry args={[600,240]}/><meshStandardMaterial color="#141a2e" roughness={0.25} metalness={0.6}/></mesh>
      {Array.from({length:26},(_,i)=>{const z=-120+i*4.6;const w=(1.5+i*0.12)*(0.5+0.5*Math.sin(t*1.7+i*1.3)*0.3+0.5);return <mesh key={i} rotation={[-Math.PI/2,0,0]} position={[Math.sin(i*2.1)*0.3,0.01,z]} userData={{lintSkip:true}}><planeGeometry args={[w,0.5+i*0.04]}/><meshBasicMaterial color="#f2b070" transparent opacity={0.5*clamp((rise+0.6)/1.5)*(1-i/30)} blending={THREE.AdditiveBlending} depthWrite={false}/></mesh>;})}
      <DawnSun at={[0,rise*5-1,-110]} s={9} t={t} power={0.6+0.4*clamp(rise/2)}/>
      <mesh position={[-2.6,0.245,-1.0]}><boxGeometry args={[2.6,0.5,1.6]}/><meshStandardMaterial color="#0c1020" roughness={0.9}/></mesh>
      <Sil at={[-2.3,0.49,-1.1]} rotY={Math.PI-0.15}/>
    </>;}
  if(sc===1){return <>
      <SoftCam pos={mix([0,1.6,10],[0,1.8,10],k)} look={mix([0,2.4,0],[0,6.0,0],k)} fov={44}/><Lights c="#ffd2b0" i={0.6} from={[0,8,-6]}/>
      <mesh rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><planeGeometry args={[80,80]}/><meshStandardMaterial color="#0b0d14" roughness={0.9}/></mesh>
      {Array.from({length:22},(_,i)=>{const x=-14+i*1.35+(Math.sin(i*7.3)*0.3);const h=1.6+Math.abs(Math.sin(i*3.1))*3.6+(i%5===2?1.6:0);const z=-4-Math.abs(Math.sin(i*1.7))*4;
        return <group key={i}><mesh position={[x,h/2,z]}><boxGeometry args={[1.1,h,1.1]}/><meshStandardMaterial color="#10131e" roughness={0.8}/></mesh>
          {Array.from({length:Math.floor(h*1.5)},(_,j)=>((i*13+j*7)%5===0)?<mesh key={j} position={[x+((j%3)-1)*0.3,0.6+j*0.62,z+0.556]}><planeGeometry args={[0.14,0.2]}/><meshBasicMaterial color="#f2c98a"/></mesh>:null)}</group>;})}
      <EclipseSun at={[0,9.6,-16]} s={2.8} t={t} power={0.7+0.3*k}/>
      <Sil at={[0.6,0,6.4]} rotY={Math.PI+0.1}/><Sil at={[-0.3,0,6.9]} rotY={Math.PI-0.1} kid c="#121828"/>
    </>;}
  if(sc===2){return <>
      <SoftCam pos={[0.8+Math.sin(L*0.08)*0.6,0.5,8-L*0.15]} look={[-0.4,3.4,-6]} fov={46}/><Lights c="#9fb8ff" i={0.5}/>
      <mesh rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><planeGeometry args={[80,80]}/><meshStandardMaterial color="#0d1424" roughness={1}/></mesh>
      {Array.from({length:60},(_,i)=>{const x=(Math.sin(i*12.9)*0.5)*16,z=2-Math.abs(Math.sin(i*4.1))*10;return <mesh key={i} position={[x,0.15,z]} rotation={[0,i,0.2*Math.sin(i+t*0.8)]}><coneGeometry args={[0.04,0.3+0.2*Math.abs(Math.sin(i)),4]}/><meshStandardMaterial color="#1a2a3a"/></mesh>;})}
      <GalaxyCore at={[-1.2,5.8,-9]} s={4.2} t={t} tilt={1.0} dot={2.6}/>
      <Sil at={[1.9,0,4.2]} rotY={Math.PI+0.35}/>
    </>;}
  if(sc===3){const walk=L*5;const z=3.2-L*0.45;return <>
      <SoftCam pos={mix([1.8,0.9,8.2],[0.6,1.1,7.0],k)} look={[0,1.8,-4]} fov={40}/><Lights c="#ffc49a" i={1.0} from={[0,2,-10]}/>
      <mesh rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><planeGeometry args={[100,100]}/><meshStandardMaterial color="#5a3e3e" roughness={1}/></mesh>
      {Array.from({length:6},(_,i)=><mesh key={i} position={[-20+i*8,0,-30-i*3]} scale={[6,2+i%3,4]} userData={{lintSkip:true}}><sphereGeometry args={[1,20,10,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#3a2a36" roughness={1}/></mesh>)}
      <HaloGate at={[0,2.3,-4]} s={2.2} t={t} power={0.5+0.5*k}/>
      <mesh position={[0,0.02,-4]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><ringGeometry args={[0.1,1.4,48]}/><meshBasicMaterial color="#8fd8ff" transparent opacity={0.12} blending={THREE.AdditiveBlending} depthWrite={false}/></mesh>
      <Sil at={[0.3,0,z]} rotY={Math.PI} walk={walk}/>
    </>;}
  return <>
      <SoftCam pos={[0,2.3,7.5-L*0.7]} look={[0,1.9,-12]} fov={42}/><Lights c="#9fc8ff" i={0.9}/>
      {[-1,1].map(q=><mesh key={'l'+q} rotation={[-Math.PI/2,0,0]} position={[q*0.9,0.01,-6]} userData={{lintSkip:true}}><planeGeometry args={[0.04,26]}/><meshBasicMaterial color="#6fb8e8"/></mesh>)}
      <mesh rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><planeGeometry args={[40,60]}/><meshStandardMaterial color="#0c111c" roughness={0.35} metalness={0.5}/></mesh>
      {[-1,1].map(q=>[0,1,2].map(j=><RackRow key={q+'_'+j} n={6} at={[q*1.6,0,-2-j*4.2]} rotY={q*Math.PI/2*-1} t={t} seed={j*3+(q>0?1:0)}/>))}
      <AzureCore at={[0,1.9,-15]} s={1.9} t={t} power={0.6+0.4*k}/>
      <Swarm at={[0,1.9,-15]} s={2.4} t={t} power={0.3*k}/>
      <Sil at={[0.45,0,1.8-L*0.35]} rotY={Math.PI} walk={L*4.5}/>
    </>;};
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const CAP=['夜明け','黒い太陽','名もない夜空','門','奥にいるもの'];

export const HeroCine:React.FC=()=>{
  const f=useCurrentFrame();const s=f/FPS;const sc=Math.min(4,Math.floor(s/SC));const L=s-sc*SC;
  const fade=Math.max(1-Math.min(1,L/0.6),sc<4?1-Math.min(1,(SC-L)/0.6):0);
  return <AbsoluteFill style={{background:'#000'}}>
    <AbsoluteFill style={{background:SKY[sc]}}/>
    <ThreeCanvas width={1920} height={1080} gl={{alpha:true,antialias:true,toneMapping:THREE.ACESFilmicToneMapping}} camera={{fov:40,position:[0,1,8],near:0.1,far:300}} style={{position:'absolute'}}>
      <fog attach="fog" args={[FOG[sc],10,[260,70,140,45,45][sc]]}/>
      <Shot sc={sc} L={L} t={s}/>
      {LINT&&<SceneLint s={s} tag={'3D'}/>}
    </ThreeCanvas>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 55%,rgba(0,0,0,0.55) 100%)'}}/>
    <AbsoluteFill style={{background:'#000',opacity:fade}}/>
    <div style={{position:'absolute',left:0,right:0,top:0,height:132,background:'#000'}}/>
    <div style={{position:'absolute',left:0,right:0,bottom:0,height:132,background:'#000'}}/>
    <TextRoot><div style={{position:'absolute',left:'6%',bottom:150,fontFamily:SERIF,fontWeight:600,fontSize:34,letterSpacing:6,color:'#e8e2d6',opacity:clamp((L-1.2)/0.8)*clamp((SC-0.8-L)/0.6)}}>{CAP[sc]}</div></TextRoot>
  </AbsoluteFill>;};
export const RootHeroCine=()=>(<>
  <Composition id="HeroCine" component={HeroCine} durationInFrames={HCINE_DUR} fps={30} width={1920} height={1080}/>
</>);
