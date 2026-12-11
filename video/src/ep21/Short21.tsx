// ep21 ショート（縦1080×1920、本編の冒頭1〜6行）。字はMacのヒラギノ極太で描く（Macで書き出す）
import React from 'react';
import {AbsoluteFill,Composition,useCurrentFrame,interpolate} from 'remotion';
import {Ep21Full} from './Ep21Full';
import T from './timeline.json';
import {BgmTrack} from '../Bgm';
const DUR=Math.ceil((T.lines[5].start+T.lines[5].dur+0.6)*30);
const HIRA='"Hiragino Sans","ヒラギノ角ゴシック","Hiragino Kaku Gothic ProN",sans-serif';
const S:React.FC=()=>{const f=useCurrentFrame();const a=interpolate(f,[0,8],[0,1],{extrapolateRight:'clamp'});const end=interpolate(f,[DUR-60,DUR-45],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return <AbsoluteFill style={{background:'#0c1a3e'}}>
    <AbsoluteFill style={{filter:'blur(28px) brightness(.55)',transform:'scale(1.9)'}}><div style={{width:1920,height:1080,transform:'translate(-420px,420px) scale(1)',transformOrigin:'0 0'}}><Ep21Full muted/></div></AbsoluteFill>
    <div style={{position:'absolute',left:0,top:560,width:1920,height:1080,transform:'scale(0.5625)',transformOrigin:'0 0',boxShadow:'0 20px 60px rgba(0,0,0,.5)'}}><Ep21Full bgm={false}/></div>
    <BgmTrack totalFrames={DUR}/>
    <div style={{position:'absolute',left:60,right:60,top:230,textAlign:'center',fontFamily:HIRA,fontWeight:900,color:'#fff',opacity:a,lineHeight:1.15}}>
      <div style={{fontSize:62,color:'#ffd36a'}}>AIが5時間で見つけた</div>
      <div style={{fontSize:104}}>誰も知らない<span style={{color:'#ff9a4a'}}>星</span></div></div>
    <div style={{position:'absolute',left:60,right:60,top:1230,textAlign:'center',fontFamily:HIRA,fontWeight:900,color:'#fff',fontSize:52,opacity:end}}>続きは本編で ▶</div>
  </AbsoluteFill>;};
export const RootS21=()=><Composition id="Short21" component={S} durationInFrames={DUR} fps={30} width={1080} height={1920}/>;
