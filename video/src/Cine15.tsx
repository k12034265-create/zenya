// 15本目B「超知能と同じ日に生まれた、ミナト」冒頭試作（〜物差しの導入）
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence,OffthreadVideo,getInputProps} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {TextRoot} from './TextFit';
import {RBox,Shade} from './SoftKit';
import {Sitter,Chair,HospitalBed,LIFE} from './LifeKit';
import {labelTex,haloTex,NumCandle,BirthdayCake,CAKE_TOP,AgeRuler,AGES,rulerX,RULER_TOP,AGE} from './AgeKit';
import {Person,TOWN,Road,School,Building,House,Shop,Hospital,Tree,Pine,Bush,Mountain,Cloud,Bench} from './TownKit';
import {SchoolDesk,SCHOOL_TOP,CHAIR_SEAT} from './LifeKit';
import {DawnSun} from './HeroKit';
import DURS from './c15dur.json';

const FPS=30;const GAP=10;const LEAD=1.5;
const SANS='"Noto Sans JP","Hiragino Sans","Noto Sans CJK JP",sans-serif';
const RED='#e2554a';
// 字幕に出す文（声と同じ）
export const T15=[
'超知能の時代、最初に壊れるのは、25歳の就職です。',
'ミナトは、超知能と同じ日に生まれた、架空の男の子です。',
'ハーバード大学の調査では、生成AIを入れた会社で、新人と若手の採用だけが、2年で約8パーセント減りました。',
'あなたは、何歳ですか。',
'10歳なら勉強、25歳なら就職、65歳なら病院。一番意外な歳は、最後に。このケーキへ戻ります。',
'これが、ミナトの人生の物差し。左が0歳、右が90歳です。',
'超知能が生まれる日は、2030年と置きます。これは、このチャンネルの仮定です。',
'津波にたとえます。',
'同じ波でも、浜にいる人と、山にいる人では、運命が違います。',
'超知能の波は、歳が標高になる。そう言われることがあります。たとえ話で、断定ではありません。',
'ただし最後に、このたとえをひっくり返します。では、一番左から行きましょう。'];
const DUR=T15.map((_,i)=>(DURS as number[])[i]);
const ST:number[]=[];{let t=LEAD;DUR.forEach(d=>{ST.push(t);t+=Math.round(d*FPS)/FPS+GAP/FPS;});}
export const C15_DUR=Math.round((ST[ST.length-1]+DUR[DUR.length-1]+2.5)*FPS);
const st=(i:number)=>ST[i-1];const en=(i:number)=>ST[i-1]+DUR[i-1];
const cl=(x:number)=>Math.max(0,Math.min(1,x));const ease=(x:number)=>{const t=cl(x);return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const fo=(s:number,a:number,b:number,fi=0.4,fout=0.4)=>Math.min(cl((s-a)/fi),cl((b-s)/fout));
const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);

// ---- 場面の時刻 ----
const BEAT=2.6; // 3Dの1カットの長さ
const b1=st(5)+0.1, b2=b1+BEAT, b3=b2+BEAT, b3e=b3+BEAT;
const EV_A=st(3)-0.2, EV_B=en(3)+0.5;       // 論文ページ
const RULER_IN=st(6)-0.4;                    // ものさしの部屋へ
const inRuler=(s:number)=>s>=RULER_IN;


// ---- カメラ ----
type K={a:number,b:number,p0:number[],l0:number[],p1:number[],l1:number[],fov?:number,sm?:number};
const HOSP=40, CLS=80, OFC=120, RZ=-40;
const CAMS:K[]=[
  {a:0,b:b1,p0:[0.0,1.55,4.2],l0:[0,1.85,0],p1:[0,1.5,3.4],l1:[0,1.78,0]},                       // 冒頭：ケーキへゆっくり寄る（1回だけ）
  {a:b1,b:b2,p0:[CLS-0.6,1.3,4.6],l0:[CLS+0.8,0.8,0.8],p1:[CLS-0.3,1.2,3.6],l1:[CLS+0.7,0.8,1.0]},   // 10歳の教室：ゆっくり寄る
  {a:b2,b:b3,p0:[OFC+3.0,1.5,7.6],l0:[OFC,1.0,0.2],p1:[OFC+2.0,1.5,6.0],l1:[OFC,1.1,-1.0]},      // 25歳の会社入口：列に沿って寄る
  {a:b3,b:b3e+0.2,p0:[HOSP-0.2,1.6,5.2],l0:[HOSP-0.2,0.8,0],p1:[HOSP+0.2,1.55,4.5],l1:[HOSP-0.1,0.8,0]}, // 病院（実写でない3D）
  {a:b3e+0.2,b:en(5)+3,p0:[0.0,1.5,3.4],l0:[0,1.78,0],p1:[0.15,1.48,3.2],l1:[0,1.78,0]},               // ケーキに戻る（ほぼ止め、ゆっくり）
  {sm:1,a:RULER_IN,b:en(6)+0.2,p0:[rulerX(0)+0.8,1.4,RZ+3.2],l0:[rulerX(0)+1.2,0.8,RZ],p1:[0,2.4,RZ+13.5],l1:[0,0.9,RZ]},   // 物差し：左端から全体へ引く（この1回だけ）
  {a:en(6)+0.2,b:en(7)+0.2,p0:[0,2.4,RZ+13.5],l0:[0,0.9,RZ],p1:[0.8,2.4,RZ+13.0],l1:[0.6,0.9,RZ]},               // 仮定の札：ゆっくり横へ
  {a:en(7)+0.2,b:st(11),p0:[0.8,2.4,RZ+13.0],l0:[0.6,0.9,RZ],p1:[0.8,2.4,RZ+13.0],l1:[0.6,0.9,RZ]},               // 津波のたとえの間は止める
  {sm:1,a:st(11),b:en(11)+1.5,p0:[0.8,2.4,RZ+13.0],l0:[0.6,0.9,RZ],p1:[rulerX(0)+1.4,1.5,RZ+4.4],l1:[rulerX(0)+0.8,0.8,RZ],fov:34},   // 一番左へ移る（流れに沿って進む）
];
const camAt=(s:number)=>{let k=CAMS[0];for(const c of CAMS)if(s>=c.a)k=c;const x=cl((s-k.a)/Math.max(0.01,k.b-k.a));const u=k.sm?x*x*(3-2*x):ease(x);
  const p=V(...(k.p0 as [number,number,number])).lerp(V(...(k.p1 as [number,number,number])),u);const l=V(...(k.l0 as [number,number,number])).lerp(V(...(k.l1 as [number,number,number])),u);return {p,l,fov:k.fov||38};};
const Rig:React.FC<{s:number}>=({s})=>{const {camera}=useThree();const c=camAt(s);
  React.useLayoutEffect(()=>{const cam=camera as THREE.PerspectiveCamera;cam.position.copy(c.p);cam.fov=c.fov;cam.updateProjectionMatrix();cam.lookAt(c.l);});return null;};

// ---- 3D：ケーキの部屋 ----
const SEQ=['25','25','25','25'];
const CakeRoom:React.FC<{s:number}>=({s})=>{
  const cyc=s>=st(1)+0.3&&s<en(1)+0.2;const k=Math.min(3,Math.floor((s-st(1)-0.3)/((en(1)-st(1)-0.3)/4)));
  return <group>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,0]}><planeGeometry args={[40,40]}/><meshStandardMaterial color="#6a6070" roughness={1}/></mesh>
    <mesh position={[0,3,-3.2]}><planeGeometry args={[14,7]}/><meshStandardMaterial color="#6a6482" roughness={1}/></mesh>
    <RBox w={2.8} h={0.74} d={1.6} r={0.04} at={[0,0,0]} color="#8b5e3c" rough={0.7}/>
    <BirthdayCake at={[0,0.74,0]}>
      {cyc?<NumCandle digits={SEQ[Math.max(0,k)]} t={s} color={AGE.WAX[Math.max(0,k)%4]}/>:<NumCandle plain t={s} color={AGE.WAX[0]}/>}
    </BirthdayCake>
    <hemisphereLight args={['#8a88a8','#3a3340',1.5]}/>
    <spotLight position={[0.8,4.6,2.2]} angle={0.55} penumbra={0.9} intensity={95} color="#ffe2b8" target-position={[0,0.9,0]}/>
    <pointLight position={[0,2.0,0.4]} intensity={4} distance={3.5} color="#ffb36b"/>
  </group>;};
// ---- 3D：病院（イメージ）----
const Hosp:React.FC<{s:number}>=({s})=><group position={[HOSP,0,0]}>
  <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[30,30]}/><meshStandardMaterial color="#dfe6ea" roughness={0.9}/></mesh>
  <mesh position={[0,2,-1.6]}><planeGeometry args={[14,4]}/><meshStandardMaterial color="#cfe0e0" roughness={1}/></mesh>
  <HospitalBed at={[0.2,0,-0.2]} rotY={0.2} raise={0.55} iv/>
  <Chair at={[-1.1,0,0.4]} rotY={0.8}/>
  <Sitter at={[-1.1,0.45,0.4]} rotY={0.8} cloth="#8bb3c9" hair="#e9e9e9" arm={0}/>
  <hemisphereLight args={['#ffffff','#b8c4c8',1.1]}/><directionalLight position={[3,6,4]} intensity={1.3}/>
</group>;

// ---- 3D：10歳の教室 ----
const Classroom:React.FC<{s:number}>=({s})=><group position={[CLS,0,0]}>
  <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[30,30]}/><meshStandardMaterial color="#d8c6a2" roughness={0.9}/></mesh>
  <mesh position={[3.2,1.6,0]} rotation={[0,-Math.PI/2,0]}><planeGeometry args={[14,3.2]}/><meshStandardMaterial color="#e6e2d4" roughness={1}/></mesh>
  <mesh position={[0,1.6,-3.2]}><planeGeometry args={[14,3.2]}/><meshStandardMaterial color="#d9d3c0" roughness={1}/></mesh>
  <group position={[3.12,0,0]} rotation={[0,-Math.PI/2,0]}>
    <RBox w={3.0} h={1.2} d={0.05} r={0.02} at={[0,0.75,0]} color="#7a5a3a" shadow={false}/>
    <RBox w={2.86} h={1.06} d={0.03} r={0.01} at={[0,0.82,0.03]} color="#2f5a4a" shadow={false}/>
    <RBox w={0.5} h={0.03} d={0.08} r={0.01} at={[0.8,0.8,0.06]} color="#f4f1ea" shadow={false}/>
  </group>
  {[[-1.4,-1.2],[-1.4,0],[0.2,-1.2],[0.2,0],[-1.4,1.2],[0.2,1.2]].map(([x,z],i)=><group key={i}>
    <SchoolDesk at={[x,0,z]} rotY={Math.PI/2}/>
    <Sitter at={[x-0.42,CHAIR_SEAT,z]} rotY={Math.PI/2} kid cloth={i===5?'#e8b04a':TOWN.CLOTH[(i+2)%5]} face={i===5?'smile':(['open','flat','wink','happy','flat'][i] as any)} hair={TOWN.HAIR[i%TOWN.HAIR.length]} s={2.6}/></group>)}
  <DawnSun at={[0.2,SCHOOL_TOP+0.3,1.2+0.55]} s={0.1} t={s}/>
  <hemisphereLight args={['#ffffff','#c9bfa8',1.2]}/><directionalLight position={[-3,6,5]} intensity={1.4}/>
</group>;
// ---- 3D：25歳の会社の入口（閉まった扉と、並ぶ応募者の列）----
const Office:React.FC<{s:number}>=({s})=><group position={[OFC,0,0]}>
  <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[30,30]}/><meshStandardMaterial color="#b9bcc2" roughness={0.9}/></mesh>
  <mesh position={[0,1.6,-2.4]}><planeGeometry args={[14,3.2]}/><meshStandardMaterial color="#e9e6dd" roughness={1}/></mesh>
  <RBox w={1.2} h={2.2} d={0.08} r={0.02} at={[0,0,-2.36]} color="#4a4f5a" shadow={false}/>
  <RBox w={1.0} h={2.05} d={0.05} r={0.02} at={[0,0,-2.3]} color="#6b7280" shadow={false}/>
  <RBox w={0.05} h={0.25} d={0.05} r={0.01} at={[0.35,0.95,-2.25]} color="#d8b45a" shadow={false}/>
  <RBox w={0.5} h={0.32} d={0.04} r={0.01} at={[0,1.5,-2.26]} color="#d9483d" shadow={false}/>
  {[0,1,2,3,4,5,6].map(i=><Person key={i} at={[(i%2?0.12:-0.1),0,-1.5+i*0.78]} rotY={Math.PI} s={2.6} bag={i%3===1} cloth={['#3b4a66','#5a5f6e','#7a3f4d','#2f5a4a','#6a5a3c','#4a4f5a','#8a6a4a'][i]} face={['flat','smile','flat','wink','flat','smile','flat'][i] as any} hair={TOWN.HAIR[i%TOWN.HAIR.length]}/>)}
  {[-0.7,0.7].map((x,i)=>[0,1,2,3].map(k=><RBox key={i+'_'+k} w={0.05} h={0.9} d={0.05} r={0.02} at={[x,0,-0.9+k*1.6]} color="#c9ced4" shadow={false}/>))}
  <hemisphereLight args={['#ffffff','#b8bcc4',1.1]}/><directionalLight position={[3,6,5]} intensity={1.3}/>
</group>;
// ---- 3D：人生の道（昼の景色。道しるべ＝歳、道ばたの建物＝その歳の場面）----
const SCENE:{[k:number]:React.ReactNode}={
  0:<House at={[0,0,-1.5]} s={1.1}/>,10:<School at={[0,0,-2.2]}/>,18:<Shop at={[0,0,-1.6]} w={1.5}/>,25:<Building at={[0,0,-1.8]} w={1.4} d={1.0} h={2.4} floors={6} lit={0.5}/>,
  35:<House at={[0,0,-1.5]} s={1.1} wall={TOWN.WALL[3]} roof={TOWN.ROOF[1]}/>,45:<Building at={[0,0,-1.8]} w={1.4} d={1.0} h={1.8} floors={4} wall={TOWN.WALL[1]}/>,55:<Shop at={[0,0,-1.6]} w={1.4} color="#5d7896"/>,
  65:<Hospital at={[0,0,-2.0]}/>,75:<House at={[0,0,-1.5]} s={1.1} roof={TOWN.ROOF[3]}/>,85:<Bench at={[0,0,-1.2]}/>};
const RulerRoom:React.FC<{s:number}>=({s})=>{
  const lit=AGES.map((_,i)=>cl((s-(st(7)+i*0.9))/0.8)*(s>st(7)?1:0));
  return <group position={[0,0,RZ]}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[80,60]}/><meshStandardMaterial color="#a9c98a" roughness={1}/></mesh>
    <Road len={19.6} w={1.0} at={[0,0,0]} walk={0.3}/>
    <Mountain at={[-9,0,-9]} h={5} r={4}/><Mountain at={[4,0,-11]} h={6} r={4.6}/><Mountain at={[13,0,-8]} h={4} r={3.4} snow={false}/>
    {AGES.map((a,i)=><group key={a} position={[rulerX(a),0,0]}>
      <group scale={0.75}>{SCENE[a]}</group>
      <group position={[0,0,0.8]} scale={1.6}><group position={[0,0,-0.8]}>
      <mesh position={[0,0.36,0.8]} userData={{allowSink:true}}><cylinderGeometry args={[0.02,0.02,0.72,10]}/><meshStandardMaterial color="#8a6a55"/></mesh>
      <RBox w={0.56} h={0.3} d={0.04} r={0.02} at={[0,0.72,0.8]} color="#f3e7d6" shadow={false}/>
      <mesh position={[0,0.87,0.825]} userData={{text:1}}><planeGeometry args={[0.5,0.26]}/><meshBasicMaterial map={labelTex(a+'歳','#2b2a30','#f3e7d6',256,128,80)}/></mesh>
      <mesh position={[0,1.04,0.8]} userData={{allowSink:true}}><sphereGeometry args={[0.07,16,12]}/><meshStandardMaterial color={lit[i]>0.02?'#ffd27a':'#c9c2b0'} emissive="#ffb347" emissiveIntensity={0.9*lit[i]}/></mesh>
      {lit[i]>0.05&&<sprite position={[0,1.04,0.8]} scale={[0.6,0.6,1]} userData={{float:1,lintSkip:true}}><spriteMaterial map={haloTex()} color="#ffc27a" transparent opacity={0.3*lit[i]} depthWrite={false} blending={THREE.AdditiveBlending}/></sprite>}
      </group></group>
    </group>)}
    {[-8.2,-6.4,-3.8,-1.2,1.8,3.9,6.3,8.4].map((x,i)=>i%2?<Pine key={i} at={[x,0,-3.3-(i%3)*0.6]} s={1.5}/>:<Tree key={i} at={[x,0,-3.0-(i%3)*0.5]} s={1.5} seed={i}/>)}
    {[-5.2,2.6,7.4].map((x,i)=><Bush key={i} at={[x,0,1.5]} s={1.4} seed={i}/>)}
    <Person at={[rulerX(0)-0.5,0.0,0.15]} rotY={Math.PI/2} s={2.6} kid cloth="#e8b04a" face="smile" hair={TOWN.HAIR[0]}/>
    <Cloud at={[-6,5.5,-8]} s={2}/><Cloud at={[5,6,-9]} s={2.4} seed={2}/>
    <hemisphereLight args={['#ffffff','#b8c4a8',1.3]}/>
    <directionalLight position={[-3,8,8]} intensity={2.2} color="#fff1d6"/>
  </group>;};
const World:React.FC<{s:number}>=({s})=>{
  const showCls=s>=b1-0.2&&s<b2,showOfc=s>=b2&&s<b3,showHosp=s>=b3&&s<b3e+0.1;const showRoom=!inRuler(s)&&!showHosp&&!showCls&&!showOfc;
  return <>
    <color attach="background" args={[inRuler(s)?'#bfe0f5':'#0e0d14']}/>
    <Rig s={s}/>
    {showRoom&&<CakeRoom s={s}/>}
    {showHosp&&<Hosp s={s}/>}
    {showCls&&<Classroom s={s}/>}
    {showOfc&&<Office s={s}/>}
    {inRuler(s)&&<RulerRoom s={s}/>}
  </>;};

// ---- 2D：実写カット ----
const CLIPS=[{a:b1,src:'z15/v/class.mp4',cap:'10歳　学ぶ意味',z0:1.0,z1:1.07},{a:b2,src:'z15/v/grad.mp4',cap:'25歳　入口の仕事',z0:1.0,z1:1.07}];
const Clips:React.FC<{s:number}>=({s})=><>{CLIPS.map((c,i)=>{const a=c.a,b=c.a+BEAT;if(s<a-0.05||s>b+0.05)return null;const o=fo(s,a,b,0.15,0.15);const z=c.z0+(c.z1-c.z0)*cl((s-a)/BEAT);
  return <Sequence key={i} from={Math.round(a*FPS)} durationInFrames={Math.round((b-a+0.1)*FPS)} layout="none"><AbsoluteFill style={{opacity:o,background:'#000'}}>
    <AbsoluteFill style={{transform:`scale(${z})`}}><OffthreadVideo src={staticFile(c.src)} muted style={{width:'100%',height:'100%',objectFit:'cover',filter:'saturate(.85) brightness(.92)'}}/></AbsoluteFill>
    <div style={{position:'absolute',left:70,top:70,fontFamily:SANS,fontWeight:900,fontSize:60,color:'#fff',padding:'8px 22px',background:'rgba(18,20,28,.72)',whiteSpace:'nowrap'}}>{c.cap}</div>
    <div style={{position:'absolute',left:70,top:160,fontFamily:SANS,fontSize:22,color:'#fff',padding:'4px 12px',background:'rgba(18,20,28,.55)',whiteSpace:'nowrap'}}>実写・イメージ</div>
  </AbsoluteFill></Sequence>;})}</>;
const HospCap:React.FC<{s:number}>=({s})=>{const o=fo(s,b3,b3e,0.2,0.2);if(o<=0)return null;
  return <div style={{position:'absolute',left:70,top:70,opacity:o,fontFamily:SANS,fontWeight:900,fontSize:60,color:'#fff',padding:'8px 22px',background:'rgba(18,20,28,.72)',whiteSpace:'nowrap'}}>65歳　病院と介護<div style={{fontSize:22,fontWeight:400,marginTop:6}}>3Dのイメージ</div></div>;};

const CAPS=[{a:()=>b1,b:()=>b2,t:'10歳　学ぶ意味'},{a:()=>b2,b:()=>b3,t:'25歳　入口の仕事'},{a:()=>b3,b:()=>b3e,t:'65歳　病院と介護'}];
const Caps:React.FC<{s:number}>=({s})=><>{CAPS.map((c,i)=>{const o=fo(s,c.a(),c.b(),0.2,0.2);if(o<=0)return null;
  return <div key={i} style={{position:'absolute',left:70,top:70,opacity:o,fontFamily:SANS,fontWeight:900,fontSize:60,color:'#fff',padding:'8px 22px',background:'rgba(18,20,28,.72)',whiteSpace:'nowrap'}}>{c.t}<div style={{fontSize:22,fontWeight:400,marginTop:6}}>3Dのイメージ</div></div>;})}</>;
// ---- 2D：文字 ----
const Title1:React.FC<{s:number}>=({s})=>{const o=fo(s,st(1)+0.1,en(2),0.3,0.3);if(o<=0)return null;
  return <div style={{position:'absolute',left:0,right:0,top:'11%',textAlign:'center',opacity:o,fontFamily:SANS,fontWeight:900,fontSize:84,color:'#fff',letterSpacing:3,textShadow:'0 0 12px rgba(0,0,0,.9),0 4px 0 rgba(0,0,0,.7)',whiteSpace:'nowrap'}}>
    <div>最初に壊れるのは</div><div><span style={{color:RED,fontSize:120}}>25歳</span>の就職</div></div>;};
const Evidence:React.FC<{s:number}>=({s})=>{const o=fo(s,EV_A,EV_B,0.5,0.5);if(o<=0)return null;
  const D3=en(3)-st(3);const cnt=ease((s-(st(3)+D3*0.38))/3.0)*8;const vet=cl((s-(st(3)+D3*0.86))/0.6);
  const card=(txt:string,sub?:string)=><div style={{marginTop:14,fontSize:34,color:'#2a2f3a'}}>{txt}{sub&&<div style={{fontSize:22,color:'#6a7080',marginTop:4}}>{sub}</div>}</div>;
  return <AbsoluteFill style={{opacity:o,background:'#f3efe6'}}>
    <div style={{position:'absolute',left:'12%',right:'12%',top:'12%',bottom:'33%',background:'#fffdf8',boxShadow:'0 0 0 2px #d8d2c2',padding:'44px 64px',fontFamily:SANS}}>
      <div style={{display:'flex',alignItems:'center',gap:18}}><div style={{background:'#2f8f5b',color:'#fff',fontWeight:900,fontSize:30,padding:'4px 18px',whiteSpace:'nowrap'}}>FACT</div><div style={{fontSize:30,color:'#4a5060',whiteSpace:'nowrap'}}>ハーバード大学の研究（2026年版）</div></div>
      <div style={{fontSize:48,fontWeight:900,color:'#1d2330',marginTop:22}}>生成AIを導入した会社の、雇用の変化</div>
      {card('履歴書の記録 約6,500万人分／約28万社を調査','アメリカの職歴データと、約2億件の求人')}
      <div style={{display:'flex',alignItems:'baseline',gap:26,marginTop:30}}>
        <div style={{fontSize:34,color:'#2a2f3a',whiteSpace:'nowrap'}}>新人・若手の雇用（導入から2年後）</div>
        <div style={{fontSize:150,fontWeight:900,color:RED,lineHeight:1,whiteSpace:'nowrap'}}>−{cnt.toFixed(0)}%</div></div>
      <div style={{fontSize:34,color:'#2a2f3a',marginTop:10,opacity:vet}}>ベテランの雇用：変化なし</div>
      <div style={{position:'absolute',left:64,right:64,bottom:24,fontSize:22,color:'#6a7080'}}>Seyed M. Hosseini・Guy Lichtinger（ハーバード大学）／会社単位のデータで、個人の追跡ではない</div>
    </div></AbsoluteFill>;};
const Cards4:React.FC<{s:number}>=({s})=>{const a=st(4),b=en(4)+0.4;const o=fo(s,a,b,0.3,0.4);if(o<=0)return null;
  const c2=cl((s-(a+1.8))/0.4),c3=cl((s-(a+0.2))/0.4);
  const card=(t:string,c:string,k:number)=><div style={{opacity:k,transform:`translateY(${(1-k)*20}px)`,background:'rgba(18,20,28,.8)',border:`3px solid ${c}`,color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:48,padding:'10px 30px',whiteSpace:'nowrap'}}>{t}</div>;
  return <div style={{position:'absolute',left:0,right:0,top:'9%',opacity:o,display:'flex',flexDirection:'column',alignItems:'center',gap:16}}>
    <div style={{display:'flex',gap:24}}>{card('その歳にだけ、壊れるものがある','#e0b04a',c2)}</div>
    <div style={{opacity:c3,fontFamily:SANS,fontWeight:900,fontSize:96,color:'#fff',textShadow:'0 0 12px #000,0 4px 0 rgba(0,0,0,.7)',whiteSpace:'nowrap',marginTop:10}}>あなたは、何歳ですか</div></div>;};
const Doors:React.FC<{s:number}>=({s})=>{const a=en(5)-3.2,b=en(5)-0.1;if(s<a-0.2||s>b)return null;const o=fo(s,a,b,0.3,0.4);
  const tt=cl((s-(en(5)-1.6))/0.4);
  return <div style={{position:'absolute',left:0,right:0,top:'7%',opacity:o,fontFamily:SANS}}>
    <div style={{display:'flex',justifyContent:'center',gap:18,opacity:1-tt*0.85}}>{AGES.map((age,i)=>{const k=cl((s-(a+i*0.12))/0.25);
      return <div key={age} style={{opacity:k,transform:`translateY(${(1-k)*18}px)`,width:140,height:210,background:'#efe2c4',border:'4px solid #6a5a3c',borderRadius:'70px 70px 8px 8px',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',color:'#2b2a30'}}>
        <div style={{fontSize:68,fontWeight:900,lineHeight:1,whiteSpace:'nowrap'}}>{age}</div><div style={{fontSize:26,fontWeight:700}}>歳</div></div>;})}</div>
    <div style={{marginTop:36,textAlign:'center',opacity:tt}}>
      <div style={{display:'inline-block',background:'rgba(18,20,28,.82)',padding:'18px 40px',border:'3px solid #fff'}}>
        <div style={{fontWeight:900,fontSize:60,color:'#fff',whiteSpace:'nowrap'}}>超知能と同じ日に生まれた、ミナト。</div>
        <div style={{fontWeight:900,fontSize:60,color:'#fff',whiteSpace:'nowrap'}}>85年の人生で、<span style={{color:RED}}>壊れていく順番</span></div></div></div></div>;};
const Assume:React.FC<{s:number}>=({s})=>{const a=st(7)+0.3,b=en(7)+0.3;const o=fo(s,a,b,0.4,0.4);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:'8%',transform:'translateX(-50%)',opacity:o,background:'rgba(18,20,28,.82)',border:'3px solid #e0b04a',padding:'14px 36px',fontFamily:SANS,color:'#fff',textAlign:'center',whiteSpace:'nowrap'}}>
    <div style={{fontSize:30,color:'#e0b04a',fontWeight:700}}>このチャンネルの仮定</div><div style={{fontSize:60,fontWeight:900}}>超知能が生まれる日＝2030年</div></div>;};
const Tsunami:React.FC<{s:number}>=({s})=>{const a=st(8)+0.1,b=st(11)-0.2;const o=fo(s,a,b,0.5,0.5);if(o<=0)return null;
  const w=((s-a)*70)%0;void w;const x=ease((s-st(9))/ (en(10)-st(9)))*260;const wave=`M0,300 C140,${230-x*0.1} 260,${340} 400,${260-x*0.05} C520,200 600,${320} 760,300 L760,380 L0,380 Z`;
  return <AbsoluteFill style={{opacity:o,background:'linear-gradient(#bfe0f5,#e9f4fb 70%)',fontFamily:SANS}}>
    <div style={{position:'absolute',top:'5%',left:0,right:0,textAlign:'center',fontSize:64,fontWeight:900,color:'#1d2a44'}}>たとえ話：超知能の波</div>
    <svg viewBox="0 0 760 380" width="1400" height="700" style={{position:'absolute',left:'50%',top:'10%',transform:'translateX(-50%)'}}>
      <path d="M380,380 L520,150 L700,380 Z" fill="#4f7a5a"/><path d="M520,150 L493,190 L547,190 Z" fill="#f7f5f0"/><rect x="0" y="330" width="760" height="50" fill="#d8c7a0"/>
      <path d={`M${-380+x*2.2},300 C${-240+x*2.2},${210} ${-120+x*2.2},${330} ${40+x*2.2},${250} C${140+x*2.2},${190} ${200+x*2.2},${300} ${300+x*2.2},${290} L${300+x*2.2},380 L${-380+x*2.2},380 Z`} fill="#4f86c6" opacity="0.95"/>
      <circle cx="120" cy="312" r="13" fill="#f2a65a"/><rect x="108" y="322" width="24" height="28" rx="6" fill="#f2a65a"/>
      <circle cx="590" cy="212" r="13" fill="#f2a65a"/><rect x="578" y="222" width="24" height="28" rx="6" fill="#f2a65a"/>
      <text x="120" y="292" fontSize="30" fill="#1d2a44" textAnchor="middle" fontWeight="900">浜</text><text x="590" y="192" fontSize="30" fill="#1d2a44" textAnchor="middle" fontWeight="900">山</text>
    </svg>
    <div style={{position:'absolute',left:0,right:0,bottom:'17%',textAlign:'center',fontSize:40,color:'#3a4660',fontWeight:700}}>標高＝歳？（たとえ話。断定ではない）</div></AbsoluteFill>;};
// ---- 字幕：下中央、白の太字＋黒フチ ----
const Sub:React.FC<{s:number}>=({s})=>{
  for(let i=1;i<=T15.length;i++){if(s>=st(i)&&s<en(i)+0.35){const t=T15[i-1];const parts=t.split(/(?<=。)/).filter(x=>x);
    const tot=t.length;let acc=0;let txt=t;const u=(s-st(i))/(en(i)-st(i)+0.35);
    for(const p of parts){const a=acc/tot,b=(acc+p.length)/tot;acc+=p.length;if(u>=a-0.02&&u<b+0.02){txt=p;break;}}
    return <div style={{position:'absolute',left:'5%',right:'5%',bottom:'6.5%',textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:46,lineHeight:1.25,color:'#fff',WebkitTextStroke:'9px #000',paintOrder:'stroke fill' as any,letterSpacing:1}}>{txt}</div>;}}
  return null;};

const grainSvg=(seed:number)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='480' height='480'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.55' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.6 0'/></filter><rect width='480' height='480' filter='url(#n)'/></svg>`)}")`;
const SoftGrain:React.FC<{f:number}>=({f})=>{const P=36;const k=Math.floor(f/P),ph=(f%P)/P;const O=0.04;
  return <><AbsoluteFill style={{backgroundImage:grainSvg(k%7),opacity:O*(1-ph),mixBlendMode:'screen',pointerEvents:'none'}}/><AbsoluteFill style={{backgroundImage:grainSvg((k+1)%7),opacity:O*ph,mixBlendMode:'screen',pointerEvents:'none'}}/></>;};
export const Cine15:React.FC=()=>{const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;const END=C15_DUR/FPS;
  return <AbsoluteFill style={{background:'#000'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.05}} camera={{fov:38,position:[0,1.6,4],near:0.02,far:200}}><World s={s}/></ThreeCanvas>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 50%, rgba(0,0,0,.55) 100%)'}}/>
    <SoftGrain f={f}/>
    <TextRoot>
      <Caps s={s}/>
      <Title1 s={s}/><Evidence s={s}/><Cards4 s={s}/><Doors s={s}/><Assume s={s}/><Tsunami s={s}/>
      <Sub s={s}/>
    </TextRoot>
    {DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`z15/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    <Audio src={staticFile('z15/bgm.mp3')} volume={(fr:number)=>{const t=fr/FPS;const base=t<30?0.16:t<32?0.16-(t-30)/2*0.07:0.09;return base*Math.min(1,t/1.5)*Math.min(1,Math.max(0,(END-t)/2.5));}}/>
    <AbsoluteFill style={{background:'#000',opacity:cl(1-s/0.25)}}/>
  </AbsoluteFill>;};
export const C15_CK=[3];
export const Cine15Check:React.FC=()=>{const f=useCurrentFrame();return <Sequence from={-Math.round(C15_CK[f]*FPS)} layout="none"><Cine15/></Sequence>;};
