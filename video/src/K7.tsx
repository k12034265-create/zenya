import React from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import scenes7 from './scenes7.json';
import {SERIF,SANS,ease,Canvas3,Globe,Card,rnd,SizeCtx,CamLook} from './Pilot';
import {cl,lerp,pj,Txt,AiIcon,PIcon,Tag,proj,MONO} from './Kit';
import {Box,Floor,Wall,Racks,Fan,Desk,Chair,Bed,Win,Building,Paper,Glow} from './Ep';
import {AiNet} from './AIDesign';

export const SC7=scenes7 as any[];
// ---------- 画づくり：影つき・映画調の3Dキャンバス ----------
const ShadowAll:React.FC=()=>{const {scene}=useThree();React.useLayoutEffect(()=>{scene.traverse((o:any)=>{if(o.isMesh&&o.material&&o.material.isMeshStandardMaterial&&!o.userData.noShadow){const tr=o.material.transparent&&o.material.opacity<0.9;if(o.castShadow!==!tr||!o.receiveShadow){o.castShadow=!tr;o.receiveShadow=true;o.material.needsUpdate=true;}}});});return null;};
export const S3:React.FC<any>=({children,cam=[0,2.2,9.4],look=[0,1.4,0],fov=40,key3='#ffe6c4',amb=0.42,sun=[-5,8,6]})=>{const _vc=useVideoConfig();const _sz=React.useContext(SizeCtx);const {width,height}=_sz||_vc;
  return <ThreeCanvas shadows width={width} height={height} gl={{alpha:true,antialias:true}} camera={{fov,position:cam,near:0.1,far:200}} onCreated={({gl,camera}:any)=>{gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap;gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=1.25;camera.lookAt(...look);}} style={{position:'absolute'}}>
    <CamLook pos={cam} look={look}/>
    <ambientLight intensity={amb} color="#8fa8e8"/><hemisphereLight args={['#9fb8ff','#1a1420',0.5]}/>
    <directionalLight castShadow position={sun} intensity={2.3} color={key3} shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-11} shadow-camera-right={11} shadow-camera-top={9} shadow-camera-bottom={-6} shadow-camera-near={0.5} shadow-camera-far={40} shadow-bias={-0.0006} shadow-radius={5}/>
    <directionalLight position={[5,4,-6]} intensity={0.9} color="#6f9bff"/><pointLight position={[-5,2,4]} intensity={14} color="#5f8cff"/>
    {children}<ShadowAll/></ThreeCanvas>;};
export const mkAt7=(i:number,T:number)=>{const tx=SC7.find(s=>s.i===i).text as string;return (sub:string,off=0)=>T*(Math.max(0,tx.indexOf(sub))/tx.length)+off;};
export const srcOf=(i:number)=>{let k=i;while(k>0){const s=SC7.find(x=>x.i===k);if(s&&s.src&&s.src!=='同上')return s.src;k--;}return '';};

// ---------- 人物（ハヤト・妻・ミオ・タナカさん・医師・ふつうの人） ----------
export const ROLE:any={
  H:{shirt:'#6f9fe0',pants:'#3f5a94',helmet:true},
  W:{shirt:'#c9a6f0',pants:'#5b4a86',hair:'#3a2a20',long:true},
  M:{shirt:'#ffb0c8',pants:'#7a84c0',s:0.62},
  T:{shirt:'#a7b0c2',pants:'#4a5068',hair:'#d9d9d9'},
  D:{shirt:'#ffffff',pants:'#8fa3c8'},
  G:{shirt:'#dfe6f5',pants:'#5d6c96'},
  Y:{shirt:'#ff9a5a',pants:'#7a4a2a'},
  K:{shirt:'#2f3b5f',pants:'#2a3350',cap:true},
};
export const Man:React.FC<any>=({p=[0,0,0],s=1,r='G',rot=0,bob=0,lean=0,shirt,pants,arm=[0,0],noArms=false})=>{const fr=useCurrentFrame();const o={...ROLE[r]};const br=Math.sin(fr*0.07+p[0]*2)*0.012;const hd=Math.sin(fr*0.031+p[0])*0.07;const sc=s*(o.s||1);const sh=shirt||o.shirt,pa=pants||o.pants;
  return <group position={[p[0],p[1]+Math.abs(Math.sin(bob))*0.04*sc,p[2]]} scale={sc} rotation={[lean,rot,0]}>
  <mesh position={[0,0.36,0]}><capsuleGeometry args={[0.17,0.4,8,16]}/><meshStandardMaterial color={pa} roughness={.8}/></mesh>
  <mesh position={[0,0.9+br,0]} scale={[1,1+br*1.5,1]}><capsuleGeometry args={[0.215,0.34,8,16]}/><meshStandardMaterial color={sh} roughness={.7}/></mesh>{!noArms&&[-1,1].map(d=><group key={d} position={[d*0.255,1.1+br,0]} rotation={[arm[d<0?0:1]||0,0,d*0.13]}><mesh position={[0,-0.24,0]}><capsuleGeometry args={[0.062,0.36,6,12]}/><meshStandardMaterial color={sh} roughness={.7}/></mesh><mesh position={[0,-0.5,0]}><sphereGeometry args={[0.07,12,12]}/><meshStandardMaterial color="#f3dcc2" roughness={.7}/></mesh></group>)}
  <group position={[0,br,0]} rotation={[0,hd,0]}><mesh position={[0,1.44,0]}><sphereGeometry args={[0.21,24,24]}/><meshStandardMaterial color="#f3dcc2" roughness={.7}/></mesh>
  {o.helmet?<><mesh position={[0,1.5,0]}><sphereGeometry args={[0.235,24,24,0,Math.PI*2,0,Math.PI*0.5]}/><meshStandardMaterial color="#ffd23a" roughness={.4}/></mesh><mesh position={[0,1.5,0.1]}><cylinderGeometry args={[0.27,0.27,0.03,24]}/><meshStandardMaterial color="#ffd23a" roughness={.4}/></mesh></>
   :o.cap?<><mesh position={[0,1.52,0]}><sphereGeometry args={[0.225,24,24,0,Math.PI*2,0,Math.PI*0.5]}/><meshStandardMaterial color="#26304f" roughness={.6}/></mesh><mesh position={[0,1.52,0.14]}><boxGeometry args={[0.3,0.03,0.18]}/><meshStandardMaterial color="#26304f"/></mesh></>
   :<mesh position={[0,1.5,-0.02]} scale={[1.06,o.long?1.15:0.9,1.06]}><sphereGeometry args={[0.21,24,24,0,Math.PI*2,0,Math.PI*(o.long?0.72:0.55)]}/><meshStandardMaterial color={o.hair||'#2a2018'} roughness={.9}/></mesh>}
  </group></group>;};
// 2D名札
export const NameTag:React.FC<any>=({at,f=99,r='G',children,size=32})=>{const c=r==='H'?['#04122b','#ffd23a']:r==='A'?['#04122b','#bfeaff']:r==='S'?['#fff','#d23a3a']:r==='M'?['#3a0a1e','#ffc4d6']:r==='Y'?['#2b1204','#ffb07a']:['#fff','rgba(8,14,36,.88)'];
  return <Tag at={at} f={f} color={c[0]} bg={c[1]} border={r==='G'||r==='T'||r==='W'||r==='D'?'rgba(190,205,255,.6)':c[1]} size={size}>{children}</Tag>;};
export const YT:React.FC<any>=({at,f=99,c='#ffd84a',size=32,children})=>(<div style={{position:'absolute',left:at[0],top:at[1],transform:'translate(-50%,-100%)',opacity:ease(f,0,10),fontFamily:SANS,fontWeight:800,fontSize:size,color:c,letterSpacing:2,padding:'6px 18px',borderRadius:10,background:'rgba(8,14,36,.88)',border:`2px solid ${c}`,whiteSpace:'nowrap'}}>{children}</div>);

// ---------- 12枚めくりカレンダー ----------
export const Cal:React.FC<any>=({f=99,m=1,x=150,y=170,s=1,flip=true,o=1,slow=false})=>{const W=520,H=600;const cx=W/2,cy=270,R=215;const p=flip?ease(f,4,slow?400:40):1;
  const arc=(a0:number,a1:number)=>{const S=[cx+R*Math.sin(a0),cy-R*Math.cos(a0)],E=[cx+R*Math.sin(a1),cy-R*Math.cos(a1)];return `M ${S[0]} ${S[1]} A ${R} ${R} 0 ${a1-a0>Math.PI?1:0} 1 ${E[0]} ${E[1]}`;};
  const gap=0.05;
  return <div style={{position:'absolute',left:x,top:y,width:W,height:H,transform:`scale(${s})`,transformOrigin:'0 0',opacity:o}}>
    <div style={{position:'absolute',left:cx-R-60,top:cy-R-60,width:2*R+120,height:2*R+120,borderRadius:'50%',background:'radial-gradient(circle, rgba(10,16,40,.75) 0%, rgba(10,16,40,.55) 60%, rgba(10,16,40,0) 72%)'}}/>
    <svg width={W} height={H} style={{position:'absolute',left:0,top:0,overflow:'visible'}}>
      {Array.from({length:12},(_,k)=>{const a0=k/12*Math.PI*2+gap,a1=(k+1)/12*Math.PI*2-gap;return <path key={k} d={arc(a0,a1)} stroke="rgba(200,210,235,.18)" strokeWidth={20} fill="none" strokeLinecap="round"/>;})}
      {Array.from({length:m},(_,k)=>{const a0=k/12*Math.PI*2+gap,a1=(k+1)/12*Math.PI*2-gap;const q=k===m-1?p:1;if(q<=0.001)return null;return <path key={'g'+k} d={arc(a0,a0+(a1-a0)*q)} stroke={m===12&&k===11?'#ff8a6a':'#e8c37a'} strokeWidth={20} fill="none" strokeLinecap="round"/>;})}
    </svg>
    <div style={{position:'absolute',left:cx,top:cy,transform:'translate(-50%,-50%)',textAlign:'center',whiteSpace:'nowrap'}}>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:30,letterSpacing:12,color:'rgba(225,232,248,.85)'}}>MONTH</div>
      <div style={{fontFamily:SERIF,fontWeight:500,fontSize:m>=10?190:220,lineHeight:1,color:'#f6f2ea',opacity:flip?ease(f,8,26):1,transform:`translateY(${flip?ease(f,8,26,16,0):0}px)`}}>{m}</div>
      <div style={{fontFamily:SERIF,fontWeight:700,fontSize:50,letterSpacing:10,color:'#e8c37a',marginTop:4}}>か月目</div></div>
    <div style={{position:'absolute',left:0,width:W,top:cy+R+38,textAlign:'center',fontFamily:SANS,fontWeight:700,fontSize:28,letterSpacing:6,color:'rgba(225,232,248,.75)'}}>超知能が生まれてから</div>
  </div>;};

// ---------- カウンター「自分で決めたこと」 ----------
export const Counter:React.FC<any>=({n='0',cx=960,cy=470,s=1,o=1,hi=0,label='自分で決めたこと',who})=>(<div style={{position:'absolute',left:cx,top:cy,transform:`translate(-50%,-50%) scale(${s})`,opacity:o,textAlign:'center'}}>
  {who&&<div style={{fontFamily:SANS,fontWeight:900,fontSize:44,color:'#ffb07a',letterSpacing:6,marginBottom:10}}>{who}</div>}
  <div style={{fontFamily:SANS,fontWeight:800,fontSize:40,color:'#cfe0ff',letterSpacing:6,marginBottom:14}}>{label}</div>
  <div style={{display:'inline-block',minWidth:300,padding:'6px 40px',borderRadius:22,background:'#0b1430',border:`4px solid ${hi>0?`rgba(255,216,74,${0.5+0.5*hi})`:'rgba(143,180,255,.7)'}`,boxShadow:'inset 0 0 30px rgba(0,0,0,.6)',fontFamily:MONO,fontWeight:900,fontSize:230,lineHeight:1.15,color:'#ffd84a'}}>{n}</div></div>);
export const MiniCounter:React.FC<{o?:number;n?:string}>=({o=1,n='0'})=>(<div style={{position:'absolute',right:54,top:108,opacity:o*0.92,display:'flex',alignItems:'center',gap:14,padding:'6px 10px 6px 18px',borderRadius:10,background:'rgba(6,12,30,.6)',border:'2px solid rgba(143,180,255,.45)'}}>
  <div style={{fontFamily:SANS,fontWeight:800,fontSize:22,color:'#cfe0ff',letterSpacing:2}}>自分で決めたこと</div>
  <div style={{fontFamily:MONO,fontWeight:900,fontSize:40,lineHeight:'48px',color:'#ffd84a',background:'#0b1430',borderRadius:8,padding:'0 14px'}}>{n}</div></div>);

// ---------- 事実カード（見出し・出典つき） ----------
export const Fact:React.FC<any>=({f,i,head,title,children,left=560,top=150,w=800,src,dark})=>(<Paper f={f} left={left} top={top} w={w} head={head} title={title} dark={dark}>{children}<div style={{fontFamily:SANS,fontSize:22,fontWeight:700,color:'#7a8099',marginTop:18,letterSpacing:1}}>出典：{src||srcOf(i)}</div></Paper>);
export const BigNum:React.FC<any>=({children,color='#c0392b',size=96})=>(<div style={{fontFamily:SERIF,fontWeight:900,fontSize:size,lineHeight:1.1,color,margin:'6px 0'}}>{children}</div>);

// ---------- 2Dグラフ（見出し・出典つき） ----------
export const GraphBox:React.FC<any>=({f=99,left=240,top=150,w=1000,h=560,title,src,children,unit})=>(<div style={{position:'absolute',left,top,width:w,height:h,background:'rgba(8,15,38,.88)',border:'2px solid rgba(143,180,255,.45)',borderRadius:14,opacity:ease(f,0,12)}}>
  <div style={{position:'absolute',left:28,top:18,fontFamily:SANS,fontWeight:800,fontSize:32,color:'#eaf2ff',letterSpacing:3}}>{title}</div>
  {unit&&<div style={{position:'absolute',right:28,top:24,fontFamily:SANS,fontWeight:700,fontSize:22,color:'#8fa8e8'}}>{unit}</div>}
  {children}
  {src&&<div style={{position:'absolute',left:28,bottom:14,fontFamily:SANS,fontWeight:700,fontSize:20,color:'#8fa8e8'}}>出典：{src}</div>}</div>);

// ---------- スマホ（中身つき） ----------
export const Phone7:React.FC<any>=({x=760,y=120,sc=0.86,o=1,children,glow=0})=>(<div style={{position:'absolute',left:x,top:y,width:400*sc,height:690*sc,opacity:o}}><div style={{width:400,height:690,transform:`scale(${sc})`,transformOrigin:'0 0',borderRadius:54,background:'#0a1020',border:'10px solid #2f3b5f',boxShadow:`0 30px 80px rgba(0,0,0,.6), 0 0 ${30+glow*40}px rgba(120,170,255,${0.2+glow*0.2})`,overflow:'hidden',position:'relative',boxSizing:'border-box'}}><div style={{position:'absolute',left:130,top:12,width:120,height:26,borderRadius:14,background:'#000'}}/>{children}</div></div>);
export const AppHead:React.FC<any>=({title='アカツキ'})=>(<div style={{position:'absolute',left:0,right:0,top:52,height:70,display:'flex',alignItems:'center',justifyContent:'center',gap:12,borderBottom:'2px solid #24315a'}}><div style={{position:'relative',width:50,height:50}}><AiIcon x={25} y={25} r={18}/></div><div style={{fontFamily:SANS,fontWeight:900,fontSize:32,color:'#eaf2ff',letterSpacing:3}}>{title}</div></div>);
export const Chat:React.FC<any>=({y,me,children,o=1,w=290})=>(<div style={{position:'absolute',top:y,left:me?undefined:20,right:me?20:undefined,maxWidth:w,padding:'14px 20px',borderRadius:22,background:me?'#3f6fd8':'#bfeaff',color:me?'#fff':'#04122b',fontFamily:SANS,fontWeight:800,fontSize:28,lineHeight:1.4,opacity:o,transform:`translateY(${(1-o)*14}px)`}}>{children}</div>);
export const AgreeBtn:React.FC<any>=({f=99,tap=40,o=1})=>{const pr=f>tap&&f<tap+8;const dn=f>=tap+8;return <div style={{position:'absolute',left:0,right:0,top:0,bottom:0,opacity:o}}>
  <AppHead/><div style={{position:'absolute',left:30,right:30,top:150,fontFamily:SANS,fontWeight:900,fontSize:32,color:'#eaf2ff',lineHeight:1.5}}>利用規約</div>
  {Array.from({length:11},(_,k)=><div key={k} style={{position:'absolute',left:30,width:k%4===3?200:330,top:210+k*26,height:10,borderRadius:5,background:'#2a3964'}}/>)}
  <div style={{position:'absolute',left:40,right:40,top:540,height:86,borderRadius:43,background:dn?'#3fd08a':'#3f6fd8',transform:`scale(${pr?0.93:1})`,fontFamily:SANS,fontWeight:900,fontSize:40,color:'#fff',textAlign:'center',lineHeight:'86px',letterSpacing:4}}>{dn?'✓ 同意済み':'同意する'}</div></div>;};
export const Finger:React.FC<any>=({x,y,o=1})=>(<svg width={120} height={170} viewBox="0 0 60 85" style={{position:'absolute',left:x-30,top:y-10,opacity:o,filter:'drop-shadow(0 8px 14px rgba(0,0,0,.5))'}}><path d="M22 6 Q22 0 28 0 Q34 0 34 6 L34 38 Q46 36 50 44 L50 70 Q50 84 36 84 L24 84 Q14 84 10 74 L4 56 Q2 50 8 48 Q14 46 18 54 L22 60 Z" fill="#f3dcc2" stroke="#b89a7a" strokeWidth={2}/></svg>);

// ---------- 3Dの舞台セット ----------
// 小道具
export const Lamp:React.FC<any>=({p=[0,0,0],on=1,c='#ffd9a0'})=>(<group position={p}><mesh position={[0,0.03,0]}><cylinderGeometry args={[0.2,0.22,0.06,20]}/><meshStandardMaterial color="#26304f"/></mesh><Box p={[0,0.85,0]} s={[0.04,1.7,0.04]} c="#8fa3c8"/><mesh position={[0,1.78,0]}><coneGeometry args={[0.3,0.36,20,1,true]}/><meshStandardMaterial color="#f4e2c0" emissive={c} emissiveIntensity={0.9*on} side={THREE.DoubleSide}/></mesh><pointLight position={[0,1.6,0.2]} intensity={7*on} distance={7} color={c}/></group>);
export const Shelf:React.FC<any>=({p=[0,0,0],w=1.6})=>(<group position={p}>{[0.5,1.1,1.7].map((y,k)=><Box key={k} p={[0,y,0]} s={[w,0.05,0.34]} c="#5a4636"/>)}<Box p={[-w/2,0.9,0]} s={[0.05,1.8,0.34]} c="#5a4636"/><Box p={[w/2,0.9,0]} s={[0.05,1.8,0.34]} c="#5a4636"/>{Array.from({length:11},(_,k)=><Box key={'b'+k} p={[-w/2+0.16+(k%6)*0.2+(k>5?0.1:0),(k>5?1.3:0.7)+((k*7)%3)*0.02,0]} s={[0.1,0.34+((k*5)%3)*0.04,0.24]} c={['#c0564a','#4a7fc0','#d9b25a','#5fae8a','#8a6ac0','#cfd6e6'][k%6]}/>)}</group>);
export const Frame:React.FC<any>=({p=[0,2.4,-2.1],w=0.9,h=0.65,c='#3f6fd8'})=>(<group position={p}><Box s={[w+0.1,h+0.1,0.05]} c="#d9c9a8"/><mesh position={[0,0,0.03]}><planeGeometry args={[w,h]}/><meshStandardMaterial color={c} roughness={.9}/></mesh></group>);
export const Rug:React.FC<any>=({p=[0,0.01,0.8],w=4.4,d=2.2,c='#3a3f6e'})=>(<mesh rotation={[-Math.PI/2,0,0]} position={p}><planeGeometry args={[w,d]}/><meshStandardMaterial color={c} roughness={1}/></mesh>);
export const Room7:React.FC<any>=({wall='#16224a',floor='#0e1730',zb=-2.2,lamp=true,deco=true})=>(<group><mesh position={[0,4,zb]}><planeGeometry args={[60,8]}/><meshStandardMaterial color={wall} roughness={1}/></mesh><mesh rotation={[-Math.PI/2,0,0]} position={[0,0,3]}><planeGeometry args={[60,14]}/><meshStandardMaterial color={floor} roughness={.85}/></mesh><Box p={[0,0.09,zb+0.03]} s={[60,0.18,0.05]} c="#0c1224"/>
  {deco&&<><Frame p={[5.4,2.7,zb+0.04]} c="#c97a5a"/><Frame p={[6.5,2.5,zb+0.04]} w={0.6} h={0.8} c="#5fae8a"/></>}{lamp&&<Lamp p={[-6.2,0,zb+0.7]}/>}</group>);
export const Kitchen:React.FC<any>=({x=-1,night=true,dc=false})=>(<group><Room7 wall="#3b4a7c" floor="#3a3044" deco={false} lamp={false}/><Rug p={[x+0.9,0.01,0.5]} w={3.4} d={2.2} c="#4a4470"/>
  <Win p={[x+3.4,2.6,-2.15]} w={2.2} h={1.5} c={night?'#0c1a44':'#9fc6f2'} moon={night&&!dc}>{dc&&<group position={[0,-0.45,0.02]}>{[-0.7,-0.2,0.35,0.8].map((q,k)=><Box key={k} p={[q,0.1+(k%2)*0.05,0]} s={[0.4,0.3+(k%2)*0.12,0.02]} c="#0c1224" ec="#ffe2a0" e={1.2}/>)}</group>}</Win>
  <Box p={[x+2.35,2.6,-2.1]} s={[0.12,1.7,0.06]} c="#c9a6a0"/><Box p={[x+4.45,2.6,-2.1]} s={[0.12,1.7,0.06]} c="#c9a6a0"/>
  <Box p={[x-1.6,0.5,-1.6]} s={[3.2,1.0,0.9]} c="#566a9e"/><Box p={[x-1.6,1.03,-1.6]} s={[3.3,0.06,1.0]} c="#c9d6f0"/><Box p={[x-1.0,1.08,-1.6]} s={[0.7,0.02,0.5]} c="#8fa3c8"/><Box p={[x-1.0,1.3,-1.95]} s={[0.05,0.4,0.05]} c="#c9d6f0"/>
  <Box p={[x-1.6,2.5,-1.95]} s={[3.2,0.8,0.4]} c="#4a5a8a"/>{[-1.05,0,1.05].map((q,k)=><Box key={k} p={[x-1.6+q,2.5,-1.74]} s={[0.98,0.7,0.02]} c="#5a6ea2"/>)}
  <Box p={[x-3.9,1.1,-1.6]} s={[1.0,2.2,0.9]} c="#c9d6f0"/><Box p={[x-3.55,1.4,-1.14]} s={[0.05,0.5,0.04]} c="#8fa3c8"/>
  <mesh position={[x-2.4,1.15,-1.5]}><cylinderGeometry args={[0.16,0.13,0.2,16]}/><meshStandardMaterial color="#c0564a"/></mesh>
  <Box p={[x+0.9,0.72,0.3]} s={[1.6,0.07,1.0]} c="#8a6a4a"/>{[[-0.7,-0.4],[0.7,-0.4],[-0.7,0.4],[0.7,0.4]].map((q,k)=><Box key={k} p={[x+0.9+q[0],0.36,0.3+q[1]]} s={[0.06,0.72,0.06]} c="#6a4f36"/>)}
  <mesh position={[x+0.6,0.82,0.3]}><cylinderGeometry args={[0.07,0.06,0.12,14]}/><meshStandardMaterial color="#f4efe0"/></mesh><mesh position={[x+1.2,0.77,0.2]}><cylinderGeometry args={[0.16,0.16,0.02,20]}/><meshStandardMaterial color="#f4efe0"/></mesh>
  <Box p={[x+0.9,2.9,0.3]} s={[0.02,1.4,0.02]} c="#26304f"/><mesh position={[x+0.9,2.2,0.3]}><coneGeometry args={[0.32,0.26,20,1,true]}/><meshStandardMaterial color="#f4e2c0" emissive="#ffd9a0" emissiveIntensity={0.9} side={THREE.DoubleSide}/></mesh><pointLight position={[x+0.9,2.0,0.3]} intensity={9} distance={6} color="#ffd9a0"/></group>);
// データセンターの事務室（ハヤトの職場）
export const Office:React.FC<any>=({f=0,wall='#1c2850',floor='#141d3a'})=>(<group><Room7 wall={wall} floor={floor} deco={false} lamp={false}/><group position={[4.6,0,0]}><Racks n={3} z={-1.6} on={0.9}/></group>
  <Box p={[-5.2,2.9,-2.14]} s={[1.5,0.9,0.04]} c="#f4efe0"/>{[0,1,2].map(k=><Box key={k} p={[-5.6+k*0.4,2.9,-2.1]} s={[0.26,0.5-(k%2)*0.14,0.02]} c={['#3fd08a','#ffd84a','#6f9fe0'][k]}/>)}
  <Lamp p={[-7.2,0,-1.2]} on={0.7}/></group>);
export const Monitor:React.FC<any>=({p=[0,1.8,-1.5],w=3.2,h=1.8,c='#0c1a33'})=>(<group position={p}><Box s={[w+0.16,h+0.16,0.12]} c="#26304f"/><mesh position={[0,0,0.07]}><planeGeometry args={[w,h]}/><meshBasicMaterial color={c}/></mesh><Box p={[0,-h/2-0.5,0]} s={[0.12,1,0.12]} c="#26304f"/></group>);
export const Table:React.FC<any>=({p=[0,0,0],w=3.6,d=1.4,c='#3a466b'})=>(<group position={p}><Box p={[0,0.74,0]} s={[w,0.08,d]} c={c}/><Box p={[0,0.37,0]} s={[0.2,0.74,0.2]} c="#26304f"/><Box p={[0,0.03,0]} s={[1,0.06,0.6]} c="#26304f"/></group>);
export const Robot:React.FC<any>=({p=[0,0,0],f=0,ph=0,s=1,c='#f2a33a'})=>{const a=Math.sin(f*0.12+ph);return <group position={p} scale={s}><Box p={[0,0.2,0]} s={[0.8,0.4,0.8]} c="#3a466b"/><mesh position={[0,0.5,0]}><cylinderGeometry args={[0.22,0.28,0.25,16]}/><meshStandardMaterial color={c} roughness={.5}/></mesh>
  <group position={[0,0.6,0]} rotation={[0,a*0.9,0]}><group rotation={[0,0,0.5+a*0.25]}><Box p={[0,0.6,0]} s={[0.18,1.2,0.18]} c={c}/><group position={[0,1.2,0]} rotation={[0,0,-1.4-a*0.3]}><Box p={[0,0.45,0]} s={[0.14,0.9,0.14]} c={c}/><Box p={[0,0.95,0]} s={[0.3,0.1,0.18]} c="#c9d6f0"/></group></group></group></group>;};
export const Crate:React.FC<any>=({p,s=[0.7,0.5,0.7],c='#8fa3c8',e=0})=>(<Box p={p} s={s} c={c} e={e}/>);
export const Field:React.FC<any>=({c='#1e3a2a'})=>(<group>{Array.from({length:8},(_,k)=><Box key={k} p={[-7+k*2,-0.02,2]} s={[1.9,0.04,8]} c={k%2?c:'#244632'}/>)}</group>);
export const House:React.FC<any>=({p=[0,0,0],s=1,lit=1,c='#c9d6f0'})=>(<group position={p} scale={s}><Box p={[0,0.4,0]} s={[0.9,0.8,0.8]} c={c}/><mesh position={[0,1.0,0]} rotation={[0,Math.PI/4,0]}><coneGeometry args={[0.75,0.5,4]}/><meshStandardMaterial color="#8a4a4a" roughness={.7}/></mesh><Box p={[0.2,0.45,0.41]} s={[0.22,0.22,0.02]} c="#0c1224" ec="#ffe2a0" e={lit}/></group>);
export const Sea:React.FC<any>=({f=0,sun=1})=>(<group><mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.01,-10]}><planeGeometry args={[60,20]}/><meshStandardMaterial color="#2a5a9a" roughness={.3} metalness={.2} emissive="#ff9a5a" emissiveIntensity={0.08*sun}/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,4]}><planeGeometry args={[60,12]}/><meshStandardMaterial color="#e8d2a6" roughness={1}/></mesh>
  {Array.from({length:5},(_,k)=>{const u=((f/90)+k/5)%1;return <mesh key={k} rotation={[-Math.PI/2,0,0]} position={[0,0.005,-2.0+u*2.0]}><planeGeometry args={[40,0.06]}/><meshBasicMaterial color="#ffffff" transparent opacity={0.5*(1-u)}/></mesh>;})}</group>);
export const Akatsuki:React.FC<any>=({f,p=[0,2.5,0],s=0.8,n=110,power=1})=>(<AiNet f={f} p={p} s={s} n={n} power={power}/>);
export const Sirius:React.FC<any>=({f,p=[0,2.5,0],s=0.8,n=110,power=1})=>(<AiNet f={f} p={p} s={s} n={n} power={power} col="#ff7a6a"/>);

// ---------- その他の2D部品 ----------
export const Lamps:React.FC<any>=({left=600,top=170,cols=10,rows=10,size=46,gap=14,o=1,dim=0,red=-1,blink=0,n=999})=>(<div style={{position:'absolute',left,top,opacity:o}}>{Array.from({length:Math.min(n,cols*rows)},(_,k)=>{const c=k===red?'#ff4b4b':'#3fd08a';return <div key={k} style={{position:'absolute',left:(k%cols)*(size+gap),top:Math.floor(k/cols)*(size+gap),width:size,height:size,borderRadius:'50%',background:c,opacity:(1-dim*0.75)*(blink>0&&(k*7)%10<3?1-blink:1),boxShadow:`0 0 ${8*(1-dim)}px ${c}`}}/>;})}</div>);
export const Btn:React.FC<any>=({x,y,children,pr=false,on=false,color='#3f6fd8',size=40,o=1})=>(<div style={{position:'absolute',left:x,top:y,transform:`translate(-50%,-50%) scale(${pr?0.92:1})`,opacity:o,padding:'16px 44px',borderRadius:40,background:on?'#3fd08a':color,color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:size,letterSpacing:4,whiteSpace:'nowrap',boxShadow:on?'0 0 24px rgba(63,208,138,.5)':'0 10px 30px rgba(0,0,0,.4)'}}>{children}</div>);
export const Shadow:React.FC<any>=({x,y,r=60,o=1})=>(<div style={{position:'absolute',left:x,top:y,opacity:o}}><AiIcon x={0} y={0} r={r}/></div>);
export const Envelope:React.FC<any>=({x,y,s=1,o=1,mark=false,label})=>(<div style={{position:'absolute',left:x,top:y,width:220*s,height:140*s,transform:'translate(-50%,-50%)',opacity:o}}><svg width={220*s} height={140*s} viewBox="0 0 220 140"><rect x={2} y={2} width={216} height={136} rx={10} fill="#f7f1df" stroke="#b9b3a0" strokeWidth={3}/><path d="M4 6 L110 80 L216 6" fill="none" stroke="#b9b3a0" strokeWidth={4}/></svg>{mark&&<div style={{position:'absolute',right:14*s,bottom:10*s,width:50*s,height:50*s}}><AiIcon x={25*s} y={25*s} r={18*s}/></div>}{label&&<div style={{position:'absolute',left:14*s,bottom:12*s,fontFamily:SANS,fontWeight:900,fontSize:24*s,color:'#1b2238'}}>{label}</div>}</div>);
export const Notebook:React.FC<any>=({left=700,top=150,w=760,h=600,rows=[],shown=99,hand=true,title='ハヤトのノート',o=1,tilt=-2})=>(<div style={{position:'absolute',left,top,width:w,height:h,opacity:o,transform:`rotate(${tilt}deg)`,background:'#f4efe0',borderRadius:8,boxShadow:'0 24px 60px rgba(0,0,0,.55)',backgroundImage:'repeating-linear-gradient(#f4efe0 0 58px,#9fb8e0 58px 60px)',padding:'26px 40px 0 90px',boxSizing:'border-box',overflow:'hidden'}}>
  <div style={{position:'absolute',left:64,top:0,bottom:0,width:3,background:'#e8a0a0'}}/>
  <div style={{fontFamily:SANS,fontWeight:800,fontSize:26,color:'#6a7391',letterSpacing:3,height:60}}>{title}</div>
  {rows.slice(0,Math.max(0,Math.floor(shown))).map((r:string,k:number)=><div key={k} style={{fontFamily:'"Klee One","Yomogi",'+SERIF,fontWeight:700,fontSize:38,lineHeight:'60px',color:'#2a3a6a',whiteSpace:'nowrap'}}>{r}</div>)}</div>);
export const Doc:React.FC<any>=({f=99,left=560,top=140,w=820,head,title,lines=[],hi=-1,hiP=0,mark=false,stamp,stampF=-99,o=1})=>(<div style={{position:'absolute',left,top,width:w,opacity:o*ease(f,0,12),transform:`translateY(${ease(f,0,14,30,0)}px)`,background:'#f7f1df',color:'#1b2238',borderRadius:10,boxShadow:'0 20px 60px rgba(0,0,0,.55)',padding:'36px 46px',boxSizing:'border-box',fontFamily:SERIF}}>
  {head&&<div style={{fontFamily:SANS,fontWeight:700,fontSize:24,letterSpacing:3,color:'#6a7391'}}>{head}</div>}{title&&<div style={{fontSize:50,fontWeight:900,lineHeight:1.3,marginTop:8}}>{title}</div>}<div style={{height:4,background:'#1b2238',margin:'18px 0 14px'}}/>
  {lines.map((l:string,k:number)=><div key={k} style={{fontFamily:k===hi?SERIF:SANS,fontSize:k===hi?40:30,fontWeight:k===hi?900:700,lineHeight:1.6,padding:'2px 12px',margin:'4px -12px',borderRadius:8,color:l.startsWith('―')?'#b9b3a0':'inherit',background:k===hi?`rgba(255,216,74,${0.85*hiP})`:'transparent'}}>{l}</div>)}
  {mark&&<div style={{position:'absolute',right:26,bottom:22,width:70,height:70}}><AiIcon x={35} y={35} r={24}/></div>}
  {stamp&&<div style={{position:'absolute',right:60,top:40,opacity:ease(f,stampF,stampF+5),transform:`rotate(-12deg) scale(${ease(f,stampF,stampF+8,2.2,1)})`,fontFamily:SERIF,fontWeight:900,fontSize:60,color:'#d92c2c',border:'8px solid #d92c2c',borderRadius:16,padding:'4px 24px',letterSpacing:6,whiteSpace:'nowrap'}}>{stamp}</div>}</div>);
export const Dim:React.FC<{o:number}>=({o})=>(<AbsoluteFill style={{background:'#02040d',opacity:o}}/>);
export {cl,lerp,pj,Txt,AiIcon,PIcon,proj,SERIF,SANS,ease,Canvas3,Globe,Card,rnd,MONO,Box,Floor,Wall,Racks,Fan,Desk,Chair,Bed,Win,Building,Paper,Glow,AiNet};
