// RepairKit：「修理」の回（ep23 超知能が最初に直す世界の仕組み）で作った部品。目録で「気象・観測・荷札」を探して無かった物だけ。
//  WeatherStation … 気象台：格子の鉄塔の上にレーダーのドーム（多面体の白い球）、手すりの台、風速計（3つの椀が t で回る）、
//                   矢羽根の風見、白いよろい戸の百葉箱、コンクリの土台。高さ約1.75（人 s≈1.15 の約2.5倍）
//  RepairTag      … 赤い修理札（荷札）：角を落とした赤い札・真ちゅうの丸い金具・吊りひも。swing で振れる、drop 0〜1 で上から下りる。
//                   数字・文字は札の板（canvas の平面、num）で。札の大きさ s=1 で縦0.34
//  TagString      … 2本の柱の間に張った綱（たるみ）。修理札を並べて吊るす（締めの「5枚の札」用）
//  CapeMound      … 海に突き出た小さな岬：岩の土台＋芝の上面＋木の柵。気象台を載せる台
//  PaperSheet     … 空から降りてくる大きな1枚の紙（論文の1ページ目など）。lines で題・著者・日付を canvas に描く。drop 0〜1、sway で揺れる
//  ContainerBarge … 平らな台船に小さなコンテナを cols×rows 並べる（1,320個など）。lit 0〜1 で端から金色に灯り、lose の番号は灰色のまま
//  WeatherBoard   … 岸壁の大きな表示板（2本脚）：天気の画面（町・晴れマーク・気温・時刻ごとの天気）を canvas に描く。glow で明るく、on 0〜1 で画面が点く（0は消えた黒い画面）
// どれも at は底（吊る物は吊り元）。正面は +z。
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';

const WHITE='#f1f0ea',STEEL='#d9dcdf',CONC='#b9b6ae',RED='#d23a32',REDD='#a6262a',BRASS='#d9b25a';

// 気象台
export const WeatherStation:React.FC<{at?:number[],rotY?:number,s?:number,t?:number}>=({at=[0,0,0],rotY=0,s=1,t=0})=>{
  const dome=useMemo(()=>new THREE.IcosahedronGeometry(0.34,2),[]);
  const legs=[[-1,-1],[1,-1],[1,1],[-1,1]];const H=0.95,B=0.26,T=0.17;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.9} d={0.8} at={[0,0,0]} h={1.6} o={0.3}/>
    <RBox w={0.72} h={0.08} d={0.62} r={0.015} at={[0,0,0]} color={CONC} shadow={false}/>
    {/* 格子の鉄塔：4本の脚と、横と斜めの材 */}
    {legs.map(([a,b],i)=>{const p0=new THREE.Vector3(a*B,0.08,b*B),p1=new THREE.Vector3(a*T,0.08+H,b*T);const m=p0.clone().add(p1).multiplyScalar(0.5);const d=p1.clone().sub(p0);
      const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());
      return <mesh key={i} position={m} quaternion={q}><cylinderGeometry args={[0.017,0.019,d.length(),8]}/><meshStandardMaterial color={STEEL} roughness={0.5} metalness={0.3}/></mesh>;})}
    {[0.3,0.6].map((y,j)=>{const w=B+(T-B)*(y/H);return legs.map(([a,b],i)=>{const [c,d]=legs[(i+1)%4];const p0=new THREE.Vector3(a*w,0.08+y,b*w),p1=new THREE.Vector3(c*w,0.08+y,d*w);
      const m=p0.clone().add(p1).multiplyScalar(0.5);const v=p1.clone().sub(p0);const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());
      return <mesh key={j+'_'+i} position={m} quaternion={q}><cylinderGeometry args={[0.009,0.009,v.length(),6]}/><meshStandardMaterial color={STEEL} roughness={0.5} metalness={0.3}/></mesh>;});})}
    {legs.map(([a,b],i)=>{const [c,d]=legs[(i+1)%4];const p0=new THREE.Vector3(a*B,0.1,b*B),p1=new THREE.Vector3(c*(B+(T-B)*0.3/H),0.08+0.3,d*(B+(T-B)*0.3/H));
      const m=p0.clone().add(p1).multiplyScalar(0.5);const v=p1.clone().sub(p0);const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());
      return <mesh key={'x'+i} position={m} quaternion={q}><cylinderGeometry args={[0.008,0.008,v.length(),6]}/><meshStandardMaterial color={STEEL} roughness={0.5} metalness={0.3}/></mesh>;})}
    {/* 上の台と手すり */}
    <RBox w={0.5} h={0.04} d={0.5} r={0.01} at={[0,0.08+H,0]} color={WHITE} shadow={false}/>
    {legs.map(([a,b],i)=>{const [c,d]=legs[(i+1)%4];const mx=(a+c)/2*0.24,mz=(b+d)/2*0.24;const horiz=a!==c;
      return <group key={'r'+i}>
        <mesh position={[mx,0.08+H+0.27,mz]} rotation={[0,horiz?0:Math.PI/2,Math.PI/2]}><cylinderGeometry args={[0.007,0.007,0.48,6]}/><meshStandardMaterial color={STEEL}/></mesh>
        <mesh position={[a*0.24,0.08+H+0.2,b*0.24]}><cylinderGeometry args={[0.007,0.007,0.16,6]}/><meshStandardMaterial color={STEEL}/></mesh></group>;})}
    {/* レーダーのドーム（多面体の白い球）と台 */}
    <mesh position={[0,0.08+H+0.17,0]}><cylinderGeometry args={[0.13,0.16,0.1,16]}/><meshStandardMaterial color={WHITE} roughness={0.6}/></mesh>
    <mesh geometry={dome} position={[0,0.08+H+0.48,0]}><meshStandardMaterial color="#f6f5f0" roughness={0.55} flatShading/></mesh>
    {/* 風速計（3つの椀が回る）と風見：台の右の腕の先 */}
    <mesh position={[0.36,0.08+H+0.04,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.012,0.012,0.24,8]}/><meshStandardMaterial color={STEEL} metalness={0.3}/></mesh>
    <mesh position={[0.48,0.08+H+0.22,0]}><cylinderGeometry args={[0.01,0.012,0.36,8]}/><meshStandardMaterial color={WHITE}/></mesh>
    <group position={[0.48,0.08+H+0.42,0]} rotation={[0,t*6,0]}>
      {[0,1,2].map(i=>{const a=i/3*Math.PI*2;return <group key={i} rotation={[0,a,0]}>
        <mesh position={[0.06,0,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.005,0.005,0.12,6]}/><meshStandardMaterial color="#555"/></mesh>
        <mesh position={[0.125,0,0]} rotation={[0,0,Math.PI/2]}><sphereGeometry args={[0.032,14,10,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#2b2e34" side={THREE.DoubleSide} roughness={0.5}/></mesh></group>;})}
    </group>
    <group position={[0.48,0.08+H+0.52,0]} rotation={[0,0.4+0.15*Math.sin(t*0.7),0]}>
      <mesh rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.006,0.006,0.3,6]}/><meshStandardMaterial color="#555"/></mesh>
      <mesh position={[-0.15,0,0]}><boxGeometry args={[0.07,0.06,0.006]}/><meshStandardMaterial color={WHITE}/></mesh>
      <mesh position={[0.16,0,0]} rotation={[0,0,-Math.PI/2]}><coneGeometry args={[0.018,0.05,8]}/><meshStandardMaterial color="#555"/></mesh>
    </group>
    {/* 百葉箱（白いよろい戸の箱・4本脚）：塔の右前 */}
    <group position={[0.58,0,0.32]}>
      {[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b],i)=><mesh key={i} position={[a*0.09,0.17,b*0.07]}><boxGeometry args={[0.022,0.34,0.022]}/><meshStandardMaterial color={WHITE}/></mesh>)}
      <RBox w={0.26} h={0.24} d={0.2} r={0.008} at={[0,0.32,0]} color={WHITE} shadow={false}/>
      {[0,1,2,3,4,5].map(i=><mesh key={i} position={[0,0.35+i*0.035,0.101]} rotation={[-0.5,0,0]}><boxGeometry args={[0.22,0.024,0.004]}/><meshStandardMaterial color="#e3e1d9"/></mesh>)}
      <mesh position={[0,0.5725,0]} rotation={[0,0,0]}><boxGeometry args={[0.3,0.025,0.24]}/><meshStandardMaterial color={WHITE}/></mesh>
    </group>
  </group>;};

// 札の板（数字・文字）。動かさない（札ごと揺れるときは揺れの角度を小さく）
const tagCache:Record<string,THREE.CanvasTexture>={};
const tagTex=(num:string,stamp:boolean)=>{const k=num+stamp;if(tagCache[k])return tagCache[k];const c=document.createElement('canvas');c.width=256;c.height=384;const g=c.getContext('2d')!;
  g.fillStyle='#fff6e8';g.font='900 200px "Noto Sans CJK JP","Noto Sans JP",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(num,128,214);
  if(stamp){g.strokeStyle='#fff6e8';g.lineWidth=12;g.beginPath();g.arc(128,214,108,0,Math.PI*2);g.stroke();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;tagCache[k]=t;return t;};
// 修理札
export const RepairTag:React.FC<{at?:number[],s?:number,num?:string,swing?:number,drop?:number,cord?:number,stamp?:boolean,rotY?:number}>=({at=[0,0,0],s=1,num='',swing=0,drop=1,cord=0.12,stamp=false,rotY=0})=>{
  const W=0.22,H=0.34,C=0.06;
  const shape=useMemo(()=>{const p=new THREE.Shape();p.moveTo(-W/2+C,0);p.lineTo(W/2-C,0);p.lineTo(W/2,-C);p.lineTo(W/2,-H);p.lineTo(-W/2,-H);p.lineTo(-W/2,-C);p.closePath();
    const h=new THREE.Path();h.absarc(0,-0.055,0.022,0,Math.PI*2,true);p.holes.push(h);return p;},[]);
  const geo=useMemo(()=>new THREE.ExtrudeGeometry(shape,{depth:0.012,bevelEnabled:true,bevelThickness:0.003,bevelSize:0.003,bevelSegments:2}),[shape]);
  if(drop<=0.001)return null;
  const y=(1-drop)*0.5;
  return <group position={[at[0],at[1]+y,at[2]]} rotation={[0,rotY,0]} scale={s} userData={{float:true,lintSkip:true}}>
    {/* 吊りひも */}
    <mesh position={[0,-cord/2,0]} userData={{float:true,lintSkip:true}}><cylinderGeometry args={[0.004,0.004,cord,6]}/><meshStandardMaterial color="#efe6cf" roughness={0.9}/></mesh>
    <group position={[0,-cord,0]} rotation={[0,0,swing]}>
      <mesh geometry={geo} position={[0,0,-0.006]} userData={{float:true,lintSkip:true}}><meshStandardMaterial color={RED} roughness={0.6}/></mesh>
      {/* 真ちゅうの金具 */}
      <mesh position={[0,-0.055,0.009]} userData={{float:true,lintSkip:true}}><torusGeometry args={[0.028,0.008,10,24]}/><meshStandardMaterial color={BRASS} metalness={0.5} roughness={0.35} emissive={BRASS} emissiveIntensity={0.1}/></mesh>
      {num&&<mesh position={[0,-0.205,0.0095]} userData={{float:true,lintSkip:true}}><planeGeometry args={[0.18,0.27]}/><meshStandardMaterial map={tagTex(num,stamp)} transparent roughness={0.7}/></mesh>}
    </group>
  </group>;};

// 柱の間に張った綱（たるみ）
export const TagString:React.FC<{a:number[],b:number[],sag?:number}>=({a,b,sag=0.12})=>{
  const geo=useMemo(()=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b);const M=A.clone().add(B).multiplyScalar(0.5);M.y-=sag;
    return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A,M,B),32,0.006,6,false);},[a.join(),b.join(),sag]);
  return <mesh geometry={geo} userData={{float:true,lintSkip:true}}><meshStandardMaterial color="#efe6cf" roughness={0.9}/></mesh>;};
// 綱の上の点（0〜1）
export const stringPoint=(a:number[],b:number[],sag:number,k:number)=>{const m=[(a[0]+b[0])/2,(a[1]+b[1])/2-sag,(a[2]+b[2])/2];const u=1-k;
  return [0,1,2].map(i=>u*u*a[i]+2*u*k*m[i]+k*k*b[i]);};

// 小さな岬：岩の土台＋芝の上面＋木の柵
export const CapeMound:React.FC<{at?:number[],w?:number,d?:number,h?:number,seed?:number}>=({at=[0,0,0],w=2.2,d=1.8,h=0.5,seed=1})=>{
  const rocks=useMemo(()=>Array.from({length:9},(_,i)=>{const a=i/9*Math.PI*2+seed;return [Math.cos(a)*w*0.52,Math.sin(a)*d*0.52,0.18+((i*37+seed)%7)/30];}),[w,d,seed]);
  return <group position={at as any}>
    <mesh position={[0,h/2-0.2,0]} scale={[w/2,1,d/2]} userData={{allowSink:true}}><cylinderGeometry args={[0.95,1.05,h+0.4,28]}/><meshStandardMaterial color="#8f8a80" roughness={0.95}/></mesh>
    <mesh position={[0,h+0.005,0]} scale={[w/2,1,d/2]} userData={{allowSink:true}}><cylinderGeometry args={[0.97,0.97,0.03,28]}/><meshStandardMaterial color="#7da35a" roughness={0.95}/></mesh>
    {rocks.map((r,i)=><mesh key={i} position={[r[0],r[2]*0.6,r[1]]} userData={{allowSink:true}}><dodecahedronGeometry args={[r[2],0]}/><meshStandardMaterial color="#77736b" roughness={0.95} flatShading/></mesh>)}
    {/* 柵：岬の手前の縁に沿って */}
    {Array.from({length:7},(_,i)=>{const a=Math.PI*0.15+i/6*Math.PI*0.7;return <mesh key={i} position={[Math.cos(a)*w*0.42,h+0.1,Math.sin(a)*d*0.42]}><cylinderGeometry args={[0.018,0.02,0.2,8]}/><meshStandardMaterial color="#8a7458" roughness={0.9}/></mesh>;})}
    {Array.from({length:6},(_,i)=>{const a0=Math.PI*0.15+i/6*Math.PI*0.7,a1=Math.PI*0.15+(i+1)/6*Math.PI*0.7;const p0=[Math.cos(a0)*w*0.42,Math.sin(a0)*d*0.42],p1=[Math.cos(a1)*w*0.42,Math.sin(a1)*d*0.42];
      const L=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]);const ang=Math.atan2(p1[1]-p0[1],p1[0]-p0[0]);
      return [0.08,0.17].map(y=><mesh key={i+'_'+y} position={[(p0[0]+p1[0])/2,h+y,(p0[1]+p1[1])/2]} rotation={[0,-ang,Math.PI/2]}><cylinderGeometry args={[0.01,0.01,L,6]}/><meshStandardMaterial color="#8a7458" roughness={0.9}/></mesh>);})}
  </group>;};

// ---- 大きな紙（論文の1ページ目など）。at は紙の中心、正面は +z ----
const paperCache:Record<string,THREE.CanvasTexture>={};
const paperTex=(key:string,head:string,title:string,authors:string,foot:string)=>{if(paperCache[key])return paperCache[key];
  const c=document.createElement('canvas');c.width=1024;c.height=1350;const g=c.getContext('2d')!;
  g.fillStyle='#fffdf8';g.fillRect(0,0,1024,1350);g.strokeStyle='#d8d1c0';g.lineWidth=10;g.strokeRect(5,5,1014,1340);
  g.fillStyle='#7a8296';g.font='800 34px "Noto Sans JP",sans-serif';g.fillText(head,80,120);
  g.fillStyle='#1b1f2a';g.font='700 74px "Noto Serif JP",serif';
  const words=title.split(' ');let line='',y=230;for(const w of words){const t=line?line+' '+w:w;if(g.measureText(t).width>860){g.fillText(line,80,y);y+=92;line=w;}else line=t;}g.fillText(line,80,y);
  g.fillStyle='#5a6378';g.font='500 32px "Noto Sans JP",sans-serif';g.fillText(authors,80,y+80);
  g.fillStyle='#e2b347';g.fillRect(80,y+120,360,8);
  const L=[96,90,94,84,92,70,95,88,93,60,91,86,94,72,90,80];g.fillStyle='#ddd7c9';
  L.forEach((w,i)=>{const yy=y+180+i*40;if(yy<1220)g.fillRect(80,yy,8.6*w,16);});
  g.fillStyle='#2f7d5b';g.font='800 36px "Noto Sans JP",sans-serif';g.fillText(foot,80,1290);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;paperCache[key]=t;return t;};
export const PaperSheet:React.FC<{at?:number[],rotY?:number,w?:number,drop?:number,sway?:number,head?:string,title?:string,authors?:string,foot?:string}>=({at=[0,0,0],rotY=0,w=1.1,drop=1,sway=0,head='ARTICLE',title='',authors='',foot=''})=>{
  if(drop<=0.001)return null;const h=w*1350/1024;const y=(1-drop)*3.2;
  return <group position={[at[0],at[1]+y,at[2]]} rotation={[0.04*sway,rotY+0.06*sway,0.03*sway]} userData={{float:true,lintSkip:true}}>
    <mesh userData={{float:true,lintSkip:true}}><planeGeometry args={[w,h]}/><meshStandardMaterial map={paperTex(head+title,head,title,authors,foot)} roughness={0.85} side={THREE.DoubleSide} emissive="#ffffff" emissiveIntensity={0.08}/></mesh>
    <mesh position={[0.02,-0.02,-0.01]} userData={{float:true,lintSkip:true}}><planeGeometry args={[w,h]}/><meshBasicMaterial color="#000" transparent opacity={0.12}/></mesh>
  </group>;};

// ---- 台船と小さなコンテナ（cols×rows）。at は台船の底の中心、長い辺が x ----
export const ContainerBarge:React.FC<{at?:number[],rotY?:number,cols?:number,rows?:number,gap?:number,lit?:number,lose?:Set<number>,bob?:number}>=({at=[0,0,0],rotY=0,cols=44,rows=30,gap=0.09,lit=0,lose,bob=0})=>{
  const n=cols*rows;const ref=React.useRef<THREE.InstancedMesh>(null);
  const W=cols*gap+0.2,D=rows*gap+0.2;
  const geo=useMemo(()=>new THREE.BoxGeometry(gap*0.82,gap*0.5,gap*0.62),[gap]);
  const base=useMemo(()=>{const cs=['#6f8aa6','#8f6f63','#7c8f72','#9a8d6a','#6d7686'];return Array.from({length:n},(_,i)=>new THREE.Color(cs[(i*7+Math.floor(i/cols)*3)%5]));},[n,cols]);
  const gold=useMemo(()=>new THREE.Color('#f2c24a'),[]),grey=useMemo(()=>new THREE.Color('#aeb4be'),[]);
  const on=Math.round(n*lit);
  React.useLayoutEffect(()=>{const m=ref.current;if(!m)return;const o=new THREE.Object3D();
    for(let i=0;i<n;i++){const c=i%cols,r=Math.floor(i/cols);o.position.set((c-(cols-1)/2)*gap,0.12+gap*0.25,(r-(rows-1)/2)*gap);o.updateMatrix();m.setMatrixAt(i,o.matrix);
      m.setColorAt(i,i<on?(lose&&lose.has(i)?grey:gold):base[i]);}
    m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;},[n,cols,rows,gap,on,lose,base,gold,grey]);
  return <group position={[at[0],at[1]+Math.sin(bob)*0.008,at[2]]} rotation={[0,rotY,0]} userData={{float:true}}>
    <RBox w={W} h={0.12} d={D} r={0.03} at={[0,-0.02,0]} color="#3d4652" shadow={false} sink/>
    <RBox w={W-0.06} h={0.02} d={D-0.06} r={0.01} at={[0,0.1,0]} color="#59636f" shadow={false} sink/>
    <instancedMesh ref={ref} args={[geo,undefined as any,n]} userData={{lintSkip:true}}><meshStandardMaterial roughness={0.55} emissive="#f2c24a" emissiveIntensity={0.0}/></instancedMesh>
  </group>;};

// ---- 岸壁の大きな表示板：天気の画面。at は脚の底の中心、正面は +z ----
const boardCache:Record<string,THREE.CanvasTexture>={};
const weatherTex=(town:string,temp:string)=>{const k=town+temp;if(boardCache[k])return boardCache[k];const c=document.createElement('canvas');c.width=1280;c.height=720;const g=c.getContext('2d')!;
  const gr=g.createLinearGradient(0,0,0,720);gr.addColorStop(0,'#5d9fdd');gr.addColorStop(1,'#cfe6fb');g.fillStyle=gr;g.fillRect(0,0,1280,720);
  g.fillStyle='#fff';g.font='800 64px "Noto Sans JP",sans-serif';g.fillText(town,70,110);g.font='900 230px "Noto Sans JP",sans-serif';g.fillText(temp,640,330);
  g.fillStyle='#ffd15a';g.beginPath();g.arc(330,250,100,0,Math.PI*2);g.fill();g.fillStyle='#fff';[[390,320,64],[470,300,76],[540,340,52]].forEach(([x,y,r])=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();});g.fillRect(380,320,190,70);
  const hrs=['6時','9時','12時','15時','18時'];hrs.forEach((h,i)=>{const x=150+i*240;g.fillStyle='#24405e';g.font='800 48px "Noto Sans JP",sans-serif';g.textAlign='center';g.fillText(h,x,560);g.fillStyle=i===3?'#8f98a8':'#ffc93a';g.beginPath();g.arc(x,630,38,0,Math.PI*2);g.fill();g.textAlign='left';});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;boardCache[k]=t;return t;};
export const WeatherBoard:React.FC<{at?:number[],rotY?:number,w?:number,leg?:number,town?:string,temp?:string,glow?:number,on?:number}>=({at=[0,0,0],rotY=0,w=2.2,leg=1.0,town='あなたの町',temp='18°',glow=0.35,on=1})=>{const h=w*9/16;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*0.9} d={0.3} at={[0,0,0]} h={leg+h} o={0.25}/>
    {[-1,1].map(q=><group key={q}><mesh position={[q*w*0.36,leg/2+0.05,0]}><boxGeometry args={[0.07,leg+0.1,0.07]}/><meshStandardMaterial color="#3b3f4a" roughness={0.6}/></mesh>
      <mesh position={[q*w*0.36,0.02,0]}><boxGeometry args={[0.2,0.04,0.2]}/><meshStandardMaterial color="#3b3f4a"/></mesh></group>)}
    <RBox w={w+0.12} h={h+0.12} d={0.1} r={0.03} at={[0,leg,0]} color="#2a2f38" shadow={false}/>
    <mesh position={[0,leg+0.06+h/2,0.051]}><planeGeometry args={[w,h]}/><meshStandardMaterial color="#1b2029" roughness={0.3}/></mesh>
    {on>0.001&&<mesh position={[0,leg+0.06+h/2,0.053]} userData={{lintSkip:true}}><planeGeometry args={[w,h]}/><meshStandardMaterial map={weatherTex(town,temp)} emissiveMap={weatherTex(town,temp)} emissive="#ffffff" emissiveIntensity={glow} roughness={0.4} transparent opacity={on}/></mesh>}
  </group>;};

// ---- 12/11 v4（KOH「札でなく実物を並べて」）で追加 ----
// NumPlate   … 地面に立てる小さな番号の看板（1本脚・紺の板に白い数字）。num='1'〜'5' や '?'。at は脚の下、正面 +z。高さ約0.5
// CoveredCrate … 布をかぶせた箱（中身はまだ見せない物）。えんじの布・すその広がり・十字のひも・前に大きな「？」。glow 0〜1 で「？」が光る。at は底
const plateCache:Record<string,THREE.CanvasTexture>={};
const plateTex=(num:string)=>{if(plateCache[num])return plateCache[num];const c=document.createElement('canvas');c.width=256;c.height=200;const g=c.getContext('2d')!;
  g.fillStyle='#1d3557';g.fillRect(0,0,256,200);g.strokeStyle='#f1f0ea';g.lineWidth=10;g.strokeRect(10,10,236,180);
  g.fillStyle='#fff6e8';g.font='900 150px "Noto Sans CJK JP","Noto Sans JP",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(num,128,108);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;plateCache[num]=t;return t;};
export const NumPlate:React.FC<{at?:number[],rotY?:number,s?:number,num?:string}>=({at=[0,0,0],rotY=0,s=1,num='1'})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <RBox w={0.1} h={0.03} d={0.08} r={0.008} at={[0,0,0]} color={CONC} shadow={false}/>
    <mesh position={[0,0.03+0.17,0]}><cylinderGeometry args={[0.012,0.012,0.34,10]}/><meshStandardMaterial color="#4a4f57" roughness={0.6}/></mesh>
    <RBox w={0.36} h={0.28} d={0.025} r={0.01} at={[0,0.22,0.02]} color="#1d3557" shadow={false}/>
    <mesh position={[0,0.36,0.0335]}><planeGeometry args={[0.34,0.265]}/><meshStandardMaterial map={plateTex(num)} roughness={0.7}/></mesh>
  </group>;
const qTex=(()=>{let t:THREE.CanvasTexture|null=null;return ()=>{if(t)return t;const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d')!;
  g.fillStyle='#fff6e8';g.font='900 210px "Noto Sans CJK JP","Noto Sans JP",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('？',128,136);
  t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;};})();
export const CoveredCrate:React.FC<{at?:number[],rotY?:number,s?:number,glow?:number}>=({at=[0,0,0],rotY=0,s=1,glow=0})=>{
  const W=0.7,H=0.62,D=0.6;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={W*1.3} d={D*1.3} at={[0,0,0]} h={0.6} o={0.3}/>
    {/* すその広がり（布が床に落ちる所） */}
    <RBox w={W+0.1} h={0.08} d={D+0.1} r={0.03} at={[0,0,0]} color="#6e1f24" shadow={false}/>
    <RBox w={W+0.03} h={H-0.08} d={D+0.03} r={0.05} at={[0,0.06,0]} color="#8a2a30" shadow={false} sink/>
    {/* 上の丸み（布のたるみ） */}
    <RBox w={W-0.06} h={0.07} d={D-0.06} r={0.03} at={[0,H-0.04,0]} color="#7d252b" shadow={false} sink/>
    {/* 十字のひも */}
    <RBox w={W+0.05} h={0.03} d={0.035} r={0.01} at={[0,H-0.02,0]} color="#d9b25a" shadow={false} sink/>
    <RBox w={0.035} h={0.03} d={D+0.05} r={0.01} at={[0,H-0.02,0]} color="#d9b25a" shadow={false} sink/>
    <mesh position={[0,H*0.5,D/2+0.02]}><planeGeometry args={[0.46,0.46]}/><meshStandardMaterial map={qTex()} transparent roughness={0.7} emissive="#ffe08a" emissiveMap={qTex()} emissiveIntensity={0.15+0.9*glow}/></mesh>
  </group>;};

// ---- 12/11 本番 章1〜2 で追加（KOH「話に沿った3D」）----
// TextSign     … 文字を書いた看板。pole=true で1本脚、false で宙づり。text は \n で改行、k 0〜1 で下から現れる。正面 +z
// RecordShelf  … 資料棚：段ごとに薄い冊子がぎっしり。fill 0〜1 で左から右へ並んでいく（40年分の記録など）
// Chip         … 1枚の計算チップ：台の上の黒い基板と金の中身、脚。at は台の底
// GasLampSignal… 1868年のガス灯の信号：柱・腕木・ガス灯。flash 0〜1 でぼんと光る
const signCache:Record<string,THREE.CanvasTexture>={};
const signTex=(text:string,bg:string,fg:string,size:number,w:number,h:number)=>{const k=[text,bg,fg,size,w,h].join('|');if(signCache[k])return signCache[k];
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d')!;g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=fg;g.globalAlpha=0.85;g.lineWidth=Math.max(6,w/60);g.strokeRect(g.lineWidth,g.lineWidth,w-2*g.lineWidth,h-2*g.lineWidth);g.globalAlpha=1;
  g.fillStyle=fg;g.font=`900 ${size}px "Noto Sans CJK JP","Noto Sans JP",sans-serif`;g.textAlign='center';g.textBaseline='middle';const ls=text.split('\n');const lh=size*1.18;ls.forEach((l,i)=>g.fillText(l,w/2,h/2+(i-(ls.length-1)/2)*lh));
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;signCache[k]=t;return t;};
export const TextSign:React.FC<{at?:number[],rotY?:number,w?:number,h?:number,text:string,bg?:string,fg?:string,size?:number,pole?:number,k?:number,glow?:number}>=({at=[0,0,0],rotY=0,w=1.2,h=0.7,text,bg='#1d3557',fg='#fff6e8',size=96,pole=0.6,k=1,glow=0})=>{
  if(k<=0.001)return null;const px=Math.round(w*400),py=Math.round(h*400);
  return <group position={at as any} rotation={[0,rotY,0]} scale={[1,Math.max(0.001,k),1]}>
    {pole>0&&<mesh position={[0,pole/2,0]}><cylinderGeometry args={[0.018,0.018,pole,10]}/><meshStandardMaterial color="#4a4f57" roughness={0.6}/></mesh>}
    {pole>0&&<RBox w={0.14} h={0.03} d={0.1} r={0.008} at={[0,0,0]} color={CONC} shadow={false}/>}
    <RBox w={w+0.06} h={h+0.06} d={0.035} r={0.012} at={[0,pole,0]} color="#2a2f38" shadow={false}/>
    <mesh position={[0,pole+h/2+0.03,0.0185]}><planeGeometry args={[w,h]}/><meshStandardMaterial map={signTex(text,bg,fg,size,px,py)} roughness={0.7} emissive={glow>0?fg:'#000'} emissiveMap={glow>0?signTex(text,bg,fg,size,px,py):undefined} emissiveIntensity={glow}/></mesh>
  </group>;};
export const RecordShelf:React.FC<{at?:number[],rotY?:number,cols?:number,rows?:number,fill?:number}>=({at=[0,0,0],rotY=0,cols=20,rows=4,fill=1})=>{
  const W=cols*0.1+0.16,H=rows*0.42+0.12;const n=Math.floor(cols*rows*Math.min(1,Math.max(0,fill)));const COL=['#c0523f','#d9a441','#4f86c6','#6aa07a','#8b6bb0','#e8e1cf'];
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W*1.1} d={0.7} at={[0,0,0]} h={H} o={0.3}/>
    <RBox w={W} h={0.06} d={0.5} r={0.01} at={[0,0,0]} color="#7a5a3e" shadow={false}/>
    {[-1,1].map(s=><RBox key={s} w={0.06} h={H} d={0.5} r={0.01} at={[s*(W/2-0.03),0,0]} color="#7a5a3e" shadow={false}/>)}
    {Array.from({length:rows+1},(_,r)=><RBox key={r} w={W} h={0.04} d={0.5} r={0.008} at={[0,0.06+r*0.42,0]} color="#8a6a4a" shadow={false}/>)}
    <RBox w={W} h={H} d={0.03} r={0.005} at={[0,0,-0.235]} color="#6a4c34" shadow={false}/>
    {Array.from({length:n},(_,i)=>{const r=Math.floor(i/cols),c=i%cols;const hh=0.3+((i*7)%5)*0.015;
      return <mesh key={i} position={[-(cols*0.1)/2+0.05+c*0.1,0.1+r*0.42+hh/2+0.02,0.0]} userData={{allowSink:true}}><boxGeometry args={[0.085,hh,0.36]}/><meshStandardMaterial color={COL[(i*5+r)%6]} roughness={0.75}/></mesh>;})}
  </group>;};
export const Chip:React.FC<{at?:number[],rotY?:number,s?:number}>=({at=[0,0,0],rotY=0,s=1})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.9} d={0.9} at={[0,0,0]} h={0.5} o={0.3}/>
    <RBox w={0.8} h={0.5} d={0.8} r={0.02} at={[0,0,0]} color="#f1f0ea" shadow={false}/>
    <RBox w={0.6} h={0.06} d={0.6} r={0.01} at={[0,0.5,0]} color="#1f2430" shadow={false}/>
    <RBox w={0.34} h={0.03} d={0.34} r={0.006} at={[0,0.56,0]} color={BRASS} shadow={false}/>
    {Array.from({length:8},(_,i)=>[-1,1].map(q=><RBox key={i+'_'+q} w={0.05} h={0.03} d={0.07} r={0.004} at={[-0.245+i*0.07,0.5,q*0.33]} color={STEEL} shadow={false}/>))}
  </group>;
export const GasLampSignal:React.FC<{at?:number[],rotY?:number,flash?:number,arm?:number}>=({at=[0,0,0],rotY=0,flash=0,arm=0})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.5} d={0.5} at={[0,0,0]} h={1.6} o={0.3} round/>
    <mesh position={[0,0.8,0]}><cylinderGeometry args={[0.05,0.07,1.6,12]}/><meshStandardMaterial color="#2f3a33" roughness={0.6}/></mesh>
    <RBox w={0.22} h={0.1} d={0.22} r={0.02} at={[0,0,0]} color="#2f3a33" shadow={false}/>
    <group position={[0,1.35,0]} rotation={[0,0,-arm]} userData={{float:true,lintSkip:true}}><RBox w={0.6} h={0.07} d={0.04} r={0.01} at={[0.3,0,0]} color={RED} shadow={false}/></group>
    <mesh position={[0,1.7,0]}><boxGeometry args={[0.22,0.3,0.22]}/><meshStandardMaterial color="#e8d9a0" emissive="#ffcf66" emissiveIntensity={0.5+1.5*flash} transparent opacity={0.9}/></mesh>
    <mesh position={[0,1.58,0]}><boxGeometry args={[0.28,0.04,0.28]}/><meshStandardMaterial color="#2f3a33"/></mesh>
    {flash>0.01&&<mesh position={[0,1.7,0]} userData={{float:true,lintSkip:true}}><sphereGeometry args={[0.2+0.9*flash,18,12]}/><meshBasicMaterial color="#ffd36a" transparent opacity={0.55*(1-flash*0.5)} depthWrite={false}/></mesh>}
  </group>;
