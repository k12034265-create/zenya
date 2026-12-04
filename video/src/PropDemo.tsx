// 説明に使う小物の部品キット（PropKit）の見本。約30秒
// A 記号 → B 図解 → C 家の中 → D 登る・閉じこめる → E 地球儀とAIチップ
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftStage,SoftCam,ramp,RBox} from './SoftKit';
import {PROP,Chip,Flag,Bubble,Sun,Globe,Meter,Bars,Balance,Hourglass,CoinStack,BillStack,Display,Bed,RoundTable,TABLE_TOP,TV,FloorLamp,Rug,FlowerPot,Phone,Stairs,Ladder,Cage,Chain} from './PropKit';
import {Person} from './TownKit';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';

const FPS=30;const SC=6;export const PROP_DUR=5*SC*FPS;
const LINT=!!(getInputProps() as any).lint;
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const LABEL=['記号（国旗・吹き出し・太陽）','図解（メーター・棒グラフ・天秤・砂時計・お金）','家の中','登る・閉じこめる','地球儀とAIチップ'];
const CAMS:[number[],number[],number[],number[],number][]=[
  [[0.6,1.5,4.4],[0.2,1.4,3.8],[0,1.2,0],[0,1.2,0],42],
  [[0.8,1.5,3.6],[0.3,1.3,3.0],[0,0.45,0],[0,0.45,0],40],
  [[2.8,2.0,3.6],[2.1,1.7,3.0],[0,0.55,0],[-0.2,0.55,0],42],
  [[2.4,1.9,4.2],[1.8,1.7,3.7],[0,0.75,-0.3],[0,0.75,-0.3],42],
  [[1.3,1.2,2.4],[1.0,1.05,2.0],[0,0.4,0],[0,0.38,0],36],
];
const camAt=(sc:number,k:number)=>{const c=CAMS[sc];return {pos:mix(c[0],c[1],k),look:mix(c[2],c[3],k),fov:c[4]};};

const Scene:React.FC<{sc:number,t:number}>=({sc,t})=>{
  const L=t-sc*SC;
  if(sc===0)return <group>
    {(['jp','us','cn','eu','uk'] as const).map((k,i)=><Flag key={k} kind={k} at={[-1.6+i*0.8,0,-0.4]} t={t+i*0.7}/>)}
    <Bubble at={[-0.7,2.3,0.2]} tail={1} w={1.1} h={0.5}/>
    <Bubble at={[0.9,2.2,0.2]} tail={-1} w={0.9} h={0.45} color="#fdf1c8"/>
    <Sun at={[2.3,2.3,-1.5]} s={0.7} t={t}/>
  </group>;
  if(sc===1)return <group>
    <Meter at={[-1.3,0,0]} v={0.2+0.6*ramp(L,0.5,4)}/>
    <Bars at={[-0.3,0,0]} vals={[1,1.6,2.4,3.4]} hi={3} unit={0.2} grow={ramp(L,0.3,2.5)}/>
    <Balance at={[0.75,0,0]} tilt={ramp(L,1,3.5)} left={<CoinStack n={3}/>} right={<CoinStack n={9} seed={4}/>}/>
    <Hourglass at={[1.5,0,0.1]} k={ramp(L,0,6)}/>
    <BillStack at={[-0.75,0,0.55]} rotY={0.3} n={3}/>
    <CoinStack at={[-0.35,0,0.6]} n={7}/>
  </group>;
  if(sc===2)return <group>
    <Rug at={[0,0,0.2]}/>
    <Bed at={[-1.6,0,-0.4]}/>
    <RoundTable at={[0.3,0.012,0.3]}/>
    <Phone at={[0.2,0.012+TABLE_TOP,0.35]} rotY={0.4} screen="#cfe3f2"/>
    <FlowerPot at={[0.45,0.012+TABLE_TOP,0.15]} s={0.8} t={t}/>
    <TV at={[0.6,0,-1.0]}/>
    <FloorLamp at={[1.6,0,-0.6]}/>
  </group>;
  if(sc===3)return <group>
    <Stairs at={[-0.9,0,0.3]} n={5} hi={Math.min(4,Math.floor(ramp(L,0.5,5)*5))}/>
    <RBox w={0.8} h={1.7} d={0.2} r={0.03} at={[0.4,0,-0.33]} color="#e9e1d2"/>
    <Ladder at={[0.4,0,0.2]} n={6} lean={0.24}/>
    <Cage at={[1.5,0,-0.6]} r={0.42} h={0.9}><Person at={[0,0,0]} s={0.9} cloth={PROP.BLUE}/></Cage>
    {[[-1.6,0.9],[-0.3,0.9]].map(([x,z],i)=><RBox key={i} w={0.1} h={0.6} d={0.1} r={0.02} at={[x,0,z]} color={PROP.DARK}/>)}
    <Chain a={[-1.55,0.55,0.9]} b={[-0.35,0.55,0.9]} sag={0.18}/>
  </group>;
  return <group>
    <Globe at={[-0.3,0,0]} spin={t*0.4}/>
    <Chip at={[0.35,0,0.15]} rotY={-0.3} s={0.9}/>
  </group>;};

const World:React.FC<{s:number,only?:number}>=({s,only})=>{const sc=only??Math.min(4,Math.floor(s/SC));const k=only!==undefined?0.5:ramp(s-sc*SC,0,SC);const c=camAt(sc,k);
  const tt=only!==undefined?sc*SC+3:s;
  return <>
    <SoftCam pos={c.pos} look={c.look} fov={c.fov}/>
    <SoftStage><Scene sc={sc} t={tt}/></SoftStage>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
  </>;};

export const PropDemo:React.FC<{only?:number}>=({only})=>{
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
  ['AIチップ',()=><Chip rotY={0.3}/>,[0.45,0.5,0.6],[0,0.03,0],34],
  ['国旗',()=><><Flag kind="jp" at={[-0.45,0,0]} t={1}/><Flag kind="us" at={[0.45,0,0]} t={2}/></>,[0.4,1.2,3.6],[0.1,0.9,0],36],
  ['メーターと天秤',()=><><Meter at={[-0.45,0,0]} v={0.75}/><Balance at={[0.45,0,0]} tilt={0.6} left={<CoinStack n={2}/>} right={<CoinStack n={8}/>}/></>,[0.3,0.9,2.0],[0,0.55,0],36],
  ['砂時計とお金',()=><><Hourglass at={[-0.2,0,0]} k={0.45}/><BillStack at={[0.2,0,0.05]} n={3} rotY={-0.3}/><CoinStack at={[0.12,0,0.3]} n={6}/></>,[0.35,0.7,1.7],[0,0.25,0],34],
  ['家の中',()=><><Bed at={[-0.9,0,-0.3]}/><RoundTable at={[0.5,0,0.2]}/><FlowerPot at={[0.5,TABLE_TOP,0.2]} s={0.8}/><FloorLamp at={[1.2,0,-0.5]}/></>,[1.6,1.8,3.0],[0,0.5,0],40],
  ['地球儀',()=><Globe spin={1}/>,[0.6,0.9,2.0],[0,0.45,0],34],
];
export const PropClose:React.FC<{i:number}>=({i})=>{const c=CLOSE[i];
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
      <SoftCam pos={c[2]} look={c[3]} fov={c[4]}/><SoftStage>{c[1]()}</SoftStage>
    </ThreeCanvas>
    <TextRoot><div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(255,255,255,0.9)',fontFamily:SANS,fontWeight:700,fontSize:30,color:SOFT.INK,whiteSpace:'nowrap'}}>{c[0]}</div></TextRoot>
  </AbsoluteFill>;};
export const RootProp=()=>(<>
  {CLOSE.map((_,i)=><Composition key={'c'+i} id={`PropClose${i}`} component={PropClose} defaultProps={{i}} durationInFrames={1} fps={30} width={1920} height={1080}/>)}
  <Composition id="PropDemo" component={PropDemo} durationInFrames={PROP_DUR} fps={30} width={1920} height={1080}/>
  {[0,1,2,3,4].map(i=><Composition key={i} id={`PropPart${i}`} component={PropDemo} defaultProps={{only:i}} durationInFrames={PROP_DUR} fps={30} width={1920} height={1080}/>)}
</>);
