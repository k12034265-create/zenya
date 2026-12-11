// ep21 ショートの字だけ（透明の背景）。Macのヒラギノ極太で描いて、動画に重ねる
import React from 'react';
import {AbsoluteFill,Composition,getInputProps} from 'remotion';
const HIRA='"Hiragino Sans","ヒラギノ角ゴシック","Hiragino Kaku Gothic ProN",sans-serif';
const P=getInputProps() as any;
const S:React.FC=()=>P.part==='end'?
  <AbsoluteFill><div style={{position:'absolute',left:60,right:60,top:1230,textAlign:'center',fontFamily:HIRA,fontWeight:900,color:'#fff',fontSize:56,textShadow:'0 4px 16px rgba(0,0,0,.6)'}}>続きは本編で ▶</div></AbsoluteFill>:
  <AbsoluteFill><div style={{position:'absolute',left:60,right:60,top:230,textAlign:'center',fontFamily:HIRA,fontWeight:900,color:'#fff',lineHeight:1.15,textShadow:'0 4px 16px rgba(0,0,0,.5)'}}>
    <div style={{fontSize:62,color:'#ffd36a'}}>AIが5時間で見つけた</div>
    <div style={{fontSize:104}}>誰も知らない<span style={{color:'#ff9a4a'}}>星</span></div></div></AbsoluteFill>;
export const RootST=()=><Composition id="ShortText21" component={S} durationInFrames={1} fps={30} width={1080} height={1920}/>;
