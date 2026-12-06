// 人の顔の案を並べて比べる見本（近く・ふつうの距離）
import React from 'react';
import {AbsoluteFill,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftStage,SoftCam} from './SoftKit';
import {Person,TOWN,FaceKind,HairStyle} from './TownKit';
import {PERSON_S,Sitter,Chair,CHAIR_SEAT} from './LifeKit';
import {TextRoot} from './TextFit';
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const K:FaceKind[]=['smile','happy','open','flat','wink'];
const NAME=['目と口','にっこり','口をあけて笑う','まじめ','ウインク'];
const GAP=0.7;const NEARFOV=0;
const X=(i:number)=>(i-(K.length-1)/2)*GAP;
const V:{[k:string]:{pos:number[],look:number[],fov:number}}={
  near:{pos:[0,1.35,3.6],look:[0,1.25,0],fov:40},
  far:{pos:[1.5,2.3,6.8],look:[0,0.9,0],fov:40},
};
export const FaceDemo:React.FC<{v:string}>=({v})=>{const c=V[v];
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
      <SoftCam pos={c.pos} look={c.look} fov={c.fov}/>
      <SoftStage>{K.map((k,i)=><Person key={i} at={[X(i),0,0]} rotY={v==='far'?0.15:0} s={PERSON_S} face={k} cloth={TOWN.CLOTH[i%TOWN.CLOTH.length]} skin={TOWN.SKIN[i%TOWN.SKIN.length]} hair={TOWN.HAIR[i%TOWN.HAIR.length]} kid={false}/>)}</SoftStage>
    </ThreeCanvas>
    <TextRoot>{v==='near'&&K.map((_,i)=><div key={i} style={{position:'absolute',left:`${50+(i-2)*15.0}%`,top:'84%',transform:'translateX(-50%)',padding:'4px 10px',borderRadius:6,background:'rgba(255,255,255,0.92)',fontFamily:SANS,fontWeight:700,fontSize:24,color:SOFT.INK,whiteSpace:'nowrap'}}>{NAME[i]}</div>)}
      <div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(255,255,255,0.9)',fontFamily:SANS,fontWeight:700,fontSize:30,color:SOFT.INK}}>{v==='near'?'顔の案（近く）':'顔の案（ふつうの距離・左から同じ順）'}</div></TextRoot>
  </AbsoluteFill>;};
export const FaceSit:React.FC<{side:boolean}>=({side})=><AbsoluteFill style={{background:SOFT.SKY}}><ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}><SoftCam pos={side?[3.2,1.1,0]:[0,1.1,3.2]} look={[0,0.7,0]} fov={40}/><SoftStage>{K.map((k,i)=><group key={i} position={side?[0,0,(i-2)*0.9]:[(i-2)*0.9,0,0]}><Chair at={[0,0,-0.05]}/><Sitter at={[0,CHAIR_SEAT,0]} face={k} cloth={TOWN.CLOTH[i+1]} skin={TOWN.SKIN[i%3]} hair={TOWN.HAIR[i]}/></group>)}</SoftStage></ThreeCanvas></AbsoluteFill>;
const W:{h:HairStyle,c:string,sk?:string,f:FaceKind,hc:string,skin:string}[]=[
  {h:'bob',c:'#f2b5c4',sk:'#6f86c6',f:'smile',hc:TOWN.HAIR[0],skin:TOWN.SKIN[0]},
  {h:'long',c:'#ece7dc',sk:'#c98aa8',f:'happy',hc:TOWN.HAIR[1],skin:TOWN.SKIN[0]},
  {h:'pony',c:'#8fc7e6',sk:'#e9e4da',f:'open',hc:TOWN.HAIR[0],skin:TOWN.SKIN[1]},
  {h:'bun',c:'#f6d77a',f:'wink',hc:TOWN.HAIR[2],skin:TOWN.SKIN[0]},
  {h:'long',c:'#b79be0',sk:'#3f4a66',f:'smile',hc:TOWN.HAIR[0],skin:TOWN.SKIN[1]},
];
export const Women:React.FC<{v:string}>=({v})=>{const cam=v==='near'?{pos:[0,1.35,3.6],look:[0,1.2,0]}:v==='back'?{pos:[1.4,1.6,-3.4],look:[0,1.0,0]}:v==='side'?{pos:[3.6,1.3,0.4],look:[0,1.0,0]}:{pos:[0,1.15,3.4],look:[0,0.75,0]};
  return <AbsoluteFill style={{background:SOFT.SKY}}><ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}><SoftCam pos={cam.pos} look={cam.look} fov={40}/><SoftStage>
    {W.map((w,i)=>v==='sit'?<group key={i} position={[(i-2)*0.75,0,0]}><Chair at={[0,0,-0.05]}/><Sitter at={[0,CHAIR_SEAT,0]} face={w.f} cloth={w.c} skin={w.skin} hair={w.hc} hairStyle={w.h} skirt={w.sk} pants={w.sk?w.skin:'#3b4252'}/></group>
      :<Person key={i} at={v==='side'?[0,0,(i-2)*0.75]:[(i-2)*0.7,0,0]} rotY={v==='side'?Math.PI/2:0} s={PERSON_S} face={w.f} cloth={w.c} skin={w.skin} hair={w.hc} hairStyle={w.h} skirt={w.sk} pants={w.sk?w.skin:'#3b4252'}/>)}
  </SoftStage></ThreeCanvas></AbsoluteFill>;};
const AG:any[]=[
  {kid:true,hairStyle:'twin',skirt:'#e88ab0',cloth:'#f6d77a',face:'open',hair:TOWN.HAIR[0]},
  {kid:true,cloth:'#6fb3d2',face:'happy',hair:TOWN.HAIR[1]},
  {kid:true,hairStyle:'bob',cloth:'#7cc47f',face:'smile',hair:TOWN.HAIR[0]},
  {old:true,hairStyle:'bald',cloth:'#9a8a70',face:'smile'},
  {old:true,hairStyle:'bun',cloth:'#b79be0',skirt:'#5a5f78',face:'happy'},
  {old:true,cloth:'#6f86a0',face:'flat',cane:false},
];
export const Ages:React.FC<{v:string}>=({v})=>{const cam=v==='near'?{pos:[0,1.15,3.6],look:[0,0.95,0]}:v==='side'?{pos:[3.6,1.1,0.2],look:[0,0.8,0]}:{pos:[1.6,1.8,4.8],look:[0,0.7,0]};
  return <AbsoluteFill style={{background:SOFT.SKY}}><ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}><SoftCam pos={cam.pos} look={cam.look} fov={40}/><SoftStage>
    {AG.map((a,i)=><Person key={i} at={v==='side'?[0,0,(i-2.5)*0.65]:[(i-2.5)*0.65,0,0]} rotY={0} s={PERSON_S} skin={TOWN.SKIN[i%2]} pants={a.skirt?TOWN.SKIN[i%2]:'#3b4252'} {...a}/>)}
  </SoftStage></ThreeCanvas></AbsoluteFill>;};
export const RootFace=()=>(<>
  <Composition id="FaceNear" component={FaceDemo} defaultProps={{v:'near'}} durationInFrames={1} fps={30} width={1920} height={1080}/>
  <Composition id="FaceFar" component={FaceDemo} defaultProps={{v:'far'}} durationInFrames={1} fps={30} width={1920} height={1080}/>
  <Composition id="FaceSitFront" component={FaceSit} defaultProps={{side:false}} durationInFrames={1} fps={30} width={1920} height={1080}/>
  <Composition id="FaceSitSide" component={FaceSit} defaultProps={{side:true}} durationInFrames={1} fps={30} width={1920} height={1080}/>
  <Composition id="Women-near" component={Women} defaultProps={{v:'near'}} durationInFrames={1} fps={30} width={1920} height={1080}/>
  <Composition id="Women-side" component={Women} defaultProps={{v:'side'}} durationInFrames={1} fps={30} width={1920} height={1080}/>
  <Composition id="Women-back" component={Women} defaultProps={{v:'back'}} durationInFrames={1} fps={30} width={1920} height={1080}/>
  <Composition id="Women-sit" component={Women} defaultProps={{v:'sit'}} durationInFrames={1} fps={30} width={1920} height={1080}/>
  <Composition id="Ages-near" component={Ages} defaultProps={{v:'near'}} durationInFrames={1} fps={30} width={1920} height={1080}/>
  <Composition id="Ages-side" component={Ages} defaultProps={{v:'side'}} durationInFrames={1} fps={30} width={1920} height={1080}/>
  <Composition id="Ages-far" component={Ages} defaultProps={{v:'far'}} durationInFrames={1} fps={30} width={1920} height={1080}/>
</>);
