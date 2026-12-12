// 大きさ・速さの差を2本（3本まで）の棒と数字で見せる。数字は数え上がり、差の札が後から出る。
// 値はマイナスも可（体感+20% と 実測−19% のように、真ん中の線から左右へ伸びる）。
import React from 'react';
import {useCurrentFrame,useVideoConfig,interpolate} from 'remotion';
import {z} from 'zod';
import {DS,SP,sp,ease,glass,glow,stagger,drift} from './designSystem';

export const scaleSchema=z.object({
  title:z.string(), unit:z.string().default(''), signed:z.boolean().default(false),
  rows:z.array(z.object({label:z.string(),sub:z.string().default(''),value:z.number(),tone:z.enum(['amber','teal','red','green','dim']),at:z.number(),fmt:z.string().optional()})).max(3),
  max:z.number(),                         // 棒の端の値
  note:z.object({text:z.string(),at:z.number()}).optional(),
  source:z.string().default(''),
  x:z.number().default(260), y:z.number().default(250), w:z.number().default(1400),
});
const tc=(t:string)=>t==='teal'?DS.teal:t==='red'?DS.red:t==='green'?DS.green:t==='dim'?DS.dim:DS.amber;

export const ScaleComparison:React.FC<z.infer<typeof scaleSchema>>=({title,unit='',signed=false,rows,max,note,source='',x=260,y=250,w=1400})=>{
  const f=useCurrentFrame();const {fps}=useVideoConfig();
  const LW=360,BW=w-LW-120;const mid=signed?BW/2:0;const scale=(signed?BW/2:BW)/max;
  return <div style={{...glass({padding:'34px 50px 30px'}),position:'absolute',left:x,top:y,width:w,opacity:ease(f,0,12),transform:`translateY(${(1-ease(f,0,14))*16}px)`}}>
    <div style={{fontSize:32,fontWeight:900,color:DS.sub}}>{title}</div>
    <div style={{position:'relative',marginTop:24}}>
      {signed&&<div style={{position:'absolute',left:LW+mid,top:-6,bottom:-6,width:2,background:'rgba(255,255,255,.35)'}}/>}
      {rows.map((r,i)=>{const k=sp(f,fps,r.at,SP.soft);const v=r.value*Math.min(1,k);const len=Math.abs(v)*scale;const neg=v<0;
        const c=tc(r.tone);const txt=r.fmt?r.fmt:`${r.value>0&&signed?'+':''}${Math.round(v*10)/10}${unit}`;
        return <div key={i} style={{display:'flex',alignItems:'center',height:120,opacity:ease(f,r.at-6,r.at+4)}}>
          <div style={{width:LW,flex:'none'}}><div style={{fontSize:38,fontWeight:900}}>{r.label}</div>{r.sub&&<div style={{fontSize:22,fontWeight:700,color:DS.sub}}>{r.sub}</div>}</div>
          <div style={{position:'relative',width:BW,height:64}}>
            <div style={{position:'absolute',top:0,height:64,borderRadius:10,background:c,left:neg?mid-len:mid,width:len,filter:glow(c+'55',10),transform:`translateY(${drift(f,1.5,120,i)}px)`}}/>
            <div style={{position:'absolute',top:6,left:neg?mid-len-20:mid+len+20,transform:neg?'translateX(-100%)':'none',fontFamily:DS.sans,fontWeight:900,fontSize:48,color:DS.ink,whiteSpace:'nowrap',opacity:ease(f,r.at+10,r.at+20)}}>{r.fmt&&k<0.98?'':txt}</div>
          </div></div>;})}
    </div>
    {note&&(()=>{const a=sp(f,fps,note.at,SP.pop);return <div style={{marginTop:16,display:'inline-block',fontSize:36,fontWeight:900,color:DS.deep0,background:DS.amber,padding:'6px 18px',borderRadius:10,transform:`scale(${0.7+0.3*a})`,transformOrigin:'left center',opacity:a}}>{note.text}</div>;})()}
    {source&&<div style={{marginTop:14,fontSize:20,fontWeight:700,color:DS.dim}}>出典：{source}</div>}
  </div>;};
