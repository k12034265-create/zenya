// 「超知能に育てられる、最初の子どもたち」の場所
import React from 'react';
import * as THREE from 'three';
import {RBox,Peg,SOFT} from './SoftKit';
import {V,Shade,rnd,Plush,Blocks,Books,ToyBot,Crib,WallClock,BLUE,CREAM,Person} from './CKparts';
import {Spot} from './C10parts';
import {st,en,at,ease,fo,cl,dur} from './ckscript';
const RED='#d9423b';
export const Floor:React.FC<{c:string}>=({c})=><mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[40,40]}/><meshStandardMaterial color={c} roughness={1}/></mesh>;
export const BackWall:React.FC<{z:number,c:string}>=({z,c})=><mesh position={[0,2.5,z]}><boxGeometry args={[40,5,0.05]}/><meshStandardMaterial color={c} roughness={1}/></mesh>;
export const Win:React.FC<{at:number[],night?:boolean,w?:number,h?:number}>=({at,night=false,w=1.5,h=1.1})=><group position={at as any}>
  <RBox w={w+0.16} h={h+0.16} d={0.05} r={0.02} at={[0,-0.08,0.03]} color={night?'#4a4e5a':'#f6f1e6'} shadow={false}/>
  <mesh position={[0,h/2,0.062]}><planeGeometry args={[w,h]}/><meshBasicMaterial color={night?'#1b2740':'#cfe6f3'} toneMapped={false}/></mesh>
  <mesh position={[0,h/2,0.066]}><boxGeometry args={[0.035,h,0.012]}/><meshStandardMaterial color={night?'#4a4e5a':'#f6f1e6'}/></mesh>
  <mesh position={[0,h/2,0.066]}><boxGeometry args={[w,0.035,0.012]}/><meshStandardMaterial color={night?'#4a4e5a':'#f6f1e6'}/></mesh>
  {night&&<mesh position={[w*0.27,h*0.74,0.07]}><circleGeometry args={[0.09,24]}/><meshBasicMaterial color={'#f1e7c4'} toneMapped={false}/></mesh>}
</group>;

// ================= 定点：子ども部屋（原点） =================
export const SHELF_H=0.9,SHELF_Z=-2.05;
export const RAB=V(0.78,SHELF_H,SHELF_Z+0.02);   // 棚の上のうさぎ
export const TOYX={blocks:-0.75,books:-0.25,bot:0.26};
export const CRIB_AT=V(-2.75,0,-1.35);
export const BOOK_AT=V(0.35,0,-0.35);            // ラグの上の開いた絵本
export const CHART_X=[-1.62,-1.32];              // 壁の「のび比べ」：左＝親、右＝AI
export const CHART_Y0=0.35,CHART_H=1.75;
// 試算：その子が話した時間の合計（時間）。年齢 a 歳の終わりまで
export const hoursAt=(a:number)=>{let ai=0,pa=0;for(let y=0;y<20;y++){const k=cl(a-y);if(k<=0)break;const d=y<2?0.25:y<3?0.5:y<6?1:y<13?2:4;const p=y<6?2:y<13?1:0.5;ai+=d*365*k;pa+=p*365*k;}return [ai,pa];};
export const chartAge=(s:number)=>20*ease((s-st('k4')+0.2)/(dur('k4')+0.2))*0.999;
export const Room:React.FC<{s:number,night:boolean,f?:{[k:string]:number},u?:number}>=({s,night,f={},u=0})=>{
  const lit=night?ease((s-0.35)/0.5):1;const tilt=0.1*Math.sin(s*0.9)*0;
  const age=f.chart===1?10.5+4.2*ease(u*1.3):f.chart===2?19.99:chartAge(s);const [ai,pa]=hoursAt(age);const MAXH=18000;const showChart=s<st('k5')+0.5||!!f.chart;const eyes=f.eyes||0;const botLit=f.botdim===undefined?(eyes>=3?1:0):f.botdim===0?1:f.botdim===1?1-ease(u*1.2):0;
  const ribbit=s>=st('c9')-0.5&&s<=en('c9')+0.5;const lean=ribbit?0.35*ease((s-st('c9'))/1.2):0;
  return <group>
    <Floor c={night?'#6f6252':'#dcc4a0'}/><BackWall z={-2.4} c={night?'#56596a':'#f3ead8'}/>
    <RBox w={40} h={0.1} d={0.03} r={0.01} at={[0,0,-2.36]} color={night?'#6a6d7d':'#fbf7ee'} shadow={false}/>
    <Win at={[2.6,1.25,-2.4]} night={night}/>
    {/* ラグと開いた絵本 */}
    <mesh position={[0.3,0.006,-0.5]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[1.15,48]}/><meshStandardMaterial color={night?'#5d7482':'#bcd4de'} roughness={1}/></mesh>
    <group position={BOOK_AT} rotation={[0,0.25,0]}>
      <Shade at={[0,0.006,0]} w={0.75} d={0.5} o={0.3}/>
      {[-1,1].map(k=><group key={k} position={[k*0.165,0.012,0]} rotation={[0,0,k*0.07]}><mesh position={[0,0.012,0]}><boxGeometry args={[0.33,0.022,0.42]}/><meshStandardMaterial color={'#fbf6ea'} roughness={0.9}/></mesh>
        <mesh position={[0,0.0245,-0.06]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.085,24]}/><meshStandardMaterial color={k<0?'#f2c94c':'#7fb685'} roughness={1}/></mesh>
        {[0.1,0.14].map(z=><mesh key={z} position={[0,0.0245,z]}><boxGeometry args={[0.22,0.002,0.014]}/><meshStandardMaterial color={'#b9b2a3'}/></mesh>)}</group>)}
      <mesh position={[0,0.005,0]}><boxGeometry args={[0.7,0.01,0.45]}/><meshStandardMaterial color={'#e77f67'} roughness={0.9}/></mesh>
    </group>
    {/* 棚（定点）：上の面が SHELF_H */}
    <Shade at={[0,0,SHELF_Z]} w={2.6} d={0.75} o={0.3}/>
    <RBox w={2.2} h={0.04} d={0.42} r={0.015} at={[0,SHELF_H-0.04,SHELF_Z]} color={night?'#b39a78':'#e8d5b5'} shadow={false}/>
    <RBox w={2.2} h={0.04} d={0.42} r={0.015} at={[0,0.42,SHELF_Z]} color={night?'#b39a78':'#e8d5b5'} shadow={false}/>
    <RBox w={2.2} h={0.06} d={0.42} r={0.015} at={[0,0,SHELF_Z]} color={night?'#b39a78':'#e8d5b5'} shadow={false}/>
    {[-1.08,0,1.08].map(x=><RBox key={x} w={0.04} h={SHELF_H} d={0.42} r={0.012} at={[x,0,SHELF_Z]} color={night?'#a58c6a':'#dcc7a3'} shadow={false}/>)}
    <mesh position={[0,SHELF_H/2,SHELF_Z-0.2]}><boxGeometry args={[2.2,SHELF_H,0.02]}/><meshStandardMaterial color={night?'#8f7a5e':'#d2bd9a'} roughness={1}/></mesh>
    {/* 棚の中のかご */}
    {[[-0.55,0.06,'#c9a57a'],[0.55,0.06,'#9fb7c9'],[-0.55,0.46,'#e9a15b'],[0.5,0.46,'#7fb685']].map(([x,y,c],i)=><RBox key={i} w={0.7} h={0.26} d={0.3} r={0.04} at={[x as number,y as number,SHELF_Z+0.02]} color={c as string} shadow={false}/>)}
    {/* 棚の上のおもちゃ：積み木・絵本・ロボット・うさぎ */}
    <Shade at={[TOYX.blocks,SHELF_H,SHELF_Z]} w={0.46} d={0.3} o={0.3}/><Blocks at={[TOYX.blocks,SHELF_H,SHELF_Z]} lit={eyes>=1?1:0}/>
    <Shade at={[TOYX.books,SHELF_H,SHELF_Z]} w={0.3} d={0.3} o={0.3}/><Books at={[TOYX.books,SHELF_H,SHELF_Z]} lit={eyes>=2?1:0}/>
    <Shade at={[TOYX.bot,SHELF_H,SHELF_Z]} w={0.38} d={0.28} o={0.3}/><ToyBot at={[TOYX.bot,SHELF_H,SHELF_Z]} lit={botLit}/>
    <Plush at={[RAB.x,RAB.y,RAB.z]} s={0.82} rotY={-0.12} lit={lit}/>
    {/* ベビーベッド。c9 ではうさぎが柵の上からのぞきこむ */}
    <Crib at={[CRIB_AT.x,0,CRIB_AT.z]} rotY={0.5} night={night}>{ribbit&&<Plush at={[0.28,0.925,-0.3]} s={0.7} rotY={0.1} lit={1} lean={lean} shadow={false}/>}</Crib>
    {/* 冒頭：ラグの上で絵本を読む親子 */}
    {s<st('k4')-0.15&&<><Person at={[-0.12,0,-1.05]} pose="sit" rotY={0.35} shirt={'#c98f7a'} long/><Person at={[0.62,0,-1.0]} pose="sit" k={0.55} head={1.25} rotY={-0.25} shirt={'#f2c94c'} pants={'#6f8fb3'} hair={'#5a4636'}/></>}
    {/* k4：身長計の横で大きくなっていく子 */}
    {s>=st('k4')-0.15&&showChart&&f.chart!==2&&<Person at={[-2.12,0,-2.05]} k={0.42+0.58*age/20} head={1.3-0.3*age/20} rotY={0.25} shirt={'#f2c94c'} pants={'#6f8fb3'} hair={'#5a4636'}/>}
    {/* k7：あなたの子ども・孫・甥や姪 */}
    {s>=st('k7')-0.2&&s<st('k8')-0.15&&[[-1.0,0.66,'#e77f67',1.12,false,'子ども'],[-0.42,0.52,'#7fb685',1.22,true,'孫'],[0.2,0.6,'#6fa8dc',1.15,false,'甥']].map(([x,k,c,hd,lg,w],i)=>{const u=ease((s-at('k7',w as string)+0.2)/0.3);return u<=0.02?null:<group key={i} position={[x as number,0,-1.2]} scale={u}><Person at={[0,0,0]} k={k as number} head={hd as number} long={lg as boolean} rotY={Math.PI+((x as number)<0?-0.2:0.2)} shirt={c as string}/></group>;})}
    {/* 壁の「のび比べ」（身長計のように、話した時間が上へ伸びる）。文字は画面に重ねる */}
    {showChart&&<group>
      <RBox w={0.86} h={CHART_H+0.3} d={0.02} r={0.01} at={[(CHART_X[0]+CHART_X[1])/2,CHART_Y0-0.15,-2.365]} color={night?'#d9d2c2':'#fbf7ee'} shadow={false}/>
      {Array.from({length:21},(_,i)=><mesh key={i} position={[(CHART_X[0]+CHART_X[1])/2,CHART_Y0+i/20*CHART_H,-2.352]}><boxGeometry args={[i%5?0.5:0.78,0.006,0.004]}/><meshStandardMaterial color={'#b9b2a3'}/></mesh>)}
      {[[CHART_X[0],pa,'#f08a3c'],[CHART_X[1],ai,BLUE]].map(([x,v,c],i)=>{const h=Math.max(0.004,(v as number)/MAXH*CHART_H);return <mesh key={i} position={[x as number,CHART_Y0+h/2,-2.345]}><boxGeometry args={[0.2,h,0.02]}/><meshStandardMaterial color={c as string} roughness={0.7}/></mesh>;})}
    </group>}
    {night&&<><pointLight position={[1.5,1.6,-1.2]} intensity={2.2} distance={5} decay={1.4} color={'#ffd9a8'}/><pointLight position={[-1.6,2.0,0.4]} intensity={1.6} distance={7} decay={1.3} color={'#9fb4e8'}/></>}
  </group>;};

// ================= 食卓（k3） =================
export const D0=V(40,0,0);const TT=0.74;
export const Table:React.FC<{s:number}>=({s})=><group position={D0}>
  <Floor c={'#7a6a58'}/><BackWall z={-2.6} c={'#5d5f6e'}/><Win at={[-1.8,1.3,-2.6]} night/>
  <Shade at={[0,0,0]} w={2.0} d={2.0} o={0.4}/>
  <mesh position={[0,TT-0.03,0]}><cylinderGeometry args={[0.8,0.8,0.06,48]}/><meshStandardMaterial color={'#c99560'} roughness={0.8}/></mesh>
  <mesh position={[0,(TT-0.06)/2,0]}><cylinderGeometry args={[0.07,0.11,TT-0.06,20]}/><meshStandardMaterial color={'#a8743f'} roughness={0.8}/></mesh>
  <mesh position={[0,0.02,0]}><cylinderGeometry args={[0.34,0.36,0.04,32]}/><meshStandardMaterial color={'#a8743f'} roughness={0.8}/></mesh>
  {[0,1,2].map(i=>{const a=i*2.094+0.5;const x=Math.sin(a),z=Math.cos(a);return <group key={i}>
    <mesh position={[x*0.5,TT+0.008,z*0.5]}><cylinderGeometry args={[0.13,0.1,0.016,32]}/><meshStandardMaterial color={'#fbf8f1'} roughness={0.5}/></mesh>
    <mesh position={[x*0.5+z*0.2,TT+0.045,z*0.5-x*0.2]}><cylinderGeometry args={[0.035,0.03,0.09,20]}/><meshStandardMaterial color={['#e77f67','#6fa8dc','#f2c94c'][i]} roughness={0.6}/></mesh>
    <group position={[x*1.12,0,z*1.12]} rotation={[0,a,0]} userData={{one:1}}><Shade at={[0,0,0]} w={0.6} d={0.6} o={0.35}/>
      <RBox w={0.42} h={0.05} d={0.42} r={0.02} at={[0,i===2?0.56:0.44,0]} color={i===2?'#f3ead9':'#6f8fb3'} shadow={false}/><RBox w={0.42} h={0.46} d={0.05} r={0.02} at={[0,i===2?0.6:0.48,0.19]} color={i===2?'#f3ead9':'#6f8fb3'} shadow={false}/>
      {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([p,q],j)=><RBox key={j} w={0.035} h={i===2?0.56:0.44} d={0.035} r={0.01} at={[p*0.18,0,q*0.18]} color={'#4b5563'} shadow={false}/>)}
      <Person at={[0,i===2?0.61:0.49,0.02]} pose="chair" rotY={Math.PI} k={i===2?0.55:0.9} head={i===2?1.25:1} shirt={['#c98f7a','#7d8fa8','#f2c94c'][i]} long={i===0} shadow={false}/></group></group>;})}
  <mesh position={[0,TT+0.06,0]}><cylinderGeometry args={[0.16,0.12,0.12,32]}/><meshStandardMaterial color={'#e9a15b'} roughness={0.7}/></mesh>
  {/* つり下げ照明 */}
  <mesh position={[0,2.9,0]}><cylinderGeometry args={[0.006,0.006,1.4,6]}/><meshStandardMaterial color={'#333'}/></mesh>
  <mesh position={[0,2.1,0]} userData={{float:1}}><coneGeometry args={[0.3,0.24,32,1,true]}/><meshStandardMaterial color={'#e9d7b5'} side={THREE.DoubleSide} roughness={0.8}/></mesh>
  <Spot position={[0,2.05,0]} target={[0,TT,0]} angle={0.85} penumbra={0.7} intensity={26} distance={6} decay={1.5} color={'#ffdcae'}/>
</group>;

// ================= 100人の子ども（k8：86人がAIを使う） =================
export const G0=V(0,0,40);
const USE86=(()=>{const a=Array.from({length:100},(_,i)=>i).sort((x,y)=>rnd(x*3.7)-rnd(y*3.7));return new Set(a.slice(0,86));})();
export const kidsN=(s:number)=>Math.round(86*cl((s-st('k8')-0.3)/Math.max(1.5,at('k8','86')-st('k8')+0.4)));
export const Kids:React.FC<{s:number}>=({s})=>{const n=kidsN(s);let c=0;return <group position={G0}>
  <Floor c={'#e7d7c1'}/>
  {Array.from({length:100},(_,i)=>{const x=(i%10-4.5)*0.46,z=(Math.floor(i/10)-4.5)*0.46;const use=USE86.has(i);const on=use&&(c++<n);
    return <group key={i} position={[x,0,z]}><Peg at={[0,0,0]} color={on?BLUE:SOFT.PEG[i%SOFT.PEG.length]}/>
      {on&&<mesh position={[0,0.19,0.115]} rotation={[-0.5,0,0]}><boxGeometry args={[0.06,0.1,0.01]}/><meshBasicMaterial color={'#bfe6ff'} toneMapped={false}/></mesh>}</group>;})}
</group>;};

// ================= 年表の道と5つの門（k9〜k11） =================
export const Y0=V(-40,0,0);export const GATE_Z=[0,-3.2,-6.4,-9.6,-12.8];export const GATE_T=['1歳','3歳','7歳','13歳','20歳'];
const GC=['#f2c94c','#7fb685','#6fa8dc','#e9a15b',RED];
export const gateOn=(s:number,i:number)=>{const t=i<4?at('k10',GATE_T[i]):at('k10','そして')+0.2;return ease((s-t+0.15)/0.45);};
export const Gates:React.FC<{s:number,gi?:number}>=({s,gi=-1})=>{const hot=ease((s-st('k11'))/0.5);return <group position={Y0}>
  <Floor c={'#dfe9d5'}/>
  <Person at={gi>=0?[gi>=3?0.95:0.3,0,GATE_Z[gi]+0.9]:[0.3,0,2.0]} k={gi>=0?[0.42,0.52,0.66,0.86,1.0][gi]:0.5} head={gi>=0?[1.3,1.25,1.15,1.05,1][gi]:1.25} rotY={Math.PI} shirt={'#f2c94c'} pants={'#6f8fb3'} hair={'#5a4636'}/>
  <mesh position={[0,0.012,-6]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[1.7,26]}/><meshStandardMaterial color={'#f3ead8'} roughness={1}/></mesh>
  {Array.from({length:24},(_,i)=><mesh key={i} position={[0,0.016,6-i*1.1]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.08,0.5]}/><meshStandardMaterial color={'#d9c7a6'}/></mesh>)}
  {GATE_Z.map((z,i)=>{const k=s<st('k10')-0.3?1:gateOn(s,i);const c=GC[i];const big=i===4?1+0.12*hot:1;return <group key={i} position={[0,0,z]} scale={[big,big*(0.25+0.75*k),big]}>
    <Shade at={[-1.05,0,0]} w={0.5} d={0.5} o={0.3}/><Shade at={[1.05,0,0]} w={0.5} d={0.5} o={0.3}/>
    {[-1.05,1.05].map(x=><RBox key={x} w={0.22} h={1.7} d={0.22} r={0.05} at={[x,0,0]} color={c} shadow={false}/>)}
    <RBox w={2.6} h={0.3} d={0.26} r={0.06} at={[0,1.7,0]} color={c} shadow={false}/>
    <RBox w={1.1} h={0.5} d={0.06} r={0.03} at={[0,1.6,0.14]} color={'#fbf7ee'} shadow={false}/></group>;})}
  {/* 道ばたの木 */}
  {[[-2.4,-1.5],[2.5,-4.8],[-2.6,-8],[2.4,-11],[-2.3,-14.5],[2.9,1.2]].map(([x,z],i)=><group key={i} position={[x,0,z]}><Shade at={[0,0,0]} w={1.0} d={1.0} o={0.28}/>
    <mesh position={[0,0.3,0]}><cylinderGeometry args={[0.06,0.08,0.6,12]}/><meshStandardMaterial color={'#a8743f'} roughness={0.9}/></mesh>
    <mesh position={[0,0.95,0]}><sphereGeometry args={[0.45,24,16]}/><meshStandardMaterial color={i%2?'#8fbf7f':'#6f9d63'} roughness={1}/></mesh></group>)}
</group>;};

// ================= おもちゃ売り場（c2・c3・c6） =================
export const S0=V(40,0,40);const SH=[0.5,1.05,1.6];
type Toy={x:number,r:number,kind:number,ai:boolean};
const TOYS:Toy[]=(()=>{const a:Toy[]=[];for(let r=0;r<3;r++)for(let i=0;i<6;i++){const k=(i+r*2)%4;a.push({x:-1.5+i*0.6,r,kind:k,ai:(i+r)%2===0||(r===1&&i===3)});}return a;})();
export const AI_TOYS=TOYS.filter(t=>t.ai).length;
export const goneN=(s:number)=>Math.floor(cl((s-st('c3')+0.2)/(dur('c3')-0.2))*AI_TOYS+0.001);
export const Store:React.FC<{s:number,back?:number}>=({s,back=0})=>{let ai=0;const t0=back>=2?1e9:st('c3')-0.2,step=(dur('c3')-0.2)/AI_TOYS;const bar=back>=2?0:ease((s-st('c6')+0.1)/0.7);
  return <group position={S0}>
    <Floor c={'#e4dccd'}/><BackWall z={-1.0} c={'#f1ebe0'}/>
    <Shade at={[0,0,-0.5]} w={4.3} d={0.9} o={0.3}/>
    {[-1.9,1.9].map(x=><RBox key={x} w={0.06} h={2.25} d={0.5} r={0.015} at={[x,0,-0.5]} color={'#c9d2d9'} shadow={false}/>)}
    {SH.map(y=><RBox key={y} w={3.86} h={0.04} d={0.5} r={0.012} at={[0,y-0.04,-0.5]} color={'#fbf8f1'} shadow={false}/>)}
    <RBox w={3.86} h={0.14} d={0.5} r={0.012} at={[0,0,-0.5]} color={'#c9d2d9'} shadow={false}/>
    <RBox w={3.86} h={0.05} d={0.5} r={0.012} at={[0,2.2,-0.5]} color={'#c9d2d9'} shadow={false}/>
    {/* 値札のレール */}
    {SH.map(y=><RBox key={'p'+y} w={3.86} h={0.05} d={0.012} r={0.004} at={[0,y-0.05,-0.245]} color={'#f2c94c'} shadow={false}/>)}
    {TOYS.map((t,i)=>{const y=SH[t.r];let k=0;if(t.ai){const j=ai++;k=cl((s-t0-j*step)/0.55);}
      // AI入りは棚から前へ出て、下の段ボール箱へ落ちる
      const px=t.x+(0.9-t.x)*ease(k)*0.0,py=y+(k>0?Math.sin(Math.min(1,k)*Math.PI)*0.25-ease(k)*(y-0.2):0),pz=-0.5+ease(Math.min(1,k*1.6))*1.25;const sc=1-0.15*k;
      if(k>=1)return null;const lit=t.ai?1:0;
      return <group key={i} position={[px,py,pz]} scale={sc} userData={k>0?{float:1}:{}}>
        {k<=0&&<Shade at={[0,0,0]} w={0.42} d={0.34} o={0.26}/>}
        {t.kind===0&&<Plush at={[0,0,0]} s={0.56} lit={lit} shadow={false}/>}
        {t.kind===1&&<Plush at={[0,0,0]} s={0.56} kind="bear" lit={lit} shadow={false}/>}
        {t.kind===2&&<group scale={0.85}><ToyBot at={[0,0,0]} lit={lit}/></group>}
        {t.kind===3&&(t.ai?<Plush at={[0,0,0]} s={0.56} color={'#c8d9e6'} lit={lit} shadow={false}/>:<group scale={0.9}><Blocks at={[0,0,0]}/></group>)}
      </group>;})}
    <Person at={[1.2,0,1.5]} rotY={Math.PI+0.25} shirt={'#7fb685'} long/><Person at={[0.68,0,1.4]} k={0.6} head={1.2} rotY={Math.PI+0.1} shirt={'#f2c94c'} pants={'#6f8fb3'} hair={'#5a4636'}/>
    {/* 回収用の段ボール箱（手前の床） */}
    {s>st('c3')-0.6&&<group position={[0,0,0.8]}><Shade at={[0,0,0]} w={4.4} d={0.9} o={0.3}/>
      <RBox w={3.9} h={0.03} d={0.6} r={0.01} at={[0,0,0]} color={'#b8916a'} shadow={false}/>
      <RBox w={3.9} h={0.42} d={0.03} r={0.01} at={[0,0,0.29]} color={'#c9a57a'} shadow={false}/><RBox w={3.9} h={0.42} d={0.03} r={0.01} at={[0,0,-0.29]} color={'#b8916a'} shadow={false}/>
      {[-1.94,1.94].map(x=><RBox key={x} w={0.03} h={0.42} d={0.6} r={0.01} at={[x,0,0]} color={'#b8916a'} shadow={false}/>)}</group>}
    {/* 販売停止のバー（c6：赤白のしま。文字は画面に重ねる） */}
    {bar>0&&<group position={[0,1.15+(1-bar)*1.6,-0.229]} userData={bar<1?{float:1}:{}}>{Array.from({length:14},(_,i)=><mesh key={i} position={[-1.82+i*0.28,0,0]}><boxGeometry args={[0.28,0.14,0.04]}/><meshStandardMaterial color={i%2?'#fbf8f1':RED} roughness={0.6}/></mesh>)}</group>}
  </group>;};

// ================= 台所とクマのぬいぐるみ（c5） =================
export const K0=V(-40,0,40);
export const Kitchen:React.FC<{s:number}>=({s})=>{const open=0.16*ease((s-at('c5','マッチ'))/0.8);const gray=ease((s-at('c5','マッチ'))/0.5);
  return <group position={K0}>
    <Floor c={'#d9cdb8'}/><BackWall z={-1.3} c={'#eef0ea'}/>
    <Shade at={[0.5,0,-0.95]} w={3.4} d={0.95} o={0.3}/>
    <RBox w={3.0} h={0.84} d={0.62} r={0.02} at={[0.5,0,-0.98]} color={'#f6f1e6'} shadow={false}/>
    <RBox w={3.06} h={0.04} d={0.66} r={0.012} at={[0.5,0.84,-0.98]} color={'#b9b2a3'} shadow={false}/>
    {/* 引き出し：上段のまん中が少し開く */}
    {[0,1,2].map(i=>[0,1,2].map(j=>{const mid=i===1&&j===2;return <group key={i+'_'+j} position={[-0.46+i*0.96,0.08+j*0.25,-0.66+(mid?open:0)]}>
      <RBox w={0.9} h={0.22} d={0.03} r={0.012} at={[0,0,0]} color={mid?'#'+new THREE.Color('#e8e1d2').lerp(new THREE.Color('#9aa0a8'),gray).getHexString():'#e8e1d2'} shadow={false}/>
      {mid&&open>0.01&&<mesh position={[0,0.1,-open/2-0.01]}><boxGeometry args={[0.84,0.18,open+0.02]}/><meshStandardMaterial color={'#d9d1c0'} roughness={0.9}/></mesh>}
      <mesh position={[0,0.11,0.03]} rotation={[0,0,Math.PI/2]}><capsuleGeometry args={[0.012,0.16,6,12]}/><meshStandardMaterial color={'#8d939c'} metalness={0.6} roughness={0.4}/></mesh></group>;}))}
    {/* 調理台の上：鍋と、灰色の小箱（マッチ箱） */}
    <mesh position={[-0.4,0.88+0.09,-1.0]}><cylinderGeometry args={[0.17,0.15,0.18,32]}/><meshStandardMaterial color={'#c9d2d9'} metalness={0.5} roughness={0.4}/></mesh>
    <RBox w={0.13} h={0.04} d={0.08} r={0.006} at={[1.35,0.88,-0.82]} rotY={0.4} color={'#'+new THREE.Color('#d8c9a8').lerp(new THREE.Color('#9aa0a8'),gray).getHexString()} shadow={false}/>
    <Win at={[0.5,1.35,-1.3]} w={1.3} h={0.8}/>
    {/* クマのぬいぐるみ（床に座って、こちらを向く） */}
    <Plush at={[-0.9,0,0.35]} s={1.05} kind="bear" rotY={0.5} lit={1}/>
    <Person at={[0.0,0,0.4]} pose="sit" k={0.6} head={1.2} rotY={Math.PI+1.0} shirt={'#f2c94c'} pants={'#6f8fb3'} hair={'#5a4636'}/>
  </group>;};

// ================= 30年前の卵形のおもちゃ（c7・c8） =================
export const E0=V(0,0,-40);export const ETOP=0.76;
export const Egg:React.FC<{s:number}>=({s})=>{const hop=Math.abs(Math.sin(s*3.2))*0.012;const heart=fo(s,at('c8','世話')-0.2,en('c8')+0.3,0.3,0.3);
  return <group position={E0}>
    <Floor c={'#dcc4a0'}/><BackWall z={-2.2} c={'#f3ead8'}/><Win at={[-1.6,1.2,-2.2]}/>
    <Shade at={[0,0,0]} w={2.3} d={1.3} o={0.3}/>
    <RBox w={2.0} h={0.05} d={1.0} r={0.02} at={[0,ETOP-0.05,0]} color={'#c99560'} shadow={false}/>
    {[[-0.92,-0.42],[0.92,-0.42],[-0.92,0.42],[0.92,0.42]].map(([x,z])=><RBox key={x+'_'+z} w={0.06} h={ETOP-0.05} d={0.06} r={0.015} at={[x,0,z]} color={'#a8743f'} shadow={false}/>)}
    {/* 卵形の小さなゲーム機（寝かせて置く）。液晶の中のドットの生き物がはねる */}
    <group position={[-0.32,ETOP-0.012,0.12]} rotation={[-1.05,0,0.12]}>
      <mesh position={[0,0.115,0.03]} scale={[1,1.2,0.42]} userData={{allowSink:1}}><sphereGeometry args={[0.1,32,24]}/><meshStandardMaterial color={'#f4a9c0'} roughness={0.45}/></mesh>
      <mesh position={[0,0.125,0.073]}><boxGeometry args={[0.1,0.085,0.006]}/><meshStandardMaterial color={'#c7d3b5'} roughness={0.4}/></mesh>
      {[[0,0],[-1,0],[1,0],[0,1],[-1,1],[1,1],[0,2],[-1,-1],[1,-1]].map(([x,y],i)=><mesh key={i} position={[x*0.0105,0.118+y*0.0105+hop,0.0775]}><boxGeometry args={[0.0095,0.0095,0.002]}/><meshBasicMaterial color={'#2f3a2a'}/></mesh>)}
      {heart>0&&[[0,0],[-1,1],[1,1],[0,1]].map(([x,y],i)=><mesh key={'h'+i} position={[0.032+x*0.006,0.148+y*0.006,0.0775]}><boxGeometry args={[0.0055,0.0055,0.002]}/><meshBasicMaterial color={RED}/></mesh>)}
      {[-0.03,0,0.03].map(x=><mesh key={x} position={[x,0.045,0.066]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.009,0.009,0.008,16]}/><meshStandardMaterial color={'#fbf8f1'}/></mesh>)}
      <mesh position={[0,0.245,0.03]}><torusGeometry args={[0.018,0.004,8,24]}/><meshStandardMaterial color={'#c9ccd2'} metalness={0.8} roughness={0.3}/></mesh>
    </group>
    <Shade at={[-0.32,ETOP,0.06]} w={0.34} d={0.4} o={0.32}/>
    <Shade at={[0.48,ETOP,-0.12]} w={0.5} d={0.42} o={0.32}/>
    <Plush at={[0.48,ETOP,-0.12]} s={0.72} rotY={-0.45} lit={ease((s-st('c9')+0.3)/0.5)} shadow={false}/>
  </group>;};

// ================= 1958年の実験室：針金の母と布の母（c11〜c14） =================
export const H0=V(40,0,-40);export const WIRE_X=-0.8,CLOTH_X=0.8;
const Mother:React.FC<{x:number,cloth:boolean}>=({x,cloth})=><group position={[x,0,0]}>
  <Shade at={[0,0,-0.1]} w={0.75} d={0.9} o={0.32}/>
  <RBox w={0.5} h={0.05} d={0.6} r={0.015} at={[0,0,-0.05]} color={'#b8916a'} shadow={false}/>
  <group position={[0,0.05,-0.26]} rotation={[0.52,0,0]}>
    {cloth?<><mesh position={[0,0.36,0]} userData={{allowSink:1}}><cylinderGeometry args={[0.15,0.16,0.72,32]}/><meshStandardMaterial color={'#eadcc4'} roughness={1}/></mesh>{[0.1,0.23,0.36,0.49,0.62].map(h=><mesh key={h} position={[0,h,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[0.156,0.012,8,40]}/><meshStandardMaterial color={'#dccbac'} roughness={1}/></mesh>)}</>
      :<><mesh position={[0,0.36,0]} userData={{allowSink:1}}><cylinderGeometry args={[0.13,0.14,0.72,14,7,true]}/><meshStandardMaterial color={'#8d939c'} wireframe metalness={0.6} roughness={0.4}/></mesh>
        <mesh position={[0,0.36,0]}><cylinderGeometry args={[0.02,0.02,0.72,8]}/><meshStandardMaterial color={'#a8743f'}/></mesh>
        {/* 哺乳びん */}
        <group position={[0,0.5,0.15]} rotation={[1.1,0,0]}><mesh><cylinderGeometry args={[0.035,0.035,0.12,16]}/><meshStandardMaterial color={'#fbf8f1'} roughness={0.3}/></mesh><mesh position={[0,0.075,0]}><coneGeometry args={[0.02,0.04,12]}/><meshStandardMaterial color={'#e9a15b'}/></mesh></group></>}
    {/* 頭 */}
    {cloth?<group position={[0,0.82,0]}><mesh><sphereGeometry args={[0.13,28,20]}/><meshStandardMaterial color={'#eadcc4'} roughness={1}/></mesh>
        {[-1,1].map(k=><mesh key={k} position={[k*0.05,0.02,0.115]}><sphereGeometry args={[0.02,14,10]}/><meshStandardMaterial color={'#2a2f3a'}/></mesh>)}
        {[-1,1].map(k=><mesh key={'e'+k} position={[k*0.125,0.04,0]} scale={[0.5,1,1]}><sphereGeometry args={[0.05,16,12]}/><meshStandardMaterial color={'#eadcc4'} roughness={1}/></mesh>)}</group>
      :<group position={[0,0.8,0]}><mesh><boxGeometry args={[0.16,0.14,0.14]}/><meshStandardMaterial color={'#c9a57a'} roughness={0.8}/></mesh>
        {[-1,1].map(k=><mesh key={k} position={[k*0.04,0.01,0.072]}><boxGeometry args={[0.025,0.025,0.01]}/><meshStandardMaterial color={'#2a2f3a'}/></mesh>)}</group>}
  </group></group>;
// 子ザル：c12 の前半は針金の母でミルクを飲み、c13 で布の母へ歩いてしがみつく
export const monkeyK=(s:number)=>ease((s-at('c12','ミルクの出ない')+0.2)/1.6);
export const Harlow:React.FC<{s:number}>=({s})=>{const k=monkeyK(s);const x=WIRE_X+(CLOTH_X-WIRE_X)*k;const walk=Math.sin(k*Math.PI);const y=0.4-0.28*walk;const z=0.2+0.3*walk;const hug=k>0.95?1:0;
  return <group position={H0}>
    <Floor c={'#d8d3c6'}/><BackWall z={-1.5} c={'#e7e3d8'}/>
    <Shade at={[0,0,-0.1]} w={3.2} d={1.5} o={0.26}/>
    <RBox w={2.9} h={0.08} d={1.25} r={0.02} at={[0,0,-0.1]} color={'#efe9db'} shadow={false}/>
    <group position={[0,0.08,0]} userData={{one:1}}><Mother x={WIRE_X} cloth={false}/><Mother x={CLOTH_X} cloth/>
      <group position={[x,y,z]} rotation={[0.5*(1-walk),0,0]} scale={0.9}>
        {walk>0.15&&<Shade at={[0,-y+0.002,0]} w={0.36} d={0.3} o={0.3}/>}
        <mesh position={[0,0,0]} scale={[1,1.25,0.85]}><sphereGeometry args={[0.09,24,16]}/><meshStandardMaterial color={'#8a6440'} roughness={1}/></mesh>
        <mesh position={[0,0.15,0.01]}><sphereGeometry args={[0.07,24,16]}/><meshStandardMaterial color={'#8a6440'} roughness={1}/></mesh>
        <mesh position={[0,0.14,-0.05+0.1*(1-hug)]} scale={[1,0.9,0.5]}><sphereGeometry args={[0.045,16,12]}/><meshStandardMaterial color={'#e3c9a4'} roughness={1}/></mesh>
        {[-1,1].map(q=><group key={q}><mesh position={[q*0.07,0.17,0]} scale={[0.5,1,1]}><sphereGeometry args={[0.03,12,10]}/><meshStandardMaterial color={'#e3c9a4'} roughness={1}/></mesh>
          <mesh position={[q*0.09,0.04,-0.05]} rotation={[1.2,0,q*0.5]}><capsuleGeometry args={[0.022,0.1,6,10]}/><meshStandardMaterial color={'#8a6440'} roughness={1}/></mesh>
          <mesh position={[q*0.07,-0.09,-0.04]} rotation={[1.0,0,q*0.4]}><capsuleGeometry args={[0.024,0.08,6,10]}/><meshStandardMaterial color={'#8a6440'} roughness={1}/></mesh></group>)}
        <mesh position={[0,-0.1,0.08]} rotation={[-0.9,0,0]}><capsuleGeometry args={[0.012,0.16,6,8]}/><meshStandardMaterial color={'#8a6440'} roughness={1}/></mesh>
      </group></group>
  </group>;};

// ================= 夜中3時の寝室（c17〜c20：予測） =================
export const N0=V(-40,0,-40);export const PHONE=V(0.5,0.855,0.02);
// 2点をつなぐ腕（カプセル）
const Limb:React.FC<{a:number[],b:number[],r:number,color:string}>=({a,b,r,color})=>{const A=V(a[0],a[1],a[2]),B=V(b[0],b[1],b[2]);const d=B.clone().sub(A);const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize());return <mesh position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q}><capsuleGeometry args={[r,d.length(),6,12]}/><meshStandardMaterial color={color} roughness={0.9}/></mesh>;};
export const Night:React.FC<{s:number}>=({s})=>{const glow=0.7+0.3*ease((s-st('c18'))/0.6);const rock=Math.sin(s*1.4)*0.03;
  return <group position={N0}>
    <Floor c={'#4d4a52'}/><BackWall z={-1.9} c={'#3d4152'}/><Win at={[1.9,1.25,-1.9]} night/>
    <WallClock at={[-1.5,1.7,-1.875]} hour={3.0}/>
    <Crib at={[-1.55,0,-1.1]} rotY={0.25} night/>
    {/* ひじかけ椅子 */}<group userData={{one:1}}>
    <Shade at={[0.3,0,-0.3]} w={1.2} d={1.1} o={0.45}/>
    <RBox w={0.8} h={0.32} d={0.72} r={0.08} at={[0.3,0.1,-0.3]} color={'#7d8fa8'} shadow={false}/>
    <RBox w={0.8} h={0.75} d={0.2} r={0.08} at={[0.3,0.3,-0.62]} color={'#7d8fa8'} shadow={false}/>
    {[-0.15,0.75].map(x=><RBox key={x} w={0.16} h={0.5} d={0.72} r={0.07} at={[x,0.1,-0.3]} color={'#6f8099'} shadow={false}/>)}
    {[[-0.1,-0.6],[0.7,-0.6],[-0.1,0],[0.7,0]].map(([x,z],i)=><RBox key={i} w={0.06} h={0.1} d={0.06} r={0.02} at={[x,0,z]} color={'#4b5563'} shadow={false}/>)}
    {/* 親（人のコマ：顔は描かない）と、腕の中のおくるみ */}
    <group position={[0.3,0.42,-0.3]} rotation={[0,0,rock]}>
      <mesh position={[0,0.27,-0.02]}><capsuleGeometry args={[0.15,0.26,8,20]}/><meshStandardMaterial color={'#c98f7a'} roughness={0.9}/></mesh>
      <mesh position={[0,0.66,0]}><sphereGeometry args={[0.125,28,20]}/><meshStandardMaterial color={'#f3d2b3'} roughness={0.8}/></mesh>
      <mesh position={[0,0.705,-0.045]} scale={[1.04,0.9,1.0]}><sphereGeometry args={[0.125,28,20]}/><meshStandardMaterial color={'#4a3a30'} roughness={1}/></mesh>
      {[-1,1].map(k=><mesh key={k} position={[k*0.14,0.02,0.2]} rotation={[Math.PI/2,0,0]}><capsuleGeometry args={[0.065,0.3,6,14]}/><meshStandardMaterial color={'#5d6b82'} roughness={0.9}/></mesh>)}
      <mesh position={[-0.06,0.28,0.17]} rotation={[0,0,1.25]}><capsuleGeometry args={[0.085,0.2,8,16]}/><meshStandardMaterial color={'#fbf8f1'} roughness={1}/></mesh>
      <mesh position={[-0.2,0.31,0.17]}><sphereGeometry args={[0.062,20,14]}/><meshStandardMaterial color={'#f3d2b3'} roughness={0.8}/></mesh>
      {/* スマホを持つ腕：肩→ひじ→手。スマホは手の中 */}
      <Limb a={[0.17,0.4,0.0]} b={[0.24,0.24,0.14]} r={0.045} color={'#c98f7a'}/><Limb a={[0.24,0.24,0.14]} b={[0.2,0.34,0.3]} r={0.04} color={'#c98f7a'}/>
      <mesh position={[0.2,0.36,0.31]}><sphereGeometry args={[0.045,16,12]}/><meshStandardMaterial color={'#f3d2b3'} roughness={0.8}/></mesh>
      <group position={[0.2,0.435,0.32]} rotation={[-0.6,-0.25,0]}>
        <mesh><boxGeometry args={[0.085,0.17,0.01]}/><meshStandardMaterial color={'#1d2330'} roughness={0.4}/></mesh>
        <mesh position={[0,0,0.006]}><planeGeometry args={[0.075,0.155]}/><meshBasicMaterial color={'#cfe8ff'} toneMapped={false}/></mesh></group>
    </group>
    </group>
    <pointLight position={[PHONE.x,PHONE.y+0.08,PHONE.z+0.02]} intensity={0.9*glow} distance={2.2} decay={1.6} color={'#bfe0ff'}/>
    <pointLight position={[2.0,2.2,0.8]} intensity={1.5} distance={8} decay={1.2} color={'#8fa6d6'}/>
    {/* 床の常夜灯 */}
    <mesh position={[-0.75,0.07,-1.5]}><sphereGeometry args={[0.07,20,14]}/><meshBasicMaterial color={'#ffd9a0'} toneMapped={false}/></mesh>
    <pointLight position={[-0.75,0.25,-1.4]} intensity={0.9} distance={3} decay={1.5} color={'#ffcf99'}/>
  </group>;};
