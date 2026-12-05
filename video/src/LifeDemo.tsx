// 暮らしと「閉じこめる・守る」の部品キット（LifeKit）の見本。約30秒
// A 居間と台所 → B 学校・病院・会議 → C 子どもの部屋 → D 閉じこめる・守る → E 工場と手
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftStage,SoftCam,ramp,RBox} from './SoftKit';
import {LIFE,PERSON_S,Sitter,Chair,CHAIR_SEAT,Sofa,SOFA_SEAT,DiningTable,DINING_TOP,Dish,Kitchen,Fridge,SchoolDesk,HospitalBed,MeetingTable,ATM,Teddy,Blocks,Ball,WallCalendar,JailCell,VaultDoor,GuardTower,WireFence,Handcuffs,Barricade,Conveyor,CONVEYOR_TOP,RobotArm,Hand,StandMirror} from './LifeKit';
import {Person,TOWN} from './TownKit';
import {EStop} from './StoryKit';
import {RoundTable,TABLE_TOP,Rug} from './PropKit';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';

const FPS=30;const SC=6;export const LIFE_DUR=5*SC*FPS;
const LINT=!!(getInputProps() as any).lint;
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const LABEL=['居間と台所','学校・病院・会議','子どもの部屋','閉じこめる・守る','工場と手'];
const CAMS:[number[],number[],number[],number[],number][]=[
  [[3.6,2.6,5.4],[2.8,2.3,4.8],[0,0.8,0],[0,0.8,0],42],
  [[3.8,3.0,6.2],[3.0,2.7,5.6],[0,0.7,0],[0,0.7,0],42],
  [[1.8,1.5,3.2],[1.4,1.3,2.8],[0,0.5,0],[0,0.5,0],40],
  [[4.5,3.4,8.5],[3.4,3.0,7.6],[0,1.3,0],[0,1.3,0],44],
  [[2.6,2.2,4.6],[2.0,2.0,4.1],[0,0.9,0],[0,0.9,0],42],
];
const camAt=(sc:number,k:number)=>{const c=CAMS[sc];return {pos:mix(c[0],c[1],k),look:mix(c[2],c[3],k),fov:c[4]};};
const P=PERSON_S;

const Scene:React.FC<{sc:number,t:number}>=({sc,t})=>{
  const L=t-sc*SC;
  if(sc===0)return <group>
    <Kitchen at={[-1.3,0,-1.8]}/>
    <Fridge at={[0.4,0,-1.8]} open={ramp(L,1.5,3)-ramp(L,4.2,5.4)}/>
    <Person at={[0.9,0,-1.0]} rotY={-2.4} s={P} cloth={TOWN.CLOTH[3]}/>
    <Sofa at={[-1.6,0,0.6]} rotY={0.5}/>
    <group position={[-1.6,0,0.6]} rotation={[0,0.5,0]}>
      <Sitter at={[-0.33,SOFA_SEAT,0.12]} cloth={TOWN.CLOTH[0]} hair={TOWN.HAIR[1]}/>
      <Sitter at={[0.33,SOFA_SEAT,0.12]} cloth={TOWN.CLOTH[5]} kid skin={TOWN.SKIN[1]}/>
    </group>
    <DiningTable at={[1.4,0,0.2]} rotY={-0.3-Math.PI/2}/>
    <group position={[1.4,0,0.2]} rotation={[0,-0.3-Math.PI/2,0]}>
      <Sitter at={[-0.3,CHAIR_SEAT,-0.56]} arm={1} cloth={TOWN.CLOTH[6]} hair={TOWN.HAIR[3]}/>
      <Sitter at={[0.3,CHAIR_SEAT,0.56]} rotY={Math.PI} arm={1} cloth={TOWN.CLOTH[4]} skin={TOWN.SKIN[2]}/>
      <Dish at={[-0.3,DINING_TOP,-0.15]}/><Dish at={[0.3,DINING_TOP,0.15]} food="#8cc47a"/>
    </group>
  </group>;
  if(sc===1)return <group>
    {[0,1,2].map(i=><group key={i} position={[-2.4+i*0.9,0,1.2]}><SchoolDesk/><Sitter at={[0,CHAIR_SEAT,-0.38]} kid arm={1} cloth={TOWN.CLOTH[i*2]} hair={TOWN.HAIR[i]} skin={TOWN.SKIN[i]}/></group>)}
    <HospitalBed at={[-2.0,0,-1.6]} rotY={0.3} raise={ramp(L,1,4)}/>
    <Person at={[-0.9,0,-1.3]} rotY={-1.2} s={P} cloth="#f7f5f0" pants="#cfe0e8"/>
    <MeetingTable at={[1.7,0,-0.6]} rotY={-0.25}/>
    <group position={[1.7,0,-0.6]} rotation={[0,-0.25,0]}>
      {[0,1,2].map(i=><Sitter key={i} at={[(i-1)*1.0,CHAIR_SEAT,-0.64]} arm={1} cloth={TOWN.CLOTH[i+1]} hair={TOWN.HAIR[i+1]} skin={TOWN.SKIN[(i+1)%4]}/>)}
      {[0,2].map(i=><Sitter key={'b'+i} at={[(i-1)*1.0,CHAIR_SEAT,0.64]} rotY={Math.PI} arm={1} cloth={TOWN.CLOTH[i+4]} skin={TOWN.SKIN[i]}/>)}
    </group>
    <ATM at={[0.2,0,1.6]} rotY={0.5}/>
    <Person at={[0.6,0,2.4]} rotY={Math.PI+0.5} s={P} cloth={TOWN.CLOTH[2]} bag/>
  </group>;
  if(sc===2){const fl=ramp(L,2,3.5);
    return <group>
    <RBox w={3.6} h={2.2} d={0.12} r={0.02} at={[0,0,-1.0]} color="#f3e7d6"/>
    <WallCalendar at={[0.8,1.05,-0.94]} torn={fl>=0.99?1:0} flip={fl} hi={12}/>
    <Rug at={[0,0,0.2]} w={2.4} d={1.6} color="#bfe0d6" edge="#8fc2b4"/>
    <Teddy at={[-0.6,0.012,0.1]} rotY={0.4} s={1.3}/>
    <Blocks at={[0.15,0.012,0.3]} n={4} seed={2}/><Blocks at={[0.42,0.012,0.15]} n={2} seed={5}/>
    <Ball at={[0.75+Math.max(0,1-L*0.4)*0.6,0.012,0.6]} spin={-L*2}/>
    <Person at={[-0.1,0.012,-0.35]} rotY={0.3} s={P} kid cloth={TOWN.CLOTH[5]} hair={TOWN.HAIR[2]} wave={0.4+0.4*Math.sin(t*3)}/>
  </group>;}
  if(sc===3)return <group>
    <JailCell at={[-2.6,0,0.4]} rotY={0.35} open={ramp(L,2,4.5)}><Person at={[0.3,0,0.1]} rotY={0.2} s={P} cloth="#e0703a" pants="#e0703a"/></JailCell>
    <VaultDoor at={[0.9,0,-1.6]} open={ramp(L,1.5,4.5)} spin={ramp(L,0.3,1.5)*4}/>
    <GuardTower at={[4.0,0,-2.4]} lamp={Math.sin(t*0.8)*0.7}/>
    <WireFence at={[3.4,0,0.4]} len={4} rotY={-0.5}/>
    <Barricade at={[0.6,0,2.2]} rotY={0.2} blink={Math.sin(t*6)>0}/>
    <RoundTable at={[-0.9,0,2.6]} r={0.35}/><Handcuffs at={[-0.9,TABLE_TOP,2.6]} rotY={0.4} s={1.6}/>
  </group>;
    return <group>
    <Conveyor at={[0,0,0]} len={4.4} t={t}/>
    {[0,1,2,3].map(i=>{const x=-2.0+((t*0.5+i*1.1)%4.2);return <RBox key={i} w={0.34} h={0.26} d={0.34} r={0.02} at={[x,CONVEYOR_TOP+0.003,0]} color="#c99560" shadow={false}/>;})}
    <RobotArm at={[0.3,0,-0.8]} rotY={-Math.PI/2} yaw={Math.sin(t*0.9)*0.4} a1={-0.1} a2={1.7+0.08*Math.sin(t*1.7)} grip={0.5+0.5*Math.sin(t*2)}/>
    <RoundTable at={[1.6,0,1.3]} r={0.32}/>
    <EStop at={[1.6,TABLE_TOP,1.3]} press={ramp(L,3.4,3.6)-ramp(L,4.4,4.7)}/>
    <Hand at={[1.639,TABLE_TOP+0.6-(ramp(L,2.6,3.4)-ramp(L,4.7,5.4))*0.16-(ramp(L,3.4,3.6)-ramp(L,4.4,4.7))*0.03,1.3]} rot={[Math.PI/2,0,0]} s={1.3}/>
    <StandMirror at={[-2.2,0,-1.3]} rotY={0.7}/>
    <Person at={[-1.6,0,-0.7]} rotY={-2.3} s={P} cloth={TOWN.CLOTH[4]}/>
  </group>;};

const World:React.FC<{s:number,only?:number}>=({s,only})=>{const sc=only??Math.min(4,Math.floor(s/SC));const k=only!==undefined?0.5:ramp(s-sc*SC,0,SC);const c=camAt(sc,k);
  const tt=only!==undefined?sc*SC+3:s;
  return <>
    <SoftCam pos={c.pos} look={c.look} fov={c.fov}/>
    <SoftStage><Scene sc={sc} t={tt}/></SoftStage>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
  </>;};

export const LifeDemo:React.FC<{only?:number}>=({only})=>{
  const f=useCurrentFrame();const s=f/FPS;const sc=only??Math.min(4,Math.floor(s/SC));
  const cut=only!==undefined?0:[1,2,3,4].map(i=>1-Math.min(1,Math.abs(s-i*SC)/0.18)).reduce((a,b)=>Math.max(a,b),0);
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
      <World s={s} only={only}/>
    </ThreeCanvas>
    <AbsoluteFill style={{background:SOFT.SKY,opacity:cut}}/>
    <TextRoot>
      <div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(255,255,255,0.9)',fontFamily:SANS,fontWeight:700,fontSize:30,color:SOFT.INK,whiteSpace:'nowrap'}}>部品の見本：{LABEL[sc]}</div>
      {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    </TextRoot>
  </AbsoluteFill>;};

const CLOSE:[string,()=>any,number[],number[],number][]=[
  ['ソファと座る人',()=><><Sofa/><Sitter at={[-0.33,SOFA_SEAT,0.12]} cloth={TOWN.CLOTH[0]}/><Sitter at={[0.33,SOFA_SEAT,0.12]} kid cloth={TOWN.CLOTH[5]}/></>,[1.6,1.4,2.8],[0,0.6,0],38],
  ['台所と冷蔵庫',()=><><Kitchen at={[-0.5,0,0]}/><Fridge at={[1.2,0,0]} open={0.6}/></>,[1.6,1.8,4.4],[0.2,1.0,0],40],
  ['病院のベッド',()=><HospitalBed raise={0.7} rotY={0.5}/>,[2.4,1.8,3.2],[0,0.7,0],40],
  ['ぬいぐるみと積み木',()=><><Teddy at={[-0.25,0,0]} rotY={0.3}/><Blocks at={[0.15,0,0.05]} n={4} seed={2}/><Ball at={[0.4,0,0.3]}/></>,[0.4,0.6,1.5],[0.05,0.2,0],34],
  ['鉄格子の部屋',()=><JailCell rotY={0.3} open={0.3}><Person at={[0.3,0,0.1]} s={P} cloth="#e0703a" pants="#e0703a"/></JailCell>,[2.6,2.2,5.0],[0,1.1,0],40],
  ['金庫の扉',()=><VaultDoor open={0.45} spin={0.5}/>,[2.2,1.8,4.6],[0.2,1.1,0],40],
  ['コンベアとロボットアーム',()=><><Conveyor len={3} t={1}/><RBox w={0.34} h={0.26} d={0.34} r={0.02} at={[0.2,CONVEYOR_TOP+0.003,0]} color="#c99560" shadow={false}/><RobotArm at={[0.9,0,-0.8]} rotY={-Math.PI/2} a1={-0.1} a2={1.7}/></>,[2.4,2.2,3.8],[0,0.9,-0.2],40],
  ['手と停止ボタン',()=><><EStop/><Hand at={[0.039,0.445,0]} rot={[Math.PI/2,0,0]} s={1.3}/><Handcuffs at={[0.4,0,0.1]} rotY={0.3} s={1.4}/></>,[0.5,0.6,1.2],[0.1,0.15,0],34],
];
export const LifeClose:React.FC<{i:number}>=({i})=>{const c=CLOSE[i];
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
      <SoftCam pos={c[2]} look={c[3]} fov={c[4]}/><SoftStage>{c[1]()}</SoftStage>
    </ThreeCanvas>
    <TextRoot><div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(255,255,255,0.9)',fontFamily:SANS,fontWeight:700,fontSize:30,color:SOFT.INK,whiteSpace:'nowrap'}}>{c[0]}</div></TextRoot>
  </AbsoluteFill>;};
const SitTest:React.FC<{v:number}>=({v})=>
  <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
      <SoftCam pos={v?[-3.4,0.7,0.5]:[1.3,1.0,2.4]} look={v?[-0.9,0.5,0.2]:[0,0.55,0.15]} fov={34}/><SoftStage><Sofa at={[-0.9,0,0]}/><Sitter at={[-1.23,SOFA_SEAT,0.12]} cloth={TOWN.CLOTH[0]}/><Sitter at={[-0.57,SOFA_SEAT,0.12]} kid cloth={TOWN.CLOTH[5]}/>
        <Chair at={[0.9,0,0]}/><Sitter at={[0.9,CHAIR_SEAT,0.02]} cloth={TOWN.CLOTH[3]}/></SoftStage>
    </ThreeCanvas>
  </AbsoluteFill>;
export const RootLife=()=>(<>
  {CLOSE.map((_,i)=><Composition key={'c'+i} id={`LifeClose${i}`} component={LifeClose} defaultProps={{i}} durationInFrames={1} fps={30} width={1920} height={1080}/>)}
  {[0,1].map(v=><Composition key={'s'+v} id={`SitTest${v}`} component={SitTest} defaultProps={{v}} durationInFrames={1} fps={30} width={1920} height={1080}/>)}
  <Composition id="LifeDemo" component={LifeDemo} durationInFrames={LIFE_DUR} fps={30} width={1920} height={1080}/>
</>);
