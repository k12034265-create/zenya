// IQの回（Bパターン）冒頭の試作。2色の図解キット＋答案用紙キット。声は public/iq/001.wav〜007.wav、長さは public/iq/dur.json
import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,getInputProps} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {MONO,MonoStage,MonoCam,MonoSub,ramp,clamp01} from './MonoKit';
import {Desk,Sheet,Pencil,ScorePanel,BigLine,Red,Pill,NoCard,projectScreen,DESK_TOP} from './IQKit';
import {TextRoot} from './TextFit';
import {Grain} from './LS';
import './zfonts';

const FPS=30;
const SANS='"ZenyaSans","Hiragino Sans","Noto Sans CJK JP",sans-serif';
export const LINES=[
  'IQ1万の超知能から見ると、人類最高の天才も、あなたも、点数は、ほぼ同じゼロです。',
  '見下すのではありません。笑うのでもありません。点数欄に、差を書くための桁が、足りないのです。',
  '作り話ではありません。世界で広く使われる大人用のIQテストは、点数が160で終わります。',
  'あなたが最後にIQテストを受けたとき、点数欄に書かれたのは、賢さではありません。同い年の人の中での、順位です。',
  'この点数欄を、4つの時間で見ます。1年後。3年後。10年後。そして、IQ1万の目。',
  '最後に、点数欄の隣にある、もう1つの欄を見ます。人類が一度も、採点してこなかった欄です。',
  '超知能の前夜。点数欄が、足りなくなる日の話です。',
];
let DUR:number[]=[7,8,8,9,7,8,4];
try{DUR=require('../public/iq/dur.json');}catch(e){}
const GAP=0.25;
const START=DUR.map((_,i)=>DUR.slice(0,i).reduce((a,b)=>a+b+GAP,0));
export const IQ_DUR=Math.ceil((START[6]+DUR[6]+0.6)*FPS);
const L=(i:number,off=0)=>START[i-1]+off; // i行目の頭から off 秒
const LINT=!!(getInputProps() as any).lint;

const lerp3=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k) as [number,number,number];
type Cam={pos:[number,number,number],look:[number,number,number]};
const beat=(s:number,a:number,b:number,p0:number[],p1:number[],l0:number[],l1:number[]):Cam=>{const k=clamp01((s-a)/(b-a));return {pos:lerp3(p0,p1,k),look:lerp3(l0,l1,k)};};

const PX=[-5.4,-1.8,1.8,5.4];
const camAt=(s:number):Cam=>{
  const e1=L(1,2.2),e1b=L(1,5.0),e2a=L(2,0),e2=L(2,4.6),e3=L(4),e4=L(4,3.8),e5=L(5),e5b=L(5,3.2),e5c=L(5,9.0),e6=L(6),e7=L(7);
  if(s<e1)return beat(s,0,e1,[-4.6,3.3,-0.6],[-4.9,2.9,-0.9],[-4.65,0.85,-1.5],[-4.65,0.85,-1.5]);
  if(s<e1b)return beat(s,e1,e1b,[-8.5,2.3,3.6],[-7.0,2.1,3.3],[-3.5,0.9,0],[-2.5,0.9,0]);
  if(s<e2a)return beat(s,e1b,e2a,[-3,6.5,7.5],[-1,6.2,7.0],[-1,0.8,0.3],[0,0.8,0.3]);
  if(s<e2)return beat(s,e2a,e2,[7,5.4,6.5],[4.2,5.2,6.2],[0,0.8,0.2],[-1.5,0.8,0.2]);
  if(s<e3)return beat(s,e2,e3,[-5.2,2.6,1.0],[-4.6,2.5,0.6],[-4.65,0.85,-1.3],[-4.65,0.85,-1.3]);
  if(s<e4)return beat(s,e3,e4,[-3.8,2.4,2.6],[-4.3,2.0,2.2],[-4.4,0.9,0.4],[-4.4,0.9,0.4]);
  if(s<e5)return beat(s,e4,e5,[-6.5,4.2,5.5],[-5.5,4.0,5.2],[-5.4,0.9,0.4],[-5.4,0.9,0.4]);
  if(s<e5b)return beat(s,e5,e5b,[-1,9.8,13.2],[-0.4,9.4,12.8],[0,0.8,0.6],[0,0.8,0.6]);
  if(s<e5c)return beat(s,e5b,e5c,[-6.4,4.6,6.2],[6.4,4.6,6.2],[-5.4,0.9,0.4],[5.4,0.9,0.4]); // 1年後→IQ1万へ、横にゆっくり進む（1方向）
  if(s<e6)return beat(s,e5c,e6,[6.4,4.6,6.2],[6.8,4.2,5.4],[5.4,0.9,0.4],[5.4,0.9,0.2]);
  if(s<e7)return beat(s,e6,e7,[2.5,4.2,3.2],[4.6,3.6,2.4],[5.0,0.9,0.0],[5.4,0.9,0.0]);
  return beat(s,e7,e7+5,[3.2,5.4,6.4],[1.6,5.8,6.8],[2.4,0.8,0.2],[0.6,0.8,0.2]);
};

const World:React.FC<{s:number}>=({s})=>{
  const c=camAt(s);
  const flip=ramp(s,L(6,0.8),L(6,2.4));
  const hot1=s<L(4)||(s>=L(4)&&false);
  return <>
    <MonoCam pos={c.pos} look={c.look} fov={36}/>
    <MonoStage size={80} fogNear={14} fogFar={46}>
      <Desk w={22} d={11}/>
      <Sheet p={[PX[0],DESK_TOP,0]} hot={hot1} filled={s>=L(1)&&s<L(2,4.6)}/>
      <Sheet p={[PX[1],DESK_TOP,0]}/>
      <Sheet p={[PX[2],DESK_TOP,0]}/>
      <Sheet p={[PX[3],DESK_TOP,0]} hot={s>=L(5,5.5)} flip={flip}/>
      <Pencil p={[-3.9,0,2.0]} rotY={0.3} len={3.0} r={0.11}/>
    </MonoStage>
  </>;};

// 字幕：。で区切って、文字数に比例して切り替える
const subFor=(s:number)=>{
  for(let i=0;i<7;i++){const a=START[i],b=a+DUR[i];if(s>=a&&s<b+GAP){
    const parts=LINES[i].split(/(?<=。)/).filter(x=>x);const tot=parts.reduce((x,p)=>x+p.length,0);let t=a;
    for(const p of parts){const d=DUR[i]*p.length/tot;if(s<t+d||p===parts[parts.length-1])return p.replace('。','');t+=d;}}}
  return '';};

const Bell:React.FC<{o:number,p:number}>=({o,p})=>{
  const W=1100,H=420,x0=410,y0=330;
  const pts:string[]=[];for(let i=0;i<=120;i++){const x=(i/120)*W;const z=(i/120-0.5)*6;const y=H*Math.exp(-z*z/2);pts.push(`${x0+x},${y0+H-y}`);}
  const mx=x0+W/2;
  return <div style={{position:'absolute',inset:0,opacity:o,background:'rgba(12,16,22,0.78)'}}>
    <svg width="1920" height="1080" style={{position:'absolute',left:0,top:0}}>
      <line x1={x0} y1={y0+H} x2={x0+W} y2={y0+H} stroke={MONO.LINE} strokeWidth="4"/>
      <polyline points={pts.join(' ')} fill="none" stroke={MONO.LIGHT} strokeWidth="6" strokeDasharray={`${3000*p} 3000`}/>
      <line x1={mx} y1={y0-10} x2={mx} y2={y0+H} stroke={MONO.RED} strokeWidth="6" opacity={ramp(p,0.6,0.9)}/>
    </svg>
    <div style={{position:'absolute',left:x0,top:110,fontFamily:SANS,fontWeight:800,fontSize:40,color:MONO.LIGHT,whiteSpace:'nowrap'}}>同じ年の人たちの、点数の分かれかた</div>
    <div style={{position:'absolute',left:mx-60,top:y0-80,fontFamily:SANS,fontWeight:900,fontSize:54,color:MONO.RED,whiteSpace:'nowrap',opacity:ramp(p,0.6,0.9)}}>100</div>
    <div style={{position:'absolute',left:x0,top:y0+H+20,fontFamily:SANS,fontWeight:700,fontSize:32,color:MONO.LIGHT,whiteSpace:'nowrap'}}>低い</div>
    <div style={{position:'absolute',left:x0+W-70,top:y0+H+20,fontFamily:SANS,fontWeight:700,fontSize:32,color:MONO.LIGHT,whiteSpace:'nowrap'}}>高い</div>
  </div>;};

export const IQOpen:React.FC=()=>{
  const f=useCurrentFrame();const s=f/FPS;
  const c=camAt(s);
  // 点数欄パネル
  const v1=10000*ramp(s,L(1,0.2),L(1,2.0));
  const panelO=(s<L(3)?1:0)+((s>=L(4)&&s<L(4,3.8))?1:0);
  const panel=s<L(2,4.6)?<ScorePanel value={v1} digits={5} o={panelO*ramp(s,0,0.15)}/>
    :s<L(3)?<ScorePanel value={10000} digits={3} overflow o={1}/>
    :s>=L(4)&&s<L(4,3.8)?<ScorePanel value={100} digits={3} o={1} label="あなたの答案"/>:null;
  // 3行目：明るい要項カード（暗→明）
  const l3=ramp(s,L(3),L(3,0.25))*(1-ramp(s,L(4)-0.05,L(4)+0.15));
  const l3b=ramp(s,L(3,4.6),L(3,5.0));
  const scaleP=ramp(s,L(3,5.2),L(3,7.0));
  // 4行目後半：釣鐘
  const bell=ramp(s,L(4,3.8),L(4,4.1))*(1-ramp(s,L(5)-0.05,L(5)+0.1));
  // 5行目：4枚の答案の下の札
  const labelsO=ramp(s,L(5,0.2),L(5,0.6))*(1-ramp(s,L(6),L(6,0.4)));
  const labs=['1年後','3年後','10年後','IQ1万の目'];
  // 7行目：タイトル
  const titleO=ramp(s,L(7),L(7,0.4));
  const sub=subFor(s);
  return <AbsoluteFill style={{background:MONO.BG}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:36,position:[0,6,9],near:0.05,far:120}}>
      <World s={s}/>
    </ThreeCanvas>
    {DUR.map((d,i)=><Sequence key={i} from={Math.round(START[i]*FPS)} durationInFrames={Math.ceil((d+GAP)*FPS)}><Audio src={staticFile(`iq/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    <TextRoot>
      {panel}
      {/* 1行目：大きな見出し（答え） */}
      {s>=L(1,2.2)&&s<L(2)&&<BigLine y={190} o={ramp(s,L(1,2.2),L(1,2.5))}>IQ <Red>10000</Red> → 人類の点数 ほぼ <Red>0</Red></BigLine>}
      {/* 2行目：否定の札2枚 */}
      {s>=L(2,0.4)&&s<L(2,4.6)&&<NoCard text="見下す" x={200} y={230} o={ramp(s,L(2,0.4),L(2,0.6))}/>}
      {s>=L(2,2.4)&&s<L(2,4.6)&&<NoCard text="笑う" x={1180} y={230} o={ramp(s,L(2,2.4),L(2,2.6))}/>}
      {/* 3行目：事実の札 */}
      {l3>0&&<div style={{position:'absolute',inset:0,background:'#e6eaf0',opacity:l3}}>
        <div style={{position:'absolute',left:300,top:150,width:1320,height:560,background:'#fff',borderRadius:18,boxShadow:'0 6px 0 #c4ccd8',opacity:1-l3b}}>
          {[0,1,2,3,4].map(i=><div key={i} style={{position:'absolute',left:60,top:60+i*34,width:[520,640,400,580,460][i],height:16,background:'#aab3c2',borderRadius:6}}/>)}
          <div style={{position:'absolute',left:60,top:290,fontFamily:SANS,fontWeight:900,fontSize:64,color:'#1c2430',whiteSpace:'nowrap'}}>ウェクスラー成人知能検査 第4版</div>
          <div style={{position:'absolute',left:60,top:390,fontFamily:SANS,fontWeight:900,fontSize:84,color:'#1c2430',whiteSpace:'nowrap'}}>全検査IQ　40 〜 <span style={{color:MONO.RED}}>160</span></div>
        </div>
        <div style={{position:'absolute',left:300,top:120,opacity:1-l3b}}><Pill text="FACT　検査の設計上の範囲" x={0} y={0}/></div>
        {l3b>0&&<div style={{position:'absolute',inset:0,opacity:l3b}}>
          <div style={{position:'absolute',left:260,top:430,width:1400,height:12,background:'#c4ccd8'}}/>
          <div style={{position:'absolute',left:260,top:430,width:1400*scaleP*(120/160)+0,height:12,background:'#223'}}/>
          <div style={{position:'absolute',left:260,top:380,fontFamily:SANS,fontWeight:900,fontSize:48,color:'#1c2430',whiteSpace:'nowrap'}}>40</div>
          <div style={{position:'absolute',left:260+1400*0.75-22,top:380,fontFamily:SANS,fontWeight:900,fontSize:48,color:MONO.RED,whiteSpace:'nowrap',opacity:ramp(scaleP,0.9,1)}}>160</div>
          <div style={{position:'absolute',left:260+1400*0.75-6,top:340,width:12,height:200,background:MONO.RED,opacity:ramp(scaleP,0.9,1)}}/>
          <div style={{position:'absolute',left:260+1400*0.75+50,top:560,fontFamily:SANS,fontWeight:900,fontSize:60,color:'#1c2430',whiteSpace:'nowrap',opacity:ramp(scaleP,0.95,1)}}>ここで、物差しが終わる</div>
        </div>}
      </div>}
      {bell>0&&<Bell o={bell} p={ramp(s,L(4,4.0),L(4,6.2))}/>}
      {labelsO>0&&labs.map((t,i)=>{const [x,y]=projectScreen(c.pos,c.look,36,[PX[i],DESK_TOP,2.9]);
        return <div key={i} style={{position:'absolute',left:Math.max(120,Math.min(1800,x)),top:Math.min(y,870),transform:'translate(-50%,0)',opacity:labelsO,fontFamily:SANS,fontWeight:900,fontSize:60,color:i===3?MONO.RED:'#fff',WebkitTextStroke:'8px #000',paintOrder:'stroke fill' as any,whiteSpace:'nowrap'}}>{t}</div>;})}
      {s>=L(6,2.6)&&s<L(7)&&<div style={{position:'absolute',left:150,top:300,opacity:ramp(s,L(6,2.6),L(6,3.0)),fontFamily:SANS,fontWeight:900,fontSize:52,color:MONO.RED,WebkitTextStroke:'8px #000',paintOrder:'stroke fill' as any,whiteSpace:'nowrap'}}>採点されたことのない欄</div>}
      {titleO>0&&<div style={{position:'absolute',inset:0,background:`rgba(8,11,16,${0.8*titleO})`,opacity:1}}>
        <div style={{position:'absolute',left:0,right:0,top:330,textAlign:'center',opacity:titleO,fontFamily:SANS,fontWeight:900,fontSize:86,color:'#fff',lineHeight:1.3,whiteSpace:'nowrap'}}>IQ1万の超知能に、</div>
        <div style={{position:'absolute',left:0,right:0,top:440,textAlign:'center',opacity:titleO,fontFamily:SANS,fontWeight:900,fontSize:86,color:'#fff',lineHeight:1.3,whiteSpace:'nowrap'}}>人類の頭はどう見えるのか</div>
        <div style={{position:'absolute',left:0,right:0,top:590,textAlign:'center',opacity:titleO,fontFamily:SANS,fontWeight:900,fontSize:62,color:MONO.RED,whiteSpace:'nowrap'}}>【点数欄が足りない】</div>
      </div>}
      {sub&&s<L(7)+DUR[6]&&<MonoSub text={sub}/>}
    </TextRoot>
    <Grain f={f}/>
  </AbsoluteFill>;};
