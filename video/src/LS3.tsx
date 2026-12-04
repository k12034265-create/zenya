// 「The Longest Second」風 3分版：第2稿の1〜27文。カメラは一度も切らずに闇の中を進む
import React,{useMemo} from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Orb} from './DKit';
import {Glow,glowTex,Room,City,DC,Dust,Grain,SIG} from './LS';
import scenes from './scenesP.json';
import {GAP,frames} from './Pilot';

const FPS=30;const L=scenes as any[];
const ST:number[]=[];{let at=0;for(const s of L){ST.push(at/FPS);at+=frames(s.dur)+GAP;}}
const END=ST[ST.length-1]+L[L.length-1].dur+2.5;export const LS3_DUR=Math.ceil(END*FPS);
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
const flightPose=(s:number)=>{const u=uSig(s);const sig=SIG.getPoint(u);
  if(s<T_GO){const k=ease(s/T_GO);return {cam:V(2.4,2.6,4.6).lerp(V(0.9,1.25,1.3),k),look:V(0.1,0.6,-0.4).lerp(V(0.3,0.74,0.25),k),sig,u};}
  const back=s<T_GO+1.5?0.012+0.02*ease((s-T_GO)/1.5):0.032;let cam=SIG.getPoint(Math.max(0,u-back)).add(V(0.35,0.28,0));let look=sig.clone();
  if(s<T_GO+1.5){const k=ease((s-T_GO)/1.5);cam=V(0.9,1.25,1.3).lerp(cam,k);look=V(0.3,0.74,0.25).lerp(look,k);}return {cam,look,sig,u};};
const poseAt=(s:number):{cam:THREE.Vector3,look:THREE.Vector3}=>{
  if(s<T_END)return flightPose(s);
  let i=4;for(let k=4;k<=27;k++)if(s>=st(k))i=k;
  const [c0,l0,c1,l1]=K4[i];const dur=(i<27?st(i+1):END)-st(i);const tr=Math.min(2.0,dur*0.35);
  const local=s-st(i);const drift=sm((local-tr)/(dur-tr));
  const cA=c0.clone().lerp(c1,drift),lA=l0.clone().lerp(l1,drift);
  if(local<tr){const prev=i===4?flightPose(T_END-0.001):(()=>{const q=K4[i-1];return {cam:q[2].clone(),look:q[3].clone()};})();const k=ease(local/tr);return {cam:prev.cam.clone().lerp(cA,k),look:prev.look.clone().lerp(lA,k)};}
  return {cam:cA,look:lA};};

// ---------- 小道具（実物に近い、控えめな質感） ----------
let _spt:THREE.Texture|null=null;const spotTex=()=>{if(_spt)return _spt;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d')!;const r=g.createRadialGradient(128,128,0,128,128,128);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(0.35,'rgba(255,255,255,.55)');r.addColorStop(0.7,'rgba(255,255,255,.15)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,256,256);_spt=new THREE.CanvasTexture(c);return _spt;};
const Spot:React.FC<any>=({p,r=2.4,c='#b9c6e2',o=0.3,li=3.2,h=4})=>(<group position={p}>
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

const Rig:React.FC<any>=({pos,look,fov})=>{const {camera}=useThree();camera.position.copy(pos);camera.lookAt(look);(camera as any).fov=fov;camera.updateProjectionMatrix();return null;};

const World:React.FC<{s:number}>=({s})=>{const tex=useMemo(glowTex,[]);const pose=poseAt(s);const fp=flightPose(Math.min(s,T_END));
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
    <mesh position={[-30,Y-0.02,-240]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,180]}/><meshStandardMaterial color="#090b10" metalness={0.55} roughness={0.32}/></mesh>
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
    {locks>=1&&<Lock p={add(P.box,-0.35,0.7,1.02).toArray()} s={0.9}/>}{locks>=2&&<Lock p={add(P.box,0.35,0.7,1.02).toArray()} s={0.9}/>}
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
  </>;};

// ---------- 2D（控えめな文字） ----------
const MONO='"DejaVu Sans Mono","Menlo",monospace';const SERIF='"Noto Serif CJK JP",serif';const SANS='"Noto Sans CJK JP",sans-serif';
const fo=(s:number,a:number,b=99)=>Math.min(cl((s-a)/0.5),cl((b-s)/0.5));
const SEC:[number,string,string,string][]=[[0,'07:00','YOUR ROOM','あなたの部屋'],[T_GO+0.6,'07:00','THE SIGNAL','通知の行き先'],[st(4),'07:00','THE JUDGE','裁判官'],[st(6),'07:30','YOUR SCORE','あなたの点数'],[st(8),'2013','WISCONSIN','実際の事件'],[st(11),'08:00','THE BLACK BOX','中身'],[st(16),'09:00','WHY AI','なぜAIなのか'],[st(17),'2011','ISRAEL','実際の研究'],[st(24),'1974','USA','実際の実験'],[st(27),'09:00','WHY AI','なぜAIなのか']];
const Num:React.FC<any>=({s,a,b=99,x=960,y=300,size=110,color='#f2f2f2',children,sub})=>{const o=fo(s,a,b);return o>0?<div style={{position:'absolute',left:x,top:y,transform:`translate(-50%,-50%)`,opacity:o,textAlign:'center',whiteSpace:'nowrap'}}><div style={{fontFamily:SERIF,fontWeight:600,fontSize:size,color,letterSpacing:2,textShadow:'0 2px 18px rgba(0,0,0,.7)'}}>{children}</div>{sub&&<div style={{fontFamily:MONO,fontSize:20,color:'#9aa3b5',letterSpacing:6,marginTop:6}}>{sub}</div>}</div>:null;};
const Graph:React.FC<any>=({s})=>{if(s<st(19)||s>=st(24))return null;const p=s<st(20)?0.02:s<st(21)?0.02+0.28*ease((s-st(20))/(L[19].dur*0.8)):s<st(22)?0.3+0.34*ease((s-st(21))/(L[20].dur*0.9)):0.64+0.31*ease((s-st(22))/(L[21].dur*0.6));
  const segs=[[0,65],[0.3,2],[0.3,65],[0.62,2],[0.62,65],[0.95,3]];const pts:number[][]=[];for(let k=0;k<segs.length;k++){const sx=segs[k][0];if(k>0&&sx>p+1e-4){const a=segs[k-1];const t=(p-a[0])/Math.max(1e-4,sx-a[0]);pts.push([p,a[1]+(segs[k][1]-a[1])*cl(t)]);break;}pts.push([sx,segs[k][1]]);}
  const w=860,h=300,X=(v:number)=>v*w,Yy=(v:number)=>h-v/65*h;const o=fo(s,st(19),st(24));
  return <svg style={{position:'absolute',left:960-w/2,top:150,overflow:'visible',opacity:o}} width={w} height={h}><line x1={0} y1={h} x2={w} y2={h} stroke="#3a4256" strokeWidth={1.5}/><text x={-12} y={8} textAnchor="end" fontFamily={MONO} fontSize={20} fill="#8a93a6">65%</text><text x={-12} y={h} textAnchor="end" fontFamily={MONO} fontSize={20} fill="#8a93a6">0%</text><text x={0} y={h+30} fontFamily={SANS} fontSize={20} fill="#8a93a6">朝</text><text x={w} y={h+30} textAnchor="end" fontFamily={SANS} fontSize={20} fill="#8a93a6">夕方</text>
    {[0.3,0.62].map((v,k)=>p>=v?<g key={k}><line x1={X(v)} y1={h} x2={X(v)} y2={-6} stroke="#e9b979" strokeWidth={1} strokeDasharray="3 6"/><text x={X(v)} y={-14} textAnchor="middle" fontFamily={SANS} fontSize={20} fill="#e9b979">休憩</text></g>:null)}
    <polyline points={pts.map(q=>`${X(q[0])},${Yy(q[1])}`).join(' ')} fill="none" stroke="#f0d9b0" strokeWidth={3}/>{pts.length>0&&<circle cx={X(pts[pts.length-1][0])} cy={Yy(pts[pts.length-1][1])} r={6} fill="#ffe7bf"/>}
    {s>=at(23,'反論')&&<text x={w} y={-40} textAnchor="end" fontFamily={SANS} fontSize={24} fill="#9aa3b5">反論：難しい事件ほど後回しだった？</text>}</svg>;};
const Subs:React.FC<{s:number}>=({s})=>{let i=0;for(let k=1;k<=L.length;k++)if(s>=st(k))i=k;if(!i)return null;const tx=L[i-1].text as string;const d=L[i-1].dur;if(s>en(i)+0.3)return null;
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=26)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-st(i)<acc/tot*d){show=x;break;}}
  return <div style={{position:'absolute',left:0,right:0,bottom:120,textAlign:'center',fontFamily:SERIF,fontWeight:600,fontSize:40,color:'#e9ecf2',letterSpacing:3,textShadow:'0 2px 12px rgba(0,0,0,.9)'}}>{show}</div>;};
const Notify:React.FC<{s:number}>=({s})=>{const a=at(2,'あなたは')-0.3,b=T_GO+0.2;const o=fo(s,a,b);if(o<=0)return null;const lines=['あなたは、ある事件の被告になりました','審理：AI','判決：今夜 0:00'];
  return <div style={{position:'absolute',left:1180,top:380,width:560,opacity:o*0.95,background:'rgba(28,32,42,.78)',border:'1px solid #3a4256',borderRadius:18,padding:'18px 24px',backdropFilter:'blur(6px)'}}><div style={{fontFamily:SANS,fontSize:18,color:'#8a93a6'}}>通知　今</div>{lines.map((l,k)=><div key={k} style={{fontFamily:SANS,fontWeight:500,fontSize:28,color:'#e9ecf2',marginTop:8,opacity:cl((s-a-0.6-k*0.9)/0.4)}}>{l}</div>)}</div>;};
const Card:React.FC<any>=({s,a,b,name,meta,x=420,y=430})=>{const o=fo(s,a,b);return o>0?<div style={{position:'absolute',left:x,top:y,transform:'translate(-50%,-50%)',opacity:o,display:'flex',gap:18,alignItems:'center',padding:'14px 20px',borderLeft:'2px solid #c9a46a',background:'rgba(10,12,18,.55)'}}><div style={{width:72,height:88,background:'linear-gradient(#2c3446,#141922)',display:'flex',alignItems:'flex-end',justifyContent:'center',overflow:'hidden'}}><div style={{width:50,height:50,borderRadius:25,background:'#4a5368',marginBottom:-4}}/></div><div><div style={{fontFamily:SERIF,fontWeight:600,fontSize:36,color:'#f2f2f2'}}>{name}</div><div style={{fontFamily:SANS,fontSize:20,color:'#9aa3b5',marginTop:4}}>{meta}</div></div></div>:null;};

export const LongestSecond3:React.FC=()=>{const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;
  const sec=[...SEC].reverse().find(q=>s>=q[0])!;const so=cl((s-sec[0])/0.6);
  const tsec=s<T_GO?0:Math.min(0.18,0.18*Math.pow(cl((s-T_GO)/(T_END-T_GO)),1.15));
  const fadeIn=cl(s/1.2),fadeOut=cl((END-s)/1.2);
  const leftH=(()=>{const hh=sec[1];if(!hh.includes(':'))return null;const [h,m]=hh.split(':').map(Number);const left=24*60-(h*60+m);return `判決まで ${Math.floor(left/60)}時間${left%60?` ${left%60}分`:''}`;})();
  return <AbsoluteFill style={{background:'#05070c'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.3}} camera={{fov:36,position:[2.4,2.6,4.6],near:0.05,far:400}}><World s={s}/></ThreeCanvas>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,.72) 100%)'}}/>
    <div style={{position:'absolute',left:0,right:0,top:0,height:'16%',backdropFilter:'blur(3px)',WebkitMaskImage:'linear-gradient(to bottom, black, transparent)'}}/>
    <div style={{position:'absolute',left:0,right:0,bottom:0,height:'16%',backdropFilter:'blur(3px)',WebkitMaskImage:'linear-gradient(to top, black, transparent)'}}/>
    <Grain f={f}/>
    {/* 左上：時刻と場面 */}
    <div style={{position:'absolute',left:70,top:60,opacity:fadeIn}}>
      {s<st(4)?<div style={{fontFamily:MONO,fontSize:46,color:'#f2f2f2',letterSpacing:2}}>{tsec.toFixed(3)} <span style={{color:'#6d7484',fontSize:34}}>s</span></div>:<div style={{fontFamily:MONO,fontSize:46,color:'#f2f2f2',letterSpacing:2,opacity:so}}>{sec[1]}</div>}
      <div style={{fontFamily:MONO,fontSize:20,color:'#9aa3b5',letterSpacing:8,marginTop:14,opacity:so}}>{sec[2]}</div><div style={{fontFamily:SANS,fontSize:22,color:'#7d8597',letterSpacing:6,marginTop:6,opacity:so}}>{sec[3]}</div>
      {leftH&&s>=st(4)&&<div style={{fontFamily:SANS,fontSize:20,color:'#d0806f',letterSpacing:3,marginTop:12,opacity:so}}>{leftH}</div>}</div>
    {s>=st(7)&&<div style={{position:'absolute',right:70,top:66,textAlign:'right',opacity:cl((s-st(7)-2)/0.6)}}><div style={{fontFamily:MONO,fontSize:18,color:'#9aa3b5',letterSpacing:6}}>YOUR SCORE</div><div style={{fontFamily:MONO,fontSize:46,color:'#e46a5c'}}>7<span style={{fontSize:28,color:'#6d7484'}}> /10</span></div></div>}
    <div style={{position:'absolute',left:'50%',bottom:56,transform:'translateX(-50%)',display:'flex',gap:12,alignItems:'flex-end',opacity:0.75*fadeIn}}>{Array.from({length:30},(_,i)=>{const cur=Math.floor(s/END*30);return <div key={i} style={{width:2,height:i===cur?24:12,background:i===cur?'#e9b979':i<cur?'#8b93a5':'#3c4250'}}/>;})}</div>
    <Notify s={s}/>
    {/* 数字・名前 */}
    <Num s={s} a={st(5)} b={en(5)+0.3} y={420} size={120}>もしもAIが人類を裁いたら？</Num>
    <Num s={s} a={at(4,'人間の裁判官')} b={en(4)} x={620} y={300} size={44} color="#c9ced8">人間の裁判官</Num>
    <Num s={s} a={at(4,'AIの裁判官')} b={en(4)} x={1300} y={300} size={44} color="#bcd6ff">AIの裁判官</Num>
    <Num s={s} a={st(7)+L[6].dur*0.75} b={en(7)+0.3} x={1420} y={200} size={130} color="#e46a5c" sub="RISK OF REOFFENDING">7<span style={{fontSize:60,color:'#8a93a6'}}> /10</span></Num>
    <Card s={s} a={st(9)+0.4} b={st(11)} name="エリック・ルーミス" meta="2013年　ウィスコンシン州"/>
    <Num s={s} a={at(9,'懲役6年')} b={st(10)} x={1360} y={330} size={120} color="#e46a5c">懲役6年</Num>
    <Num s={s} a={at(10,'COMPAS')} b={en(10)} x={960} y={200} size={64} sub="RECIDIVISM RISK SOFTWARE">COMPAS</Num>
    <Num s={s} a={at(10,'10段階')} b={en(10)} x={960} y={880} size={36} color="#c9ced8">質問の答え・前科　→　10段階の点数</Num>
    <Num s={s} a={at(11,'なぜ7')} b={en(11)} x={960} y={240} size={56}>「なぜ7なんですか」</Num>
    <Num s={s} a={at(12,'企業秘密')} b={en(12)} x={960} y={220} size={80} color="#e46a5c">企業秘密</Num>
    <Card s={s} a={st(13)+0.3} b={en(13)} name="エリック・ルーミス" meta="「中身を確かめられない計算で裁くな」"/>
    <Num s={s} a={at(14,'2016')} b={en(14)} x={560} y={240} size={36} sub="WISCONSIN SUPREME COURT, 2016">「注意書きを付ければ使ってよい」</Num>
    <Num s={s} a={at(14,'次の年')} b={en(14)} x={1400} y={240} size={36} color="#e46a5c" sub="U.S. SUPREME COURT, 2017">取り上げず</Num>
    <Num s={s} a={at(18,'8人')} b={en(18)} x={600} y={260} size={110} sub="JUDGES">8人</Num>
    <Num s={s} a={at(18,'1,100')} b={en(18)} x={1320} y={260} size={110} sub="PAROLE DECISIONS / 10 MONTHS">1,100件</Num>
    <Graph s={s}/>
    <Num s={s} a={at(19,'65')} b={en(19)} x={560} y={560} size={90} color="#f0d9b0">約65%</Num>
    <Num s={s} a={at(20,'ほぼ0')} b={en(20)} x={1360} y={560} size={90} color="#e46a5c">ほぼ0%</Num>
    <Num s={s} a={at(24,'まったく同じ')} b={en(24)} x={960} y={230} size={48}>まったく同じ事件の資料</Num>
    <Num s={s} a={at(25,'懲役1年')} b={en(25)} x={520} y={300} size={100}>1年</Num>
    <Num s={s} a={at(25,'懲役10年')} b={en(25)} x={1440} y={220} size={100} color="#e46a5c">10年</Num>
    <Num s={s} a={at(26,'10倍')} b={en(26)} x={960} y={230} size={110} color="#e46a5c" sub="SAME CRIME">×10</Num>
    <Num s={s} a={at(27,'お腹')} b={en(27)+1} x={1340} y={250} size={40} color="#bcd6ff">お腹が空かない／同じ資料なら同じ答え</Num>
    <Subs s={s}/>
    {L.map((q,k)=><Sequence key={q.i} from={Math.round(ST[k]*FPS)} durationInFrames={frames(q.dur)+GAP}><Audio src={staticFile(`e5p/${String(q.i).padStart(3,'0')}.wav`)}/></Sequence>)}
    <AbsoluteFill style={{background:'#000',opacity:1-Math.min(fadeIn,fadeOut)}}/>
  </AbsoluteFill>;};
const CK=[26,60,109,116];
export const LS3_CHECK=CK.length;
export const LongestSecond3Check:React.FC=()=>{const f=useCurrentFrame();return <Sequence from={-Math.round(CK[f]*FPS)} layout="none"><LongestSecond3/></Sequence>;};
