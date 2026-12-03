import React from 'react';
import {AbsoluteFill} from 'remotion';
import {S3} from './K7';
import {AiNet} from './AIDesign';
import {SANS} from './Pilot';
import {Fog,Floor,Hall,RedWall} from './Sk2';
const RED='#e5262f',GOLD='#ffd23a';
const sh='0 0 0 #000, 5px 5px 0 #000,-5px 5px 0 #000,5px -5px 0 #000,-5px -5px 0 #000,0 8px 30px rgba(0,0,0,.8)';
export const ThumbSk:React.FC<{v:number}>=({v})=>{
  const cam:[number,number,number]=v===1?[0,1.9,3.2]:[0.9,2.3,-1.0];
  return <AbsoluteFill style={{background:'#03050c'}}>
    <S3 cam={cam} look={[v===1?0:-0.2,2.1,-7]} fov={46} amb={0.25}><Fog n={4} far={26}/><Floor/><Hall on={1}/>
      <AiNet f={40} p={[0,2.0,-7]} s={1.4} n={140} power={1.2}/><RedWall p={[0,0,-4.6]} h={3.6} o={1} w={4.4}/>
      <pointLight position={[0,1.5,-4.4]} intensity={18} color={RED} distance={9}/></S3>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 40%, rgba(0,0,0,.6) 100%)'}}/>
    <div style={{position:'absolute',left:60,top:50,fontFamily:SANS,fontWeight:900,fontSize:84,color:'#fff',background:RED,padding:'4px 34px',letterSpacing:10}}>速報</div>
    {v===1?<div style={{position:'absolute',left:0,right:0,bottom:150,textAlign:'center',fontFamily:SANS,fontWeight:900,color:'#fff',textShadow:sh,lineHeight:1.1}}>
        <div style={{fontSize:120}}>AI企業が、</div><div style={{fontSize:170}}>自分のAIを<span style={{color:RED}}>止めた</span></div></div>
      :<div style={{position:'absolute',left:60,top:200,fontFamily:SANS,fontWeight:900,color:'#fff',textShadow:sh,lineHeight:1.12}}>
        <div style={{fontSize:130}}>作った会社が</div><div style={{fontSize:190,color:RED}}>止めた</div></div>}
    <div style={{position:'absolute',left:0,right:0,bottom:0,height:110,background:GOLD,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:SANS,fontWeight:900,fontSize:64,color:'#111',letterSpacing:4}}>「AIがAIを作る」にブレーキ</div>
  </AbsoluteFill>;};
