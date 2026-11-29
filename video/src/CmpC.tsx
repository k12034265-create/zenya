import React,{useMemo} from 'react';
import {AbsoluteFill,useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SERIF,rnd} from './Pilot';
import {C,Sub3,Chrome3} from './E3Kit';
import {proj} from './Kit';

// ---- テクスチャ ----
const woodTex=(base:string,line:string,planks=6,seed=1)=>{const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d')!;x.fillStyle=base;x.fillRect(0,0,512,512);const r=rnd(seed);
  for(let p=0;p<planks;p++){const y0=p*512/planks;x.fillStyle=`rgba(0,0,0,${0.03+r()*0.05})`;x.fillRect(0,y0,512,512/planks);x.fillStyle=line;x.fillRect(0,y0,512,2);x.fillRect(r()*512,y0,2,512/planks);
    for(let k=0;k<14;k++){x.strokeStyle=`rgba(90,55,25,${0.05+r()*0.08})`;x.lineWidth=1;x.beginPath();const yy=y0+r()*512/planks;x.moveTo(0,yy);for(let xx=0;xx<=512;xx+=32)x.lineTo(xx,yy+Math.sin(xx/40+k)*2);x.stroke();}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t;};
const M:React.FC<any>=({c='#fff',map,r=0.8})=><meshStandardMaterial color={c} map={map} roughness={r}/>;
const B:React.FC<any>=({p=[0,0,0],s=[1,1,1],c='#ccc',map,r=[0,0,0],rough=0.8})=>(<mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={s}/><M c={c} map={map} r={rough}/></mesh>);
const Cy:React.FC<any>=({p=[0,0,0],r1=0.5,r2,h=1,c='#ccc',seg=24})=>(<mesh position={p} castShadow receiveShadow><cylinderGeometry args={[r1,r2??r1,h,seg]}/><M c={c}/></mesh>);
const Sp:React.FC<any>=({p=[0,0,0],r=0.5,c='#ccc',s=[1,1,1]})=>(<mesh position={p} scale={s} castShadow receiveShadow><sphereGeometry args={[r,24,24]}/><M c={c} r={0.6}/></mesh>);

// ---- 人形（木のこけし風）----
const Doll:React.FC<any>=({p=[0,0,0],rot=0,dress='#f2a3b3',hair='#7a5132',glasses=false,s=1,step=0,male=false})=>(<group position={p} rotation={[0,rot,0]} scale={s}>
  <Cy p={[0,0.03,0]} r1={0.42} h={0.06} c="#d7b48a"/>
  {male?<><Cy p={[-0.1,0.32,Math.sin(step)*0.08]} r1={0.08} h={0.5} c="#4a5878"/><Cy p={[0.1,0.32,-Math.sin(step)*0.08]} r1={0.08} h={0.5} c="#4a5878"/><Cy p={[0,0.85,0]} r1={0.2} r2={0.24} h={0.6} c={dress}/></>
   :<><Cy p={[-0.09,0.22,0]} r1={0.06} h={0.3} c="#f1d9bd"/><Cy p={[0.09,0.22,0]} r1={0.06} h={0.3} c="#f1d9bd"/><Cy p={[0,0.72,0]} r1={0.17} r2={0.36} h={0.7} c={dress}/><B p={[0,0.88,0.17]} s={[0.12,0.3,0.02]} c="#ffffff"/></>}
  <Cy p={[-0.27,0.86,0]} r1={0.055} h={0.42} c={dress}/><Cy p={[0.27,0.86,0]} r1={0.055} h={0.42} c={dress}/>
  <Sp p={[0,1.38,0]} r={0.32} c="#f3dcc2"/>
  <Sp p={[0,1.48,-0.04]} r={0.335} c={hair} s={[1,0.82,1]}/>{!male&&<Sp p={[0,1.6,-0.28]} r={0.13} c={hair}/>}
  <Sp p={[-0.11,1.38,0.29]} r={0.03} c="#2a2018"/><Sp p={[0.11,1.38,0.29]} r={0.03} c="#2a2018"/>
  <Sp p={[-0.18,1.3,0.27]} r={0.05} c="#f5b5b0"/><Sp p={[0.18,1.3,0.27]} r={0.05} c="#f5b5b0"/>
  {glasses&&[-0.11,0.11].map(x=><mesh key={x} position={[x,1.38,0.3]}><torusGeometry args={[0.075,0.012,8,24]}/><meshStandardMaterial color="#6b4a2e"/></mesh>)}
</group>);
const Pot:React.FC<any>=({p=[0,0,0],s=1})=>(<group position={p} scale={s}><Cy p={[0,0.15,0]} r1={0.16} r2={0.12} h={0.3} c="#c9774e"/>{[0,1,2,3,4,5].map(k=><mesh key={k} position={[Math.cos(k*1.05)*0.1,0.42+(k%3)*0.08,Math.sin(k*1.05)*0.1]} rotation={[Math.cos(k)*0.5,k,Math.sin(k)*0.5]} castShadow><sphereGeometry args={[0.12,10,10]}/><meshStandardMaterial color={k%2?'#5f9e6e':'#7fb88a'}/></mesh>)}</group>);
const Books:React.FC<any>=({p=[0,0,0],w=1.4,seed=2})=>{const r=rnd(seed);const a:any[]=[];let x=-w/2+0.04;while(x<w/2-0.08){const bw=0.06+r()*0.06,bh=0.26+r()*0.12;a.push([x+bw/2,bh,bw,['#b8524a','#d9a441','#5b7fa6','#7aa36e','#e8dcc8','#8a6a9e','#c97a4a'][Math.floor(r()*7)]]);x+=bw+0.01;}return <group position={p}>{a.map((b,i)=><B key={i} p={[b[0],b[1]/2,0]} s={[b[2],b[1],0.26]} c={b[3]}/>)}</group>;};
const Shelf:React.FC<any>=({p=[0,0,0],w=1.6,h=2.6,n=5,rot=0,wood})=>(<group position={p} rotation={[0,rot,0]}><B p={[0,h/2,-0.18]} s={[w,h,0.04]} c="#b88a5c" map={wood}/>{[-w/2,w/2].map(x=><B key={x} p={[x,h/2,0]} s={[0.06,h,0.4]} c="#b88a5c" map={wood}/>)}
  {Array.from({length:n},(_,k)=>{const y=0.06+k*(h-0.1)/(n-1);return <React.Fragment key={k}><B p={[0,y,0]} s={[w,0.05,0.4]} c="#b88a5c" map={wood}/>{k<n-1&&<Books p={[0,y+0.025,0]} w={w-0.1} seed={k+3}/>}</React.Fragment>;})}</group>);
const Mon:React.FC<any>=({p=[0,0,0],rot=0})=>(<group position={p} rotation={[0,rot,0]}><B p={[0,0.03,0]} s={[0.3,0.04,0.22]} c="#d9d4cc"/><B p={[0,0.2,-0.05]} s={[0.05,0.3,0.04]} c="#d9d4cc"/><B p={[0,0.48,0]} s={[0.78,0.5,0.06]} c="#e6e1d8"/><mesh position={[0,0.48,0.035]}><planeGeometry args={[0.68,0.4]}/><meshStandardMaterial color="#cfe2ef" emissive="#cfe2ef" emissiveIntensity={0.15}/></mesh></group>);
const Chair:React.FC<any>=({p=[0,0,0],rot=0,wood})=>(<group position={p} rotation={[0,rot,0]}><B p={[0,0.48,0]} s={[0.5,0.05,0.5]} c="#c99a6b" map={wood}/><B p={[0,0.8,-0.23]} s={[0.5,0.55,0.05]} c="#c99a6b" map={wood}/>{[[-0.21,-0.21],[0.21,-0.21],[-0.21,0.21],[0.21,0.21]].map((q,k)=><B key={k} p={[q[0],0.24,q[1]]} s={[0.05,0.48,0.05]} c="#a87c52"/>)}</group>);
const Desk:React.FC<any>=({p=[0,0,0],w=2.2,d=0.9,rot=0,wood})=>(<group position={p} rotation={[0,rot,0]}><B p={[0,0.76,0]} s={[w,0.07,d]} c="#d4a879" map={wood}/>{[[-w/2+0.08,-d/2+0.08],[w/2-0.08,-d/2+0.08],[-w/2+0.08,d/2-0.08],[w/2-0.08,d/2-0.08]].map((q,k)=><B key={k} p={[q[0],0.38,q[1]]} s={[0.07,0.76,0.07]} c="#b88a5c"/>)}<B p={[w/2-0.4,0.5,0]} s={[0.7,0.5,d-0.1]} c="#d4a879" map={wood}/></group>);
const Lamp:React.FC<any>=({p=[0,0,0]})=>(<group position={p}><Cy p={[0,0.02,0]} r1={0.12} h={0.04} c="#e8e0d2"/><Cy p={[0,0.25,0]} r1={0.02} h={0.45} c="#c9a774"/><Cy p={[0,0.52,0]} r1={0.1} r2={0.2} h={0.24} c="#fbf1de"/><pointLight position={[0,0.45,0]} intensity={0.6} distance={2.5} color="#ffd9a0"/></group>);
// AIの球（青い点と線、光は控えめ）
const Orb:React.FC<any>=({p=[0,0,0],s=1,f=0,n=160})=>{const g=useMemo(()=>{const pts:THREE.Vector3[]=[];for(let i=0;i<n;i++){const u=(i+0.5)/n*2-1,t=i*2.399963;const q=Math.sqrt(1-u*u);pts.push(new THREE.Vector3(q*Math.cos(t),u,q*Math.sin(t)));}const thr=1.2*Math.sqrt(4*Math.PI/n);const seg:number[]=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(pts[i].distanceTo(pts[j])<thr)seg.push(pts[i].x,pts[i].y,pts[i].z,pts[j].x,pts[j].y,pts[j].z);const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(seg,3));return {pts,lg};},[n]);
  return <group position={p} scale={s}><mesh><sphereGeometry args={[1.02,32,32]}/><meshStandardMaterial color="#cfe9ff" transparent opacity={0.22} emissive="#8fd0ff" emissiveIntensity={0.15}/></mesh><group rotation={[0.3,f*0.012,0]}><lineSegments geometry={g.lg}><lineBasicMaterial color="#2f86d6" transparent opacity={0.9}/></lineSegments>{g.pts.map((v,i)=><mesh key={i} position={[v.x,v.y,v.z]}><sphereGeometry args={[0.042,8,8]}/><meshBasicMaterial color={i%4?'#4aa3ee':'#1d5fae'}/></mesh>)}</group><mesh><sphereGeometry args={[0.2,20,20]}/><meshBasicMaterial color="#3d9be8"/></mesh><pointLight intensity={1.2} distance={4} color="#9fd6ff"/></group>;};
// 窓の外の街
const Town:React.FC<any>=({z=-13})=>{const L=useMemo(()=>{const r=rnd(4);const a:any[]=[];for(let row=0;row<3;row++){let x=-10;while(x<14){const w=1+r()*1.6,h=1.2+r()*(1.2+row*1.6);a.push([x+w/2,z-row*3,w,h,['#f3d7c8','#f6e6c4','#cfe0e8','#e9c9c4','#dfe8d0','#f1e0d6'][Math.floor(r()*6)]]);x+=w+0.3+r()*0.5;}}return a;},[z]);
  return <group>{L.map((b,i)=><group key={i} position={[b[0],0,b[1]]}><B p={[0,b[3]/2,0]} s={[b[2],b[3],1.2]} c={b[4]}/>{Array.from({length:Math.floor(b[3]/0.6)},(_,k)=><B key={k} p={[0,0.5+k*0.6,0.61]} s={[b[2]*0.7,0.22,0.02]} c="#a8c6dc"/>)}<B p={[0,b[3]+0.08,0]} s={[b[2]+0.1,0.16,1.3]} c="#c98a6a"/></group>)}
    <B p={[2,0.01,z+1.8]} s={[30,0.02,1.6]} c="#d8d2c6"/>{Array.from({length:12},(_,k)=><group key={'t'+k} position={[-9+k*2,0,z+3]}><Cy p={[0,0.3,0]} r1={0.06} h={0.6} c="#8f6a48"/><Sp p={[0,0.85,0]} r={0.4} c={k%2?'#8cc49a':'#a7d3a0'}/></group>)}
    {Array.from({length:8},(_,k)=><group key={'p'+k} position={[-6+k*2.1,0,z+1.8+(k%2?0.4:-0.3)]}><Cy p={[0,0.25,0]} r1={0.09} h={0.4} c={['#d98c8c','#8cb4d9','#e6c37a','#9cc9a0'][k%4]}/><Sp p={[0,0.55,0]} r={0.12} c="#f3dcc2"/></group>)}
    <mesh position={[2,8,z-14]}><planeGeometry args={[80,30]}/><meshBasicMaterial color="#d6ecfa"/></mesh></group>;};

const Scene:React.FC<any>=({f=40})=>{const W=useMemo(()=>({floor:woodTex('#ecc79a','#c49565',8,1),base:woodTex('#b8865a','#8a5c34',3,2),furn:woodTex('#d4a879','#b0804f',4,3)}),[]);
  const X0=-6,X1=6,Z0=-4.5,Z1=4.5,H=3.6;
  return <>
    <hemisphereLight args={['#fff6ea','#f0e2d0',1.6]}/><ambientLight intensity={0.35}/><directionalLight position={[-8,14,9]} intensity={2.2} color="#fff3df" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-bias={-0.0005}/>
    {/* 台 */}<B p={[0,-0.35,0]} s={[X1-X0+0.6,0.7,Z1-Z0+0.6]} c="#b8865a" map={W.base}/>
    <mesh position={[0,0.005,0]} rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[X1-X0,Z1-Z0]}/><meshStandardMaterial color="#e0b07c" map={W.floor}/></mesh>
    {/* 左の壁（ピンク） */}<B p={[X0-0.12,H/2,0]} s={[0.24,H,Z1-Z0]} c="#f6e2dd"/><B p={[X0-0.12,H+0.04,0]} s={[0.3,0.08,Z1-Z0+0.06]} c="#ffffff"/>
    {/* 奥の壁（窓つき） */}{(()=>{const wx0=-0.6,wx1=4.6,wy0=1.15,wy1=3.2;return <group>
      <B p={[(X0+wx0)/2,H/2,Z0-0.12]} s={[wx0-X0,H,0.24]} c="#eaf0e4"/><B p={[(wx1+X1)/2,H/2,Z0-0.12]} s={[X1-wx1,H,0.24]} c="#eaf0e4"/>
      <B p={[(wx0+wx1)/2,wy0/2,Z0-0.12]} s={[wx1-wx0,wy0,0.24]} c="#eaf0e4"/><B p={[(wx0+wx1)/2,(wy1+H)/2,Z0-0.12]} s={[wx1-wx0,H-wy1,0.24]} c="#eaf0e4"/>
      {[wx0,wx0+(wx1-wx0)/3,wx0+2*(wx1-wx0)/3,wx1].map((x,k)=><B key={k} p={[x,(wy0+wy1)/2,Z0-0.05]} s={[0.1,wy1-wy0,0.12]} c="#c99a6b" map={W.furn}/>)}
      <B p={[(wx0+wx1)/2,wy0,Z0+0.02]} s={[wx1-wx0+0.2,0.08,0.3]} c="#c99a6b" map={W.furn}/><B p={[(wx0+wx1)/2,wy1,Z0-0.05]} s={[wx1-wx0,0.1,0.12]} c="#c99a6b"/>
      <B p={[0,H+0.04,Z0-0.12]} s={[X1-X0+0.3,0.08,0.3]} c="#ffffff"/></group>;})()}
    {/* 左の壁の飾り */}<B p={[X0+0.02,2.1,-1.0]} s={[0.04,1.0,1.8]} c="#ffffff"/>{[[-1.4,2.3],[-0.9,1.9],[-0.6,2.25]].map((q,k)=><mesh key={k} position={[X0+0.05,q[1],q[0]]} rotation={[0,Math.PI/2,0]}><torusGeometry args={[0.13,0.015,6,3]}/><meshStandardMaterial color="#555"/></mesh>)}
    <B p={[X0+0.03,2.4,1.6]} s={[0.04,0.7,0.6]} c="#e8d8b8"/><B p={[X0+0.05,2.4,1.6]} s={[0.02,0.55,0.45]} c="#bfd7e6"/>
    {/* 家具 */}<Shelf p={[X1-0.9,0,Z0+0.3]} w={1.5} h={2.8} wood={W.furn}/><Shelf p={[X0+0.35,0,Z0+1.4]} w={1.4} h={1.2} n={3} rot={Math.PI/2} wood={W.furn}/>
    <Desk p={[3.4,0,1.2]} w={2.4} rot={-0.05} wood={W.furn}/><Mon p={[3.0,0.8,1.0]}/><Mon p={[3.9,0.8,1.0]} rot={-0.2}/><B p={[3.2,0.82,1.45]} s={[0.7,0.03,0.24]} c="#e6e1d8"/><Chair p={[3.3,0,2.05]} rot={Math.PI} wood={W.furn}/><Pot p={[2.3,0.8,1.0]} s={0.7}/>
    <Desk p={[-2.6,0,-3.6]} w={2.0} d={0.8} wood={W.furn}/><Lamp p={[-3.2,0.8,-3.7]}/><Chair p={[-2.6,0,-2.8]} rot={Math.PI} wood={W.furn}/><Mon p={[-2.2,0.8,-3.8]}/>
    <Pot p={[X1-0.5,0,-1.6]} s={1.4}/><Pot p={[0.2,1.2,Z0+0.1]} s={0.6}/><Pot p={[X1-0.9,2.8,Z0+0.3]} s={0.6}/>
    {/* ラグ */}<B p={[0.3,0.02,0.6]} s={[5.2,0.02,3.6]} c="#e7b8ae"/><B p={[0.3,0.025,0.6]} s={[4.7,0.02,3.1]} c="#f0cbbf"/>
    {/* 紙 */}{[[2.1,2.6,0.3],[2.6,2.9,-0.4],[1.6,3.1,0.8]].map((q,k)=><B key={k} p={[q[0],0.04+k*0.003,q[1]]} s={[0.5,0.01,0.7]} r={[0,q[2],0]} c="#fffdf6"/>)}
    {/* 台座とAI */}<Cy p={[0.4,0.35,-0.1]} r1={0.5} r2={0.55} h={0.7} c="#f4f1ec"/><Cy p={[0.4,0.71,-0.1]} r1={0.42} h={0.03} c="#9fd6ff"/><Orb p={[0.4,1.95,-0.1]} s={0.95} f={f}/>
    {/* 人形 */}<Doll p={[-1.7,0.06,1.4]} rot={0.85} glasses/><Doll p={[-4.6,0.06,2.6]} rot={Math.PI/2+0.3} dress="#e8e0cc" hair="#3a2a1e" male step={0.6} s={0.95}/>
    <Town/>
  </>;};
const CAM=[7.5,8.6,11.5],LOOK=[0.2,0.9,-0.6];
export const CmpC:React.FC=()=>{const {width,height}=useVideoConfig();const n=proj(CAM,LOOK,32,[0.4,3.4,-0.1]);
  const cv=(blur:number)=><ThreeCanvas width={width} height={height} shadows gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping}} camera={{fov:32,position:CAM as any,near:0.1,far:200}} onCreated={({camera})=>{camera.lookAt(...(LOOK as [number,number,number]));}} style={{position:'absolute',filter:blur?`blur(${blur}px)`:undefined}}><Scene/></ThreeCanvas>;
  return <AbsoluteFill style={{background:'#d6ecfa'}}>{cv(0)}
    <AbsoluteFill style={{WebkitMaskImage:'linear-gradient(to bottom, black 0%, transparent 30%, transparent 72%, black 100%)'}}>{cv(5)}</AbsoluteFill>
    <div style={{position:'absolute',left:n[0],top:n[1]-40,transform:'translate(-50%,-50%) rotate(-6deg)',width:230,height:150,border:`8px solid ${C.red}`,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:SERIF,fontWeight:900,fontSize:110,color:C.red,background:'rgba(255,255,255,.85)'}}>40</div>
    <Sub3 text="結果は、10問中4問。40点でした。" dur={4}/><Chrome3 label="2027年 春" tag="もしも"/></AbsoluteFill>;};
