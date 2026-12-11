// ep22 ショートの字だけ（透明の背景）。動画に ffmpeg で重ねる
import React from 'react';
import {AbsoluteFill,Composition,getInputProps} from 'remotion';
import {TextRoot} from '../TextFit';
const P=getInputProps() as any;
const st={position:'absolute' as const,left:50,right:50,textAlign:'center' as const,fontWeight:900,color:'#fff',WebkitTextStroke:'10px #14244f',paintOrder:'stroke fill' as any,lineHeight:1.15};
const S:React.FC=()=><AbsoluteFill><TextRoot>{P.part==='end'?
  <div style={{...st,top:1330,fontSize:62}}>続きは本編で ▶</div>:
  <div style={{...st,top:230}}>
    <div style={{fontSize:66,color:'#ffd36a'}}>AIが167年の難問を解いた</div>
    <div style={{fontSize:110}}>100万ドルは<br/><span style={{color:'#ff8a6a'}}>誰のもの？</span></div></div>}</TextRoot></AbsoluteFill>;
export const RootST22=()=><Composition id="ShortText22" component={S} durationInFrames={1} fps={30} width={1080} height={1920}/>;
