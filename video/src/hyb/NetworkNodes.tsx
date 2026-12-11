// つながりが段階的に増えて光るネットワーク。中心（AI）から外へ、世代ごとに点と線が増える。
// 世代が進むほど、次の世代が出る間隔が短くなる（「賢くなるほど次を作る速さが上がる」を見せる）。
import React from 'react';
import {useCurrentFrame,random} from 'remotion';
import {z} from 'zod';
import {DS,ease,glass,glow,drift} from './designSystem';

export const networkSchema=z.object({
  gens:z.number().default(5),                 // 世代の数
  start:z.number().default(10),               // 1世代目が出るコマ
  gap0:z.number().default(60),                // 1世代目→2世代目の間隔（コマ）。以降 ratio 倍ずつ短く
  ratio:z.number().default(0.6),
  cx:z.number().default(960), cy:z.number().default(540),
  labels:z.array(z.string()).default([]),     // 世代の札（例：'1世代目'）
  caption:z.string().default(''),
});
export const NetworkNodes:React.FC<z.infer<typeof networkSchema>>=({gens=5,start=10,gap0=60,ratio=0.6,cx=960,cy=540,labels=[],caption=''})=>{
  const f=useCurrentFrame();
  const at:number[]=[];let t=start,g=gap0;for(let i=0;i<gens;i++){at.push(t);t+=g;g*=ratio;}
  type N={x:number,y:number,gen:number,parent:number};const nodes:N[]=[{x:cx,y:cy,gen:0,parent:-1}];
  for(let gI=1;gI<=gens;gI++){const prev=nodes.filter(n=>n.gen===gI-1);const per=gI===1?5:2;
    prev.forEach((p,pi)=>{for(let k=0;k<per;k++){const ang=gI===1?(k/5)*Math.PI*2-Math.PI/2:Math.atan2(p.y-cy,p.x-cx)+(k-0.5)*(0.9/gI)+ (random(`j${gI}${pi}${k}`)-0.5)*0.15;
      const r=90*gI+20*random(`r${gI}${pi}${k}`);nodes.push({x:cx+Math.cos(ang)*r*1.55,y:cy+Math.sin(ang)*r*0.95,gen:gI,parent:nodes.indexOf(p)});}});}
  const pulse=(i:number)=>0.6+0.4*Math.sin(f/14+i);
  const shown=at.filter(a=>f>=a).length;
  return <div style={{position:'absolute',inset:0}}>
    <svg width={1920} height={1080} style={{position:'absolute',inset:0}}>
      {nodes.map((n,i)=>{if(n.parent<0)return null;const p=nodes[n.parent];const a=at[n.gen-1];const k=ease(f,a+(i%7),a+(i%7)+14);if(k<=0)return null;
        const x=p.x+(n.x-p.x)*k,y=p.y+(n.y-p.y)*k;
        return <line key={'l'+i} x1={p.x} y1={p.y} x2={x} y2={y} stroke={n.gen%2?DS.teal:DS.amber} strokeWidth={2.5} opacity={0.55}/>;})}
      {nodes.map((n,i)=>{const a=n.gen===0?0:at[n.gen-1]+(i%7)+10;const k=ease(f,a,a+8);if(k<=0)return null;const c=n.gen===0?DS.amber:n.gen%2?DS.teal:DS.amber;
        const r=(n.gen===0?26:Math.max(5,13-n.gen*1.6))*k;
        return <circle key={'n'+i} cx={n.x+drift(f,2,160,i)} cy={n.y+drift(f,2,190,i*2)} r={r} fill={c} opacity={0.9*pulse(i)} style={{filter:glow(c,n.gen===0?16:6)}}/>;})}
    </svg>
    {labels.length>0&&<div style={{...glass({padding:'12px 22px'}),position:'absolute',right:80,top:170,fontSize:30,fontWeight:900,whiteSpace:'nowrap'}}>
      {labels[Math.max(0,Math.min(labels.length-1,shown-1))]}</div>}
    {caption&&<div style={{...glass({padding:'14px 26px'}),position:'absolute',left:300,top:170,fontSize:30,fontWeight:900,whiteSpace:'nowrap',opacity:ease(f,start,start+12)}}>{caption}</div>}
  </div>;};
