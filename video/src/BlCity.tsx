// Blender製のglTF部品（bl/make_assets.py）で組んだ街。1本目の冒頭（夜→昼）に使う。
import React,{useMemo} from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {useGlb,Inst} from './GlbLib';

const SANS='"Noto Sans CJK JP","Hiragino Sans",sans-serif';
export const BL_NAMES=['bld_a','bld_b','bld_c','bld_d','bld_e','tree','car'];
const rr=(n:number)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const P=11;
const lerpC=(a:string,b:string,t:number)=>new THREE.Color(a).lerp(new THREE.Color(b),t);

const CamRig:React.FC<any>=({cam,look,fov})=>{const {camera}=useThree();const c=camera as THREE.PerspectiveCamera;c.position.set(cam[0],cam[1],cam[2]);c.fov=fov;c.lookAt(look[0],look[1],look[2]);c.updateProjectionMatrix();c.updateMatrixWorld();return null;};

// d: 0=夜 1=昼。空・光・影・窓の灯りをまとめて動かす
export const CityBl:React.FC<{a:Record<string,THREE.Object3D>;f:number;d:number;fogColor:string}>=({a,f,d,fogColor})=>{
  const em=Math.pow(Math.max(0,1-d*1.15),1.3)*0.9;
  Object.values(a).forEach(o=>o.traverse((m:any)=>{if(m.isMesh&&m.material&&m.material.emissiveMap)m.material.emissiveIntensity=em;}));
  const items=useMemo(()=>{const out:any[]=[];const kinds=['bld_a','bld_b','bld_c','bld_d','bld_e'];
    for(let i=-4;i<=3;i++)for(let j=-6;j<=1;j++){const sd=i*7+j*13+50;const cx=i*P,cz=j*P;
      if(rr(sd)<0.35){out.push({k:'bld_c',p:[cx-2.0,0.12,cz],ry:rr(sd+1)<0.5?0:Math.PI});out.push({k:'bld_e',p:[cx+2.1,0.12,cz+0.2],ry:rr(sd+2)<0.5?0:Math.PI});}
      else{const k=kinds[Math.floor(rr(sd+3)*3.99)];out.push({k,p:[cx,0.12,cz],ry:(rr(sd+4)<0.5?0:Math.PI)+(k==='bld_b'||k==='bld_d'?Math.PI/2*(rr(sd+5)<0.5?1:0):0)});}
    }return out;},[]);
  const trees=useMemo(()=>{const t:any[]=[];for(let i=-4;i<=3;i++)for(let j=-6;j<=1;j++){for(let k=0;k<4;k++){const sd=i*31+j*17+k*5;if(rr(sd)<0.55){const side=k%2?1:-1;const pos=k<2?[i*P+side*3.7,0.12,j*P+(rr(sd+1)-0.5)*6]:[i*P+(rr(sd+1)-0.5)*6,0.12,j*P+side*3.7];t.push({p:pos,s:0.8+rr(sd+2)*0.6});}}}return t;},[]);
  const cars=useMemo(()=>{const c:any[]=[];const cols=['#e4572e','#2e86de','#f4d35e','#f2f2f2','#3a3f47','#1fa37a'];for(let j=-6;j<=1;j++){for(let k=0;k<4;k++){c.push({z:j*P+P/2+(k%2?0.5:-0.5),dir:k%2?1:-1,x0:rr(j*9+k)*96,sp:0.09+rr(j+k*3)*0.05,col:cols[(j*3+k+12)%6]});}}return c;},[]);
  const span=96;
  return <group>
    <fog attach="fog" args={[fogColor,45,130]}/>
    <mesh rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[400,400]}/><meshStandardMaterial color="#6a707a" roughness={0.95}/></mesh>
    {Array.from({length:8*8},(_,n)=>{const i=-4+(n%8),j=-6+Math.floor(n/8);return <mesh key={'s'+n} position={[i*P,0.06,j*P]} receiveShadow castShadow><boxGeometry args={[8.2,0.12,8.2]}/><meshStandardMaterial color="#cfd2c8" roughness={0.9}/></mesh>;})}
    {Array.from({length:8},(_,n)=>{const j=-6+n;return Array.from({length:40},(_,m)=><mesh key={'l'+n+'_'+m} position={[-45+m*2.4+1.0,0.02,j*P+P/2]}><boxGeometry args={[1.1,0.01,0.08]}/><meshStandardMaterial color="#e9e6d8" roughness={0.8}/></mesh>);})}
    {items.map((it,i)=><Inst key={'bb'+i} o={a[it.k]} p={it.p} ry={it.ry}/>)}
    {trees.map((t,i)=><Inst key={'t'+i} o={a.tree} p={t.p} s={t.s}/>)}
    {cars.map((c,i)=>{const x=(((c.x0+c.sp*f*c.dir)%span)+span)%span-span/2;return <Inst key={'c'+i} o={a.car} p={[x,0.02,c.z]} ry={c.dir>0?0:Math.PI} s={1.15} tint={c.col}/>;})}
  </group>;
};

const bz=(A:number[],B:number[],C:number[],u:number)=>A.map((v,i)=>(1-u)*(1-u)*v+2*(1-u)*u*B[i]+u*u*C[i]);
export const BL_DUR=240;
// 1本目 scene3 と同じ「夜→昼の1日」。f=シーン内のフレーム、T=シーンの長さ
export const BlCityScene:React.FC<{f:number;T:number}>=({f,T})=>{
  const a=useGlb(BL_NAMES);const {width,height}=useVideoConfig();
  const q=Math.min(1,f/(T+14));const d=0.1+0.9*(0.5-0.5*Math.cos(q*Math.PI*2));
  const t=Math.min(1,f/T);const u=t*t*(3-2*t)*0.6+t*0.4;
  const cam=bz([14,17,27],[5.5,12,18],[5.5,7,6],u);const look=bz([2,4,0],[5.5,5,-8],[5.5,5,-20],u);
  const top=lerpC('#0a1330','#a9d6f5',d),bot=lerpC('#25356a','#e3f2fb',d);
  const sunC=lerpC('#a9c0ff','#fff3df',d);const sx=-18+36*q;const sun:[number,number,number]=[sx,7+15*Math.sin(Math.min(1,q*1.05)*Math.PI),12];
  return <AbsoluteFill style={{background:`linear-gradient(to bottom, ${top.getStyle()} 0%, ${bot.getStyle()} 62%, ${bot.getStyle()} 100%)`}}>
    {a&&<ThreeCanvas width={width} height={height} shadows gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:0.95+0.2*d}} camera={{fov:36,position:cam as any,near:0.1,far:300}}>
      <CamRig cam={cam} look={look} fov={36}/>
      <hemisphereLight args={[lerpC('#6f86c8','#fff6ea',d).getStyle(),lerpC('#2a3358','#f0e2d0',d).getStyle(),0.35+1.15*d]}/><ambientLight intensity={0.16+0.14*d}/>
      <directionalLight position={sun} intensity={0.25+2.35*d} color={sunC.getStyle()} castShadow shadow-mapSize-width={4096} shadow-mapSize-height={4096} shadow-camera-left={-34} shadow-camera-right={34} shadow-camera-top={34} shadow-camera-bottom={-34} shadow-camera-far={90} shadow-bias={-0.0004} shadow-normalBias={0.03}/>
      <directionalLight position={[-sun[0],sun[1]*0.5,sun[2]*0.6]} intensity={0.4*(0.3+0.7*d)} color="#dfeaff"/>
      <CityBl a={a} f={f} d={d} fogColor={bot.getStyle()}/>
    </ThreeCanvas>}
    <div style={{position:'absolute',left:0,right:0,top:0,height:'26%',backdropFilter:'blur(3px)',WebkitMaskImage:'linear-gradient(to bottom, black 0%, transparent 100%)'}}/>
    <div style={{position:'absolute',left:0,right:0,bottom:0,height:'24%',backdropFilter:'blur(3px)',WebkitMaskImage:'linear-gradient(to top, black 0%, transparent 100%)'}}/>
  </AbsoluteFill>;
};
export const BlCity:React.FC=()=>{
  const f=useCurrentFrame();
  return <AbsoluteFill>
    <BlCityScene f={f} T={BL_DUR}/>
    <div style={{position:'absolute',left:36,top:30,padding:'6px 20px',borderRadius:8,border:'2px solid rgba(255,255,255,.7)',background:'rgba(20,30,60,.55)',color:'#fff',fontFamily:SANS,fontWeight:800,fontSize:26,letterSpacing:3}}>OPENING</div>
    <div style={{position:'absolute',left:0,right:0,bottom:60,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:42,lineHeight:1.45,color:'#fff',WebkitTextStroke:'8px #111',paintOrder:'stroke fill',letterSpacing:2}}>その24時間、あなたの目に映るのは、<br/>いつもと同じ一日です。だから、誰も気づきません。</div>
  </AbsoluteFill>;
};
