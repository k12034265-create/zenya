// 年齢の部品キット（AgeKit）：誕生日ケーキと数字ろうそく／年齢のものさし（0〜90）
// 決まり（rules 11）：at は底の中心。影は形を決めた影（Shade）。半透明の入れ替えなし。文字は面から3mm手前の板に。グローは小さく弱く。
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';

export const AGE={WAX:['#f4a6b8','#9fc9f2','#ffd27a','#b7e0b0'],CREAM:'#fff4e2',SPONGE:'#e3b87a',BERRY:'#d9423b',LEAF:'#5fa36a',PLATE:'#f2efe8',
  IVORY:'#e6d8b8',IVORY2:'#cdbb94',INK:'#2b2a30',LAMP_OFF:'#8a8578',LAMP_ON:'#ffcf70',WARM:'#ffb35c'};
const M:React.FC<{c:string,r?:number,e?:string,ei?:number}>=({c,r=0.7,e,ei=0})=><meshStandardMaterial color={c} roughness={r} emissive={e||'#000000'} emissiveIntensity={ei}/>;
const tcache:{[k:string]:THREE.Texture}={};
export const labelTex=(txt:string,fg:string,bg:string,w=256,h=128,font=84)=>{const k=txt+fg+bg;if(tcache[k])return tcache[k];
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d')!;g.fillStyle=bg;g.fillRect(0,0,w,h);
  g.fillStyle=fg;g.font=`800 ${font}px "Noto Sans JP","Hiragino Sans",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h/2+4);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;tcache[k]=t;return t;};
let _halo:THREE.Texture|null=null;
export const haloTex=()=>{if(_halo)return _halo;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d')!;const g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(0.35,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);_halo=new THREE.CanvasTexture(c);return _halo;};

// ---------- 七セグ風の数字ろうそく ----------
//  a(上) b(右上) c(右下) d(下) e(左下) f(左上) g(中)
const SEG:{[d:string]:string}={'0':'abcdef','1':'bc','2':'abdeg','3':'abcdg','4':'bcfg','5':'acdfg','6':'acdefg','7':'abc','8':'abcdefg','9':'abcdfg'};
export const NUM_H=0.5,NUM_W=0.28,NUM_T=0.075,NUM_D=0.06;
const Digit:React.FC<{d:string,x:number,color:string}>=({d,x,color})=>{
  const on=SEG[d]||'';const H=NUM_H,W=NUM_W,T=NUM_T;
  // [x, 底y, 幅, 高さ]
  const geo:{[k:string]:number[]}={a:[0,H-T,W,T],g:[0,(H-T)/2,W,T],d:[0,0,W,T],
    f:[-(W-T)/2,H/2,T,H/2],b:[(W-T)/2,H/2,T,H/2],e:[-(W-T)/2,0,T,H/2],c:[(W-T)/2,0,T,H/2]};
  return <group position={[x,0,0]}>{on.split('').map(k=>{const s=geo[k];
    return <RBox key={k} w={s[2]} h={s[3]} d={NUM_D} r={0.02} at={[s[0],s[1],0]} color={color} shadow={false} sink/>;})}</group>;};
// ろうそくの炎（小さく）。t は秒。lit=0 で消える
export const Flame:React.FC<{at?:number[],t?:number,lit?:number,s?:number}>=({at=[0,0,0],t=0,lit=1,s=1})=>{
  if(lit<=0.01)return null;const f=1+0.06*Math.sin(t*9)+0.04*Math.sin(t*13.7);
  return <group position={at as any} scale={[s*lit,s*lit*f,s*lit]}>
    <mesh position={[0,0.035,0]} userData={{float:1,allowSink:true,lintSkip:true}}><sphereGeometry args={[0.03,16,12]}/><meshBasicMaterial color="#ffd98a"/></mesh>
    <mesh position={[0,0.06,0]} scale={[1,1.5,1]} userData={{float:1,allowSink:true,lintSkip:true}}><coneGeometry args={[0.022,0.07,12]}/><meshBasicMaterial color="#ffb14a"/></mesh>
    <sprite position={[0,0.05,0]} scale={[0.26,0.26,1]} userData={{float:1,lintSkip:true}}><spriteMaterial map={haloTex()} color="#ffc27a" transparent opacity={0.28} depthWrite={false} blending={THREE.AdditiveBlending}/></sprite>
  </group>;};
// 数字ろうそく：digits は '25' のような文字。at は底の中心（ケーキの上面に置く）。数字の見えない無地の1本は plain
export const NumCandle:React.FC<{at?:number[],digits?:string,rotY?:number,s?:number,color?:string,t?:number,lit?:number,plain?:boolean}>=({at=[0,0,0],digits='0',rotY=0,s=1,color=AGE.WAX[0],t=0,lit=1,plain=false})=>{
  const n=digits.length;const gap=NUM_W+0.06;
  if(plain)return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <RBox w={0.05} h={0.34} d={0.05} r={0.02} at={[0,0,0]} color={color} shadow={false} sink/>
    {[0.08,0.16,0.24].map(y=><RBox key={y} w={0.054} h={0.018} d={0.054} r={0.008} at={[0,y,0]} color="#ffffff" shadow={false} sink/>)}
    <Flame at={[0,0.34,0]} t={t} lit={lit}/></group>;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    {digits.split('').map((d,i)=><Digit key={i} d={d} x={(i-(n-1)/2)*gap} color={color}/>)}
    <Flame at={[0,NUM_H+0.0,0]} t={t} lit={lit}/></group>;};

// ---------- 誕生日ケーキ ----------
export const CAKE_TOP=0.55;  // 皿の底から一番上の面まで
export const BirthdayCake:React.FC<{at?:number[],rotY?:number,s?:number,children?:any}>=({at=[0,0,0],rotY=0,s=1,children})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={1.5} d={1.5} at={[0,0,0]} h={0.5} o={0.3} round/>
    <mesh position={[0,0.015,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.72,0.7,0.03,48]}/><M c={AGE.PLATE} r={0.4}/></mesh>
    <mesh position={[0,0.03+0.14,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.55,0.55,0.28,48]}/><M c={AGE.SPONGE} r={0.85}/></mesh>
    <mesh position={[0,0.31+0.012,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.575,0.575,0.024,48]}/><M c={AGE.CREAM} r={0.6}/></mesh>
    <mesh position={[0,0.334+0.1,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.4,0.4,0.2,48]}/><M c={AGE.SPONGE} r={0.85}/></mesh>
    <mesh position={[0,0.534+0.008,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.415,0.415,0.016,48]}/><M c={AGE.CREAM} r={0.6}/></mesh>
    {Array.from({length:8}).map((_,i)=>{const a=i/8*Math.PI*2;return <group key={i} position={[Math.cos(a)*0.3,0.55+0.002,Math.sin(a)*0.3]}>
      <mesh position={[0,0.025,0]} userData={{allowSink:true}}><sphereGeometry args={[0.034,14,10]}/><M c={AGE.BERRY} r={0.5}/></mesh>
      <mesh position={[0,0.056,0]} userData={{allowSink:true}}><coneGeometry args={[0.014,0.016,8]}/><M c={AGE.LEAF}/></mesh></group>;})}
    <group position={[0,CAKE_TOP+0.001,0]}>{children}</group>
  </group>;

// ---------- 年齢のものさし（0〜90歳） ----------
export const RULER_PER_YEAR=0.2;            // 1歳あたり 0.2
export const RULER_LEN=90*RULER_PER_YEAR;    // 18
export const RULER_H=0.42,RULER_Y=0.85,RULER_D=0.7; // 前の面の高さ・底の高さ・奥行き
export const RULER_TOP=RULER_Y+RULER_H;
export const rulerX=(age:number)=>-RULER_LEN/2+age*RULER_PER_YEAR;
export const AGES=[0,10,18,25,35,45,55,65,75,85];
// lit：AGES と同じ長さの 0〜1（灯りの明るさ）。at はものさし中央の床の位置
export const AgeRuler:React.FC<{at?:number[],lit?:number[],marks?:number[]}>=({at=[0,0,0],lit=[],marks=AGES})=>{
  const ticks=useMemo(()=>Array.from({length:19},(_,i)=>i*5),[]);
  return <group position={at as any}>
    <Shade w={RULER_LEN+0.6} d={RULER_D+0.5} at={[0,0,0]} h={RULER_Y} o={0.35}/>
    {[-1,-0.5,0,0.5,1].map((k,i)=><RBox key={i} w={0.16} h={RULER_Y} d={0.3} r={0.03} at={[k*(RULER_LEN/2-0.4),0,0]} color={AGE.IVORY2} shadow={false}/>)}
    <RBox w={RULER_LEN+0.4} h={RULER_H} d={RULER_D} r={0.04} at={[0,RULER_Y,0]} color={AGE.IVORY} shadow={false}/>
    {ticks.map(a=>{const big=a%10===0,mid=a%5===0;const len=big?0.3:0.2;
      return <mesh key={a} position={[rulerX(a),RULER_TOP+0.003,RULER_D/2-0.04-len/2]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><planeGeometry args={[big?0.05:0.032,len]}/><meshBasicMaterial color={AGE.INK}/></mesh>;})}
    {[0,10,20,30,40,50,60,70,80,90].map(a=><mesh key={a} position={[rulerX(a),RULER_Y+RULER_H*0.45,RULER_D/2+0.003]} userData={{text:1}}><planeGeometry args={[0.36,0.18]}/><meshBasicMaterial map={labelTex(String(a),'#2b2a30',AGE.IVORY,256,128,92)}/></mesh>)}
    {marks.map((a,i)=>{const L=lit[AGES.indexOf(a)]??0;const x=rulerX(a);
      return <group key={a} position={[x,RULER_TOP,-0.05]}>
        <mesh position={[0,0.32,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.02,0.02,0.64,10]}/><M c={AGE.IVORY2}/></mesh>
        <mesh position={[0,0.7,0]} userData={{allowSink:true}}><sphereGeometry args={[0.12,20,14]}/><M c={L>0.02?AGE.LAMP_ON:AGE.LAMP_OFF} r={0.5} e={AGE.WARM} ei={0.9*L}/></mesh>
        {L>0.05&&<sprite position={[0,0.7,0]} scale={[0.7,0.7,1]} userData={{float:1,lintSkip:true}}><spriteMaterial map={haloTex()} color="#ffc27a" transparent opacity={0.22*L} depthWrite={false} blending={THREE.AdditiveBlending}/></sprite>}
      </group>;})}
  </group>;};
