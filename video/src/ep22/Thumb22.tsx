// ep22 サムネ（コード3D版）：右に主役（夕方の金のトロフィー＋落とし物の荷札）、左に大きな字
import React from 'react';
import {AbsoluteFill,Composition} from 'remotion';
import {Plaza2} from './Ep22Proto';
import {TextRoot} from '../TextFit';
const Thumb:React.FC=()=><AbsoluteFill style={{background:'#14244f'}}>
  <AbsoluteFill style={{transform:'scaleX(-1)'}}><Plaza2 base={0} Lt={()=>999}/></AbsoluteFill>
  <AbsoluteFill style={{background:'linear-gradient(90deg,rgba(14,26,58,.78) 0%,rgba(14,26,58,.45) 45%,rgba(14,26,58,0) 62%)'}}/>
  <TextRoot>
    <div style={{position:'absolute',left:70,top:150,fontWeight:900,color:'#fff',WebkitTextStroke:'14px #14244f',paintOrder:'stroke fill',lineHeight:1.05}}>
      <div style={{fontSize:96}}>AIが解いた</div>
      <div style={{fontSize:200,color:'#ffd36a'}}>100万ドル</div>
      <div style={{display:'inline-block',marginTop:40,fontSize:110,color:'#fff',background:'#d9604f',WebkitTextStroke:'0',padding:'8px 28px',borderRadius:14,transform:'rotate(-3deg)'}}>受け取った人 0人</div>
    </div>
    <div style={{position:'absolute',left:1000,top:900,fontSize:58,fontWeight:900,color:'#b23a2e',background:'#fff6dc',border:'4px solid #b23a2e',borderRadius:10,padding:'2px 20px',transform:'rotate(4deg)'}}>落とし物</div>
  </TextRoot>
</AbsoluteFill>;
export const RootThumb22=()=>(<Composition id="Thumb22" component={Thumb} durationInFrames={30} fps={30} width={1920} height={1080}/>);
