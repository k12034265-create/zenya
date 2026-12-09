// 18本目 ショート（1080x1920）：本編の冒頭（0〜約46秒）を中段に出し、上に問い、最後に本編への誘導
import React from 'react';
import {AbsoluteFill,Composition,OffthreadVideo,staticFile,useCurrentFrame,interpolate,registerRoot} from 'remotion';
const SANS='"Noto Sans JP","Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const ST:React.CSSProperties={fontFamily:SANS,fontWeight:900,color:'#fff',WebkitTextStroke:'14px #000',paintOrder:'stroke fill' as any,whiteSpace:'nowrap',textAlign:'center',position:'absolute',left:0,right:0};
export const SHORT18_SRC=46.0, END=3.0;
export const SHORT18_DUR=Math.round((SHORT18_SRC+END)*30);
export const Short18:React.FC=()=>{const f=useCurrentFrame();const te=SHORT18_SRC*30;
  const k=(a:number,b:number)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return <AbsoluteFill style={{background:'linear-gradient(#2f6fb8,#7cc2f5)'}}>
    <div style={{...ST,top:220,fontSize:104,lineHeight:1.2}}>超知能の世界は<br/><span style={{color:'#ffe08a',fontSize:88}}>10年後、2つに分かれる</span></div>
    <div style={{position:'absolute',top:700,left:0,width:1080,height:608,overflow:'hidden',background:'#000'}}>
      <OffthreadVideo src={staticFile('z18f/short_src.mp4')} style={{width:1080,height:608}}/></div>
    <div style={{...ST,top:1380,fontSize:70,color:'#8fb4f0',opacity:k(150,180)}}>止まった世界</div>
    <div style={{...ST,top:1480,fontSize:70,color:'#ff6b5e',opacity:k(240,270)}}>止まらなかった世界</div>
    <AbsoluteFill style={{background:`rgba(20,40,80,${k(te,te+10)*0.94})`}}/>
    {f>=te&&<div style={{...ST,top:640,fontSize:96,lineHeight:1.3,opacity:k(te+4,te+16)}}>続きは、本編で<br/><span style={{color:'#ffe08a',fontSize:70}}>超知能の前夜</span></div>}
  </AbsoluteFill>;};
export const RootS18=()=><Composition id="Short18" component={Short18} durationInFrames={SHORT18_DUR} fps={30} width={1080} height={1920}/>;
