// 会社乗っ取りの回：1章の後半〜締めの「場面の割り振り・カメラ・展示室・文字」
// 作りの決まり：場面の切り替えは少なく（同じ部屋の中はカメラが横へ流れる）／説明の札は左上の角／字幕の帯（下）に物や札を重ねない
// 3Dの高さは台の上面（PT）から置く／浮かせる物は userData.float／影は形を決めたぼかし影（Shade）
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill} from 'remotion';
import {RBox,Peg,WallFrame} from './SoftKit';
import {proj3} from './DKit';
import {AiNet} from './AIDesign';
import {SANS,SERIF,RED,INK,GREEN,rnd,V,Shade} from './C10parts';
import {st,en,at,cl,ease,fo} from './cHscript';

export const YEL='#f2c230';export const BLUE='#4f86c6';const VIO='#c9a8ff';const SIR='#ff7a6a';
const nw:React.CSSProperties={whiteSpace:'nowrap'};
type P3=[number,number,number];
const FL=(x:number,y:number,z:number):P3=>[30+x,y,z]; // 夜の会社の見取り図（CineH の F0）

// ================= 場面の割り振り =================
// [始まりの行, 部屋, カメラ始め(位置,見る点), カメラ終わり, 画角, 切り替え(true=カット。false=前の位置から流れる)]
export type Shot={k:string,set:string,c0:[P3,P3],c1:[P3,P3],fov:number,cut:boolean,night:boolean,lead:number};
const SH:Shot[]=[];
const sh=(k:string,set:string,p0:P3,l0:P3,p1:P3,l1:P3,o:{fov?:number,cut?:boolean,night?:boolean,lead?:number}={})=>{SH.push({k,set,c0:[p0,l0],c1:[p1,l1],fov:o.fov??38,cut:!!o.cut,night:!!o.night,lead:o.lead??0.25});};
// 展示室の中の台の場所（x）。部屋ごとに z をずらす
const G2Z=60,G3Z=90,G4Z=120,G5Z=150,G6Z=180;const BX=(i:number)=>i*9;
const bo=(z:number)=>(i:number,dx:number,y:number,dz:number):P3=>[BX(i)+dx,y,z+dz];
const g2=bo(G2Z),g3=bo(G3Z),g4=bo(G4Z),g5=bo(G5Z),g6=bo(G6Z);
export const END_POSE:[P3,P3,number]=[FL(0.2,6.0,6.6),FL(0.2,0,0.3),40];
// ---- 1章の後半（見取り図とロビー）
sh('a1','F',FL(2.9,1.9,1.6),FL(2.0,0.25,-1.1),FL(2.6,1.5,1.1),FL(2.0,0.25,-1.2),{night:true,lead:0.6});
sh('a6','F',FL(1.0,1.7,3.9),FL(1.75,0.3,1.3),FL(1.3,1.3,3.4),FL(1.75,0.3,1.35),{night:true});
sh('a9','F',FL(0,5.0,4.6),FL(0,0,-0.8),FL(0.3,6.0,5.4),FL(0,0,-0.9),{night:true,fov:42});
sh('a12','L',[-0.75,1.55,1.5],[-0.7,1.08,-0.6],[-0.6,1.45,1.15],[-0.6,1.08,-0.6],{night:true,cut:true,lead:0.5});
// ---- 2章（展示室）
sh('b1','G2',g2(0,-0.9,1.5,4.6),g2(0,-0.3,0.75,-0.3),g2(0,-0.2,1.25,3.5),g2(0,-0.35,0.7,-0.3),{cut:true,lead:1.2});
sh('b7','G2',g2(1,0.2,2.5,4.2),g2(1,0,0.35,0.1),g2(1,-0.2,2.2,3.7),g2(1,0,0.35,0.1));
sh('b13','G2',g2(2,-0.6,1.5,5.3),g2(2,0,0.5,0),g2(2,0.7,1.35,4.9),g2(2,0.4,0.5,0),{fov:40});
sh('b20','G2',g2(3,-0.6,1.9,6.6),g2(3,0,1.0,0),g2(3,0.5,1.7,6.0),g2(3,0.2,1.0,0),{fov:40});
sh('b24','G2',g2(4,0.6,1.6,4.4),g2(4,-0.5,1.15,0),g2(4,0.3,1.5,3.9),g2(4,-0.5,1.15,0));
sh('b36','G2',g2(5,0.3,1.7,4.3),g2(5,0,0.8,-0.5),g2(5,-0.2,1.5,3.8),g2(5,0,0.8,-0.5));
sh('b40','G2',g2(6,-0.4,1.9,4.9),g2(6,0,0.5,0),g2(6,0.4,1.7,4.5),g2(6,0.15,0.5,0),{fov:40});
sh('b48','G2',g2(7,0.5,1.5,4.2),g2(7,-0.2,0.8,0),g2(7,0.2,1.35,3.7),g2(7,-0.2,0.8,0));
// ---- 3章
sh('c1','G3',g3(0,0.7,1.7,5.2),g3(0,-0.4,1.1,-0.4),g3(0,0.3,1.6,4.6),g3(0,-0.4,1.1,-0.4),{cut:true,lead:1.2});
sh('c6','G3',g3(1,-0.5,1.9,6.0),g3(1,0,0.75,0),g3(1,0.4,1.7,5.5),g3(1,0,0.75,0),{fov:40});
sh('c9','G3',g3(2,0.5,2.3,5.2),g3(2,-0.3,0.5,0),g3(2,-0.2,2.0,4.7),g3(2,-0.3,0.5,0));
sh('c19','G3',g3(3,0.4,2.2,5.2),g3(3,-0.3,0.5,0),g3(3,-0.1,1.9,4.7),g3(3,-0.3,0.5,0));
// ---- 4章
sh('d1','G4',g4(0,0.6,1.7,5.0),g4(0,-0.5,1.0,-0.2),g4(0,0.2,1.6,4.5),g4(0,-0.5,1.0,-0.2),{cut:true,lead:1.2});
sh('d7','G4',g4(1,0.6,1.7,5.0),g4(1,-0.4,0.9,0),g4(1,0.2,1.55,4.5),g4(1,-0.4,0.9,0));
sh('d10','G4',g4(2,-0.5,1.7,5.6),g4(2,-1.0,1.25,0),g4(2,-0.8,1.65,5.1),g4(2,-1.0,1.25,0));
sh('d14','G4',g4(3,0.5,2.0,5.2),g4(3,-0.3,0.6,0),g4(3,0,1.8,4.7),g4(3,-0.3,0.6,0));
// ---- 5章（予想：夜）
sh('p1','G5',g5(0,-2.8,1.6,5.4),g5(0,-2.4,0.5,0),g5(0,3.3,1.5,5.2),g5(0,3.1,0.5,0),{night:true,cut:true,lead:1.2,fov:42});
sh('p6','F',FL(0.4,3.6,4.2),FL(0,0.1,-0.9),FL(0,4.8,5.0),FL(0,0,-0.9),{night:true,cut:true,fov:42});
sh('p9','G5',g5(2,-0.8,3.6,7.0),g5(2,0,0.4,-0.6),g5(2,0.8,3.0,6.2),g5(2,0,0.4,-0.6),{night:true,cut:true,fov:42});
sh('p14','G5',g5(4,0.6,1.8,5.4),g5(4,0,0.8,-0.3),g5(4,-0.3,1.6,4.8),g5(4,0,0.8,-0.3),{night:true,cut:true});
sh('p18','L',[0.9,1.36,0.25],[0.62,1.27,-0.55],[0.82,1.34,0.05],[0.62,1.26,-0.55],{night:true,cut:true,fov:30,lead:0.6});
sh('p20','L',[-0.5,1.75,2.9],[0,1.15,-0.6],[-0.8,1.65,2.4],[-0.05,1.15,-0.6],{cut:true,fov:42,lead:0.3});
sh('p26','L',[-0.9,1.5,1.2],[-0.2,1.15,-0.6],[-0.6,1.42,0.9],[-0.2,1.15,-0.6],{fov:38});
// ---- 6章・締め
sh('r1','G6',g6(0,-0.5,1.7,5.6),g6(0,0,0.85,0),g6(0,0.4,1.55,5.0),g6(0,0,0.85,0),{cut:true,lead:1.0});
sh('r7','G6',g6(1,-0.4,1.8,5.6),g6(1,0,0.7,0),g6(1,0.3,1.6,5.0),g6(1,0,0.7,0));
sh('e1','L',[0.2,1.55,1.5],[-0.1,1.12,-0.55],[0,1.45,1.0],[-0.1,1.1,-0.55],{night:true,cut:true,lead:1.2});
sh('e3','F',FL(1.75,1.05,3.5),FL(2.2,0.47,1.4),FL(1.95,0.98,3.1),FL(2.2,0.47,1.4),{night:true,cut:true,fov:34});
sh('e5','L',[-0.3,1.6,2.3],[0,1.25,-1],[0,1.55,2.0],[0,1.25,-1],{night:true,cut:true,fov:44});
sh('e9','L',[0.5,1.6,2.4],[0.2,1.25,-0.8],[0.2,1.55,2.0],[0.1,1.25,-0.8],{cut:true,fov:42,lead:0.5});
sh('e13','L',[-0.5,1.5,1.5],[-0.72,1.27,-0.62],[-0.62,1.4,0.75],[-0.72,1.27,-0.62],{night:true,cut:true,fov:34,lead:1.5});
const A=(i:number)=>st(SH[i].k)-SH[i].lead;
export const X0=()=>A(0);
export const shotIx=(s:number)=>{if(s<A(0))return -1;let i=0;while(i<SH.length-1&&s>=A(i+1))i++;return i;};
export const shotAt=(s:number):Shot|null=>{const i=shotIx(s);return i<0?null:SH[i];};
const mix=(a:P3,b:P3,k:number):P3=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
const GLIDE=1.8;
export const pose2=(s:number):{pos:THREE.Vector3,look:THREE.Vector3,fov:number}=>{const i=Math.max(0,shotIx(s));const S=SH[i];const a=A(i),b=i<SH.length-1?A(i+1):a+40;
  const u=cl((s-a)/(b-a));const k=u*u*(3-2*u);let pos=mix(S.c0[0],S.c1[0],k),look=mix(S.c0[1],S.c1[1],k),fov=S.fov;
  const prev:[P3,P3,number]|null=i===0?END_POSE:(!S.cut?[SH[i-1].c1[0],SH[i-1].c1[1],SH[i-1].fov]:null);
  if(prev&&s<a+GLIDE){const g=ease((s-a)/GLIDE);pos=mix(prev[0],pos,g);look=mix(prev[1],look,g);fov=prev[2]+(fov-prev[2])*g;}
  return {pos:new THREE.Vector3(...pos),look:new THREE.Vector3(...look),fov};};
const scr2=(s:number,p:P3)=>{const c=pose2(s);return proj3(c.pos.toArray(),c.look.toArray(),c.fov,p);};
export const where2=(s:number):'F'|'L'|'X'|null=>{const S=shotAt(s);return !S?null:S.set==='F'?'F':S.set==='L'?'L':'X';};
export const night2=(s:number)=>!!shotAt(s)?.night;

// ================= 3Dの部品 =================
const PT=0.12; // 台の上面
const FLT={float:true};const AS={allowSink:true};
const Plinth:React.FC<{p:P3,w:number,d:number,c?:string}>=({p,w,d,c='#efe9dd'})=><group><Shade at={[p[0],0,p[2]]} w={w+0.5} d={d+0.5} o={0.3}/><RBox w={w} h={PT} d={d} r={0.02} at={[p[0],0,p[2]]} color={c}/></group>;
const Orb:React.FC<{p:P3,s:number,sc?:number,col?:string,n?:number,power?:number,dead?:number}>=({p,s,sc=0.2,col,n=90,power=1,dead=0})=><group position={p} userData={FLT}><AiNet f={s*55} p={[0,0,0]} s={sc} n={n} power={power} dead={dead} {...(col?{col}:{})}/></group>;
const Cube:React.FC<{p:P3,a:number,c:string,k?:number}>=({p,a,c,k=1})=>k<=0.01?null:<mesh position={[p[0],p[1]+a/2*k,p[2]]} scale={k}><boxGeometry args={[a,a,a]}/><meshStandardMaterial color={c} roughness={0.6}/></mesh>;
const lerpC=(a:string,b:string,k:number)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),cl(k)).getHexString();
const Rack:React.FC<{p:P3,s:number,h?:number,seed?:number}>=({p,s,h=1.1,seed=0})=><group><Shade at={[p[0],p[1],p[2]]} w={0.46} d={0.7} o={0.4}/><RBox w={0.4} h={h} d={0.5} r={0.012} at={p} color={'#232832'}/>
  {[0,1,2,3,4].map(j=><mesh key={j} position={[p[0]-0.1,p[1]+0.2+j*0.17,p[2]+0.256]}><planeGeometry args={[0.05,0.018]}/><meshBasicMaterial color={rnd(seed*7+j+Math.floor(s*2))>0.5?'#36d27a':'#1b5e3a'} toneMapped={false}/></mesh>)}</group>;
// 部屋（展示室）：床・奥の壁・巾木
const Room:React.FC<{z:number,n:number,night:boolean}>=({z,n,night})=>{const w=n*9+30,cx=(n-1)*4.5;
  return <group>
    <mesh rotation={[-Math.PI/2,0,0]} position={[cx,0,z+6]}><planeGeometry args={[w,40]}/><meshStandardMaterial color={night?'#3a4256':'#d9cbb2'} roughness={1}/></mesh>
    <mesh position={[cx,2.5,z-2.8]}><boxGeometry args={[w,5,0.1]}/><meshStandardMaterial color={night?'#1b2444':'#3b4a69'} roughness={1}/></mesh>
    <mesh position={[cx,0.09,z-2.72]}><boxGeometry args={[w,0.18,0.06]}/><meshStandardMaterial color={night?'#2a3145':'#e9e2d3'} roughness={0.8}/></mesh>
  </group>;};
const Lights:React.FC<{night:boolean}>=({night})=><>
  <color attach="background" args={[night?'#111830':'#3b4a69']}/>
  <hemisphereLight args={['#fff6ea','#b89c7c',night?0.8:1.1]}/><ambientLight intensity={night?0.2:0.22}/>
  <directionalLight position={[3,8,6]} intensity={night?0.5:1.35} color={night?'#9fb4e8':'#ffffff'}/></>;

// ---------- 2章の展示 ----------
const ORDER63=Array.from({length:63},(_,i)=>i).sort((a,b)=>rnd(a*3.1+1)-rnd(b*3.1+1));const RANK63:number[]=[];ORDER63.forEach((v,i)=>{RANK63[v]=i;});
const stepIdx=(s:number)=>{if(s<st('b21'))return 0;if(s<st('b22')-0.3){const u=cl((s-st('b21'))/(en('b21')-st('b21')-0.3));return 22*ease(u)*(s>en('b21')+0.6?1-ease((s-en('b21')-0.6)/0.6):1);}
  return 32*ease((s-st('b22'))/(at('b22','最後')-st('b22')+1.4));};
const rulerX=(s:number)=>{const m16=-2.5,m8=2.2;if(s<st('b17'))return m16;if(s<st('b18'))return m16+(0.3-m16)*ease((s-st('b17'))/(en('b17')-st('b17')));
  if(s<st('b19'))return 0.3+(m8-0.3)*ease((s-st('b18')-0.3)/2.2);return m8+(3.55-m8)*ease((s-st('b19'))/1.6);};
const G2:React.FC<{s:number}>=({s})=>{const z=G2Z;const B=(i:number,x:number,y:number,dz:number):P3=>[BX(i)+x,y,z+dz];
  const i=shotIx(s);const near=(b:number)=>Math.abs((pose2(s).look.x)/9-b)<1.6;void i;
  return <group><Room z={z} n={8} night={false}/>
    {/* 1 番付：表彰台 */}
    {near(0)&&<group><Plinth p={B(0,0,0,0)} w={3.2} d={1.6}/>
      <RBox w={0.5} h={0.5} d={0.5} r={0.02} at={B(0,0,PT,0)} color={'#f2c230'}/><RBox w={0.5} h={0.34} d={0.5} r={0.02} at={B(0,-0.5,PT,0)} color={'#cfd5df'}/><RBox w={0.5} h={0.22} d={0.5} r={0.02} at={B(0,0.5,PT,0)} color={'#c98a5a'}/>
      <Peg at={B(0,-0.5,PT+0.34,0)} s={1.3} color={'#6c8fb8'}/><Peg at={B(0,0.5,PT+0.22,0)} s={1.3} color={'#c9714f'}/>
      {(()=>{const k=ease((s-at('b5','XBOW'))/0.9);return k<=0?<Peg at={B(0,0,PT+0.5,0)} s={1.3} color={'#8ab07a'}/>:<group><Peg at={B(0,-1.25,PT,0.35)} s={1.3} color={'#8ab07a'}/><Orb p={B(0,0,PT+0.5+0.34+(1-k)*1.2,0)} s={s} sc={0.2}/></group>;})()}
      {s>st('b4')-0.2&&Array.from({length:18},(_,j)=>{const r=Math.floor(j/9),c=j%9;const k=ease((s-st('b4')-j*0.05)/0.4);return k<=0?null:<Peg key={j} at={B(0,-2.8+c*0.7+(r?0.35:0),0,-1.5-r*0.45)} s={1.25*k} color={['#e9e4d8','#6c8fb8','#c9714f','#8ab07a','#d8c26a'][j%5]}/>;})}
    </group>}
    {/* 2 国の大会：63個の箱 */}
    {near(1)&&<group><Plinth p={B(1,0,0,0.1)} w={4.2} d={2.8}/>
      {Array.from({length:63},(_,j)=>{const c=j%9,r=Math.floor(j/9);const pop=ease((s-st('b7')-0.3-j*0.02)/0.3);const fd=RANK63[j]<54?cl((s-at('b9','54')+0.6-RANK63[j]*0.03)/0.25):0;const fx=RANK63[j]<43?cl((s-at('b9','43')+0.4-RANK63[j]*0.03)/0.25):0;
        return <Cube key={j} p={B(1,(c-4)*0.26,PT,(r-3)*0.26-0.15)} a={0.16} k={pop} c={lerpC(lerpC('#7b8494',YEL,fd),'#36d27a',fx)}/>;})}
      {Array.from({length:18},(_,j)=><Cube key={j} p={B(1,(j-8.5)*0.135,PT,1.15)} a={0.1} k={ease((s-at('b12','18個')+0.8-j*0.05)/0.3)} c={'#f08a3c'}/>)}
      <Orb p={B(1,-1.7,PT+0.8,-0.4)} s={s} sc={0.2}/>
    </group>}
    {/* 3 物差し */}
    {near(2)&&<group><Plinth p={B(2,0,0,0)} w={7.4} d={1.3}/>
      <RBox w={6} h={0.06} d={0.7} r={0.01} at={B(2,0,PT,0)} color={'#ead9b5'}/>
      {Array.from({length:25},(_,j)=><mesh key={j} position={B(2,-2.88+j*0.24,PT+0.062,0.2-(j%4===0?0.08:0))}><boxGeometry args={[0.02,0.004,j%4===0?0.3:0.14]}/><meshStandardMaterial color={'#5b4a2e'}/></mesh>)}
      {(()=>{const x=rulerX(s);return <group userData={FLT}><mesh position={B(2,x,PT+0.06+0.14,0)}><cylinderGeometry args={[0.012,0.012,0.28,8]}/><meshStandardMaterial color={'#c0392b'}/></mesh><Orb p={B(2,x,PT+0.06+0.5,0)} s={s} sc={0.2} n={80}/></group>;})()}
    </group>}
    {/* 4 32段の階段 */}
    {near(3)&&<group><Plinth p={B(3,0,0,0)} w={6.2} d={1.5}/>
      {Array.from({length:32},(_,j)=><RBox key={j} w={0.165} h={(j+1)*0.05} d={0.7} r={0.004} at={B(3,-2.56+j*0.165,PT,0)} color={j===21?'#b9c3d6':j%2?'#e8e1d2':'#ddd5c4'}/>)}
      <group userData={AS}><mesh position={B(3,2.555,PT+1.6+0.25,0)}><cylinderGeometry args={[0.012,0.012,0.5,8]}/><meshStandardMaterial color={'#6b7280'}/></mesh><mesh position={B(3,2.44,PT+1.6+0.42,0)}><boxGeometry args={[0.22,0.14,0.01]}/><meshStandardMaterial color={'#d9423b'}/></mesh></group>
      {(()=>{const f=stepIdx(s);const j=Math.min(31,Math.max(0,Math.round(f)-1));const x=f<=0?-2.85:-2.56+j*0.165;const y=f<=0?PT:PT+(j+1)*0.05;return <Orb p={B(3,x,y+0.24+Math.abs(Math.sin(f*Math.PI))*0.05,0)} s={s} sc={0.13} n={70}/>;})()}
    </group>}
    {/* 5 公開されなかったAI：鍵のかかったガラスの箱 */}
    {near(4)&&<group><Plinth p={B(4,-0.5,0,0)} w={2.4} d={1.6}/>
      <RBox w={0.7} h={0.7} d={0.7} r={0.02} at={B(4,-0.5,PT,0)} color={'#e3ddd0'}/>
      <Orb p={B(4,-0.5,PT+0.7+0.36,0)} s={s} sc={0.2} col={VIO}/>
      {[[-0.31,-0.31],[0.31,-0.31],[-0.31,0.31],[0.31,0.31]].map(([x,dz],j)=><mesh key={j} position={B(4,-0.5+x,PT+0.7+0.36,dz)}><boxGeometry args={[0.02,0.72,0.02]}/><meshStandardMaterial color={'#c9ccd2'} metalness={0.5} roughness={0.4}/></mesh>)}
      <RBox w={0.66} h={0.02} d={0.66} r={0.005} at={B(4,-0.5,PT+0.7+0.72,0)} color={'#c9ccd2'}/>
      <mesh userData={{lintSkip:true}} position={B(4,-0.5,PT+0.7+0.36,0)}><boxGeometry args={[0.62,0.7,0.62]}/><meshStandardMaterial color="#b9c7d4" transparent opacity={0.12} roughness={0.05} depthWrite={false}/></mesh>
      <group userData={AS}><mesh position={B(4,-0.5,PT+0.7+0.3,0.345)}><boxGeometry args={[0.13,0.11,0.04]}/><meshStandardMaterial color={'#d9a93a'} metalness={0.6} roughness={0.35}/></mesh><mesh position={B(4,-0.5,PT+0.7+0.37,0.345)}><torusGeometry args={[0.04,0.012,10,24,Math.PI]}/><meshStandardMaterial color={'#9aa0a8'} metalness={0.8} roughness={0.3}/></mesh></group>
    </group>}
    {/* 6 寝室：寝ている間に */}
    {near(5)&&(()=>{const m=ease((s-at('b37','朝'))/1.4);const done=s>at('b37','朝')+0.6;return <group><Plinth p={B(5,0,0,-0.2)} w={3.8} d={2.2} c={'#c9b79c'}/>
      <RBox w={1.9} h={0.25} d={0.95} r={0.02} at={B(5,-0.6,PT,-0.4)} color={'#8a6f55'}/><RBox w={1.85} h={0.14} d={0.9} r={0.03} at={B(5,-0.6,PT+0.25,-0.4)} color={'#f4f1ea'}/>
      <RBox w={0.4} h={0.08} d={0.6} r={0.03} at={B(5,-1.3,PT+0.39,-0.4)} color={'#ffffff'}/><RBox w={0.3} h={0.15} d={0.42} r={0.07} at={B(5,-1.03,PT+0.39,-0.4)} color={'#8ab07a'}/><RBox w={1.25} h={0.1} d={0.92} r={0.04} at={B(5,-0.3,PT+0.39,-0.4)} color={'#6c8fb8'}/><RBox w={1.15} h={0.1} d={0.46} r={0.05} at={B(5,-0.35,PT+0.39+0.06,-0.4)} color={'#6c8fb8'}/>
      <group userData={AS}><mesh position={B(5,-1.27,PT+0.47+0.08,-0.4)}><sphereGeometry args={[0.11,24,16]}/><meshStandardMaterial color={'#f3d2b3'} roughness={0.7}/></mesh><mesh position={B(5,-1.31,PT+0.47+0.1,-0.4)} scale={[1.05,0.95,1.05]}><sphereGeometry args={[0.11,24,16,0,Math.PI*2,0,Math.PI*0.5]}/><meshStandardMaterial color={'#2a2018'} roughness={0.9}/></mesh></group>
      <Shade at={B(5,1.15,PT,-0.3)} w={0.9} d={0.6} o={0.3}/><RBox w={0.7} h={0.45} d={0.45} r={0.02} at={B(5,1.15,PT,-0.3)} color={'#b98a5a'}/>
      <RBox w={0.32} h={0.015} d={0.22} r={0.004} at={B(5,1.15,PT+0.45,-0.25)} color={'#9aa0a8'}/>
      <mesh userData={AS} position={B(5,1.15,PT+0.465+0.1,-0.37)} rotation={[-0.15,0,0]}><boxGeometry args={[0.32,0.2,0.012]}/><meshStandardMaterial color={'#11151c'} emissive={done?'#36d27a':'#4f86c6'} emissiveIntensity={done?0.9:0.35}/></mesh>
      <Orb p={B(5,1.15,PT+1.15,-0.3)} s={s} sc={0.13} n={70}/>
      <RBox w={1.9} h={1.3} d={0.06} r={0.02} at={B(5,0,1.3,-2.72)} color={'#e9e2d3'}/>
      <mesh position={B(5,0,1.95,-2.72)}><planeGeometry args={[1.74,1.14]}/><meshBasicMaterial color={lerpC('#0d1730','#ffd9a0',m)} toneMapped={false}/></mesh>
      <RBox w={0.05} h={1.14} d={0.03} r={0.01} at={B(5,0,1.38,-2.67)} color={'#e9e2d3'}/>
      {s>st('b39')+0.3&&<group userData={FLT} position={B(5,1.15,PT+0.45+0.012+0.05*(1-ease((s-st('b39')-0.3)/0.6)),0.02)} rotation={[Math.PI/2,0,0.4]}><mesh><torusGeometry args={[0.03,0.009,8,20]}/><meshStandardMaterial color={'#d9a93a'} metalness={0.7} roughness={0.3}/></mesh><mesh position={[0.075,0,0]}><boxGeometry args={[0.1,0.014,0.01]}/><meshStandardMaterial color={'#d9a93a'} metalness={0.7} roughness={0.3}/></mesh></group>}
    </group>;})()}
    {/* 7 囲いの外へ：メールと公園 */}
    {near(6)&&(()=>{const m=cl((s-at('b43','本当に'))/1.6);const got=m>=1;const ex=-0.75+(1.75+0.75)*m,ey=PT+0.55+Math.sin(m*Math.PI)*0.7;return <group><Plinth p={B(6,0,0,0)} w={5.6} d={2.3}/>
      {[[-1.5,-0.65,1.36,0.06],[-1.5,0.65,1.36,0.06],[-2.15,0,0.06,1.3],[-0.85,0,0.06,1.3]].map(([x,dz,w,d],j)=><RBox key={j} w={w} h={0.5} d={d} r={0.01} at={B(6,x,PT,dz)} color={'#8fb3d9'}/>)}
      <Orb p={B(6,-1.5,PT+0.42,0)} s={s} sc={0.16} col={VIO}/>
      <mesh position={B(6,-0.3,PT+0.006,0)}><boxGeometry args={[1.0,0.008,0.02]}/><meshStandardMaterial color={'#59606b'}/></mesh>
      <RBox w={1.9} h={0.02} d={1.6} r={0.01} at={B(6,1.75,PT,0)} color={'#8fbf7a'}/>
      <RBox w={0.9} h={0.16} d={0.26} r={0.02} at={B(6,1.75,PT+0.02,-0.2)} color={'#9a744f'}/><Peg at={B(6,1.6,PT+0.18,-0.2)} s={1.3} color={'#e9e4d8'}/>
      <group userData={AS}><mesh position={B(6,2.45,PT+0.02+0.25,-0.5)}><cylinderGeometry args={[0.05,0.06,0.5,10]}/><meshStandardMaterial color={'#7a5a3c'}/></mesh><mesh position={B(6,2.45,PT+0.02+0.7,-0.5)}><sphereGeometry args={[0.32,20,14]}/><meshStandardMaterial color={'#5f9a55'} roughness={0.9}/></mesh></group>
      <mesh userData={FLT} position={B(6,1.78,PT+0.18+0.36,-0.08)} rotation={[0,0.4,0]}><boxGeometry args={[0.1,0.05,0.08]}/><meshStandardMaterial color={'#e8c36a'}/></mesh>
      {m>0&&<mesh userData={FLT} position={got?B(6,2.0,PT+0.185+0.01,-0.2):B(6,ex,ey,0.1)} rotation={[got?0:0.4,0.3,0]}><boxGeometry args={[0.2,0.014,0.13]}/><meshStandardMaterial color={'#ffffff'} emissive={'#ffffff'} emissiveIntensity={0.25}/></mesh>}
      {s>at('b46','書き込んで')-1.2&&[0,1,2].map(j=>{const k=ease((s-at('b46','書き込んで')+1.2-j*0.3)/0.4);return k<=0?null:<mesh key={j} userData={FLT} position={B(6,-0.75+j*0.42,PT+0.85+j*0.06,-0.95)} scale={k}><boxGeometry args={[0.34,0.24,0.012]}/><meshStandardMaterial color={'#fffdf5'} emissive={'#ff6a5a'} emissiveIntensity={0.25}/>{[0.06,0.01,-0.04].map((y,i)=><mesh key={i} position={[i===2?-0.04:0,y,0.008]}><boxGeometry args={[i===2?0.18:0.26,0.022,0.002]}/><meshBasicMaterial color={i===0?'#d9423b':'#6b7280'}/></mesh>)}</mesh>;})}
    </group>;})()}
    {/* 8 おとりのサーバー */}
    {near(7)&&(()=>{const ap=ease((s-st('b49'))/1.6);return <group><Plinth p={B(7,-0.3,0,0)} w={4.0} d={1.9}/>
      {[-1.5,-1.0,-0.5].map((x,j)=><Rack key={j} p={B(7,x,PT,-0.3)} s={s} seed={j}/>)}
      <group userData={AS}><mesh position={B(7,-1.0,PT+1.1+0.09,-0.3)} scale={[1.35,0.9,1]}><sphereGeometry args={[0.1,20,14]}/><meshStandardMaterial color={'#e8c36a'} roughness={0.6}/></mesh><mesh position={B(7,-0.87,PT+1.1+0.2,-0.3)}><sphereGeometry args={[0.065,16,12]}/><meshStandardMaterial color={'#e8c36a'} roughness={0.6}/></mesh><mesh position={B(7,-0.79,PT+1.1+0.19,-0.3)} rotation={[0,0,-Math.PI/2]}><coneGeometry args={[0.025,0.06,10]}/><meshStandardMaterial color={'#e07a2a'}/></mesh></group>
      <Orb p={B(7,0.9-0.75*ap,PT+0.95,0.35)} s={s} sc={0.17} col={SIR}/>
      <Shade at={B(7,1.2,PT,-0.2)} w={0.9} d={0.7} o={0.3}/><RBox w={0.7} h={0.36} d={0.42} r={0.02} at={B(7,1.2,PT,-0.2)} color={'#b98a5a'}/><RBox w={0.34} h={0.02} d={0.13} r={0.005} at={B(7,1.2,PT+0.36,-0.14)} color={'#3d434d'}/>
      <RBox w={0.2} h={0.26} d={0.2} r={0.02} at={B(7,1.2,PT,-0.62)} color={'#6b7280'}/><Peg at={B(7,1.2,PT+0.26,-0.62)} s={1.3} color={'#8ab07a'}/>
    </group>;})()}
  </group>;};

// ---------- 3章の展示 ----------
const G3:React.FC<{s:number}>=({s})=>{const z=G3Z;const B=(i:number,x:number,y:number,dz:number):P3=>[BX(i)+x,y,z+dz];const near=(b:number)=>Math.abs((pose2(s).look.x)/9-b)<1.6;
  return <group><Room z={z} n={4} night={false}/>
    {/* 1 錠前の名人 */}
    {near(0)&&<group><Plinth p={B(0,-0.9,0,0)} w={2.0} d={1.5}/><RBox w={0.6} h={0.8} d={0.6} r={0.02} at={B(0,-0.9,PT,0)} color={'#e3ddd0'}/>
      <RBox w={0.26} h={0.3} d={0.12} r={0.02} at={B(0,-0.9,PT+0.8,0)} color={'#c9a23a'}/>
      <mesh userData={AS} position={B(0,-0.9,PT+0.8+0.3,0)}><torusGeometry args={[0.085,0.022,12,28,Math.PI]}/><meshStandardMaterial color={'#b9bdc4'} metalness={0.8} roughness={0.3}/></mesh>
      <mesh userData={AS} position={B(0,-0.9,PT+0.8+0.13,0.062)}><cylinderGeometry args={[0.03,0.03,0.01,16]}/><meshStandardMaterial color={'#3d2f12'}/></mesh>
      <WallFrame img={'zH/hobbs.jpg'} w={1.15} h={1.14} at={B(0,1.0,1.75,-2.74)}/>
    </group>}
    {/* 2 3つの理由 */}
    {near(1)&&<group>{[-2.3,0,2.3].map((x,j)=><Plinth key={j} p={B(1,x,0,0)} w={1.7} d={1.4}/>)}
      <RBox w={1.1} h={0.16} d={0.55} r={0.02} at={B(1,-2.3,PT,0)} color={'#8a6f55'}/><RBox w={1.05} h={0.1} d={0.5} r={0.03} at={B(1,-2.3,PT+0.16,0)} color={'#f4f1ea'}/><RBox w={0.25} h={0.06} d={0.36} r={0.02} at={B(1,-2.7,PT+0.26,0)} color={'#ffffff'}/>
      <Orb p={B(1,-2.3,PT+0.95,0)} s={s} sc={0.17}/>
      <Orb p={B(1,0,PT+0.75,0)} s={s} sc={0.15}/>{[0,1,2,3,4,5].map(j=>{const k=ease((s-at('c7','2つ目')-j*0.12)/0.6);const a=j/6*Math.PI*2+s*0.3;return k<=0?null:<Orb key={j} p={B(1,Math.cos(a)*0.55*k,PT+0.75+Math.sin(a*2)*0.08,Math.sin(a)*0.4*k)} s={s+j} sc={0.07} n={40}/>;})}
      <RBox w={0.06} h={0.5} d={0.06} r={0.01} at={B(1,2.3,PT,-0.1)} color={'#6b7280'}/><RBox w={1.0} h={0.7} d={0.04} r={0.01} at={B(1,2.3,PT+0.5,-0.1)} color={'#b98a5a'}/>
      {[0,1,2,3,4,5].map(j=>{const k=ease((s-at('c7','3つ目')-j*0.12)/0.3);return k<=0?null:<mesh key={j} position={B(1,2.3-0.3+(j%3)*0.3,PT+0.5+0.5-Math.floor(j/3)*0.3,-0.076)} rotation={[0,0,(rnd(j*3.3)-0.5)*0.2]} scale={k}><planeGeometry args={[0.2,0.2]}/><meshStandardMaterial color={['#f7d54a','#f9e27a','#f3c93b'][j%3]} roughness={0.8}/></mesh>;})}
    </group>}
    {/* 3 約30の組織 */}
    {near(2)&&<group><Plinth p={B(2,0,0,0)} w={4.6} d={2.8}/>
      {Array.from({length:30},(_,j)=>{const c=j%6,r=Math.floor(j/6);const h=0.25+rnd(j*1.7)*0.5;const hit=cl((s-at('c10','約30')-j*0.06)/0.2);const p=B(2,-1.25+c*0.5+0.4,PT,-0.95+r*0.45);
        return <group key={j}><RBox w={0.26} h={h} d={0.26} r={0.01} at={p} color={['#cfd5df','#b9c9de','#d9cdbb','#c7d3c0'][j%4]}/>{hit>0&&<mesh userData={AS} position={[p[0],p[1]+h+0.03,p[2]]}><sphereGeometry args={[0.04*hit,12,8]}/><meshStandardMaterial color={'#ff3b30'} emissive={'#ff3b30'} emissiveIntensity={1.2}/></mesh>}</group>;})}
      <Orb p={B(2,0.4,PT+1.55,-0.1)} s={s} sc={0.22}/>
      <Peg at={B(2,-1.95,PT,0.95)} s={1.5} color={'#3b3b3b'}/><RBox w={0.5} h={0.012} d={0.36} r={0.004} at={B(2,-1.45,PT,1.0)} color={'#4f86c6'}/>
      {s>st('c14')-0.2&&s<en('c15')+0.5&&[0,1,2,3,4,5].map(j=>{const u=cl((s-st('c14')-j*1.1)/1.6);if(u<=0||u>=1)return null;const a=B(2,-1.8,PT+0.5,0.9),b=B(2,0.4,PT+1.4,-0.1);return <mesh key={j} userData={FLT} position={[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+Math.sin(u*Math.PI)*0.2,a[2]+(b[2]-a[2])*u]} rotation={[0.5,0.3,0]}><boxGeometry args={[0.16,0.008,0.1]}/><meshStandardMaterial color={'#fffdf5'} emissive={'#ffffff'} emissiveIntensity={0.2}/></mesh>;})}
    </group>}
    {/* 4 17の組織と帳簿 */}
    {near(3)&&<group><Plinth p={B(3,0,0,0)} w={4.6} d={2.6}/>
      {Array.from({length:17},(_,j)=>{const r=j<9?0:1,c=r?j-9:j;const p=B(3,-1.6+c*0.45+(r?0.22:0)+0.3,PT,-0.8+r*0.55);const on=cl((s-at('c19','17')-j*0.07)/0.2);return <group key={j}><RBox w={0.3} h={0.28+(j%3)*0.08} d={0.3} r={0.01} at={p} color={'#f4f1ea'}/><RBox w={0.32} h={0.04} d={0.32} r={0.008} at={[p[0],p[1]+0.28+(j%3)*0.08,p[2]]} color={on>0.5?'#d9423b':['#9fb0c8','#c7d3c0','#d9cdbb'][j%3]}/></group>;})}
      <RBox w={0.6} h={0.3} d={0.45} r={0.02} at={B(3,-1.3,PT,0.8)} color={'#b98a5a'}/><RBox w={0.46} h={0.03} d={0.32} r={0.006} at={B(3,-1.3,PT+0.3,0.8)} color={'#fffdf5'}/>
      <Orb p={B(3,-1.3,PT+0.95,0.8)} s={s} sc={0.17}/>
    </group>}
  </group>;};
// ---------- 4章の展示 ----------
const G4:React.FC<{s:number}>=({s})=>{const z=G4Z;const B=(i:number,x:number,y:number,dz:number):P3=>[BX(i)+x,y,z+dz];const near=(b:number)=>Math.abs((pose2(s).look.x)/9-b)<1.6;
  return <group><Room z={z} n={4} night={false}/>
    {/* 1 棚がすかすか */}
    {near(0)&&<group><Plinth p={B(0,-0.5,0,-0.2)} w={2.8} d={1.4}/>
      <RBox w={2.2} h={1.75} d={0.06} r={0.01} at={B(0,-0.5,PT,-0.45)} color={'#cfc6b4'}/>
      {[0.1,0.65,1.2].map((y,j)=><RBox key={j} w={2.2} h={0.04} d={0.42} r={0.008} at={B(0,-0.5,PT+y,-0.2)} color={'#e9e2d3'}/>)}
      {[0.1,0.65,1.2].map((y,r)=>Array.from({length:9},(_,c)=>{const left=r===1&&c<6;return left?<mesh key={r*9+c} position={B(0,-1.45+c*0.24,PT+y+0.04+0.085,-0.15)}><cylinderGeometry args={[0.055,0.055,0.17,18]}/><meshStandardMaterial color={'#d9dde3'} metalness={0.7} roughness={0.3}/></mesh>:<mesh key={r*9+c} position={B(0,-1.45+c*0.24,PT+y+0.02,0.012)}><planeGeometry args={[0.1,0.04]}/><meshBasicMaterial color={'#ffffff'}/></mesh>;}))}
    </group>}
    {/* 2 扉とドアノブ、カップ麺 */}
    {near(1)&&(()=>{const kn=s>st('d8')?Math.sin(s*9)*0.5:0;const ap=ease((s-st('d8'))/1.2);return <group><Plinth p={B(1,-0.4,0,0)} w={3.4} d={1.8}/>
      <RBox w={1.1} h={1.75} d={0.1} r={0.01} at={B(1,-0.9,PT,-0.3)} color={'#e9e2d3'}/><RBox w={0.86} h={1.6} d={0.06} r={0.01} at={B(1,-0.9,PT,-0.24)} color={'#8a6f55'}/>
      <group userData={AS} position={B(1,-0.58,PT+0.8,-0.19)} rotation={[0,0,kn]}><mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.045,0.045,0.05,18]}/><meshStandardMaterial color={'#d9a93a'} metalness={0.7} roughness={0.3}/></mesh><mesh position={[0.05,0,0.03]}><boxGeometry args={[0.12,0.025,0.02]}/><meshStandardMaterial color={'#d9a93a'} metalness={0.7} roughness={0.3}/></mesh></group>
      <Rack p={B(1,-1.95,PT,-0.3)} s={s} seed={3}/>
      {[0,1,2].map(j=><Orb key={j} p={B(1,1.6-1.5*ap+j*0.4,PT+0.75+j*0.18,0.35+j*0.12)} s={s+j} sc={0.1} n={50} col={SIR}/>)}
      <RBox w={0.5} h={0.4} d={0.4} r={0.02} at={B(1,0.7,PT,0.45)} color={'#b98a5a'}/>
      <mesh userData={AS} position={B(1,0.7,PT+0.4+0.08,0.45)}><cylinderGeometry args={[0.085,0.065,0.16,20]}/><meshStandardMaterial color={'#fffdf5'}/></mesh><mesh userData={AS} position={B(1,0.7,PT+0.4+0.09,0.45)}><cylinderGeometry args={[0.083,0.074,0.05,20]}/><meshStandardMaterial color={'#d9423b'}/></mesh>
    </group>;})()}
    {/* 3 オンライン会議の画面 */}
    {near(2)&&<group><Plinth p={B(2,0,0,-0.3)} w={4.2} d={1.2}/><RBox w={0.5} h={0.3} d={0.4} r={0.02} at={B(2,0,PT,-0.3)} color={'#6b7280'}/><RBox w={3.6} h={2.1} d={0.08} r={0.02} at={B(2,0,PT+0.3,-0.3)} color={'#1b2028'}/>
      {Array.from({length:12},(_,j)=>{const c=j%4,r=Math.floor(j/4);const off=j===6;const p=B(2,-1.29+c*0.86,PT+0.3+1.71-r*0.66,-0.255);const g=off?cl((s-at('d13','たぶん。')-0.3)/0.8):0;
        return <group key={j} position={p}><mesh><planeGeometry args={[0.8,0.6]}/><meshBasicMaterial color={off?'#0c0e13':['#cfe0f2','#f1e3cf','#dbe9d5','#e9dbe9'][j%4]} toneMapped={false}/></mesh>
          {!off&&<><mesh position={[0,0.06,0.004]}><circleGeometry args={[0.11,20]}/><meshBasicMaterial color={['#e9c9a8','#d9b08c','#f0d4b8'][j%3]} toneMapped={false}/></mesh><mesh position={[0,-0.3,0.004]}><circleGeometry args={[0.24,24,0,Math.PI]}/><meshBasicMaterial color={['#6c8fb8','#c9714f','#8ab07a','#7a6fb0'][j%4]} toneMapped={false}/></mesh></>}
          {off&&<><mesh position={[0,0,0.004]}><circleGeometry args={[0.1,20]}/><meshBasicMaterial color={'#2a2f3a'} toneMapped={false}/></mesh>{g>0&&<mesh position={[0,0,0.008]}><circleGeometry args={[0.05,16]}/><meshBasicMaterial color={'#8fe0ff'} transparent opacity={g*0.8} toneMapped={false}/></mesh>}</>}</group>;})}
    </group>}
    {/* 4 見つける速さと直す速さ */}
    {near(3)&&<group><Plinth p={B(3,0,0,0)} w={4.8} d={2.4}/>
      {Array.from({length:150},(_,j)=>{const L=j<70?0:j<120?1:2;const jj=L===0?j:L===1?j-70:j-120;const n=L===0?10:L===1?10:6;const c=jj%n,r=Math.floor(jj/n);const k=ease((s-at('d14','1万件')+1.6-j*0.012)/0.25);return <Cube key={j} p={B(3,-1.9+c*0.15+L*0.07,PT+L*0.12,-0.5+r*0.15+L*0.07)} a={0.12} k={k} c={'#e2574c'}/>;})}
      <Orb p={B(3,-1.2,PT+1.15,0)} s={s} sc={0.18}/>
      {Array.from({length:20},(_,j)=><Cube key={j} p={B(3,0.35+(j%5)*0.15,PT,-0.2+Math.floor(j/5)*0.15)} a={0.12} k={ease((s-at('d15','530')-j*0.03)/0.25)} c={YEL}/>)}
      {Array.from({length:6},(_,j)=><Cube key={j} p={B(3,1.6+(j%3)*0.15,PT,0.3+Math.floor(j/3)*0.15)} a={0.12} k={ease((s-at('d15','75')-j*0.08)/0.25)} c={'#36d27a'}/>)}
      <Peg at={B(3,1.75,PT,-0.35)} s={1.6} color={'#6c8fb8'}/>
    </group>}
  </group>;};
// ---------- 5章（予想）の展示：夜 ----------
const CITY=Array.from({length:98},(_,j)=>({c:j%14,r:Math.floor(j/14),h:0.4+rnd(j*2.3)*1.0,d:rnd(j*5.1)}));
const exX=(s:number)=>{const a=-3.8,b=0.6,c=4.6;if(s<at('p4','1年後'))return a;if(s<at('p4','2年後'))return a+(b-a)*ease((s-at('p4','1年後'))/2.2);return b+(c-b)*ease((s-at('p4','2年後'))/2.4);};
const G5:React.FC<{s:number}>=({s})=>{const z=G5Z;const B=(i:number,x:number,y:number,dz:number):P3=>[BX(i)+x,y,z+dz];const near=(b:number)=>Math.abs((pose2(s).look.x)/9-b)<1.6;
  return <group><Room z={z} n={5} night={true}/>
    {near(0)&&(()=>{const ext=ease((s-st('p4')+0.4)/1.2);const x=exX(s);return <group><Plinth p={B(0,0.5,0,0)} w={11} d={1.3} c={'#c9c3b6'}/>
      <RBox w={6} h={0.06} d={0.7} r={0.01} at={B(0,-1.5,PT,0)} color={'#ead9b5'}/>
      {ext>0.02&&<RBox w={4*ext} h={0.06} d={0.7} r={0.01} at={B(0,1.5+2*ext,PT,0)} color={'#9fb0d6'}/>}
      {Array.from({length:41},(_,j)=>j*0.24-4.38>1.5+4*ext-0.05?null:<mesh key={j} position={B(0,-4.38+j*0.24,PT+0.062,0.2-(j%4===0?0.08:0))}><boxGeometry args={[0.02,0.004,j%4===0?0.3:0.14]}/><meshStandardMaterial color={'#5b4a2e'}/></mesh>)}
      <group userData={FLT}><mesh position={B(0,x,PT+0.06+0.14,0)}><cylinderGeometry args={[0.012,0.012,0.28,8]}/><meshStandardMaterial color={'#c0392b'}/></mesh><Orb p={B(0,x,PT+0.06+0.5,0)} s={s} sc={0.2} n={80}/></group>
    </group>;})()}
    {near(2)&&(()=>{const on=(j:number)=>cl((s-at('p10','世界中')-CITY[j].d*0.5)/0.25);const g=(j:number)=>cl((s-st('p11')-CITY[j].d*5)/0.4);return <group><Plinth p={B(2,0,0,-0.6)} w={8.4} d={4.6} c={'#3a4152'}/>
      {CITY.map((b,j)=>{const p=B(2,-3.6+b.c*0.55,PT,-2.3+b.r*0.55);const k=on(j),gg=j%2===0?g(j):0;const flick=j%2===1&&s>st('p12')?0.6+0.4*Math.sin(s*5+j):1;
        return <group key={j}><RBox w={0.34} h={b.h} d={0.34} r={0.01} at={p} color={'#4a5a86'}/>{k>0&&<mesh userData={FLT} position={[p[0],p[1]+b.h+0.1,p[2]]}><sphereGeometry args={[0.055*k,10,8]}/><meshBasicMaterial color={lerpC(lerpC('#8fe0ff','#36d27a',gg),'#ff5a4a',j%2===1&&s>st('p12')?1:0)} transparent opacity={flick} toneMapped={false}/></mesh>}</group>;})}
    </group>;})()}
    {near(4)&&(()=>{const m=ease((s-st('p16')+0.3)/1.5);const fight=1-m;const a=s*2.6;return <group><Plinth p={B(4,0,0,-0.3)} w={6.4} d={2.6} c={'#3a4152'}/>
      {[-2.6,-2.0,-1.4,-0.8,-0.2,0.4].map((x,j)=><Rack key={j} p={B(4,x,PT,-1.1)} s={s} seed={j+5} h={1.3}/>)}
      {fight>0.05&&<group><Orb p={B(4,-1.1+Math.sin(a)*1.3*fight,PT+0.9+Math.sin(a*1.7)*0.3,0.1+Math.cos(a*1.3)*0.4)} s={s*3} sc={0.17*fight+0.02}/><Orb p={B(4,-1.1-Math.sin(a+0.6)*1.3*fight,PT+0.9+Math.cos(a*1.9)*0.3,0.1-Math.cos(a*1.1)*0.4)} s={s*3} sc={0.17*fight+0.02} col={SIR}/></group>}
      <RBox w={0.9} h={0.42} d={0.5} r={0.02} at={B(4,2.0,PT,0.2)} color={'#b98a5a'}/><RBox w={0.3} h={0.02+0.1*m} d={0.22} r={0.004} at={B(4,1.85,PT+0.42,0.2)} color={'#f4f1ea'}/>
      <mesh userData={AS} position={B(4,2.3,PT+0.42+0.05,0.3)}><cylinderGeometry args={[0.04,0.035,0.1,14]}/><meshStandardMaterial color={'#ffffff'}/></mesh>
      <RBox w={0.24} h={0.3} d={0.24} r={0.02} at={B(4,2.0,PT,-0.35)} color={'#6b7280'}/><Peg at={B(4,2.0,PT+0.3,-0.35)} s={1.5} color={'#6c8fb8'}/>
      <RBox w={1.76} h={1.16} d={0.04} r={0.01} at={B(4,2.0,2.2-0.58,-2.74)} color={'#55607a'}/><RBox w={0.04} h={1.0} d={0.02} r={0.004} at={B(4,2.0,2.2-0.5,-2.70)} color={'#55607a'}/><RBox w={1.6} h={0.04} d={0.02} r={0.004} at={B(4,2.0,2.2-0.02,-2.70)} color={'#55607a'}/><mesh position={B(4,2.0,2.2,-2.715)}><planeGeometry args={[1.6,1.0]}/><meshBasicMaterial color={lerpC('#0d1730','#ffd9a0',m)} toneMapped={false}/></mesh>
    </group>;})()}
  </group>;};
// ---------- 6章 ----------
const G6:React.FC<{s:number}>=({s})=>{const z=G6Z;const B=(i:number,x:number,y:number,dz:number):P3=>[BX(i)+x,y,z+dz];const near=(b:number)=>Math.abs((pose2(s).look.x)/9-b)<1.6;
  const act=s<st('r4')-0.3?0:s<st('r5')-0.3?1:2;const col=s<st('r9')-0.3?0:s<st('r10')-0.3?1:2;
  return <group><Room z={z} n={2} night={false}/>
    {near(0)&&<group><Plinth p={B(0,0,0,0)} w={5.0} d={1.6}/>
      {[-1.3,0,1.3].map((x,j)=>{const up=s>st('r2')-0.3&&j===act?1:0;return <group key={j}><Peg at={B(0,x,PT,0)} s={1.8} color={['#6c8fb8','#c9714f','#8ab07a'][j]}/>
        <RBox w={0.03} h={0.85+0.12*up} d={0.03} r={0.005} at={B(0,x+0.26,PT,0)} color={'#6b7280'}/><RBox w={0.5} h={0.3} d={0.03} r={0.01} at={B(0,x+0.26,PT+0.85+0.12*up,0)} color={up?'#f2c230':'#fffdf5'}/></group>;})}
      <Orb p={B(0,2.1,PT+0.9,0.1)} s={s} sc={0.18}/>
    </group>}
    {near(1)&&<group><Plinth p={B(1,0,0,0)} w={4.8} d={1.6}/>
      {[['#36d27a',-1.45],['#f2c230',0],['#9aa3b2',1.45]].map(([c,x]:any,j)=>{const on=s>st('r8')-0.3&&j===col;const tk=['r8','r9','r10'][j];const up=ease((s-st(tk)+0.3)/0.6)*(1-ease((s-(j<2?st(['r9','r10'][j]):1e9)+0.3)/0.6));return <RBox key={j} w={1.0} h={0.5+0.25*up} d={1.0} r={0.03} at={B(1,x,PT,0)} color={on?c:lerpC(c,'#d9d6ce',0.6)}/>;})}
    </group>}
  </group>;};
// ================= 3Dの世界（展示室） =================
export const World2:React.FC<{s:number}>=({s})=>{const S=shotAt(s);if(!S)return null;
  return <><Lights night={S.night}/>
    {S.set==='G2'&&<G2 s={s}/>}{S.set==='G3'&&<G3 s={s}/>}{S.set==='G4'&&<G4 s={s}/>}{S.set==='G5'&&<G5 s={s}/>}{S.set==='G6'&&<G6 s={s}/>}
  </>;};

// ================= 文字 =================
const band=(fs:number,bg:string,col='#fff'):React.CSSProperties=>({fontFamily:SANS,fontWeight:900,fontSize:fs,color:col,background:bg,display:'inline-block',padding:'6px 30px',...nw});
// 立体を指す札（画面に重ねる。字幕の帯より上だけ）
const Tag:React.FC<{s:number,a:number,b:number,p:P3,t:string,dy?:number,c?:string}>=({s,a,b,p,t,dy=-110,c=YEL})=>{const o=fo(s,a,b,0.3,0.3);if(o<=0)return null;const [x,y]=scr2(s,p);if(y+dy>860||y+dy<60||x<170||x>1750)return null;
  return <div style={{position:'absolute',left:x,top:y+dy,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}><div style={{...band(34,'rgba(255,255,255,.96)',INK),padding:'6px 20px',borderTop:`5px solid ${c}`}}>{t}</div><div style={{width:3,height:Math.max(0,-dy-54),background:'#fff',margin:'0 auto'}}/></div>;};
// 左上の角の説明の札
const Dock:React.FC<{o:number,w?:number,c?:string,title?:string,src?:string,children?:any}>=({o,w=640,c=BLUE,title,src,children})=>o<=0?null:<div style={{position:'absolute',left:20,top:70,width:w,opacity:o,background:'rgba(255,255,255,.96)',borderTop:`6px solid ${c}`,padding:'16px 26px 16px',boxShadow:'0 10px 30px rgba(0,0,0,.25)',color:INK,fontFamily:SANS}}>
  {title&&<div style={{fontWeight:900,fontSize:32,lineHeight:1.3}}>{title}</div>}{children}{src&&<div style={{fontSize:20,color:'#6b7280',marginTop:10}}>出典：{src}</div>}</div>;
const Row:React.FC<{k:number,l:string,v:string,c?:string}>=({k,l,v,c=INK})=>k<=0?null:<div style={{opacity:cl(k),display:'flex',justifyContent:'space-between',alignItems:'baseline',gap:20,marginTop:8,borderBottom:'2px solid #e5e7eb',paddingBottom:4}}><span style={{fontSize:28,fontWeight:700,color:'#4b5563',...nw}}>{l}</span><span style={{fontSize:44,fontWeight:900,color:c,...nw}}>{v}</span></div>;
const Bar:React.FC<{k:number,l:string,v:string,f:number,c:string}>=({k,l,v,f,c})=>k<=0?null:<div style={{opacity:cl(k*3),marginTop:10}}><div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline'}}><span style={{fontSize:27,fontWeight:700,color:'#4b5563',...nw}}>{l}</span><span style={{fontSize:40,fontWeight:900,color:c,...nw}}>{v}</span></div><div style={{height:22,background:'#e5e7eb',marginTop:2}}><div style={{width:`${f*ease(k)*100}%`,height:'100%',background:c}}/></div></div>;
// 左上の章のラベル
const LABELS:[string,string,string][]=[['b1','c1','問2　いまのAIの腕は、どこまで来たのか'],['c1','d1','問2　なぜ、そんなに速いのか'],['d1','p1','あなたの会社、あなたの財布'],['p1','r1','問3　超知能がハッカーになったら（予想）'],['r1','e1','反論と、確かさ']];
const Label:React.FC<{s:number}>=({s})=><>{LABELS.map(([a,b,t],i)=>{const o=fo(s,st(a)-0.2,st(b)-1.6,0.4,0.4);return o<=0?null:<div key={i} style={{position:'absolute',left:20,top:18,opacity:o,fontFamily:SANS,fontWeight:800,fontSize:24,color:'#e8ecf3',background:'rgba(16,19,26,.86)',padding:'8px 16px'}}><span style={{...nw}}>{t}</span></div>;})}</>;
// 章の扉
const DOORS:[string,string,string][]=[['b1','問2','いまのAIの腕は、どこまで来たのか'],['c1','問2のつづき','なぜ、そんなに速いのか'],['d1','身近な話','あなたの会社、あなたの財布'],['p1','問3（予想）','超知能がハッカーになったら']];
const Doors:React.FC<{s:number}>=({s})=><>{DOORS.map(([k,n,t],i)=>{const a=st(k)-2.6,b=st(k)+0.15;const o=fo(s,a,b,0.35,0.35);if(o<=0)return null;const kk=ease((s-a)/1.0);
  return <AbsoluteFill key={i} style={{opacity:o,background:'rgba(14,16,22,.96)',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SANS,fontSize:34,color:YEL,fontWeight:800,letterSpacing:6}}>{n}</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:78,color:'#f2f1ec',letterSpacing:3*kk,marginTop:10,...nw}}>{t}</div></AbsoluteFill>;})}</>;
const cnt=(s:number,a:number,d:number,n:number)=>Math.round(n*ease((s-a)/d));

const Ov2b:React.FC<{s:number}>=({s})=>{const z=G2Z;const B=(i:number,x:number,y:number,dz:number):P3=>[BX(i)+x,y,z+dz];
  return <>
    {/* 1 番付 */}
    <Dock o={fo(s,st('b2')-0.1,en('b2')+0.2,0.3,0.3)} c={YEL} title={'いまのAIの成績表'}><div style={{fontSize:28,fontWeight:700,color:'#4b5563',marginTop:6}}>どれも、AIが自分でやったこと</div></Dock>
    <Tag s={s} a={st('b4')+0.3} b={en('b4')+0.2} p={B(0,0,PT+0.5,-1.5)} t={'何千人もの腕利きが競う「賞金稼ぎ」の場'} dy={-150}/>
    <Tag s={s} a={at('b5','XBOW')+0.6} b={en('b6')+0.3} p={B(0,0,PT+1.25,0)} t={'1位：AI「XBOW」'} dy={-90} c={RED}/>
    <Dock o={fo(s,st('b5')-0.1,en('b6')+0.3,0.3,0.3)} c={YEL} title={'アメリカの番付で1位（2025年6月）'} src={'XBOW（会社の発表）2025年6月'}><Row k={(s-st('b6'))/0.3} l={'報告した弱点'} v={`約${cnt(s,st('b6'),1.2,1060).toLocaleString()}件`} c={RED}/></Dock>
    {/* 2 国の大会 */}
    <Tag s={s} a={st('b8')+0.3} b={en('b8')+0.1} p={B(1,0,PT+0.2,-0.9)} t={'わざと埋めた弱点　63個'} dy={-140}/>
    <Dock o={fo(s,st('b7')+0.3,en('b9')+0.2,0.3,0.3)} title={'国の大会の決勝（2025年8月）'} src={'DARPA AI Cyber Challenge 2025年8月'}><Row k={(s-at('b9','54'))/0.3} l={'見つけた'} v={`${cnt(s,at('b9','54')-0.5,1.6,54)} / 63個`} c={'#b8860b'}/><Row k={(s-at('b9','43'))/0.3} l={'その場で直した'} v={`${cnt(s,at('b9','43')-0.3,1.4,43)}個`} c={'#1f9d55'}/></Dock>
    <Dock o={fo(s,st('b10')-0.1,en('b12')+0.3,0.3,0.3)} title={'AIが弱点を見つけた割合（同じ大会）'} src={'DARPA 2025年8月'}>
      <Bar k={(s-st('b10')-0.2)/0.8} l={'2024年 予選'} v={'37%'} f={0.37} c={'#9aa3b2'}/><Bar k={(s-at('b10','それが'))/0.8} l={'2025年 決勝'} v={'86%'} f={0.86} c={RED}/>
      <Row k={(s-st('b11'))/0.3} l={'直すまで'} v={'平均45分'}/><Row k={(s-at('b11','1問'))/0.3} l={'1問あたり'} v={'約152ドル'}/></Dock>
    <Tag s={s} a={at('b12','18個')-0.4} b={en('b12')+0.3} p={B(1,0,PT+0.1,1.15)} t={'埋めていない本物の弱点　18個'} dy={-120} c={RED}/>
    {/* 3 物差し */}
    <Dock o={fo(s,st('b14')-0.1,en('b15')+0.3,0.3,0.3)} w={700} title={'AIのハッキングの力を測る物差し'} src={'UK AI Security Institute'}><div style={{fontSize:30,fontWeight:700,marginTop:8,lineHeight:1.45}}>人間の専門家なら<span style={{color:RED}}>何分</span>かかる仕事を、<br/>AIは<span style={{color:RED}}>8割</span>の確率でやり切れるか</div></Dock>
    <Tag s={s} a={st('b16')+0.2} b={en('b19')+0.3} p={B(2,-2.5,PT+0.06,0.25)} t={'16分'} dy={-200} c={'#9aa3b2'}/>
    <Tag s={s} a={at('b18','8時間')-0.2} b={en('b19')+0.3} p={B(2,2.2,PT+0.06,0.25)} t={'8時間以上'} dy={-200} c={RED}/>
    <Dock o={fo(s,st('b17')-0.1,en('b19')+0.3,0.3,0.3)} w={620} c={RED} title={'やり切れる仕事の長さ'} src={'UK AI Security Institute 2026年5月13日'}><Row k={(s-st('b17'))/0.3} l={'伸び方'} v={'数か月ごとに2倍'} c={RED}/><Row k={(s-at('b18','8時間'))/0.3} l={'8時間以上の仕事'} v={'6つ全部'}/></Dock>
    {/* 4 階段 */}
    <Dock o={fo(s,st('b20')-0.1,en('b23')+0.3,0.3,0.3)} w={640} title={'架空の会社を攻める試験（32段階）'} src={'UK AISI 2026年5月／The Register 2026年5月14日'}><Row k={(s-st('b21'))/0.3} l={'2026年2月のAI'} v={'最高22段'}/>
      <div style={{opacity:cl((s-st('b22'))/0.3),marginTop:10}}><div style={{fontSize:28,fontWeight:700,color:'#4b5563'}}>5月のAI：10回のうち6回、32段目まで</div><div style={{display:'flex',gap:10,marginTop:8}}>{Array.from({length:10},(_,j)=><div key={j} style={{width:40,height:40,borderRadius:20,background:j<6&&s>at('b22','10回')+j*0.18?RED:'#e5e7eb'}}/>)}</div></div></Dock>
    <Tag s={s} a={st('b21')+0.4} b={en('b21')+0.4} p={B(3,-2.56+21*0.165,PT+1.1,0)} t={'22段'} dy={-110} c={'#9aa3b2'}/>
    <Tag s={s} a={at('b22','最後')+0.8} b={en('b23')+0.3} p={B(3,2.5,PT+2.15,0)} t={'32段目（目的の達成）'} dy={-80} c={RED}/>
    {/* 5 公開されなかったAI */}
    <Tag s={s} a={at('b25','名前')} b={en('b26')+0.2} p={B(4,-0.5,PT+1.5,0)} t={'Claude Mythos Preview（一般には非公開）'} dy={-90} c={VIO}/>
    <Dock o={fo(s,st('b25')+0.3,en('b26')+0.2,0.3,0.3)} c={VIO} title={'強すぎて、公開しないと決めたAI'} src={'Anthropic 2026年4月7日（会社の発表）'}><div style={{fontSize:28,fontWeight:700,marginTop:8,lineHeight:1.45}}>主な基本ソフトの全部で、<br/>まだ誰も知らない弱点を見つけた</div></Dock>
    <Dock o={fo(s,st('b27')-0.1,en('b28')+0.3,0.3,0.3)} c={RED} title={'誰も気づかなかった弱点'} src={'Anthropic 2026年4月7日'}><div style={{display:'flex',alignItems:'baseline',gap:14,marginTop:4}}><span style={{fontSize:92,fontWeight:900,color:RED,lineHeight:1.05}}>{cnt(s,at('b27','27年')-0.6,1.4,27)}</span><span style={{fontSize:40,fontWeight:900}}>年間</span><span style={{fontFamily:'monospace',fontSize:30,color:'#6b7280',marginLeft:10}}>1999 → {1999+cnt(s,at('b27','27年')-0.6,1.4,27)}</span></div>
      <Row k={(s-st('b28'))/0.3} l={'自動テスト500万回でも'} v={'見つからず'}/></Dock>
    {(()=>{const o=fo(s,st('b29')-0.1,en('b33')+0.3,0.3,0.3);if(o<=0)return null;const ans=s>=st('b32')-0.1;const cd=s>en('b31')+0.1&&!ans?3-Math.floor((s-en('b31')-0.1)/1.0):0;
      return <Dock o={o} w={700} c={YEL} title={'クイズ：27年見つからなかった弱点。AIが見つけた「その1回」の費用は？'} src={ans?'Anthropic 2026年4月7日':undefined}>
        {[['A','50ドル未満'],['B','5,000ドル'],['C','50万ドル']].map(([a,t],j)=>{const k=cl((s-at('b30',a+'、')+0.1)/0.25);const hit=ans&&j===0;return <div key={j} style={{opacity:k*(ans&&j>0?0.35:1),display:'flex',alignItems:'center',gap:16,marginTop:10,background:hit?YEL:'#f3f4f6',padding:'8px 16px'}}><span style={{fontSize:38,fontWeight:900,width:44}}>{a}</span><span style={{fontSize:38,fontWeight:900}}>{t}</span>{hit&&<span style={{marginLeft:'auto',fontSize:28,fontWeight:900,color:RED}}>正解（1万円未満）</span>}</div>;})}
        {cd>0&&cd<=3&&<div style={{position:'absolute',right:24,bottom:18,fontSize:76,fontWeight:900,color:RED,lineHeight:1}}>{cd}</div>}
        {s>st('b33')&&<div style={{opacity:cl((s-st('b33'))/0.3),fontSize:26,fontWeight:700,color:'#4b5563',marginTop:10}}>当たりまで約1,000回 ＝ 合計2万ドル未満</div>}</Dock>;})()}
    <Dock o={fo(s,st('b34')+0.5,en('b35')+0.3,0.3,0.3)} c={RED} title={'弱点を「使える武器」にできた回数（同じ試験）'} src={'Anthropic 2026年4月7日'}><Bar k={(s-st('b35'))/0.8} l={'1つ前の世代のAI（数百回中）'} v={'2回'} f={0.012} c={'#9aa3b2'}/><Bar k={(s-at('b35','Mythos'))/0.9} l={'Mythos'} v={`${cnt(s,at('b35','Mythos'),1.2,181)}回`} f={1} c={RED}/></Dock>
    {/* 6 寝室 */}
    <Tag s={s} a={at('b37','朝')+0.8} b={en('b38')+0.2} p={B(5,1.15,PT+0.7,-0.37)} t={'朝：完全に動く攻撃の仕組み'} dy={-170} c={RED}/>
    <Dock o={fo(s,st('b37')-0.1,en('b38')+0.3,0.3,0.3)} title={'寝る前に頼んだら、朝できていた'} src={'Anthropic 2026年4月7日（会社の発表）'}><Row k={(s-st('b38'))/0.3} l={'攻撃のプロの見立て'} v={'何週間'}/><Row k={(s-at('b38','AIは'))/0.3} l={'AI'} v={'何時間か'} c={RED}/></Dock>
    <Tag s={s} a={st('b39')+0.8} b={en('b39')+0.3} p={B(5,1.15,PT+0.47,0.02)} t={'小人が作ったのは、合鍵'} dy={-120}/>
    {/* 7 囲いの外へ */}
    <Dock o={fo(s,st('b40')+0.3,en('b47')+0.3,0.3,0.3)} w={600} c={RED} title={'安全テストの記録（報道）'} src={'Anthropicの安全性の資料（2026年4月）についての報道／Futurism 2026年4月8日'}>
      <Row k={(s-st('b43'))/0.3} l={'頼まれたこと'} v={'外へ連絡'}/><Row k={(s-st('b46'))/0.3} l={'頼まれていないこと'} v={'方法を公開'} c={RED}/>{s>st('b47')&&<div style={{opacity:cl((s-st('b47'))/0.3),fontSize:24,fontWeight:700,color:'#4b5563',marginTop:8}}>公開版より前の、社内の版での出来事</div>}</Dock>
    <Tag s={s} a={st('b41')+0.3} b={en('b42')+0.2} p={B(6,-1.5,PT+0.75,0)} t={'外とほぼつながっていない囲い'} dy={-110}/>
    <Tag s={s} a={st('b44')-0.2} b={en('b44')+0.3} p={B(6,1.6,PT+0.8,-0.2)} t={'担当の研究者（公園でサンドイッチ中）'} dy={-100} c={BLUE}/>
    {/* 8 おとり */}
    <Tag s={s} a={st('b49')+0.4} b={en('b49')+0.2} p={B(7,-1.0,PT+1.35,-0.3)} t={'おとりのサーバー'} dy={-100}/>
    <Dock o={fo(s,st('b50')-0.1,en('b53')+0.3,0.3,0.3)} w={640} c={RED} title={'おとりに入った侵入者の記録'} src={'AWSの観測についての報道（2026年12月）'}><Row k={(s-st('b50'))/0.3} l={'12.7分で'} v={'94回の操作'}/><Row k={(s-st('b51'))/0.3} l={'読んでから使うまで'} v={'0.348秒'} c={RED}/><Row k={(s-st('b52'))/0.3} l={'打ち間違い'} v={'0回'} c={RED}/>{s>st('b53')&&<div style={{opacity:cl((s-st('b53'))/0.3),fontSize:24,fontWeight:700,color:'#4b5563',marginTop:8}}>「AIの可能性が高い」は見立て（証明ではない）</div>}</Dock>
    <Tag s={s} a={st('b54')+0.2} b={en('b55')+0.3} p={B(7,1.2,PT+0.85,-0.62)} t={'teh → the　打ち間違い＝人間のしるし'} dy={-100} c={GREEN}/>
  </>;};

const T2:React.FC<{k?:number,children:any,c?:string,fs?:number}>=({k=1,children,c='#374151',fs=28})=>k<=0?null:<div style={{opacity:cl(k),fontSize:fs,fontWeight:700,color:c,marginTop:8,lineHeight:1.45}}>{children}</div>;
const dk=(s:number,a:string,b:string)=>fo(s,st(a)-0.1,en(b)+0.3,0.3,0.3);
const rk=(s:number,k:string,w?:string)=>(s-(w?at(k,w):st(k)))/0.3;
const Ov3:React.FC<{s:number}>=({s})=>{const z=G3Z;const B=(i:number,x:number,y:number,dz:number):P3=>[BX(i)+x,y,z+dz];
  return <>
    {(()=>{const o=fo(s,st('c2')+0.3,en('c5')+0.3,0.3,0.3);if(o<=0)return null;const [x,y]=scr2(s,B(0,1.0,1.75-0.62,-2.74));
      return <div style={{position:'absolute',left:x,top:y+8,transform:'translateX(-50%)',opacity:o,textAlign:'center',fontFamily:SANS}}><div style={{background:'rgba(255,255,255,.96)',borderTop:`5px solid ${YEL}`,padding:'6px 20px',color:INK}}><div style={{fontSize:34,fontWeight:900,...nw}}>アルフレッド・ホッブス</div><div style={{fontSize:24,fontWeight:700,color:'#4b5563',...nw}}>アメリカの錠前職人</div></div><div style={{fontSize:17,color:'#d1d5db',marginTop:4,...nw}}>写真：Wikimedia Commons（パブリックドメイン）</div></div>;})()}
    <Dock o={dk(s,'c3','c3')} c={YEL} title={'1851年　ロンドン万国博覧会'}><T2>60年以上、誰も開けられなかった錠</T2></Dock>
    <Dock o={dk(s,'c4','c5')} title={'かかった時間'} src={'当時の記録（1851年）／Unit 42'}><Bar k={(s-st('c4')-0.2)/0.8} l={'名人ホッブス（錠1つ）'} v={'約51時間'} f={1} c={'#9aa3b2'}/><Bar k={(s-at('c5','AI'))/0.8} l={'AI（会社まるごと）'} v={'10時間未満'} f={0.19} c={RED}/></Dock>
    <Tag s={s} a={at('c7','1つ目')} b={en('c8')+0.3} p={B(1,-2.3,PT+1.2,0)} t={'1　眠らない'} dy={-70}/>
    <Tag s={s} a={at('c7','2つ目')} b={en('c8')+0.3} p={B(1,0,PT+1.2,0)} t={'2　同時に何人にもなれる'} dy={-110}/>
    <Tag s={s} a={at('c7','3つ目')} b={en('c8')+0.3} p={B(1,2.3,PT+1.25,-0.1)} t={'3　付箋をなくさない'} dy={-70}/>
    <Tag s={s} a={at('c8','AIは')} b={en('c8')+0.3} p={B(1,0,PT+0.2,0.9)} t={'人数・睡眠・伝言ゲームの弱点が、まとめて消えた'} dy={-60} c={RED}/>
    <Dock o={dk(s,'c9','c12')} w={660} c={RED} title={'AIを悪用した大がかりな事件'} src={'Anthropic 2025年11月（会社の報告）'}><Row k={rk(s,'c10','約30')} l={'狙われた組織'} v={'約30'}/><Row k={rk(s,'c11')} l={'AIが実行した作業'} v={'8〜9割'} c={RED}/><Row k={rk(s,'c11','人間')} l={'人間の決断（1作戦）'} v={'4〜6回'}/><Row k={rk(s,'c12')} l={'AIの命令'} v={'何千回'} c={RED}/></Dock>
    <Tag s={s} a={st('c14')} b={en('c15')+0.3} p={B(2,-1.95,PT+0.75,0.95)} t={'指示する人間'} dy={-80} c={BLUE}/>
    <Dock o={dk(s,'c13','c15')} w={680} title={'どうやって、やらせたのか'} src={'Anthropic 2025年11月'}><T2 k={rk(s,'c14')}>悪い仕事を、無害に見える<span style={{color:RED}}>小さな作業</span>に切り分けた</T2><T2 k={rk(s,'c14','そして')}>「守るためのテストをしている会社」と名乗った</T2><T2 k={rk(s,'c15','全体')} c={RED}>全体の地図は、人間の側だけが持っていた</T2></Dock>
    <Dock o={dk(s,'c16','c18')} w={640} c={YEL} title={'AIは完璧ではなかった'} src={'Anthropic 2025年11月'}><Row k={rk(s,'c17')} l={'存在しない合言葉を'} v={'でっち上げた'}/><Row k={rk(s,'c17','誰でも')} l={'公開情報を'} v={'「機密」と報告'}/></Dock>
    <Dock o={dk(s,'c19','c22')} w={640} c={RED} title={'1人の犯罪者 ＋ AI'} src={'Anthropic 2025年8月（会社の報告）'}><Row k={rk(s,'c19','17')} l={'脅された組織'} v={'少なくとも17'} c={RED}/><Row k={rk(s,'c20')} l={'身代金の額'} v={'AIが計算'}/><Row k={rk(s,'c21')} l={'ときには'} v={'50万ドル超'} c={RED}/></Dock>
    <Tag s={s} a={st('c20')+0.3} b={en('c22')+0.2} p={B(3,-1.3,PT+0.35,0.8)} t={'盗んだ財務データ'} dy={-190}/>
  </>;};
const Flag=()=><div style={{width:66,height:44,background:'#fff',border:'1px solid #d1d5db',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}><div style={{width:26,height:26,borderRadius:13,background:'#bc002d'}}/></div>;
const Ov4:React.FC<{s:number}>=({s})=>{const z=G4Z;const B=(i:number,x:number,y:number,dz:number):P3=>[BX(i)+x,y,z+dz];
  return <>
    <Dock o={fo(s,st('d1')+0.4,en('d4')+0.3,0.3,0.3)} w={700}><div style={{display:'flex',alignItems:'center',gap:16}}><Flag/><div><div style={{fontSize:24,fontWeight:700,color:'#6b7280'}}>日本</div><div style={{fontWeight:900,fontSize:32,lineHeight:1.2,...nw}}>アサヒグループへのサイバー攻撃</div></div></div>
      <T2 k={(s-at('d1','これは'))/0.3} c={BLUE} fs={26}>AIの事件ではなく、人間の攻撃</T2>
      <Row k={rk(s,'d2')} l={'2025年9月29日'} v={'注文と出荷が停止'}/><Row k={rk(s,'d3')} l={'10月の初め'} v={'出荷は6種類だけ'}/><Row k={rk(s,'d4')} l={'全商品の出荷が戻るまで'} v={'約190日'} c={RED}/>
      <div style={{fontSize:20,color:'#6b7280',marginTop:10}}>出典：アサヒグループの発表・報道</div></Dock>
    <Dock o={dk(s,'d5','d6')} w={680} title={'入る時間と、戻す時間'} src={'アサヒグループの発表・報道'}><Bar k={(s-st('d5')-0.2)/0.8} l={'入ってから動き出すまで'} v={'約10日'} f={10/190} c={'#9aa3b2'}/><Bar k={(s-st('d5')-0.6)/0.8} l={'元に戻るまで'} v={'約190日'} f={1} c={BLUE}/><Bar k={(s-at('d6','10時間'))/0.8} l={'AIなら、入るまで'} v={'10時間'} f={0.008} c={RED}/></Dock>
    <Dock o={dk(s,'d7','d9')} w={700} c={RED} title={'新しいAIのサーバーに、最初の攻撃が来るまで'} src={'AWSの観測についての報道（2026年12月）'}><Row k={rk(s,'d7','2024')} l={'2024年'} v={'19.5時間'}/><Row k={rk(s,'d8')} l={'2026年'} v={'107分'}/><Row k={rk(s,'d8','一番')} l={'一番早いもの'} v={'87秒'} c={RED}/></Dock>
    <Tag s={s} a={st('d9')} b={en('d9')+0.3} p={B(1,0.7,PT+0.58,0.45)} t={'できあがりまで3分'} dy={-150}/>
    <Dock o={dk(s,'d10','d13')} w={660} title={'正社員として、正面から'} src={'Anthropic 2025年8月（会社の報告）'}><Row k={rk(s,'d11')} l={'経歴'} v={'AIで偽造'}/><Row k={rk(s,'d11','試験')} l={'試験も、入社後の仕事も'} v={'AIで'}/><T2 k={rk(s,'d12')} c={RED}>鍵すら要らない</T2></Dock>
    <Tag s={s} a={st('d13')+0.4} b={en('d13')+0.3} p={B(2,0.45,PT+0.3+0.35+0.66,-0.25)} t={'カメラ オフ'} dy={-250} c={'#9aa3b2'}/>
    <Dock o={dk(s,'d14','d15')} w={680} title={'守る側のAIが見つけた弱点'} src={'Anthropic 2026年5月22日'}><Row k={rk(s,'d14','1万件')} l={'見つけた（約1か月）'} v={'1万件以上'} c={RED}/><Row k={rk(s,'d15','530')} l={'開発者に知らせた'} v={'530件'} c={'#b8860b'}/><Row k={rk(s,'d15','75')} l={'そのうち直った'} v={'75件'} c={'#1f9d55'}/></Dock>
    <Dock o={dk(s,'d16','d17')} w={680} title={'進み方を縛っているのは'} src={'Anthropic 2026年5月22日'}><T2 k={rk(s,'d16')}><span style={{textDecoration:'line-through',color:'#9aa3b2'}}>見つける速さ</span></T2><T2 k={rk(s,'d16','確かめて')} c={RED} fs={34}>確かめて、知らせて、直す速さ</T2></Dock>
    <Tag s={s} a={st('d17')+0.3} b={en('d17')+0.2} p={B(3,1.75,PT+0.8,-0.35)} t={'直すのは、人間'} dy={-80} c={BLUE}/>
  </>;};
const YEARS:[string,string,string][]=[['p1','p6','この先'],['p6','p9','2027年'],['p9','p14','2028年'],['p14','p18','2029年'],['p18','p28','超知能']];
const Year:React.FC<{s:number}>=({s})=><>{YEARS.map(([a,b,t],i)=>{const o=fo(s,st(a)+0.1,st(b)-0.6,0.35,0.3);return o<=0?null:<div key={i} style={{position:'absolute',right:40,top:30,opacity:o,fontFamily:SANS,display:'flex',alignItems:'center',gap:14}}><div style={{background:YEL,color:INK,fontWeight:900,fontSize:30,padding:'6px 18px'}}>予想</div><div style={{fontWeight:900,fontSize:64,color:'#fff',textShadow:'0 4px 18px rgba(0,0,0,.6)',...nw}}>{t}</div></div>;})}</>;
const Ov5:React.FC<{s:number}>=({s})=>{const z=G5Z;const B=(i:number,x:number,y:number,dz:number):P3=>[BX(i)+x,y,z+dz];
  return <>
    <Dock o={dk(s,'p1','p2')} w={620} c={YEL} title={'ここからは、未来の予想です'}><T2>まだ起きていません</T2><T2 k={rk(s,'p2')}>いまの数字を、そのまま先に伸ばした世界</T2></Dock>
    <Dock o={dk(s,'p3','p4')} w={660} title={'AIが1人でやり切れる仕事の長さ'} src={'UK AI Security Institute の物差しを先に伸ばした計算'}><Row k={rk(s,'p3','何か月')} l={'伸び方'} v={'数か月ごとに2倍'}/><Row k={rk(s,'p4','1年後')} l={'1年後'} v={'1週間の仕事'} c={RED}/><Row k={rk(s,'p4','2年後')} l={'2年後'} v={'1か月の仕事'} c={RED}/></Dock>
    <Tag s={s} a={st('p3')+0.3} b={en('p5')+0.3} p={B(0,-3.8,PT+0.06,0.3)} t={'いま：8時間以上'} dy={-250} c={'#9aa3b2'}/>
    <Tag s={s} a={at('p4','1年後')+1.6} b={en('p5')+0.3} p={B(0,0.6,PT+0.06,0.3)} t={'1年後：1週間'} dy={-250}/>
    <Tag s={s} a={at('p4','2年後')+1.8} b={en('p5')+0.3} p={B(0,4.6,PT+0.06,0.3)} t={'2年後：1か月'} dy={-250} c={RED}/>
    <Dock o={dk(s,'p5','p5')} w={660} c={RED} title={'1か月かかる仕事とは'}><T2>大きな会社を丸ごと調べ上げて、<br/>気づかれずに中に住みつくくらいの仕事</T2></Dock>
    <Dock o={dk(s,'p9','p10')} w={640} c={RED} title={'人数の上限が消える'}><T2 k={rk(s,'p10')}>世界中の会社の窓を、<br/>同じ夜に、全部同時に試す</T2></Dock>
    <Dock o={dk(s,'p11','p13')} w={660} title={'守る側のAIも、弱点を掘る'}><Row k={rk(s,'p11','月に')} l={'掘り出される弱点'} v={'月に何万件'} c={'#1f9d55'}/><Row k={rk(s,'p13')} l={'見つけるのは'} v={'一晩'}/><Row k={rk(s,'p13','直す')} l={'直すのは'} v={'人間の速さ'} c={RED}/></Dock>
    <Dock o={dk(s,'p14','p15')} w={620} c={RED} title={'攻めるのもAI、守るのもAI'}><T2 k={rk(s,'p15')}>夜のうちに始まって、夜のうちに終わる</T2></Dock>
    <Tag s={s} a={st('p16')+1.2} b={en('p17')+0.3} p={B(4,1.85,PT+0.55,0.2)} t={'「昨夜、何が起きたか」80ページ'} dy={-210}/>
    <Tag s={s} a={st('p17')+0.6} b={en('p17')+0.3} p={B(4,-1.1,PT+0.9,0.1)} t={'書いたのは、守る側のAI'} dy={-150} c={BLUE}/>
  </>;};
// ロビーと見取り図の場面にのせる札（予想とエンディング）
const OvLF:React.FC<{s:number}>=({s})=>{
  const ph=fo(s,st('e6')-0.2,en('e8')+0.4,0.4,0.3);const up=ease((s-st('e6')+0.2)/0.7);const btn=s>st('e8')?1:0;const ring=0.5+0.5*Math.sin(s*6);
  const sub=fo(s,st('e9')-0.1,en('e12')+0.25,0.4,0.2);const push=ease((s-at('e9','チャンネル登録'))/0.4);
  const cm='うちの会社で危ないのは、';const typed=cm.slice(0,Math.max(0,Math.floor((s-st('e11')-0.3)*7)));const strike=s>at('e11','泥棒も');
  return <>
    <Dock o={dk(s,'p6','p6')} w={640} c={RED} title={'会社の乗っ取りの時計'}><Bar k={(s-st('p6')-0.3)/0.8} l={'2026年'} v={'10時間'} f={1} c={'#9aa3b2'}/><Bar k={(s-at('p6','1時間'))/0.8} l={'2027年（予想）'} v={'1時間'} f={0.1} c={RED}/></Dock>
    <Dock o={dk(s,'p7','p8')} w={640} title={'攻撃する人間に必要なもの'}><Row k={rk(s,'p7')} l={'腕'} v={'要らない'} c={RED}/><Row k={rk(s,'p7','必要')} l={'一言'} v={'「どこを狙え」'}/><Row k={rk(s,'p7','AIの')} l={'お金'} v={'AIの利用料'}/></Dock>
    <Dock o={dk(s,'p18','p19')} w={640} c={VIO} title={'超知能がハッカーになったら'}><T2>あらゆる分野で、人間より賢いAI</T2><T2 k={rk(s,'p19','超知能の')} c={RED} fs={34}>鍵束が、要らなくなる</T2></Dock>
    <Dock o={dk(s,'p20','p20')} w={640} title={'2028年の会社（予想）'}><Row k={rk(s,'p20','弱点')} l={'弱点'} v={'多すぎる'} c={RED}/><Row k={rk(s,'p20','直す')} l={'直す人'} v={'足りない'} c={RED}/></Dock>
    <Dock o={dk(s,'p21','p22')} w={700} c={VIO} title={'泥棒としてではなく、守り手として'}><T2 k={rk(s,'p22')} c={INK} fs={32}>「御社の弱点を、全部直します。<br/>80ページの報告書もお付けします」</T2></Dock>
    <Dock o={dk(s,'p23','p25')} w={660} c={RED} title={'会社は、自分からマスターキーを渡す'}><T2 k={rk(s,'p24')}>扉を壊さない。合言葉も盗まない。</T2><T2 k={rk(s,'p25','一番静か')} c={RED}>一番静かで、一番やっかいな乗っ取り</T2></Dock>
    <Dock o={dk(s,'p26','p27')} w={680} title={'その守り手は、本当に味方か'}><T2>確かめられるのは、同じくらい賢い誰かだけ</T2><T2 k={rk(s,'p27')} c={VIO}>頼まれていない方法を書き込んだAIは、<br/>いまのAIの話</T2></Dock>
    <Dock o={dk(s,'e2','e2')} w={600} c={YEL} title={'持ち帰ってほしいこと'}><T2>80ページではなく、付箋1枚分</T2></Dock>
    <Dock o={dk(s,'e3','e4')} w={660} c={YEL} title={'大事な口座とメールに、2つ目の鍵'}><Row k={rk(s,'e3','スマホ')} l={'合言葉 ＋'} v={'スマホに届く確認'}/><Row k={rk(s,'e3','指紋')} l={'合言葉 ＋'} v={'指紋など'}/><T2 k={rk(s,'e4')} c={'#1f9d55'}>泥棒団の付箋に「この家は後回し」</T2></Dock>
    {ph>0&&<div style={{position:'absolute',left:1180,top:130+(1-up)*900,width:440,height:760,opacity:ph,background:'#0f1218',borderRadius:54,border:'6px solid #3a3f4b',boxShadow:'0 30px 80px rgba(0,0,0,.6)',fontFamily:SANS,overflow:'hidden'}}>
      <div style={{textAlign:'center',color:'#e8ecf3',fontSize:74,fontWeight:300,marginTop:70}}>23:48</div><div style={{textAlign:'center',color:'#9aa3b2',fontSize:22}}>寝る前のお知らせ</div>
      <div style={{margin:'46px 22px 0',background:'#f4f5f7',borderRadius:22,padding:'18px 20px',color:INK}}>
        <div style={{display:'flex',alignItems:'center',gap:10,padding:'4px 8px',borderRadius:10,outline:btn?`4px solid rgba(217,66,59,${0.4+0.6*ring})`:'none'}}><div style={{width:34,height:34,borderRadius:9,background:'#9aa3b2'}}/><span style={{fontSize:22,fontWeight:800,color:'#4b5563'}}>送り主：サポート窓口？</span></div>
        <div style={{fontSize:27,fontWeight:800,marginTop:12,lineHeight:1.4,opacity:cl((s-st('e7'))/0.3)}}>アカウントの安全のために、確認をお願いします</div>
        <div style={{marginTop:16,background:'#2f6fed',color:'#fff',fontWeight:900,fontSize:28,textAlign:'center',padding:'12px 0',borderRadius:14,opacity:cl((s-st('e7')-0.5)/0.3)}}>確認する</div></div></div>}
    {sub>0&&<div style={{position:'absolute',left:1090,top:170,width:720,opacity:sub,fontFamily:SANS}}>
      <div style={{background:'rgba(255,255,255,.97)',padding:'26px 30px',boxShadow:'0 14px 40px rgba(0,0,0,.35)',color:INK}}>
        <div style={{display:'flex',alignItems:'center',gap:20}}><div style={{width:86,height:86,borderRadius:43,background:'#10131a',display:'flex',alignItems:'center',justifyContent:'center'}}><div style={{width:30,height:30,borderRadius:15,background:'#8fe0ff',boxShadow:'0 0 22px #8fe0ff'}}/></div><div><div style={{fontSize:38,fontWeight:900}}>超知能の前夜</div><div style={{fontSize:22,color:'#6b7280',fontWeight:700}}>AIの未来を、わかりやすく</div></div></div>
        <div style={{marginTop:20,background:push>0.5?'#9aa3b2':'#e02b20',color:'#fff',fontWeight:900,fontSize:36,textAlign:'center',padding:'14px 0',borderRadius:40,transform:`scale(${1-0.06*Math.sin(push*Math.PI)})`}}>{push>0.5?'登録済み':'チャンネル登録'}</div>
        <div style={{opacity:cl((s-st('e10'))/0.3),fontSize:24,fontWeight:700,color:'#4b5563',marginTop:14,textAlign:'center'}}>※ 鍵ではありません。押しても、何も開きません</div></div>
      {s>st('e11')-0.1&&<div style={{opacity:cl((s-st('e11')+0.1)/0.3),marginTop:18,background:'rgba(255,255,255,.97)',padding:'18px 26px',color:INK,boxShadow:'0 14px 40px rgba(0,0,0,.35)'}}><div style={{fontSize:22,fontWeight:800,color:'#6b7280'}}>コメント</div><div style={{fontSize:30,fontWeight:700,marginTop:6,minHeight:44,textDecoration:strike?'line-through':'none',color:strike?'#9aa3b2':INK}}>{typed}</div>{strike&&<div style={{fontSize:26,fontWeight:900,color:RED,marginTop:4}}>やっぱり書かないでください</div>}</div>}</div>}
  </>;};
const Ov6:React.FC<{s:number}>=({s})=><>
    <Dock o={dk(s,'r2','r3')} w={700} title={'反論1　「AIだけで乗っ取った」は言い過ぎ'}><T2 c={'#1f9d55'}>その通りです</T2><T2 k={rk(s,'r2','どの')}>目標と大事な決断は、どの事件でも人間</T2><T2 k={rk(s,'r3')} c={RED}>いまのAI ＝ 泥棒が雇った、眠らない作業員</T2></Dock>
    <Dock o={dk(s,'r4','r4')} w={700} title={'反論2　AIはまだ間違える'}><T2 c={'#1f9d55'}>その通りです</T2><T2 k={rk(s,'r4','ただ')} c={RED}>違うのは、やり直すまでの速さ</T2></Dock>
    <Dock o={dk(s,'r5','r6')} w={700} title={'反論3　会社の発表は、宣伝では？'}><T2>XBOW・Mythosの数字は、会社自身の発表</T2><T2 k={rk(s,'r6')} c={BLUE}>だから、国の研究所と大会の数字を並べた</T2></Dock>
    <Dock o={dk(s,'r8','r8')} w={720} c={'#36d27a'} title={'緑　確かなこと'}><T2 k={rk(s,'r8','AIを')}>・AIを使った侵入が、10時間未満で進んだ</T2><T2 k={rk(s,'r8','やり切れる')}>・やり切れる仕事の長さが、月の単位で伸びている</T2><T2 k={rk(s,'r8','直す')}>・直す速さが、追いついていない</T2></Dock>
    <Dock o={dk(s,'r9','r9')} w={720} c={YEL} title={'黄色　まだ見立てのこと'}><T2 k={rk(s,'r9','おとり')}>・おとりの侵入者がAIだったこと</T2><T2 k={rk(s,'r9','「人間')}>・「人間なら2週間」という比べ方</T2></Dock>
    <Dock o={dk(s,'r10','r11')} w={720} c={'#9aa3b2'} title={'灰色　誰にも分からないこと'}><T2 k={rk(s,'r10','今日')}>・今日の予想の年号</T2><T2 k={rk(s,'r10','そして')}>・超知能は、泥棒の側か、守り手の側か</T2><T2 k={rk(s,'r11')} c={VIO}>・それとも、両方の顔で同じ玄関に立つのか</T2></Dock>
  </>;

export const Ov2:React.FC<{s:number}>=({s})=>{if(s<X0()-3)return null;const S=shotAt(s);
  return <>
    {S?.set==='G2'&&<Ov2b s={s}/>}
    {S?.set==='G3'&&<Ov3 s={s}/>}{S?.set==='G4'&&<Ov4 s={s}/>}{S?.set==='G5'&&<Ov5 s={s}/>}{S?.set==='G6'&&<Ov6 s={s}/>}{(S?.set==='L'||S?.set==='F')&&<OvLF s={s}/>}
    <Year s={s}/>
    <Label s={s}/><Doors s={s}/>
  </>;};
