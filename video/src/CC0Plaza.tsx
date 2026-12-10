// 比べ用：方針Cのお試し「本の広場」（hyb/World3D の BookPlaza）と同じ配置・同じカメラを、無料（CC0）の3Dモデルで組んだ版。
// 主役の本（OpenBook）・山・雲・ベンチは今のキットのまま。建物・人・車・木・道・街灯を CC0 のモデルに置きかえた。
import React,{useMemo} from 'react';
import {Composition,useCurrentFrame,interpolate,Easing} from 'remotion';
import {DayStage,OpenBook,BookPlaza} from './hyb/World3D';
import {Bench,Mountain,Cloud} from './TownKit';
import {Model,Char,CharWalker,CC0_PEOPLE,SKIN} from './CC0Kit';

const ez=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.inOut(Easing.cubic)});
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const rnd=(s:number)=>()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};
const face=(p:number[])=>Math.atan2(-p[0],-p[2]);   // 広場の真ん中を向く（モデルの前＝+z）
const TREE=[{n:'Tree1',c:{'Material.001':'#7a5233','Material.005':'#6fae4f'}},{n:'Tree2',c:{Tree:'#7a5233',Leaves:'#5f9e45'}},{n:'Tree3',c:{Tree:'#7a5233',Leaves:'#78b856'}}];
const base={White:'#ffffff',Black:'#3a3a3a',Glass:'#9fcbe2',Windows:'#9fcbe2',Wood:'#b07a4c',DarkWood:'#7a5233',DarkBrown:'#6b4a2f'};
const PAL:Record<string,string>[]=[
  {...base,Main:'#f3e5c9',Bricks:'#e4d0ac',Light:'#fff7e8',Dark:'#c8643f',RoofBricks:'#c8643f'},
  {...base,Main:'#e2ecf4',Bricks:'#c9d8e5',Light:'#f7fbff',Dark:'#4f7fb0',RoofBricks:'#4f7fb0'},
  {...base,Main:'#f5dcd2',Bricks:'#e7c3b4',Light:'#fff3ee',Dark:'#b8463a',RoofBricks:'#b8463a'},
  {...base,Main:'#e4f0e6',Bricks:'#cbe0d0',Light:'#f6fbf7',Dark:'#3f8a5a',RoofBricks:'#3f8a5a'},
  {...base,Main:'#ebedf0',Bricks:'#d5d9df',Light:'#fafbfc',Dark:'#6b7787',RoofBricks:'#6b7787'},
];
// 建物（名前, x, z, 高さ, 色）。CC0の建物は今のキットより幅があるので、重ならないよう少し外へ広げた
const RING:[string,number,number,number,number][]=[['2Story_GableRoof_Mat',-5.8,-3.0,2.2,0],['1Story_GableRoof_Mat',-7.4,-0.1,1.5,2],['2Story_Sign_Mat',-2.9,-5.7,2.0,1],['1Story_Sign_Mat',2.9,-5.7,1.5,2],['2Story_Columns_Mat',0,-7.8,2.4,4],['2Story_Balcony_Mat',5.8,-3.0,2.2,3],['3Story_Balcony_Mat',7.6,-0.1,2.9,0]];
const BACK:[string,number,number,number,number][]=[['6Story_Stack_Mat',-4.2,-11.2,5.0,4],['3Story_Slim_Mat',-1.9,-11.8,3.2,1],['4Story_Center_Mat',2.4,-11.4,4.2,0],['4Story_Wide_2Doors_Roof_Mat',6.0,-11.2,2.8,4]];
const nearBldg=(x:number,z:number)=>[...RING,...BACK].some(b=>Math.hypot(b[1]-x,b[2]-z)<2.3);
const BUSH=[{n:'Bush2',c:{Tree:'#6b4a2f',Leaves:'#5c9a43'}},{n:'Bush3',c:{'Tree.001':'#6b4a2f',Leaves:'#6aa84c'}}];

// 歩道の上面が地面+12cm、車道が地面+3cmになる高さに沈めて置く。2車線の道（タイル1枚＝3.6四方、車道の幅1.2、両側に歩道）。x方向に伸びる
const Street:React.FC<{z:number,from:number,to:number}>=({z,from,to})=>{const T=3.6;const n=Math.ceil((to-from)/T);
  return <>{Array.from({length:n},(_,i)=><Model key={i} name="Street_Straight" at={[from+T/2+i*T,-0.33,z]} w={T} shade={false} floor/>)}</>;};
// 走る車：+x へ進む車は rotY=0（モデルの前が+x）、-x へ進む車は rotY=π。日本と同じ左側通行
const Drive:React.FC<{f:number,z:number,dir:1|-1,v:number,off:number,name:string,len:number}>=({f,z,dir,v,off,name,len})=>{
  const x=dir>0?((f*v+off)%26)-13:13-((f*v+off)%26);
  return <Model name={name} at={[x,0.03,z]} rotY={dir>0?0:Math.PI} w={len} map="CarTexture.png"/>;};

export const BookPlazaCC0:React.FC<{turnAt?:number}>=({turnAt=150})=>{
  const f=useCurrentFrame();
  const k=ez(f,0,280);const k2=ez(f,280,720);
  const cam=mix(mix([9.5,6.4,13.5],[3.4,2.5,6.2],k),[2.6,2.3,5.2],k2);
  const look=mix(mix([0,0.9,0],[0,1.15,0],k),[0.1,1.15,0],k2);
  const turn=ez(f,turnAt,turnAt+28);
  const T=useMemo(()=>{const r=rnd(11);return Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2+r()*0.2;const d=6.6+r()*1.6;return [Math.cos(a)*d,0,Math.sin(a)*d-1.5,r()];});},[]);
  const crowd=[[-1.6,0,1.5],[-0.9,0,2.1],[0.2,0,2.4],[1.2,0,2.0],[1.9,0,1.2],[-2.2,0,0.4],[2.4,0,0.1]];
  const acts=['Idle','Victory','Idle','PickUp','Idle','Idle','Victory'];
  return <DayStage cam={cam} look={look} fov={36} tag="本の広場CC0">
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.012,0]}><circleGeometry args={[3.4,64]}/><meshStandardMaterial color="#efe4d2" roughness={0.95}/></mesh>
    <OpenBook at={[0,0,0]} s={1.15} turn={turn} a={['AI 2027',['AIが人類を','追い越す予言']]} b={['2025年4月',['公開された','未来の物語']]} c={['答え合わせ',['2026年12月9日','技術は5か月早い']]}/>
    {crowd.map((q,i)=><Char key={i} name={CC0_PEOPLE[(i*5)%12]} at={q} rotY={face(q)} h={i===3?0.62:0.82} act={acts[i]} t0={i*0.7} skin={SKIN[i%4]}/>)}
    <Bench at={[-2.6,0,-1.4]} rotY={0.9}/><Bench at={[2.6,0,-1.4]} rotY={-0.9}/>
    {[[-3.2,1.4],[3.2,1.4],[-3.2,-2.2],[3.2,-2.2]].map((q,i)=><Model key={i} name="Streetlight_Single" at={[q[0],0,q[1]]} h={1.7}/>)}
    {/* 手前の道（2車線）と、歩道を歩く人 */}
    <Street z={5.2} from={-14.4} to={14.4}/>
    <Drive f={f} z={4.92} dir={1} v={0.05} off={0} name="SimpleCar" len={1.05}/>
    <Drive f={f} z={5.48} dir={-1} v={0.04} off={9} name="Truck" len={1.2}/>
    <Drive f={f} z={4.92} dir={1} v={0.05} off={13} name="SimpleCar" len={1.05}/>
    {[0,1,2,3].map(i=><CharWalker key={i} name={CC0_PEOPLE[(i*3+1)%12]} dur={900} phase={i*0.137+0.05} skin={SKIN[(i+1)%4]} h={0.82} from={i%2?[10,0.10,3.95]:[-10,0.10,6.45]} to={i%2?[-10,0.10,3.95]:[10,0.10,6.45]}/>)}
    {/* まわりの町：家・店・ビル（広場の方を向く） */}
    {RING.map(([n,x,z,h,c],i)=><Model key={i} name={n} at={[x,0,z]} rotY={face([x,0,z])} h={h} colors={PAL[c]}/>)}
    {BACK.map(([n,x,z,h,c],i)=><Model key={'b'+i} name={n} at={[x,0,z]} h={h} colors={PAL[c]}/>)}
    {T.map((q,i)=>{if(q[2]>3.0||nearBldg(q[0],q[2]))return null;if(q[3]>0.5){const t=TREE[i%3];return <Model key={i} name={t.n} at={[q[0],0,q[2]]} h={1.7+q[3]*0.6} colors={t.c}/>;}const b=BUSH[i%2];return <Model key={i} name={b.n} at={[q[0],0,q[2]]} h={0.55} colors={b.c}/>;})}
    <Mountain at={[-14,0,-26]} h={6} r={6}/><Mountain at={[8,0,-30]} h={8} r={7}/><Mountain at={[22,0,-24]} h={5} r={5} snow={false}/>
    <Cloud at={[-6+f*0.004,7.5,-18]} s={2.2} seed={1}/><Cloud at={[7+f*0.003,8.5,-22]} s={2.6} seed={2}/><Cloud at={[16+f*0.003,6.5,-16]} s={1.6} seed={3}/>
  </DayStage>;};

export const RootPlazaCmp=()=><>
  <Composition id="PlazaKit" component={BookPlaza} durationInFrames={720} fps={30} width={1920} height={1080}/>
  <Composition id="PlazaCC0" component={BookPlazaCC0} durationInFrames={720} fps={30} width={1920} height={1080}/>
</>;
