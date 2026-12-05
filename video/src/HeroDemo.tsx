// AIの姿キット（HeroKit）の見本。約30秒。夜の空の上に3つずつ並べ、力（power）を少しずつ上げる
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {Sky} from './Pilot';
import {SoftCam,ramp} from './SoftKit';
import {DawnSun,AzureCore,EclipseSun,CrystalHeart,IcoCage,Tesseract,Swarm,GalaxyCore,LightHelix,HaloGate,Mandala,WaveSphere,TriCore,EdgeMonolith,ShardBloom} from './HeroKit';
import {TextRoot} from './TextFit';
import {SceneLint} from './SceneLint';

const FPS=30;const SC=6;export const HERO_DUR=5*SC*FPS;
const LINT=!!(getInputProps() as any).lint;
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
type H={C:React.FC<any>,name:string,p?:any};
export const HEROES:H[]=[
  {C:AzureCore,name:'蒼の核'},{C:DawnSun,name:'暁の光球'},{C:EclipseSun,name:'黒い太陽'},
  {C:CrystalHeart,name:'結晶の心臓'},{C:IcoCage,name:'二十面体のかご'},{C:Tesseract,name:'四次元の立方体'},
  {C:Swarm,name:'粒の群れ'},{C:GalaxyCore,name:'銀河の核'},{C:LightHelix,name:'光のらせん',p:{s:0.8}},
  {C:HaloGate,name:'光の門'},{C:Mandala,name:'光の曼荼羅'},{C:WaveSphere,name:'波の玉'},
  {C:TriCore,name:'三つの核'},{C:EdgeMonolith,name:'光るふちの石板',p:{s:0.85}},{C:ShardBloom,name:'開く結晶の花'},
];
const Lights=()=><><ambientLight intensity={0.55} color="#8fa8e8"/><directionalLight position={[4,6,5]} intensity={1.5}/><pointLight position={[-5,2,4]} intensity={30} color="#5f8cff"/></>;
const Label:React.FC<{x:string,children:any}>=({x,children})=><div style={{position:'absolute',left:x,top:'80%',transform:'translateX(-50%)',fontFamily:SANS,fontWeight:800,fontSize:40,color:'#e8f0ff',whiteSpace:'nowrap',textShadow:'0 2px 12px rgba(0,0,0,0.6)'}}>{children}</div>;

export const HeroDemo:React.FC=()=>{
  const f=useCurrentFrame();const s=f/FPS;const sc=Math.min(4,Math.floor(s/SC));const L=s-sc*SC;
  const cut=[1,2,3,4].map(i=>1-Math.min(1,Math.abs(s-i*SC)/0.2)).reduce((a,b)=>Math.max(a,b),0);
  const power=0.35+0.65*ramp(L,0.3,4.5);const z=9.6-0.6*ramp(L,0,SC);
  return <AbsoluteFill>
    <Sky/>
    <ThreeCanvas width={1920} height={1080} gl={{alpha:true,antialias:true,toneMapping:THREE.ACESFilmicToneMapping}} camera={{fov:40,position:[0,0.3,9.6],near:0.1,far:200}} style={{position:'absolute'}}>
      <SoftCam pos={[0,0.3,z]} look={[0,0.1,0]} fov={40}/><Lights/>
      {[0,1,2].map(k=>{const h=HEROES[sc*3+k];const C=h.C;return <C key={k} at={[(k-1)*3.4,0.35,0]} t={s} power={power} {...(h.p||{})}/>;})}
      {LINT&&<SceneLint s={s} tag={'3D'}/>}
    </ThreeCanvas>
    <AbsoluteFill style={{background:'#02040d',opacity:cut}}/>
    <TextRoot>{[0,1,2].map(k=><Label key={k} x={['19%','50%','81%'][k]}>{HEROES[sc*3+k].name}</Label>)}</TextRoot>
  </AbsoluteFill>;};

export const HeroClose:React.FC<{i:number}>=({i})=>{const h=HEROES[i];const C=h.C;
  return <AbsoluteFill><Sky/>
    <ThreeCanvas width={1920} height={1080} gl={{alpha:true,antialias:true,toneMapping:THREE.ACESFilmicToneMapping}} camera={{fov:40,position:[0,0,4.6],near:0.1,far:200}} style={{position:'absolute'}}>
      <SoftCam pos={[0,0.2,4.6]} look={[0,0,0]} fov={40}/><Lights/><C at={[0,0,0]} t={2} power={1} {...(h.p||{})}/>
    </ThreeCanvas>
    <TextRoot><div style={{position:'absolute',left:'3.5%',top:'4%',fontFamily:SANS,fontWeight:800,fontSize:40,color:'#e8f0ff'}}>{h.name}</div></TextRoot>
  </AbsoluteFill>;};
export const RootHero=()=>(<>
  {HEROES.map((_,i)=><Composition key={'c'+i} id={`HeroClose${i}`} component={HeroClose} defaultProps={{i}} durationInFrames={1} fps={30} width={1920} height={1080}/>)}
  <Composition id="HeroDemo" component={HeroDemo} durationInFrames={HERO_DUR} fps={30} width={1920} height={1080}/>
</>);
