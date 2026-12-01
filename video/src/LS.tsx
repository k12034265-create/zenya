// 試作：「The Longest Second」風。1本のカメラが止まらず、通知の信号を追う（30秒・カットなし）
import React,{useMemo} from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,interpolate,Audio,staticFile,Sequence} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Orb} from './DKit';

const FPS=30;export const LS_DUR=30*FPS;
const cl=(x:number)=>Math.max(0,Math.min(1,x));
const ease=(x:number)=>{const t=cl(x);return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const rnd=(s:number)=>{let x=Math.sin(s*127.1)*43758.5453;return x-Math.floor(x);};
const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);

// 信号の道（部屋のスマホ → 窓 → 夜の街 → 基地局 → データセンター → 裁判官）
export const SIG=new THREE.CatmullRomCurve3([V(0.3,0.74,0.25),V(-0.6,1.3,-0.4),V(-2.9,2.0,-1.2),V(-9,0.5,-14),V(-22,-2,-38),V(-30,-3,-56),V(-31,-10,-82),V(-30,-16.5,-102),V(-30,-16.5,-126),V(-30,-16.2,-150),V(-30,-15.5,-168)],false,'catmullrom',0.4);
const T_GO=6.0,T_END=26.0; // 信号が飛ぶ時間（秒）
const uSig=(s:number)=>{const x=cl((s-T_GO)/(T_END-T_GO));return 0.985*(0.45*x+0.55*ease(x));};

export const glowTex=()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d')!;const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(0.18,'rgba(255,240,215,.55)');r.addColorStop(0.5,'rgba(255,200,140,.12)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);return t;};
export const Glow:React.FC<any>=({p,s=1,o=1,c='#ffe2b8',tex})=><sprite position={p} scale={[s,s,s]}><spriteMaterial map={tex} color={c} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending}/></sprite>;

// ---------- 部屋 ----------
const Sheet:React.FC=()=>{const geo=useMemo(()=>{const g=new THREE.PlaneGeometry(3.4,4.4,80,80);const p=g.attributes.position as THREE.BufferAttribute;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);const h=0.022*Math.sin(x*3.1+y*1.7)+0.012*Math.sin(x*7.3-y*4.1)+0.006*Math.sin(y*9+x*2)+(Math.abs(x)>1.55?-(Math.abs(x)-1.55)*1.2:0);p.setZ(i,h);}g.computeVertexNormals();return g;},[]);
  return <mesh geometry={geo} rotation={[-Math.PI/2,0,0]} position={[0,0.66,0.1]} receiveShadow castShadow><meshStandardMaterial color="#7d828e" roughness={0.95}/></mesh>;};
export const Room:React.FC<any>=({phoneOn})=>(<group>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,0]} receiveShadow><planeGeometry args={[10,12]}/><meshStandardMaterial color="#14161c" roughness={0.9}/></mesh>
  <mesh position={[0,0.3,0.1]} castShadow receiveShadow><boxGeometry args={[3.2,0.6,4.2]}/><meshStandardMaterial color="#20232b"/></mesh>
  <Sheet/>
  {[-0.75,0.75].map(x=><mesh key={x} position={[x,0.86,-1.6]} scale={[0.62,0.16,0.36]}><sphereGeometry args={[1,24,16]}/><meshStandardMaterial color="#d4d7de" roughness={1}/></mesh>)}
  <mesh position={[0,1.1,-2.25]}><boxGeometry args={[3.4,1.6,0.12]}/><meshStandardMaterial color="#1a1c22"/></mesh>
  {/* 壁と窓（左） */}
  <mesh position={[-3,2,0]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[12,5]}/><meshStandardMaterial color="#101219" side={THREE.DoubleSide}/></mesh>
  <mesh position={[0,2,-4]}><planeGeometry args={[8,5]}/><meshStandardMaterial color="#0e1016"/></mesh>
  <mesh position={[-2.98,2.1,-1.2]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[1.6,2.0]}/><meshBasicMaterial color="#1d2c55" transparent opacity={0.22} side={THREE.DoubleSide}/></mesh>
  {[-2.25,-0.15].map(z=><mesh key={z} position={[-2.9,2.1,z]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[0.7,2.9,10,1]}/><meshStandardMaterial color="#232838" side={THREE.DoubleSide}/></mesh>)}
  {/* スマホ */}
  <group position={[0.3,0.74,0.25]} rotation={[-Math.PI/2,0,0.4]}><mesh><boxGeometry args={[0.16,0.32,0.015]}/><meshStandardMaterial color="#0b0c10" metalness={0.5} roughness={0.3}/></mesh><mesh position={[0,0,0.009]}><planeGeometry args={[0.145,0.3]}/><meshBasicMaterial color={new THREE.Color('#ffe9c8').multiplyScalar(0.15+0.85*phoneOn)}/></mesh></group>
</group>);

// ---------- 夜の街 ----------
export const City:React.FC<any>=({s})=>{const {boxes,win}=useMemo(()=>{const bs:any[]=[];const w:number[]=[];const col:number[]=[];let k=0;
  for(let gx=-14;gx<=6;gx++)for(let gz=-2;gz<=14;gz++){k++;if(rnd(k)<0.18)continue;const x=gx*5+rnd(k*3)*1.5,z=-gz*5-6+rnd(k*5)*1.5;const h=6+Math.pow(rnd(k*7),2)*28;const wd=2.6+rnd(k*11)*1.4;const base=-42;bs.push([x,base+h/2,z,wd,h,wd]);
    const nW=Math.floor(h*1.2);for(let j=0;j<nW;j++){if(rnd(k*13+j)>0.22)continue;const side=rnd(k*17+j)<0.5;const yy=base+1+rnd(k*19+j)*(h-2);const off=(rnd(k*23+j)-0.5)*wd*0.85;w.push(side?x+off:x+wd/2+0.02,yy,side?z+wd/2+0.02:z+off);const warm=rnd(k*29+j)<0.8;col.push(...(warm?[1,0.78,0.48]:[0.6,0.75,1]));}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(w,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return {boxes:bs,win:g};},[]);
  const inst=useMemo(()=>{const m=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:'#1a2130',roughness:0.85}),boxes.length);const d=new THREE.Object3D();boxes.forEach((b,i)=>{d.position.set(b[0],b[1],b[2]);d.scale.set(b[3],b[4],b[5]);d.updateMatrix();m.setMatrixAt(i,d.matrix);});return m;},[boxes]);
  return <group><primitive object={inst}/><points geometry={win}><pointsMaterial size={0.45} vertexColors sizeAttenuation transparent opacity={0.85} depthWrite={false}/></points>
    <mesh position={[0,-42,-40]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[200,200]}/><meshStandardMaterial color="#07090e"/></mesh>
    {/* 基地局 */}
    <group position={[-30,-42,-56]}><mesh position={[0,19,0]}><cylinderGeometry args={[0.12,0.35,38,6]}/><meshStandardMaterial color="#2a2f3a"/></mesh>{[0,1,2].map(k=><mesh key={k} position={[Math.cos(k*2.1)*0.5,37,Math.sin(k*2.1)*0.5]} rotation={[0,-k*2.1,0]}><boxGeometry args={[0.15,1.6,0.5]}/><meshStandardMaterial color="#3a404d"/></mesh>)}</group>
  </group>;};
// ---------- データセンター ----------
export const DC:React.FC<any>=({s,tex})=>{const {racks,leds}=useMemo(()=>{const r:any[]=[];const l:number[]=[];const c:number[]=[];let k=0;for(let i=0;i<34;i++)for(const side of [-1,1]){k++;const x=-30+side*2.2,z=-98-i*1.6;r.push([x,-17.5,z]);for(let j=0;j<10;j++){if(rnd(k*7+j)<0.35)continue;l.push(x-side*0.42,-18.4+j*0.2,z+(rnd(k*3+j)-0.5)*0.9);const b=rnd(k*5+j)<0.7;c.push(...(b?[0.4,0.75,1]:[0.4,1,0.6]));}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(l,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return {racks:r,leds:g};},[]);
  const inst=useMemo(()=>{const m=new THREE.InstancedMesh(new THREE.BoxGeometry(0.8,2.6,1.4),new THREE.MeshStandardMaterial({color:'#11151d',metalness:0.4,roughness:0.5}),racks.length);const d=new THREE.Object3D();racks.forEach((b,i)=>{d.position.set(b[0],b[1],b[2]);d.updateMatrix();m.setMatrixAt(i,d.matrix);});return m;},[racks]);
  const blink=0.55+0.45*Math.sin(s*9);
  return <group><primitive object={inst}/><points geometry={leds}><pointsMaterial size={0.07} vertexColors sizeAttenuation transparent opacity={blink} depthWrite={false}/></points>
    <mesh position={[-30,-18.82,-125]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[8,70]}/><meshStandardMaterial color="#0b0e14" metalness={0.6} roughness={0.25}/></mesh>
    </group>;};
// ---------- ちり ----------
export const Dust:React.FC<any>=({center,s})=>{const g=useMemo(()=>{const a:number[]=[];for(let i=0;i<1600;i++)a.push((rnd(i)-0.5)*14,(rnd(i*3)-0.5)*8,(rnd(i*7)-0.5)*14);const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(a,3));return b;},[]);
  return <points geometry={g} position={[center.x,center.y+Math.sin(s*0.3)*0.1,center.z]}><pointsMaterial size={0.025} color="#aab8d8" transparent opacity={0.45} depthWrite={false} sizeAttenuation/></points>;};

const Rig:React.FC<{pos:THREE.Vector3;look:THREE.Vector3;fov:number}>=({pos,look,fov})=>{const {camera}=useThree();camera.position.copy(pos);camera.lookAt(look);(camera as any).fov=fov;camera.updateProjectionMatrix();return null;};

const World:React.FC<{s:number}>=({s})=>{const tex=useMemo(glowTex,[]);
  const phoneOn=cl((s-1.2)/0.4);const u=uSig(s);const sig=SIG.getPoint(u);
  // カメラ：0-6秒 寝室で寄る → 6-26秒 信号の後ろを追う → 26-30秒 裁判官の前で止まる
  let cam:THREE.Vector3,look:THREE.Vector3,fov=38;
  if(s<T_GO){const k=ease(s/T_GO);cam=V(2.4,2.6,4.6).lerp(V(0.9,1.25,1.3),k);look=V(0.1,0.6,-0.4).lerp(V(0.3,0.74,0.25),k);fov=40-6*k;}
  else{const back=s<T_GO+1.5?0.012+0.02*ease((s-T_GO)/1.5):0.032;const ub=Math.max(0,u-back);const cp=SIG.getPoint(ub);const side=V(0.35,0.28,0);cam=cp.clone().add(side);look=sig.clone();if(s<T_GO+1.5){const k=ease((s-T_GO)/1.5);cam=V(0.9,1.25,1.3).lerp(cam,k);look=V(0.3,0.74,0.25).lerp(look,k);}fov=34;}
  if(s>T_END){const k=ease((s-T_END)/4);const orb=V(-30,-15.5,-172);const stop=SIG.getPoint(0.94).add(V(0.35,0.28,0));cam=cam.clone().lerp(stop.clone().add(V(0,0.4,6*k)),k);look=look.clone().lerp(orb,k);fov=34+6*k;}
  // 光の尾
  const trail=Array.from({length:22},(_,i)=>{const uu=Math.max(0,u-i*0.0022);return SIG.getPoint(uu);});
  const flying=s>=T_GO&&s<T_END+0.3;const orbOn=cl((s-22)/4);
  return <>
    <Rig pos={cam} look={look} fov={fov}/>
    <fogExp2 attach="fog" args={['#05070c',0.018]}/>
    <ambientLight intensity={0.08}/><hemisphereLight args={['#2a3a66','#05070c',0.35]}/>
    <directionalLight position={[-8,6,-2]} intensity={0.35} color="#5d7fd6"/>
    <pointLight position={[sig.x,sig.y+0.15,sig.z]} intensity={(s<T_GO?phoneOn*0.7:0.9)} distance={s<T_GO?2.2:7} decay={2} color="#ffd9a8"/>
    <Room phoneOn={phoneOn}/>
    <City s={s}/>
    <DC s={s} tex={tex}/>
    <Dust center={cam} s={s}/>
    {(s<T_GO&&phoneOn>0)&&<Glow tex={tex} p={[0.3,0.78,0.25]} s={0.22+0.04*Math.sin(s*3)} o={0.45*phoneOn}/>}
    {flying&&trail.map((q,i)=><Glow key={i} tex={tex} p={[q.x,q.y,q.z]} s={(i===0?0.26:0.14*(1-i/22))} o={i===0?0.8:0.45*(1-i/22)}/>)}
    {/* 基地局の赤いランプ */}
    <Glow tex={tex} p={[-30,-3.6,-56]} s={1.0} c="#ff4a3a" o={0.5+0.5*Math.max(0,Math.sin(s*3))}/>
    {/* 裁判官（AIの白い球） */}
    <group position={[-30,-15.5,-172]} scale={2.6*(0.6+0.4*orbOn)}><Orb f={s*30} ring={false}/></group>
    <Glow tex={tex} p={[-30,-15.5,-172]} s={9*orbOn} c="#bcd6ff" o={0.35*orbOn}/>
    <pointLight position={[-30,-13,-166]} intensity={orbOn*2} distance={30} color="#9fc2ff"/>
  </>;};

const LABELS:[number,string,string][]=[[0,'YOUR ROOM','あなたの部屋'],[T_GO+0.6,'THE AIR','空気'],[11.5,'THE CITY','夜の街'],[15.5,'THE TOWER','基地局'],[19,'THE DATA CENTER','データセンター'],[24.5,'THE JUDGE','裁判官']];
const LINES:[number,number,string][]=[[1.6,5.6,'2030年のある朝、7時。'],[3.4,5.8,'あなたのスマホに、1通の通知が届く。'],[8,11,'その知らせは、光より少し遅く、窓の外へ。'],[19.5,23,'判決を出すのは、人間ではない。'],[26.5,29.6,'判決まで、あと17時間。']];
export const Grain:React.FC<{f:number}>=({f})=>{const seed=f%9;const svg=`<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='300' height='300' filter='url(#n)'/></svg>`;return <AbsoluteFill style={{backgroundImage:`url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`,opacity:0.07,mixBlendMode:'screen',pointerEvents:'none'}}/>;};
const MONO='"DejaVu Sans Mono","Menlo",monospace';

export const LongestSecond:React.FC=()=>{const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;
  const lab=[...LABELS].reverse().find(l=>s>=l[0])!;const labO=cl((s-lab[0])/0.6);
  const tsec=s<T_GO?0:Math.min(0.18,0.18*Math.pow(cl((s-T_GO)/(T_END-T_GO)),1.15));
  const fadeIn=cl(s/1.2),fadeOut=cl((30-s)/0.8);
  return <AbsoluteFill style={{background:'#05070c'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.15}} camera={{fov:38,position:[2.4,2.6,4.6],near:0.05,far:400}}><World s={s}/></ThreeCanvas>
    {/* 周辺減光・ぼかし（被写界深度の代わり） */}
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,.75) 100%)'}}/>
    <div style={{position:'absolute',left:0,right:0,top:0,height:'18%',backdropFilter:'blur(3px)',WebkitMaskImage:'linear-gradient(to bottom, black, transparent)'}}/>
    <div style={{position:'absolute',left:0,right:0,bottom:0,height:'18%',backdropFilter:'blur(3px)',WebkitMaskImage:'linear-gradient(to top, black, transparent)'}}/>
    <Grain f={f}/>
    {/* 左上：タイマーと場面名 */}
    <div style={{position:'absolute',left:70,top:60,opacity:fadeIn}}><div style={{fontFamily:MONO,fontSize:46,color:'#f2f2f2',letterSpacing:2}}>{tsec.toFixed(3)} <span style={{color:'#6d7484',fontSize:34}}>s</span></div>
      <div style={{fontFamily:MONO,fontSize:20,color:'#9aa3b5',letterSpacing:8,marginTop:14,opacity:labO}}>{lab[1]}</div><div style={{fontFamily:'"Noto Sans CJK JP",sans-serif',fontWeight:500,fontSize:22,color:'#7d8597',letterSpacing:6,marginTop:6,opacity:labO}}>{lab[2]}</div></div>
    {/* 下：進み具合の目盛り */}
    <div style={{position:'absolute',left:'50%',bottom:70,transform:'translateX(-50%)',display:'flex',gap:14,alignItems:'flex-end',opacity:0.8*fadeIn}}>{Array.from({length:24},(_,i)=>{const on=i<=Math.floor(s/30*24);const cur=i===Math.floor(s/30*24);return <div key={i} style={{width:2,height:cur?26:14,background:cur?'#e9b979':on?'#8b93a5':'#3c4250'}}/>;})}</div>
    {/* 字幕（控えめ） */}
    {LINES.map(([a,b,t],i)=>{const o=Math.min(cl((s-a)/0.6),cl((b-s)/0.6));return o>0?<div key={i} style={{position:'absolute',left:0,right:0,bottom:i%2?170:220,textAlign:'center',fontFamily:'"Noto Serif CJK JP",serif',fontWeight:600,fontSize:40,color:'#e9ecf2',letterSpacing:4,opacity:o,textShadow:'0 2px 12px rgba(0,0,0,.8)'}}>{t}</div>:null;})}
    <AbsoluteFill style={{background:'#000',opacity:1-Math.min(fadeIn,fadeOut)}}/>
  </AbsoluteFill>;};
export const LongestSecondCheck:React.FC=()=>{const f=useCurrentFrame();return <Sequence from={-[30,90,150,190,220,280,350,420,480,540,600,660,720,780,840,890][f]} layout="none"><LongestSecond/></Sequence>;};
