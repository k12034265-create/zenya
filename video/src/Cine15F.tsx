// 15本目B「超知能と同じ日に生まれた、ミナト」冒頭試作（〜物差しの導入）
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Sequence,OffthreadVideo,staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {TextRoot} from './TextFit';
import {RBox,Shade} from './SoftKit';
import {Sitter,Chair,HospitalBed,LIFE} from './LifeKit';
import {labelTex,haloTex,NumCandle,BirthdayCake,CAKE_TOP,AgeRuler,AGES,rulerX,RULER_TOP,AGE} from './AgeKit';
import {Person,TOWN,Road,School,Building,House,Shop,Hospital,Tree,Pine,Bush,Mountain,Cloud,Bench} from './TownKit';
import {SchoolDesk,SCHOOL_TOP,CHAIR_SEAT} from './LifeKit';
import {AiNet2} from './AiNet2';
import {ChildDesk,ClinicCounter,HouseKey} from './HomeKit';
import {HelperBot} from './RoboKit';
import {Kitchen,DiningTable,DINING_TOP,Teddy} from './LifeKit';
import DURS from './c15fdur.json';

const FPS=30;const GAP=10;const LEAD=1.5;
const SANS='"Noto Sans JP","Hiragino Sans","Noto Sans CJK JP",sans-serif';
const RED='#e2554a';
import {FL} from './c15f';
export const T15=FL.map(x=>x.t);
const DUR=T15.map((_,i)=>(DURS as number[])[i]);
const ST:number[]=[];{let t=LEAD;DUR.forEach(d=>{ST.push(t);t+=Math.round(d*FPS)/FPS+GAP/FPS;});}
export const C15F_DUR=Math.round((ST[ST.length-1]+DUR[DUR.length-1]+2.5)*FPS);
const st=(i:number)=>ST[i-1];const en=(i:number)=>ST[i-1]+DUR[i-1];
const cl=(x:number)=>Math.max(0,Math.min(1,x));const ease=(x:number)=>{const t=cl(x);return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const fo=(s:number,a:number,b:number,fi=0.4,fout=0.4)=>Math.min(cl((s-a)/fi),cl((b-s)/fout));
const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);

// ---- 場面の時刻 ----
const BEAT=2.6; // 3Dの1カットの長さ
const b1=st(5)+0.1, b2=b1+BEAT, b3=b2+BEAT, b3e=b3+BEAT;
const EV_A=st(3)-0.2, EV_B=en(3)+0.5;       // 論文ページ
const RULER_IN=st(6)-0.4;                    // ものさしの部屋へ
const S12=()=>ST[11];
const inRuler=(s:number)=>s>=RULER_IN&&s<S12();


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
  {sm:1,a:st(11),b:en(11)+0.3,p0:[0.8,2.4,RZ+13.0],l0:[0.6,0.9,RZ],p1:[rulerX(0)+1.4,1.5,RZ+4.4],l1:[rulerX(0)+0.8,0.8,RZ],fov:34},   // 一番左へ移る（流れに沿って進む）
];
const camOpen=(s:number)=>{let k=CAMS[0];for(const c of CAMS)if(s>=c.a)k=c;const x=cl((s-k.a)/Math.max(0.01,k.b-k.a));const u=k.sm?x*x*(3-2*x):ease(x);
  const p=V(...(k.p0 as [number,number,number])).lerp(V(...(k.p1 as [number,number,number])),u);const l=V(...(k.l0 as [number,number,number])).lerp(V(...(k.l1 as [number,number,number])),u);return {p,l,fov:k.fov||38};};
// ---- 第12行からの場面：行ごとの scene を連続した「まとまり」にして、まとまりごとにカメラを1回だけゆっくり動かす ----
const NL=FL.length;
const lineAt=(s:number)=>{let k=0;for(let i=0;i<NL;i++)if(s>=ST[i]-0.05)k=i;return k;};
const runOf=(i:number)=>{let a=i,b=i;while(a>0&&FL[a-1].sc===FL[i].sc)a--;while(b<NL-1&&FL[b+1].sc===FL[i].sc)b++;return [a,b];};
const SC_ORG:{[k:string]:number}={BED:160,DSK:200,HOME:240,TRN:280,CLN:320,KIT:360,POR:400};
const sc0=(sc:string)=>sc.split(':')[0];
const camRun=(sc:string,age:number):[number[],number[],number[],number[]]=>{
  const k=sc0(sc);
  if(k==='RD'){const x0=rulerX(age);return [[x0+2.2,1.6,RZ+5.2],[x0+0.2,0.9,RZ],[x0+1.2,1.5,RZ+4.0],[x0+0.1,0.95,RZ]];}
  if(k==='RDW')return [[-0.6,2.4,RZ+13.5],[0,0.9,RZ],[0.6,2.4,RZ+13.0],[0,0.9,RZ]];
  if(k==='CLS')return [[CLS-0.6,1.3,4.6],[CLS+0.8,0.8,0.8],[CLS-0.3,1.2,3.6],[CLS+0.7,0.8,1.0]];
  if(k==='TRN'){const o=SC_ORG.TRN;return [[o-0.6,1.3,4.6],[o+0.8,0.8,0.8],[o-0.3,1.2,3.6],[o+0.7,0.8,1.0]];}
  if(k==='OFC')return [[OFC+3.0,1.5,7.6],[OFC,1.0,0.2],[OFC+1.4,1.45,5.0],[OFC,1.1,-1.0]];
  if(k==='FIN')return [[0,1.5,3.4],[0,1.78,0],[0.1,1.46,3.1],[0,1.78,0]];
  if(k==='CAKE')return [[0,1.5,3.4],[0,1.78,0],[0.1,1.46,3.1],[0,1.78,0]];
  const o=SC_ORG[k]??0;
  if(k==='BED')return [[o-0.5,1.3,3.5],[o,0.7,0],[o+0.3,1.2,2.8],[o,0.7,0]];
  if(k==='DSK')return [[o+1.5,1.4,3.2],[o,0.8,-0.2],[o+0.7,1.35,2.6],[o,0.85,-0.3]];
  if(k==='HOME')return [[o+1.8,1.5,3.6],[o,0.8,-0.5],[o+0.6,1.4,3.0],[o,0.8,-0.4]];
  if(k==='CLN')return [[o+2.5,1.4,3.6],[o,0.8,0.3],[o+1.6,1.35,3.0],[o,0.8,0.2]];
  if(k==='KIT')return [[o+1.6,1.5,3.8],[o,0.9,-0.8],[o+0.4,1.45,3.1],[o,0.9,-0.7]];
  if(k==='POR')return [[o,1.3,4.2],[o,0.9,0],[o,1.25,3.5],[o,0.9,0]];
  return [[0,1.5,3.4],[0,1.7,0],[0,1.5,3.4],[0,1.7,0]];};
const scAge=(sc:string)=>{const p=sc.split(':');return p.length>1?parseInt(p[1]):0;};
const ageOfLine=(n:number)=>n>=12&&n<=15?0:n>=16&&n<=24?10:n>=25&&n<=30?18:n>=31&&n<=41?25:n>=42&&n<=47?35:n>=48&&n<=53?45:n>=54&&n<=58?55:n>=59&&n<=63?65:n>=64&&n<=68?75:n>=69&&n<=74?85:-1;
const camAt=(s:number)=>{if(s<S12())return camOpen(s);
  const i=lineAt(s);const [a,b]=runOf(i);const sc=FL[i].sc;const A=ST[a],B=ST[b]+DUR[b]+0.3;const x=cl((s-A)/Math.max(0.01,B-A));const u=x*x*(3-2*x);
  const age=sc0(sc)==='RD'?scAge(sc):0;const [p0,l0,p1,l1]=camRun(sc,age);
  return {p:V(p0[0],p0[1],p0[2]).lerp(V(p1[0],p1[1],p1[2]),u),l:V(l0[0],l0[1],l0[2]).lerp(V(l1[0],l1[1],l1[2]),u),fov:38};};
// 各歳の灯り：その歳の「最初に壊れる物」の行が始まってから点く
const LAMPLINE:{[a:number]:number}={};FL.forEach((f,i)=>{if(f.L!==null)LAMPLINE[f.L]=i;});
const litAt=(a:number,s:number)=>{if(s<S12())return 0;const i=LAMPLINE[a];if(i===undefined)return 0;return cl((s-ST[i]-0.3)/0.8);};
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
const Classroom:React.FC<{s:number,org?:number,adult?:boolean}>=({s,org=CLS,adult=false})=><group position={[org,0,0]}>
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
    <Sitter at={[x-0.42,CHAIR_SEAT,z]} rotY={Math.PI/2} kid={!adult} cloth={i===5?(adult?'#6a5a3c':'#e8b04a'):TOWN.CLOTH[(i+2)%5]} face={i===5?'smile':(['open','flat','wink','happy','flat'][i] as any)} hair={adult?(i%2?'#a8a39a':'#d9d2c6'):TOWN.HAIR[i%TOWN.HAIR.length]} s={2.6}/></group>)}
  <AiNet2 f={s*30} p={[0.2,SCHOOL_TOP+0.3,1.2+0.55]} s={0.110}/>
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
  <Chair at={[-1.9,0,-1.2]} rotY={0.5}/>
  <RBox w={0.5} h={0.4} d={0.4} r={0.02} at={[-1.9,0,-0.3]} color="#f3efe6" shadow={false}/>
  <hemisphereLight args={['#ffffff','#b8bcc4',1.1]}/><directionalLight position={[3,6,5]} intensity={1.3}/>
</group>;
// ---- 3D：人生の道（昼の景色。道しるべ＝歳、道ばたの建物＝その歳の場面）----
const SCENE:{[k:number]:React.ReactNode}={
  0:<House at={[0,0,-1.5]} s={1.1}/>,10:<School at={[0,0,-2.2]}/>,18:<Shop at={[0,0,-1.6]} w={1.5}/>,25:<Building at={[0,0,-1.8]} w={1.4} d={1.0} h={2.4} floors={6} lit={0.5}/>,
  35:<House at={[0,0,-1.5]} s={1.1} wall={TOWN.WALL[3]} roof={TOWN.ROOF[1]}/>,45:<Building at={[0,0,-1.8]} w={1.4} d={1.0} h={1.8} floors={4} wall={TOWN.WALL[1]}/>,55:<Shop at={[0,0,-1.6]} w={1.4} color="#5d7896"/>,
  65:<Hospital at={[0,0,-2.0]}/>,75:<House at={[0,0,-1.5]} s={1.1} roof={TOWN.ROOF[3]}/>,85:<Bench at={[0,0,-1.2]}/>};
const AV:{[a:number]:any}={0:{kid:true,s:1.5,cloth:'#f6c9d6'},10:{kid:true,s:2.6,cloth:'#e8b04a'},18:{s:2.3,cloth:'#6fb3d2'},25:{s:2.6,cloth:'#3b4a66',bag:true},35:{s:2.6,cloth:'#5a5f6e'},45:{s:2.6,cloth:'#2f5a4a',glasses:true},55:{s:2.6,cloth:'#6a5a3c',hair:'#a8a39a',glasses:true},65:{s:2.6,cloth:'#8bb3c9',old:true,cane:false},75:{s:2.6,cloth:'#9a7fb0',old:true,cane:true},85:{s:2.6,cloth:'#c9b27a',old:true,cane:true,hair:'#f0eee8'}};
const Avatar:React.FC<{age:number}>=({age})=>{const c=AV[age];return <Person at={[rulerX(age)-0.8,0,1.15]} rotY={0.3} face="smile" {...c}/>;};
const RulerRoom:React.FC<{s:number}>=({s})=>{
  const avAge=s<S12()?0:(sc0(FL[lineAt(s)].sc)==='RD'?scAge(FL[lineAt(s)].sc):-1);
  const lit=AGES.map((a)=>litAt(a,s));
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
    {avAge>=0&&<Avatar age={avAge}/>}
    <Cloud at={[-6,5.5,-8]} s={2}/><Cloud at={[5,6,-9]} s={2.4} seed={2}/>
    <hemisphereLight args={['#ffffff','#b8c4a8',1.3]}/>
    <directionalLight position={[-3,8,8]} intensity={2.2} color="#fff1d6"/>
  </group>;};

// ---- 3D：場面の部屋（夜の子ども部屋・机・台所・診察室・縁側）----
const Floor:React.FC<{c:string,w?:number}>=({c,w=30})=><mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[w,w]}/><meshStandardMaterial color={c} roughness={0.9}/></mesh>;
const Wall:React.FC<{c:string,z?:number,x?:number}>=({c,z=-2.6,x=0})=><mesh position={[x,1.6,z]}><planeGeometry args={[14,3.2]}/><meshStandardMaterial color={c} roughness={1}/></mesh>;
const Bedroom:React.FC<{s:number}>=({s})=>{const o=SC_ORG.BED;return <group position={[o,0,0]}>
  <Floor c="#8f7a62"/><Wall c="#4a5575"/>
  <mesh position={[1.2,1.5,-2.58]}><planeGeometry args={[0.9,1.1]}/><meshBasicMaterial color="#1b2745"/></mesh>
  <mesh position={[1.35,1.7,-2.57]}><circleGeometry args={[0.16,24]}/><meshBasicMaterial color="#fff3c4"/></mesh>
  <RBox w={1.2} h={0.3} d={1.8} r={0.04} at={[0,0,-1.3]} color="#c9a56b" shadow={false}/>
  <RBox w={1.1} h={0.12} d={1.7} r={0.05} at={[0,0.3,-1.3]} color="#f3efe6" shadow={false}/>
  <RBox w={0.5} h={0.08} d={0.3} r={0.04} at={[0,0.42,-2.05]} color="#bcd4ea" shadow={false}/>
  <RBox w={1.12} h={0.07} d={0.9} r={0.04} at={[0,0.42,-0.95]} color="#e89aa8" shadow={false}/>
  <Sitter at={[0,0.5,-1.75]} kid cloth="#e8c96b" face="smile" s={2.6}/>
  <Teddy at={[-0.65,0.42,-1.0]} s={1.2}/>
  <AiNet2 f={s*30} p={[0.9,1.15,-0.9]} s={0.176}/>
  <RBox w={0.5} h={0.5} d={0.4} r={0.03} at={[-1.3,0,-1.9]} color="#a98a62" shadow={false}/>
  <pointLight position={[0.9,1.15,-0.5]} intensity={5} distance={4} color="#ffd9a0"/>
  <pointLight position={[-1.3,0.9,-1.7]} intensity={3} distance={3.5} color="#ffb36b"/>
  <hemisphereLight args={['#8a95c0','#3a3040',0.9]}/><directionalLight position={[1,3,4]} intensity={0.7} color="#cdd6ff"/>
</group>;};
const DSK_CFG:{[a:number]:any}={10:{kid:true,cloth:'#e8b04a',s:2.6},18:{cloth:'#6fb3d2',s:2.3},35:{cloth:'#5a5f6e',s:2.6}};
const Desk:React.FC<{s:number,age:number}>=({s,age})=>{const o=SC_ORG.DSK;const c=DSK_CFG[age]||DSK_CFG[10];return <group position={[o,0,0]}>
  <Floor c="#7a6a58"/><Wall c={age===35?'#586070':'#4d5a7a'}/>
  <ChildDesk at={[0,0,0]} rotY={Math.PI} s={1.3} screen={1}/>
  <Sitter at={[0,0.47,-0.72]} face="smile" hair={age===35?'#2b2420':TOWN.HAIR[0]} {...c}/>
  <AiNet2 f={s*30} p={[0.85,1.25,-0.1]} s={0.154}/>
  <RBox w={0.14} h={0.02} d={0.2} r={0.01} at={[-0.5,0.8,0.1]} color="#f4f1ea" shadow={false}/>
  <pointLight position={[0.8,1.4,0.4]} intensity={6} distance={4.5} color="#ffd9a0"/><pointLight position={[-1,1.8,2]} intensity={5} distance={7} color="#ffe6c4"/>
  <hemisphereLight args={['#9aa4c8','#4a4050',1.1]}/><directionalLight position={[1,3,4]} intensity={0.8}/>
</group>;};
const Home:React.FC<{s:number}>=({s})=>{const o=SC_ORG.HOME;return <group position={[o,0,0]}>
  <Floor c="#c9a77c"/><Wall c="#f0e6d2" z={-2.4}/>
  <Kitchen at={[0,0,-2.0]} w={2.6}/>
  <DiningTable at={[0,0,0]} w={1.4} d={0.8} chairs={0}/>
  <Chair at={[0,0,-0.7]}/><Sitter at={[0,0.45,-0.7]} cloth="#2f5a4a" face="flat" s={2.6}/>
  <HouseKey at={[0.2,DINING_TOP+0.01,0.1]} s={1.6}/>
  <RBox w={0.3} h={0.01} d={0.22} r={0.004} at={[-0.25,DINING_TOP,0.05]} color="#f6f2e8" shadow={false} rotY={0.2}/>
  <pointLight position={[0,1.6,1]} intensity={6} distance={5} color="#ffd9a0"/>
  <hemisphereLight args={['#fff4e0','#b09a80',1.1]}/><directionalLight position={[2,4,4]} intensity={1.0} color="#ffcf9a"/>
</group>;};
const Clinic:React.FC<{s:number}>=({s})=>{const o=SC_ORG.CLN;return <group position={[o,0,0]}>
  <Floor c="#dfe6ea"/><Wall c="#cfe0e0"/>
  <ClinicCounter at={[-2.2,0,-1.4]} rotY={0.5} s={1.2}/>
  <DiningTable at={[0,0,-0.2]} w={1.2} d={0.7} chairs={0}/>
  <RBox w={0.8} h={0.5} d={0.05} r={0.02} at={[0,DINING_TOP+0.1,-0.35]} color="#20242c" shadow={false}/>
  <mesh position={[0,DINING_TOP+0.35,-0.322]}><planeGeometry args={[0.72,0.42]}/><meshBasicMaterial color="#cfe9ff"/></mesh>
  <AiNet2 f={s*30} p={[0,DINING_TOP+0.35,-0.2]} s={0.132}/>
  <Chair at={[0,0,1.0]} rotY={Math.PI}/><Sitter at={[0,0.45,1.0]} rotY={Math.PI} cloth="#8bb3c9" hair="#e9e9e9" s={2.6}/>
  <hemisphereLight args={['#ffffff','#b8c4c8',1.1]}/><directionalLight position={[3,6,4]} intensity={1.3}/>
</group>;};
const KitchenOld:React.FC<{s:number}>=({s})=>{const o=SC_ORG.KIT;return <group position={[o,0,0]}>
  <Floor c="#c9a77c"/><Wall c="#f0e6d2" z={-2.4}/>
  <Kitchen at={[0,0,-2.0]} w={2.6}/>
  <Person at={[-0.5,0,-0.6]} rotY={0.25} s={2.6} old cane cloth="#9a7fb0" face="smile"/>
  <HelperBot at={[0.9,0,-0.7]} rotY={-0.3} s={1.1} t={s} happy/>
  <AiNet2 f={s*30} p={[0.9,1.7,-0.7]} s={0.110}/>
  <hemisphereLight args={['#fff4e0','#b09a80',1.1]}/><directionalLight position={[2,4,4]} intensity={1.0} color="#ffcf9a"/>
</group>;};
const Porch:React.FC<{s:number}>=({s})=>{const o=SC_ORG.POR;return <group position={[o,0,0]}>
  <Floor c="#b58a5a"/><mesh position={[0,3,-5]}><planeGeometry args={[40,9]}/><meshBasicMaterial color="#f6b27a"/></mesh>
  <mesh position={[0,0.9,-4.9]}><planeGeometry args={[40,2]}/><meshBasicMaterial color="#d97a5a"/></mesh>
  <Tree at={[-2.6,0,-3.2]} s={1.6} seed={3}/><Tree at={[3,0,-3.8]} s={1.8} seed={5}/>
  <RBox w={5} h={0.06} d={0.08} r={0.02} at={[0,1.0,-1.4]} color="#7a5232" shadow={false}/>
  <Chair at={[-0.55,0,0]}/><Sitter at={[-0.55,0.45,0]} cloth="#c9b27a" hair="#f0eee8" face="smile" s={2.6}/>
  <Chair at={[0.55,0,0]}/><AiNet2 f={s*30} p={[0.55,0.85,0.05]} s={0.154}/>
  <pointLight position={[0.55,1.0,0.8]} intensity={4} distance={3.5} color="#ffd9a0"/>
  <hemisphereLight args={['#ffe2c0','#a07a55',1.3]}/><directionalLight position={[-4,3,4]} intensity={1.6} color="#ffb070"/>
</group>;};
const FinCake:React.FC<{s:number}>=({s})=>{const k=lineAt(s);const dig=k>=81?'85':null;return <group>
  <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[40,40]}/><meshStandardMaterial color="#6a6070" roughness={1}/></mesh>
  <mesh position={[0,3,-3.2]}><planeGeometry args={[14,7]}/><meshStandardMaterial color="#6a6482" roughness={1}/></mesh>
  <RBox w={2.8} h={0.74} d={1.6} r={0.04} at={[0,0,0]} color="#8b5e3c" rough={0.7}/>
  <BirthdayCake at={[0,0.74,0]}>{dig?<NumCandle digits={dig} t={s} color={AGE.WAX[2]}/>:<NumCandle plain t={s} color={AGE.WAX[0]}/>}</BirthdayCake>
  <hemisphereLight args={['#8a88a8','#3a3340',1.5]}/>
  <spotLight position={[0.8,4.6,2.2]} angle={0.55} penumbra={0.9} intensity={95} color="#ffe2b8" target-position={[0,0.9,0]}/>
  <pointLight position={[0,2.0,0.4]} intensity={4} distance={3.5} color="#ffb36b"/>
</group>;};
const covered=(s:number)=>{if(s>=EV_A+0.55&&s<=EV_B-0.55)return true;if(s>=st(8)+0.65&&s<=st(11)-0.75)return true;
  for(const q of PLAN){const a=ST[q.i]-0.2,b=ST[q.i]+DUR[q.i]+0.4;if(s>=a+0.45&&s<=b-0.45)return true;}return false;};
const World:React.FC<{s:number}>=({s})=>{
  if(covered(s))return <color attach="background" args={['#f3efe6']}/>;
  if(s>=S12()){const sc=FL[lineAt(s)].sc;const k=sc0(sc);const age=scAge(sc);
    return <>
      <color attach="background" args={[(k==='RD'||k==='RDW')?'#bfe0f5':k==='POR'?'#f6b27a':'#0e0d14']}/>
      <Rig s={s}/>
      {(k==='RD'||k==='RDW')&&<RulerRoom s={s}/>}
      {k==='BED'&&<Bedroom s={s}/>}{k==='DSK'&&<Desk s={s} age={age}/>}{k==='HOME'&&<Home s={s}/>}
      {k==='CLN'&&<Clinic s={s}/>}{k==='KIT'&&<KitchenOld s={s}/>}{k==='POR'&&<Porch s={s}/>}
      {k==='CLS'&&<Classroom s={s}/>}{k==='TRN'&&<Classroom s={s} org={SC_ORG.TRN} adult/>}{k==='OFC'&&<Office s={s}/>}
      {k==='CAKE'&&<CakeRoom s={s}/>}{k==='FIN'&&<FinCake s={s}/>}
    </>;}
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

const CAPS=[{a:()=>b1,b:()=>b2,t:'10歳　学ぶ意味'},{a:()=>b2,b:()=>b3,t:'25歳　入口の仕事'},{a:()=>b3,b:()=>b3e,t:'65歳　病院と介護'}];
const Caps:React.FC<{s:number}>=({s})=><>{CAPS.map((c,i)=>{const o=fo(s,c.a(),c.b(),0.2,0.2);if(o<=0)return null;
  return <div key={i} style={{position:'absolute',left:70,top:70,opacity:o,fontFamily:SANS,fontWeight:900,fontSize:60,color:'#fff',padding:'8px 22px',background:'rgba(18,20,28,.72)',whiteSpace:'nowrap'}}>{c.t}<div style={{fontSize:22,fontWeight:400,marginTop:6}}>3Dのイメージ</div></div>;})}</>;

// ---- 2D：事実・予測の板（第12行から）----
type St={l:string,v:number,u:string,max?:number,c?:string,sign?:string,t?:string};
type Pn={k:'FACT'|'PRED'|'CONTRA'|'CALC'|'QUIZ',h:string,title:string,sub?:string,st?:St[],bl?:string[],src?:string,note?:string,big?:string,v?:string};
const KC:{[k:string]:string}={FACT:'#2f8f5b',PRED:'#7a5bd0',CONTRA:'#d28a1f',CALC:'#2f6fb5',QUIZ:'#d2552f'};
const KN:{[k:string]:string}={FACT:'FACT',PRED:'予測',CONTRA:'反対側の事実',CALC:'このチャンネルの試算',QUIZ:'クイズ'};
const PANELS:{[k:string]:Pn}={
 birth:{k:'CALC',h:'ミナトの人生の年表（このチャンネルの仮定）',title:'2030年に生まれたミナトの、歳と年',bl:['0歳＝2030年　超知能が生まれた日','10歳＝2040年','18歳＝2048年','25歳＝2055年','2055年より先は「このチャンネルの想像」'],note:'専門家の予想が届くのは、2040〜2050年ごろまで'},
 stanford1:{v:'class',k:'FACT',h:'スタンフォード大学の研究（2024年）',title:'AIの助言をつけた家庭教師の生徒は、単元を身につけた割合が上がった',sub:'家庭教師約900人／生徒約1,800人（3〜8年生の算数）',st:[{l:'助言なし',v:62,u:'%',max:100,c:'#8a93a6'},{l:'AIの助言あり',v:66,u:'%',max:100,c:'#2f8f5b'}],src:'Tutor CoPilot（スタンフォード大学、2024年）'},
 stanford2:{k:'FACT',h:'スタンフォード大学の研究（続き）',title:'評価の低かった家庭教師の生徒ほど、伸びた',st:[{l:'評価の低い先生の生徒の伸び（最大）',v:9,u:'ポイント',max:10,c:'#2f8f5b',sign:'+'},{l:'費用（先生1人・1年）',v:20,u:'ドル',max:40,c:'#2f6fb5',t:'約20ドル'}],src:'Tutor CoPilot（スタンフォード大学、2024年）'},
 mit:{k:'FACT',h:'MITの実験（2025年6月・査読前）',title:'AIで書いた組は、脳波のつながりが一番弱かった',sub:'54人／AIを使う組・検索を使う組・何も使わない組',bl:['脳波のつながり：AIを使った組が一番弱い','自分で書いた文章を正確に引用できない人が多い'],note:'まだ査読前の、小さな実験',src:'Your Brain on ChatGPT（MIT、2025年）'},
 cs:{k:'FACT',h:'Common Sense Media の調査（2025年7月）',title:'13〜17歳のうち、AIの話し相手を使ったことがある人',st:[{l:'13〜17歳',v:72,u:'%',max:100,c:'#2f8f5b'}],note:'3人に1人は、友達との会話と同じか、それ以上に満足と回答',src:'Common Sense Media（2025年7月）'},
 anthropic:{k:'FACT',h:'Anthropicの調査（2025年4月）',title:'大学生のAI利用、約57万件の会話のうち',st:[{l:'答えをそのまま求める使い方',v:47,u:'%',max:100,c:'#d2552f'}],note:'MITの脳波の実験と、同じ向きの話',src:'Anthropic Education Report（2025年4月）'},
 nber:{v:'grad',k:'CONTRA',h:'NBERの論文（2026年9月）',title:'この夏の新卒の失業率は、急には上がっていない',bl:['年上の大卒者や、大学に行っていない若者と比べても、差は出ていない'],src:'NBER Working Paper 35796（2026年9月）'},
 two:{k:'CONTRA',h:'2つの研究は、矛盾していない',title:'「雇用が少ない」と「失業が増えない」の間に、何がある？',bl:['ハーバード：新人・若手の雇用が少ない','NBER：新卒の失業は増えていない','間にあるかもしれない：就職活動をしない／別の道へ行く'],big:'？'},
 harvard:{k:'FACT',h:'ハーバード大学の研究（2026年版）',title:'AI導入会社の雇用の変化（導入から2年後）',sub:'履歴書の記録 約6,500万人分／約28万社',st:[{l:'新人・若手',v:8,u:'%',max:10,c:'#e2554a',sign:'−'},{l:'ベテラン',v:0,u:'%',max:10,c:'#8a93a6',t:'変化なし'}],src:'Hosseini・Lichtinger（ハーバード大学）／会社単位のデータで、個人の追跡ではない'},
 seats:{v:'empty_office',k:'CALC',h:'このチャンネルの試算',title:'約8%を、席の数に直すと',st:[{l:'新人・若手100人の会社',v:8,u:'人',max:10,c:'#e2554a',t:'約8人いない'},{l:'40人の部署',v:3,u:'席',max:10,c:'#e2554a',t:'約3席が空く'}],note:'導入から2年の、最初の数字',src:'ハーバード大学の数字をもとにした試算'},
 amodei:{k:'FACT',h:'ダリオ・アモデイ（Anthropic）2025年5月の発言',title:'入口レベルの事務職の約半分が、5年以内になくなりうる',bl:['失業率は、10〜20%に上がりうる','「ほとんどの人は、これが起きようとしていることを知らない」'],src:'2025年5月の発言（顔写真は、ライセンス確認後に入れる）'},
 counter:{k:'CONTRA',h:'反対側の事実',title:'この夏の新卒の失業率は、急には上がっていない',bl:['この研究が見つけたのは「雇用の少なさ」','失業の急増は、見つかっていない'],src:'NBER（2026年9月）／ハーバード（2026年）'},
 quiz:{k:'QUIZ',h:'クイズ',title:'超知能に、一番影響されにくい歳は？',bl:['A　10歳','B　25歳','C　45歳','D　65歳'],big:'?'},
 answer:{k:'FACT',h:'答え',title:'C　45歳',bl:['今のところの研究では、経験のある人は守られている','ハーバードの研究でも、ベテランに変化は出ていない'],note:'ただし、超知能が研究者をしのぐ段階より前の話。その段階は、まだ誰も測っていない',src:'ハーバード大学の研究（2026年版）'},
 pew:{k:'FACT',h:'ピュー研究所の調査（2025年10月）',title:'アメリカで、仕事でAIを使っている人',st:[{l:'働く人',v:20,u:'%',max:100,c:'#2f8f5b',t:'約5人に1人'}],note:'前の年より増えている',src:'Pew Research Center（2025年10月）'},
 loan:{k:'CALC',h:'このチャンネルの試算',title:'35歳で35年ローンを組むと',st:[{l:'完済する歳',v:70,u:'歳',max:90,c:'#2f6fb5',t:'70歳'}],note:'ローンを組んだ日、超知能がいつ生まれるかを、銀行は知らない'},
 veteran:{k:'FACT',h:'ハーバード大学の研究（2026年版）',title:'ベテランの雇用に、折れ目は出ていない',bl:['想像：歳をとるほど、AIに奪われる','研究：減っているのは、新人と若手だけ'],big:'逆',note:'45歳は、今のところ守られている側',src:'Hosseini・Lichtinger（ハーバード大学）'},
 wef:{k:'FACT',h:'世界経済フォーラムの予測（2025年1月）',title:'2030年までの、仕事の増減',st:[{l:'新しくできる仕事',v:170,u:'百万',max:200,c:'#2f8f5b',t:'約1.7億'},{l:'なくなる仕事',v:92,u:'百万',max:200,c:'#e2554a',t:'約9,200万'},{l:'差し引き',v:78,u:'百万',max:200,c:'#2f6fb5',t:'約＋7,800万'}],note:'働く人の約4割は、必要な技能が変わる',src:'Future of Jobs Report 2025（世界経済フォーラム）'},
 loan2:{k:'CALC',h:'このチャンネルの試算',title:'35歳で35年ローンを組んだ場合の、残りの年数',st:[{l:'45歳のとき',v:25,u:'年',max:35,c:'#2f6fb5',t:'残り約25年'},{l:'55歳のとき',v:15,u:'年',max:35,c:'#2f6fb5',t:'残り約15年'}]},
 aarp:{v:'r2_senior',k:'FACT',h:'AARPの調査（2025年）',title:'50歳以上の働く人（923人）',st:[{l:'AIを使っている',v:16,u:'%',max:50,c:'#2f8f5b'},{l:'会社でAIの研修を受けた',v:10,u:'%',max:50,c:'#8a93a6'},{l:'研修を受けたい',v:47,u:'%',max:50,c:'#d28a1f'}],src:'AARP（2025年2〜3月の調査）'},
 mai:{k:'FACT',h:'マイクロソフトAI部門の実験（2025年6月）',title:'難しい症例304件の、診断の正解率',st:[{l:'AI（最大）',v:85,u:'%',max:100,c:'#2f8f5b'},{l:'医師21人の平均',v:20,u:'%',max:100,c:'#8a93a6'}],src:'MAI-DxO（Microsoft AI、2025年6月）'},
 counter2:{k:'CONTRA',h:'反対側の事実',title:'条件つきの実験',bl:['医師は、同僚にも、本にも、AIにも頼れなかった','実際の病院で使う承認も、まだない'],src:'MAI-DxO（Microsoft AI、2025年6月）'},
 kaigo:{k:'FACT',h:'厚生労働省（第9期介護保険事業計画）',title:'日本の介護職員は、2040年度に',st:[{l:'必要な人数',v:272,u:'万人',max:300,c:'#2f6fb5',t:'約272万人'},{l:'2022年度から増やす人数',v:57,u:'万人',max:300,c:'#e2554a',t:'約＋57万人'}],note:'今75歳の人は、2040年に90歳',src:'厚生労働省'},
 cent:{v:'elder_6874733',k:'FACT',h:'厚生労働省の発表（2026年9月）',title:'日本の100歳以上の人数',st:[{l:'100歳以上',v:107677,u:'人',max:120000,c:'#2f8f5b'}],note:'初めて10万人を超え、56年連続で増えている',src:'厚生労働省（2026年9月）'},
 ny:{v:'elder_7924409',k:'CONTRA',h:'ニューヨーク州の試行（2023年8月）',title:'AIの話し相手ロボットを、800人以上の高齢者に1年間',bl:['州と製造会社の発表：「孤独が95%減った」','1日30回以上、話しかけた人もいた'],note:'注意：州と会社の発表／比べるグループなし',src:'ニューヨーク州高齢者局（2023年8月）'},
 rb1:{k:'CONTRA',h:'反論1',title:'この動画の弱い所',bl:['ハーバードの研究は、会社単位の傾向。一人ひとりの追跡ではない','新卒の失業率は、この夏、急には上がっていない','予想は、外れるかもしれない']},
 rb2:{k:'CONTRA',h:'反論2',title:'実験の限界',bl:['MAI-DxOは、研究の実験','ハーバードのAI家庭教師の実験は、先生を助ける形','MITの実験は、54人','ニューヨークのロボットには、比べる相手がいない']},
 rb3:{k:'CONTRA',h:'反論3',title:'未来の部分は、想像',bl:['ミナトの2055年より先は、今の研究を延ばした、このチャンネルの想像','専門家の予想が届くのは、2040〜2050年ごろまで']},
 sum:{k:'FACT',h:'ミナトの10の歳',title:'歳ごとに、最初に壊れる物',bl:['0歳　比べる相手','10歳　宿題の意味','18歳　4年後の約束','25歳　入口','35歳　転職の梯子','45歳　肩書き','55歳　定年後の道','65歳　診察券','75歳　かかりつけ','85歳　そばにいる人'],note:'形は変わらない：歳ごとに、壊れる物が違う'},
 flip:{k:'FACT',h:'たとえ話を、ひっくり返す',title:'標高は、歳では決まらない',bl:['最初のたとえ：標高＝歳','最後のたとえ：標高＝その歳の人が、どこに立っているか'],big:'↻'},
 tenden:{k:'FACT',h:'東北の言い伝え',title:'津波てんでんこ',bl:['それぞれが、自分の足で、高台へ逃げなさい','標高を選ぶのは、いつも、自分の足'],note:'言い伝え（事実）',src:'東北地方に伝わる教え'},
};
const PLAN=FL.map((f,i)=>f.pn?{i,p:f.pn}:null).filter(Boolean) as {i:number,p:string}[];
const fmtV=(x:number,u:string)=>u==='人'?Math.round(x).toLocaleString():String(Math.round(x));
const Panel:React.FC<{s:number}>=({s})=>{const e=PLAN.find(q=>s>=ST[q.i]-0.2&&s<ST[q.i]+DUR[q.i]+0.5);if(!e)return null;const P=PANELS[e.p];if(!P)return null;
  const a=ST[e.i],b=ST[e.i]+DUR[e.i]+0.4;const o=fo(s,a-0.2,b,0.4,0.4);const kc=KC[P.k];const cnt=ease((s-(a+0.5))/2.2);
  const V=!!P.v;
  const qq=s-(b-3.6);const quizN=e.p==='quiz'&&qq>=0&&qq<3.2?Math.min(3,1+Math.floor(qq)):0;
  return <AbsoluteFill style={{opacity:o,background:'#f3efe6',fontFamily:SANS}}>
    <div style={{position:'absolute',left:'8%',right:'8%',top:'6%',bottom:'25%',background:'#fffdf8',boxShadow:'0 0 0 2px #d8d2c2',padding:V?'34px 610px 34px 56px':'34px 56px'}}>
      {V&&<Sequence from={Math.round((a-0.2)*FPS)} durationInFrames={Math.round((b-a+0.6)*FPS)} layout="none"><div style={{position:'absolute',right:50,top:130,width:520,height:293,overflow:'hidden',background:'#000'}}><OffthreadVideo src={staticFile(`z15/v/${P.v}.mp4`)} muted style={{width:'100%',height:'100%',objectFit:'cover'}}/><div style={{position:'absolute',left:10,bottom:8,fontSize:22,color:'#fff',background:'rgba(0,0,0,.55)',padding:'2px 10px'}}>実写・イメージ</div></div></Sequence>}
      <div style={{display:'flex',alignItems:'center',gap:18}}><div style={{background:kc,color:'#fff',fontWeight:900,fontSize:38,padding:'4px 20px',whiteSpace:'nowrap'}}>{KN[P.k]}</div><div style={{fontSize:38,color:'#4a5060',whiteSpace:'nowrap'}}>{P.h}</div></div>
      <div style={{fontSize:V?(P.title.length>14?50:60):(P.title.length>26?58:72),fontWeight:900,color:'#1d2330',marginTop:20,lineHeight:1.25}}>{P.title}</div>
      {P.sub&&<div style={{fontSize:36,color:'#6a7080',marginTop:10}}>{P.sub}</div>}
      {P.st&&<div style={{marginTop:36,display:'flex',flexDirection:'column',gap:30}}>{P.st.map((r,i)=>{const mx=r.max||100;const w=Math.min(1,(r.v*cnt)/mx);
        return <div key={i} style={{display:'flex',alignItems:'center',gap:22}}>
          <div style={{width:V?340:540,fontSize:V?34:40,color:'#2a2f3a',textAlign:'right'}}>{r.l}</div>
          <div style={{flex:1,height:72,background:'#ece7da'}}><div style={{width:`${w*100}%`,height:'100%',background:r.c||kc}}/></div>
          <div style={{width:V?300:470,fontSize:r.t?(V?44:56):(V?66:84),fontWeight:900,color:r.c||kc,whiteSpace:'nowrap'}}>{r.t?r.t:`${r.sign||''}${fmtV(r.v*cnt,r.u)}${r.u}`}</div></div>;})}</div>}
      {P.bl&&<div style={{marginTop:30,display:'flex',flexDirection:'column',gap:18}}>{P.bl.map((x,i)=>{const k=cl((s-(a+0.5+i*0.9))/0.4);return <div key={i} style={{opacity:k,fontSize:P.bl!.length>5?46:56,fontWeight:700,color:'#2a2f3a'}}>{x}</div>;})}</div>}
      {P.big&&<div style={{position:'absolute',right:70,top:'30%',fontSize:340,fontWeight:900,color:RED,lineHeight:1}}>{e.p==='quiz'&&quizN>0?quizN:P.big}</div>}
      {P.note&&<div style={{position:'absolute',left:56,right:56,bottom:70,fontSize:40,fontWeight:700,color:'#b3261e'}}>{P.note}</div>}
      {P.src&&<div style={{position:'absolute',left:56,right:56,bottom:22,fontSize:28,color:'#6a7080'}}>{P.src}</div>}
    </div></AbsoluteFill>;};
// ---- 2D：歳の定点（左上）と「最初に壊れる物」の帯 ----
const ITEM:{[a:number]:string}={0:'比べる相手',10:'宿題の意味',18:'4年後の約束',25:'入口',35:'転職の梯子',45:'肩書き',55:'定年後の道',65:'診察券',75:'かかりつけ',85:'そばにいる人'};
const YEAR=(a:number)=>2030+a;
const AgeChip:React.FC<{s:number}>=({s})=>{if(s<S12())return null;const i=lineAt(s);const a=ageOfLine(i+1);if(a<0||FL[i].pn)return null;
  return <div style={{position:'absolute',left:60,top:56,fontFamily:SANS,color:'#fff',background:'rgba(18,20,28,.74)',padding:'10px 26px',whiteSpace:'nowrap'}}>
    <div style={{fontSize:56,fontWeight:900}}>ミナト {a}歳</div><div style={{fontSize:24,marginTop:2}}>{YEAR(a)}年（このチャンネルの想像）</div>
    <div style={{display:'flex',gap:6,marginTop:8}}>{AGES.map(x=><div key={x} style={{width:26,height:8,background:x<=a?'#ffd27a':'#555a66'}}/>)}</div></div>;};
const Banner:React.FC<{s:number}>=({s})=>{if(s<S12())return null;const i=lineAt(s);const f=FL[i];if(f.L===null)return null;const o=fo(s,ST[i],ST[i]+DUR[i]+0.3,0.4,0.4);
  return <div style={{position:'absolute',left:0,right:0,top:'7%',textAlign:'center',opacity:o,fontFamily:SANS,fontWeight:900,color:'#fff',textShadow:'0 0 12px #000,0 4px 0 rgba(0,0,0,.7)'}}>
    <div style={{fontSize:50}}>{f.L}歳が最初に壊れる物は</div><div style={{fontSize:110,color:'#ffd27a',marginTop:6}}>「{ITEM[f.L]}」</div></div>;};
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
export const Cine15:React.FC=()=>{const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;const END=C15F_DUR/FPS;
  return <AbsoluteFill style={{background:'#000'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.05}} camera={{fov:38,position:[0,1.6,4],near:0.02,far:200}}><World s={s}/></ThreeCanvas>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 50%, rgba(0,0,0,.55) 100%)'}}/>
    <SoftGrain f={f}/>
    <TextRoot>
      <Caps s={s}/><Panel s={s}/><AgeChip s={s}/><Banner s={s}/>
      <Title1 s={s}/><Evidence s={s}/><Cards4 s={s}/><Doors s={s}/><Assume s={s}/><Tsunami s={s}/>
      <Sub s={s}/>
    </TextRoot>
    <AbsoluteFill style={{background:'#000',opacity:cl(1-s/0.25)}}/>
  </AbsoluteFill>;};
export const C15_CK=[17,27,33,55,70,71,13,20,62,66,72,23].map(i=>ST[i-1]+2.2);
export const Cine15Check:React.FC=()=>{const f=useCurrentFrame();return <Sequence from={-Math.round(C15_CK[f]*FPS)} layout="none"><Cine15/></Sequence>;};
