// 科学と未来・宇宙の部品キット（SciKit）
// 宇宙：惑星・宇宙飛行士・月の地面
// 実験：フラスコ・試験管立て・薬びんと錠剤・電球・実験台・DNAの模型・注射器
// 未来の道具：VRゴーグル・冷凍睡眠のカプセル・ドローン・核融合炉・電池・大きなレバー
// 昔と人生：昔のパソコン・碁盤・風船・お墓
// 決まり（rules 11）: at は底の中心（宙に浮く物は中心）。影は形を決めた影（Shade）。半透明なし（ガラスは白っぽい不透明、中の液は下の部分の色で見せる）。模様は面から3mm手前。文字は3Dに書かない。光は弱め
import React,{useMemo,useEffect} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';
import {Strut} from './InfraKit';
import {PERSON_S} from './LifeKit';

export const SCI={GLASS:'#dfe9ee',GLASS2:'#c7d6de',STEEL:'#b9bfc7',IRON:'#6b727c',DARK:'#2b2e34',WHITE:'#f4f2ec',WOOD:'#c99560',WOOD2:'#8f5f38',RED:'#d9483d',BLUE:'#4f86c6',GREEN:'#5fb36f',YELLOW:'#f2c14e',ORANGE:'#ef8a3a',PINK:'#e88ab0',PURPLE:'#8a6fc0',MOON:'#b8b4ac'};
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const clamp01=(x:number)=>Math.max(0,Math.min(1,x));
const V2=(x:number,y:number)=>new THREE.Vector2(x,y);
const M:React.FC<{c:string,r?:number,m?:number,e?:number,side?:boolean}>=({c,r=0.6,m=0,e=0,side=false})=><meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e?c:'#000000'} emissiveIntensity={e} side={side?THREE.DoubleSide:THREE.FrontSide}/>;
const SK={userData:{allowSink:true}};
const FL={userData:{float:1,allowSink:true}};
const useGeo=<T extends THREE.BufferGeometry>(f:()=>T,deps:any[])=>{const g=useMemo(f,deps);useEffect(()=>()=>g.dispose(),[g]);return g;};
const texCache:{[k:string]:THREE.Texture}={};
const canvasTex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void,rep?:number[])=>{
  if(texCache[key])return texCache[key];const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d')!;draw(g);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);}texCache[key]=t;return t;};
// 輪郭（r,y の点）を回して作る形を、y=cut で上下2つに分ける（下＝液、上＝ガラス）
const splitLathe=(pts:number[][],cut:number)=>{const lo:number[][]=[],hi:number[][]=[];
  for(let i=0;i<pts.length;i++){const p=pts[i];if(p[1]<=cut)lo.push(p);if(p[1]>=cut)hi.push(p);
    if(i<pts.length-1){const q=pts[i+1];if((p[1]-cut)*(q[1]-cut)<0){const u=(cut-p[1])/(q[1]-p[1]);const m=[p[0]+(q[0]-p[0])*u,cut];lo.push(m);hi.unshift(m);}}}
  hi.sort((a,b)=>a[1]-b[1]);return {lo,hi};};

// =====================================================================
// 1) 宇宙
// =====================================================================
// 惑星：しま模様の玉。ring で輪。宙に浮く印つき。at は中心
export const Planet:React.FC<{at?:number[],r?:number,t?:number,ring?:boolean,colors?:string[],tilt?:number}>=({at=[0,1,0],r=0.4,t=0,ring=true,colors=['#e3c08a','#c9925a','#f0dcb0','#b97a4a'],tilt=0.4})=>{
  const tex=canvasTex('planet'+colors.join(''),256,128,g=>{for(let y=0;y<128;y++){const k=Math.sin(y*0.21)+0.6*Math.sin(y*0.53+1)+0.3*Math.sin(y*1.7);g.fillStyle=colors[Math.floor(((k+2)/4)*colors.length)%colors.length];g.fillRect(0,y,256,1);}});
  return <group position={at as any} rotation={[0,0,tilt]} userData={{float:1}}>
    <mesh rotation={[0,t*0.2,0]} {...FL}><sphereGeometry args={[r,48,32]}/><meshStandardMaterial map={tex} roughness={0.7}/></mesh>
    {ring&&<mesh rotation={[Math.PI/2,0,0]} {...FL}><ringGeometry args={[r*1.35,r*1.9,96]}/><meshStandardMaterial color="#d8c6a0" roughness={0.6} side={THREE.DoubleSide}/></mesh>}
  </group>;};

// 宇宙飛行士：白い宇宙服の人（ロボットではない。顔は金色のバイザーで隠れる）。TownKit の Person と同じ大きさ（s=PERSON_S で約1.75m）
export const Astronaut:React.FC<{at?:number[],rotY?:number,s?:number,walk?:number,wave?:number}>=({at=[0,0,0],rotY=0,s=PERSON_S,walk=0,wave=0})=>{
  const sw=Math.sin(walk)*0.35;const LEG=0.24,BODY=0.22,HEAD=0.1;const W='#f2f0ea';
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.26} d={0.22} at={[0,0,0]} h={0.5} round o={0.34}/>
    {[-1,1].map(q=><group key={q} position={[q*0.048,LEG,0]} rotation={[q*sw,0,0]}>
      <mesh position={[0,-LEG/2+0.02,0]} {...SK}><capsuleGeometry args={[0.038,LEG-0.08,6,12]}/><M c={W} r={0.7}/></mesh>
      <RBox w={0.075} h={0.045} d={0.11} r={0.018} at={[0,-LEG,0.012]} color="#c9c6be" shadow={false} sink/>
    </group>)}
    <mesh position={[0,LEG+BODY/2,0]} {...SK}><capsuleGeometry args={[0.085,BODY-0.08,8,16]}/><M c={W} r={0.7}/></mesh>
    <RBox w={0.1} h={0.06} d={0.02} r={0.008} at={[0,LEG+BODY*0.45,0.075]} color="#c9ced6" shadow={false} sink/>
    {[0,1,2].map(i=><mesh key={i} position={[-0.03+i*0.03,LEG+BODY*0.45+0.03,0.097]}><circleGeometry args={[0.008,12]}/><meshBasicMaterial color={[SCI.RED,SCI.BLUE,SCI.GREEN][i]}/></mesh>)}
    <RBox w={0.17} h={0.2} d={0.08} r={0.02} at={[0,LEG+0.03,-0.11]} color="#dedbd2" shadow={false} sink/>
    {[-1,1].map(q=>{const up=q>0?wave*2.4:0;return <group key={q} position={[q*0.1,LEG+BODY-0.02,0]} rotation={[-q*sw*0.7,0,q*(0.15+up)]}>
      <mesh position={[0,-0.085,0]} {...SK}><capsuleGeometry args={[0.032,0.12,6,10]}/><M c={W} r={0.7}/></mesh>
      <mesh position={[0,-0.17,0]} {...SK}><sphereGeometry args={[0.034,12,10]}/><M c="#c9c6be" r={0.7}/></mesh>
    </group>;})}
    <mesh position={[0,LEG+BODY+0.02,0]} {...SK}><cylinderGeometry args={[0.055,0.06,0.04,16]}/><M c="#c9ced6" r={0.5}/></mesh>
    <mesh position={[0,LEG+BODY+0.03+HEAD,0]} {...SK}><sphereGeometry args={[HEAD,32,24]}/><M c={W} r={0.5}/></mesh>
    <mesh position={[0,LEG+BODY+0.03+HEAD+0.005,0.03]} scale={[0.82,0.6,0.8]} {...SK}><sphereGeometry args={[HEAD,32,24]}/><meshStandardMaterial color="#d9a441" roughness={0.15} metalness={0.7}/></mesh>
  </group>;};

// 月の地面：灰色の丸い地面にクレーター（ふちの盛り上がりとくぼみ）。flag で旗（無地）
export const MoonGround:React.FC<{at?:number[],r?:number,flag?:boolean,seed?:number}>=({at=[0,0,0],r=2.2,flag=true,seed=2})=>{
  const tex=canvasTex('moon'+seed,256,256,g=>{g.fillStyle=SCI.MOON;g.fillRect(0,0,256,256);for(let i=0;i<2200;i++){g.fillStyle=rnd(i+seed)>0.5?'rgba(80,78,74,0.18)':'rgba(255,255,250,0.18)';g.fillRect(rnd(i*3)*256,rnd(i*7)*256,2,2);}});
  const C=useMemo(()=>Array.from({length:6},(_,i)=>{const a=rnd(seed*5+i)*6.28,d=(0.25+0.6*rnd(seed*7+i))*r;return {x:Math.cos(a)*d,z:Math.sin(a)*d,cr:0.12+0.25*rnd(seed*11+i)};}),[r,seed]);
  return <group position={at as any}>
    <mesh position={[0,0.04,0]}><cylinderGeometry args={[r,r+0.05,0.08,64]}/><meshStandardMaterial map={tex} roughness={1}/></mesh>
    {C.map((c,i)=><group key={i} position={[c.x,0.08,c.z]}>
      <mesh rotation={[-Math.PI/2,0,0]} {...SK}><torusGeometry args={[c.cr,c.cr*0.18,8,32]}/><meshStandardMaterial map={tex} roughness={1}/></mesh>
      <mesh position={[0,0.003,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[c.cr*0.95,32]}/><meshStandardMaterial color="#9a958c" roughness={1}/></mesh></group>)}
    {flag&&<group position={[r*0.35,0.08,-r*0.3]}><Strut a={[0,-0.02,0]} b={[0,1.2,0]} r={0.012} color={SCI.STEEL}/><Strut a={[0,1.18,0]} b={[0.5,1.18,0]} r={0.008} color={SCI.STEEL}/>
      <mesh position={[0.25,1.0,0]} {...SK}><boxGeometry args={[0.5,0.34,0.006]}/><M c={SCI.WHITE} r={0.8}/></mesh></group>}
  </group>;};

// =====================================================================
// 2) 実験
// =====================================================================
// フラスコ：三角のフラスコ。fill（0〜1）の高さまで色のついた液、上は白っぽいガラス。bubble で泡が上がる
export const Flask:React.FC<{at?:number[],s?:number,fill?:number,color?:string,t?:number,bubble?:boolean}>=({at=[0,0,0],s=1,fill=0.45,color=SCI.GREEN,t=0,bubble=false})=>{
  const P=[[0.001,0],[0.12,0],[0.13,0.012],[0.13,0.02],[0.045,0.19],[0.035,0.21],[0.035,0.28],[0.042,0.29],[0.042,0.3]];
  const cut=0.02+fill*0.17;const sp=splitLathe(P,cut);
  const lo=useGeo(()=>new THREE.LatheGeometry(sp.lo.map(p=>V2(p[0],p[1])),40),[cut]);const hi=useGeo(()=>new THREE.LatheGeometry(sp.hi.map(p=>V2(p[0],p[1])),40),[cut]);
  return <group position={at as any} scale={s}>
    <Shade w={0.3} d={0.3} at={[0,0,0]} h={0.3} round o={0.3}/>
    <mesh geometry={lo} {...SK}><M c={color} r={0.25}/></mesh>
    <mesh geometry={hi} {...SK}><M c={SCI.GLASS} r={0.15} side/></mesh>
    <mesh position={[0,cut+0.001,0]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><circleGeometry args={[sp.lo[sp.lo.length-1][0]*0.98,32]}/><M c={new THREE.Color(color).lerp(new THREE.Color('#ffffff'),0.25).getStyle()} r={0.2}/></mesh>
    {bubble&&[0,1,2,3].map(i=>{const ph=(t*0.7+i/4)%1;return <mesh key={i} position={[Math.sin(i*2)*0.012,0.29+ph*0.12,Math.cos(i*3)*0.012]} scale={1-ph*0.5} {...FL}><sphereGeometry args={[0.012,10,8]}/><M c={new THREE.Color(color).lerp(new THREE.Color('#ffffff'),0.5).getStyle()} r={0.3}/></mesh>;})}
  </group>;};

// 試験管立て：木の台に試験管を並べる。colors の色の液（下）、上は白っぽいガラス
export const TestTubeRack:React.FC<{at?:number[],rotY?:number,colors?:string[],fills?:number[]}>=({at=[0,0,0],rotY=0,colors=[SCI.RED,SCI.BLUE,SCI.GREEN,SCI.YELLOW,SCI.PURPLE],fills=[0.6,0.4,0.75,0.5,0.3]})=>{
  const n=colors.length,gap=0.06,W=n*gap+0.06,R=0.016,TH=0.17;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W*1.1} d={0.14} at={[0,0,0]} h={0.2} o={0.3}/>
    <RBox w={W} h={0.015} d={0.1} r={0.005} at={[0,0,0]} color={SCI.WOOD} shadow={false}/>
    {[-1,1].map(q=><RBox key={q} w={0.015} h={0.11} d={0.08} r={0.004} at={[q*(W/2-0.0075),0.015,0]} color={SCI.WOOD2} shadow={false} sink/>)}
    <RBox w={W} h={0.012} d={0.08} r={0.004} at={[0,0.1,0]} color={SCI.WOOD} shadow={false} sink/>
    {colors.map((c,i)=>{const x=(i-(n-1)/2)*gap;const lf=TH*(fills[i]??0.5);return <group key={i} position={[x,0.016,0]}>
      <mesh position={[0,R,0]} {...SK}><sphereGeometry args={[R,16,10,0,Math.PI*2,Math.PI/2,Math.PI/2]}/><M c={c} r={0.25}/></mesh>
      <mesh position={[0,R+lf/2,0]} {...SK}><cylinderGeometry args={[R,R,lf,16]}/><M c={c} r={0.25}/></mesh>
      <mesh position={[0,R+lf+(TH-lf)/2,0]} {...SK}><cylinderGeometry args={[R,R,TH-lf,16,1,true]}/><M c={SCI.GLASS} r={0.15} side/></mesh>
      <mesh position={[0,R+TH,0]} rotation={[Math.PI/2,0,0]} {...SK}><torusGeometry args={[R+0.002,0.003,6,16]}/><M c={SCI.GLASS2} r={0.2}/></mesh>
    </group>;})}
  </group>;};

// 薬びんと錠剤：だいだい色のびん・白いふた。open でふたが外れて横に置かれ、2色のカプセルが前にこぼれる
export const PillBottle:React.FC<{at?:number[],rotY?:number,open?:boolean,n?:number}>=({at=[0,0,0],rotY=0,open=true,n=7})=>{
  const R=0.045,H=0.11;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.3} d={0.25} at={[0.03,0,0.04]} h={0.15} o={0.28}/>
    <mesh position={[0,H/2,0]}><cylinderGeometry args={[R,R,H,32]}/><M c="#e8892e" r={0.3}/></mesh>
    <mesh position={[0,H*0.45,R+0.003]}><planeGeometry args={[0.06,0.05]}/><M c={SCI.WHITE} r={0.8}/></mesh>
    {open?<mesh position={[0.1,0.012,-0.02]} rotation={[0,0,0]}><cylinderGeometry args={[R+0.004,R+0.004,0.024,32]}/><M c={SCI.WHITE} r={0.5}/></mesh>
      :<mesh position={[0,H+0.012,0]}><cylinderGeometry args={[R+0.004,R+0.004,0.024,32]}/><M c={SCI.WHITE} r={0.5}/></mesh>}
    {open&&Array.from({length:n},(_,i)=>{const x=-0.04+rnd(i*3)*0.14,z=0.06+rnd(i*7)*0.08;const a=rnd(i*11)*3.14;return <group key={i} position={[x,0.009,z]} rotation={[0,a,Math.PI/2]}>
      <mesh position={[0,0.009,0]} {...SK}><capsuleGeometry args={[0.009,0.014,6,10,]}/><M c={i%2?SCI.RED:SCI.BLUE} r={0.3}/></mesh>
      <mesh position={[0,-0.006,0]} {...SK}><cylinderGeometry args={[0.0092,0.0092,0.016,12]}/><M c={SCI.WHITE} r={0.3}/></mesh></group>;})}
  </group>;};

// 電球：小さな台の上の電球（白っぽい不透明なガラス）。on 0〜1 で黄色く光る（光は弱め）
export const LightBulb:React.FC<{at?:number[],s?:number,on?:number,stand?:boolean}>=({at=[0,0,0],s=1,on=1,stand=true})=>{
  const B=stand?0.08:0;const col=new THREE.Color('#e9e6dc').lerp(new THREE.Color('#ffe08a'),on).getStyle();
  const g=useGeo(()=>new THREE.LatheGeometry([[0.03,0],[0.034,0.03],[0.07,0.08],[0.085,0.13],[0.075,0.18],[0.04,0.21],[0.001,0.215]].map(p=>V2(p[0],p[1])),40),[]);
  return <group position={at as any} scale={s}>
    <Shade w={0.25} d={0.25} at={[0,0,0]} h={0.3} round o={0.3}/>
    {stand&&<mesh position={[0,B/2,0]}><cylinderGeometry args={[0.08,0.09,B,32]}/><M c={SCI.DARK} r={0.5}/></mesh>}
    {[0,1,2,3].map(i=><mesh key={i} position={[0,B+0.008+i*0.013,0]} {...SK}><cylinderGeometry args={[0.031,0.031,0.01,24]}/><M c="#b9b2a2" r={0.3} m={0.6}/></mesh>)}
    <mesh geometry={g} position={[0,B+0.05,0]} {...SK}><M c={col} r={0.2} e={0.35*on}/></mesh>
    <Strut a={[-0.012,B+0.07,0]} b={[0,B+0.15,0]} r={0.002} color="#7a6a4a"/><Strut a={[0.012,B+0.07,0]} b={[0,B+0.15,0]} r={0.002} color="#7a6a4a"/>
  </group>;};

// 実験台：黒い天板の台と、上の棚。上面の高さは LAB_TOP
export const LAB_TOP=0.9;
export const LabBench:React.FC<{at?:number[],rotY?:number,w?:number,shelf?:boolean}>=({at=[0,0,0],rotY=0,w=1.8,shelf=true})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.05} d={0.8} at={[0,0,0]} h={0.9} o={0.3}/>
    <RBox w={w-0.04} h={LAB_TOP-0.04} d={0.66} r={0.02} at={[0,0,-0.02]} color="#e6e3dc" shadow={false}/>
    {[-1,0,1].map(q=><mesh key={q} position={[q*(w/3),0.45,0.313]}><planeGeometry args={[w/3-0.06,0.7]}/><M c="#d6d2c8" r={0.7}/></mesh>)}
    <RBox w={w} h={0.04} d={0.72} r={0.01} at={[0,LAB_TOP-0.04,0]} color="#2b2e34" rough={0.4} shadow={false} sink/>
    {shelf&&<group>{[-1,1].map(q=><Strut key={q} a={[q*(w/2-0.05),LAB_TOP,-0.3]} b={[q*(w/2-0.05),LAB_TOP+0.75,-0.3]} r={0.015} color={SCI.STEEL}/>)}
      <RBox w={w-0.04} h={0.025} d={0.22} r={0.006} at={[0,LAB_TOP+0.5,-0.3]} color="#e6e3dc" shadow={false} sink/></group>}
  </group>;

// DNAの模型：台の上の二重らせん（玉と棒）。t でゆっくり回る
export const DNAModel:React.FC<{at?:number[],s?:number,t?:number,h?:number}>=({at=[0,0,0],s=1,t=0,h=0.7})=>{
  const N=18;const C=[SCI.RED,SCI.BLUE,SCI.YELLOW,SCI.GREEN];
  return <group position={at as any} scale={s}>
    <Shade w={0.3} d={0.3} at={[0,0,0]} h={h} round o={0.3}/>
    <mesh position={[0,0.02,0]}><cylinderGeometry args={[0.12,0.14,0.04,32]}/><M c={SCI.DARK} r={0.5}/></mesh>
    <Strut a={[0,0.04,0]} b={[0,0.1+h,0]} r={0.006} color={SCI.STEEL}/>
    <group rotation={[0,t*0.4,0]}>{Array.from({length:N},(_,i)=>{const y=0.1+i/(N-1)*h;const a=i*0.55;const R=0.09;const pa=[Math.cos(a)*R,y,Math.sin(a)*R],pb=[-Math.cos(a)*R,y,-Math.sin(a)*R];
      return <group key={i}><Strut a={pa} b={pb} r={0.006} color={C[i%4]}/>
        <mesh position={pa as any} {...SK}><sphereGeometry args={[0.02,12,10]}/><M c={SCI.BLUE} r={0.4}/></mesh>
        <mesh position={pb as any} {...SK}><sphereGeometry args={[0.02,12,10]}/><M c={SCI.WHITE} r={0.4}/></mesh></group>;})}</group>
  </group>;};

// 注射器：平らに置いた注射器（目盛りは灰色の線、中の液は色で見せる）。fill 0〜1
export const Syringe:React.FC<{at?:number[],rotY?:number,fill?:number,color?:string,s?:number}>=({at=[0,0,0],rotY=0,fill=0.6,color='#7fc4ee',s=1})=>{
  const L=0.12,R=0.012;const lf=L*fill;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.24} d={0.06} at={[0,0,0]} h={0.03} o={0.26}/>
    <group position={[0,R+0.004,0]} rotation={[0,0,Math.PI/2]}>
      <mesh position={[0,-L/2+lf/2,0]} {...SK}><cylinderGeometry args={[R,R,lf,20]}/><M c={color} r={0.25}/></mesh>
      <mesh position={[0,-L/2+lf+(L-lf)/2,0]} {...SK}><cylinderGeometry args={[R,R,L-lf,20,1,true]}/><M c={SCI.GLASS} r={0.15} side/></mesh>
      <mesh position={[0,-L/2+lf+0.004,0]} {...SK}><cylinderGeometry args={[R*0.95,R*0.95,0.008,20]}/><M c={SCI.DARK} r={0.5}/></mesh>
      <mesh position={[0,L/2+0.03,0]} {...SK}><cylinderGeometry args={[0.003,0.003,0.06,8]}/><M c={SCI.STEEL} r={0.4}/></mesh>
      <mesh position={[0,L/2+0.07,0]} {...SK}><cylinderGeometry args={[0.022,0.022,0.004,20]}/><M c={SCI.WHITE} r={0.5}/></mesh>
      <mesh position={[0,-L/2-0.004,0]} {...SK}><boxGeometry args={[0.05,0.006,0.016]}/><M c={SCI.WHITE} r={0.5}/></mesh>
      <mesh position={[0,-L/2-0.02,0]} {...SK}><cylinderGeometry args={[0.004,0.004,0.03,8]}/><M c={SCI.WHITE} r={0.5}/></mesh>
      <mesh position={[0,-L/2-0.04,0]} {...SK}><cylinderGeometry args={[0.012,0.012,0.004,16]}/><M c={SCI.WHITE} r={0.5}/></mesh>
      <mesh position={[0,L/2-0.003,0]} {...SK}><cylinderGeometry args={[R*1.02,R*0.6,0.012,20]}/><M c={SCI.GLASS2} r={0.2}/></mesh>
    </group>
  </group>;};

// =====================================================================
// 3) 未来の道具
// =====================================================================
// VRゴーグル：机に置いたゴーグル（前の面は黒い板、ベルトつき）
export const VRHeadset:React.FC<{at?:number[],rotY?:number,s?:number,color?:string}>=({at=[0,0,0],rotY=0,s=1,color='#f2f0ea'})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.24} d={0.22} at={[0,0,0]} h={0.1} o={0.3}/>
    <RBox w={0.19} h={0.1} d={0.09} r={0.03} at={[0,0.001,0.02]} color={color} rough={0.4} shadow={false}/>
    <RBox w={0.16} h={0.075} d={0.01} r={0.02} at={[0,0.013,0.067]} color="#16181c" rough={0.2} shadow={false} sink/>
    <mesh position={[0,0.07,-0.02]} rotation={[-Math.PI/2,0,0]} {...SK}><torusGeometry args={[0.1,0.012,8,40,Math.PI]}/><M c="#3a3f48" r={0.7}/></mesh>
    {[-1,1].map(q=><mesh key={q} position={[q*0.1,0.05,-0.03]} rotation={[0,0,Math.PI/2]} {...SK}><boxGeometry args={[0.04,0.012,0.09]}/><M c="#3a3f48" r={0.7}/></mesh>)}
  </group>;

// 冷凍睡眠のカプセル：台の上に寝たカプセル。上半分のふた（open で後ろに開く）と、暗い窓（霜の模様）。children はカプセルの中
export const CryoPod:React.FC<{at?:number[],rotY?:number,open?:number,children?:any}>=({at=[0,0,0],rotY=0,open=0,children})=>{
  const L=2.1,R=0.42,Y=0.55;
  const frost=canvasTex('frost',256,96,g=>{g.fillStyle='#1c3450';g.fillRect(0,0,256,96);g.strokeStyle='rgba(220,240,255,0.5)';g.lineWidth=1.5;for(let i=0;i<40;i++){const x=rnd(i)*256,y=rnd(i*3)*96;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++)g.lineTo(x+(rnd(i*7+k)-0.5)*30,y+(rnd(i*11+k)-0.5)*20);g.stroke();}});
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={L*1.05} d={R*2.4} at={[0,0,0]} h={0.8} o={0.32}/>
    <RBox w={L*0.85} h={Y-R*0.6} d={R*1.6} r={0.06} at={[0,0,0]} color="#c9cdd3" shadow={false}/>
    <group position={[0,Y,0]}>
      <mesh rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[R,R,L-2*R*0.8,40,1,true,Math.PI,Math.PI]}/><M c={SCI.WHITE} r={0.4} side/></mesh>
      {[-1,1].map(q=><mesh key={q} position={[q*(L/2-R*0.8),0,0]} rotation={[0,0,-q*Math.PI/2]} scale={[1,0.8,1]} {...SK}><sphereGeometry args={[R,32,16,q>0?Math.PI/2:-Math.PI/2,Math.PI,0,Math.PI/2]}/><M c={SCI.WHITE} r={0.4} side/></mesh>)}
      <mesh position={[0,0.002,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[L-2*R*0.8,R*2-0.02]}/><M c="#9aa3ad" r={0.6}/></mesh>
      <group>{children}</group>
      <group position={[0,0,-R]} rotation={[-open*1.4,0,0]}><group position={[0,0,R]}>
        <mesh rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[R+0.01,R+0.01,L-2*R*0.8,40,1,true,0,Math.PI]}/><M c="#e6e9ee" r={0.35} side/></mesh>
        {[-1,1].map(q=><mesh key={q} position={[q*(L/2-R*0.8),0,0]} rotation={[0,0,-q*Math.PI/2]} scale={[1,0.8,1]} {...SK}><sphereGeometry args={[R+0.01,32,16,q>0?-Math.PI/2:Math.PI/2,Math.PI,0,Math.PI/2]}/><M c="#e6e9ee" r={0.35} side/></mesh>)}
        <mesh position={[0,R+0.013,0]} rotation={[-Math.PI/2,0,0]} {...SK}><planeGeometry args={[L*0.5,R*0.8]}/><meshStandardMaterial map={frost} roughness={0.2}/></mesh>
      </group></group>
    </group>
    <mesh position={[L*0.32,Y-R*0.6-0.12,R*0.8+0.003]}><planeGeometry args={[0.2,0.08]}/><meshBasicMaterial color="#7fd0f0"/></mesh>
  </group>;};

// ドローン：4本の腕と回る羽根（円盤で見せる）。宙に浮く印つき。at は中心、t で羽根が回る
export const Drone:React.FC<{at?:number[],rotY?:number,s?:number,t?:number,color?:string}>=({at=[0,1,0],rotY=0,s=1,t=0,color='#f2f0ea'})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s} userData={{float:1}}>
    <RBox w={0.16} h={0.06} d={0.22} r={0.025} at={[0,-0.03,0]} color={color} shadow={false} sink/>
    <mesh position={[0,-0.03,0.11]} {...FL}><sphereGeometry args={[0.022,14,10]}/><M c="#16181c" r={0.2}/></mesh>
    {[[1,1],[1,-1],[-1,1],[-1,-1]].map(([x,z],i)=><group key={i}>
      <mesh position={[x*0.1,0,z*0.1]} rotation={[0,Math.atan2(x,z),0]} {...FL}><boxGeometry args={[0.018,0.014,0.2]}/><M c="#3a3f48" r={0.6}/></mesh>
      <mesh position={[x*0.17,0.01,z*0.17]} {...FL}><cylinderGeometry args={[0.018,0.018,0.03,14]}/><M c="#3a3f48" r={0.5}/></mesh>
      <group position={[x*0.17,0.03,z*0.17]} rotation={[0,t*20*(i%2?1:-1),0]}><mesh {...FL}><boxGeometry args={[0.16,0.004,0.016]}/><M c="#2b2e34" r={0.5}/></mesh></group>
      <mesh position={[x*0.17,0.028,z*0.17]} rotation={[-Math.PI/2,0,0]} {...FL}><ringGeometry args={[0.078,0.084,32]}/><meshBasicMaterial color="#8a919a"/></mesh>
    </group>)}
    {[-1,1].map(q=><mesh key={'l'+q} position={[q*0.06,-0.075,0]} {...FL}><boxGeometry args={[0.01,0.01,0.18]}/><M c="#3a3f48"/></mesh>)}
  </group>;

// 核融合炉：台の上のドーナツ形の炉。まわりに巻いたコイル、前の窓から桃色の光の輪が見える。t でゆっくり光が流れる
export const Tokamak:React.FC<{at?:number[],s?:number,t?:number,power?:number}>=({at=[0,0,0],s=1,t=0,power=1})=>{
  const R=0.7,r=0.28,Y=0.62;
  return <group position={at as any} scale={s}>
    <Shade w={2.0} d={2.0} at={[0,0,0]} h={1.2} round o={0.3}/>
    <mesh position={[0,0.15,0]}><cylinderGeometry args={[1.0,1.05,0.3,48]}/><M c="#9aa3ad" r={0.5} m={0.3}/></mesh>
    <mesh position={[0,0.32,0]} {...SK}><cylinderGeometry args={[0.3,0.4,0.06,32]}/><M c={SCI.IRON} r={0.4} m={0.4}/></mesh>
    <group position={[0,Y,0]}>
      <mesh rotation={[Math.PI/2,0,0]} {...SK}><torusGeometry args={[R,r,24,64]}/><M c="#c3cad2" r={0.35} m={0.5}/></mesh>
      {Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2;return <mesh key={i} position={[Math.cos(a)*R,0,Math.sin(a)*R]} rotation={[0,-a,0]} {...SK}><torusGeometry args={[r+0.03,0.035,8,24]}/><M c={i%2?'#b07a3a':'#c98a40'} r={0.35} m={0.6}/></mesh>;})}
      <mesh position={[0,0,R+r+0.002]} {...SK}><circleGeometry args={[0.115,32]}/><meshBasicMaterial color={new THREE.Color('#3a2034').lerp(new THREE.Color('#ff8ac8'),0.6+0.4*power*(0.5+0.5*Math.sin(t*2))).getStyle()}/></mesh>
      <mesh position={[0,0,R+r+0.01]} {...SK}><ringGeometry args={[0.12,0.15,32]}/><meshBasicMaterial color={SCI.IRON}/></mesh>
    </group>
    {[0,1,2].map(i=>{const a=i*2.09+0.5;return <Strut key={i} a={[Math.cos(a)*0.95,0.3,Math.sin(a)*0.95]} b={[Math.cos(a)*(R+r*0.6),Y-r*0.6,Math.sin(a)*(R+r*0.6)]} r={0.03} color={SCI.IRON}/>;})}
  </group>;};

// 電池：大きな電池の形（＋の出っ張り）。前の窓に level 0〜1 の残りの量（緑→黄→赤）
export const Battery:React.FC<{at?:number[],rotY?:number,s?:number,level?:number}>=({at=[0,0,0],rotY=0,s=1,level=0.7})=>{
  const R=0.16,H=0.5;const lv=clamp01(level);const col=lv>0.5?SCI.GREEN:lv>0.2?SCI.YELLOW:SCI.RED;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.4} d={0.4} at={[0,0,0]} h={0.6} round o={0.3}/>
    <mesh position={[0,H/2,0]}><cylinderGeometry args={[R,R,H,40]}/><M c="#2b2e34" r={0.4}/></mesh>
    <mesh position={[0,H-0.06,0]} {...SK}><cylinderGeometry args={[R+0.002,R+0.002,0.12,40]}/><M c="#c9a03a" r={0.3} m={0.5}/></mesh>
    <mesh position={[0,H+0.02,0]} {...SK}><cylinderGeometry args={[0.05,0.05,0.04,24]}/><M c={SCI.STEEL} r={0.3} m={0.6}/></mesh>
    <mesh position={[0,0.06+0.3/2,R+0.005]}><planeGeometry args={[0.12,0.3]}/><meshBasicMaterial color="#16181c"/></mesh>
    {Array.from({length:5},(_,i)=>{const on=lv>(i+0.5)/5;return <mesh key={i} position={[0,0.08+i*0.055+0.022,R+0.014]}><planeGeometry args={[0.1,0.042]}/><meshBasicMaterial color={on?col:'#2f343c'}/></mesh>;})}
  </group>;};

// 大きなレバー：しまの台から伸びる棒と赤い玉。pull 0〜1 で手前に倒れる
export const Lever:React.FC<{at?:number[],rotY?:number,pull?:number}>=({at=[0,0,0],rotY=0,pull=0})=>{
  const a=-0.7+1.4*clamp01(pull);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.6} d={0.5} at={[0,0,0]} h={0.4} o={0.32}/>
    <RBox w={0.5} h={0.28} d={0.36} r={0.03} at={[0,0,0]} color="#3a3f48" shadow={false}/>
    <mesh position={[0,0.14,0.183]}><planeGeometry args={[0.44,0.1]}/><meshStandardMaterial map={canvasTex('hazard',128,32,g=>{g.fillStyle=SCI.YELLOW;g.fillRect(0,0,128,32);g.fillStyle='#2b2e34';for(let i=-2;i<10;i++){g.beginPath();g.moveTo(i*16,32);g.lineTo(i*16+8,32);g.lineTo(i*16+24,0);g.lineTo(i*16+16,0);g.fill();}})} roughness={0.6}/></mesh>
    <RBox w={0.12} h={0.02} d={0.26} r={0.006} at={[0,0.28,0]} color="#16181c" shadow={false} sink/>
    <group position={[0,0.29,0]} rotation={[a,0,0]}>
      <mesh position={[0,0.25,0]} {...SK}><cylinderGeometry args={[0.02,0.024,0.5,16]}/><M c={SCI.STEEL} r={0.3} m={0.6}/></mesh>
      <mesh position={[0,0.52,0]} {...SK}><sphereGeometry args={[0.06,24,18]}/><M c={SCI.RED} r={0.3}/></mesh>
      <mesh rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[0.035,0.035,0.1,16]}/><M c={SCI.IRON} r={0.4} m={0.4}/></mesh>
    </group>
  </group>;};

// =====================================================================
// 4) 昔と人生
// =====================================================================
// 昔のパソコン：ベージュの箱形の画面（緑の行）とキーボード
export const OldComputer:React.FC<{at?:number[],rotY?:number,t?:number}>=({at=[0,0,0],rotY=0,t=0})=>{
  const rows=Math.floor((t*3)%8)+1;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.6} d={0.6} at={[0,0,0]} h={0.4} o={0.3}/>
    <RBox w={0.46} h={0.1} d={0.4} r={0.015} at={[0,0,-0.05]} color="#d9cfb8" shadow={false}/>
    <RBox w={0.4} h={0.34} d={0.36} r={0.03} at={[0,0.1,-0.07]} color="#e2d9c3" shadow={false}/>
    <RBox w={0.32} h={0.25} d={0.02} r={0.02} at={[0,0.145,0.105]} color="#2a2e2a" shadow={false} sink/>
    <mesh position={[0,0.27,0.118]}><planeGeometry args={[0.27,0.2]}/><meshBasicMaterial color="#0f2416"/></mesh>
    {Array.from({length:rows},(_,i)=><mesh key={i} position={[-0.11+(i%3===2?0.03:0.06),0.35-i*0.022,0.121]}><planeGeometry args={[i%3===2?0.06:0.12,0.008]}/><meshBasicMaterial color="#5fe08a"/></mesh>)}
    <RBox w={0.4} h={0.03} d={0.14} r={0.008} at={[0,0,0.28]} color="#d9cfb8"/>
    <mesh position={[0,0.031,0.28]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.36,0.11]}/><meshStandardMaterial map={canvasTex('keys',128,40,g=>{g.fillStyle='#cfc5ae';g.fillRect(0,0,128,40);g.fillStyle='#b8ad94';for(let y=0;y<4;y++)for(let x=0;x<14;x++)g.fillRect(3+x*9,3+y*9,7,7);})} roughness={0.7}/></mesh>
  </group>;};

// 碁盤：脚つきの木の盤（線は面から3mm）。黒と白の石を seed の並びで置く
export const GO_TOP=0.18+0.03;
export const GoBoard:React.FC<{at?:number[],rotY?:number,stones?:number,seed?:number}>=({at=[0,0,0],rotY=0,stones=24,seed=3})=>{
  const S=0.45,N=9;const H=0.18;
  const grid=canvasTex('go',256,256,g=>{g.fillStyle='#e0b878';g.fillRect(0,0,256,256);g.strokeStyle='#3a2a1a';g.lineWidth=2;for(let i=0;i<N;i++){const p=16+i*(224/(N-1));g.beginPath();g.moveTo(16,p);g.lineTo(240,p);g.stroke();g.beginPath();g.moveTo(p,16);g.lineTo(p,240);g.stroke();}});
  const P=useMemo(()=>{const used=new Set<number>();const out:{x:number,z:number,b:boolean}[]=[];for(let i=0;out.length<stones&&i<400;i++){const c=Math.floor(rnd(seed*13+i)*N*N);if(used.has(c))continue;used.add(c);
    out.push({x:(c%N-(N-1)/2)*(S*0.875/(N-1)),z:(Math.floor(c/N)-(N-1)/2)*(S*0.875/(N-1)),b:out.length%2===0});}return out;},[stones,seed]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={S*1.15} d={S*1.15} at={[0,0,0]} h={0.25} o={0.32}/>
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><mesh key={i} position={[x*S*0.36,0.05,z*S*0.36]}><cylinderGeometry args={[0.035,0.045,0.1,16]}/><M c={SCI.WOOD2} r={0.6}/></mesh>)}
    <RBox w={S} h={H-0.1+0.03} d={S} r={0.01} at={[0,0.1,0]} color="#d9ae6a" rough={0.5} shadow={false} sink/>
    <mesh position={[0,0.21+0.003,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[S-0.01,S-0.01]}/><meshStandardMaterial map={grid} roughness={0.5}/></mesh>
    {P.map((p,i)=><mesh key={i} position={[p.x,GO_TOP+0.008,p.z]} scale={[1,0.45,1]} {...SK}><sphereGeometry args={[0.02,16,10]}/><M c={p.b?'#1c1e22':'#f4f2ec'} r={0.3}/></mesh>)}
  </group>;};

// 風船：ひもの先を anchor（親の座標）に結ぶ。宙に浮く印つき。t でゆっくり揺れる
export const Balloon:React.FC<{at?:number[],anchor?:number[],color?:string,t?:number,s?:number}>=({at=[0,1.6,0],anchor,color=SCI.RED,t=0,s=1})=>{
  const sw=0.04*Math.sin(t*1.3);const top=[at[0]+sw,at[1],at[2]];const knot=[top[0],top[1]-0.17*s,top[2]];const an=anchor||[at[0],at[1]-0.8,at[2]];
  const g=useGeo(()=>new THREE.LatheGeometry(Array.from({length:16},(_,i)=>{const u=i/15;const a=u*Math.PI;return V2(Math.sin(a)*0.12*(1+0.15*u)+0.0001,-Math.cos(a)*0.15);}),32),[]);
  return <group>
    <group position={top as any} scale={s} userData={{float:1}}><mesh geometry={g} {...FL}><M c={color} r={0.25}/></mesh>
      <mesh position={[0,-0.16,0]} {...FL}><coneGeometry args={[0.015,0.025,10]}/><M c={color} r={0.3}/></mesh></group>
    <Strut a={knot} b={an} r={0.002} color="#e8e4da" seg={5}/>
  </group>;};

// お墓：台の上の角の丸い石。前に花を2つ（文字は彫らない）
export const Tombstone:React.FC<{at?:number[],rotY?:number,flowers?:boolean}>=({at=[0,0,0],rotY=0,flowers=true})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.8} d={0.6} at={[0,0,0]} h={0.9} o={0.3}/>
    <RBox w={0.75} h={0.12} d={0.5} r={0.02} at={[0,0,0]} color="#9a9c9e" shadow={false}/>
    <RBox w={0.5} h={0.12} d={0.3} r={0.02} at={[0,0.12,-0.03]} color="#a6a8aa" shadow={false}/>
    <RBox w={0.36} h={0.55} d={0.16} r={0.05} at={[0,0.24,-0.05]} color="#b3b5b7" rough={0.4} shadow={false}/>
    {flowers&&[-1,1].map(q=><group key={q} position={[q*0.27,0.12,0.12]}>
      <mesh position={[0,0.05,0]}><cylinderGeometry args={[0.03,0.025,0.1,16]}/><M c="#8a8c8e" r={0.4}/></mesh>
      {[0,1,2].map(i=>{const a=i*2.1;return <group key={i}><Strut a={[0,0.09,0]} b={[Math.cos(a)*0.03,0.22,Math.sin(a)*0.03]} r={0.003} color="#5f9b58"/>
        <mesh position={[Math.cos(a)*0.03,0.23,Math.sin(a)*0.03]} {...SK}><sphereGeometry args={[0.018,10,8]}/><M c={[SCI.YELLOW,'#e8e4f0',SCI.PINK][i]} r={0.6}/></mesh></group>;})}
    </group>)}
  </group>;
