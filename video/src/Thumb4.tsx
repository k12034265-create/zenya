// 4本目のサムネ3案（A：ジオラマ／B：物を大きく／C：人形の反応）
import React from 'react';
import {AbsoluteFill} from 'remotion';
import * as K from './DKit';
import {Museum} from './E4W';
import {SANS,SERIF} from './Pilot';
const {D}=K;
const A=(s:string)=>0;
// 文字：白い極太＋紺のフチ（明るい背景で読めるように）
const T:React.FC<any>=({children,size,color='#fff',stroke='#14213f',sw=16,style})=>(<div style={{fontFamily:SANS,fontWeight:900,fontSize:size,lineHeight:1.08,whiteSpace:'nowrap',color,WebkitTextStroke:`${sw}px ${stroke}`,paintOrder:'stroke fill',filter:'drop-shadow(0 10px 18px rgba(20,33,63,.45))',...style}}>{children}</div>);
const Band:React.FC<any>=({children,x=70,y=900})=>(<div style={{position:'absolute',left:x,top:y,background:'#f2b632',color:'#14213f',fontFamily:SANS,fontWeight:900,fontSize:48,padding:'8px 28px',borderRadius:10,boxShadow:'0 8px 18px rgba(20,33,63,.3)'}}>{children}</div>);

export const Thumb4:React.FC<{v:number}>=({v})=>{
  if(v===1){ // A：博物館のジオラマ、奥の空のケースに矢印
    const cam={cam:[8.6,2.9,6.6],look:[12.6,1.8,-0.2],fov:42};const n=K.proj3(cam.cam,cam.look,cam.fov,[14.4,2.9,0]);
    return <AbsoluteFill><K.DStage cam={cam.cam} look={cam.look} fov={cam.fov} mood="day" tilt={0} area={24}><Museum i={11} f={0} g={300} T={90} A={A} shot={cam}/></K.DStage>
      <svg width={1920} height={1080} style={{position:'absolute'}}><defs><marker id="ah" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#e0453a"/></marker></defs>
        <path d={`M ${n[0]-330} ${n[1]-250} Q ${n[0]-120} ${n[1]-300} ${n[0]-40} ${n[1]-110}`} stroke="#e0453a" strokeWidth={26} fill="none" strokeLinecap="round" markerEnd="url(#ah)"/></svg>
      <div style={{position:'absolute',left:70,top:60}}><T size={120}>人類の発明、</T><T size={170} style={{marginTop:10}}>次で<span style={{color:'#e0453a'}}>最後</span>？</T></div>
      <Band>超知能の前夜</Band></AbsoluteFill>;}
  if(v===2){ // B：AIの球に「承認」のハンコがドン
    const cam={cam:[0,2.6,8.8],look:[0.8,2.0,0],fov:34};const n=K.proj3(cam.cam,cam.look,cam.fov,[2.4,2.0,0]);
    return <AbsoluteFill><K.DStage cam={cam.cam} look={cam.look} fov={cam.fov} mood="day" tilt={0} area={12}>
      <K.BaseBoard w={12} d={8} kind="tile"/><K.OrbStand p={[2.4,0,0]} s={1.1}/><K.Orb p={[2.4,2.0,0]} s={1.0} f={40} ring={false}/>
      <group position={[2.4,2.95,0.2]} rotation={[0,0,-0.12]}><K.Stamp s={1.3}/></group>
      <K.Town f={120}/><K.Cloud p={[-4,9,-24]} s={3}/></K.DStage>
      <div style={{position:'absolute',left:n[0],top:n[1],transform:'translate(-50%,-50%) rotate(-12deg)',border:'14px solid #e0453a',borderRadius:30,padding:'4px 40px',fontFamily:SERIF,fontWeight:900,fontSize:150,color:'#e0453a',background:'rgba(255,255,255,.6)'}}>承認</div>
      <div style={{position:'absolute',left:70,top:120}}><T size={110}>人間の仕事は</T><T size={210} style={{marginTop:16}}><span style={{color:'#e0453a'}}>ハンコ</span>だけ</T></div>
      <Band>AIが、次のAIを作る</Band></AbsoluteFill>;}
  // C：固まる研究員と、後ろで大きくなるAI
  const cam={cam:[2.6,1.9,3.6],look:[0.2,1.6,-1.0],fov:38};
  return <AbsoluteFill><K.DStage cam={cam.cam} look={cam.look} fov={cam.fov} mood="day" tilt={0} area={12}>
    <K.RoomShell w={12} d={9} wallL="#e3ebf2" wallB="#f4f1ea" win={[-1.0,5.0]}/>
    <K.Orb p={[-2.2,2.8,-3.8]} s={2.0} f={50} n={160} ring={false}/>
    <K.Desk p={[1.0,0,-0.2]} w={1.6}/><K.Doll p={[1.0,0,0.35]} rot={-0.35} kind="m" body="#8cb4d9" hair="#3a2a20" face="fear" armR={1.4}/>
    <group position={[0.7,0.8,-0.25]}><K.Stamp s={0.3}/></group>
    <K.Town f={90}/></K.DStage>
    <div style={{position:'absolute',left:70,top:90}}><T size={120}>AIが、</T><T size={170} style={{marginTop:6}}><span style={{color:'#f2b632'}}>次のAI</span>を</T><T size={170}>作り始めた</T></div>
    <Band x={70} y={930}>人類最後の発明</Band></AbsoluteFill>;
};

// ---- ホラー版（v=4,5,6） ----
const Vig:React.FC<{o?:number}>=({o=1})=><AbsoluteFill style={{boxShadow:`inset 0 0 300px 110px rgba(120,0,8,${0.75*o})`,background:`radial-gradient(ellipse 75% 70% at 60% 50%, transparent 45%, rgba(10,0,2,${0.55*o}) 100%)`}}/>;
const TH:React.FC<any>=({children,size,color='#fff',style})=>(<div style={{fontFamily:SANS,fontWeight:900,fontSize:size,lineHeight:1.08,whiteSpace:'nowrap',color,WebkitTextStroke:'14px #0b0204',paintOrder:'stroke fill',filter:'drop-shadow(0 10px 20px rgba(0,0,0,.8))',...style}}>{children}</div>);
const R='#ff3b2f';
export const Thumb4H:React.FC<{v:number}>=({v})=>{
  if(v===1){const cam={cam:[8.6,2.9,6.6],look:[12.6,1.8,-0.2],fov:42};const n=K.proj3(cam.cam,cam.look,cam.fov,[14.4,1.8,0]);
    return <AbsoluteFill style={{background:'#000'}}><K.DStage cam={cam.cam} look={cam.look} fov={cam.fov} mood="horror" tilt={0} area={24}><Museum i={11} f={0} g={300} T={90} A={A} shot={cam}/>
      <K.Orb p={[14.4,1.85,0]} s={0.42} f={60} c={D.red} ring={false}/></K.DStage>
      <AbsoluteFill style={{background:'rgba(6,2,10,.62)'}}/>
      <AbsoluteFill style={{background:`radial-gradient(circle 260px at ${n[0]}px ${n[1]}px, rgba(255,40,30,.6), transparent 70%)`,mixBlendMode:'screen'}}/>
      <Vig/>
      <div style={{position:'absolute',left:70,top:70}}><TH size={110}>人類の発明、</TH><TH size={180} style={{marginTop:10}}>次で<span style={{color:R}}>最後</span>？</TH></div>
      <Band y={930}>人類最後の発明</Band></AbsoluteFill>;}
  if(v===2){const cam={cam:[0,2.6,8.8],look:[0.8,2.0,0],fov:34};const n=K.proj3(cam.cam,cam.look,cam.fov,[2.4,2.0,0]);
    return <AbsoluteFill style={{background:'#000'}}><K.DStage cam={cam.cam} look={cam.look} fov={cam.fov} mood="horror" tilt={0} area={12}>
      <K.BaseBoard w={12} d={8} kind="tile"/><K.OrbStand p={[2.4,0,0]} s={1.1}/><K.Orb p={[2.4,2.0,0]} s={1.0} f={40} ring={false}/>
      <group position={[2.4,2.95,0.2]} rotation={[0,0,-0.12]}><K.Stamp s={1.3}/></group></K.DStage>
      <AbsoluteFill style={{background:'rgba(8,4,12,.4)'}}/>
      <div style={{position:'absolute',left:n[0],top:n[1],transform:'translate(-50%,-50%) rotate(-12deg)',border:`14px solid ${R}`,borderRadius:30,padding:'4px 40px',fontFamily:SERIF,fontWeight:900,fontSize:150,color:R,textShadow:'0 0 6px rgba(255,30,20,.9), 0 14px 10px rgba(150,0,0,.8)',boxShadow:'0 0 30px rgba(255,30,20,.5)',filter:'url(#bleed)'}}>承認</div>
      <svg width={0} height={0}><filter id="bleed"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="14"/></filter></svg>
      <Vig/>
      <div style={{position:'absolute',left:70,top:120}}><TH size={110}>人間の仕事は、</TH><TH size={210} style={{marginTop:16}}><span style={{color:R}}>ハンコ</span>だけ</TH></div>
      <Band>AIが、次のAIを作る</Band></AbsoluteFill>;}
  const cam={cam:[2.6,1.9,3.6],look:[0.2,1.8,-1.0],fov:40};const fc=K.proj3(cam.cam,cam.look,cam.fov,[1.0,1.35,0.35]);
  return <AbsoluteFill style={{background:'#000'}}><K.DStage cam={cam.cam} look={cam.look} fov={cam.fov} mood="horror" tilt={0} area={12}>
    <K.RoomShell w={12} d={9} wallL="#e3ebf2" wallB="#f4f1ea" win={[-1.0,5.0]}/>
    <K.Orb p={[-2.0,3.0,-3.6]} s={3.0} f={50} n={170} c={D.red} ring={false}/>
    <K.Desk p={[1.0,0,-0.2]} w={1.6}/><K.Doll p={[1.0,0,0.35]} rot={-0.35} kind="m" body="#8cb4d9" hair="#3a2a20" face="fear" armR={1.4}/>
    <K.Town f={90} lit={1}/></K.DStage>
    <AbsoluteFill style={{background:'rgba(8,4,12,.35)'}}/>
    <AbsoluteFill style={{background:`radial-gradient(circle 230px at ${fc[0]}px ${fc[1]+90}px, rgba(255,40,30,.4), transparent 70%)`,mixBlendMode:'screen'}}/>
    <Vig/>
    <div style={{position:'absolute',left:70,top:90}}><TH size={120}>AIが、</TH><TH size={170} style={{marginTop:6}}><span style={{color:R}}>次のAI</span>を</TH><TH size={170}>作り始めた</TH></div>
    <Band x={70} y={930}>人類最後の発明</Band></AbsoluteFill>;
};
