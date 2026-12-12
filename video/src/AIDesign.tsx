import React,{useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {SANS,Sky,Canvas3,rnd} from './Pilot';
import {Glow} from './Ep';
// A: 暁の光球
export const AiSun:React.FC<any>=({f=0,p=[0,0,0],s=1,power=1})=>(<group position={p} scale={s}>
  <group position={[0,0,-0.4]}><Glow r={2.3} color="#ffb060" o={0.22*power}/><Glow r={1.3} color="#ffe2a0" o={0.3*power}/></group>
  <mesh><sphereGeometry args={[0.8,48,48]}/><meshStandardMaterial color="#ffd9a0" emissive="#ff9a3a" emissiveIntensity={0.55+0.5*power} roughness={.35}/></mesh>
  <mesh><sphereGeometry args={[0.52,32,32]}/><meshBasicMaterial color="#fff6dc" transparent opacity={0.55+0.3*power}/></mesh>
  <group rotation={[1.2,f*0.02,0.3]}><mesh><torusGeometry args={[1.15,0.025,8,96]}/><meshBasicMaterial color="#ffe9c2"/></mesh><mesh position={[1.15,0,0]}><sphereGeometry args={[0.07,12,12]}/><meshBasicMaterial color="#ffffff"/></mesh></group>
  <group rotation={[0.5,-f*0.015,1.1]}><mesh><torusGeometry args={[1.38,0.015,8,96]}/><meshBasicMaterial color="#ffc988" transparent opacity={.8}/></mesh></group>
</group>);
// B: つながる点の球（n=点の数。賢いほど多い。dead=止まった状態）
export const AiNet:React.FC<any>=({f=0,p=[0,0,0],s=1,power=1,n=46,dead=0,col='#8fe0ff'})=>{const g=useMemo(()=>{const pts:THREE.Vector3[]=[];for(let i=0;i<n;i++){const u=(i+0.5)/n*2-1,t=i*2.399963;const q=Math.sqrt(1-u*u);pts.push(new THREE.Vector3(q*Math.cos(t),u,q*Math.sin(t)));}const thr=1.19*Math.sqrt(4*Math.PI/n);const seg:number[]=[];for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++)if(pts[i].distanceTo(pts[j])<thr){seg.push(pts[i].x,pts[i].y,pts[i].z,pts[j].x,pts[j].y,pts[j].z);}const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(seg,3));return {pts,lg};},[n]);
  const mix=(c:string)=>new THREE.Color(c).lerp(new THREE.Color('#4a5270'),dead).getStyle();const pr=0.03*Math.sqrt(46/n)+0.012;
  return <group position={p} scale={s} userData={{float:1}}><group position={[0,0,-0.4]}><Glow r={2.0} color={mix(col==='#8fe0ff'?'#6fd0ff':col)} o={0.2*power*(1-dead)}/></group><group rotation={[0.3,f*0.012,0]}><lineSegments geometry={g.lg}><lineBasicMaterial color={mix(col)} transparent opacity={0.75-0.3*dead}/></lineSegments>{g.pts.map((v,i)=><mesh key={i} position={[v.x,v.y,v.z]}><sphereGeometry args={[pr+0.018*((i*7)%3)/2*Math.sqrt(46/n),10,10]}/><meshBasicMaterial color={mix(i%5===0?'#ffffff':(col==='#8fe0ff'?'#bfeaff':col))}/></mesh>)}</group><mesh><sphereGeometry args={[0.16,24,24]}/><meshBasicMaterial color={mix('#eaffff')}/></mesh></group>;};
// C: レンズの目
export const AiEye:React.FC<any>=({f=0,p=[0,0,0],s=1,power=1})=>(<group position={p} scale={s}>
  <group position={[0,0,-0.4]}><Glow r={1.9} color="#6fd0ff" o={0.14*power}/></group>
  <mesh><sphereGeometry args={[0.95,48,48]}/><meshStandardMaterial color="#3a4770" roughness={.35} metalness={.3} emissive="#1a2a55" emissiveIntensity={0.6}/></mesh>
  <mesh position={[0,0,0.78]}><torusGeometry args={[0.46,0.07,16,64]}/><meshStandardMaterial color="#c9d6f0" metalness={.7} roughness={.25}/></mesh>
  <mesh position={[0,0,0.8]}><circleGeometry args={[0.42,48]}/><meshBasicMaterial color="#061226"/></mesh>
  <mesh position={[0,0,0.82]}><ringGeometry args={[0.2,0.33,48]}/><meshBasicMaterial color="#6fd0ff" transparent opacity={0.5+0.5*power}/></mesh>
  <mesh position={[0,0,0.83]}><circleGeometry args={[0.1,32]}/><meshBasicMaterial color="#eaffff"/></mesh>
  <mesh position={[0.14,0.16,0.84]}><circleGeometry args={[0.04,16]}/><meshBasicMaterial color="#ffffff"/></mesh>
</group>);
const L:React.FC<any>=({x,t,d})=>(<div style={{position:'absolute',left:x-300,width:600,top:700,textAlign:'center',fontFamily:SANS,color:'#fff'}}><div style={{fontWeight:900,fontSize:56}}>{t}</div><div style={{fontWeight:700,fontSize:30,color:'#cfe0ff',marginTop:10,lineHeight:1.5,whiteSpace:'pre-line'}}>{d}</div></div>);
export const AIDesign:React.FC=()=>(<AbsoluteFill style={{background:'#02040d'}}><Sky/><Canvas3 cam={[0,0.6,9]} look={[0,0,0]}><AiSun f={40} p={[-2.6,1.2,0]} s={1.05}/><AiNet f={40} p={[2.6,1.2,0]} s={1.4}/></Canvas3>
  <L x={530} t="A 夜明けの光球" d={"名前「アカツキ（暁）」に合わせた\n小さな太陽。明るさで力を表す"}/><L x={1390} t="B つながる点の球" d={"脳の神経のように点と線が\nつながった球。賢くなると点が増える"}/></AbsoluteFill>);
