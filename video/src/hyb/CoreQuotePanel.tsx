// 核心の一文や引用を、大きな字で1語ずつ浮かび上がらせ、要の語に下線を引く。出典の札つき。
// 引用は原文の要約（意訳）であることを kind で明記する（'記事の要旨' など）。実在の人に作ったセリフを言わせない。
import React from 'react';
import {useCurrentFrame,useVideoConfig} from 'remotion';
import {z} from 'zod';
import {DS,SP,sp,ease,glass} from './designSystem';

export const quoteSchema=z.object({
  parts:z.array(z.object({text:z.string(),hl:z.boolean().default(false),br:z.boolean().default(false)})),  // br=この後で改行  // 区切った文（hl=下線）
  kind:z.string().default('記事の要旨'), who:z.string().default(''), when:z.string().default(''),
  start:z.number().default(6), step:z.number().default(5),
  big:z.boolean().default(false),
});
export const CoreQuotePanel:React.FC<z.infer<typeof quoteSchema>>=({parts,kind='記事の要旨',who='',when='',start=6,step=5,big=false})=>{
  const f=useCurrentFrame();const {fps}=useVideoConfig();
  return <div style={{...glass({padding:'48px 70px 40px 110px'}),position:'absolute',left:200,top:big?260:300,width:1520,opacity:ease(f,0,12)}}>
    <div style={{position:'absolute',left:34,top:18,fontFamily:DS.serif,fontSize:140,color:DS.amber,lineHeight:1,opacity:0.8}}>“</div>
    <div style={{fontFamily:DS.serif,fontWeight:700,fontSize:big?60:52,lineHeight:1.6}}>
      {parts.map((p,i)=>{const a=sp(f,fps,start+i*step,SP.soft);const u=ease(f,start+i*step+10,start+i*step+26);
        return <span key={i} style={{position:'relative',display:'inline',opacity:a,filter:`blur(${(1-a)*6}px)`}}>
          {p.hl&&<span style={{position:'absolute',left:0,right:0,bottom:4,height:10,background:DS.amber,opacity:0.65,transform:`scaleX(${u})`,transformOrigin:'left'}}/>}
          <span style={{position:'relative'}}>{p.text}</span>{p.br&&<br/>}</span>;})}
    </div>
    <div style={{marginTop:26,display:'flex',gap:14,alignItems:'center',fontSize:24,fontWeight:700,color:DS.sub,opacity:ease(f,start+parts.length*step,start+parts.length*step+12)}}>
      <span style={{background:DS.teal,color:DS.deep0,padding:'2px 12px',borderRadius:6,fontWeight:900}}>{kind}</span>{who}{when&&<span>（{when}）</span>}</div>
  </div>;};
