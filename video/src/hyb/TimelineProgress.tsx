// 年表の進行バー：西暦が数え上がり、節目に着くと点が灯って札が出る。
import React from 'react';
import {useCurrentFrame,useVideoConfig,interpolate} from 'remotion';
import {evolvePath} from '@remotion/paths';
import {z} from 'zod';
import {DS,SP,sp,ease,glass,glow,stagger} from './designSystem';

export const timelineSchema=z.object({
  min:z.number(), max:z.number(),                     // 端の年（小数可：2025.25 = 2025年4月）
  from:z.number(), to:z.number(),                     // 「今」の印が動く範囲
  moveAt:z.tuple([z.number(),z.number()]),            // 動く区間（コマ）
  milestones:z.array(z.object({at:z.number(),label:z.string(),sub:z.string().default(''),tone:z.enum(['amber','teal','red','dim']).default('amber')})),
  y:z.number().default(150), x0:z.number().default(300), x1:z.number().default(1620),
  nowLabel:z.string().default('今'),
});
const fmt=(v:number)=>{const y=Math.floor(v+1e-6);const m=Math.min(12,Math.max(1,Math.round((v-y)*12)+1));return `${y}年${m}月`;};

export const TimelineProgress:React.FC<z.infer<typeof timelineSchema>>=({min,max,from,to,moveAt,milestones,y=150,x0=300,x1=1620,nowLabel='今'})=>{
  const f=useCurrentFrame();const {fps}=useVideoConfig();
  const X=(v:number)=>x0+(x1-x0)*(v-min)/(max-min);
  const draw=ease(f,0,24);                                      // 線が伸びる
  const now=interpolate(f,moveAt as number[],[from,to],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:(t)=>1-Math.pow(1-t,3)});
  const nx=X(now);const tone=(t:string)=>t==='teal'?DS.teal:t==='red'?DS.red:t==='dim'?DS.dim:DS.amber;
  const W=x1-x0;const path=`M ${x0} ${y} L ${x1} ${y}`;const ev=evolvePath(draw,path);
  const pulse=0.5+0.5*Math.sin(f/9);
  return <div style={{position:'absolute',inset:0}}>
    <div style={{...glass({borderRadius:16}),position:'absolute',left:x0-70,top:y-120,width:W+140,height:240,opacity:ease(f,0,10)}}/>
    <svg width={1920} height={1080} style={{position:'absolute',left:0,top:0,overflow:'visible'}}>
      <path d={path} stroke="rgba(255,255,255,.22)" strokeWidth={6} strokeLinecap="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset}/>
      <path d={`M ${x0} ${y} L ${nx} ${y}`} stroke={DS.amber} strokeWidth={6} strokeLinecap="round" style={{filter:glow(DS.glowA,6)}} opacity={draw}/>
      {milestones.map((m,i)=>{const mx=X(m.at);const app=sp(f,fps,10+stagger(i,5),SP.pop);const reached=now>=m.at-1e-3;
        return <g key={i} opacity={app}>
          <circle cx={mx} cy={y} r={reached?11:8} fill={reached?tone(m.tone):'#24343c'} stroke={tone(m.tone)} strokeWidth={3} style={reached?{filter:glow(tone(m.tone),8)}:{}}/>
          {reached&&<circle cx={mx} cy={y} r={11+pulse*8} fill="none" stroke={tone(m.tone)} strokeWidth={2} opacity={0.5*(1-pulse)}/>}
        </g>;})}
      <g transform={`translate(${nx},${y})`} opacity={ease(f,moveAt[0]-8,moveAt[0])}>
        <polygon points="-10,-26 10,-26 0,-13" fill={DS.ink}/>
      </g>
    </svg>
    {milestones.map((m,i)=>{const mx=X(m.at);const app=sp(f,fps,14+stagger(i,5),SP.enter);
      const up=i%2===1;
      return <div key={i} style={{position:'absolute',left:mx,top:up?y-84:y+22,transform:`translate(-50%,${(1-app)*10}px)`,opacity:app,textAlign:'center',fontFamily:DS.sans,whiteSpace:'nowrap'}}>
        <div style={{fontSize:30,fontWeight:900,color:tone(m.tone)}}>{m.label}</div>
        {m.sub&&<div style={{fontSize:21,fontWeight:700,color:DS.sub}}>{m.sub}</div>}</div>;})}
    <div style={{position:'absolute',left:x0-54,top:y-112,fontFamily:DS.mono,fontWeight:700,fontSize:26,color:DS.ink,whiteSpace:'nowrap',opacity:ease(f,moveAt[0]-8,moveAt[0])}}>
      <span style={{fontFamily:DS.sans,fontWeight:900,fontSize:20,color:DS.amber,marginRight:8}}>{nowLabel}</span>{fmt(now)}</div>
  </div>;};
