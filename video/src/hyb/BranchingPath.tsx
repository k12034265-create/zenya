// 分かれ道：本線から2本に分かれ、線が伸びて終点の札が出る。選んだ側（focus）が明るく、もう一方は沈む。
import React from 'react';
import {useCurrentFrame,useVideoConfig} from 'remotion';
import {evolvePath,getLength,getPointAtLength} from '@remotion/paths';
import {z} from 'zod';
import {DS,SP,sp,ease,glass,glow,drift} from './designSystem';

const branch=z.object({label:z.string(),sub:z.string().default(''),tone:z.enum(['amber','teal','red','green']),startAt:z.number()});
export const branchingSchema=z.object({
  root:z.string(),                          // 分かれる前の札
  a:branch, b:branch,                       // 上の道・下の道
  focus:z.enum(['none','a','b']).default('none'),
  focusAt:z.number().default(9999),
  prob:z.object({side:z.enum(['a','b']),text:z.string(),at:z.number()}).optional(), // 確率などの小札
});
const tc=(t:string)=>t==='teal'?DS.teal:t==='red'?DS.red:t==='green'?DS.green:DS.amber;

export const BranchingPath:React.FC<z.infer<typeof branchingSchema>>=({root,a,b,focus='none',focusAt=9999,prob})=>{
  const f=useCurrentFrame();const {fps}=useVideoConfig();
  const P0='M 180 560 L 760 560';
  const PA='M 760 560 C 960 560 1000 330 1260 330 L 1500 330';
  const PB='M 760 560 C 960 560 1000 790 1260 790 L 1500 790';
  const r0=ease(f,0,22),ra=ease(f,a.startAt,a.startAt+26),rb=ease(f,b.startAt,b.startAt+26);
  const fk=ease(f,focusAt,focusAt+15);
  const dimA=focus==='b'?1-0.6*fk:1,dimB=focus==='a'?1-0.6*fk:1;
  const e0=evolvePath(r0,P0),ea=evolvePath(ra,PA),eb=evolvePath(rb,PB);
  // 線の上を流れる光の粒（止まらない。フレームから位置を計算）
  const dots=(d:string,k:number,c:string,dim:number,key:string)=>{if(k<0.98)return null;const L=getLength(d);
    return [0,1,2].map(j=>{const t=((f/75)+j/3)%1;const p=getPointAtLength(d,L*t);return <circle key={key+j} cx={p.x} cy={p.y} r={5} fill={c} opacity={dim*0.9} style={{filter:glow(c,6)}}/>;});};
  const Card=(br:z.infer<typeof branch>,x:number,y:number,dim:number,start:number)=>{const ap=sp(f,fps,start+18,SP.enter);
    return <div style={{...glass({padding:'18px 26px',borderColor:tc(br.tone)+'88'}),position:'absolute',left:x,top:y,width:360,opacity:ap*dim,transform:`translateX(${(1-ap)*20}px) translateY(${drift(f,3,170)}px)`}}>
      <div style={{fontSize:34,fontWeight:900,color:tc(br.tone),lineHeight:1.25}}>{br.label}</div>
      {br.sub&&<div style={{fontSize:22,fontWeight:700,color:DS.sub,marginTop:6,lineHeight:1.4}}>{br.sub}</div>}</div>;};
  return <div style={{position:'absolute',inset:0}}>
    <svg width={1920} height={1080} style={{position:'absolute',inset:0}}>
      <path d={P0} stroke={DS.ink} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={e0.strokeDasharray} strokeDashoffset={e0.strokeDashoffset} opacity={0.85}/>
      <path d={PA} stroke={tc(a.tone)} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={ea.strokeDasharray} strokeDashoffset={ea.strokeDashoffset} opacity={dimA} style={{filter:glow(tc(a.tone)+'66',8)}}/>
      <path d={PB} stroke={tc(b.tone)} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={eb.strokeDasharray} strokeDashoffset={eb.strokeDashoffset} opacity={dimB} style={{filter:glow(tc(b.tone)+'66',8)}}/>
      {dots(PA,ra,tc(a.tone),dimA,'a')}{dots(PB,rb,tc(b.tone),dimB,'b')}
      <circle cx={760} cy={560} r={14} fill={DS.deep0} stroke={DS.ink} strokeWidth={4} opacity={r0}/>
    </svg>
    <div style={{...glass({padding:'14px 22px'}),position:'absolute',left:180,top:470,opacity:ease(f,4,16),fontSize:30,fontWeight:900,whiteSpace:'nowrap'}}>{root}</div>
    {Card(a,1500,262,dimA,a.startAt)}
    {Card(b,1500,722,dimB,b.startAt)}
    {prob&&(()=>{const ap=sp(f,fps,prob.at,SP.pop);const y=prob.side==='a'?380:840;
      return <div style={{position:'absolute',left:1110,top:y,transform:`translate(-50%,0) scale(${0.6+0.4*ap})`,opacity:ap,fontFamily:DS.sans,fontWeight:900,fontSize:44,color:DS.ink,background:'rgba(232,104,90,.92)',padding:'6px 18px',borderRadius:12,whiteSpace:'nowrap'}}>{prob.text}</div>;})()}
  </div>;};
