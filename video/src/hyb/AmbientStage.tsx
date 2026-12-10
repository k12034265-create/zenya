// 背景の2つの型。
//  SceneImage  : 画像生成の情景を全面に敷き、ゆっくりカメラ（寄る・流れる）。止まらない。
//  AmbientStage: 図解だけのカットの背景（深い暗色のグラデーション＋方眼＋ゆっくり流れる粒＋ノイズ）。
import React from 'react';
import {AbsoluteFill,Img,staticFile,useCurrentFrame,useVideoConfig,interpolate,random} from 'remotion';
import {z} from 'zod';
import {DS,EZ} from './designSystem';

export const sceneImageSchema=z.object({
  src:z.string(),                                  // public/ からの道
  from:z.tuple([z.number(),z.number(),z.number()]).default([1.0,0,0]),  // [拡大, x%, y%] 始め
  to:z.tuple([z.number(),z.number(),z.number()]).default([1.12,0,-2]),  // 終わり
  dur:z.number().optional(),                       // 動く長さ（コマ）。なければ Sequence の長さ
  shade:z.number().default(0.25),                  // 上に重ねる暗さ（文字を読みやすく）
});
export const SceneImage:React.FC<z.infer<typeof sceneImageSchema>>=({src,from=[1,0,0],to=[1.12,0,-2],dur,shade=0.25})=>{
  const f=useCurrentFrame();const {durationInFrames}=useVideoConfig();const D=dur??durationInFrames;shade=shade*0.6;
  const k=interpolate(f,[0,D],[0,1],{extrapolateRight:'clamp',easing:EZ});
  const s=from[0]+(to[0]-from[0])*k,x=from[1]+(to[1]-from[1])*k,y=from[2]+(to[2]-from[2])*k;
  return <AbsoluteFill style={{overflow:'hidden',background:DS.deep0}}>
    <Img src={staticFile(src)} style={{width:'100%',height:'100%',objectFit:'cover',filter:'brightness(1.25) saturate(1.05)',transform:`translate(${x}%,${y}%) scale(${s})`}}/>
    <AbsoluteFill style={{background:`linear-gradient(180deg,rgba(5,10,14,${shade*0.6}) 0%,rgba(5,10,14,${shade*0.2}) 40%,rgba(5,10,14,${shade+0.15}) 100%)`}}/>
    <Grain/>
  </AbsoluteFill>;};

// フィルム粒子（毎コマ位置が変わる。うすく）
export const Grain:React.FC<{o?:number}>=({o=0.06})=>{const f=useCurrentFrame();
  const x=Math.floor(random('gx'+f)*200),y=Math.floor(random('gy'+f)*200);
  return <AbsoluteFill style={{opacity:o,mixBlendMode:'overlay',backgroundImage:'url("data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22220%22 height=%22220%22><filter id=%22n%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%222%22/></filter><rect width=%22220%22 height=%22220%22 filter=%22url(%23n)%22/></svg>")',backgroundPosition:`${x}px ${y}px`}}/>;};

export const ambientSchema=z.object({hue:z.enum(['teal','amber']).default('teal'),particles:z.number().default(60)});
export const AmbientStage:React.FC<z.infer<typeof ambientSchema>>=({hue='teal',particles=60})=>{
  const f=useCurrentFrame();const c=hue==='teal'?DS.teal:DS.amber;
  return <AbsoluteFill style={{background:`radial-gradient(130% 100% at 50% 35%,${DS.deep1} 0%,${DS.deep0} 80%)`,overflow:'hidden'}}>
    <AbsoluteFill style={{backgroundImage:`linear-gradient(${DS.line} 1px,transparent 1px),linear-gradient(90deg,${DS.line} 1px,transparent 1px)`,backgroundSize:'96px 96px',backgroundPosition:`${-f*0.4}px ${-f*0.2}px`,opacity:0.35,maskImage:'radial-gradient(80% 70% at 50% 45%,#000 30%,transparent 100%)'}}/>
    {Array.from({length:particles},(_,i)=>{const sx=random('px'+i)*1920,sy=random('py'+i)*1080,sp=0.15+random('ps'+i)*0.5,r=1+random('pr'+i)*2.2;
      const y=((sy-f*sp)%1080+1080)%1080,x=sx+Math.sin(f/90+i)*8;const tw=0.25+0.35*(0.5+0.5*Math.sin(f/40+i*1.7));
      return <div key={i} style={{position:'absolute',left:x,top:y,width:r*2,height:r*2,borderRadius:'50%',background:c,opacity:tw,filter:`blur(${r>2.4?1:0}px)`}}/>;})}
    <Grain o={0.05}/>
  </AbsoluteFill>;};
