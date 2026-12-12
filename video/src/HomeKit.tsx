// 「家の中の7つの物」部品キット（HomeKit）：家の鍵と鍵束／間取り図の灯り／固定電話／ロボタクシー／スマホの画面／子どもの机／診察の受付／玄関ドア
// 決まり（rules 11）: at は底の中心。影は形を決めた影（Shade）。角は丸める（RBox）。模様は面から3mm手前。半透明なし。文字は3Dに書かない。グローなし
// 大きさ：動画の小道具として見やすいよう、鍵・電話・スマホは実物より大きめ（鍵は約0.2m）。camは近づけて使う
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade,SOFT} from './SoftKit';
import {Car,TOWN} from './TownKit';

export const HOME={BRASS:'#d8b45a',BRASS2:'#b8923e',STEEL:'#c9ced4',AI:'#6fa8e8',AI2:'#4f86c6',WARM:'#f2c14e',OFF:'#cfc8bb',
  PHONE:'#c8473f',DARK:'#2b2e34',RED:'#c4373d',DOOR:'#5f8f8b',WOOD:'#c99560',WOOD2:'#a8743f',CREAM:'#f3ede0',GREEN:'#5fb36f',WALL:'#f3e7d6'};
const M:React.FC<{c:string,r?:number,m?:number}>=({c,r=0.6,m=0})=><meshStandardMaterial color={c} roughness={r} metalness={m}/>;
const tcache:{[k:string]:THREE.Texture}={};
const canvasTex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void)=>{
  if(tcache[key])return tcache[key];
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d')!;draw(g);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;tcache[key]=t;return t;};
const rr=(g:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number)=>{g.beginPath();(g as any).roundRect(x,y,w,h,r);g.fill();};

// =====================================================================
// 1) 家の鍵（1本）と鍵束
// =====================================================================
// 鍵1本：平らに置く。持ち手（輪）が -x、先が +x。厚み0.02。at は底の中心（輪と軸の中央あたり）
export const KEY_T=0.02;
export const HouseKey:React.FC<{at?:number[],rotY?:number,s?:number,color?:string,shadow?:boolean,seed?:number}>=({at=[0,0,0],rotY=0,s=1,color=HOME.BRASS,shadow=true,seed=0})=>{
  const teeth=[0.045,0.03,0.05,0.025,0.04];
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    {shadow&&<Shade w={0.33} d={0.12} at={[0,0,0]} h={0.05} o={0.3}/>}
    {/* 持ち手の輪（平たい輪）：中心 x=-0.1。穴は貫通して下の床が見える */}
    <mesh position={[-0.1,KEY_T/2,0]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><torusGeometry args={[0.052,0.02,12,28]}/><M c={color} r={0.35} m={0.5}/></mesh>
    {/* 軸 */}
    <RBox w={0.2} h={KEY_T} d={0.032} r={0.008} at={[0.045,0,0]} color={color} rough={0.35} shadow={false} sink/>
    {/* 先の丸み */}
    <RBox w={0.03} h={KEY_T} d={0.04} r={0.012} at={[0.15,0,0]} color={color} rough={0.35} shadow={false} sink/>
    {/* ぎざぎざ：軸の +z 側に5つ */}
    {teeth.map((h,i)=><RBox key={i} w={0.018} h={KEY_T} d={h} r={0.004} at={[0.0+i*0.028,0,0.016+h/2-0.004]} color={color} rough={0.35} shadow={false} sink/>)}
    {/* 軸の筋（面から3mm手前） */}
    <mesh position={[0.05,KEY_T+0.003,-0.004]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.14,0.006]}/><M c={HOME.BRASS2} r={0.5}/></mesh>
  </group>;};

// 鍵束：大きな鋼の輪（中心が at）に n 本を扇形に通して平らに置く。ai 本は青い鍵（AIに渡した鍵）、残りは真鍮。
// 輪の半径0.2が各鍵の持ち手の穴の中心を通る（持ち手どうしが重ならない）。青い鍵は輪の右側から順に増える
export const KeyRing:React.FC<{at?:number[],rotY?:number,s?:number,n?:number,ai?:number,spread?:number}>=({at=[0,0,0],rotY=0,s=1,n=7,ai=0,spread=1})=>{
  const R=0.2;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={1.0} d={1.0} at={[0,0,0]} h={0.1} o={0.25} round/>
    {Array.from({length:n},(_,i)=>{
      const a=Math.PI/2+(n===1?0:(0.5-i/(n-1)))*2.7*spread;   // 手前（+z）を中心に扇形。i=0が左端
      const isAI=i>=n-ai;
      return <group key={i} position={[Math.cos(a)*R,0,Math.sin(a)*R]} rotation={[0,-a,0]}>
        <HouseKey at={[0.1,0,0]} color={isAI?HOME.AI:HOME.BRASS} shadow={false}/>
      </group>;})}
    <mesh position={[0,KEY_T/2,0]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><torusGeometry args={[R,0.01,10,48]}/><M c={HOME.STEEL} r={0.3} m={0.6}/></mesh>
  </group>;};

// =====================================================================
// 2) 間取り図の7つの灯り（定点装置）
// =====================================================================
// 一軒家を上から見た断面。部屋 0寝室 1子ども部屋 2書斎 3洗面所 / 4台所 5居間 6玄関。
// st[i]：0=あなたの灯り（暖色）1=AIの灯り（青）2=消灯。ラベルは画面に重ねる札で出す（ROOM_C を proj3 に渡す）
export const PLAN_W=4.2,PLAN_D=2.6,PLAN_T=0.06;
export const ROOM_C:number[][]=[[-1.575,-0.65],[-0.525,-0.65],[0.525,-0.65],[1.575,-0.65],[-1.4,0.65],[0,0.65],[1.4,0.65]];
const ROOM_RECT:number[][]=[[-2.1,-1.3,1.05,1.3],[-1.05,-1.3,1.05,1.3],[0,-1.3,1.05,1.3],[1.05,-1.3,1.05,1.3],[-2.1,0,1.4,1.3],[-0.7,0,1.4,1.3],[0.7,0,1.4,1.3]];
const ROOM_COL=['#f6d9c8','#cfe3f2','#e6dcc2','#d6ecdc','#f8e2b0','#efe3cf','#e9d3d0'];
export const FloorPlan7:React.FC<{at?:number[],rotY?:number,s?:number,st?:number[],on?:number}>=({at=[0,0,0],rotY=0,s=1,st=[0,0,0,0,0,0,0],on=1})=>{
  const WH=0.2,WT=0.05;const top=PLAN_T;
  const walls:[number,number,number,number][]=[ // [中心x, 中心z, 幅, 奥行]
    [0,-PLAN_D/2,PLAN_W+WT,WT],[0,PLAN_D/2,PLAN_W+WT,WT],[-PLAN_W/2,0,WT,PLAN_D],[PLAN_W/2,0,WT,PLAN_D],
    [0,0,PLAN_W,WT],[-1.05,-0.65,WT,1.3-WT],[0,-0.65,WT,1.3-WT],[1.05,-0.65,WT,1.3-WT],[-0.7,0.65,WT,1.3-WT],[0.7,0.65,WT,1.3-WT]];
  const col=(v:number)=>v===1?HOME.AI:v===2?HOME.OFF:HOME.WARM;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={PLAN_W+0.3} d={PLAN_D+0.3} at={[0,0,0]} h={0.3} o={0.3}/>
    <RBox w={PLAN_W+0.14} h={top} d={PLAN_D+0.14} r={0.03} at={[0,0,0]} color="#d9c6a6" shadow={false}/>
    {ROOM_RECT.map(([x,z,w,d],i)=><RBox key={i} w={w-0.08} h={0.02} d={d-0.08} r={0.015} at={[x+w/2,top,z+d/2]} color={ROOM_COL[i]} shadow={false} sink/>)}
    {walls.map(([x,z,w,d],i)=><RBox key={'w'+i} w={w} h={WH} d={d} r={0.012} at={[x,top,z]} color="#fbf7ef" shadow={false} sink/>)}
    {/* 部屋ごとの灯り：丸い台＋ランプ。on は点灯の度合い（0〜1）で色が灰から切り替わる */}
    {ROOM_C.map(([x,z],i)=>{const v=on>=1?st[i]:2;return <group key={'l'+i} position={[x,top+0.02,z]}>
      <mesh position={[0,0.012,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.2,0.2,0.024,28]}/><M c="#8a7e6c" r={0.8}/></mesh>
      <mesh position={[0,0.03,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.15,0.15,0.016,28]}/><meshStandardMaterial color={col(v)} roughness={0.5} emissive={col(v)} emissiveIntensity={v===2?0:0.25}/></mesh>
    </group>;})}
  </group>;};

// =====================================================================
// 3) 受話器つきの固定電話（日曜の山場）
// =====================================================================
export const DeskPhone:React.FC<{at?:number[],rotY?:number,s?:number,color?:string,lift?:number}>=({at=[0,0,0],rotY=0,s=1,color=HOME.PHONE,lift=0})=>{
  const BH=0.06;
  const hy=BH+0.045+lift*0.2;const hr=lift*0.45;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.34} d={0.3} at={[0,0,0]} h={0.12} o={0.3}/>
    <RBox w={0.3} h={BH} d={0.26} r={0.03} at={[0,0,0]} color={color} rough={0.45} shadow={false}/>
    {/* ダイヤル盤：手前の面に円盤＋9つの丸（面から3mm手前） */}
    <mesh position={[0,BH+0.003,0.04]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.075,28]}/><M c="#f6efe0" r={0.5}/></mesh>
    {Array.from({length:9},(_,i)=>{const a=-2.4+i*0.4;return <mesh key={i} position={[Math.cos(a+Math.PI/2)*0.052,BH+0.006,0.04+Math.sin(a+Math.PI/2)*0.052]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.009,10]}/><M c={HOME.DARK}/></mesh>;})}
    <mesh position={[0,BH+0.007,0.04]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.018,14]}/><M c={color}/></mesh>
    {/* 受話器を置く二股の台（後ろ側） */}
    <RBox w={0.04} h={0.045} d={0.05} r={0.012} at={[-0.1,BH,-0.07]} color={color} shadow={false} sink/>
    <RBox w={0.04} h={0.045} d={0.05} r={0.012} at={[0.1,BH,-0.07]} color={color} shadow={false} sink/>
    {/* 受話器：持ち手＋両端の丸いカップ。lift で持ち上がって傾く */}
    <group position={[0,hy,-0.07]} rotation={[0,0,hr]}>
      <RBox w={0.3} h={0.036} d={0.05} r={0.016} at={[0,-0.018,0]} color={color} rough={0.4} shadow={false} sink/>
      <RBox w={0.085} h={0.05} d={0.065} r={0.022} at={[-0.115,-0.062,0]} color={color} rough={0.4} shadow={false} sink/>
      <RBox w={0.085} h={0.05} d={0.065} r={0.022} at={[0.115,-0.062,0]} color={color} rough={0.4} shadow={false} sink/>
    </group>
  </group>;};

// =====================================================================
// 4) ロボタクシー（車＋屋根のセンサー）。運転席は空
// =====================================================================
export const RoboTaxi:React.FC<{at?:number[],rotY?:number,s?:number,spin?:number,dist?:number,color?:string}>=({at=[0,0,0],rotY=0,s=1,spin=0,dist=0,color='#f4f1ea'})=>{
  const roof=0.0675+0.18+0.17;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Car color={color} dist={dist}/>
    {/* 屋根のセンサー台と回るドーム */}
    <RBox w={0.16} h={0.018} d={0.12} r={0.008} at={[-0.05,roof,0]} color="#3b3f4a" shadow={false} sink/>
    <mesh position={[-0.05,roof+0.018+0.035,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.055,0.062,0.07,20]}/><M c="#2b2e34" r={0.4}/></mesh>
    <group position={[-0.05,roof+0.018+0.07,0]} rotation={[0,spin,0]}>
      <mesh position={[0,0.012,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.048,0.048,0.036,20]}/><M c={HOME.AI} r={0.4}/></mesh>
      <mesh position={[0.049,0.018,0]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[0.04,0.018]}/><M c="#fff"/></mesh>
    </group>
    {[[0.14,-0.13],[0.14,0.13],[-0.24,-0.13],[-0.24,0.13]].map(([x,z],i)=><mesh key={'p'+i} position={[x,roof+0.018,z]} userData={{allowSink:true}}><cylinderGeometry args={[0.018,0.02,0.036,14]}/><M c="#2b2e34" r={0.4}/></mesh>)}
    {/* 前と後ろのバンパーの小さなセンサー */}
    {[-0.1,0,0.1].map((z,i)=><mesh key={i} position={[0.451,0.1,z]} rotation={[0,Math.PI/2,0]}><circleGeometry args={[0.015,12]}/><M c="#2b2e34"/></mesh>)}
    {/* 屋根の側面の細いライン（青）：ロボタクシーの目印 */}
    {[-1,1].map(q=><mesh key={q} position={[-0.05,roof-0.04,q*0.1925]} rotation={[0,q>0?0:Math.PI,0]}><planeGeometry args={[0.28,0.014]}/><M c={HOME.AI}/></mesh>)}
  </group>;};

// =====================================================================
// 5) スマホ（立てて見せる）。画面は図形だけ（文字なし）：approve＝「はい」の大きな青と小さな灰色のボタン／chat／ring＝着信
// =====================================================================
export const PhoneUI:React.FC<{at?:number[],rotY?:number,s?:number,ui?:'approve'|'chat'|'ring'|'lock',press?:number}>=({at=[0,0,0],rotY=0,s=1,ui='approve',press=0})=>{
  const W=0.075,H=0.155,T=0.009;const sc=2.6;
  const tex=canvasTex('pui'+ui,300,620,g=>{
    g.fillStyle='#f6f1e7';g.fillRect(0,0,300,620);
    g.fillStyle='#e0d6c4';g.fillRect(0,0,300,60);g.fillStyle='#9a8f7d';g.beginPath();g.arc(30,30,11,0,Math.PI*2);g.fill();rr(g,60,24,110,12,6);
    if(ui==='approve'||ui==='chat'){
      g.fillStyle='#d6e4f0';rr(g,20,90,210,70,18);g.fillStyle='#b9cfe2';rr(g,36,112,120,10,5);rr(g,36,130,160,10,5);
      g.fillStyle='#cfe3c8';rr(g,70,180,210,70,18);g.fillStyle='#a9cf9f';rr(g,88,202,130,10,5);rr(g,88,220,160,10,5);
      g.fillStyle='#d6e4f0';rr(g,20,270,230,70,18);g.fillStyle='#b9cfe2';rr(g,36,292,150,10,5);rr(g,36,310,100,10,5);
    }
    if(ui==='approve'){
      g.fillStyle='#4f86c6';rr(g,24,400,252,100,50);
      g.fillStyle='#fff';g.beginPath();g.arc(150,450,18,0,Math.PI*2);g.fill();
      g.fillStyle='#cbc6bd';rr(g,90,535,120,40,20);g.fillStyle='#a8a398';rr(g,112,550,76,10,5);
    }
    if(ui==='ring'){g.fillStyle='#e8f1e4';g.fillRect(0,60,300,560);g.fillStyle='#cdbba0';g.beginPath();g.arc(150,200,64,0,Math.PI*2);g.fill();g.fillStyle='#8c7b62';g.beginPath();g.arc(150,185,22,0,Math.PI*2);g.fill();rr(g,108,214,84,40,18);
      g.fillStyle='#5fb36f';g.beginPath();g.arc(80,500,46,0,Math.PI*2);g.fill();g.fillStyle='#d9584a';g.beginPath();g.arc(220,500,46,0,Math.PI*2);g.fill();g.fillStyle='#fff';rr(g,62,490,36,20,8);rr(g,202,490,36,20,8);}
    if(ui==='lock'){g.fillStyle='#2a3442';g.fillRect(0,60,300,560);g.fillStyle='#e6edf5';[0,1,2].forEach(i=>{g.beginPath();g.arc(90+i*60,300,14,0,Math.PI*2);g.fill();});}
  });
  const sh=0.96+press*0.04;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s*sc}>
    <Shade w={0.1} d={0.08} at={[0,0,0]} h={0.15} o={0.3}/>
    <RBox w={0.07} h={0.012} d={0.06} r={0.005} at={[0,0,-0.02]} color={HOME.DARK} shadow={false}/>
    <group position={[0,0.012,-0.02]} rotation={[-0.2,0,0]}>
      <RBox w={W} h={H} d={T} r={0.006} at={[0,0,0]} color="#2b2e34" rough={0.4} shadow={false} sink/>
      <mesh position={[0,H/2,T+0.0008]} userData={{allowSink:true}} scale={[sh,sh,1]}><planeGeometry args={[W-0.008,H-0.012]}/><meshStandardMaterial map={tex} roughness={0.3}/></mesh>
    </group>
  </group>;};

// =====================================================================
// 6) 子どもの机とランドセル（金曜）
// =====================================================================
export const ChildDesk:React.FC<{at?:number[],rotY?:number,s?:number,screen?:number}>=({at=[0,0,0],rotY=0,s=1,screen=0})=>{
  const TH=0.6,TT=0.04;
  const tabTex=canvasTex('tab'+screen,300,210,g=>{g.fillStyle=screen?'#e8f1e4':'#e9e1d2';g.fillRect(0,0,300,210);
    g.fillStyle=screen?'#7cc47f':'#cfc6b3';rr(g,20,20,120,120,16);g.fillStyle='#b8d9e8';rr(g,160,24,120,20,10);rr(g,160,60,100,14,7);rr(g,160,90,120,14,7);rr(g,20,160,260,26,13);});
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={1.1} d={0.75} at={[0,0,0]} h={0.7} o={0.28}/>
    {/* 机：天板＋4本の脚 */}
    {[[-0.38,-0.2],[0.38,-0.2],[-0.38,0.2],[0.38,0.2]].map(([x,z],i)=><RBox key={i} w={0.045} h={TH} d={0.045} r={0.012} at={[x,0,z]} color={HOME.WOOD2} shadow={false}/>)}
    <RBox w={0.9} h={TT} d={0.52} r={0.015} at={[0,TH,0]} color={HOME.WOOD} shadow={false}/>
    {/* 連絡帳：開いた2ページ（罫線の面から3mm手前）＋表紙 */}
    <RBox w={0.3} h={0.012} d={0.22} r={0.004} at={[-0.18,TH+TT,0.03]} color="#e5557a" shadow={false}/>
    <RBox w={0.135} h={0.01} d={0.2} r={0.004} at={[-0.2,TH+TT+0.012,0.03]} color="#fbf7ef" shadow={false} sink/>
    <RBox w={0.135} h={0.01} d={0.2} r={0.004} at={[-0.06,TH+TT+0.012,0.03]} color="#fbf7ef" shadow={false} sink/>
    {[0,1,2,3,4].map(i=><mesh key={i} position={[-0.2,TH+TT+0.025,-0.04+i*0.035]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.1,0.004]}/><M c="#b9cfe2"/></mesh>)}
    {[0,1,2,3,4].map(i=><mesh key={'r'+i} position={[-0.06,TH+TT+0.025,-0.04+i*0.035]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.1,0.004]}/><M c="#b9cfe2"/></mesh>)}
    {/* えんぴつ */}
    <mesh position={[-0.02,TH+TT+0.016,0.2]} rotation={[0,0.4,Math.PI/2]} userData={{allowSink:true}}><cylinderGeometry args={[0.007,0.007,0.17,8]}/><M c="#f2c14e"/></mesh>
    {/* タブレット：立てかけた板。画面は図形だけ */}
    <group position={[0.22,TH+TT,-0.08]} rotation={[-0.35,0,0]}>
      <RBox w={0.26} h={0.17} d={0.012} r={0.008} at={[0,0,0]} color="#3b3f4a" shadow={false}/>
      <mesh position={[0,0.085,0.0068]} userData={{allowSink:true}}><planeGeometry args={[0.24,0.15]}/><meshStandardMaterial map={tabTex} roughness={0.3}/></mesh>
    </group>
    {/* 小さな椅子 */}
    <RBox w={0.3} h={0.04} d={0.3} r={0.012} at={[0,0.32,0.55]} color="#6fb3d2" shadow={false}/>
    {[[-0.12,0.43],[0.12,0.43],[-0.12,0.67],[0.12,0.67]].map(([x,z],i)=><RBox key={i} w={0.03} h={0.32} d={0.03} r={0.008} at={[x,0,z]} color={HOME.DARK} shadow={false}/>)}
    <RBox w={0.3} h={0.18} d={0.03} r={0.012} at={[0,0.36,0.69]} color="#6fb3d2" shadow={false} sink/>
    {/* ランドセル（床・机の横） */}
    <Randoseru at={[0.68,0,0.12]} rotY={-0.5}/>
  </group>;};
export const Randoseru:React.FC<{at?:number[],rotY?:number,s?:number,color?:string}>=({at=[0,0,0],rotY=0,s=1,color=HOME.RED})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.34} d={0.26} at={[0,0,0]} h={0.34} o={0.3}/>
    <RBox w={0.3} h={0.34} d={0.2} r={0.05} at={[0,0,0]} color={color} rough={0.35} shadow={false}/>
    <RBox w={0.28} h={0.18} d={0.012} r={0.02} at={[0,0.2,0.1]} color={'#a82b31'} rough={0.35} shadow={false} sink/>
    <RBox w={0.05} h={0.05} d={0.012} r={0.008} at={[0,0.12,0.1]} color={HOME.BRASS} rough={0.3} shadow={false} sink/>
    <RBox w={0.06} h={0.2} d={0.012} r={0.004} at={[-0.1,0.02,-0.1]} color="#2b2e34" shadow={false} sink/>
    <RBox w={0.06} h={0.2} d={0.012} r={0.004} at={[0.1,0.02,-0.1]} color="#2b2e34" shadow={false} sink/>
  </group>;

// =====================================================================
// 7) 診察の受付（土曜）：カウンター・診察券・体温計・十字の看板
// =====================================================================
export const ClinicCounter:React.FC<{at?:number[],rotY?:number,s?:number}>=({at=[0,0,0],rotY=0,s=1})=>{
  const CH=0.9,CT=0.04;
  const cardTex=canvasTex('card',256,160,g=>{g.fillStyle='#fbf7ef';g.fillRect(0,0,256,160);g.fillStyle='#5fb36f';g.fillRect(0,0,256,34);g.fillStyle='#cfc6b3';rr(g,16,60,120,12,6);rr(g,16,84,170,12,6);rr(g,16,120,60,14,7);g.fillStyle='#2b2e34';for(let i=0;i<22;i++)g.fillRect(150+i*4,112,(i%3)+1.5,30);});
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={1.7} d={0.8} at={[0,0,0]} h={0.9} o={0.3}/>
    <RBox w={1.4} h={CH} d={0.5} r={0.03} at={[0,0,0]} color="#efe9dc" shadow={false}/>
    <RBox w={1.5} h={CT} d={0.6} r={0.015} at={[0,CH,0.0]} color={HOME.WOOD} shadow={false}/>
    {/* 前面の緑の帯（面から3mm手前） */}
    <mesh position={[0,0.55,0.253]}><planeGeometry args={[1.3,0.12]}/><M c={HOME.GREEN} r={0.7}/></mesh>
    {/* 診察券 2枚：見やすいよう実物の約1.6倍。重ねずにずらして置く */}
    {[[-0.38,0.12,0.25],[-0.15,0.2,-0.15]].map(([x,z,r],i)=><group key={i} position={[x,CH+CT,z]} rotation={[0,r,0]} scale={1.6}>
      <RBox w={0.1} h={0.004} d={0.065} r={0.003} at={[0,0,0]} color="#fbf7ef" shadow={false}/>
      <mesh position={[0,0.0045,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.1,0.0625]}/><meshStandardMaterial map={cardTex} roughness={0.7}/></mesh></group>)}
    {/* 体温計：白い本体・銀の先・小さな画面 */}
    <group position={[0.12,CH+CT+0.013,0.14]} rotation={[0,0.6,0]} scale={1.5}>
      <mesh rotation={[0,0,Math.PI/2]} userData={{allowSink:true}}><cylinderGeometry args={[0.009,0.009,0.15,12]}/><M c="#f6f4ee" r={0.4}/></mesh>
      <mesh position={[0.085,0,0]} rotation={[0,0,Math.PI/2]} userData={{allowSink:true}}><coneGeometry args={[0.007,0.03,12]}/><M c={HOME.STEEL} r={0.3} m={0.6}/></mesh>
      <mesh position={[-0.02,0.0092,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.04,0.012]}/><M c="#9fd0b0"/></mesh>
    </group>
    {/* 受付のトレーとバインダー */}
    <RBox w={0.26} h={0.02} d={0.18} r={0.008} at={[0.45,CH+CT,0.05]} color="#d9d2c2" shadow={false}/>
    <RBox w={0.12} h={0.01} d={0.16} r={0.004} at={[0.45,CH+CT+0.02,0.05]} color="#fbf7ef" shadow={false} sink rotY={0.1}/>
    {/* 十字の看板：台＋ポール＋緑の十字（右手前） */}
    <RBox w={0.28} h={0.03} d={0.28} r={0.012} at={[1.15,0,0.1]} color="#8a7e6c" shadow={false}/>
    <RBox w={0.04} h={1.25} d={0.04} r={0.012} at={[1.15,0.03,0.1]} color={HOME.DARK} shadow={false} sink/>
    <RBox w={0.34} h={0.34} d={0.05} r={0.02} at={[1.15,1.28,0.1]} color="#fbf7ef" shadow={false} sink/>
    <RBox w={0.07} h={0.24} d={0.012} r={0.008} at={[1.15,1.33,0.13]} color={HOME.GREEN} shadow={false} sink/>
    <RBox w={0.24} h={0.07} d={0.012} r={0.008} at={[1.15,1.415,0.13]} color={HOME.GREEN} shadow={false} sink/>
  </group>;};

// =====================================================================
// 8) 玄関ドア：鍵穴がだんだん増える（オチ）。n 個の錠、ai 個は青い縁（AIが持つ鍵穴）
// =====================================================================
export const FrontDoor:React.FC<{at?:number[],rotY?:number,s?:number,n?:number,ai?:number,color?:string}>=({at=[0,0,0],rotY=0,s=1,n=1,ai=0,color=HOME.DOOR})=>{
  const DW=0.95,DH=2.0,DT=0.07;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={1.3} d={0.5} at={[0,0,0.1]} h={0.3} o={0.25}/>
    {/* 枠 */}
    <RBox w={0.08} h={DH+0.08} d={0.12} r={0.015} at={[-DW/2-0.04,0,0]} color="#f3ede0" shadow={false}/>
    <RBox w={0.08} h={DH+0.08} d={0.12} r={0.015} at={[DW/2+0.04,0,0]} color="#f3ede0" shadow={false}/>
    <RBox w={DW+0.16} h={0.08} d={0.12} r={0.015} at={[0,DH,0]} color="#f3ede0" shadow={false} sink/>
    {/* ドア板 */}
    <RBox w={DW} h={DH} d={DT} r={0.02} at={[0,0,0]} color={color} rough={0.6} shadow={false} sink/>
    {/* ドアの凹み風の面（面から3mm手前の板） */}
    <mesh position={[-0.15,1.45,DT/2+0.003]}><planeGeometry args={[0.46,0.5]}/><M c="#4f7f7b" r={0.7}/></mesh>
    <mesh position={[-0.15,0.55,DT/2+0.003]}><planeGeometry args={[0.46,0.5]}/><M c="#4f7f7b" r={0.7}/></mesh>
    {/* 取っ手 */}
    <RBox w={0.035} h={0.035} d={0.03} r={0.01} at={[-0.4,0.98,DT/2]} color={HOME.BRASS} rough={0.3} shadow={false} sink/>
    <RBox w={0.2} h={0.03} d={0.03} r={0.012} at={[-0.32,0.98,DT/2+0.025]} color={HOME.BRASS} rough={0.3} shadow={false} sink/>
    {/* 錠 n 個：取っ手の反対側に縦に。1つ目は真鍮、ai個は青い縁 */}
    {Array.from({length:n},(_,i)=>{const y=0.95+(i%4)*0.17;const x=0.33-Math.floor(i/4)*0.15;const yy=y;const isAI=i>=n-ai;
      return <group key={i} position={[x,yy,DT/2+0.003]}>
        <mesh rotation={[Math.PI/2,0,0]} position={[0,0,0.006]} userData={{allowSink:true}}><cylinderGeometry args={[0.05,0.05,0.012,22]}/><M c={isAI?HOME.AI:HOME.BRASS} r={0.3} m={0.5}/></mesh>
        <mesh position={[0,0.0,0.0125]}><circleGeometry args={[0.03,18]}/><M c={isAI?'#e8f0fa':HOME.BRASS2} r={0.4}/></mesh>
        <mesh position={[0,0.006,0.0132]}><circleGeometry args={[0.009,12]}/><M c={HOME.DARK}/></mesh>
        <mesh position={[0,-0.008,0.0132]}><planeGeometry args={[0.008,0.024]}/><M c={HOME.DARK}/></mesh>
      </group>;})}
    {/* 足元のたたき */}
    <RBox w={1.2} h={0.03} d={0.5} r={0.01} at={[0,0,0.3]} color="#d9c6a6" shadow={false} sink/>
  </group>;};

// =====================================================================
// 9) 居間のテレビ（おすすめの画面）：動画のタイルが並び、hi 番目だけ大きく縁取られる。画面は図形だけ（文字なし）
// =====================================================================
export const RecoTV:React.FC<{at?:number[],rotY?:number,s?:number,hi?:number}>=({at=[0,0,0],rotY=0,s=1,hi=2})=>{
  const SW=1.3,SH=0.76;
  const cols=['#e8b9a8','#a9c9e0','#cfe0b0','#e6d49a','#c9b6dc','#a8d6c9'];
  const tex=canvasTex('reco'+hi,520,304,g=>{
    g.fillStyle='#2a3140';g.fillRect(0,0,520,304);
    g.fillStyle='#3d4659';rr(g,16,12,120,14,7);
    for(let i=0;i<6;i++){const x=16+(i%3)*166,y=44+Math.floor(i/3)*130;
      if(i===hi){g.fillStyle='#f6f1e7';rr(g,x-6,y-6,162,116,12);}
      g.fillStyle=cols[i];rr(g,x,y,150,92,8);g.fillStyle='#fbf7ef';g.beginPath();g.moveTo(x+62,y+28);g.lineTo(x+62,y+64);g.lineTo(x+92,y+46);g.fill();
      g.fillStyle='#8b93a4';rr(g,x,y+96,110,8,4);}
  });
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={1.7} d={0.5} at={[0,0,0]} h={0.9} o={0.3}/>
    <RBox w={1.7} h={0.45} d={0.42} r={0.025} at={[0,0,0]} color={HOME.WOOD} shadow={false}/>
    <RBox w={0.32} h={0.02} d={0.16} r={0.008} at={[0,0.45,0]} color={HOME.DARK} shadow={false} sink/>
    <RBox w={SW} h={SH} d={0.05} r={0.018} at={[0,0.47,0]} color="#24272d" shadow={false} sink/>
    <mesh position={[0,0.47+SH/2,0.0258]} userData={{allowSink:true}}><planeGeometry args={[SW-0.05,SH-0.05]}/><meshStandardMaterial map={tex} roughness={0.3}/></mesh>
  </group>;};

// =====================================================================
// 10) 玄関のドアベルのカメラ：壁の板に、丸いレンズと青い輪（AIが見ている印）。ring=0〜1 で輪の太さが変わる
// =====================================================================
export const DoorCam:React.FC<{at?:number[],rotY?:number,s?:number,seen?:number}>=({at=[0,0,0],rotY=0,s=1,seen=0})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.5} d={0.3} at={[0,0,0.1]} h={0.3} o={0.25}/>
    {/* 壁の一部と台 */}
    <RBox w={0.5} h={1.5} d={0.08} r={0.015} at={[0,0,0]} color="#f3ede0" shadow={false}/>
    <RBox w={0.11} h={0.26} d={0.035} r={0.025} at={[0,1.0,0.07]} color="#2b2e34" rough={0.35} shadow={false} sink/>
    {/* レンズ：黒い円＋青い輪（面から3mm手前）。見られている人が来ると輪が太くなる */}
    <mesh position={[0,1.12,0.0885]}><circleGeometry args={[0.032,24]}/><M c="#15181d" r={0.2}/></mesh>
    <mesh position={[0,1.12,0.09]}><ringGeometry args={[0.032,0.032+0.008+seen*0.01,28]}/><M c={HOME.AI}/></mesh>
    {/* 呼び鈴ボタン */}
    <mesh position={[0,0.99,0.0885]}><circleGeometry args={[0.02,18]}/><M c="#e8eef5" r={0.4}/></mesh>
  </group>;

// =====================================================================
// 11) 家庭用の小さなロボ：ベージュの服をまとった人型。顔は目だけの暗い面。reach=0〜1で右腕を前に伸ばす（ドアを開ける）
// =====================================================================
export const HomeHelper:React.FC<{at?:number[],rotY?:number,s?:number,reach?:number,eye?:number}>=({at=[0,0,0],rotY=0,s=1,reach=0,eye=0})=>{
  const SUIT='#d6c6a8',SUIT2='#bfae8e';
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.5} d={0.34} at={[0,0,0]} h={1.4} o={0.3}/>
    {/* 足と脚 */}
    {[-0.1,0.1].map((x,i)=><group key={i}>
      <RBox w={0.1} h={0.05} d={0.17} r={0.02} at={[x,0,0.02]} color="#8a7e6c" shadow={false}/>
      <RBox w={0.11} h={0.5} d={0.11} r={0.04} at={[x,0.05,0]} color={SUIT2} shadow={false} sink/></group>)}
    {/* 胴 */}
    <RBox w={0.4} h={0.6} d={0.24} r={0.09} at={[0,0.5,0]} color={SUIT} rough={0.9} shadow={false} sink/>
    {/* 左腕（下げる） */}
    <RBox w={0.08} h={0.46} d={0.08} r={0.03} at={[-0.255,0.62,0]} color={SUIT2} rough={0.9} shadow={false} sink/>
    {/* 右腕：肩の位置から前へ reach で上げる */}
    <group position={[0.255,1.05,0]} rotation={[-reach*1.2,0,0]}>
      <RBox w={0.07} h={0.46} d={0.07} r={0.03} at={[0,-0.46,0]} color={SUIT2} rough={0.9} shadow={false} sink/>
      <RBox w={0.09} h={0.09} d={0.09} r={0.04} at={[0,-0.54,0]} color="#8a7e6c" shadow={false} sink/>
    </group>
    {/* 首と頭 */}
    <RBox w={0.08} h={0.06} d={0.08} r={0.02} at={[0,1.08,0]} color="#8a7e6c" shadow={false} sink/>
    <RBox w={0.26} h={0.24} d={0.22} r={0.09} at={[0,1.13,0]} color="#e9e3d6" rough={0.5} shadow={false} sink/>
    {/* 暗い顔面と、2つの目（面から3mm手前） */}
    <mesh position={[0,1.24,0.1125]}><planeGeometry args={[0.2,0.1]}/><M c="#2b2e34" r={0.25}/></mesh>
    {[-0.05,0.05].map((x,i)=><mesh key={i} position={[x+eye*0.01,1.24,0.115]}><circleGeometry args={[0.018,14]}/><M c="#7fd8f6" r={0.4}/></mesh>)}
  </group>;};

// =====================================================================
// 12) ベッド・洗面台・スーパーの棚・靴箱（ep15A 全編で追加）
// =====================================================================
// ベッド：木の台・マットレス・掛け布団・まくら・頭の板。上面の高さ BED_TOP。at は台の床の中心、頭は -z
export const BED_TOP=0.45;
export const Bed:React.FC<{at?:number[],rotY?:number,w?:number,blanket?:string,fold?:number}>=({at=[0,0,0],rotY=0,w=1.5,blanket='#8fa8c4',fold=0})=>{
  const L=2.0;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.08} d={L*1.05} at={[0,0,0]} h={0.5} o={0.3}/>
    <RBox w={w+0.1} h={0.25} d={L+0.06} r={0.03} at={[0,0,0]} color={HOME.WOOD} shadow={false}/>
    <RBox w={w} h={0.2} d={L-0.04} r={0.07} at={[0,0.25,0]} color="#f6f2e8" shadow={false} sink/>
    <RBox w={w+0.04} h={0.06} d={(L-0.75)*(1-fold*0.45)} r={0.04} at={[0,0.43,L/2-0.02-(L-0.75)*(1-fold*0.45)/2]} color={blanket} shadow={false} sink/>
    <RBox w={w*0.42} h={0.1} d={0.34} r={0.05} at={[-w*0.22,0.43,-L/2+0.3]} color="#fffdf6" shadow={false} sink/>
    <RBox w={w*0.42} h={0.1} d={0.34} r={0.05} at={[w*0.22,0.43,-L/2+0.3]} color="#fffdf6" shadow={false} sink/>
    <RBox w={w+0.16} h={0.95} d={0.08} r={0.03} at={[0,0,-L/2-0.04]} color={HOME.WOOD2} shadow={false}/>
  </group>;};
// 洗面台：下の棚・白い鉢・蛇口・鏡（壁に付く）。at は床の中心、壁は -z
export const Washstand:React.FC<{at?:number[],rotY?:number,w?:number}>=({at=[0,0,0],rotY=0,w=0.8})=>{
  const D=0.5,H=0.82;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.05} d={D*1.05} at={[0,0,0]} h={0.8} o={0.3}/>
    <RBox w={w} h={H} d={D} r={0.02} at={[0,0,0]} color="#f3efe6" shadow={false}/>
    <mesh position={[0,0.42,D/2+0.003]}><planeGeometry args={[0.006,0.62]}/><meshStandardMaterial color="#d9d3c6"/></mesh>
    <RBox w={w*0.62} h={0.05} d={D*0.62} r={0.06} at={[0,H,0.02]} color="#ffffff" rough={0.3} shadow={false} sink/>
    <mesh position={[0,H+0.052,0.02]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[w*0.22,32]}/><meshStandardMaterial color="#dde6ec" roughness={0.3}/></mesh>
    <RBox w={0.04} h={0.16} d={0.04} r={0.015} at={[0,H,-D/2+0.07]} color={HOME.STEEL} rough={0.3} shadow={false} sink/>
    <RBox w={0.04} h={0.03} d={0.12} r={0.012} at={[0,H+0.14,-D/2+0.13]} color={HOME.STEEL} rough={0.3} shadow={false} sink/>
    {/* 鏡：壁の面（-D/2）に付く */}
    <RBox w={w*0.9} h={0.75} d={0.03} r={0.02} at={[0,H+0.28,-D/2+0.015]} color="#c9ced4" shadow={false}/>
    <mesh position={[0,H+0.28+0.375,-D/2+0.032]}><planeGeometry args={[w*0.84,0.69]}/><meshStandardMaterial color="#e8eef2" roughness={0.12} metalness={0.3}/></mesh>
  </group>;};
// スーパーの棚：3段の白い棚に、色とりどりの箱。hi＝光る札（AIに選ばれた品）の位置（-1で無し）
export const SuperShelf:React.FC<{at?:number[],rotY?:number,w?:number,hi?:number,seed?:number}>=({at=[0,0,0],rotY=0,w=1.8,hi=-1,seed=0})=>{
  const D=0.45,H=1.5,rows=[0.12,0.6,1.08];const n=Math.round(w/0.2);
  const C=['#d9584a','#f2c14e','#5fb36f','#4f86c6','#e88a3c','#9a6fc0','#f3ede0','#c4373d'];
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.04} d={D*1.1} at={[0,0,0]} h={1.0} o={0.3}/>
    <RBox w={w} h={H} d={0.04} r={0.01} at={[0,0,-D/2+0.02]} color="#eceae4" shadow={false}/>
    {[-1,1].map(q=><RBox key={q} w={0.04} h={H} d={D} r={0.01} at={[q*(w/2-0.02),0,0]} color="#dedbd3" shadow={false}/>)}
    {rows.map((y,r)=><group key={r}>
      <RBox w={w-0.08} h={0.03} d={D-0.04} r={0.008} at={[0,y-0.03,0.0]} color="#f4f2ec" shadow={false} sink/>
      <mesh position={[0,y-0.045,D/2-0.018]}><planeGeometry args={[w-0.08,0.03]}/><meshStandardMaterial color="#cfcac0"/></mesh>
      {Array.from({length:n},(_,i)=>{const k=(i*7+r*13+seed*5)%C.length;const h=0.2+((i*5+r*3+seed)%4)*0.05;const x=-w/2+0.08+(i+0.5)*(w-0.16)/n;const on=hi===r*n+i;
        return <group key={i}><RBox w={(w-0.16)/n-0.03} h={h} d={0.24} r={0.012} at={[x,y,0.02]} color={C[k]} shadow={false} sink/>
          {on&&<RBox w={(w-0.16)/n+0.01} h={0.05} d={0.02} r={0.01} at={[x,y-0.06,D/2-0.005]} color={HOME.AI} shadow={false} sink/>}</group>;})}
    </group>)}
  </group>;};
// 靴箱：玄関の低い棚。drawer 0〜1 で上の引き出しが前に出る（中に鍵を置ける：children は引き出しの底の上 y=0）
export const ShoeCabinet:React.FC<{at?:number[],rotY?:number,w?:number,drawer?:number,children?:any}>=({at=[0,0,0],rotY=0,w=0.9,drawer=0,children})=>{
  const D=0.38,H=0.9,DH=0.14;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.05} d={D*1.1} at={[0,0,0]} h={0.8} o={0.3}/>
    <RBox w={w} h={H-DH-0.02} d={D} r={0.02} at={[0,0,0]} color={HOME.WOOD} shadow={false}/>
    {[-1,1].map(q=><mesh key={q} position={[q*w/4,(H-DH)/2,D/2+0.003]}><planeGeometry args={[w/2-0.03,H-DH-0.08]}/><meshStandardMaterial color="#d6a774"/></mesh>)}
    <RBox w={w+0.04} h={0.03} d={D+0.03} r={0.01} at={[0,H,0]} color={HOME.WOOD2} shadow={false} sink/>
    <group position={[0,H-DH-0.01,drawer*0.3]}>
      <RBox w={w-0.04} h={DH} d={D-0.02} r={0.015} at={[0,0,0]} color="#d6a774" shadow={false} sink/>
      <mesh position={[0,DH+0.001,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[w-0.1,D-0.08]}/><meshStandardMaterial color="#7a5a3f"/></mesh>
      <RBox w={0.14} h={0.025} d={0.025} r={0.008} at={[0,DH/2-0.012,D/2]} color={HOME.STEEL} shadow={false} sink/>
      <group position={[0,DH+0.002,0]}>{children}</group>
    </group>
  </group>;};
