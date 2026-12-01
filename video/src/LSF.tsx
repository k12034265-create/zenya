// 「The Longest Second」風 3分版：第2稿の1〜27文。カメラは一度も切らずに闇の中を進む
import React,{useMemo} from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence,OffthreadVideo,Img} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Orb} from './DKit';
import {Glow,glowTex,Room,City,DC,Dust,Grain,SIG} from './LS';
import scenes from './scenesF.json';
import {GAP,frames} from './Pilot';

const FPS=30;const L=scenes as any[];
const ST:number[]=[];{let at=0;for(const s of L){ST.push(at/FPS);at+=frames(s.dur)+GAP;}}
const END=ST[ST.length-1]+L[L.length-1].dur+2.5;export const LSF_DUR=Math.ceil(END*FPS);
const st=(i:number)=>ST[i-1];const en=(i:number)=>ST[i-1]+L[i-1].dur;
const at=(i:number,sub:string)=>{const tx=L[i-1].text as string;const k=Math.max(0,tx.indexOf(sub));return st(i)+L[i-1].dur*k/tx.length;};
const cl=(x:number)=>Math.max(0,Math.min(1,x));
const ease=(x:number)=>{const t=cl(x);return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const sm=(x:number)=>{const t=cl(x);return t*t*(3-2*t);};
const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
const Y=-18.8;
const T_GO=at(2,'判決は')+1.0,T_END=st(4);
const uSig=(s:number)=>{const x=cl((s-T_GO)/(T_END-T_GO));return 0.985*(0.45*x+0.55*ease(x));};

// ---------- 場所 ----------
const P={orb:V(-30,-13.5,-182),bal:V(-30,Y,-166),you:V(-30,Y,-196),loo:V(-24,Y,-206),box:V(-30,Y,-228),bal2:V(-30,Y,-242),jud:V(-30,Y,-258),hg:V(-30,Y,-276),jud2:V(-30,Y,-292),bal3:V(-30,Y,-308)};
const add=(v:THREE.Vector3,x:number,y:number,z:number)=>V(v.x+x,v.y+y,v.z+z);
// 各文の [始めのカメラ, 始めの注視点, 終わりのカメラ, 終わりの注視点]
const K4:any={
 4:[add(P.bal,2.6,3.2,13),add(P.bal,0,2.6,0),add(P.bal,0.8,3.0,11.4),add(P.bal,0,2.7,0)],
 5:[add(P.bal,0.8,3.0,11.4),add(P.bal,0,2.7,0),add(P.bal,0,3.4,13),add(P.bal,0,3.2,-4)],
 6:[add(P.you,1.6,2.0,6.5),add(P.you,0,1.6,0),add(P.you,0.8,2.1,5.2),add(P.you,0,1.9,0)],
 7:[add(P.you,0.6,2.4,4.6),add(P.you,0,2.4,0),add(P.you,0.3,2.5,4.0),add(P.you,0,2.5,0)],
 8:[add(P.you,3.5,2.8,9),add(P.you,3,1.2,-5),add(P.you,4.2,2.6,8),add(P.you,4,1.2,-6)],
 9:[add(P.loo,1.4,1.8,5.2),add(P.loo,0,1.3,0),add(P.loo,0.6,1.6,4.2),add(P.loo,0,1.3,0)],
 10:[add(P.loo,-1.5,2.4,6.4),add(P.loo,0,1.9,0),add(P.loo,-0.6,2.2,5.4),add(P.loo,0,2.0,0)],
 11:[add(P.box,1.8,1.4,9),add(P.box,0,1.8,0),add(P.box,1.2,1.3,7.6),add(P.box,0,1.9,0)],
 12:[add(P.box,0.8,1.8,7.2),add(P.box,0,1.3,0),add(P.box,0.4,1.6,6.4),add(P.box,0,1.2,0)],
 13:[add(P.box,4.2,2.0,7),add(P.box,1.2,1.2,1),add(P.box,3.6,1.8,6),add(P.box,1.2,1.2,1)],
 14:[add(P.box,0,2.2,7.2),add(P.box,0,2.0,1.5),add(P.box,0,2.0,6.2),add(P.box,0,2.0,1.5)],
 15:[add(P.box,-2.5,2.4,8),add(P.box,0,1.6,0),add(P.box,-4,3.6,6),add(P.box,0,1.2,-6)],
 16:[add(P.bal2,1.8,2.4,7.6),add(P.bal2,0,1.8,0),add(P.bal2,-0.6,2.1,5.6),add(P.bal2,-1.1,2.0,0)],
 17:[add(P.jud,0,2.6,10),add(P.jud,0,1.1,0),add(P.jud,0,2.3,9),add(P.jud,0,1.1,0)],
 18:[add(P.jud,-2.5,3.2,9),add(P.jud,0,0.8,0),add(P.jud,2.5,3.0,8.4),add(P.jud,0,0.8,0)],
 19:[add(P.jud,0,2.0,10.5),add(P.jud,0,1.6,0),add(P.jud,0,2.0,10.2),add(P.jud,0,1.6,0)],
 20:[add(P.jud,0,2.0,10.2),add(P.jud,0,1.6,0),add(P.jud,0,2.0,10.0),add(P.jud,0,1.6,0)],
 21:[add(P.jud,0,2.0,10.0),add(P.jud,0,1.6,0),add(P.jud,0,2.0,9.8),add(P.jud,0,1.6,0)],
 22:[add(P.jud,0,2.0,9.8),add(P.jud,0,1.6,0),add(P.jud,0,2.0,9.6),add(P.jud,0,1.6,0)],
 23:[add(P.jud,1.5,3.4,8.6),add(P.jud,0,0.4,2),add(P.jud,-1.5,3.4,8.2),add(P.jud,0,0.4,2)],
 24:[add(P.jud,0,3.0,9.2),add(P.jud,0,0.6,1),add(P.jud,0,2.4,7.6),add(P.jud,0,0.6,1)],
 25:[add(P.hg,0,2.6,10.5),add(P.hg,0,1.4,0),add(P.hg,0,2.4,9.6),add(P.hg,0,1.5,0)],
 26:[add(P.jud2,0,2.6,10),add(P.jud2,0,1.0,0),add(P.jud2,0,2.4,9),add(P.jud2,0,1.0,0)],
 27:[add(P.bal3,1.8,2.6,8),add(P.bal3,0,1.8,0),add(P.bal3,0.4,2.4,7.2),add(P.bal3,0,1.8,0)],
};

const P2={you2:V(-30,Y,-324),crowd:V(-30,Y,-354),rul:V(-30,Y,-392),bal4:V(-30,Y,-406),box2:V(-30,Y,-422),uk:V(-30,Y,-440),amz:V(-30,Y,-460),you3:V(-30,Y,-476),bal5:V(-30,Y,-490),just:V(-30,Y,-508),you4:V(-30,Y,-528),cn:V(-30,Y,-546),desk:V(-30,Y,-564),nl:V(-30,Y,-588),au:V(-30,Y,-616),orbC:V(-30,-15.5,-636),chat:V(-30,Y,-652),cases:V(-30,Y,-668),col:V(-30,Y,-684),bal6:V(-30,Y,-698),fr:V(-30,Y,-714),bal7:V(-30,Y,-730),kuga:V(-30,Y,-750),pig:V(-30,Y,-770),bal8:V(-30,Y,-786),aic:V(-30,Y,-806),rec:V(-30,Y,-826),pil:V(-30,Y,-848),just2:V(-30,Y,-870),bal9:V(-30,Y,-890)};
const fr=(p:THREE.Vector3,d=7,h=2.2,lh=1.4,x=0.8,push=0.9,lz=0)=>[add(p,x,h,d),add(p,0,lh,lz),add(p,x*0.4,h-0.15,d-push),add(p,0,lh,lz)];
Object.assign(K4,{
 28:fr(P2.you2,5.4,2.2,2.0),29:fr(P2.crowd,22,9,0,2,2,-2),30:fr(P2.crowd,16,6.5,1.8,0.5,1.5,-4),31:fr(P2.crowd,20,10,0,-1.5,2,-3),32:fr(P2.crowd,18,9,0,0,2,-3),
 33:fr(P2.crowd,9,3.6,2.4,1,1,4),34:fr(P2.rul,7,2.6,1.6,0.6),35:fr(P2.rul,6.4,2.4,1.6,-0.8),36:fr(P2.bal4,8,2.8,1.8),
 37:fr(P2.box2,7.6,2.4,1.4,1.2),38:fr(P2.uk,9,3.6,1.2,1.5),39:fr(P2.uk,8,5.5,0,0,1,2.5),40:fr(P2.uk,9,5,0.6,-1.4,1,1),41:fr(P2.uk,8,5.2,0,0.4,0.6,2.5),
 42:fr(P2.amz,5.2,2.2,1.2,0.7),43:fr(P2.amz,8,3.4,1.2,-1),44:fr(P2.you3,6.4,2.2,1.4,1),45:fr(P2.bal5,8.4,2.8,1.8,1.2),
 46:fr(P2.just,8.4,2.6,2.4,1),47:fr(P2.just,6.2,3.2,3.0,0.4),48:fr(P2.just,6.8,3.6,3.6,0.2,0.4),49:fr(P2.just,6.2,3.0,2.8,-1.4),50:fr(P2.just,5.4,3.4,3.3,0.8),51:fr(P2.just,9,2.4,2.0,0,1.5),
 52:fr(P2.you4,6,2.2,1.6,1),53:fr(P2.cn,14,8,0,0.6,2),54:fr(P2.desk,6.4,2.6,1.2,1),55:fr(P2.desk,7.6,3.2,1.6,-0.8),
 56:fr(P2.nl,16,9,0,1.5,2),57:fr(P2.nl,4.6,2.2,0.4,0.6,0.6,4.6),58:fr(P2.nl,17,11,0,-1,1.5),59:fr(P2.nl,12,5,2.5,0.4,1,-7),
 60:fr(P2.au,16,9,0,1.4,2,-2),61:fr(P2.au,8,2.6,1.0,0,1,1.5),62:fr(P2.au,14,8,0,-1,1.5,-2),
 63:fr(P2.orbC,10,0.8,0,1,1.5),64:fr(P2.chat,7.4,2.4,1.4,1),65:fr(P2.chat,6.2,2.2,1.2,-0.8),66:fr(P2.chat,7,2.4,1.4,0.6),
 67:fr(P2.cases,7.6,3.4,0.8,1),68:fr(P2.cases,7,3.4,0.8,-1),69:fr(P2.col,8,2.6,1.4,0.8),70:fr(P2.bal6,8.2,2.8,1.8),
 71:fr(P2.fr,6.4,2.4,2.0,1),72:fr(P2.fr,6.4,2.4,1.9,-0.8),73:fr(P2.fr,7.2,2.6,1.4,1.2),74:fr(P2.bal7,8,2.8,1.8,0.8),75:fr(P2.bal7,10,4.4,1.0,-1),
 76:fr(P2.kuga,10,3,1.4,1.4),77:fr(P2.kuga,6,2.4,1.2,0.6),78:fr(P2.kuga,9,3.6,0.6,-1),79:fr(P2.kuga,8,3.2,3.0,0),
 80:fr(P2.pig,7.4,2.6,0.8,1.2),81:fr(P2.pig,6,2.2,0.8,-0.8),82:fr(P2.bal8,8.4,2.8,1.8),
 83:fr(P2.aic,9,2.6,2.0,1),84:fr(P2.aic,9,2.4,1.8,-0.6),85:fr(P2.aic,8.6,2.4,1.6,0.4),86:fr(P2.aic,11,4,2.2,0),
 87:fr(P2.rec,10,3.6,1.6,1),88:fr(P2.rec,14,6,2.4,-1.2,2.5),89:[add(P2.rec,0.3,2.0,5.4),add(P2.rec,0,0.9,2.6),add(P2.rec,0.1,1.9,4.9),add(P2.rec,0,0.9,2.6)],
 90:fr(P2.pil,13,3.4,3,0),91:fr(P2.pil,8,3,3,0,0.6,0),92:fr(P2.pil,8,3,3,0,0.6,0),93:fr(P2.pil,8,3,3,0,0.6,0),94:fr(P2.pil,15,4,3.5,0,1),
 95:fr(P2.just2,8,3,2.8,1),96:fr(P2.just2,9,2.8,2.2,-1.2,1,3),97:[add(P2.just2,0.3,2.2,11),add(P2.just2,0,1.6,6),add(P2.just2,0.1,2.0,10.2),add(P2.just2,0,1.6,6)],98:[add(P2.just2,0,3.0,13.5),add(P2.just2,0,2.4,4.5),add(P2.just2,0,3.0,13),add(P2.just2,0,2.4,4.5)],99:fr(P2.bal9,8.6,2.8,1.8),100:fr(P2.bal9,11,3.6,2.0,0,2),
});
// 一部の場面は「注視点」をずらす（P.thisの横へ）
K4[91]=[add(P2.pil,-4,3,8),add(P2.pil,-4,3,0),add(P2.pil,-4,2.9,7.4),add(P2.pil,-4,3,0)];
K4[92]=[add(P2.pil,0,3,8),add(P2.pil,0,3,0),add(P2.pil,0,2.9,7.4),add(P2.pil,0,3,0)];
K4[93]=[add(P2.pil,4,3,8),add(P2.pil,4,3,0),add(P2.pil,4,2.9,7.4),add(P2.pil,4,3,0)];
const flightPose=(s:number)=>{const u=uSig(s);const sig=SIG.getPoint(u);
  if(s<T_GO){const k=ease(s/T_GO);return {cam:V(2.4,2.6,4.6).lerp(V(0.9,1.25,1.3),k),look:V(0.1,0.6,-0.4).lerp(V(0.3,0.74,0.25),k),sig,u};}
  const back=s<T_GO+1.5?0.012+0.02*ease((s-T_GO)/1.5):0.032;let cam=SIG.getPoint(Math.max(0,u-back)).add(V(0.35,0.28,0));let look=sig.clone();
  if(s<T_GO+1.5){const k=ease((s-T_GO)/1.5);cam=V(0.9,1.25,1.3).lerp(cam,k);look=V(0.3,0.74,0.25).lerp(look,k);}return {cam,look,sig,u};};
const poseAt=(s:number):{cam:THREE.Vector3,look:THREE.Vector3}=>{
  if(s<T_END)return flightPose(s);
  let i=4;for(let k=4;k<=100;k++)if(s>=st(k))i=k;
  const [c0,l0,c1,l1]=K4[i];const dur=(i<100?st(i+1):END)-st(i);const tr=Math.min(2.0,dur*0.35);
  const local=s-st(i);const drift=sm((local-tr)/(dur-tr));
  const cA=c0.clone().lerp(c1,drift),lA=l0.clone().lerp(l1,drift);
  if(local<tr){const prev=i===4?flightPose(T_END-0.001):(()=>{const q=K4[i-1];return {cam:q[2].clone(),look:q[3].clone()};})();const k=ease(local/tr);return {cam:prev.cam.clone().lerp(cA,k),look:prev.look.clone().lerp(lA,k)};}
  return {cam:cA,look:lA};};

// ---------- 小道具（実物に近い、控えめな質感） ----------
let _spt:THREE.Texture|null=null;const spotTex=()=>{if(_spt)return _spt;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d')!;const r=g.createRadialGradient(128,128,0,128,128,128);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(0.35,'rgba(255,255,255,.55)');r.addColorStop(0.7,'rgba(255,255,255,.15)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,256,256);_spt=new THREE.CanvasTexture(c);return _spt;};
let CAMZ=0;
const Spot:React.FC<any>=({p,r=2.4,c='#b9c6e2',o=0.3,li=3.2,h=4})=>Math.abs(p[2]-CAMZ)>45?null:(<group position={p}>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.005,0]}><planeGeometry args={[r*2.2,r*2.2]}/><meshBasicMaterial map={spotTex()} color={c} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending}/></mesh>
  <pointLight position={[0,h,0.8]} intensity={li} distance={h*2.4} decay={2} color="#eef2ff"/></group>);
const Person:React.FC<any>=({p,c='#c9ced8',s=1,bow=0,ry=0,hl=0,blind=0})=>(<group position={p} scale={s} rotation={[0,ry,0]}><group rotation={[bow*0.3,0,0]}>
  <mesh position={[0,0.78,0]}><capsuleGeometry args={[0.23,0.95,8,16]}/><meshStandardMaterial color={c} roughness={0.55} emissive={hl?'#f0c070':'#000'} emissiveIntensity={hl*0.35}/></mesh>
  <mesh position={[0,1.62,0]}><sphereGeometry args={[0.19,24,16]}/><meshStandardMaterial color={c} roughness={0.5} emissive={hl?'#f0c070':'#000'} emissiveIntensity={hl*0.35}/></mesh></group></group>);
const Judge:React.FC<any>=(p)=><Person {...p} c={p.hl?'#e6c98e':'#4a5164'}/>;
const Balance:React.FC<any>=({p,tilt=0,tex,s=1})=>{const a=tilt*0.22;const L1=V(-1.3*Math.cos(a),2.4-1.3*Math.sin(a)*-1,0),R1=V(1.3*Math.cos(a),2.4+1.3*Math.sin(a)*-1,0);const gold='#d4b06a';
  return <group position={p} scale={s}><mesh position={[0,0.04,0]}><cylinderGeometry args={[0.5,0.6,0.08,32]}/><meshStandardMaterial color="#1c1f26" metalness={0.6} roughness={0.35}/></mesh><mesh position={[0,1.2,0]}><cylinderGeometry args={[0.035,0.05,2.4,12]}/><meshStandardMaterial color={gold} metalness={0.8} roughness={0.3}/></mesh>
  <group position={[0,2.4,0]} rotation={[0,0,-a]}><mesh rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.025,0.025,2.7,10]}/><meshStandardMaterial color={gold} metalness={0.8} roughness={0.3}/></mesh></group>
  {[[L1,-1],[R1,1]].map(([q,k]:any)=><group key={k} position={[q.x,q.y,0]}><mesh position={[0,-0.45,0]}><cylinderGeometry args={[0.006,0.006,0.9,4]}/><meshBasicMaterial color="#8a7448"/></mesh><mesh position={[0,-0.9,0]}><cylinderGeometry args={[0.42,0.3,0.05,32]}/><meshStandardMaterial color={gold} metalness={0.8} roughness={0.3}/></mesh>
    {k<0?<group position={[0,-0.88,0]} scale={0.34}><Person p={[0,0,0]} c="#b8bdc8"/></group>:<group position={[0,-0.55,0]}><mesh><sphereGeometry args={[0.24,32,24]}/><meshStandardMaterial color="#cfe0ff" emissive="#9fc2ff" emissiveIntensity={0.4}/></mesh><Glow tex={tex} p={[0,0,0]} s={0.9} c="#bcd6ff" o={0.35}/></group>}</group>)}</group>;};
const Paper:React.FC<any>=({p,r=[0,0,0],s=1,mark=0})=>(<group position={p} rotation={r} scale={s}><mesh><planeGeometry args={[0.6,0.82]}/><meshStandardMaterial color="#d8d6cf" roughness={0.9} side={THREE.DoubleSide}/></mesh>{Array.from({length:6},(_,k)=><mesh key={k} position={[-0.04,0.26-k*0.1,0.002]}><planeGeometry args={[k?0.42:0.26,0.022]}/><meshBasicMaterial color="#8d9099"/></mesh>)}{mark>0&&<mesh position={[0.12,-0.2,0.003]}><planeGeometry args={[0.22,0.16]}/><meshBasicMaterial color="#e5c35a"/></mesh>}</group>);
const Bar10:React.FC<any>=({p,n=0,red=false,s=1})=>(<group position={p} scale={s}>{Array.from({length:10},(_,k)=>{const col=k<3?'#4fae7a':k<6?'#d7b04b':'#d0483c';const on=k<n;return <mesh key={k} position={[-0.9+k*0.2,0,0]}><boxGeometry args={[0.15,0.32,0.04]}/><meshStandardMaterial color={on?col:'#1a1e27'} emissive={on?col:'#000'} emissiveIntensity={on?(red&&k>=6?0.9:0.45):0}/></mesh>;})}</group>);
const Lock:React.FC<any>=({p,s=1})=>(<group position={p} scale={s}><mesh><boxGeometry args={[0.4,0.32,0.12]}/><meshStandardMaterial color="#9c8450" metalness={0.8} roughness={0.35}/></mesh><mesh position={[0,0.2,0]}><torusGeometry args={[0.13,0.03,8,24,Math.PI]}/><meshStandardMaterial color="#b9b9b9" metalness={0.9} roughness={0.3}/></mesh></group>);
const Glass:React.FC<any>=({p,s=1,t=0})=>(<group position={p} scale={s}>{[0.02,1.98].map(y=><mesh key={y} position={[0,y,0]}><cylinderGeometry args={[0.55,0.55,0.06,32]}/><meshStandardMaterial color="#2a2622" roughness={0.6}/></mesh>)}
  <mesh position={[0,1.5,0]}><coneGeometry args={[0.45,0.95,32,1,true]}/><meshStandardMaterial color="#cfd8e6" transparent opacity={0.16} side={THREE.DoubleSide}/></mesh><mesh position={[0,0.5,0]} rotation={[Math.PI,0,0]}><coneGeometry args={[0.45,0.95,32,1,true]}/><meshStandardMaterial color="#cfd8e6" transparent opacity={0.16} side={THREE.DoubleSide}/></mesh>
  <mesh position={[0,1.2+0.75*(1-t)*0.5,0]} rotation={[Math.PI,0,0]}><coneGeometry args={[0.33*(1-t),0.65*(1-t)+0.001,32]}/><meshStandardMaterial color="#c9a46a" roughness={1}/></mesh>
  <mesh position={[0,0.06+0.3*t,0]}><coneGeometry args={[0.4*Math.sqrt(t)+0.001,0.6*t+0.001,32]}/><meshStandardMaterial color="#c9a46a" roughness={1}/></mesh>
  {t>0&&t<1&&<mesh position={[0,0.7,0]}><cylinderGeometry args={[0.008,0.008,1.0,4]}/><meshBasicMaterial color="#c9a46a"/></mesh>}</group>);


// ---------- 追加の部品 ----------
const Crowd:React.FC<any>=({p,n,cols,gap,col})=>{const inst=useMemo(()=>{const m=new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.16,0.55,3,8),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:0.6}),n);const d=new THREE.Object3D();for(let k=0;k<n;k++){const r=Math.floor(k/cols),c=k%cols;d.position.set((c-(cols-1)/2)*gap+(Math.sin(k*12.9)*0.12),0.45,-r*gap+Math.cos(k*7.1)*0.12);d.updateMatrix();m.setMatrixAt(k,d.matrix);}return m;},[n,cols,gap]);
  const c=new THREE.Color();for(let k=0;k<n;k++){inst.setColorAt(k,c.set(col(k)));}if(inst.instanceColor)inst.instanceColor.needsUpdate=true;
  return <group position={p}><primitive object={inst}/></group>;};
const Column:React.FC<any>=({p,h,c='#f0d9b0',w=0.5})=>(<group position={p}><mesh position={[0,h/2,0]}><boxGeometry args={[w,Math.max(0.001,h),w]}/><meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.35} transparent opacity={0.85}/></mesh></group>);
const Rod:React.FC<any>=({p,r=[0,0,0],len=4,c='#d4b06a'})=>(<mesh position={p} rotation={r}><boxGeometry args={[len,0.08,0.08]}/><meshStandardMaterial color={c} metalness={0.7} roughness={0.3} emissive={c} emissiveIntensity={0.15}/></mesh>);
const Card3:React.FC<any>=({p,c='#d8d6cf',r=[-Math.PI/2,0,0],s=1})=>(<mesh position={p} rotation={r} scale={s}><planeGeometry args={[0.5,0.68]}/><meshStandardMaterial color={c} roughness={0.9} side={THREE.DoubleSide} emissive={c==='#d8d6cf'?'#000':c} emissiveIntensity={c==='#d8d6cf'?0:0.35}/></mesh>);
const Machine:React.FC<any>=({p})=>(<group position={p}><mesh position={[0,1,0]}><boxGeometry args={[1.8,2,1.4]}/><meshStandardMaterial color="#151922" metalness={0.5} roughness={0.35}/></mesh><mesh position={[0,1.3,0.71]}><boxGeometry args={[1.1,0.06,0.02]}/><meshBasicMaterial color="#e9b979"/></mesh><mesh position={[0,0.5,0.71]}><boxGeometry args={[1.1,0.06,0.02]}/><meshBasicMaterial color="#5a6378"/></mesh></group>);
const Statue:React.FC<any>=({p,blind=1,jester=0,s=1})=>{const m='#cfcac0';return <group position={p} scale={s}>
  <mesh position={[0,0.5,0]}><boxGeometry args={[1.4,1,1.4]}/><meshStandardMaterial color="#2a2d35" roughness={0.6}/></mesh>
  <mesh position={[0,2.1,0]}><coneGeometry args={[0.62,2.4,32]}/><meshStandardMaterial color={m} roughness={0.55}/></mesh>
  <mesh position={[0,3.4,0]}><cylinderGeometry args={[0.16,0.24,0.5,24]}/><meshStandardMaterial color={m} roughness={0.55}/></mesh>
  <mesh position={[0,3.85,0]}><sphereGeometry args={[0.27,32,24]}/><meshStandardMaterial color={m} roughness={0.5}/></mesh>
  {blind>0&&<group position={[0,3.86,0]} scale={[1,1,1]}><mesh><cylinderGeometry args={[0.285,0.285,0.11,40,1,true]}/><meshStandardMaterial color="#a4322a" roughness={0.75} side={THREE.DoubleSide} transparent opacity={Math.min(1,blind*1.5)}/></mesh>{blind>0.9&&<group position={[0,-0.02,-0.29]}><mesh position={[-0.06,-0.12,-0.02]} rotation={[0.3,0,0.25]}><boxGeometry args={[0.05,0.24,0.012]}/><meshStandardMaterial color="#a4322a"/></mesh><mesh position={[0.06,-0.12,-0.02]} rotation={[0.3,0,-0.25]}><boxGeometry args={[0.05,0.24,0.012]}/><meshStandardMaterial color="#a4322a"/></mesh></group>}</group>}
  <mesh position={[-0.55,3.2,0.15]} rotation={[0,0,1.1]}><cylinderGeometry args={[0.06,0.07,0.9,12]}/><meshStandardMaterial color={m}/></mesh>
  <group position={[-0.95,3.65,0.15]}><mesh><cylinderGeometry args={[0.02,0.02,0.6,8]}/><meshStandardMaterial color="#d4b06a" metalness={0.8} roughness={0.3}/></mesh><mesh position={[0,0.3,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.015,0.015,1.0,8]}/><meshStandardMaterial color="#d4b06a" metalness={0.8}/></mesh>{[-0.5,0.5].map(x=><mesh key={x} position={[x,-0.05,0]}><cylinderGeometry args={[0.16,0.11,0.03,24]}/><meshStandardMaterial color="#d4b06a" metalness={0.8} roughness={0.3}/></mesh>)}</group>
  <mesh position={[0.6,2.9,0.2]}><boxGeometry args={[0.05,1.3,0.08]}/><meshStandardMaterial color="#c9cfd8" metalness={0.7} roughness={0.25}/></mesh>
</group>;};
const House:React.FC<any>=({p,mark=0,lit=1})=>(<group position={p}><mesh position={[0,0.35,0]}><boxGeometry args={[0.8,0.7,0.8]}/><meshStandardMaterial color="#2a2f3b" roughness={0.8}/></mesh><mesh position={[0,0.86,0]} rotation={[0,Math.PI/4,0]}><coneGeometry args={[0.66,0.4,4]}/><meshStandardMaterial color={mark?'#7a2a24':'#3a404d'} roughness={0.8}/></mesh><mesh position={[0,0.36,0.41]}><planeGeometry args={[0.2,0.24]}/><meshBasicMaterial color={new THREE.Color('#f3c87a').multiplyScalar(0.25+0.6*lit)}/></mesh>{mark>0&&<mesh position={[0,0.01,0.6]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.35,24]}/><meshBasicMaterial color="#d0483c" transparent opacity={0.55*mark}/></mesh>}</group>);
const Hall:React.FC<any>=({p,lit=1})=>(<group position={p}><mesh position={[0,1.6,0]}><boxGeometry args={[6,3.2,2]}/><meshStandardMaterial color="#232834" roughness={0.7}/></mesh><mesh position={[0,3.5,0]} rotation={[0,0,0]}><coneGeometry args={[1.2,1.2,4]}/><meshStandardMaterial color="#2a303d"/></mesh>{Array.from({length:16},(_,k)=><mesh key={k} position={[-2.6+(k%8)*0.74,1.0+Math.floor(k/8)*1.2,1.01]}><planeGeometry args={[0.36,0.6]}/><meshBasicMaterial color={new THREE.Color('#f3c87a').multiplyScalar(0.1+0.8*Math.max(0,Math.min(1,lit*16-k)))}/></mesh>)}</group>);
const Env:React.FC<any>=({p,r=[0,0,0]})=>(<group position={p} rotation={r}><mesh><boxGeometry args={[0.5,0.02,0.32]}/><meshStandardMaterial color="#d2c3a0"/></mesh><mesh position={[0.12,0.012,0.05]}><boxGeometry args={[0.12,0.005,0.08]}/><meshBasicMaterial color="#c0453a"/></mesh></group>);
const Cauldron:React.FC<any>=({p,s,tex})=>(<group position={p}>{Array.from({length:8},(_,k)=><mesh key={k} position={[Math.cos(k*0.8)*0.95,0.12,Math.sin(k*0.8)*0.95]}><sphereGeometry args={[0.2,12,8]}/><meshStandardMaterial color="#3a3a3a"/></mesh>)}
  {[0,1,2,3,4].map(k=><mesh key={'f'+k} position={[Math.cos(k*1.3)*0.3,0.32,Math.sin(k*1.3)*0.3]}><coneGeometry args={[0.15,0.45+0.1*Math.sin(s*9+k),12]}/><meshStandardMaterial color="#e08a3a" emissive="#e07a2a" emissiveIntensity={0.9}/></mesh>)}
  <mesh position={[0,1.0,0]}><cylinderGeometry args={[0.75,0.58,0.85,32]}/><meshStandardMaterial color="#1e1e1e" metalness={0.5} roughness={0.5}/></mesh><mesh position={[0,1.43,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.7,32]}/><meshStandardMaterial color="#5f7f8c" roughness={0.2} metalness={0.3}/></mesh>
  <pointLight position={[0,0.6,0.4]} intensity={2.2} distance={6} color="#ff9a50"/>
  {Array.from({length:6},(_,k)=>{const q=((s*0.35+k/6)%1);return <Glow key={'st'+k} tex={tex} p={[Math.sin(s+k)*0.2,1.6+q*2.2,0]} s={0.6+q*1.2} c="#cfd6e0" o={0.25*(1-q)}/>;})}</group>);
const Pig:React.FC<any>=({p,ry=0,jacket=0})=>(<group position={p} rotation={[0,ry,0]}><mesh position={[0,0.62,0]} scale={[1.35,0.85,0.85]}><sphereGeometry args={[0.45,24,16]}/><meshStandardMaterial color="#c99a94" roughness={0.7}/></mesh><mesh position={[0.6,0.72,0]}><sphereGeometry args={[0.28,24,16]}/><meshStandardMaterial color="#cfa09a" roughness={0.7}/></mesh><mesh position={[0.86,0.68,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.1,0.1,0.1,16]}/><meshStandardMaterial color="#b98680"/></mesh>{[[-0.3,-0.2],[-0.3,0.2],[0.3,-0.2],[0.3,0.2]].map((q,k)=><mesh key={k} position={[q[0],0.17,q[1]]}><cylinderGeometry args={[0.07,0.07,0.34,10]}/><meshStandardMaterial color="#b98680"/></mesh>)}{jacket>0&&<mesh position={[-0.1,0.7,0]} scale={[1,1,1]}><boxGeometry args={[0.8*jacket,0.55,0.9]}/><meshStandardMaterial color="#2c3b5a" roughness={0.8}/></mesh>}</group>);
const Ring:React.FC<any>=({p,s=1,c='#5fbf86'})=>(<mesh position={p} rotation={[Math.PI/2,0,0]} scale={s}><torusGeometry args={[0.45,0.035,8,40]}/><meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.6}/></mesh>);
const Pillar:React.FC<any>=({p,c,on=1})=>(<group position={p}><mesh position={[0,3,0]}><cylinderGeometry args={[0.9,0.9,6,32,1,true]}/><meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.25*on} transparent opacity={0.18+0.12*on} side={THREE.DoubleSide} depthWrite={false}/></mesh><mesh position={[0,0.01,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.9,32]}/><meshBasicMaterial color={c} transparent opacity={0.35*on}/></mesh></group>);
const Book:React.FC<any>=({p,r=0,c='#5a3a2a'})=>(<mesh position={p} rotation={[0,r,0]}><boxGeometry args={[0.7,0.14,0.5]}/><meshStandardMaterial color={c} roughness={0.8}/></mesh>);

const Rig:React.FC<any>=({pos,look,fov})=>{const {camera}=useThree();camera.position.copy(pos);camera.lookAt(look);(camera as any).fov=fov;camera.updateProjectionMatrix();return null;};

const World:React.FC<{s:number}>=({s})=>{CAMZ=poseAt(s).cam.z;const vis=(a:number,b:number)=>s>=st(a)-3&&s<en(b)+3;const P2aic=()=>P2.aic;const tex=useMemo(glowTex,[]);const pose=poseAt(s);const fp=flightPose(Math.min(s,T_END));
  const phoneOn=cl((s-1.6)/0.4);const flying=s>=T_GO&&s<T_END+0.2;const u=fp.u;
  const trail=Array.from({length:22},(_,i)=>SIG.getPoint(Math.max(0,u-i*0.0022)));
  const orbOn=cl((s-(T_END-5))/4);
  // 点数
  const nBar=s<st(7)?0:Math.min(7,Math.floor(cl((s-st(7))/(L[6].dur*0.75))*7)+1);const redOn=s>=st(7)+L[6].dur*0.75;
  // 書類が点数に吸い込まれる（10）
  const q10=cl((s-at(10,'質問票'))/3.5);
  // 黒い箱
  const locks=s>=at(12,'企業秘密')?(s>=st(15)+1.5?2:1):0;
  const boxDrop=s<st(11)?6:6*(1-ease((s-st(11))/2.5));
  // 判決の紙（14）
  const fly2=ease((s-at(14,'次の年'))/2.5);
  // 裁判官
  const bow=s>=st(20)&&s<st(21)?ease((s-st(20))/L[19].dur):s>=st(21)&&s<st(22)?1-ease((s-st(21))/1.2):0;
  const docsN=s>=st(24)?Math.floor(cl((s-at(24,'配り'))/2.5)*8):0;
  // くじ
  const run=cl((s-st(26))/(L[25].dur*0.6));const sel=run>=1?6:Math.floor(run*23)%10;
  const tilt3=-ease((s-at(27,'お腹'))/2.5);
  return <>
    <Rig pos={pose.cam} look={pose.look} fov={36}/>
    <fogExp2 attach="fog" args={['#05070c',0.022]}/>
    <ambientLight intensity={0.12}/><hemisphereLight args={['#33467a','#05070c',0.45]}/>
    <directionalLight position={[-8,6,-2]} intensity={0.3} color="#5d7fd6"/>
    <pointLight position={[fp.sig.x,fp.sig.y+0.15,fp.sig.z]} intensity={s<T_GO?phoneOn*0.7:(flying?0.9:0)} distance={s<T_GO?2.2:7} decay={2} color="#ffd9a8"/>
    {s<T_END+2&&<><Room phoneOn={phoneOn}/><City s={s}/><DC s={s} tex={tex}/></>}
    <Dust center={pose.cam} s={s}/>
    {s<T_GO&&phoneOn>0&&<Glow tex={tex} p={[0.3,0.78,0.25]} s={0.22+0.04*Math.sin(s*3)} o={0.45*phoneOn}/>}
    {flying&&trail.map((q,i)=><Glow key={i} tex={tex} p={[q.x,q.y,q.z]} s={(i===0?0.26:0.14*(1-i/22))} o={i===0?0.8:0.45*(1-i/22)}/>)}
    <Glow tex={tex} p={[-30,-3.6,-56]} s={1.0} c="#ff4a3a" o={0.5+0.5*Math.max(0,Math.sin(s*3))}/>
    {/* 長い床（データセンターの先） */}
    <mesh position={[-30,Y-0.02,-540]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,780]}/><meshStandardMaterial color="#090b10" metalness={0.55} roughness={0.32}/></mesh>
    {/* AIの裁判官 */}
    <group position={P.orb.toArray()} scale={2.4*(0.6+0.4*orbOn)}><Orb f={s*30} ring={false}/></group>
    <Glow tex={tex} p={P.orb.toArray()} s={8*orbOn} c="#bcd6ff" o={0.28*orbOn}/><pointLight position={[-30,-13,-170]} intensity={orbOn*1.6} distance={28} color="#9fc2ff"/>
    {/* 天秤1 */}
    <Spot p={P.bal.toArray()} r={3}/><Balance p={P.bal.toArray()} tex={tex} s={1.5}/>
    {/* あなたと点数 */}
    <Spot p={P.you.toArray()}/><Person p={P.you.toArray()}/><Bar10 p={add(P.you,0,2.55,0).toArray()} n={nBar} red={redOn} s={1.1}/>
    {redOn&&<Glow tex={tex} p={add(P.you,0.6,2.55,0.1).toArray()} s={1.4} c="#ff6a5a" o={0.25}/>}
    {/* ルーミス */}
    <Spot p={P.loo.toArray()} c="#b9a88a"/><Person p={P.loo.toArray()} c="#8d929c" bow={s>=at(9,'懲役6年')&&s<st(11)?ease((s-at(9,'懲役6年'))/1.5)*0.6:0}/>
    {s>=st(10)&&s<st(11)+1&&<>{Array.from({length:14},(_,k)=>{const a=k/14*Math.PI*2+s*0.6;const r=1.8*(1-q10);return <Paper key={k} p={add(P.loo,Math.cos(a)*r,1.2+q10*1.2+Math.sin(k)*0.3*(1-q10),Math.sin(a)*r).toArray()} r={[0,-a,0.2]} s={0.5*(1-q10*0.85)}/>;})}<Bar10 p={add(P.loo,0,2.6,0).toArray()} n={q10>0.95?10:0} s={0.9}/></>}
    {/* 黒い箱 */}
    <Spot p={P.box.toArray()} r={3}/>
    <mesh position={add(P.box,0,1.1+boxDrop,0).toArray()}><boxGeometry args={[2,2.2,2]}/><meshStandardMaterial color="#0c0e13" metalness={0.65} roughness={0.22}/></mesh>
    <pointLight position={add(P.box,2.5,3,3).toArray()} intensity={s>st(10)&&s<st(17)?1.6:0} distance={8} color="#9fb3d8"/>{locks>=1&&<Lock p={add(P.box,-0.35,0.7,1.02).toArray()} s={0.9}/>}{locks>=2&&<Lock p={add(P.box,0.35,0.7,1.02).toArray()} s={0.9}/>}
    {s>=st(11)-2&&s<st(16)&&<Person p={add(P.box,-1.8,0,2.6).toArray()} ry={Math.PI*1.2}/>}
    {s>=st(13)&&s<st(16)&&<Person p={add(P.box,2.2,0,2.2).toArray()} c="#8d929c" ry={Math.PI*0.8}/>}
    {s>=st(14)-0.5&&s<st(16)&&<><Paper p={add(P.box,-1.0,2.0,1.6).toArray()} r={[0,0.15,0.05]} s={1.3} mark={s>=at(14,'注意書き')?1:0}/><Paper p={add(P.box,1.0+fly2*6,2.0,1.6).toArray()} r={[0,-0.15,-0.05]} s={1.3}/></>}
    {/* 天秤2 */}
    <Spot p={P.bal2.toArray()} r={2.6}/><Balance p={P.bal2.toArray()} tex={tex}/>
    {s>=st(16)&&s<st(17)&&<Spot p={add(P.bal2,-1.3,0,0).toArray()} r={0.8} c="#e6c98e" o={0.3} li={0.8}/>}
    {/* 8人の裁判官 */}
    {Array.from({length:8},(_,k)=><group key={k}><Spot p={add(P.jud,-3.5+k,0,0).toArray()} r={0.8} o={0.26} li={1.0} h={3}/><Judge p={add(P.jud,-3.5+k,0,0).toArray()} bow={bow}/></group>)}
    {s>=st(18)&&s<st(19)&&Array.from({length:70},(_,k)=>{const a=k/70*Math.PI*2+s*0.25;return <Paper key={k} p={add(P.jud,Math.cos(a)*5.2,0.4+0.25*Math.sin(k*1.7),Math.sin(a)*2.2+1).toArray()} r={[-Math.PI/2+0.2,0,a]} s={0.35}/>;})}
    {s>=st(23)&&s<st(24)&&Array.from({length:6},(_,k)=>{const sw=ease((s-at(23,'後ろに'))/2);return <Paper key={k} p={add(P.jud,-3+k*1.2+(k<2?sw*(4.8-k*1.2):0),0.02,2.2).toArray()} r={[-Math.PI/2,0,0]} s={0.7}/>;})}
    {s>=st(24)&&s<st(25)&&Array.from({length:docsN},(_,k)=><Paper key={k} p={add(P.jud,-3.5+k,0.02,0.9).toArray()} r={[-Math.PI/2,0,0]} s={0.6}/>)}
    {/* 砂時計 */}
    <Spot p={add(P.hg,-2,0,0).toArray()} r={1.2}/><Spot p={add(P.hg,2,0,0).toArray()} r={2}/>
    <Glass p={add(P.hg,-2,0,0).toArray()} s={0.4} t={cl((s-at(25,'懲役1年'))/5)}/><Glass p={add(P.hg,2,0,0).toArray()} s={1.35} t={cl((s-at(25,'懲役10年'))/5)*0.1}/>
    {/* くじ引きの10人 */}
    {Array.from({length:10},(_,k)=><group key={k}><Spot p={add(P.jud2,-4.5+k,0,0).toArray()} r={0.6} o={k===sel&&s>=st(26)?0.55:0.22} c={k===sel&&s>=st(26)?'#e6c98e':'#9fb3d8'} li={0.4} h={3}/><Judge p={add(P.jud2,-4.5+k,0,0).toArray()} hl={k===sel&&s>=st(26)&&s<st(27)?1:0}/></group>)}
    {/* 天秤3（AIに傾く） */}
    <Spot p={P.bal3.toArray()} r={2.6}/><Balance p={P.bal3.toArray()} tilt={s>=st(27)?tilt3:0} tex={tex}/>
  {/* ===== 10時〜 ===== */}
  {vis(28,28)&&<><Spot p={P2.you2.toArray()}/><Person p={P2.you2.toArray()}/><Bar10 p={add(P2.you2,0,2.55,0).toArray()} n={7} red s={1.1}/></>}
  {vis(29,33)&&<><Spot p={add(P2.crowd,0,0,-6).toArray()} r={14} o={0.12} li={4} h={10}/>
    <Crowd p={add(P2.crowd,0,0,2).toArray()} n={600} cols={40} gap={0.55} col={(k:number)=>{const c=k%40;const grp=c<20;if(s<st(31))return '#7d8599';const miss=s>=st(32)?(grp?(Math.sin(k*91.3)*0.5+0.5)<0.45:(Math.sin(k*91.3)*0.5+0.5)<0.23):((Math.sin(k*53.1)*0.5+0.5)<0.39);return miss?'#d0483c':(s>=st(32)?(grp?'#8a7a6a':'#c9ccd4'):'#7d8599');}}/>
    {s>=st(32)&&<mesh position={add(P2.crowd,0,0.01,-3).toArray()} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.08,20]}/><meshBasicMaterial color="#5a6378"/></mesh>}
    {s>=st(30)&&s<st(31)&&<><group position={add(P2.crowd,-2.5,2.2+Math.abs(Math.sin(s*5))*0.6,4).toArray()} rotation={[s*7,0,0]}><mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.55,0.55,0.07,32]}/><meshStandardMaterial color="#c9a04e" metalness={0.5} roughness={0.35} emissive="#8a6a2a" emissiveIntensity={0.6}/></mesh></group>
      <Column p={add(P2.crowd,1.8,0,4).toArray()} h={4*0.5*ease((s-at(30,'コイン'))/1.2)} c="#9aa3b5"/><Column p={add(P2.crowd,3.2,0,4).toArray()} h={4*0.61*ease((s-at(30,'約6割'))/1.2)} c="#f0d9b0"/></>}
    {s>=st(33)&&<><Bar10 p={add(P2.crowd,-1.4,3.0,1.5).toArray()} n={10} s={0.6}/><Bar10 p={add(P2.crowd,1.4,3.0,1.5).toArray()} n={10} s={0.6}/></>}</>}
  {vis(34,35)&&<><Spot p={P2.rul.toArray()} r={3}/>{(()=>{const w=s>=st(35)?Math.sin((s-st(35))*2.4)*0.35:0;return <><Rod p={add(P2.rul,0,1.6+w,0).toArray()} r={[0,0,0.45*ease((s-st(34))/1.2)]} c="#d0483c"/><Rod p={add(P2.rul,0,1.6-w,0.1).toArray()} r={[0,0,-0.45*ease((s-st(34))/1.2)]} c="#8fb4e8"/></>;})()}</>}
  {vis(36,36)&&<><Spot p={P2.bal4.toArray()} r={2.6}/><Balance p={P2.bal4.toArray()} tilt={Math.sin(s*2.2)*0.8} tex={tex}/></>}
  {vis(37,37)&&<><Spot p={P2.box2.toArray()} r={3}/><mesh position={add(P2.box2,0,1.1,0).toArray()}><boxGeometry args={[2,2.2,2]}/><meshStandardMaterial color="#0c0e13" metalness={0.5} roughness={0.2} transparent opacity={1-0.75*ease((s-st(37)-1)/1.5)}/></mesh>{Array.from({length:9},(_,k)=><Person key={k} p={add(P2.box2,-0.6+(k%3)*0.6,0.1,-0.6+Math.floor(k/3)*0.6).toArray()} s={0.42} c="#6d7588"/>)}<Person p={add(P2.box2,-2.2,0,2.2).toArray()} ry={Math.PI*1.2}/></>}
  {vis(38,41)&&<><Spot p={P2.uk.toArray()} r={6} o={0.14} h={6} li={3}/><Machine p={add(P2.uk,0,0,-3).toArray()}/>
    {s<st(39)&&Array.from({length:12},(_,k)=>{const q=((s*0.6+k/12)%1);return <Card3 key={k} p={add(P2.uk,-5+q*5,0.6+Math.sin(q*Math.PI)*1.4,-3+0.71*0+q*0).toArray()} r={[0,q*3,0.3]} s={0.8}/>;})}
    {s>=st(39)&&Array.from({length:80},(_,k)=>{const red=s<st(41)+1.2&&(Math.sin(k*77.7)*0.5+0.5)<0.39&&s>=at(39,'39')-0.5;return <Card3 key={k} p={add(P2.uk,-4.5+(k%16)*0.6,0.01,-0.6+Math.floor(k/16)*0.8).toArray()} c={red?'#b8443a':'#d8d6cf'}/>;})}
    {s>=st(40)&&s<st(41)&&Array.from({length:3},(_,y)=>Array.from({length:8},(_,k)=><Person key={y+'-'+k} p={add(P2.uk,-3.5+k,0,-6-y*1.4).toArray()} s={0.5} c={['#4a5164','#555d72','#606880'][y]}/>))}</>}
  {vis(42,43)&&<><Spot p={P2.amz.toArray()} r={3.4}/>{s<st(43)?<><Paper p={add(P2.amz,0,1.4,0).toArray()} r={[-0.2,0,0]} s={2.2}/>{s>=at(42,'女性')-0.5&&<mesh position={add(P2.amz,-0.05,1.62,0.25).toArray()} rotation={[-0.2,0,0]}><planeGeometry args={[0.95,0.08]}/><meshBasicMaterial color="#d0483c" transparent opacity={0.7}/></mesh>}</>:<>{Array.from({length:10},(_,k)=><group key={k} position={add(P2.amz,-2.7+k*0.6,0,-0.6).toArray()}>{Array.from({length:6+(k*3)%7},(_,j)=><mesh key={j} position={[0,0.02+j*0.025,0]} rotation={[-Math.PI/2,0,Math.sin(j+k)*0.05]}><planeGeometry args={[0.5,0.68]}/><meshStandardMaterial color={k%3===1?'#cfd3db':'#d8d6cf'} side={THREE.DoubleSide}/></mesh>)}</group>)}<group position={add(P2.amz,-2.6,2.2,-3).toArray()} scale={0.8}><Orb f={s*30} ring={false}/></group>{Array.from({length:16},(_,k)=>{const q=((s*0.5+k/16)%1);const a=add(P2.amz,-2.7+(k%10)*0.6,0.3,-0.6),b=add(P2.amz,-2.6,2.2,-3);return <Glow key={k} tex={tex} p={a.clone().lerp(b,q).toArray()} s={0.18} c="#9fc2ff" o={0.6*(1-q)}/>;})}</>}</>}
  {vis(44,44)&&<><Spot p={P2.you3.toArray()}/><Person p={P2.you3.toArray()}/>{Array.from({length:6},(_,k)=><Person key={k} p={add(P2.you3,(k%2?1:-1)*(0.5+Math.floor(k/2)*0.4),0,-0.6-k*0.5).toArray()} c="#3a4152" s={0.98}/>)}<Bar10 p={add(P2.you3,0,2.55,0).toArray()} n={7} red s={1.1}/></>}
  {vis(45,45)&&<><Spot p={P2.bal5.toArray()} r={2.6}/><Balance p={P2.bal5.toArray()} tex={tex}/><Person p={add(P2.bal5,-2.2-ease((s-st(45)-0.8)/3)*3,0,0.4).toArray()} c="#4a5164" ry={-Math.PI/2}/></>}
  {vis(46,51)&&<><Spot p={P2.just.toArray()} r={3} li={3.4} h={6}/><Statue p={P2.just.toArray()} blind={s>=st(49)&&s<at(49,'道化')+1.6?(s<at(49,'道化')-0.2?0:ease((s-at(49,'道化')+0.2)/1.8)):1} s={1.05}/>{s>=st(49)&&s<st(51)&&<group position={add(P2.just,1.25,0,0.7).toArray()}><mesh position={[0,0.65,0]}><boxGeometry args={[0.9,1.3,0.9]}/><meshStandardMaterial color="#2a2622"/></mesh><group position={[0,1.3,0]} scale={1.35}><Person p={[0,0,0]} c="#8a7aa8" ry={-0.6}/>{[-1,1].map(k=><group key={k} position={[k*0.1,1.78,0]} rotation={[0,0,-k*1.0]}><mesh position={[0,0.18,0]}><coneGeometry args={[0.1,0.38,16]}/><meshStandardMaterial color={k<0?'#b88a2c':'#3d5aa0'}/></mesh><mesh position={[0,0.38,0]}><sphereGeometry args={[0.045,12,8]}/><meshStandardMaterial color="#d4b06a" metalness={0.8}/></mesh></group>)}</group></group>}{s>=st(49)&&s<st(51)&&<group position={add(P2.just,-2.4,0,1.6).toArray()}><mesh position={[0,0.06,0]}><boxGeometry args={[1.6,0.12,1.1]}/><meshStandardMaterial color="#3a2a20"/></mesh><mesh position={[-0.36,0.14,0]} rotation={[-Math.PI/2,0,0.05]}><planeGeometry args={[0.7,1.0]}/><meshStandardMaterial color="#d8cdb4"/></mesh><mesh position={[0.36,0.14,0]} rotation={[-Math.PI/2,0,-0.05]}><planeGeometry args={[0.7,1.0]}/><meshStandardMaterial color="#d8cdb4"/></mesh></group>}</>}
  {vis(52,52)&&<><Spot p={P2.you4.toArray()}/><Person p={P2.you4.toArray()}/><Paper p={add(P2.you4,0.45,1.5+0.5*ease((s-st(52))/1.5),0.3).toArray()} s={0.8}/></>}
  {vis(53,53)&&<>{Array.from({length:90},(_,k)=>{const a=k*2.399,r=Math.sqrt(k)*1.0;const on=cl((s-st(53)-1)/(L[52].dur*0.7)*90-k);return <Glow key={k} tex={tex} p={add(P2.cn,Math.cos(a)*r,0.15,Math.sin(a)*r).toArray()} s={0.35} c="#9fc2ff" o={0.7*on}/>;})}<group position={add(P2.cn,0,1.2,0).toArray()} scale={0.9}><Orb f={s*30} ring={false}/></group></>}
  {vis(54,55)&&<><Spot p={P2.desk.toArray()} r={3}/><mesh position={add(P2.desk,0,0.75,0).toArray()}><boxGeometry args={[2.2,0.08,1.1]}/><meshStandardMaterial color="#2a2520" roughness={0.6}/></mesh><Judge p={add(P2.desk,0,0,-1.0).toArray()}/><group position={add(P2.desk,1.6,1.8,-0.6).toArray()} scale={0.6}><Orb f={s*30} ring={false}/></group>{Array.from({length:s>=st(55)?Math.min(40,2+Math.floor((s-st(55))*4.5)):2},(_,j)=><mesh key={j} position={add(P2.desk,-0.6,0.8+j*0.03,0.1).toArray()} rotation={[-Math.PI/2,0,Math.sin(j*3)*0.06]}><planeGeometry args={[0.5,0.68]}/><meshStandardMaterial color="#d8d6cf" side={THREE.DoubleSide}/></mesh>)}</>}
  {vis(56,59)&&<><Spot p={P2.nl.toArray()} r={10} o={0.1} h={9} li={4}/>{Array.from({length:48},(_,k)=>{const x=-5.5+(k%12),z=-3+Math.floor(k/12)*1.6;const n=s<st(57)?0:s<st(58)?3:Math.floor(3+cl((s-st(58))/3.5)*30);const mk=((k*37)%48)<n?1:0;return <House key={k} p={add(P2.nl,x,0,z).toArray()} mark={mk}/>;})}{(s>=st(57)&&s<st(58))&&<Paper p={add(P2.nl,0.4,1.0,4.6).toArray()} r={[-0.5,0,0]} s={1.4} mark={0}/>}{s>=st(57)&&s<st(58)&&<mesh position={add(P2.nl,0.5,0.82,4.75).toArray()} rotation={[-0.5,0,0]}><planeGeometry args={[0.5,0.1]}/><meshBasicMaterial color="#d0483c" transparent opacity={0.5+0.5*Math.sin(s*8)}/></mesh>}<Hall p={add(P2.nl,0,0,-9).toArray()} lit={s<st(59)?1:1-ease((s-at(59,'総辞職'))/2.5)}/></>}
  {vis(60,62)&&<><Spot p={P2.au.toArray()} r={10} o={0.1} h={9} li={4}/><Hall p={add(P2.au,0,0,-8).toArray()}/>{Array.from({length:24},(_,k)=><House key={k} p={add(P2.au,-5.5+(k%8)*1.6,0,-1+Math.floor(k/8)*1.8).toArray()}/>)}
    {s<st(61)&&Array.from({length:18},(_,k)=>{const q=((s*0.3+k/18)%1);const tgt=add(P2.au,-5.5+(k%8)*1.6,0.9,-1+Math.floor((k%24)/8)*1.8);const src=add(P2.au,0,3,-7);return <Env key={k} p={src.clone().lerp(tgt,q).add(V(0,Math.sin(q*Math.PI)*2,0)).toArray()} r={[0.3,q*5,0]}/>;})}
    {s>=st(61)&&s<st(62)&&[0.4,1.8,0.2,1.4,0.6,1.6].map((h,k)=>{const f=ease((s-at(61,'毎回'))/1.6);return <Column key={k} p={add(P2.au,-2.5+k,0,1.5).toArray()} h={(h*(1-f)+1.0*f)*1.0} c={f>0.5?'#d0483c':'#9aa3b5'} w={0.25}/>;})}</>}
  {vis(63,63)&&<><group position={P2.orbC.toArray()} scale={2.2}><Orb f={s*30} ring={false}/></group><Glow tex={tex} p={P2.orbC.toArray()} s={7} c="#bcd6ff" o={0.22}/><mesh position={add(P2.orbC,0.3,0,2.3).toArray()} rotation={[0,0,0.9]}><boxGeometry args={[3.2*ease((s-st(63)-0.8)/1.2),0.03,0.03]}/><meshBasicMaterial color="#d0483c"/></mesh></>}
  {vis(64,66)&&<><Spot p={P2.chat.toArray()} r={3}/>{[-1,1].map(k=><mesh key={k} position={add(P2.chat,k*0.9,0.5,0).toArray()}><boxGeometry args={[0.06,1,1.2]}/><meshStandardMaterial color="#3a2f25"/></mesh>)}<mesh position={add(P2.chat,0,0.5,0.6).toArray()}><boxGeometry args={[1.86,1,0.06]}/><meshStandardMaterial color="#3a2f25"/></mesh>{s<st(66)+1.6?<><Person p={P2.chat.toArray()} c="#dfe7f5" hl={0}/><Glow tex={tex} p={add(P2.chat,0,1.6,0).toArray()} s={1.2} c="#bcd6ff" o={0.3}/></>:null}{s>=at(66,'支払い')&&<group position={add(P2.chat,2.4,0,-1).toArray()}><mesh position={[0,1.5,0]}><boxGeometry args={[1.6,3,1.2]}/><meshStandardMaterial color="#232834"/></mesh><Paper p={[0,1.4,0.62]} s={0.9}/></group>}</>}
  {vis(67,68)&&<><Spot p={P2.cases.toArray()} r={4}/>{Array.from({length:20},(_,k)=>{const fake=[2,5,8,11,14,17].includes(k);const fade=fake&&s>=at(67,'存在しない')?1-ease((s-at(67,'存在しない')-k*0.08)/1.2):1;return fade>0.02?<group key={k}><Paper p={add(P2.cases,-2.7+(k%10)*0.6,0.9+Math.floor(k/10)*0.9,0).toArray()} s={0.9}/>{fake&&fade<1&&<Glow tex={tex} p={add(P2.cases,-2.7+(k%10)*0.6,0.9+Math.floor(k/10)*0.9,0.1).toArray()} s={0.6} c="#d0483c" o={0.5*(1-fade)}/>}</group>:null;})}{s>=st(68)&&[2,5,8,11,14,17].map((k,j)=>{const q=ease((s-st(68)-2-j*0.4)/1.5);return <Env key={'e'+k} p={add(P2.cases,-2.7+(k%10)*0.6,0.9+Math.floor(k/10)*0.9+q*0.2,q*1.6).toArray()} r={[1.2,0,0]}/>;})}</>}
  {vis(69,69)&&<><Spot p={P2.col.toArray()} r={4}/>{Array.from({length:7},(_,k)=><Paper key={k} p={add(P2.col,-2.7+k*0.9,1.4,0).toArray()} s={1.0}/>)}{s>=at(69,'7ページ')&&[5,6].map(k=><Glow key={k} tex={tex} p={add(P2.col,-2.7+k*0.9,1.4,0.05).toArray()} s={1.3} c="#7fb0ff" o={0.4}/>)}</>}
  {vis(70,70)&&<><Spot p={P2.bal6.toArray()} r={2.6}/><Balance p={P2.bal6.toArray()} tilt={-0.6+0.35*ease((s-st(70)-1)/2)} tex={tex}/></>}
  {vis(71,73)&&<><Spot p={P2.fr.toArray()}/><Judge p={P2.fr.toArray()}/><Bar10 p={add(P2.fr,0,2.55,0).toArray()} n={s<st(72)?Math.floor(cl((s-st(71)-1)/3)*5):0} s={1.1}/>{s>=at(72,'禁止')-0.3&&<Lock p={add(P2.fr,0,2.55,0.2).toArray()} s={1.2}/>}{s>=st(73)&&<><Spot p={add(P2.fr,2.4,0,0.6).toArray()} r={1.2}/><Person p={add(P2.fr,2.4,0,0.6).toArray()} c="#8d929c" ry={-0.6}/><Glass p={add(P2.fr,3.6,0,0.6).toArray()} s={0.6} t={cl((s-at(73,'懲役5年'))/6)*0.3}/></>}</>}
  {vis(74,75)&&<><Spot p={P2.bal7.toArray()} r={2.6}/><Balance p={P2.bal7.toArray()} tilt={s<at(74,'AIの偏り')?Math.sin(s*7)*0.35:0.0} tex={tex}/>{s>=st(75)&&Array.from({length:Math.min(140,Math.floor((s-st(75))*16))},(_,k)=><mesh key={k} position={add(P2.bal7,-5+((k*37)%100)/10,0.01,1+((k*53)%40)/10).toArray()} rotation={[-Math.PI/2,0,(k%7)*0.3]}><planeGeometry args={[0.32,0.32]}/><meshBasicMaterial color="#b8443a" transparent opacity={0.75}/></mesh>)}</>}
  {vis(76,79)&&<><Spot p={P2.kuga.toArray()} r={5} c="#e0a070" o={0.12}/><Cauldron p={P2.kuga.toArray()} s={s} tex={tex}/>
    {/* 鳥居 */}<group position={add(P2.kuga,0,0,-4).toArray()}>{[-1.6,1.6].map(x=><mesh key={x} position={[x,1.6,0]}><cylinderGeometry args={[0.13,0.15,3.2,16]}/><meshStandardMaterial color="#8a2a22" roughness={0.7}/></mesh>)}<mesh position={[0,3.25,0]}><boxGeometry args={[4.4,0.22,0.3]}/><meshStandardMaterial color="#8a2a22"/></mesh><mesh position={[0,2.75,0]}><boxGeometry args={[3.6,0.15,0.2]}/><meshStandardMaterial color="#8a2a22"/></mesh></group>
    {s>=st(77)&&s<st(78)&&<Person p={add(P2.kuga,1.2,0,0.4).toArray()} c="#d8d4ca" ry={-1.4}/>}
    {s>=st(78)&&Array.from({length:7},(_,k)=>{const back=(k%2===0)&&s>=at(78,'怖く')?ease((s-at(78,'怖く')-k*0.15)/2)*1.6:0;return <Person key={k} p={add(P2.kuga,-3+k,0,2.6+back).toArray()} c="#d8d4ca" s={0.85}/>;})}</>}
  {vis(80,81)&&<><Spot p={P2.pig.toArray()} r={3.2} c="#c9b89a"/><mesh position={add(P2.pig,0,0.3,0).toArray()}><boxGeometry args={[2,0.6,1.6]}/><meshStandardMaterial color="#3a2e26"/></mesh><Pig p={add(P2.pig,0,0.6,0).toArray()} ry={-0.5} jacket={s>=at(81,'服')?ease((s-at(81,'服'))/1.2):0}/>{s<st(81)&&Array.from({length:4},(_,k)=><Person key={k} p={add(P2.pig,-3+k*2,0,2.6).toArray()} c="#6d6458" s={0.85} ry={Math.PI}/>)}{s>=at(81,'手袋')-0.4&&<group position={add(P2.pig,1.8,0.62,0.6).toArray()}>{[-0.2,0.2].map(x=><mesh key={x} position={[x,0,0]}><boxGeometry args={[0.28,0.07,0.38]}/><meshStandardMaterial color="#6a4a30"/></mesh>)}</group>}</>}
  {vis(82,82)&&<><Spot p={P2.bal8.toArray()} r={2.6}/><Balance p={P2.bal8.toArray()} tilt={0.6-1.2*ease((s-at(82,'そして今'))/2.5)} tex={tex}/></>}
  {vis(83,86)&&<><Spot p={P2.aic.toArray()} r={4} o={0.12}/><group position={add(P2.aic,0,2.7,-2.5).toArray()} scale={1.0}><Orb f={s*30} ring={false} evil={s>=st(86)+2}/></group>
    {[-1.2,1.2].map((x,k)=><group key={k}><mesh position={add(P2aic(),x,1.0,1).toArray()}><sphereGeometry args={[0.32,32,24]}/><meshStandardMaterial color={k?'#cfd8ea':'#e6dcc6'} emissive={k?'#9fb6e0':'#d0b890'} emissiveIntensity={0.3}/></mesh>{s>=at(85,'判定')&&k===0&&<Ring p={add(P2aic(),x,0.4,1).toArray()} s={1.2}/>}</group>)}
    {s>=st(86)&&Array.from({length:30},(_,k)=>{const q=((s*0.8+k/30)%1);return <Ring key={'r'+k} p={add(P2.aic,-4+(k%10)*0.9,4-q*4,1+Math.floor(k/10)*0.8).toArray()} s={0.5}/>;})}</>}
  {vis(87,89)&&<><Spot p={P2.rec.toArray()} r={6} o={0.1} h={7}/><group position={add(P2.rec,0,3.2,-6).toArray()} scale={1.5}><Orb f={s*30} ring={false} evil={s>=st(89)}/></group>
    {Array.from({length:60},(_,k)=><Book key={k} p={add(P2.rec,-4+(k%12)*0.75,0.07+Math.floor(k/12)*0.14,0.5+((k*7)%5)*0.3).toArray()} r={Math.sin(k)*0.2} c={['#5a3a2a','#2f3e5a','#4a4a3a','#6a5a40'][k%4]}/>)}
    {Array.from({length:24},(_,k)=><mesh key={'sc'+k} position={add(P2.rec,-3.5+(k%8),1.4+Math.floor(k/8)*0.7,-1.5).toArray()}><planeGeometry args={[0.8,0.5]}/><meshBasicMaterial color={new THREE.Color('#8fb4ff').multiplyScalar(0.25+0.2*Math.sin(s*2+k))}/></mesh>)}
    {s>=st(88)&&Array.from({length:30},(_,k)=>{const q=((s*0.35+k/30)%1);const a=add(P2.rec,-4+(k%12)*0.75,0.6,0.8);return <Glow key={'g'+k} tex={tex} p={a.clone().lerp(add(P2.rec,0,3.2,-6),q).toArray()} s={0.2} c="#9fc2ff" o={0.6*(1-q)}/>;})}
    {s>=st(89)-0.5&&<group position={add(P2.rec,0,0.9,2.6).toArray()} rotation={[-1.0,0,0]}><mesh><boxGeometry args={[0.5,0.9,0.04]}/><meshStandardMaterial color="#0b0c10"/></mesh><mesh position={[0,0,0.022]}><planeGeometry args={[0.44,0.82]}/><meshBasicMaterial color="#4a5a78"/></mesh></group>}</>}
  {vis(90,94)&&s>=st(90)+1.8&&<>{[['#5fbf86',-4,91],['#d7b04b',0,92],['#8a93a6',4,93]].map(([c,x,i]:any)=><Pillar key={i} p={add(P2.pil,x,0,0).toArray()} c={c} on={s>=st(i)&&s<st(i+1)?1:(s>=st(90)+1.2?0.4:0)}/>)}<pointLight position={add(P2.pil,0,5,4).toArray()} intensity={2} distance={16}/></>}
  {vis(95,98)&&<><Spot p={P2.just2.toArray()} r={3} li={3.4} h={6}/><Statue p={P2.just2.toArray()} blind={s<at(96,'ただし')?1:0} s={1.05}/>
    {s>=at(96,'ただし')&&s<st(97)+0.5&&(()=>{const q=ease((s-at(96,'ただし'))/(en(96)-at(96,'ただし')+0.5));const a=add(P2.just2,0,3.95,0),b=add(P2.just2,0,1.66,6);return <mesh position={a.clone().lerp(b,q).add(V(0,Math.sin(q*Math.PI)*1.2,0)).toArray()} rotation={[Math.PI/2+q*4,q*2,0]}><torusGeometry args={[0.24,0.05,10,32]}/><meshStandardMaterial color="#a4322a"/></mesh>;})()}
    <Spot p={add(P2.just2,0,0,6).toArray()} r={1.6}/><Person p={add(P2.just2,0,0,6).toArray()} ry={Math.PI}/>{s>=st(97)&&<mesh position={add(P2.just2,0,1.64,6).toArray()} rotation={[Math.PI/2,0,0]}><torusGeometry args={[0.2,0.05,10,32]}/><meshStandardMaterial color="#a4322a"/></mesh>}
    {s>=st(97)&&<group position={add(P2.just2,0,4.6,3).toArray()} scale={1.2}><Orb f={s*30} ring={false} evil={s>=st(98)}/></group>}</>}
  {vis(99,100)&&<><Spot p={P2.bal9.toArray()} r={2.6}/><Balance p={P2.bal9.toArray()} tilt={Math.sin(s*1.3)*0.25*(1-ease((s-st(99))/6))} tex={tex}/></>}

  </>;};

// ---------- 2D（控えめな文字） ----------
const MONO='"DejaVu Sans Mono","Menlo",monospace';const SERIF='"Noto Serif CJK JP",serif';const SANS='"Noto Sans CJK JP",sans-serif';
const fo=(s:number,a:number,b=99)=>Math.min(cl((s-a)/0.5),cl((b-s)/0.5));
const SEC:[number,string,string,string][]=[[0,'07:00','YOUR ROOM','あなたの部屋'],[T_GO+0.6,'07:00','THE SIGNAL','通知の行き先'],[st(4),'07:00','THE JUDGE','裁判官'],[st(6),'07:30','YOUR SCORE','あなたの点数'],[st(8),'2013','WISCONSIN','実際の事件'],[st(11),'08:00','THE BLACK BOX','中身'],[st(16),'09:00','WHY AI','なぜAIなのか'],[st(17),'2011','ISRAEL','実際の研究'],[st(24),'1974','USA','実際の実験'],[st(27),'09:00','WHY AI','なぜAIなのか'],[st(28),'10:00','ACCURACY','当たるのか'],[st(29),'2016','FLORIDA','実際の調査'],[st(37),'11:00','THE DATA','材料は誰か'],[st(38),'2020','UNITED KINGDOM','実際の出来事'],[st(42),'2018','AMAZON','実際の出来事'],[st(44),'11:00','THE DATA','材料は誰か'],[st(45),'12:00','LUNCH BREAK','昼休み'],[st(49),'1494','BASEL','阿呆船'],[st(51),'12:00','LUNCH BREAK','昼休み'],[st(52),'13:00','OBJECTION','異議を出す'],[st(53),'2022','CHINA','実際の出来事'],[st(56),'2021','NETHERLANDS','実際の出来事'],[st(60),'2016','AUSTRALIA','実際の出来事'],[st(63),'15:00','RESPONSIBILITY','誰の責任か'],[st(64),'2024','CANADA','実際の出来事'],[st(67),'2023','USA','実際の出来事'],[st(69),'2023','COLOMBIA','実際の出来事'],[st(70),'15:00','RESPONSIBILITY','誰の責任か'],[st(71),'17:00','MEASURE','測ると'],[st(72),'2019','FRANCE','実際の法律'],[st(74),'17:00','MEASURE','測ると'],[st(76),'19:00','BEFORE','昔の裁き'],[st(77),'5世紀','JAPAN','盟神探湯'],[st(80),'1386','FALAISE','豚の裁判'],[st(83),'21:00','AI JUDGES AI','AIを裁くAI'],[st(84),'2022','ANTHROPIC','実際の研究'],[st(87),'23:00','EVIDENCE','証拠'],[st(90),'00:00','VERDICT','判決'],[st(95),'00:00','THE BLINDFOLD','目隠し']];
const Num:React.FC<any>=({s,a,b=99,x=960,y=300,size=110,color='#f2f2f2',children,sub,head})=>{const o=fo(s,a,b);return o>0?<div style={{position:'absolute',left:x,top:y,transform:`translate(-50%,-50%)`,opacity:o,textAlign:'center',whiteSpace:'nowrap'}}>{head&&<div style={{fontFamily:SANS,fontWeight:500,fontSize:28,color:'#d8dce6',letterSpacing:2,marginBottom:8,textShadow:'0 2px 10px rgba(0,0,0,.8)'}}>{head}</div>}<div style={{fontFamily:SERIF,fontWeight:600,fontSize:size,color,letterSpacing:2,textShadow:'0 2px 18px rgba(0,0,0,.7)',lineHeight:1.1}}>{children}</div>{sub&&<div style={{fontFamily:SANS,fontSize:20,color:'#9aa3b5',letterSpacing:2,marginTop:8}}>{sub}</div>}</div>:null;};
const Graph:React.FC<any>=({s})=>{if(s<st(19)||s>=st(24))return null;const p=s<st(20)?0.02:s<st(21)?0.02+0.28*ease((s-st(20))/(L[19].dur*0.8)):s<st(22)?0.3+0.34*ease((s-st(21))/(L[20].dur*0.9)):0.64+0.31*ease((s-st(22))/(L[21].dur*0.6));
  const segs=[[0,65],[0.3,2],[0.3,65],[0.62,2],[0.62,65],[0.95,3]];const pts:number[][]=[];for(let k=0;k<segs.length;k++){const sx=segs[k][0];if(k>0&&sx>p+1e-4){const a=segs[k-1];const t=(p-a[0])/Math.max(1e-4,sx-a[0]);pts.push([p,a[1]+(segs[k][1]-a[1])*cl(t)]);break;}pts.push([sx,segs[k][1]]);}
  const w=860,h=300,X=(v:number)=>v*w,Yy=(v:number)=>h-v/65*h;const o=fo(s,st(19),st(24));
  return <svg style={{position:'absolute',left:960-w/2,top:190,overflow:'visible',opacity:o}} width={w} height={h}><text x={w/2} y={-96} textAnchor="middle" fontFamily={SANS} fontWeight={500} fontSize={32} fill="#e9ecf2">仮釈放が認められた割合</text><text x={w/2} y={-62} textAnchor="middle" fontFamily={SANS} fontSize={20} fill="#8a93a6">イスラエル・裁判官8人・仮釈放の研究</text><text x={w/2} y={h+30} textAnchor="middle" fontFamily={SANS} fontSize={20} fill="#8a93a6">その日の審査の順番 →</text><line x1={0} y1={h} x2={w} y2={h} stroke="#3a4256" strokeWidth={1.5}/><text x={-12} y={8} textAnchor="end" fontFamily={MONO} fontSize={20} fill="#8a93a6">65%</text><text x={-12} y={h} textAnchor="end" fontFamily={MONO} fontSize={20} fill="#8a93a6">0%</text><text x={0} y={h+30} fontFamily={SANS} fontSize={20} fill="#8a93a6">朝</text><text x={w} y={h+30} textAnchor="end" fontFamily={SANS} fontSize={20} fill="#8a93a6">夕方</text>
    {[0.3,0.62].map((v,k)=>p>=v?<g key={k}><line x1={X(v)} y1={h} x2={X(v)} y2={-6} stroke="#e9b979" strokeWidth={1} strokeDasharray="3 6"/><text x={X(v)} y={-14} textAnchor="middle" fontFamily={SANS} fontSize={20} fill="#e9b979">休憩</text></g>:null)}
    <polyline points={pts.map(q=>`${X(q[0])},${Yy(q[1])}`).join(' ')} fill="none" stroke="#f0d9b0" strokeWidth={3}/>{pts.length>0&&<circle cx={X(pts[pts.length-1][0])} cy={Yy(pts[pts.length-1][1])} r={6} fill="#ffe7bf"/>}
    {s>=at(23,"反論")&&<text x={w} y={-130} textAnchor="end" fontFamily={SANS} fontSize={24} fill="#9aa3b5">反論：難しい事件ほど後回しだった？</text>}</svg>;};
const Subs:React.FC<{s:number}>=({s})=>{let i=0;for(let k=1;k<=L.length;k++)if(s>=st(k))i=k;if(!i)return null;const tx=L[i-1].text as string;const d=L[i-1].dur;if(s>en(i)+0.3)return null;
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=26)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-st(i)<acc/tot*d){show=x;break;}}
  return <div style={{position:'absolute',left:0,right:0,bottom:120,textAlign:'center',fontFamily:SERIF,fontWeight:600,fontSize:40,color:'#e9ecf2',letterSpacing:3,textShadow:'0 2px 12px rgba(0,0,0,.9)'}}>{show}</div>;};
const Notify:React.FC<{s:number}>=({s})=>{const a=at(2,'あなたは')-0.3,b=T_GO+0.2;const o=fo(s,a,b);if(o<=0)return null;const lines=['あなたは、ある事件の被告になりました','審理：AI','判決：今夜 0:00'];
  return <div style={{position:'absolute',left:1180,top:380,width:560,opacity:o*0.95,background:'rgba(28,32,42,.78)',border:'1px solid #3a4256',borderRadius:18,padding:'18px 24px',backdropFilter:'blur(6px)'}}><div style={{fontFamily:SANS,fontSize:18,color:'#8a93a6'}}>通知　今</div>{lines.map((l,k)=><div key={k} style={{fontFamily:SANS,fontWeight:500,fontSize:28,color:'#e9ecf2',marginTop:8,opacity:cl((s-a-0.6-k*0.9)/0.4)}}>{l}</div>)}</div>;};
const Card:React.FC<any>=({s,a,b,name,meta,x=420,y=430})=>{const o=fo(s,a,b);return o>0?<div style={{position:'absolute',left:x,top:y,transform:'translate(-50%,-50%)',opacity:o,display:'flex',gap:18,alignItems:'center',padding:'14px 20px',borderLeft:'2px solid #c9a46a',background:'rgba(10,12,18,.55)'}}><div style={{width:72,height:88,background:'linear-gradient(#2c3446,#141922)',display:'flex',alignItems:'flex-end',justifyContent:'center',overflow:'hidden'}}><div style={{width:50,height:50,borderRadius:25,background:'#4a5368',marginBottom:-4}}/></div><div><div style={{fontFamily:SERIF,fontWeight:600,fontSize:36,color:'#f2f2f2'}}>{name}</div><div style={{fontFamily:SANS,fontSize:20,color:'#9aa3b5',marginTop:4}}>{meta}</div></div></div>:null;};


const starPts=(cx:number,cy:number,r:number,rot=-Math.PI/2)=>Array.from({length:10},(_,k)=>{const a=rot+k*Math.PI/5,rr=k%2?r*0.4:r;return `${cx+rr*Math.cos(a)},${cy+rr*Math.sin(a)}`;}).join(' ');
const UJ:React.FC<{w:number,h:number}>=({w,h})=><g><rect width={w} height={h} fill="#1f3a7a"/><path d={`M0,0L${w},${h}M${w},0L0,${h}`} stroke="#fff" strokeWidth={h*0.2}/><path d={`M0,0L${w},${h}M${w},0L0,${h}`} stroke="#c8202f" strokeWidth={h*0.07}/><path d={`M${w/2},0V${h}M0,${h/2}H${w}`} stroke="#fff" strokeWidth={h*0.33}/><path d={`M${w/2},0V${h}M0,${h/2}H${w}`} stroke="#c8202f" strokeWidth={h*0.2}/></g>;
export const FLAG:Record<string,React.ReactNode>={
 us:<g>{Array.from({length:13},(_,k)=><rect key={k} y={k*60/13} width={90} height={60/13} fill={k%2?'#fff':'#b22234'}/>)}<rect width={38} height={60*7/13} fill="#3c3b6e"/>{Array.from({length:20},(_,k)=><circle key={k} cx={4+(k%5)*7.5} cy={4+Math.floor(k/5)*7.5} r={1.3} fill="#fff"/>)}</g>,
 il:<g><rect width={90} height={60} fill="#fff"/><rect y={6} width={90} height={9} fill="#0038b8"/><rect y={45} width={90} height={9} fill="#0038b8"/><polygon points="45,19 53,33 37,33" fill="none" stroke="#0038b8" strokeWidth={2.4}/><polygon points="45,41 53,27 37,27" fill="none" stroke="#0038b8" strokeWidth={2.4}/></g>,
 gb:<UJ w={90} h={60}/>,
 ch:<g><rect width={90} height={60} fill="#d52b1e"/><rect x={39} y={14} width={12} height={32} fill="#fff"/><rect x={29} y={24} width={32} height={12} fill="#fff"/></g>,
 cn:<g><rect width={90} height={60} fill="#de2910"/><polygon points={starPts(15,15,9)} fill="#ffde00"/>{[[30,6],[36,12],[36,21],[30,27]].map(([x,y],k)=><polygon key={k} points={starPts(x,y,3)} fill="#ffde00"/>)}</g>,
 nl:<g><rect width={90} height={20} fill="#ae1c28"/><rect y={20} width={90} height={20} fill="#fff"/><rect y={40} width={90} height={20} fill="#21468b"/></g>,
 au:<g><rect width={90} height={60} fill="#00247d"/><UJ w={45} h={30}/><polygon points={starPts(22,45,7)} fill="#fff"/>{[[70,12],[60,28],[80,26],[70,50]].map(([x,y],k)=><polygon key={k} points={starPts(x,y,3.6)} fill="#fff"/>)}</g>,
 ca:<g><rect width={90} height={60} fill="#fff"/><rect width={22.5} height={60} fill="#d52b1e"/><rect x={67.5} width={22.5} height={60} fill="#d52b1e"/><polygon points="45,12 48,19 52,17 50,28 56,22 57,26 63,25 61,31 64,33 55,40 56,44 46,43 46,51 44,51 44,43 34,44 35,40 26,33 29,31 27,25 33,26 34,22 40,28 38,17 42,19" fill="#d52b1e"/></g>,
 co:<g><rect width={90} height={30} fill="#fcd116"/><rect y={30} width={90} height={15} fill="#003893"/><rect y={45} width={90} height={15} fill="#ce1126"/></g>,
 fr:<g><rect width={30} height={60} fill="#002395"/><rect x={30} width={30} height={60} fill="#fff"/><rect x={60} width={30} height={60} fill="#ed2939"/></g>,
 jp:<g><rect width={90} height={60} fill="#fff"/><circle cx={45} cy={30} r={18} fill="#bc002d"/></g>,
 se:<g><rect width={90} height={60} fill="#006aa7"/><rect x={25} width={11} height={60} fill="#fecc00"/><rect y={24.5} width={90} height={11} fill="#fecc00"/></g>,
 ee:<g><rect width={90} height={20} fill="#0072ce"/><rect y={20} width={90} height={20} fill="#000"/><rect y={40} width={90} height={20} fill="#fff"/></g>,
};
const CTRY:[number,number,string,string,string][]=[[8,10,'us','アメリカ','ウィスコンシン州の裁判'],[17,23,'il','イスラエル','2011年の研究'],[24,26,'us','アメリカ','判事たちの実験'],[29,36,'us','アメリカ','フロリダ州の調査'],[38,41,'gb','イギリス','大学入試の成績'],[42,43,'us','アメリカ','アマゾンの採用AI'],[49,50,'ch','スイス','バーゼルの本『阿呆船』'],[53,55,'cn','中国','裁判所のAI'],[56,59,'nl','オランダ','保育手当の不正判定'],[60,62,'au','オーストラリア','国の自動通知'],[64,66,'ca','カナダ','航空会社のAIチャット'],[67,68,'us','アメリカ','ChatGPTの偽判例'],[69,69,'co','コロンビア','判決文にChatGPT'],[72,73,'fr','フランス','裁判官の分析を禁止'],[77,79,'jp','日本','盟神探湯（くかたち）'],[80,81,'fr','フランス','ファレーズの豚の裁判'],[84,86,'us','アメリカ','アンソロピックの研究'],[92,92,'ee','エストニア','「ロボット裁判官」の噂']];
const Country:React.FC<{s:number}>=({s})=>{const c=CTRY.find(q=>s>=st(q[0])-0.2&&s<en(q[1])+0.4);if(!c)return null;const a=st(c[0])-0.2,b=en(c[1])+0.4;const o=Math.min(cl((s-a)/0.5),cl((b-s)/0.5));const k=ease(cl((s-a)/0.7));
  return <div style={{display:'flex',alignItems:'center',gap:18,marginTop:18,opacity:o,transform:`translateX(${(1-k)*-20}px)`}}><svg width={84} height={56} viewBox="0 0 90 60" style={{boxShadow:'0 2px 14px rgba(0,0,0,.7)',filter:'saturate(.85) brightness(.92)'}}><clipPath id="fc"><rect width={90} height={60}/></clipPath><g clipPath="url(#fc)">{FLAG[c[2]]}</g></svg><div><div style={{fontFamily:SERIF,fontWeight:600,fontSize:44,color:'#f2f2f2',letterSpacing:4,lineHeight:1}}>{c[3]}</div><div style={{fontFamily:SANS,fontSize:22,color:'#aab2c2',letterSpacing:2,marginTop:8}}>{c[4]}</div></div></div>;};


// 実写カット（Pexels・クレジット不要）[行, キー, 行内の秒オフセット, 長さ]
const CLIPS:[number,string,number,number][]=[[8,'usc',0.2,3.4],[17,'jer',0.2,3.4],[24,'gavel',0.2,3.2],[29,'mia',0.2,3.2],[32,'pri',0.3,3.4],[38,'lon',0.2,3.4],[39,'exam',0.2,3.2],[43,'resume',0.2,3.2],[53,'cn',0.2,3.4],[56,'ams',0.2,3.4],[60,'syd',0.2,3.4],[64,'tor',0.2,3.0],[65,'plane',0.0,3.0],[67,'law',0.2,3.2],[69,'bog',0.2,3.2],[72,'eif',0.2,3.2],[77,'torii',0.2,3.4],[84,'srv',0.2,3.2],[88,'phone',0.6,3.6],[90,'gavel',0.2,3.0]];
const Clips:React.FC<{s:number}>=({s})=><>{CLIPS.map(([i,k,o,d],n)=>{const a=st(i)+o,b=a+d;if(s<a-0.1||s>b+0.1)return null;const t=s-a;const op=Math.min(cl(t/0.6),cl((b-s)/0.7));const z=1.04+0.06*cl(t/d);
  return <AbsoluteFill key={n} style={{opacity:op}}><AbsoluteFill style={{transform:`scale(${z})`}}><Sequence from={Math.round(a*FPS)} layout="none"><OffthreadVideo src={staticFile(`e5s/${k}.mp4`)} muted style={{width:'100%',height:'100%',objectFit:'cover',filter:'saturate(.55) contrast(1.12) brightness(.55) sepia(.12)'}}/></Sequence></AbsoluteFill><AbsoluteFill style={{background:'linear-gradient(rgba(5,7,12,.35),rgba(5,7,12,.15) 40%,rgba(5,7,12,.55))'}}/></AbsoluteFill>;})}</>;
// 阿呆船の版画（ウィキメディア・コモンズ、パブリックドメイン）
const Woodcut:React.FC<{s:number}>=({s})=>{const a=at(49,'1494')-0.2,b=at(49,'道化')+2.6;if(s<a||s>b)return null;const t=(s-a)/(b-a);const op=Math.min(cl((s-a)/0.6),cl((b-s)/0.6));
  return <AbsoluteFill style={{opacity:op,background:'rgba(5,7,12,.82)'}}><div style={{position:'absolute',left:'50%',top:'43%',width:560,height:700,transform:'translate(-50%,-50%)',overflow:'hidden',boxShadow:'0 10px 60px rgba(0,0,0,.8)'}}><Img src={staticFile('e5s/narr.jpg')} style={{width:'100%',height:'100%',objectFit:'cover',transformOrigin:'62% 30%',transform:`scale(${1+0.35*ease(t)})`,filter:'sepia(.45) brightness(.88) contrast(1.05)'}}/></div><div style={{position:'absolute',left:'50%',top:840,transform:'translateX(-50%)',fontFamily:SANS,fontSize:18,color:'#8a93a6',letterSpacing:2,whiteSpace:'nowrap'}}>『阿呆船』の挿絵　道化が女神に目隠しをする（画像は1509年英語版より）</div></AbsoluteFill>;};

export const LongestSecondF:React.FC<{clean?:boolean,at0?:number}>=({clean=false,at0})=>{const f0=useCurrentFrame();const f=at0!==undefined?Math.round(at0*FPS):f0;const {width,height}=useVideoConfig();const s=f/FPS;
  const sec=[...SEC].reverse().find(q=>s>=q[0])!;const so=cl((s-sec[0])/0.6);
  const tsec=s<T_GO?0:Math.min(0.18,0.18*Math.pow(cl((s-T_GO)/(T_END-T_GO)),1.15));
  const fadeIn=cl(s/1.2),fadeOut=cl((END-s)/1.2);
  const leftH=(()=>{const hh=sec[1];if(!hh.includes(':'))return null;const [h,m]=hh.split(':').map(Number);const left=24*60-(h*60+m);return `判決まで ${Math.floor(left/60)}時間${left%60?` ${left%60}分`:''}`;})();
  return <AbsoluteFill style={{background:'#05070c'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.3}} camera={{fov:36,position:[2.4,2.6,4.6],near:0.05,far:400}}><World s={s}/></ThreeCanvas>
    <Clips s={s}/><Woodcut s={s}/>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,.72) 100%)'}}/>
    <div style={{position:'absolute',left:0,right:0,top:0,height:'16%',backdropFilter:'blur(3px)',WebkitMaskImage:'linear-gradient(to bottom, black, transparent)'}}/>
    <div style={{position:'absolute',left:0,right:0,bottom:0,height:'16%',backdropFilter:'blur(3px)',WebkitMaskImage:'linear-gradient(to top, black, transparent)'}}/>
    <Grain f={f}/>
    {!clean&&<>
    {/* 左上：時刻と場面 */}
    <div style={{position:'absolute',left:70,top:60,opacity:fadeIn}}>
      {s<st(4)?<div style={{fontFamily:MONO,fontSize:46,color:'#f2f2f2',letterSpacing:2}}>{tsec.toFixed(3)} <span style={{color:'#6d7484',fontSize:34}}>s</span></div>:<div style={{fontFamily:MONO,fontSize:46,color:'#f2f2f2',letterSpacing:2,opacity:so}}>{sec[1]}</div>}
      {!CTRY.some(q=>s>=st(q[0])-0.2&&s<en(q[1])+0.4)&&<><div style={{fontFamily:MONO,fontSize:20,color:'#9aa3b5',letterSpacing:8,marginTop:14,opacity:so}}>{sec[2]}</div><div style={{fontFamily:SANS,fontSize:22,color:'#7d8597',letterSpacing:6,marginTop:6,opacity:so}}>{sec[3]}</div></>}
      {s>=st(4)&&<Country s={s}/>}
      {leftH&&s>=st(4)&&<div style={{fontFamily:SANS,fontSize:20,color:'#d0806f',letterSpacing:3,marginTop:12,opacity:so}}>{leftH}</div>}</div>
    {s>=st(7)&&<div style={{position:'absolute',right:70,top:66,textAlign:'right',opacity:cl((s-st(7)-2)/0.6)}}><div style={{fontFamily:MONO,fontSize:18,color:'#9aa3b5',letterSpacing:6}}>YOUR SCORE</div><div style={{fontFamily:MONO,fontSize:46,color:'#e46a5c'}}>7<span style={{fontSize:28,color:'#6d7484'}}> /10</span></div></div>}
    <div style={{position:'absolute',left:'50%',bottom:56,transform:'translateX(-50%)',display:'flex',gap:12,alignItems:'flex-end',opacity:0.75*fadeIn}}>{Array.from({length:30},(_,i)=>{const cur=Math.floor(s/END*30);return <div key={i} style={{width:2,height:i===cur?24:12,background:i===cur?'#e9b979':i<cur?'#8b93a5':'#3c4250'}}/>;})}</div>
    <Notify s={s}/>
    {/* 数字・名前 */}
    <Num s={s} a={st(5)} b={en(5)+0.3} y={420} size={120}>もしもAIが人類を裁いたら？</Num>
    <Num s={s} a={at(4,'人間の裁判官')} b={en(4)} x={620} y={300} size={44} color="#c9ced8">人間の裁判官</Num>
    <Num s={s} a={at(4,'AIの裁判官')} b={en(4)} x={1300} y={300} size={44} color="#bcd6ff">AIの裁判官</Num>
    <Num s={s} a={st(7)+L[6].dur*0.75} b={en(7)+0.3} x={1420} y={200} size={130} color="#e46a5c" head="再び罪を犯す危険度（10段階）">7<span style={{fontSize:60,color:'#8a93a6'}}> /10</span></Num>
    <Card s={s} a={st(9)+0.4} b={st(11)} name="エリック・ルーミス" meta="2013年　ウィスコンシン州"/>
    <Num s={s} a={at(9,'懲役6年')} b={st(10)} x={1360} y={330} size={120} color="#e46a5c">懲役6年</Num>
    <Num s={s} a={at(10,'COMPAS')} b={en(10)} x={960} y={200} size={64} head="再犯を予測するソフト">COMPAS</Num>
    <Num s={s} a={at(10,'10段階')} b={en(10)} x={960} y={880} size={36} color="#c9ced8">質問の答え・前科　→　10段階の点数</Num>
    <Num s={s} a={at(11,'なぜ7')} b={en(11)} x={960} y={240} size={56}>「なぜ7なんですか」</Num>
    <Num s={s} a={at(12,'企業秘密')} b={en(12)} x={960} y={220} size={80} color="#e46a5c">企業秘密</Num>
    <Card s={s} a={st(13)+0.3} b={en(13)} name="エリック・ルーミス" meta="「中身を確かめられない計算で裁くな」"/>
    <Num s={s} a={at(14,'2016')} b={en(14)} x={560} y={240} size={36} head="州の最高裁（2016年）">「注意書きを付ければ使ってよい」</Num>
    <Num s={s} a={at(14,'次の年')} b={en(14)} x={1400} y={240} size={36} color="#e46a5c" head="連邦最高裁（2017年）">取り上げず</Num>
    <Num s={s} a={at(18,'8人')} b={en(18)} x={600} y={260} size={110} head="審査した裁判官" sub="イスラエル・2011年の研究">8人</Num>
    <Num s={s} a={at(18,'1,100')} b={en(18)} x={1320} y={260} size={110} head="10か月の仮釈放の審査" sub="イスラエル・2011年の研究">1,100件</Num>
    <Graph s={s}/>
    <Num s={s} a={at(19,'65')} b={en(19)} x={560} y={560} size={90} color="#f0d9b0" head="朝いちばん">約65%</Num>
    <Num s={s} a={at(20,'ほぼ0')} b={en(20)} x={1360} y={560} size={90} color="#e46a5c" head="休憩の直前">ほぼ0%</Num>
    <Num s={s} a={at(24,'まったく同じ')} b={en(24)} x={960} y={230} size={48}>まったく同じ事件の資料</Num>
    <Num s={s} a={at(25,'懲役1年')} b={en(25)} x={520} y={300} size={100} head="判事A の判決">懲役1年</Num>
    <Num s={s} a={at(25,'懲役10年')-1} b={en(25)} x={1440} y={220} size={100} color="#e46a5c" head="判事B の判決">懲役10年</Num>
    <Num s={s} a={at(26,'10倍')} b={en(26)} x={960} y={230} size={110} color="#e46a5c" head="同じ罪なのに、刑期は">10倍</Num>
    <Num s={s} a={at(27,'お腹')} b={en(27)+1} x={1340} y={250} size={40} color="#bcd6ff">お腹が空かない／同じ資料なら同じ答え</Num>

    <Num s={s} a={at(28,'7')} b={en(28)} x={1380} y={240} size={120} color="#e46a5c" head="あなたの点数（再犯の危険度）">7<span style={{fontSize:56,color:'#8a93a6'}}> /10</span></Num>
    <Num s={s} a={at(29,'1万人')} b={en(29)} x={960} y={220} size={110} head="調べた被告の数" sub="プロパブリカ・フロリダ州・2016年">1万人以上</Num>
    <Num s={s} a={at(30,'コイン')} b={en(30)} x={660} y={250} size={70} color="#9aa3b5" head="予測が当たった割合：コイン投げ">50%</Num>
    <Num s={s} a={at(30,'約6割')} b={en(30)} x={1260} y={250} size={70} color="#f0d9b0" head="予測が当たった割合：COMPAS">約61%</Num>
    <Num s={s} a={at(32,'黒人')} b={en(32)} x={640} y={250} size={90} color="#e46a5c" head="黒人">45%</Num>
    <Num s={s} a={at(32,'白人')} b={en(32)} x={1280} y={250} size={90} color="#c9ccd4" head="白人">23%</Num>
    <Num s={s} a={at(32,'約2倍')} b={en(32)} x={960} y={420} size={60} color="#e46a5c">×2</Num>
    <Num s={s} a={at(33,'同じ点数')} b={en(33)} x={960} y={200} size={40} color="#c9ccd4">「同じ点数なら、当たる確率は同じ」</Num>
    <Num s={s} a={at(34,'両方')} b={en(34)+0.5} x={960} y={230} size={84}>両方、正しい</Num>
    <Num s={s} a={at(35,'2つ')} b={en(35)} x={600} y={220} size={36} color="#e46a5c">間違え方が同じ</Num>
    <Num s={s} a={at(35,'2つ')+0.6} b={en(35)} x={1320} y={220} size={36} color="#8fb4e8">点数の意味が同じ</Num>
    <Num s={s} a={at(35,'同時には')} b={en(35)} x={960} y={330} size={46}>同時には満たせない</Num>
    <Num s={s} a={at(36,'人間です')} b={en(36)+0.5} x={960} y={240} size={56}>選んでいるのは、人間</Num>
    <Num s={s} a={at(38,'2020')} b={en(38)} x={960} y={200} size={40} color="#c9ccd4" sub="イギリス・2020年 大学入試の成績">成績をアルゴリズムが決めた</Num>
    <Num s={s} a={at(39,'39')} b={en(39)} x={700} y={230} size={110} color="#e46a5c" head="先生の予想より成績が下がった割合">39%</Num>
    <Num s={s} a={at(39,'28万件')} b={en(39)} x={1260} y={230} size={80} head="件数にすると">約28万件</Num>
    <Num s={s} a={at(40,'先輩')} b={en(40)} x={960} y={220} size={56}>決めたのは、先輩たち</Num>
    <Num s={s} a={at(41,'4日後')} b={en(41)+0.4} x={960} y={230} size={96} color="#e46a5c" head="アルゴリズムの成績は">4日で撤回</Num>
    <Num s={s} a={at(42,'女性')} b={en(42)} x={1350} y={240} size={56} color="#e46a5c" head="「女性の」を含む履歴書の評価">★★★★★ → ★★★</Num>
    <Num s={s} a={at(42,'2018')} b={en(42)} x={560} y={240} size={40} color="#c9ccd4" sub="アマゾンの採用AI・2018年">「女子チェス部 部長」</Num>
    <Num s={s} a={at(43,'10年分')} b={en(43)} x={960} y={220} size={56} sub="10 YEARS OF RESUMES">過去のクセを、そのまま写す</Num>
    <Num s={s} a={at(47,'3つ')} b={at(47,'3つ')+1} x={1500} y={420} size={200} color="#f0d9b0">3</Num>
    <Num s={s} a={at(47,'3つ')+1} b={at(47,'3つ')+2} x={1500} y={420} size={200} color="#f0d9b0">2</Num>
    <Num s={s} a={at(47,'3つ')+2} b={en(47)+0.4} x={1500} y={420} size={200} color="#f0d9b0">1</Num>
    <Num s={s} a={st(48)+0.4} b={en(48)+0.6} x={1400} y={300} size={130} color="#e46a5c">悪口</Num>
    <Num s={s} a={at(49,'道化')+2.6} b={en(49)} x={560} y={220} size={40} sub="1494年・風刺の本">『阿呆船』の挿絵</Num>
    <Num s={s} a={st(50)+0.4} b={en(50)} x={1400} y={300} size={50} color={s>=at(50,'それが今')?'#6d7484':'#f2f2f2'}>{s>=at(50,'それが今')?<s>目が見えていない</s>:'目が見えていない'}</Num>
    <Num s={s} a={at(50,'それが今')} b={en(50)} x={1400} y={390} size={56} color="#bcd6ff">誰もひいきしない</Num>
    <Num s={s} a={at(53,'2025')} b={en(53)} x={960} y={200} size={44} sub="中国・最高人民法院・2022年の方針">2025年までに全国の裁判所へ</Num>
    <Num s={s} a={at(54,'従わない')} b={en(54)} x={960} y={220} size={48}>従わないなら、理由を書く</Num>
    <Num s={s} a={at(55,'書類が1枚')} b={en(55)} x={1380} y={220} size={48}>逆らうたびに、書類が1枚</Num>
    <Num s={s} a={at(57,'サイン')} b={en(57)} x={960} y={200} size={50} color="#e46a5c">サイン1つ抜け＝不正扱い</Num>
    <Num s={s} a={at(58,'約2万6千')} b={en(58)+0.5} x={960} y={220} size={110} color="#e46a5c" head="誤って不正とされた家庭（最大）" sub="オランダ・保育の給付金">約2万6千</Num>
    <Num s={s} a={at(59,'総辞職')} b={en(59)+0.5} x={960} y={220} size={56} head="責任を取って（2021年1月）" sub="オランダ・ルッテ内閣">内閣、総辞職</Num>
    <Num s={s} a={at(60,'40万人')} b={en(60)} x={960} y={220} size={100} head="返金を求める通知が届いた人" sub="オーストラリア・ロボデット">約40万人</Num>
    <Num s={s} a={at(62,'粗雑')} b={en(62)+0.5} x={960} y={230} size={54}>粗雑で、残酷。<span style={{color:'#e46a5c'}}>公正でも、合法でもない。</span></Num>
    <Num s={s} a={at(64,'2024')} b={en(64)} x={960} y={330} size={38} color="#c9ccd4" sub="エア・カナダのサイト・2024年">AIチャット：「忌引の割引、あとから申請できます」</Num>
    <Num s={s} a={at(65,'独立')} b={en(65)} x={960} y={220} size={40}>「チャットボットは、独立した法的な主体です」</Num>
    <Num s={s} a={at(66,'驚くべき')} b={en(66)} x={960} y={200} size={56} color="#e46a5c">「驚くべき主張だ」</Num>
    <Num s={s} a={at(66,'812')} b={en(66)} x={960} y={300} size={60} head="会社に命じられた支払い">約812カナダドル</Num>
    <Num s={s} a={at(67,'6件')} b={en(67)} x={960} y={220} size={80} color="#e46a5c" head="ChatGPTが作った、存在しない判例" sub="アメリカ・2023年">6件</Num>
    <Num s={s} a={at(68,'5,000')} b={en(68)} x={960} y={220} size={80} head="弁護士への罰金">5,000ドル</Num>
    <Num s={s} a={at(69,'7ページ')} b={en(69)} x={960} y={220} size={70} color="#8fb4e8" head="判決文のうち、ChatGPTとのやりとり" sub="コロンビア・2023年">7ページ中 2ページ</Num>
    <Num s={s} a={at(70,'今のところ')} b={en(70)+0.4} x={960} y={240} size={50}>少なくとも、今のところは</Num>
    <Num s={s} a={at(72,'禁止')} b={en(72)} x={960} y={210} size={50} sub="フランス・2019年の法律">判事のクセの分析・公表を禁止</Num>
    <Num s={s} a={at(73,'懲役5年')} b={en(73)} x={1380} y={240} size={90} color="#e46a5c" head="違反した人への罰">最大 懲役5年</Num>
    <Num s={s} a={at(74,'揺れます')} b={en(74)} x={620} y={240} size={50} color="#c9ccd4">人間：揺れる</Num>
    <Num s={s} a={at(74,'揺れません')} b={en(74)} x={1300} y={240} size={50} color="#e46a5c">AI：揺れない</Num>
    <Num s={s} a={at(75,'何万回')} b={en(75)} x={960} y={220} size={56} color="#e46a5c">同じ偏りを、何万回でも</Num>
    <Num s={s} a={at(77,'盟神探湯')} b={en(77)} x={560} y={220} size={60} sub="くかたち・古代の日本">盟神探湯</Num>
    <Num s={s} a={at(77,'ただれたら')} b={en(77)} x={1400} y={230} size={40} color="#c9ccd4">ただれたら嘘つき／無事なら正直者</Num>
    <Num s={s} a={at(78,'日本書紀')} b={en(78)} x={800} y={220} size={40} sub="にほんしょき">『日本書紀』允恭天皇の巻</Num>
    <Num s={s} a={at(79,'神')} b={en(79)+0.4} x={960} y={230} size={64}>裁いたのは、神</Num>
    <Num s={s} a={at(80,'1386')} b={en(80)} x={560} y={220} size={50} sub="フランス・ファレーズ　豚の裁判">1386年</Num>
    <Num s={s} a={at(81,'有罪')} b={at(81,'服')} x={1360} y={230} size={90} color="#e46a5c">有罪</Num>
    <Num s={s} a={at(81,'手袋')} b={en(81)} x={1360} y={230} size={40} color="#c9ccd4">処刑人に、新しい手袋の代金</Num>
    <Num s={s} a={at(82,'600年前')} b={en(82)} x={600} y={220} size={40} color="#c9ccd4">600年前：人間が裁く</Num>
    <Num s={s} a={at(82,'そして今')} b={en(82)} x={1320} y={220} size={40} color="#e46a5c">今：人間が裁かれる</Num>
    <Num s={s} a={at(84,'2022')} b={en(84)} x={960} y={200} size={56} sub="アンソロピック・2022年12月">憲法AI</Num>
    <Num s={s} a={at(85,'原則')} b={en(85)} x={960} y={200} size={44}>判定するのは、原則を読んだ別のAI</Num>
    <Num s={s} a={at(86,'今いちばん')} b={en(86)} x={960} y={200} size={48}>いちばん判決を出す裁判官は？</Num>
    <Num s={s} a={at(88,'歴史')} b={en(88)} x={960} y={200} size={44} color="#c9ccd4">歴史／ニュース／ネットの書き込み</Num>
    {(()=>{const o=fo(s,st(89)+0.3,en(89)+0.3);return o>0?<div style={{position:'absolute',left:1180,top:330,width:520,opacity:o,background:'rgba(20,22,30,.85)',border:'1px solid #5a2a2a',padding:'16px 22px'}}><div style={{fontFamily:MONO,fontSize:18,color:'#9aa3b5'}}>あなた・昨日 23:41</div><div style={{fontFamily:SANS,fontSize:28,color:'#e9ecf2',marginTop:8}}>████████████　███████</div><div style={{fontFamily:MONO,fontSize:16,color:'#e46a5c',marginTop:10,letterSpacing:3}}>EVIDENCE #7,204,331</div></div>:null;})()}
    <Num s={s} a={st(90)+0.6} b={en(90)} x={960} y={200} size={56}>確かさで、3色に分ける</Num>
    {[[91,'#5fbf86','事実','AIの点数が懲役の判断に使われた／自動の判定で政府が総辞職／中国で裁判官がAIに相談する仕組み'],[92,'#d7b04b','先走った話','エストニアの「ロボット裁判官」（2022年 司法省が否定）'],[93,'#8a93a6','分からないこと','AIは、人間より公平に裁けるのか']].map(([i,c,t,b]:any)=>{const o=fo(s,st(i)+0.3,en(i)+0.3);return o>0?<div key={i} style={{position:'absolute',left:0,right:0,top:200,textAlign:'center',opacity:o}}><div style={{fontFamily:SERIF,fontWeight:600,fontSize:80,color:c}}>{t}</div><div style={{fontFamily:SANS,fontSize:30,color:'#c9ccd4',marginTop:16,letterSpacing:2}}>{b}</div></div>:null;})}
    {(()=>{const o=fo(s,at(94,'判決を出す')-0.3,en(94)+0.8);return o>0?<div style={{position:'absolute',left:0,right:0,top:300,textAlign:'center',opacity:o,fontFamily:SERIF,fontWeight:600,lineHeight:1.6}}><div style={{fontSize:64,color:'#f2f2f2'}}>判決を出すのは、まだ人間。</div><div style={{fontSize:64,color:'#bcd6ff'}}>判断の材料を出しているのは、もうAI。</div></div>:null;})()}
    <Num s={s} a={at(97,'私たち')} b={en(97)+0.5} x={960} y={220} size={80} color="#e46a5c">裁かれる、私たち</Num>
    {(()=>{const o=fo(s,at(98,'記録'),en(98)+0.4);return o>0?<div style={{position:'absolute',right:80,top:160,opacity:o,fontFamily:MONO,fontSize:30,color:'#e46a5c',letterSpacing:4}}>● REC　記録中</div>:null;})()}
    <Num s={s} a={st(99)+0.4} b={en(99)} x={960} y={250} size={38}>お腹の空く人間の裁判官と、中の見えないAIの裁判官。どちらに裁かれたい？</Num>
    {(()=>{const o=fo(s,at(100,'チャンネル')-0.5,END);return o>0?<div style={{position:'absolute',left:0,right:0,top:200,display:'flex',justifyContent:'center',gap:30,opacity:o}}><div style={{fontFamily:SANS,fontWeight:700,fontSize:40,color:'#fff',border:'2px solid #e46a5c',background:'rgba(228,106,92,.18)',padding:'14px 44px',letterSpacing:4}}>チャンネル登録</div><div style={{fontFamily:SANS,fontWeight:700,fontSize:40,color:'#fff',border:'2px solid #9aa3b5',padding:'14px 44px',letterSpacing:4}}>高評価</div></div>:null;})()}
    {(()=>{const h=[89,98].map(i=>fo(s,i===89?st(89):at(98,'記録'),i===89?en(89)+0.4:en(98)+0.4)).reduce((a,b)=>Math.max(a,b),0);return h>0?<AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 40%, rgba(120,10,10,.55) 100%)',opacity:h}}/>:null;})()}
    <Subs s={s}/>
    {L.map((q,k)=><Sequence key={q.i} from={Math.round(ST[k]*FPS)} durationInFrames={frames(q.dur)+GAP}><Audio src={staticFile(`e5c/${String(q.i).padStart(3,'0')}.wav`)}/></Sequence>)}
    <AbsoluteFill style={{background:'#000',opacity:1-Math.min(fadeIn,fadeOut)}}/>
  </>}
  </AbsoluteFill>;};
const CK=[140,362,790];
export const LSF_CHECK=CK.length;
export const LongestSecondFCheck:React.FC=()=>{const f=useCurrentFrame();return <Sequence from={-Math.round(CK[f]*FPS)} layout="none"><LongestSecondF/></Sequence>;};

export const LSFStill:React.FC<{t:number}>=({t})=><LongestSecondF clean at0={t}/>;
