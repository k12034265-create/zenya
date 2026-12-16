// 本家に寄せる③④（2026-12-16 KOH「全部やってみよう」）
// 記録の頭の行に「資料カード」（発表した所・資料の題・日付の紙）と、発表した側のクレイ人形＋名札を出す。
// 実在の個人の似顔にはしない（名前の取り違え・肖像の問題を避ける）。人形は「所属＋役割」の名札で出す。
import React from 'react';
import {interpolate,Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Person2,Person2Clay} from '../Person2';
import {ZSANS} from '../zfonts';
import {Cam} from './Clay';

export type RecDoc={org:string,title:string,date:string,who:string,color:string,top:string,hair?:string,style?:string,pose?:string};
// 中身（どの記録が何の資料か）は公開前の台本なので、公開リポジトリには置かない（recdoc.ts は .gitignore、写しは非公開リポジトリ）
import {REC_DOC} from './recdoc';
const ez=(t:number,a:number,b:number)=>interpolate(t,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.out(Easing.back(1.4))});
export const RecIntro:React.FC<{r:number,t:number,dur:number}>=({r,t,dur})=>{const D=REC_DOC[r];if(!D)return null;
  const a=ez(t,4,20),b=ez(t,10,26);const out=interpolate(t,[dur-10,dur],[1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  const lines=[0.92,0.78,0.86,0.6,0.88,0.7];
  return <div style={{position:'absolute',inset:0,opacity:out,fontFamily:ZSANS}}>
    {/* 資料カード：紙の1ページ */}
    <div style={{position:'absolute',left:1150,top:170,width:620,height:560,background:'#fffdf8',borderRadius:18,boxShadow:'0 18px 40px rgba(40,30,60,0.28), 0 4px 0 #e6dccb',
      transform:`translateX(${(1-a)*700}px) rotate(${2.2-1.2*a}deg)`,overflow:'hidden'}}>
      <div style={{height:84,background:D.color,display:'flex',alignItems:'center',padding:'0 34px',color:'#fff',fontSize:34,fontWeight:900,letterSpacing:1}}>{D.org}</div>
      <div style={{padding:'30px 36px 0'}}>
        <div style={{fontSize:44,fontWeight:900,color:'#22304f',lineHeight:1.25}}>{D.title}</div>
        <div style={{marginTop:14,fontSize:26,fontWeight:700,color:'#6b7486'}}>{D.date}</div>
        <div style={{marginTop:26}}>{lines.map((w,i)=><div key={i} style={{height:14,width:`${w*100}%`,borderRadius:7,marginBottom:16,background:i===2?'#ffe08a':'#e4e7ee'}}/>)}</div>
      </div>
      <div style={{position:'absolute',right:24,bottom:20,fontSize:20,fontWeight:800,color:'#a0a6b4'}}>資料（実際に出たもの）</div>
    </div>
    {/* 発表した側のクレイ人形＋名札 */}
    <div style={{position:'absolute',left:850,top:330,width:380,height:520,transform:`scale(${0.6+0.4*b})`,transformOrigin:'50% 100%',opacity:b}}>
      <div style={{position:'absolute',left:30,top:90,width:320,height:380,borderRadius:160,background:`linear-gradient(180deg,#fffaf2,${D.color}33)`,border:`6px solid #fffdf8`,boxShadow:'0 14px 30px rgba(40,30,60,0.25)'}}/>
      <ThreeCanvas width={380} height={520} gl={{antialias:true,alpha:true}}>
        <Cam pos={[0.0,0.62,2.15]} look={[0,0.5,0]} fov={30}/>
        <ambientLight intensity={0.9} color="#fff4e8"/>
        <hemisphereLight args={['#fff7ec','#b9a6c9',0.9]}/>
        <directionalLight position={[2,3,3]} intensity={1.3} color="#fff1dc"/>
        <Person2Clay.Provider value={1}>
          <Person2 at={[0,0,0]} rotY={-0.35} s={1} t={t/30} pose={'point' as any} top={D.top} pants="#3a3f4a" hairStyle={(D.style||'short') as any}/>
        </Person2Clay.Provider>
      </ThreeCanvas>
      <div style={{position:'absolute',left:'50%',bottom:6,transform:'translateX(-50%)',whiteSpace:'nowrap',background:'#22304f',color:'#fff',fontSize:28,fontWeight:900,padding:'8px 20px',borderRadius:14,boxShadow:'0 6px 0 rgba(0,0,0,0.15)'}}>{D.who}</div>
    </div>
  </div>;};
