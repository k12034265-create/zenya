import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SANS,Sky,Globe,Clock,Canvas3} from './Pilot';
import {Breaker,Hand,PolyX,Wall} from './Ep';
const st=(c:string,w=14)=>({WebkitTextStroke:`${w}px #000`,paintOrder:'stroke fill' as any,color:c,textShadow:'0 10px 30px rgba(0,0,0,.9)'});
const T:React.FC<any>=({children,size,color='#fff',style})=>(<div style={{fontFamily:SANS,fontWeight:900,fontSize:size,lineHeight:1.08,letterSpacing:-2,...st(color,Math.round(size/11)),...style}}>{children}</div>);
export const Thumb:React.FC<{v:number}>=({v})=>{
  if(v===1) return <AbsoluteFill style={{background:'#02040d'}}><Sky/><Canvas3 cam={[0,0.2,7.2]} look={[-2.3,0,0]}><Globe f={40} scale={1.45} y={0}/></Canvas3><AbsoluteFill><Canvas3 cam={[0,0,11]} look={[-3.55,0,0]}><Clock f={0} hour={23.2} lit={23} scale={1.05}/></Canvas3></AbsoluteFill>
    <div style={{position:'absolute',left:70,top:90}}><T size={150} color="#ffe14a">超知能 誕生</T><T size={250} style={{marginTop:6}}>最初の</T><T size={290} color="#ff3b3b" style={{marginTop:-10}}>24時間</T></div></AbsoluteFill>;
  if(v===2) return <AbsoluteFill style={{background:'#060a18'}}><Canvas3 cam={[-1.2,2.0,6.0]} look={[1.6,1.9,0]} fov={38}><Wall z={-0.4} c="#0c1428"/><Breaker p={[2.6,1.6,0]} s={1.3}/><Hand p={[2.9,2.3,0.6]} rz={0.5} s={0.9}/><pointLight position={[3,2.4,3]} intensity={30} color="#ffd0d0" distance={9}/></Canvas3>
    <div style={{position:'absolute',left:70,top:110}}><T size={170}>止められたのは</T><T size={300} color="#ffe14a" style={{marginTop:4}}>何時？</T><T size={120} color="#ff3b3b" style={{marginTop:26}}>超知能の24時間</T></div></AbsoluteFill>;
  return <AbsoluteFill style={{background:'#02040d'}}><Sky/><Canvas3 cam={[0,1.3,8]} look={[-2.6,1.0,0]}><PolyX f={30} p={[0.9,1.2,0]} s={1.9} detail={1} glow={1.2}/></Canvas3>
    <div style={{position:'absolute',left:70,top:80}}><T size={140} color="#ffe14a">AIが黙った夜</T><T size={230} style={{marginTop:10}}>人類の未来が</T><T size={260} color="#ff3b3b" style={{marginTop:-4}}>決まった</T></div></AbsoluteFill>;
};
