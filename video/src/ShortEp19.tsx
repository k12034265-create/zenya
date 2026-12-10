// ep19 ショート：本編の約50秒（年表の「19年→9年→約1年」）＋最後に本編のサムネ
import React from 'react';
import {AbsoluteFill,Sequence,Audio,Img,staticFile,useCurrentFrame,interpolate,OffthreadVideo} from 'remotion';
const SANS='"Noto Sans JP","Hiragino Sans","Noto Sans CJK JP",sans-serif';
const FPS=30,CLIP=Math.round(50.2*FPS),END=Math.round(4*FPS);
export const SHORT19_DUR=CLIP+END;
const stroke={WebkitTextStroke:'10px #1a1208',paintOrder:'stroke fill' as any};
export const ShortEp19:React.FC=()=>{const f=useCurrentFrame();
  const o=interpolate(f,[CLIP-6,CLIP+6],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return <AbsoluteFill style={{background:'#14192b'}}>
    <div style={{position:'absolute',top:330,left:0,right:0,textAlign:'center',fontFamily:SANS,fontWeight:900,color:'#fff',lineHeight:1.15,...stroke}}>
      <div style={{fontSize:84}}>AIに負けるまでの間隔</div><div style={{fontSize:132}}>19年→9年→<span style={{color:'#ff3b30'}}>1年</span></div></div>
    <div style={{position:'absolute',top:800,left:0,width:1080,height:608,overflow:'hidden'}}><OffthreadVideo src={staticFile('ep19/short_src.mp4')} style={{width:1080,height:608}}/></div>
    <div style={{position:'absolute',top:1480,left:0,right:0,textAlign:'center'}}><span style={{display:'inline-block',background:'#ffd633',color:'#1a1208',fontFamily:SANS,fontWeight:900,fontSize:64,padding:'8px 34px',borderRadius:8}}>続きは本編で</span></div>
    <AbsoluteFill style={{background:'#14192b',opacity:o}}/>
    {f>=CLIP-6&&<AbsoluteFill style={{opacity:o,alignItems:'center',justifyContent:'center'}}>
      <Img src={staticFile('ep19/thumbA.jpg')} style={{width:1080,height:608}}/>
      <div style={{marginTop:60,fontFamily:SANS,fontWeight:900,fontSize:84,color:'#fff',...stroke}}>続きは、本編で。</div></AbsoluteFill>}
    <Sequence from={CLIP+6} layout="none"><Audio src={staticFile('ep19/tsuzuki.wav')}/></Sequence>
  </AbsoluteFill>;};

// 静止画2枚（ffmpegで動画をはめ込むための背景と最後の画面）
export const ShortBG:React.FC=()=><AbsoluteFill style={{background:'#14192b'}}>
  <div style={{position:'absolute',top:330,left:0,right:0,textAlign:'center',fontFamily:SANS,fontWeight:900,color:'#fff',lineHeight:1.15,...stroke}}>
    <div style={{fontSize:84}}>AIに負けるまでの間隔</div><div style={{fontSize:132}}>19年→9年→<span style={{color:'#ff3b30'}}>1年</span></div></div>
  <div style={{position:'absolute',top:1480,left:0,right:0,textAlign:'center'}}><span style={{display:'inline-block',background:'#ffd633',color:'#1a1208',fontFamily:SANS,fontWeight:900,fontSize:64,padding:'8px 34px',borderRadius:8}}>続きは本編で</span></div>
</AbsoluteFill>;
export const ShortEnd:React.FC=()=><AbsoluteFill style={{background:'#14192b',alignItems:'center',justifyContent:'center'}}>
  <Img src={staticFile('ep19/thumbA.jpg')} style={{width:1080,height:608}}/>
  <div style={{marginTop:60,fontFamily:SANS,fontWeight:900,fontSize:84,color:'#fff',...stroke}}>続きは、本編で。</div></AbsoluteFill>;
