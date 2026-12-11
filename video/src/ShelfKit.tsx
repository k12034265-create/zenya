// ShelfKit：「AIに読ませない文章」の回（学習データの回）で作った部品。目録で「本・本棚・封・紙の流れ」を探して無かった物だけ。
//  ThickBook   … 分厚い本（革の表紙・金の題・ページの小口・しおり）。表紙の絵と題は canvas（title, art='orb' で赤く光る網の球の影絵、'villain' で悪役ロボの影絵）。
//                平らに置く。at は本の底の中心、背は -x。open 0〜1 で表紙が開く（背を軸に回る）
//  PaperStream … 細い紙の流れ：from から to へ、小さな紙片が弧を描いて次々に飛ぶ（ネットの文章が学習へ吸い込まれる）。
//                t=秒、n=紙片の数、arc=弧の高さ、on 0〜1 で量。宙に浮くので幾何検査の対象外（float/lintSkip）
// どれも正面は +z。
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';

const coverCache:Record<string,THREE.CanvasTexture>={};
const coverTex=(title:string,sub:string,art:string)=>{const key=title+sub+art;if(coverCache[key])return coverCache[key];
  const c=document.createElement('canvas');c.width=768;c.height=1024;const g=c.getContext('2d')!;
  const gr=g.createLinearGradient(0,0,0,1024);gr.addColorStop(0,'#2b3a5c');gr.addColorStop(1,'#1a2540');g.fillStyle=gr;g.fillRect(0,0,768,1024);
  g.strokeStyle='#d9b25a';g.lineWidth=10;g.strokeRect(34,34,700,956);g.lineWidth=3;g.strokeRect(52,52,664,920);
  g.fillStyle='#e8c56a';g.textAlign='center';g.font='900 120px "Noto Sans JP",sans-serif';g.fillText(title,384,210);
  g.font='700 40px "Noto Sans JP",sans-serif';g.fillStyle='#cdb27a';g.fillText(sub,384,280);
  if(art==='villain'){ // 悪役ロボの影絵（角ばった頭・肩、赤い目）。顔のある人ではない
    g.fillStyle='#0d1322';g.beginPath();
    g.moveTo(384,360);g.lineTo(500,400);g.lineTo(520,520);g.lineTo(470,600);g.lineTo(640,660);g.lineTo(690,900);g.lineTo(78,900);g.lineTo(128,660);g.lineTo(298,600);g.lineTo(248,520);g.lineTo(268,400);g.closePath();g.fill();
    g.fillStyle='#0d1322';g.fillRect(376,300,16,70);g.beginPath();g.arc(384,296,16,0,Math.PI*2);g.fill();
    g.shadowColor='#ff3b30';g.shadowBlur=30;g.fillStyle='#ff4a3d';
    g.beginPath();g.moveTo(300,470);g.lineTo(370,488);g.lineTo(362,506);g.lineTo(296,490);g.closePath();g.fill();
    g.beginPath();g.moveTo(468,470);g.lineTo(398,488);g.lineTo(406,506);g.lineTo(472,490);g.closePath();g.fill();g.shadowBlur=0;
  }
  if(art==='orb'){ // 網の球（アカツキの影絵）。ロボや人型にしない
    const cx=384,cy=640,R=210;g.shadowColor='#ff5a4a';g.shadowBlur=40;g.strokeStyle='#ff6a5a';g.lineWidth=6;g.beginPath();g.arc(cx,cy,R,0,Math.PI*2);g.stroke();g.shadowBlur=0;
    const P:number[][]=[];for(let i=0;i<26;i++){const a=i*2.39996,r=R*Math.sqrt((i+0.5)/26);P.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r]);}
    g.strokeStyle='rgba(255,120,100,.75)';g.lineWidth=3;P.forEach((p,i)=>P.forEach((q,j)=>{if(j>i&&Math.hypot(p[0]-q[0],p[1]-q[1])<120){g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke();}}));
    g.fillStyle='#ffb3a8';P.forEach(p=>{g.beginPath();g.arc(p[0],p[1],7,0,Math.PI*2);g.fill();});
  }
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;coverCache[key]=t;return t;};

export const ThickBook:React.FC<{at?:number[],rotY?:number,w?:number,d?:number,h?:number,title?:string,sub?:string,art?:string,open?:number,shade?:boolean,mark?:boolean}>=({at=[0,0,0],rotY=0,w=0.3,d=0.4,h=0.11,title='AIの教科書',sub='ネットの文章より',art='orb',open=0,shade=true,mark=true})=>{
  const tex=coverTex(title,sub,art);const ct=0.012; // 表紙の厚み
  const page='#f3ecd9',lea='#24314f';
  return <group position={at as any} rotation={[0,rotY,0]}>
    {shade&&<Shade w={w*1.25} d={d*1.2} at={[0,0,0]} h={h} o={0.3}/>}
    {/* 裏表紙・背 */}
    <RBox w={w+0.012} h={ct} d={d+0.012} r={0.004} at={[0,0,0]} color={lea} shadow={false}/>
    <mesh position={[-w/2+h*0.3,h/2,0]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[h/2,h/2,d+0.012,24]}/><meshStandardMaterial color={lea} roughness={0.7}/></mesh>
    {/* ページのかたまり（小口に細い線） */}
    <RBox w={w-0.01} h={h-ct*2} d={d-0.012} r={0.004} at={[0.004,ct,0]} color={page} shadow={false} sink/>
    {[0.25,0.5,0.75].map(k=><mesh key={k} position={[w/2-0.005+0.0008,ct+(h-ct*2)*k,0]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[d-0.02,0.002]}/><meshBasicMaterial color="#d8cfb6"/></mesh>)}
    {/* しおり */}
    {mark&&<mesh position={[0.02,ct*0.5,d/2+0.02]} rotation={[0.25,0,0]}><boxGeometry args={[0.012,0.003,0.07]}/><meshStandardMaterial color="#b3262a"/></mesh>}
    {/* 表紙（背を軸に open で開く） */}
    <group position={[-w/2,h-ct,0]} rotation={[0,0,open*Math.PI*0.92]}>
      <RBox w={w+0.012} h={ct} d={d+0.012} r={0.004} at={[w/2+0.006,0,0]} color={lea} shadow={false} sink/>
      {art!=='none'&&<mesh position={[w/2+0.006,ct+0.0008,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[w-0.004,d-0.004]}/><meshStandardMaterial map={tex} roughness={0.55} metalness={0.05}/></mesh>}
    </group>
  </group>;};

const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
export const PaperStream:React.FC<{from:number[],to:number[],t:number,n?:number,arc?:number,on?:number,size?:number,seed?:number,speed?:number,color?:string}>=({from,to,t,n=14,arc=1.2,on=1,size=0.07,seed=1,speed=0.35,color='#fbf7ec'})=>{
  if(on<=0.001)return null;
  return <group userData={{float:true,lintSkip:true}}>
    {Array.from({length:n},(_,i)=>{const ph=rnd(seed*13+i);const k=(t*speed+ph)%1;if(k>on*1.0&&on<1)return null;
      const j=[(rnd(seed+i*3)-0.5)*0.25,(rnd(seed+i*5)-0.5)*0.15,(rnd(seed+i*7)-0.5)*0.25];
      const p=[0,1,2].map(a=>from[a]+(to[a]-from[a])*k+j[a]*Math.sin(k*Math.PI));p[1]+=arc*4*k*(1-k);
      const fade=Math.min(1,k/0.08,(1-k)/0.12);const sc=size*(1-0.55*k);
      return <mesh key={i} position={p as any} rotation={[t*2+i,t*1.4+i*2,t+i]} userData={{float:true,lintSkip:true}}>
        <planeGeometry args={[sc,sc*1.35]}/><meshStandardMaterial color={color} roughness={0.9} side={THREE.DoubleSide} transparent opacity={fade} emissive="#fff6d8" emissiveIntensity={0.25}/></mesh>;})}
  </group>;};
