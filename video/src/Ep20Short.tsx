// ep20 ショート（縦 1080×1920、約55秒）：本編の 1〜3行（商店街の12日）→ 27・28行（ラーメン114年・2700年）→ 32行（12日前に用意された言葉）→ 本編へ
import React from 'react';
import {AbsoluteFill,useCurrentFrame,Composition,Audio,Sequence,staticFile,interpolate} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {World,Over,LINES,START} from './Ep20Full';
import {BigLine,Line2Cards} from './Ep20Proto';
import {TextRoot} from './TextFit';
import {EP20_FULL} from './ep20dur';
(globalThis as any).__PORTRAIT_FOV=0.62;
const FPS=30;const SANS='"Hiragino Sans","Noto Sans CJK JP","Noto Sans JP",sans-serif';const RED='#d9423b',INK='#3b3f4a';
const SEG=[0,1,2,26,27,31];const PAD=0.2;
const SS:number[]=[];{let t=0;for(const i of SEG){SS.push(t);t+=EP20_FULL[i]+PAD;}}
const ENDCARD=3.2;const TOT=SS[SS.length-1]+EP20_FULL[SEG[SEG.length-1]]+PAD+ENDCARD;
const segAt=(t:number)=>{let k=0;for(let j=0;j<SS.length;j++)if(t>=SS[j])k=j;return k;};
const cl=(x:number,a:number[],b:number[])=>interpolate(x,a,b,{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
export const Ep20Short:React.FC=()=>{const f=useCurrentFrame();const t=f/FPS;const k=segAt(t);const L=SEG[k];
  const end=t>=TOT-ENDCARD;const src=end?START[SEG[SEG.length-1]]+EP20_FULL[SEG[SEG.length-1]]:START[L]+(t-SS[k]);
  const p=Math.max(0,Math.min(1,(src-START[L])/EP20_FULL[L]));
  const parts=LINES[L].split(/(?<=。)/).filter(x=>x.trim());const tot=parts.reduce((a,b)=>a+b.length,0);let acc=0,cur=parts[0];for(const q of parts){if(p>=acc/tot)cur=q;acc+=q.length;}
  return <AbsoluteFill style={{background:'#e9edf0'}}>
    <ThreeCanvas width={1080} height={1920} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.18}} camera={{fov:44,position:[0,2,8],near:0.05,far:140}}>
      <World s={src}/>
    </ThreeCanvas>
    <TextRoot>
      {/* 上の帯：題名（常に出す） */}
      <div style={{position:'absolute',top:'7%',left:'4%',right:'4%',textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:76,lineHeight:1.25,color:'#fff',WebkitTextStroke:'10px #1b1d22',paintOrder:'stroke fill'}}>
        超知能にとって<br/>あなたの1秒は<span style={{color:'#ff6b60'}}>12日</span></div>
      {!end&&L===1&&<Line2Cards s={src}/>}
      {!end&&L>2&&<div style={{position:'absolute',top:'5%',left:0,right:0,height:'100%'}}><Over s={src} L={L}/></div>}
      {!end&&<div style={{position:'absolute',top:'62%',left:'6%',right:'6%',textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:56,lineHeight:1.35,color:'#fff',WebkitTextStroke:'9px #111',paintOrder:'stroke fill'}}>{cur}</div>}
      {end&&<div style={{position:'absolute',top:'40%',left:'8%',right:'8%',textAlign:'center',opacity:cl(t,[TOT-ENDCARD,TOT-ENDCARD+0.4],[0,1]),padding:'40px 20px',borderRadius:24,background:'rgba(255,255,255,0.96)',fontFamily:SANS,fontWeight:900,fontSize:66,color:INK}}>
        12日かけて、超知能は<br/>何を考えているのか<div style={{fontSize:54,color:RED,marginTop:20}}>続きは本編で</div></div>}
    </TextRoot>
    {SEG.map((i,j)=><Sequence key={j} from={Math.round(SS[j]*FPS)} durationInFrames={Math.ceil((EP20_FULL[i]+0.1)*FPS)}><Audio src={staticFile(`z20/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    <Audio src={staticFile('z20/bgm.mp3')} volume={(fr)=>{const x=fr/FPS;return 0.16*Math.max(0,Math.min(1,(TOT-x)/1.5));}} endAt={Math.round(TOT*FPS)}/>
  </AbsoluteFill>;};
// サムネ（2560×1440）：左に大きな文字、右に温室の巨大な砂時計と止まった家族
import {SoftCam} from './SoftKit';
import {GreenThumb} from './Ep20Full';
export const Ep20Thumb:React.FC=()=><AbsoluteFill style={{background:'#e8efe8'}}>
  <ThreeCanvas width={2560} height={1440} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.18}} camera={{fov:40,position:[0,2,8],near:0.05,far:140}}>
    <SoftCam pos={[-0.9,0.85,6.6]} look={[0.2,1.45,0]} fov={44}/><GreenThumb/>
  </ThreeCanvas>
  <AbsoluteFill style={{background:'linear-gradient(90deg,rgba(255,255,255,0.92) 0%,rgba(255,255,255,0.75) 38%,rgba(255,255,255,0) 58%)'}}/>
  <div style={{position:'absolute',left:'5%',top:'16%',fontFamily:SANS,fontWeight:900,color:INK,lineHeight:1.15}}>
    <div style={{fontSize:96}}>あなたの1秒は</div>
    <div style={{fontSize:300,color:RED,letterSpacing:-6}}>12日</div>
    <div style={{fontSize:84,marginTop:10}}>超知能の時間</div></div>
</AbsoluteFill>;
export const RootEp20S=()=><>
  <Composition id="Ep20Short" component={Ep20Short} durationInFrames={Math.round(TOT*FPS)} fps={FPS} width={1080} height={1920}/>
  <Composition id="Ep20Thumb" component={Ep20Thumb} durationInFrames={1} fps={FPS} width={2560} height={1440}/>
</>;
