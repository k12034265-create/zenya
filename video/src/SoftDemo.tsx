// やわらかい粘土調キット（SoftKit）の見本。約20秒
// A 劇場のスクリーンに本物の写真 → B 壁の額縁に資料 → C 机で調べる（蛍光ペン・虫めがね） → D 年の札と「いま」
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftStage,SoftCam,TheaterScreen,WallFrame,Wall,DeskStudy,YearRow,yearLabels,Peg,RBox,Shade,DESK_TOP,ramp} from './SoftKit';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';

const FPS=30;export const SOFT_DUR=20*FPS;
const LINT=!!(getInputProps() as any).lint;
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';

// 場面ごとのカメラ（D は文字の札を重ねるのでカメラを止める）
const CAM_D={pos:[0,2.35,3.3],look:[0,DESK_TOP,0],fov:34};
const camAt=(s:number)=>{
  if(s<5)return {pos:mix([0,3.0,10.5],[0,2.7,8.4],ramp(s,0,5)),look:[0,1.9,0],fov:38};
  if(s<10)return {pos:mix([-1.4,1.45,5.4],[1.0,1.45,5.2],ramp(s,5,10)),look:mix([-0.6,1.25,0],[0.6,1.25,0],ramp(s,5,10)),fov:38};
  if(s<15)return {pos:mix([0.6,2.4,1.9],[0.3,2.0,1.35],ramp(s,10,15)),look:[0,DESK_TOP,0],fov:34};
  return CAM_D;};

const SUBS:[number,number,string][]=[
  [0.3,4.8,'本物の写真や映像は、3Dの中のスクリーンに映す。'],
  [5.2,9.8,'資料は、壁の額縁に入れて見せる。'],
  [10.2,14.8,'調べる場面は、机の上で。大事な行に線を引く。'],
  [15.2,19.6,'年の札を並べて、「いま」はここ。'],
];

const World:React.FC<{s:number}>=({s})=>{const c=camAt(s);
  return <>
    <SoftCam pos={c.pos} look={c.look} fov={c.fov}/>
    <SoftStage>
      {s<5&&<group>
        <TheaterScreen img="earth_night.jpg" open={ramp(s,0.6,2.6)} at={[0,0,0]}/>
      </group>}
      {s>=5&&s<10&&<group position={[0,0,0]}>
        <Wall/>
        <WallFrame img="ek/loom.jpg" at={[-1.1,1.65,0]} w={1.5} h={1.0}/>
        <WallFrame img="ek/canary.jpg" at={[1.2,1.65,0]} w={1.2} h={0.9}/>
        {/* 見ている人のコマ：床に立つ */}
        <Peg at={[-0.9,0,0.7]} color={SOFT.PEG[1]} s={1.4}/><Peg at={[1.35,0,0.8]} color={SOFT.PEG[3]} s={1.4}/>
      </group>}
      {s>=10&&s<15&&<DeskStudy hl={ramp(s,11.0,12.4)} hlLine={3} mx={ramp(s,12.6,14.6)}/>}
      {s>=15&&<group>
        <Shade w={4.2} d={1.4} at={[0,0,0]} h={DESK_TOP} o={0.26}/>
        <RBox w={4.2} h={0.06} d={1.4} r={0.02} at={[0,DESK_TOP-0.06,0]} color={SOFT.WOOD} shadow={false}/>
        {[[-1.9,-0.5],[1.9,-0.5],[-1.9,0.5],[1.9,0.5]].map(([x,z])=><RBox key={x+'_'+z} w={0.08} h={DESK_TOP-0.06} d={0.08} r={0.02} at={[x,0,z]} color={SOFT.WOOD2}/>)}
        <YearRow n={6} now={s<17.2?3:4}/>
      </group>}
    </SoftStage>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
  </>;};

export const SoftDemo:React.FC=()=>{
  const f=useCurrentFrame();const s=f/FPS;const sub=SUBS.find(([a,b])=>s>=a&&s<b);
  // 場面の切り替えは0.25秒の白い切り替え（物どうしを半透明で重ねない）
  const cut=[5,10,15].map(t=>1-Math.min(1,Math.abs(s-t)/0.18)).reduce((a,b)=>Math.max(a,b),0);
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:36,position:[0,2,8],near:0.05,far:120}}>
      <World s={s}/>
    </ThreeCanvas>
    <AbsoluteFill style={{background:SOFT.SKY,opacity:cut}}/>
    <TextRoot>
      {/* 左上の現在地の札（固定） */}
      <div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(255,255,255,0.9)',fontFamily:SANS,fontWeight:700,fontSize:30,color:SOFT.INK,whiteSpace:'nowrap'}}>部品の見本</div>
      {s>=5.2&&s<10&&<div style={{position:'absolute',right:'4%',top:'4%',fontFamily:SANS,fontSize:26,color:SOFT.INK,background:'rgba(255,255,255,0.85)',padding:'4px 12px',borderRadius:4,whiteSpace:'nowrap',opacity:ramp(s,5.4,5.8)}}>画像：パブリックドメイン（出典をここに書く）</div>}
      {s>=15.2&&yearLabels(['2022','2023','2024','2025','2026','2027'],s<17.2?3:4,CAM_D.pos,CAM_D.look,CAM_D.fov)}
      {sub&&<div style={{position:'absolute',left:'8%',right:'8%',bottom:'6%',textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#fff',WebkitTextStroke:'8px #000',paintOrder:'stroke fill' as any}}>{sub[2]}</div>}
      {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    </TextRoot>
  </AbsoluteFill>;};
