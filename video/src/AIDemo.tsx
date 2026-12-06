// AIを表す部品キット（AIKit）の見本。約30秒
// A 印 → B 中身 → C ふるまい → D たとえ → E 大きな知能と人々
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftStage,SoftCam,ramp} from './SoftKit';
import {Sparkle,FloatOrb,Monolith,ChipCube,Crystal,BrainCircuit,NodeGraph,LayerStack,TokenStream,ThoughtChain,CopyGrid,Cursor3D,ChatWindow,ChatBubble3D,LensEye,Gears,PuzzleFit,FastForward,GlobeNet,GrowthTree} from './AIKit';
import {PERSON_S} from './LifeKit';
import {Person,Crowd,TOWN} from './TownKit';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';

const FPS=30;const SC=6;export const AI_DUR=5*SC*FPS;
const LINT=!!(getInputProps() as any).lint;
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const LABEL=['印','中身','ふるまい','たとえ','大きな知能と人々'];
const CAMS:[number[],number[],number[],number[],number][]=[
  [[3.2,2.2,5.2],[2.5,2.0,4.7],[0,0.9,0],[0,0.9,0],42],
  [[3.2,2.4,5.2],[2.5,2.1,4.7],[0,0.8,0],[0,0.8,0],42],
  [[3.2,2.2,5.2],[2.5,2.0,4.7],[0,0.8,0],[0,0.8,0],42],
  [[3.0,2.2,4.8],[2.4,2.0,4.3],[0,0.6,0],[0,0.6,0],42],
  [[3.8,2.6,6.8],[3.0,2.2,6.2],[0,1.5,-0.4],[0,1.8,-0.4],46],
];
const camAt=(sc:number,k:number)=>{const c=CAMS[sc];return {pos:mix(c[0],c[1],k),look:mix(c[2],c[3],k),fov:c[4]};};
const P=PERSON_S;

const Scene:React.FC<{sc:number,t:number}>=({sc,t})=>{
  const L=t-sc*SC;
  if(sc===0)return <group>
    <Sparkle at={[-0.2,1.6,-0.4]} t={t}/>
    <FloatOrb at={[0.9,0,-0.3]} t={t}/>
    <Monolith at={[-1.9,0,-1.2]} rotY={0.4} glow={ramp(L,0.5,3)}/>
    <ChipCube at={[-0.7,0,0.7]} rotY={0.3} t={t}/>
    <Crystal at={[1.4,0,1.0]} t={t}/>
    <Person at={[-1.1,0,1.5]} rotY={2.3} s={P} cloth={TOWN.CLOTH[2]}/>
  </group>;
  if(sc===1)return <group>
    <BrainCircuit at={[-1.7,0,0.2]} rotY={0.4} t={t}/>
    <NodeGraph at={[-0.3,1.5,-0.9]} t={t}/>
    <LayerStack at={[1.2,0,-0.8]} t={t}/>
    <TokenStream at={[0.2,0,0.9]} len={2.2} t={t}/>
    <ThoughtChain at={[-0.5,0,-2.0]} k={ramp(L,0.5,5)}/>
  </group>;
  if(sc===2)return <group>
    <ChatWindow at={[-1.2,0,-0.4]} rotY={0.35} shown={ramp(L,0.3,4)*5} t={t}/>
    <Person at={[-2.0,0,0.3]} rotY={2.28} s={P} cloth={TOWN.CLOTH[4]} hair={TOWN.HAIR[2]}/>
    <ChatBubble3D at={[0.3,1.7,-0.6]} t={t}/>
    <Cursor3D at={[0.75,1.1+0.05*Math.sin(t*2),0.2]} rotY={-0.3} click={Math.max(0,Math.sin(t*3))}/>
    <CopyGrid at={[0.9,0,-1.5]} rows={3} cols={3} shown={ramp(L,0.5,4.5)*9}/>
    <LensEye at={[1.3,0,1.3]} rotY={-0.4} look={Math.sin(t*0.9)*0.6}/>
  </group>;
  if(sc===3)return <group>
    <Gears at={[-1.5,0,-0.6]} rotY={0.3} t={t}/>
    <PuzzleFit at={[-0.3,0,0.9]} rotY={0.2} k={ramp(L,1,3.5)}/>
    <FastForward at={[0.8,0,0.8]} press={ramp(L,2,2.3)-ramp(L,3.2,3.6)} rate={ramp(L,2,2.5)}/>
    <GlobeNet at={[0.2,0,-1.0]} t={t} spin={t*0.2}/>
    <GrowthTree at={[1.5,0,-0.4]} k={ramp(L,0.5,4.5)}/>
  </group>;
  return <group>
    <FloatOrb at={[0,0,-1.8]} r={0.8} h={2.9} t={t} moons={false}/>
    <Crowd at={[0,0,1.0]} rotY={Math.PI} n={12} cols={6} gap={0.55} t={0} seed={4} s={P}/>
    <Sparkle at={[1.5,2.6,-1.0]} s={0.7} t={t} minis={false}/>
  </group>;};

const World:React.FC<{s:number,only?:number}>=({s,only})=>{const sc=only??Math.min(4,Math.floor(s/SC));const k=only!==undefined?0.5:ramp(s-sc*SC,0,SC);const c=camAt(sc,k);
  const tt=only!==undefined?sc*SC+3:s;
  return <>
    <SoftCam pos={c.pos} look={c.look} fov={c.fov}/>
    <SoftStage><Scene sc={sc} t={tt}/></SoftStage>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
  </>;};

export const AIDemo:React.FC<{only?:number}>=({only})=>{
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
  ['光る星の印・浮かぶ玉・黒い石板',()=><><Sparkle at={[-0.3,1.0,0]} t={1}/><FloatOrb at={[0.7,0,0]} h={0.8} r={0.26} t={1}/><Monolith at={[-1.4,0,-0.5]} h={1.8} rotY={0.4}/></>,[0.2,1.3,3.6],[-0.2,0.8,0],42],
  ['チップの箱・結晶・回路の脳',()=><><ChipCube at={[-0.8,0,0.2]} rotY={0.3} t={1}/><Crystal at={[0,0,0]} t={1}/><BrainCircuit at={[0.8,0,0]} rotY={-0.3} t={1}/></>,[0.1,1.2,2.6],[0,0.4,0],40],
  ['立体の網・層の積み重ね・言葉の流れ',()=><><NodeGraph at={[-0.8,1.0,-0.2]} t={1}/><LayerStack at={[0.6,0,-0.4]} t={1.2}/><TokenStream at={[0,0,0.7]} len={1.8} t={1}/></>,[0.3,1.5,3.4],[0,0.6,0],42],
  ['考えの鎖・増えるコピー',()=><><ThoughtChain at={[-0.2,0,0.6]} k={0.6}/><CopyGrid at={[0,0,-0.6]} rows={2} cols={5} shown={8.5}/></>,[0.4,1.4,3.0],[0,0.2,0],40],
  ['会話の画面・吹き出し・矢印',()=><><ChatWindow at={[-0.5,0,0]} rotY={0.2} shown={5} t={1}/><ChatBubble3D at={[0.55,1.45,0]} t={1} side={-1}/><Cursor3D at={[0.5,0.9,0.2]} rotY={-0.3}/></>,[0.4,1.2,3.0],[0,0.95,0],40],
  ['レンズの目・歯車',()=><><LensEye at={[-0.6,0,0.1]} rotY={0.4}/><Gears at={[0.5,0,-0.1]} rotY={-0.2} t={1}/></>,[0.1,0.9,2.4],[0,0.5,0],40],
  ['パズル・早送りボタン・つながる地球',()=><><PuzzleFit at={[-0.6,0,0.3]} k={0.6}/><FastForward at={[0.2,0,0.4]} rate={1}/><GlobeNet at={[0.9,0,-0.1]} t={1}/></>,[0.2,1.2,2.6],[0.1,0.3,0],40],
  ['伸びる枝・浮かぶ玉と人々',()=><><GrowthTree at={[-0.9,0,0]} k={1}/><FloatOrb at={[0.6,0,-0.6]} r={0.4} h={1.5} t={1} moons={false}/><Crowd at={[0.7,0,0.6]} n={6} cols={3} gap={0.42} seed={2} s={P}/></>,[0.6,2.6,4.6],[0,1.0,0],42],
];
export const AIClose:React.FC<{i:number}>=({i})=>{const c=CLOSE[i];
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
      <SoftCam pos={c[2]} look={c[3]} fov={c[4]}/><SoftStage>{c[1]()}</SoftStage>
    </ThreeCanvas>
    <TextRoot><div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(255,255,255,0.9)',fontFamily:SANS,fontWeight:700,fontSize:30,color:SOFT.INK,whiteSpace:'nowrap'}}>{c[0]}</div></TextRoot>
  </AbsoluteFill>;};
export const RootAI=()=>(<>
  {CLOSE.map((_,i)=><Composition key={'c'+i} id={`AIClose${i}`} component={AIClose} defaultProps={{i}} durationInFrames={1} fps={30} width={1920} height={1080}/>)}
  <Composition id="AIDemo" component={AIDemo} durationInFrames={AI_DUR} fps={30} width={1920} height={1080}/>
</>);
