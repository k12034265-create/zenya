import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,interpolate,OffthreadVideo} from 'remotion';
import scenes from './scenes5.json';
import {GAP,frames,SANS,SERIF} from './Pilot';
import {C} from './E3Kit';
import {SceneE5} from './E5';
const ROWS=[10,12,13,14,15,17,18,19];
const L=ROWS.map(i=>(scenes as any[]).find(s=>s.i===i));
const starts:number[]=[];{let at=0;for(const s of L){starts.push(at);at+=frames(s.dur)+8;}}
const END=90;export const totalS5=starts[starts.length-1]+frames(L[L.length-1].dur)+8+END;
const Sub:React.FC<{text:string;dur:number}>=({text,dur})=>{const f=useCurrentFrame();const p=text.split(/(?<=[。、])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=22)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=p.reduce((a,x)=>a+x.length,0);const tf=frames(dur);let acc=0,show=p[p.length-1];for(const x of p){acc+=x.length;if(f<acc/tot*tf){show=x;break;}}
  return <div style={{position:'absolute',left:40,right:40,top:1260,textAlign:'center',fontFamily:SERIF,fontWeight:900,fontSize:72,lineHeight:1.35,color:'#fff',textShadow:'0 0 6px #000,3px 3px 0 #0b1530,-3px 3px 0 #0b1530,3px -3px 0 #0b1530,-3px -3px 0 #0b1530'}}>{show}</div>;};
export const Short5:React.FC=()=>{const f=useCurrentFrame();const te=totalS5-END;
  return <AbsoluteFill style={{background:'#0e1424'}}>
    <div style={{position:'absolute',top:170,left:0,right:0,textAlign:'center',fontFamily:SERIF,fontWeight:900,fontSize:92,lineHeight:1.25,color:'#fff'}}>判決は<br/><span style={{color:'#ff5a4e'}}>朝ごはん</span>で決まる？</div>
    <div style={{position:'absolute',top:470,left:0,right:0,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:38,color:'#9fb3cf'}}>実際の研究データ</div>
    <div style={{position:'absolute',top:560,left:0,width:1080,height:608,overflow:'hidden'}}><OffthreadVideo src={staticFile('e5/short_src.mp4')} muted style={{width:1080,height:608}}/></div>
    {L.map((s:any,k:number)=><Sequence key={'a'+s.i} from={starts[k]} durationInFrames={frames(s.dur)+8}><Sub text={s.text} dur={s.dur}/><Audio src={staticFile(`e5/${String(s.i).padStart(3,'0')}.wav`)}/></Sequence>)}
    <AbsoluteFill style={{background:`rgba(14,20,36,${interpolate(f,[te,te+10],[0,0.92],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})})`}}/>
    {f>=te&&<div style={{position:'absolute',top:700,left:0,right:0,textAlign:'center',fontFamily:SERIF,fontWeight:900,color:'#fff',fontSize:70,lineHeight:1.4,opacity:interpolate(f,[te+4,te+14],[0,1],{extrapolateRight:'clamp'})}}>じゃあ、AIに裁かせたら？<br/><span style={{fontSize:52,color:'#ffd66b'}}>続きは本編<br/>「もしもAIが人類を裁いたら？」</span></div>}
  </AbsoluteFill>;};

export const ShortSrc5:React.FC=()=><AbsoluteFill style={{background:'#fff'}}>{L.map((s:any,k:number)=><Sequence key={s.i} from={starts[k]} durationInFrames={frames(s.dur)+8+(k===L.length-1?END:0)}><SceneE5 s={s} g0={starts[k]}/></Sequence>)}</AbsoluteFill>;
