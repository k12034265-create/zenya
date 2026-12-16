// 部屋と机まわりの部品キット（RoomKit）
// 部屋（床・壁・巾木・天井の明かり・窓・扉・観察室のガラス）／机・椅子・本棚と本・紙の束・ノート・封筒・ハンコ・
// マグとペン・ホワイトボード・電気スタンド・防犯カメラ・壁の時計・植木鉢・鍵つきの箱・ごみ箱
// 決まり（rules 11）:
//  ・1つの部品は1つの関数。at は「底の中心」（壁の物は壁の面の位置）。上に置く物は ROOM.DESK_TOP などの上面の高さから
//  ・影は形を決めた影（Shade）。角は丸める（RBox）。表面の模様は面から3mm手前
//  ・半透明は窓ガラス・観察室のガラスの1枚だけ（重ねない、入れ替えない）。文字は3Dに書かない
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {clayTex} from './ClayBase';
import {RBox,Shade,rgeo} from './SoftKit';
import {Strut,Pipe} from './InfraKit';

export const ROOM={
  WALL:'#f3e4cf',WALL2:'#ead7bf',BASE:'#d9b994',FLOOR:'#c9a77f',FLOOR2:'#b8936a',CEIL:'#f6f4ef',
  WOOD:'#c99560',WOOD2:'#a8743f',METAL:'#8d949c',METAL2:'#5d636b',BLACK:'#2b2e34',WHITE:'#f7f5f0',PAPER:'#fbf8f1',
  INK:'#9aa0a8',RED:'#d9423b',GREEN:'#6fae6a',LEAF:'#5f9b58',POT:'#c8754a',GLASS:'#cfe3ee',
  BOOK:['#b5473f','#3f6aa0','#d9a441','#5d8a5a','#7a5a8f','#e6dccb','#2f4a63','#c26a3a'],
  DESK_H:0.74,DESK_T:0.05,
};
export const DESK_TOP=ROOM.DESK_H+ROOM.DESK_T;
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};

// ---------- 模様 ----------
const texCache:{[k:string]:THREE.Texture}={};
const canvasTex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void,repeat?:[number,number])=>{
  const k=key+(repeat?repeat.join('x'):'');if(texCache[k])return texCache[k];
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d')!;draw(g);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;
  if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat[0],repeat[1]);}
  texCache[k]=t;return t;};
const rr=(g:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number)=>{g.beginPath();(g as any).roundRect(x,y,w,h,r);g.fill();};
// 板張りの床（1枚の模様を繰り返す）
const plankTex=(rep:number)=>canvasTex('plank',512,512,g=>{
  for(let r=0;r<8;r++){const off=(r%2)*180;for(let k=-1;k<3;k++){const x=off+k*360;const c=0.9+rnd(r*9+k)*0.12;
    g.fillStyle=`rgb(${Math.round(201*c)},${Math.round(167*c)},${Math.round(127*c)})`;g.fillRect(x,r*64,360,64);
    g.fillStyle='rgba(0,0,0,0.05)';for(let l=0;l<5;l++)g.fillRect(x+10,r*64+8+l*11+rnd(r+k+l)*4,340,1.5);
    g.fillStyle='rgba(60,40,20,0.35)';g.fillRect(x,r*64,2,64);}
    g.fillStyle='rgba(60,40,20,0.3)';g.fillRect(0,r*64,512,2);}},[rep,rep]);
// 紙に書かれた行（線だけ。文字は書かない）
const linesTex=(key:string,n:number,hl=-1)=>canvasTex('lines'+key,256,340,g=>{
  g.fillStyle=ROOM.PAPER;g.fillRect(0,0,256,340);g.fillStyle='#b9b4aa';rr(g,24,24,120,12,4);
  for(let i=0;i<n;i++){const w=150+rnd(i*7+n)*60;if(i===hl){g.fillStyle='#f6d64a';rr(g,20,58+i*24-4,w+8,18,3);}g.fillStyle='#c9c4ba';rr(g,24,58+i*24,w,9,3);}});
// 本の背の模様（帯と線）
const spineTex=(c:string,k:number)=>canvasTex('spine'+c+k,64,256,g=>{
  g.fillStyle=c;g.fillRect(0,0,64,256);g.fillStyle='rgba(255,255,255,0.55)';g.fillRect(8,30+k*8,48,6);g.fillRect(8,200-k*6,48,4);
  g.fillStyle='rgba(0,0,0,0.18)';g.fillRect(0,0,4,256);g.fillRect(60,0,4,256);});
// ホワイトボードの書き込み（線と図形だけ）
const boardTex=()=>canvasTex('board',512,320,g=>{
  g.fillStyle='#fbfbf9';g.fillRect(0,0,512,320);g.strokeStyle='#3f6aa0';g.lineWidth=5;g.lineCap='round';
  g.beginPath();g.moveTo(40,250);g.bezierCurveTo(140,240,220,160,300,120);g.lineTo(460,50);g.stroke();
  g.strokeStyle='#9aa0a8';g.lineWidth=3;g.beginPath();g.moveTo(40,40);g.lineTo(40,270);g.lineTo(480,270);g.stroke();
  g.strokeStyle=ROOM.RED;g.lineWidth=5;g.beginPath();g.arc(300,120,18,0,7);g.stroke();
  g.fillStyle='#c9c4ba';for(let i=0;i<3;i++)rr(g,330,180+i*24,120-i*20,8,3);});
// 時計の文字盤（目盛りだけ）
const clockTex=()=>canvasTex('clock',256,256,g=>{
  g.fillStyle='#fbfaf6';g.beginPath();g.arc(128,128,124,0,7);g.fill();g.fillStyle='#3b3f4a';
  for(let i=0;i<60;i++){const a=i/60*Math.PI*2;const big=i%5===0;const r1=big?96:106,r2=114;g.save();g.translate(128,128);g.rotate(a);g.fillRect(-(big?3.5:1.2),-r2,big?7:2.4,r2-r1);g.restore();}});

// =====================================================================
// 1) 部屋：床・壁（巾木つき）・天井と明かり
// =====================================================================
// 箱型の部屋。w×d、高さ h。open で手前の壁（+z）を外す（カメラ側）。壁の内側の面は x=±w/2, z=-d/2
export const RoomShell:React.FC<{w?:number,d?:number,h?:number,at?:number[],open?:('front'|'left'|'right')[],floor?:'wood'|'tile',lights?:boolean,wall?:string}>=({w=8,d=6,h=2.8,at=[0,0,0],open=['front'],floor='wood',lights=true,wall=ROOM.WALL})=>{
  const T=0.12;const BASE_H=0.09;
  const walls:{k:string,pos:number[],rot:number,len:number}[]=[
    {k:'back',pos:[0,0,-d/2-T/2],rot:0,len:w+T*2},{k:'left',pos:[-w/2-T/2,0,0],rot:Math.PI/2,len:d},{k:'right',pos:[w/2+T/2,0,0],rot:-Math.PI/2,len:d},{k:'front',pos:[0,0,d/2+T/2],rot:Math.PI,len:w+T*2}];
  return <group position={at as any}>
    {/* 床：大きい面（模様の板） */}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.001,0]}><planeGeometry args={[w,d]}/>
      {floor==='wood'?<meshStandardMaterial map={plankTex(Math.max(2,Math.round(w/2)))} roughness={0.85}/>:<meshStandardMaterial color="#e6e2da" roughness={0.9}/>}</mesh>
    {walls.filter(W=>!open.includes(W.k as any)).map(W=><group key={W.k} position={W.pos as any} rotation={[0,W.rot,0]}>
      <mesh position={[0,h/2,0]} geometry={rgeo(W.len,h,T,0.05)}><meshStandardMaterial map={clayTex('plaster',wall,Math.max(1,Math.round(W.len/3)))} roughness={0.95}/></mesh>
      {/* 巾木：壁の内側の面に接する細い板 */}
      <mesh position={[0,BASE_H/2,T/2+0.008]}><boxGeometry args={[W.len-(W.k==='left'||W.k==='right'?0:T*2),BASE_H,0.016]}/><meshStandardMaterial color={ROOM.BASE} roughness={0.7}/></mesh>
    </group>)}
    {lights&&<mesh rotation={[Math.PI/2,0,0]} position={[0,h,0]}><planeGeometry args={[w+0.3,d+0.3]}/><meshBasicMaterial color="#f4ead9" side={THREE.DoubleSide}/></mesh>}
    {/* 天井の明かり：天井の面の下に四角い照明（天井は見えないので照明の枠だけ吊る） */}
    {/* 天井の明かり：丸い笠の吊り下げ照明（2026-12-16 蛍光灯の四角をやめた） */}
    {lights&&[-1,1].map(s=>[-1,1].map(q=><group key={s+'_'+q} position={[s*w/4,h,q*d/5]}>
      <mesh position={[0,-0.14,0]}><cylinderGeometry args={[0.006,0.006,0.28,6]}/><meshStandardMaterial color="#8a7a6a"/></mesh>
      <mesh position={[0,-0.3,0]}><sphereGeometry args={[0.17,28,14,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#f6e7cf" roughness={0.9} side={THREE.DoubleSide}/></mesh>
      <mesh position={[0,-0.31,0]}><sphereGeometry args={[0.07,16,12]}/><meshBasicMaterial color="#fff3d6" toneMapped={false}/></mesh>
    </group>))}
  </group>;};

// =====================================================================
// 2) 窓・扉・観察室のガラス（壁に付ける物は「壁の内側の面」を at にする。+z が部屋の内側）
// =====================================================================
// 窓：枠（4辺）＋ガラス1枚（半透明）＋外の明るい板（ガラスの奥、壁の中）＋窓台
export const Window:React.FC<{at?:number[],rotY?:number,w?:number,h?:number,sill?:number,sky?:string}>=({at=[0,0,0],rotY=0,w=1.4,h=1.1,sill=0.9,sky='#dff0fb'})=>{
  const F=0.06,D=0.08;
  return <group position={at as any} rotation={[0,rotY,0]}>
    {/* 外の光（壁の面のすぐ手前。前は壁の面と同じ深さでちらついた＝モザイクに見えた 2026-12-16） */}
    <mesh position={[0,sill+h/2,0.006]}><planeGeometry args={[w-0.02,h-0.02]}/><meshBasicMaterial color={sky} toneMapped={false} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2}/></mesh>
    {/* 枠 */}
    <RBox w={w+F*2} h={F} d={D} r={0.012} at={[0,sill-F,D/2-0.04]} color={ROOM.WHITE} shadow={false}/>
    <RBox w={w+F*2} h={F} d={D} r={0.012} at={[0,sill+h,D/2-0.04]} color={ROOM.WHITE} shadow={false}/>
    {[-1,1].map(s=><RBox key={s} w={F} h={h} d={D} r={0.012} at={[s*(w/2+F/2),sill,D/2-0.04]} color={ROOM.WHITE} shadow={false}/>)}
    <RBox w={F*0.6} h={h} d={D*0.7} r={0.01} at={[0,sill,D/2-0.045]} color={ROOM.WHITE} shadow={false}/>
    {/* 窓台：枠の下に張り出す */}
    <RBox w={w+F*2+0.1} h={0.035} d={0.16} r={0.01} at={[0,sill-F-0.035,0.06]} color={ROOM.WHITE} shadow={false}/>
    {/* ガラス（半透明はこの1枚だけ） */}
    <mesh position={[0,sill+h/2,0.014]}><planeGeometry args={[w,h]}/><meshStandardMaterial color={ROOM.GLASS} transparent opacity={0.25} roughness={0.05} depthWrite={false} polygonOffset polygonOffsetFactor={-4} polygonOffsetUnits={-4}/></mesh>
  </group>;};
// 扉：枠＋扉板（open 0〜1 で開く。蝶番は左。部屋の外側へ開く＝中を隠さない）＋取っ手
export const Door:React.FC<{at?:number[],rotY?:number,w?:number,h?:number,open?:number,color?:string}>=({at=[0,0,0],rotY=0,w=0.9,h=2.05,open=0,color=ROOM.WHITE})=>{
  const F=0.07,T=0.04;
  return <group position={at as any} rotation={[0,rotY,0]}>
    {/* 枠（壁の面から5mm出る） */}
    <RBox w={w+F*2} h={F} d={0.05} r={0.01} at={[0,h,0.02]} color={ROOM.BASE} shadow={false}/>
    {[-1,1].map(s=><RBox key={s} w={F} h={h} d={0.05} r={0.01} at={[s*(w/2+F/2),0,0.02]} color={ROOM.BASE} shadow={false}/>)}
    {/* 奥の暗い板（開いたとき見える向こう側） */}
    <mesh position={[0,h/2,-0.03]}><planeGeometry args={[w,h]}/><meshStandardMaterial color="#8a8378"/></mesh>
    {/* 扉板：左の蝶番を軸に外へ回る */}
    <group position={[-w/2,0,-0.005]} rotation={[0,open*1.6,0]}>
      <RBox w={w-0.01} h={h-0.01} d={T} r={0.012} at={[w/2,0.005,-T/2]} color={color} shadow={false}/>
      {/* へこんだ板の模様：扉の面から3mm */}
      {[0.28,0.72].map(y=><mesh key={y} position={[w/2,h*y,0.003]}><planeGeometry args={[w*0.7,h*0.34]}/><meshStandardMaterial color={ROOM.WALL2}/></mesh>)}
      <mesh position={[w-0.1,h*0.48,0.02]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.012,0.012,0.14,12]}/><meshStandardMaterial color={ROOM.METAL} metalness={0.4} roughness={0.35}/></mesh>
      <mesh position={[w-0.05,h*0.48,0.01]}><cylinderGeometry args={[0.025,0.025,0.02,16]} /><meshStandardMaterial color={ROOM.METAL}/></mesh>
    </group>
  </group>;};
// 観察室のガラス：床から天井までの枠＋ガラス1枚。中に AI の箱などを置く部屋の仕切り
export const GlassPartition:React.FC<{at?:number[],rotY?:number,w?:number,h?:number,sill?:number}>=({at=[0,0,0],rotY=0,w=4,h=1.5,sill=0.8})=>{
  const F=0.08;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w+0.3} d={0.3} at={[0,0,0]} h={0.8} o={0.22}/>
    {/* 腰壁 */}
    <RBox w={w+F*2} h={sill} d={0.16} r={0.02} at={[0,0,0]} color={ROOM.WALL2} shadow={false}/>
    {/* 枠 */}
    <RBox w={w+F*2} h={F} d={0.1} r={0.015} at={[0,sill+h,0]} color={ROOM.BLACK} shadow={false}/>
    <RBox w={w+F*2} h={F*0.6} d={0.1} r={0.015} at={[0,sill,0]} color={ROOM.BLACK} shadow={false}/>
    {[-1,1].map(s=><RBox key={s} w={F} h={h} d={0.1} r={0.015} at={[s*(w/2+F/2),sill,0]} color={ROOM.BLACK} shadow={false}/>)}
    <mesh position={[0,sill+F*0.6+h/2,0]}><planeGeometry args={[w,h-F*0.6]}/><meshStandardMaterial color={ROOM.GLASS} transparent opacity={0.18} roughness={0.05} depthWrite={false} side={THREE.DoubleSide}/></mesh>
    {/* ガラスの映り込み（斜めの白い線2本、ガラスの面から3mm手前） */}
    {[[-w*0.28,0.5],[-w*0.2,0.25]].map(([x,wd],i)=><mesh key={i} position={[x,sill+h*0.55,0.006]} rotation={[0,0,-0.6]}><planeGeometry args={[wd*0.08,h*0.7]}/><meshStandardMaterial color="#eef5f9" roughness={0.2}/></mesh>)}
  </group>;};

// =====================================================================
// 3) 机・椅子
// =====================================================================
// 机：天板（角丸）＋金属の脚＋横の棒。上面は ROOM.DESK_H+ROOM.DESK_T（＝DESK_TOP）
export const Desk:React.FC<{at?:number[],rotY?:number,w?:number,d?:number,top?:string,leg?:string,drawer?:boolean}>=({at=[0,0,0],rotY=0,w=1.6,d=0.8,top=ROOM.WOOD,leg=ROOM.WOOD2,drawer=false})=>{
  const {DESK_H,DESK_T}=ROOM;const L=0.06;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.02} d={d*1.04} at={[0,0,0]} h={DESK_TOP} o={0.26}/>
    <RBox w={w} h={DESK_T} d={d} r={Math.min(0.03,DESK_T*0.45)} at={[0,DESK_H,0]} color={top} shadow={false}/>
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><RBox key={i} w={L} h={DESK_H} d={L} r={0.025} at={[x*(w/2-0.07),0,z*(d/2-0.07)]} color={leg} shadow={false}/>)}
    {/* 脚どうしの横の棒（奥と左右） */}
    <RBox w={w-0.14} h={0.03} d={0.025} r={0.008} at={[0,DESK_H-0.12,-(d/2-0.07)]} color={leg} shadow={false}/>
    {[-1,1].map(s=><RBox key={s} w={0.025} h={0.03} d={d-0.14} r={0.008} at={[s*(w/2-0.07),0.12,0]} color={leg} shadow={false}/>)}
    {drawer&&<group><RBox w={0.42} h={0.14} d={d-0.16} r={0.012} at={[w/2-0.3,DESK_H-0.14,0]} color={ROOM.WOOD2} shadow={false}/>
      <mesh position={[w/2-0.3,DESK_H-0.07,d/2-0.08+0.008]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.008,0.008,0.1,8]}/><meshStandardMaterial color={ROOM.METAL}/></mesh></group>}
  </group>;};
// 事務の椅子：座面・背もたれ（ひじ掛けなし）・ガスの柱・5本足・キャスター
export const OfficeChair:React.FC<{at?:number[],rotY?:number,color?:string}>=({at=[0,0,0],rotY=0,color='#7f9fc9'})=>{
  const SEAT=0.46;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.6} d={0.6} at={[0,0,0]} h={0.5} round o={0.3}/>
    {/* キャスターと5本足 */}
    {Array.from({length:5},(_,i)=>{const a=i/5*Math.PI*2;const x=Math.cos(a)*0.28,z=Math.sin(a)*0.28;return <group key={i}>
      <mesh position={[x,0.03,z]} rotation={[0,-a,Math.PI/2]}><cylinderGeometry args={[0.03,0.03,0.028,14]}/><meshStandardMaterial color={ROOM.BLACK}/></mesh>
      <Strut a={[x,0.065,z]} b={[0,0.1,0]} r={0.018} color={ROOM.METAL2}/></group>;})}
    {/* ガスの柱 */}
    <mesh position={[0,0.1+(SEAT-0.16)/2,0]}><cylinderGeometry args={[0.025,0.03,SEAT-0.16,14]}/><meshStandardMaterial color={ROOM.METAL} metalness={0.4} roughness={0.3}/></mesh>
    <mesh position={[0,SEAT-0.045,0]}><cylinderGeometry args={[0.07,0.05,0.03,16]}/><meshStandardMaterial color={ROOM.METAL2}/></mesh>
    {/* 座面（クッション） */}
    <RBox w={0.48} h={0.08} d={0.46} r={0.035} at={[0,SEAT-0.03,0]} color={color} shadow={false}/>
    {/* 背もたれ：座面の後ろから立ち上がる板（少し後ろに傾く） */}
    <RBox w={0.06} h={0.18} d={0.04} r={0.01} at={[0,SEAT+0.03,-0.23]} color={ROOM.METAL2} shadow={false} sink/>
    <group position={[0,SEAT+0.16,-0.25]} rotation={[-0.12,0,0]}>
      <RBox w={0.44} h={0.46} d={0.07} r={0.035} at={[0,0,0]} color={color} shadow={false} sink/>
    </group>
  </group>;};

// =====================================================================
// 4) 本棚と本
// =====================================================================
// 段の数 n、幅 w。本は高さ・厚さ・色がばらばら。ところどころ1冊傾ける
export const Bookshelf:React.FC<{at?:number[],rotY?:number,w?:number,h?:number,n?:number,seed?:number,fill?:number}>=({at=[0,0,0],rotY=0,w=1.2,h=2.0,n=5,seed=0,fill=0.88})=>{
  const D=0.34,T=0.03;const sh=(h-T)/n;
  const books=useMemo(()=>{const a:{x:number,y:number,w:number,h:number,c:string,lean:number,k:number}[]=[];
    for(let r=0;r<n;r++){let x=-w/2+T+0.02;const y=T+r*sh;const maxH=sh-T-0.03;let i=0;
      while(x<-w/2+T+(w-2*T)*fill){const bw=0.025+rnd(seed*91+r*17+i)*0.03;const bh=maxH*(0.72+rnd(seed*13+r*7+i*3)*0.26);
        const lean=rnd(seed*5+r*31+i)>0.93&&x>-w/2+0.2?0.18:0;const c=ROOM.BOOK[Math.floor(rnd(seed*3+r*11+i*5)*ROOM.BOOK.length)];
        a.push({x:x+bw/2+(lean?bh*Math.sin(lean)*0.5:0),y,w:bw,h:bh,c,lean,k:i%4});x+=bw+(lean?bh*Math.sin(lean):0.002);i++;}}
    return a;},[w,h,n,seed,fill]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.04} d={D*1.2} at={[0,0,0]} h={h*0.5} o={0.28}/>
    {/* 背板・側板・天板・棚板 */}
    <RBox w={w} h={h} d={0.02} r={0.005} at={[0,0,-D/2+0.01]} color={ROOM.WOOD2} shadow={false}/>
    {[-1,1].map(s=><RBox key={s} w={T} h={h} d={D} r={0.008} at={[s*(w/2-T/2),0,0]} color={ROOM.WOOD} shadow={false}/>)}
    {Array.from({length:n+1},(_,r)=><RBox key={r} w={w-2*T} h={T} d={D-0.02} r={0.006} at={[0,r*sh,0.01]} color={ROOM.WOOD} shadow={false}/>)}
    {books.map((b,i)=><mesh key={i} position={[b.x,b.y+b.h/2*Math.cos(b.lean),0.02]} rotation={[0,0,-b.lean]}>
      <boxGeometry args={[b.w,b.h,D*0.78]}/>
      {[0,1,2,3,4,5].map(f=>f===4?<meshStandardMaterial key={f} attach={`material-${f}`} map={spineTex(b.c,b.k)} roughness={0.8}/>:<meshStandardMaterial key={f} attach={`material-${f}`} color={f===2||f===3?'#f1ebdd':b.c} roughness={0.8}/>)}
    </mesh>)}
  </group>;};

// =====================================================================
// 5) 紙の束・ノート・封筒・ハンコ・マグとペン
// =====================================================================
// 紙の束：n 枚をわずかにずらして重ねる（同じ面にしないよう1枚ずつ厚みのある板）。一番上に線の行。hl で蛍光ペンの行
export const PaperStack:React.FC<{at?:number[],rotY?:number,n?:number,w?:number,d?:number,hl?:number,seed?:number}>=({at=[0,0,0],rotY=0,n=12,w=0.21,d=0.297,hl=-1,seed=0})=>{
  const T=0.004;const H=n*T;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.08} d={d*1.06} at={[0,0,0]} h={0.04} o={0.3}/>
    {Array.from({length:n},(_,i)=>{const dx=(rnd(seed*7+i)-0.5)*0.012,dz=(rnd(seed*3+i*5)-0.5)*0.012,r=(rnd(seed+i*9)-0.5)*0.05;
      return <mesh key={i} position={[dx,T*(i+0.5),dz]} rotation={[0,r,0]}><boxGeometry args={[w,T*0.98,d]}/><meshStandardMaterial color={i%3?ROOM.PAPER:'#f3efe6'} roughness={0.95}/></mesh>;})}
    <mesh position={[0,H+0.003,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[w*0.96,d*0.96]}/><meshStandardMaterial map={linesTex('p'+hl,9,hl)} roughness={0.95}/></mesh>
  </group>;};
// 開いたノート：表紙（固い板）＋左右のページ（少し山なり）＋まん中のリング
export const OpenNotebook:React.FC<{at?:number[],rotY?:number,cover?:string,hl?:number}>=({at=[0,0,0],rotY=0,cover='#2f4a63',hl=-1})=>{
  const W=0.21,D=0.28,C=0.006,P=0.012;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W*2.1} d={D*1.06} at={[0,0,0]} h={0.03} o={0.28}/>
    <RBox w={W*2+0.02} h={C} d={D+0.01} r={0.003} at={[0,0,0]} color={cover} shadow={false}/>
    {[-1,1].map(s=><group key={s}>
      <RBox w={W-0.01} h={P} d={D-0.01} r={0.004} at={[s*(W/2+0.004),C,0]} color={ROOM.PAPER} shadow={false}/>
      <mesh position={[s*(W/2+0.004),C+P+0.003,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[W-0.03,D-0.03]}/><meshStandardMaterial map={linesTex('n'+s+hl,10,s>0?hl:-1)} roughness={0.95}/></mesh>
    </group>)}
    {Array.from({length:9},(_,i)=><mesh key={i} position={[0,C+P*0.6,-D/2+0.03+i*(D-0.06)/8]} rotation={[0,Math.PI/2,0]}><torusGeometry args={[0.011,0.0025,6,16]}/><meshStandardMaterial color={ROOM.METAL} metalness={0.5} roughness={0.3}/></mesh>)}
  </group>;};
// 封筒：本体＋ふた（open 0〜1 で開く）＋中の紙（open が進むと上に出る）
export const Envelope:React.FC<{at?:number[],rotY?:number,open?:number,color?:string}>=({at=[0,0,0],rotY=0,open=0,color='#f0e6d2'})=>{
  const W=0.24,D=0.16,T=0.006;
  const flap=useMemo(()=>{const s=new THREE.Shape();s.moveTo(-W/2,0);s.lineTo(W/2,0);s.lineTo(0,-D*0.55);s.closePath();return new THREE.ExtrudeGeometry(s,{depth:0.002,bevelEnabled:false});},[]);
  const out=Math.max(0,open-0.4)/0.6;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W*1.06} d={D*1.08} at={[0,0,0]} h={0.03} o={0.3}/>
    {out>0&&<mesh position={[0,T+0.003,-out*D*0.45]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[W*0.9,D*0.9]}/><meshStandardMaterial map={linesTex('env',5)}/></mesh>}
    <RBox w={W} h={T} d={D} r={0.003} at={[0,0,0]} color={color} shadow={false}/>
    {/* ふた：奥の辺を軸に開く */}
    <group position={[0,T,-D/2]} rotation={[-open*2.6,0,0]}>
      <mesh geometry={flap} rotation={[Math.PI/2,0,0]} position={[0,0.002,0]}><meshStandardMaterial color="#e6dac2" side={THREE.DoubleSide}/></mesh>
    </group>
    {/* 赤い封のしるし */}
    {open<0.05&&<mesh position={[0,T+0.0035,-D/2+D*0.5]}><cylinderGeometry args={[0.018,0.018,0.003,20]}/><meshStandardMaterial color={ROOM.RED}/></mesh>}
  </group>;};
// ハンコ：持ち手（丸い頭）＋胴＋赤い面。press 0〜1 で上から降りる
export const Stamp:React.FC<{at?:number[],press?:number,lift?:number}>=({at=[0,0,0],press=1,lift=0.18})=>{
  const y=(1-press)*lift;
  return <group position={at as any}>
    <Shade w={0.1} d={0.1} at={[0,0,0]} h={0.12+y} round o={0.25+press*0.1}/>
    <group position={[0,y,0]} userData={y>0.005?{float:1}:{}}>
      <mesh position={[0,0.006,0]}><cylinderGeometry args={[0.032,0.032,0.012,24]}/><meshStandardMaterial color={ROOM.RED}/></mesh>
      <mesh position={[0,0.012+0.04,0]}><cylinderGeometry args={[0.03,0.034,0.08,24]}/><meshStandardMaterial color={ROOM.WOOD2} roughness={0.6}/></mesh>
      <mesh position={[0,0.092+0.03,0]}><cylinderGeometry args={[0.016,0.022,0.06,16]}/><meshStandardMaterial color={ROOM.WOOD} roughness={0.6}/></mesh>
      <mesh position={[0,0.152+0.022,0]}><sphereGeometry args={[0.026,20,14]}/><meshStandardMaterial color={ROOM.WOOD} roughness={0.6}/></mesh>
    </group>
  </group>;};
// 押したハンコの跡（赤い丸）：紙の面から3mm
export const StampMark:React.FC<{at:number[],s?:number}>=({at,s=1})=><mesh position={[at[0],at[1]+0.007,at[2]]} rotation={[-Math.PI/2,0,0]} scale={s}><ringGeometry args={[0.022,0.032,32]}/><meshBasicMaterial color={ROOM.RED}/></mesh>;
// マグカップ（取っ手つき）
export const Mug:React.FC<{at?:number[],rotY?:number,color?:string}>=({at=[0,0,0],rotY=0,color='#e9e4da'})=>{
  const g=useMemo(()=>{const p=[[0.034,0],[0.036,0.004],[0.036,0.09],[0.033,0.092],[0.031,0.01],[0,0.01]].map(([x,y])=>new THREE.Vector2(x,y));return new THREE.LatheGeometry(p,32);},[]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.08} d={0.08} at={[0,0,0]} h={0.09} round o={0.3}/>
    <mesh geometry={g}><meshStandardMaterial color={color} roughness={0.35} side={THREE.DoubleSide}/></mesh>
    <mesh position={[0,0.072,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.031,24]}/><meshStandardMaterial color="#5a3a24" roughness={0.2}/></mesh>
    {/* 取っ手：本体の横に付く半円（両端が本体の側面に入り込む） */}
    <mesh position={[0.034,0.05,0]} rotation={[0,0,-Math.PI/2]} userData={{allowSink:true}}><torusGeometry args={[0.024,0.0065,12,24,Math.PI]}/><meshStandardMaterial color={color} roughness={0.35}/></mesh>
  </group>;};
// ペン（寝かせる）：胴・先・クリップ
export const Pen:React.FC<{at?:number[],rotY?:number,color?:string}>=({at=[0,0,0],rotY=0,color='#2f4a63'})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <mesh position={[0,0.006,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.006,0.006,0.13,14]}/><meshStandardMaterial color={color} roughness={0.4}/></mesh>
    <mesh position={[0.075,0.006,0]} rotation={[0,0,-Math.PI/2]}><coneGeometry args={[0.006,0.02,14]}/><meshStandardMaterial color={ROOM.METAL} metalness={0.4} roughness={0.3}/></mesh>
    <mesh position={[-0.045,0.0135,0]}><boxGeometry args={[0.04,0.003,0.004]}/><meshStandardMaterial color={ROOM.METAL}/></mesh>
  </group>;

// =====================================================================
// 6) ホワイトボード・電気スタンド
// =====================================================================
export const Whiteboard:React.FC<{at?:number[],rotY?:number,w?:number,h?:number,drawn?:boolean}>=({at=[0,0,0],rotY=0,w=1.6,h=1.0,drawn=true})=>{
  const Y=0.85;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*0.9} d={0.6} at={[0,0,0]} h={1.0} o={0.22}/>
    {/* 足（キャスターつきのT字） */}
    {[-1,1].map(s=><group key={s}>
      <RBox w={0.06} h={0.03} d={0.6} r={0.01} at={[s*(w/2-0.05),0.04,0]} color={ROOM.METAL2} shadow={false}/>
      {[-1,1].map(q=><mesh key={q} position={[s*(w/2-0.05),0.02,q*0.26]}><sphereGeometry args={[0.02,12,8]}/><meshStandardMaterial color={ROOM.BLACK}/></mesh>)}
      <RBox w={0.04} h={Y+h-0.07} d={0.04} r={0.01} at={[s*(w/2-0.05),0.07,0]} color={ROOM.METAL} shadow={false}/>
    </group>)}
    {/* 板（アルミの縁）と書き込み（板の面から3mm） */}
    <RBox w={w} h={h} d={0.03} r={0.015} at={[0,Y,0.03]} color="#c9ced4" shadow={false}/>
    <mesh position={[0,Y+h/2,0.048]}><planeGeometry args={[w-0.05,h-0.05]}/>{drawn?<meshStandardMaterial map={boardTex()} roughness={0.3}/>:<meshStandardMaterial color="#fbfbf9" roughness={0.3}/>}</mesh>
    {/* ペン受けとマーカー */}
    <RBox w={w*0.5} h={0.02} d={0.06} r={0.006} at={[0,Y-0.02,0.07]} color="#c9ced4" shadow={false}/>
    {[['#3f6aa0',-0.1],[ROOM.RED,0.05]].map(([c,x])=><mesh key={x as number} position={[x as number,Y+0.012,0.07]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.009,0.009,0.12,10]}/><meshStandardMaterial color={c as string}/></mesh>)}
  </group>;};
// 電気スタンド（関節つき）：台・2本の腕・かさ。on で中が明るい
export const DeskLamp:React.FC<{at?:number[],rotY?:number,on?:boolean,color?:string}>=({at=[0,0,0],rotY=0,on=true,color='#2f4a63'})=>{
  const a=[0,0.03,0],b=[0.02,0.3,-0.06],c=[0.2,0.42,0.0];
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.18} d={0.18} at={[0,0,0]} h={0.3} round o={0.3}/>
    <mesh position={[0,0.012,0]}><cylinderGeometry args={[0.07,0.075,0.024,28]}/><meshStandardMaterial color={color} roughness={0.5}/></mesh>
    <mesh position={[0,0.03,0]}><sphereGeometry args={[0.016,12,10]}/><meshStandardMaterial color={ROOM.METAL}/></mesh>
    <Strut a={a} b={b} r={0.009} color={ROOM.METAL}/><Strut a={b} b={c} r={0.009} color={ROOM.METAL}/>
    <mesh position={b as any}><sphereGeometry args={[0.016,12,10]}/><meshStandardMaterial color={ROOM.METAL}/></mesh>
    <group position={c as any} rotation={[0,0,-0.9]}>
      <mesh position={[0,-0.045,0]}><coneGeometry args={[0.07,0.1,28,1,true]}/><meshStandardMaterial color={color} roughness={0.5} side={THREE.DoubleSide}/></mesh>
      <mesh position={[0,-0.03,0]}><sphereGeometry args={[0.03,16,10]}/><meshBasicMaterial color={on?'#fff3cf':'#d9d4c8'} toneMapped={false}/></mesh>
    </group>
  </group>;};

// =====================================================================
// 7) 小物：防犯カメラ・壁の時計・植木鉢・鍵つきの箱・ごみ箱
// =====================================================================
// 防犯カメラ（壁の面に付ける。+z が部屋側）。pan でゆっくり首を振る。ランプは赤
export const SecurityCam:React.FC<{at?:number[],rotY?:number,pan?:number,blink?:boolean}>=({at=[0,0,0],rotY=0,pan=0,blink=true})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <RBox w={0.1} h={0.12} d={0.02} r={0.008} at={[0,-0.06,0.01]} color={ROOM.WHITE} shadow={false}/>
    <Strut a={[0,0,0.02]} b={[0,-0.02,0.14]} r={0.012} color={ROOM.WHITE}/>
    <group position={[0,-0.03,0.16]} rotation={[0.35,pan,0]}>
      <RBox w={0.09} h={0.08} d={0.2} r={0.025} at={[0,-0.04,0.02]} color={ROOM.WHITE} shadow={false}/>
      <RBox w={0.11} h={0.012} d={0.24} r={0.005} at={[0,0.04,0.02]} color={'#dcd8cf'} shadow={false}/>
      <mesh position={[0,0,0.123]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.026,0.026,0.008,20]}/><meshStandardMaterial color={ROOM.BLACK} roughness={0.2}/></mesh>
      <mesh position={[0.03,0.022,0.121]}><sphereGeometry args={[0.006,8,6]}/><meshBasicMaterial color={blink?ROOM.RED:'#5a2a26'} toneMapped={false}/></mesh>
    </group>
  </group>;
// 壁の時計（壁の面に付ける）。hour は 0〜12（小数で分も動く）
export const WallClock:React.FC<{at?:number[],rotY?:number,hour?:number,r?:number}>=({at=[0,0,0],rotY=0,hour=10.1,r=0.16})=>{
  const ha=-(hour%12)/12*Math.PI*2,ma=-(hour%1)*Math.PI*2;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <mesh position={[0,0,0.02]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[r+0.015,r+0.015,0.04,40]}/><meshStandardMaterial color={ROOM.BLACK} roughness={0.5}/></mesh>
    <mesh position={[0,0,0.043]}><circleGeometry args={[r,48]}/><meshStandardMaterial map={clockTex()} roughness={0.6}/></mesh>
    <mesh position={[0,0,0.049]} rotation={[0,0,ha]}><boxGeometry args={[0.012,r*0.55,0.004]}/><meshStandardMaterial color={ROOM.BLACK}/></mesh>
    <mesh position={[0,0,0.055]} rotation={[0,0,ma]}><boxGeometry args={[0.008,r*0.85,0.004]}/><meshStandardMaterial color={ROOM.BLACK}/></mesh>
    {[ha,ma].map((a,i)=>null)}
    <mesh position={[0,0,0.058]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.012,0.012,0.006,16]}/><meshStandardMaterial color={ROOM.RED}/></mesh>
  </group>;};
// 植木鉢：鉢（くびれ）・土・葉（楕円の葉を放射状に）
export const Plant:React.FC<{at?:number[],s?:number,seed?:number}>=({at=[0,0,0],s=1,seed=0})=>{
  const pot=useMemo(()=>new THREE.LatheGeometry([[0.07,0],[0.075,0.004],[0.095,0.16],[0.1,0.165],[0.1,0.18],[0.09,0.18],[0.088,0.17],[0,0.17]].map(([x,y])=>new THREE.Vector2(x,y)),32),[]);
  const leaf=useMemo(()=>{const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(0.05,0.08,0,0.2);sh.quadraticCurveTo(-0.05,0.08,0,0);return new THREE.ShapeGeometry(sh,8);},[]);
  const L=useMemo(()=>Array.from({length:11},(_,i)=>({a:i/11*Math.PI*2+rnd(seed+i)*0.4,t:0.35+rnd(seed*3+i)*0.5,k:0.8+rnd(seed*7+i)*0.5,c:rnd(seed*5+i)>0.5?ROOM.LEAF:'#76b36a'})),[seed]);
  return <group position={at as any} scale={s}>
    <Shade w={0.24} d={0.24} at={[0,0,0]} h={0.4} round o={0.32}/>
    <mesh geometry={pot}><meshStandardMaterial color={ROOM.POT} roughness={0.8} side={THREE.DoubleSide}/></mesh>
    <mesh position={[0,0.168,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.088,24]}/><meshStandardMaterial color="#5a3f2c"/></mesh>
    {L.map((l,i)=><group key={i} position={[0,0.17,0]} rotation={[0,l.a,0]}><mesh geometry={leaf} rotation={[-l.t,0,0]} scale={l.k} userData={{allowSink:true}}><meshStandardMaterial color={l.c} roughness={0.7} side={THREE.DoubleSide}/></mesh></group>)}
  </group>;};
// 鍵つきの箱（木の箱＋金具＋南京錠）。open 0〜1 でふたが開く
export const LockBox:React.FC<{at?:number[],rotY?:number,open?:number,locked?:boolean}>=({at=[0,0,0],rotY=0,open=0,locked=true})=>{
  const W=0.42,D=0.3,H=0.2,LID=0.07;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W*1.06} d={D*1.08} at={[0,0,0]} h={H} o={0.3}/>
    <RBox w={W} h={H} d={D} r={0.015} at={[0,0,0]} color="#8a5a35" shadow={false}/>
    {/* 金具の帯 */}
    {[-1,1].map(s=><mesh key={s} position={[s*W*0.32,H/2,D/2+0.003]}><planeGeometry args={[0.04,H*0.9]}/><meshStandardMaterial color="#c9a24a" metalness={0.5} roughness={0.35}/></mesh>)}
    {/* ふた：奥の辺を軸に開く */}
    <group position={[0,H,-D/2]} rotation={[-open*1.9,0,0]}>
      <RBox w={W} h={LID} d={D} r={0.02} at={[0,0.002,D/2]} color="#9a6a40" shadow={false}/>
    </group>
    {/* 南京錠：前面の金具にぶら下がる */}
    {locked&&open<0.05&&<group position={[0,H-0.02,D/2+0.007]}>
      <mesh position={[0,0.0,0]}><torusGeometry args={[0.022,0.006,10,20,Math.PI]}/><meshStandardMaterial color={ROOM.METAL} metalness={0.5} roughness={0.3}/></mesh>
      <RBox w={0.06} h={0.05} d={0.022} r={0.008} at={[0,-0.055,0]} color="#c9a24a" shadow={false}/>
    </group>}
  </group>;};
// ごみ箱（円筒、少し上が広い）
export const TrashBin:React.FC<{at?:number[],color?:string}>=({at=[0,0,0],color='#9aa3ab'})=>{
  const g=useMemo(()=>new THREE.LatheGeometry([[0.11,0],[0.12,0.005],[0.14,0.32],[0.145,0.33],[0.135,0.33],[0.125,0.02],[0,0.02]].map(([x,y])=>new THREE.Vector2(x,y)),32),[]);
  return <group position={at as any}>
    <Shade w={0.3} d={0.3} at={[0,0,0]} h={0.33} round o={0.3}/>
    <mesh geometry={g}><meshStandardMaterial color={color} roughness={0.6} side={THREE.DoubleSide}/></mesh>
    {/* 丸めた紙 */}
    <mesh position={[0.02,0.06,0.01]}><icosahedronGeometry args={[0.04,1]}/><meshStandardMaterial color={ROOM.PAPER} flatShading roughness={0.9}/></mesh>
  </group>;};
