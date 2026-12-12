// 3〜4枚のカードを順に光らせて、仕組みや判定を説明する。各カードに判定の印（当たり・早い・外れ）を付けられる。
import React from 'react';
import {useCurrentFrame,useVideoConfig} from 'remotion';
import {z} from 'zod';
import {DS,SP,sp,ease,glass,glow,stagger} from './designSystem';

export const stepSchema=z.object({
  title:z.string().default(''),
  steps:z.array(z.object({head:z.string(),body:z.string().default(''),mark:z.enum(['hit','early','miss','none']).default('none'),at:z.number()})).min(2).max(4),
  activeAt:z.array(z.number()).default([]),   // i番目のカードが「いま」になるコマ
  y:z.number().default(300),
});
const MARK={hit:{t:'当たり',c:DS.green},early:{t:'予言より早い',c:DS.amber},miss:{t:'外れ',c:DS.red},none:{t:'',c:DS.dim}};

export const StepMechanism:React.FC<z.infer<typeof stepSchema>>=({title='',steps,activeAt=[],y=300})=>{
  const f=useCurrentFrame();const {fps}=useVideoConfig();
  const n=steps.length,W=1680,gap=28,cw=(W-gap*(n-1))/n;
  let cur=-1;activeAt.forEach((a,i)=>{if(f>=a)cur=i;});
  // 最後のカードが光ってから1.5秒たったら、全部を明るく戻す（比べて読めるように）
  if(activeAt.length&&f>=activeAt[activeAt.length-1]+45)cur=-1;
  return <div style={{position:'absolute',inset:0}}>
    {title&&<div style={{position:'absolute',left:320,top:y-80,fontFamily:DS.sans,fontSize:34,fontWeight:900,color:DS.ink,opacity:ease(f,0,12),textShadow:'0 2px 10px rgba(0,0,0,.6)'}}>{title}</div>}
    {steps.map((s,i)=>{const a=sp(f,fps,s.at+stagger(i,0),SP.enter);const on=i===cur;const m=MARK[s.mark];const mk=sp(f,fps,s.at+12,SP.pop);
      return <div key={i} style={{...glass({padding:'26px 28px',borderColor:on?DS.amber:'rgba(255,255,255,.16)'}),position:'absolute',left:120+i*(cw+gap),top:y,width:cw,height:330,opacity:a*(cur>=0&&!on?0.55:1),transform:`translateY(${(1-a)*30}px) scale(${on?1.03:1})`,boxShadow:on?`0 0 0 2px ${DS.amber}55, 0 18px 40px rgba(0,0,0,.35)`:undefined}}>
        <div style={{fontFamily:DS.mono,fontSize:22,color:DS.dim,fontWeight:700}}>{String(i+1).padStart(2,'0')}</div>
        <div style={{fontSize:40,fontWeight:900,marginTop:8,lineHeight:1.25}}>{s.head}</div>
        {s.body&&<div style={{fontSize:24,fontWeight:700,color:DS.sub,marginTop:12,lineHeight:1.5}}>{s.body}</div>}
        {s.mark!=='none'&&<div style={{position:'absolute',left:28,bottom:24,fontSize:28,fontWeight:900,color:DS.deep0,background:m.c,padding:'4px 16px',borderRadius:8,opacity:mk,transform:`scale(${0.7+0.3*mk})`,transformOrigin:'left center',whiteSpace:'nowrap'}}>{m.t}</div>}
      </div>;})}
  </div>;};
