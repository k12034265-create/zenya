import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SANS,Sky,Globe,Canvas3} from './Pilot';
import {Breaker,Wall,Floor} from './Ep';
import {AiNet} from './AIDesign';
import {Person,HAYATO} from './Part1';
import {Arm} from './Kit';
const st=(c:string,w=14)=>({WebkitTextStroke:`${w}px #000`,paintOrder:'stroke fill' as any,color:c,textShadow:'0 10px 30px rgba(0,0,0,.9)'});
const T:React.FC<any>=({children,size,color='#fff',style})=>(<div style={{fontFamily:SANS,fontWeight:900,fontSize:size,lineHeight:1.08,letterSpacing:-2,whiteSpace:'nowrap',...st(color,Math.round(size/11)),...style}}>{children}</div>);
const Shade=()=> <AbsoluteFill style={{background:'linear-gradient(to right,rgba(2,4,13,.92) 0%,rgba(2,4,13,.75) 38%,rgba(2,4,13,0) 62%)'}}/>;
export const Thumb:React.FC<{v:number}>=({v})=>{
  if(v===1) return <AbsoluteFill style={{background:'#02040d'}}><Sky/><Canvas3 cam={[0,0,9]} look={[0,0,0]}><group position={[3.1,-5.3,-2]}><Globe f={40} scale={2.1} y={0}/></group><AiNet f={30} p={[3.15,0.75,0]} s={2.25} n={170} power={1.9}/></Canvas3><Shade/>
    <div style={{position:'absolute',left:70,top:80}}><T size={150} color="#ffe14a">超知能 誕生</T><T size={250} style={{marginTop:6}}>最初の</T><T size={300} color="#ff3b3b" style={{marginTop:-10}}>24時間</T></div></AbsoluteFill>;
  if(v===2) return <AbsoluteFill style={{background:'#060a18'}}><Canvas3 cam={[0,2.1,7.2]} look={[0.6,2.1,0]}><Wall z={-0.6} c="#0c1428"/><AiNet f={30} p={[4.75,4.05,-0.5]} s={0.8} n={130} power={1.8}/><pointLight position={[1.5,3.5,4]} intensity={40} color="#8fb4ff" distance={12}/><Breaker p={[2.5,2.0,0]} s={1.3}/><Arm p={[3.55,2.98,0.6]} rz={Math.PI/2} s={1.25}/><pointLight position={[3,2.6,3]} intensity={34} color="#ffd0d0" distance={9}/></Canvas3><Shade/>
    <div style={{position:'absolute',left:70,top:100}}><T size={170}>止められたのは</T><T size={320} color="#ffe14a" style={{marginTop:0}}>何時？</T><T size={124} color="#ff3b3b" style={{marginTop:22}}>超知能の24時間</T></div></AbsoluteFill>;
  return <AbsoluteFill style={{background:'#02040d'}}><Sky/><Canvas3 cam={[0,2.2,9]} look={[0,2.3,0]}><Floor c="#0a1228"/><AiNet f={30} p={[3.9,3.4,-1]} s={2.3} n={170} power={1.9}/><Person p={[2.5,0,2.6]} s={1.25} {...HAYATO} rot={0.3}/></Canvas3><Shade/>
    <div style={{position:'absolute',left:70,top:80}}><T size={150} color="#ffe14a">誰も気づかない</T><T size={250} style={{marginTop:8}}>人類が</T><T size={280} color="#ff3b3b" style={{marginTop:-6}}>負けた日</T></div></AbsoluteFill>;
};
