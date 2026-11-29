import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SANS,SERIF,Canvas3} from './Pilot';
import {Box} from './Ep';
import {C,Bright,Sub3,Chrome3,LFloor,Desk3,Orb3,City3,WinWall,Shelf3,Plant3,Mon3,Walker} from './E3Kit';
import {Person,pj} from './Kit';
const CAM=[5.2,4.2,8.2],LOOK=[0.6,1.4,-0.6];
export const CmpA:React.FC=()=>{const f=40;const P=(p:number[])=>pj(p,CAM,LOOK);const n=P([2.2,3.4,-0.3]);return <AbsoluteFill><Bright/>
  <Canvas3 cam={CAM as any} look={LOOK as any}><ambientLight intensity={1.2}/><directionalLight position={[-4,9,6]} intensity={1.4} castShadow/>
    <LFloor c="#e6ecf5"/><WinWall f={f} wins={[[-3.4,2.5],[3.4,2.5]]} ww={3.0} wh={2.2}/>
    <mesh rotation={[0,Math.PI/2,0]} position={[-6,4,0]}><planeGeometry args={[20,8]}/><meshStandardMaterial color="#eef2f8"/></mesh>
    <Shelf3 p={[0,0,-2.15]} w={1.8}/><Plant3 p={[-5.2,0,-1.6]} f={f}/><Plant3 p={[5.4,0,-1.6]} f={f+30} s={1.2}/>
    <Walker f={f} z={-1.75} off={8.5} shirt="#cfe3d6"/>
    <Desk3 p={[-1.2,0,0.4]}/><Mon3 p={[-1.4,0.78,0.25]} f={f}/><Person p={[-1.3,0,1.2]} s={1.12} shirt="#f2a3a3" pants="#3a466b" rot={2.4}/>
    <mesh position={[2.2,0.5,-0.3]}><cylinderGeometry args={[0.7,0.8,1.0,32]}/><meshStandardMaterial color="#dfe6f2"/></mesh><Orb3 f={f} p={[2.2,1.95,-0.3]} s={0.6}/>
    {[0,1,2].map(k=><Box key={k} p={[4.4,0.4+k*0.02,1.2]} s={[0.5,0.02,0.7]} c="#ffffff"/>)}
  </Canvas3>
  <div style={{position:'absolute',left:n[0],top:n[1]-60,transform:'translate(-50%,-50%) rotate(-6deg)',width:230,height:150,border:`8px solid ${C.red}`,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:SERIF,fontWeight:900,fontSize:110,color:C.red,background:'rgba(255,255,255,.85)'}}>40</div>
  <Sub3 text="結果は、10問中4問。40点でした。" dur={4}/><Chrome3 label="2027年 春" tag="もしも"/></AbsoluteFill>;};
import {Img,staticFile} from 'remotion';
export const CmpB:React.FC=()=>(<AbsoluteFill style={{background:'#fff'}}><Img src={staticFile('cmpB.jpg')} style={{width:1920,height:1080,objectFit:'cover'}}/>
  <div style={{position:'absolute',left:860,top:200,transform:'translate(-50%,-50%) rotate(-6deg)',width:230,height:150,border:`8px solid ${C.red}`,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:SERIF,fontWeight:900,fontSize:110,color:C.red,background:'rgba(255,255,255,.85)'}}>40</div>
  <Sub3 text="結果は、10問中4問。40点でした。" dur={4}/><Chrome3 label="2027年 春" tag="もしも"/></AbsoluteFill>);
