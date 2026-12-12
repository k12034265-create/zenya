// 説明に使う小物の部品キット（PropKit）
// 記号：AIチップ・国旗・吹き出し・太陽・地球儀
// 図解：メーター・棒グラフ・天秤・砂時計・コインの山・お札の束・表示板
// 家の中：ベッド・丸テーブル・テレビ・床置きスタンド・じゅうたん・花の鉢・スマホ
// 登る・閉じこめる：階段・はしご・鳥かご・鎖
// 決まり（rules 11）: at は底の中心。影は形を決めた影（Shade）。角は丸める（RBox）。模様は面から3mm手前。半透明は砂時計のガラス1枚だけ。文字は3Dに書かない
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade,SOFT} from './SoftKit';
import {Strut} from './InfraKit';

export const PROP={GOLD:'#d8b45a',GOLD2:'#b8923e',BOARD:'#3f7a5a',DIE:'#2b2e34',METAL:'#c9ced4',DARK:'#3b3f4a',WOOD:'#c99560',WOOD2:'#a8743f',
  RED:'#d9584a',GREEN:'#5fb36f',YELLOW:'#f2c14e',BLUE:'#4f86c6',SCREEN:'#2a3442',CLOTH:'#e7b8ae'};
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const texCache:{[k:string]:THREE.Texture}={};
const canvasTex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void)=>{
  if(texCache[key])return texCache[key];
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d')!;draw(g);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;texCache[key]=t;return t;};
const M:React.FC<{c:string,r?:number,m?:number}>=({c,r=0.6,m=0})=><meshStandardMaterial color={c} roughness={r} metalness={m}/>;

// =====================================================================
// 1) 記号
// =====================================================================
// AIチップ：緑の基板・金のピン（4辺）・黒い本体・銀のふた。文字は画面に重ねる
export const Chip:React.FC<{at?:number[],rotY?:number,s?:number,lid?:string}>=({at=[0,0,0],rotY=0,s=1,lid='#b9bfc7'})=>{
  const n=8;const P=0.5;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={P*1.1} d={P*1.1} at={[0,0,0]} h={0.1} o={0.3}/>
    <RBox w={P} h={0.025} d={P} r={0.008} at={[0,0,0]} color={PROP.BOARD} shadow={false}/>
    {/* 基板の上の細い配線（面から3mm） */}
    <mesh position={[0,0.028,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[P-0.02,P-0.02]}/><meshStandardMaterial map={canvasTex('chipb',256,256,g=>{g.clearRect(0,0,256,256);g.strokeStyle='#8fd0a5';g.lineWidth=2;
      for(let i=0;i<14;i++){const a=rnd(i)*256;g.beginPath();g.moveTo(0,a);g.lineTo(40+rnd(i*3)*30,a);g.lineTo(70+rnd(i*5)*20,a+(rnd(i*7)-0.5)*40);g.stroke();
        g.beginPath();g.moveTo(256,256-a);g.lineTo(216-rnd(i*3)*30,256-a);g.stroke();}})} transparent alphaTest={0.5} roughness={0.5}/></mesh>
    {/* 金のピン：本体の4辺から基板へ */}
    {[0,1,2,3].map(k=><group key={k} rotation={[0,k*Math.PI/2,0]}>{Array.from({length:n},(_,i)=>
      <RBox key={i} w={0.018} h={0.012} d={0.06} r={0.004} at={[(i-(n-1)/2)*0.034,0.025,0.15]} color={PROP.GOLD} rough={0.35} shadow={false} sink/>)}</group>)}
    <RBox w={0.3} h={0.05} d={0.3} r={0.012} at={[0,0.025,0]} color={PROP.DIE} rough={0.5} shadow={false} sink/>
    <RBox w={0.22} h={0.02} d={0.22} r={0.008} at={[0,0.075,0]} color={lid} rough={0.3} shadow={false} sink/>
  </group>;};
// 国旗：台・ポール・玉・波打つ布。kind = jp / us / cn / eu / uk / au（オーストラリア）/ ca（カナダ）/ plain（plain は color の一色）
const flagTex=(kind:string,color:string)=>canvasTex('flag'+kind+color,300,200,g=>{
  const W=300,H=200;
  if(kind==='jp'){g.fillStyle='#fbfaf6';g.fillRect(0,0,W,H);g.fillStyle='#c8322a';g.beginPath();g.arc(W/2,H/2,H*0.3,0,Math.PI*2);g.fill();}
  else if(kind==='us'){for(let i=0;i<13;i++){g.fillStyle=i%2?'#fbfaf6':'#b8322e';g.fillRect(0,i*H/13,W,H/13+1);}g.fillStyle='#3c3b6e';g.fillRect(0,0,W*0.4,H*7/13);
    g.fillStyle='#fbfaf6';for(let r=0;r<5;r++)for(let c=0;c<6;c++){g.beginPath();g.arc(10+c*19+(r%2)*9,10+r*20,3,0,Math.PI*2);g.fill();}}
  else if(kind==='cn'){g.fillStyle='#d4352b';g.fillRect(0,0,W,H);const star=(x:number,y:number,r:number)=>{g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5;const rr=i%2?r*0.4:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}g.closePath();g.fill();};
    g.fillStyle='#f6d34a';star(50,50,30);[[100,20],[120,40],[120,70],[100,90]].forEach(([x,y])=>star(x,y,10));}
  else if(kind==='eu'){g.fillStyle='#22439a';g.fillRect(0,0,W,H);g.fillStyle='#f6d34a';for(let i=0;i<12;i++){const a=i/12*Math.PI*2;g.beginPath();g.arc(W/2+Math.cos(a)*60,H/2+Math.sin(a)*60,8,0,Math.PI*2);g.fill();}}
  else if(kind==='uk'){g.fillStyle='#22307a';g.fillRect(0,0,W,H);g.strokeStyle='#fbfaf6';g.lineWidth=36;g.beginPath();g.moveTo(0,0);g.lineTo(W,H);g.moveTo(W,0);g.lineTo(0,H);g.stroke();
    g.strokeStyle='#c8322a';g.lineWidth=12;g.stroke();g.fillStyle='#fbfaf6';g.fillRect(W/2-30,0,60,H);g.fillRect(0,H/2-30,W,60);g.fillStyle='#c8322a';g.fillRect(W/2-18,0,36,H);g.fillRect(0,H/2-18,W,36);}
  else if(kind==='au'){g.fillStyle='#1b2a78';g.fillRect(0,0,W,H);const cw=W*0.5,ch=H*0.5;g.save();g.beginPath();g.rect(0,0,cw,ch);g.clip();g.strokeStyle='#fbfaf6';g.lineWidth=16;g.beginPath();g.moveTo(0,0);g.lineTo(cw,ch);g.moveTo(cw,0);g.lineTo(0,ch);g.stroke();g.strokeStyle='#c8322a';g.lineWidth=6;g.stroke();g.fillStyle='#fbfaf6';g.fillRect(cw/2-14,0,28,ch);g.fillRect(0,ch/2-14,cw,28);g.fillStyle='#c8322a';g.fillRect(cw/2-8,0,16,ch);g.fillRect(0,ch/2-8,cw,16);g.restore();
    const star=(x:number,y:number,r:number,n=7)=>{g.beginPath();for(let i=0;i<n*2;i++){const an=-Math.PI/2+i*Math.PI/n;const rr=i%2?r*0.45:r;g.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr);}g.closePath();g.fill();};g.fillStyle='#fbfaf6';star(W*0.25,H*0.76,28);[[0.72,0.2,10],[0.6,0.5,10],[0.85,0.46,10],[0.72,0.82,10]].forEach(q=>star(W*q[0],H*q[1],q[2],5));}
  else if(kind==='ca'){g.fillStyle='#d4322b';g.fillRect(0,0,W,H);g.fillStyle='#fbfaf6';g.fillRect(W*0.25,0,W*0.5,H);g.fillStyle='#d4322b';g.beginPath();[[0,-1],[0.2,-0.5],[0.55,-0.7],[0.42,-0.1],[0.85,-0.3],[0.62,0.2],[0.8,0.45],[0.12,0.42],[0.08,0.9],[-0.08,0.9],[-0.12,0.42],[-0.8,0.45],[-0.62,0.2],[-0.85,-0.3],[-0.42,-0.1],[-0.55,-0.7],[-0.2,-0.5]].forEach(q=>g.lineTo(W/2+q[0]*52,H/2+q[1]*62-6));g.closePath();g.fill();}
  else{g.fillStyle=color;g.fillRect(0,0,W,H);}
  // 布のしわの陰
  for(let i=0;i<6;i++){const x=i*W/6;const gr=g.createLinearGradient(x,0,x+W/6,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(0.5,'rgba(0,0,0,0.07)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x,0,W/6,H);}});
export const Flag:React.FC<{at?:number[],rotY?:number,s?:number,kind?:string,color?:string,t?:number,h?:number}>=({at=[0,0,0],rotY=0,s=1,kind='jp',color=PROP.RED,t=0,h=1.6})=>{
  const FW=0.75,FH=0.5;
  const geo=useMemo(()=>new THREE.PlaneGeometry(FW,FH,16,4),[]);
  const g=useMemo(()=>{const q=geo.clone();const p=q.attributes.position;const b=(geo.attributes.position as any).array;
    for(let i=0;i<p.count;i++){const x=b[i*3]+FW/2;const k=x/FW;p.setZ(i,Math.sin(x*7-t*4)*0.045*k);p.setY(i,b[i*3+1]-k*k*0.03);}q.computeVertexNormals();return q;},[t,geo]);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.3} d={0.3} at={[0,0,0]} h={0.5} round o={0.3}/>
    <mesh position={[0,0.03,0]}><cylinderGeometry args={[0.1,0.12,0.06,24]}/><M c={PROP.DARK}/></mesh>
    <mesh position={[0,h/2,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.014,0.016,h,12]}/><M c={PROP.METAL} r={0.3} m={0.4}/></mesh>
    <mesh position={[0,h+0.02,0]} userData={{allowSink:true}}><sphereGeometry args={[0.03,14,10]}/><M c={PROP.GOLD} r={0.3} m={0.4}/></mesh>
    <mesh geometry={g} position={[FW/2+0.014,h-FH/2-0.03,0]} userData={{allowSink:true}}><meshStandardMaterial map={flagTex(kind,color)} side={THREE.DoubleSide} roughness={0.85}/></mesh>
  </group>;};
// 吹き出し：角の丸い厚い板＋しっぽ。宙に浮く印つき。文字は画面に重ねる
export const Bubble:React.FC<{at?:number[],rotY?:number,w?:number,h?:number,color?:string,tail?:number,s?:number}>=({at=[0,1,0],rotY=0,w=1.2,h=0.6,color='#ffffff',tail=-1,s=1})=>{
  const g=useMemo(()=>{const r=Math.min(0.14,h/2);const sh=new THREE.Shape();const x0=-w/2,y0=-h/2;
    sh.moveTo(x0+r,y0);
    const tx=tail*w*0.22;sh.lineTo(tx-0.08,y0);sh.lineTo(tx-0.05+tail*0.06,y0-0.2);sh.lineTo(tx+0.08,y0);
    sh.lineTo(x0+w-r,y0);sh.quadraticCurveTo(x0+w,y0,x0+w,y0+r);sh.lineTo(x0+w,y0+h-r);sh.quadraticCurveTo(x0+w,y0+h,x0+w-r,y0+h);
    sh.lineTo(x0+r,y0+h);sh.quadraticCurveTo(x0,y0+h,x0,y0+h-r);sh.lineTo(x0,y0+r);sh.quadraticCurveTo(x0,y0,x0+r,y0);
    const e=new THREE.ExtrudeGeometry(sh,{depth:0.06,bevelEnabled:true,bevelSize:0.02,bevelThickness:0.02,bevelSegments:3,curveSegments:12});e.translate(0,0,-0.03);return e;},[w,h,tail]);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s} userData={{float:1}}>
    <mesh geometry={g}><meshStandardMaterial color={color} roughness={0.7} emissive={color} emissiveIntensity={0.18}/></mesh>
  </group>;};
// 太陽：まん丸＋ゆっくり回る光の三角。宙に浮く印つき。光らせない（グロー抑えめ）
export const Sun:React.FC<{at?:number[],s?:number,t?:number}>=({at=[0,3,0],s=1,t=0})=>
  <group position={at as any} scale={s} userData={{float:1}}>
    <mesh><sphereGeometry args={[0.4,32,24]}/><meshStandardMaterial color="#f6c94a" emissive="#f2b53a" emissiveIntensity={0.35} roughness={0.6}/></mesh>
    <group rotation={[0,0,t*0.3]}>{Array.from({length:10},(_,k)=>{const a=k/10*Math.PI*2;return <mesh key={k} position={[Math.cos(a)*0.56,Math.sin(a)*0.56,0]} rotation={[0,0,a-Math.PI/2]} userData={{allowSink:true}}><coneGeometry args={[0.07,0.16,4]}/><meshStandardMaterial color="#f6b84a" roughness={0.6}/></mesh>;})}</group>
  </group>;
// 地球儀：木の台・金の子午線の輪・傾いた軸・陸と海の模様の球。spin で回る
const globeTex=()=>canvasTex('globe',1024,512,g=>{g.fillStyle='#6fa8d6';g.fillRect(0,0,1024,512);
  const land=(pts:number[][],c='#8cc47a')=>{g.fillStyle=c;g.beginPath();const n=pts.length;const mid=(i:number)=>{const a=pts[i%n],b=pts[(i+1)%n];return [(a[0]+b[0])/2,(a[1]+b[1])/2];};const m0=mid(n-1);g.moveTo(m0[0],m0[1]);for(let i=0;i<n;i++){const m=mid(i);g.quadraticCurveTo(pts[i][0],pts[i][1],m[0],m[1]);}g.closePath();g.fill();};
  // 大まかな大陸（形は簡略）
  land([[150,90],[260,70],[330,120],[290,170],[250,220],[215,250],[180,215],[120,160]]); // 北アメリカ
  land([[255,270],[320,280],[340,330],[300,420],[270,450],[255,380],[240,310]]); // 南アメリカ
  land([[480,110],[560,90],[600,120],[560,150],[500,160]]); // ヨーロッパ
  land([[490,190],[580,180],[620,240],[590,330],[545,380],[510,300],[470,240]]); // アフリカ
  land([[600,80],[760,60],[880,100],[900,160],[820,220],[760,250],[700,230],[640,170]]); // アジア
  land([[820,320],[900,310],[930,360],[880,390],[830,370]]); // オーストラリア
  land([[870,170],[885,165],[892,200],[880,215]],'#7cb86c'); // 日本
  land([[0,470],[1024,470],[1024,512],[0,512]],'#eef3f2'); land([[0,0],[1024,0],[1024,22],[0,22]],'#eef3f2');
  g.strokeStyle='rgba(255,255,255,0.25)';g.lineWidth=1.5;for(let i=1;i<12;i++){g.beginPath();g.moveTo(i*1024/12,0);g.lineTo(i*1024/12,512);g.stroke();}for(let j=1;j<6;j++){g.beginPath();g.moveTo(0,j*512/6);g.lineTo(1024,j*512/6);g.stroke();}});
export const Globe:React.FC<{at?:number[],rotY?:number,s?:number,spin?:number}>=({at=[0,0,0],rotY=0,s=1,spin=0})=>{
  const R=0.3,C=0.66,T=0.41;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.5} d={0.5} at={[0,0,0]} h={0.7} round o={0.32}/>
    <mesh position={[0,0.03,0]}><cylinderGeometry args={[0.16,0.19,0.06,32]}/><M c={PROP.WOOD2}/></mesh>
    <mesh position={[0,0.18,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.025,0.035,0.26,16]}/><M c={PROP.WOOD2}/></mesh>
    <Strut a={[0,0.3,0]} b={[Math.sin(T)*(R+0.035)*0.98,C-Math.cos(T)*(R+0.035),0]} r={0.011} color={PROP.GOLD}/>
    <group position={[0,C,0]} rotation={[0,0,T]}>
      {/* 子午線の輪（半円）と軸 */}
      <mesh rotation={[0,0,Math.PI/2]} userData={{allowSink:true}}><torusGeometry args={[R+0.035,0.012,10,48,Math.PI]}/><M c={PROP.GOLD} r={0.35} m={0.5}/></mesh>
      <mesh userData={{allowSink:true}}><cylinderGeometry args={[0.008,0.008,(R+0.04)*2,8]}/><M c={PROP.GOLD} r={0.35} m={0.5}/></mesh>
      <mesh rotation={[0,spin,0]} userData={{allowSink:true}}><sphereGeometry args={[R,48,32]}/><meshStandardMaterial map={globeTex()} roughness={0.55}/></mesh>
    </group>
    {/* 輪の下と台をつなぐ */}
    <mesh position={[Math.sin(T)*(R+0.035)*0.98,C-Math.cos(T)*(R+0.035),0]} userData={{allowSink:true}}><sphereGeometry args={[0.02,10,8]}/><M c={PROP.GOLD} r={0.35} m={0.5}/></mesh>
  </group>;};

// =====================================================================
// 2) 図解
// =====================================================================
// メーター：半円の目盛り（緑→赤）と針。v は 0〜1。台に立つ
export const Meter:React.FC<{at?:number[],rotY?:number,s?:number,v?:number}>=({at=[0,0,0],rotY=0,s=1,v=0.5})=>{
  const R=0.42;const face=canvasTex('meterface2',512,300,g=>{g.clearRect(0,0,512,300);g.fillStyle='#fbfaf6';g.beginPath();g.arc(256,270,226,Math.PI,0);g.lineTo(482,300);g.lineTo(30,300);g.closePath();g.fill();const cs=['#5fb36f','#a9cc5a','#f2c14e','#f0924a','#d9483d'];
    for(let i=0;i<5;i++){g.strokeStyle=cs[i];g.lineWidth=44;g.beginPath();g.arc(256,270,190,Math.PI+i*Math.PI/5+0.015,Math.PI+(i+1)*Math.PI/5-0.015);g.stroke();}
    g.strokeStyle='#3b3f4a';g.lineWidth=4;for(let i=0;i<=20;i++){const a=Math.PI+i*Math.PI/20;const r1=i%5?150:140;g.beginPath();g.moveTo(256+Math.cos(a)*r1,270+Math.sin(a)*r1);g.lineTo(256+Math.cos(a)*162,270+Math.sin(a)*162);g.stroke();}});
  const a=Math.PI/2-v*Math.PI;
  const body=useMemo(()=>{const sh=new THREE.Shape();sh.absarc(0,0,R+0.05,0,Math.PI,false);sh.lineTo(-R-0.05,-0.06);sh.lineTo(R+0.05,-0.06);sh.closePath();
    const e=new THREE.ExtrudeGeometry(sh,{depth:0.08,bevelEnabled:true,bevelSize:0.015,bevelThickness:0.015,bevelSegments:2,curveSegments:32});e.translate(0,0,-0.04);return e;},[]);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.7} d={0.3} at={[0,0,0]} h={0.6} o={0.3}/>
    <RBox w={0.4} h={0.05} d={0.22} r={0.015} at={[0,0,0]} color={PROP.DARK} shadow={false}/>
    <mesh position={[0,0.05+0.12,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.025,0.03,0.24,12]}/><M c={PROP.DARK}/></mesh>
    <group position={[0,0.36,0]}>
      <mesh geometry={body} userData={{allowSink:true}}><M c="#ecebe6" r={0.5}/></mesh>
      <mesh position={[0,R*0.42,0.058]}><planeGeometry args={[R*2,R*2*300/512]}/><meshStandardMaterial map={face} transparent alphaTest={0.5} roughness={0.6}/></mesh>
      <group position={[0,0,0.066]} rotation={[0,0,a]}><mesh position={[0,R*0.38,0]}><planeGeometry args={[0.022,R*0.8]}/><M c={PROP.DARK}/></mesh></group>
      <mesh position={[0,0,0.07]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.03,0.03,0.012,20]}/><M c={PROP.DARK}/></mesh>
    </group>
  </group>;};
// 【既定では使わない】グラフは基本3Dにしない（見づらいため）。数字の図は画面に重ねる平らな2Dで出す。3Dでと指定されたときだけ使う
// 棒グラフ：台の上に角の丸い棒。grow は 0〜1 で伸びる。hi 番目を強調色に
export const Bars:React.FC<{at?:number[],rotY?:number,vals?:number[],hi?:number,grow?:number,w?:number,gap?:number,color?:string,hiColor?:string,unit?:number}>=({at=[0,0,0],rotY=0,vals=[1,2,3],hi=-1,grow=1,w=0.22,gap=0.12,color='#9fb4c8',hiColor=PROP.RED,unit=0.3})=>{
  const L=vals.length*(w+gap)+gap;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={L} d={w+0.2} at={[0,0,0]} h={0.3} o={0.3}/>
    <RBox w={L} h={0.04} d={w+0.16} r={0.012} at={[0,0,0]} color="#ecebe6" shadow={false}/>
    {vals.map((v,i)=>{const H=Math.max(0.01,v*unit*grow);return <RBox key={i} w={w} h={H} d={w} r={Math.min(0.03,H/2)} at={[-L/2+gap+w/2+i*(w+gap),0.04,0]} color={i===hi?hiColor:color} shadow={false}/>;})}
  </group>;};
// 天秤：台・柱・横の棒・皿2つ（tilt で傾く。+ で右が下がる）。皿の上の物は children の left/right で
export const Balance:React.FC<{at?:number[],rotY?:number,s?:number,tilt?:number,left?:any,right?:any}>=({at=[0,0,0],rotY=0,s=1,tilt=0,left,right})=>{
  const H=0.9,A=0.45,dropL=0.36;const a=-tilt*0.3;
  const pan=(sgn:number,kids:any)=>{const x=sgn*A*Math.cos(a),y=H+sgn*A*Math.sin(a);
    return <group position={[x,y,0]}>
      {[-1,1].map(q=><mesh key={q} position={[q*0.06,-dropL/2,0]} rotation={[0,0,q*0.16]} userData={{allowSink:true}}><cylinderGeometry args={[0.004,0.004,dropL,6]}/><M c={PROP.GOLD2}/></mesh>)}
      <mesh position={[0,-dropL-0.015,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.17,0.12,0.03,32]}/><M c={PROP.GOLD} r={0.35} m={0.5}/></mesh>
      <group position={[0,-dropL,0]}>{kids}</group>
    </group>;};
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.5} d={0.35} at={[0,0,0]} h={0.9} o={0.3}/>
    <RBox w={0.4} h={0.06} d={0.26} r={0.02} at={[0,0,0]} color={PROP.WOOD2} shadow={false}/>
    <mesh position={[0,0.06+(H-0.06)/2,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.022,0.03,H-0.06,14]}/><M c={PROP.GOLD} r={0.35} m={0.5}/></mesh>
    <mesh position={[0,H,0]} rotation={[0,0,a]} userData={{allowSink:true}}><boxGeometry args={[A*2+0.04,0.025,0.03]}/><M c={PROP.GOLD} r={0.35} m={0.5}/></mesh>
    <mesh position={[0,H+0.03,0]} userData={{allowSink:true}}><sphereGeometry args={[0.035,14,10]}/><M c={PROP.GOLD} r={0.35} m={0.5}/></mesh>
    {pan(-1,left)}{pan(1,right)}
  </group>;};
// 砂時計：木の枠と柱・ガラス（半透明はこの1枚）・砂（不透明）。k は 0（上に全部）〜1（下に全部）
export const Hourglass:React.FC<{at?:number[],rotY?:number,s?:number,k?:number,sand?:string}>=({at=[0,0,0],rotY=0,s=1,k=0.4,sand='#e2b766'})=>{
  const H=0.5,R=0.14;
  const glass=useMemo(()=>{const pts:THREE.Vector2[]=[];for(let i=0;i<=24;i++){const y=i/24;const r=0.02+R*Math.pow(Math.abs(y-0.5)*2,0.8)*0.95;pts.push(new THREE.Vector2(r,y*H));}return new THREE.LatheGeometry(pts,32);},[]);
  const topH=(1-k)*H*0.32,botH=k*H*0.32;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.4} d={0.4} at={[0,0,0]} h={0.6} round o={0.3}/>
    {[0,H+0.04].map((y,i)=><mesh key={i} position={[0,y+0.02,0]} userData={{allowSink:true}}><cylinderGeometry args={[R+0.05,R+0.05,0.04,32]}/><M c={PROP.WOOD2}/></mesh>)}
    {[0,1,2].map(i=>{const a=i/3*Math.PI*2;return <mesh key={i} position={[Math.cos(a)*(R+0.03),0.04+H/2,Math.sin(a)*(R+0.03)]} userData={{allowSink:true}}><cylinderGeometry args={[0.012,0.012,H,10]}/><M c={PROP.WOOD2}/></mesh>;})}
    {/* 砂：上は逆さの円すい、下は山。中央の細い流れ */}
    {topH>0.005&&<mesh position={[0,0.04+H/2+0.03+topH/2,0]} rotation={[Math.PI,0,0]} userData={{lintSkip:true}}><coneGeometry args={[R*0.75*(topH/(H*0.32))+0.02,topH,24]}/><M c={sand} r={0.9}/></mesh>}
    {botH>0.005&&<mesh position={[0,0.04+botH/2,0]} userData={{allowSink:true}}><coneGeometry args={[R*0.85,botH,24]}/><M c={sand} r={0.9}/></mesh>}
    {k>0.02&&k<0.98&&<mesh position={[0,0.04+H/2-0.02,0]} userData={{lintSkip:true}}><cylinderGeometry args={[0.005,0.005,H*0.42,6]}/><M c={sand} r={0.9}/></mesh>}
    <mesh geometry={glass} position={[0,0.04,0]} renderOrder={2} userData={{allowSink:true,lintSkip:true}}><meshStandardMaterial color="#dfeef5" transparent opacity={0.28} roughness={0.1} depthWrite={false}/></mesh>
  </group>;};
// コインの山：n 枚を少しずつずらして積む
export const CoinStack:React.FC<{at?:number[],n?:number,seed?:number}>=({at=[0,0,0],n=8,seed=0})=>
  <group position={at as any}>
    <Shade w={0.2} d={0.2} at={[0,0,0]} h={0.1} round o={0.3}/>
    {Array.from({length:n},(_,i)=><group key={i} position={[(rnd(seed+i)-0.5)*0.012,i*0.014,(rnd(seed*3+i)-0.5)*0.012]}>
      <mesh position={[0,0.007,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.06,0.06,0.0135,32]}/><M c={PROP.GOLD} r={0.35} m={0.55}/></mesh>
      {i===n-1&&<mesh position={[0,0.0145,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[0.04,0.048,32]}/><M c={PROP.GOLD2} r={0.4} m={0.5}/></mesh>}
    </group>)}
  </group>;
// お札の束：帯を巻いた束。n 束を積む
export const BillStack:React.FC<{at?:number[],rotY?:number,n?:number,color?:string}>=({at=[0,0,0],rotY=0,n=1,color='#cfe0c4'})=>{
  const W=0.32,D=0.15,H=0.05;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W} d={D} at={[0,0,0]} h={0.1} o={0.3}/>
    {Array.from({length:n},(_,i)=><group key={i} position={[0,i*H,0]} rotation={[0,(rnd(i)-0.5)*0.12,0]}>
      <RBox w={W} h={H} d={D} r={0.006} at={[0,0,0]} color={color} shadow={false} sink/>
      <mesh position={[0,H+0.003,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[W-0.02,D-0.02]}/><meshStandardMaterial map={canvasTex('bill'+color,256,128,g=>{g.fillStyle=color;g.fillRect(0,0,256,128);g.strokeStyle='rgba(60,90,60,0.5)';g.lineWidth=4;g.strokeRect(10,10,236,108);g.beginPath();g.arc(190,64,28,0,Math.PI*2);g.stroke();})} roughness={0.8}/></mesh>
      <RBox w={0.05} h={H+0.012} d={D+0.008} r={0.004} at={[-0.04,-0.004,0]} color="#f3efe4" shadow={false} sink/>
    </group>)}
  </group>;};
// 表示板：黒い画面の箱（数字は画面に重ねる）。台つき
export const Display:React.FC<{at?:number[],rotY?:number,w?:number,h?:number,screen?:string}>=({at=[0,0,0],rotY=0,w=1.2,h=0.45,screen='#1f2630'})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w} d={0.3} at={[0,0,0]} h={0.5} o={0.3}/>
    {[-1,1].map(q=><RBox key={q} w={0.06} h={0.3} d={0.06} r={0.015} at={[q*w*0.3,0,0]} color={PROP.DARK} shadow={false}/>)}
    <RBox w={w} h={h} d={0.14} r={0.03} at={[0,0.3,0]} color="#4a5058" shadow={false} sink/>
    <mesh position={[0,0.3+h/2,0.073]}><planeGeometry args={[w-0.08,h-0.08]}/><meshStandardMaterial color={screen} roughness={0.35}/></mesh>
  </group>;

// =====================================================================
// 3) 家の中
// =====================================================================
// ベッド：木の枠・頭の板・マットレス・まくら・掛け布団（すそが折り返し）
export const Bed:React.FC<{at?:number[],rotY?:number,color?:string}>=({at=[0,0,0],rotY=0,color='#9fc3d6'})=>{
  const W=1.0,L=1.9;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W*1.05} d={L*1.03} at={[0,0,0]} h={0.5} o={0.3}/>
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><RBox key={i} w={0.07} h={0.12} d={0.07} r={0.015} at={[x*(W/2-0.05),0,z*(L/2-0.05)]} color={PROP.WOOD2} shadow={false}/>)}
    <RBox w={W} h={0.12} d={L} r={0.025} at={[0,0.12,0]} color={PROP.WOOD} shadow={false}/>
    <RBox w={W} h={0.55} d={0.06} r={0.025} at={[0,0.12,-L/2-0.03]} color={PROP.WOOD2} shadow={false} sink/>
    <RBox w={W-0.06} h={0.16} d={L-0.06} r={0.05} at={[0,0.24,0]} color="#f7f4ee" shadow={false} sink/>
    <RBox w={W*0.62} h={0.1} d={0.32} r={0.05} at={[0,0.4,-L/2+0.25]} color="#fbfaf6" shadow={false} sink/>
    <RBox w={W-0.02} h={0.08} d={L*0.6} r={0.035} at={[0,0.36,L*0.17]} color={color} shadow={false} sink/>
    <RBox w={W-0.01} h={0.05} d={0.16} r={0.02} at={[0,0.42,L*0.17-L*0.3+0.08]} color="#fbfaf6" shadow={false} sink/>
  </group>;};
// 丸テーブル：天板・柱・十字の足
export const RoundTable:React.FC<{at?:number[],r?:number,h?:number,color?:string}>=({at=[0,0,0],r=0.45,h=0.72,color=PROP.WOOD})=>
  <group position={at as any}>
    <Shade w={r*2} d={r*2} at={[0,0,0]} h={h} round o={0.3}/>
    {[0,1].map(k=><RBox key={k} w={0.62} h={0.04} d={0.07} r={0.015} at={[0,0,0]} rotY={k*Math.PI/2} color={PROP.WOOD2} shadow={false} sink/>)}
    <mesh position={[0,h/2,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.045,0.06,h-0.04,16]}/><M c={PROP.WOOD2}/></mesh>
    <mesh position={[0,h-0.02,0]} userData={{allowSink:true}}><cylinderGeometry args={[r,r-0.01,0.04,48]}/><M c={color} r={0.6}/></mesh>
  </group>;
export const TABLE_TOP=0.72;
// テレビ：低い台（引き出し2つ）・薄い画面・足。screen は画面の色（映像は TheaterScreen と同じく画面に重ねて使う）
export const TV:React.FC<{at?:number[],rotY?:number,screen?:string}>=({at=[0,0,0],rotY=0,screen='#34465c'})=>{
  const SW=1.1,SH=0.64;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={1.5} d={0.45} at={[0,0,0]} h={0.9} o={0.3}/>
    <RBox w={1.5} h={0.42} d={0.42} r={0.025} at={[0,0,0]} color={PROP.WOOD} shadow={false}/>
    {[-1,1].map(q=><group key={q}><mesh position={[q*0.37,0.21,0.213]}><planeGeometry args={[0.66,0.34]}/><M c="#d4a878"/></mesh>
      <RBox w={0.12} h={0.02} d={0.02} r={0.006} at={[q*0.37,0.27,0.215]} color={PROP.DARK} shadow={false} sink/></group>)}
    <RBox w={0.3} h={0.02} d={0.16} r={0.008} at={[0,0.42,0]} color={PROP.DARK} shadow={false} sink/>
    <RBox w={0.05} h={0.1} d={0.03} r={0.01} at={[0,0.44,-0.02]} color={PROP.DARK} shadow={false} sink/>
    <RBox w={SW} h={SH} d={0.04} r={0.015} at={[0,0.53,0]} color="#24272d" shadow={false} sink/>
    <mesh position={[0,0.53+SH/2,0.023]}><planeGeometry args={[SW-0.04,SH-0.04]}/><meshStandardMaterial color={screen} roughness={0.3}/></mesh>
  </group>;};
// 床置きスタンド：丸い台・細い柱・布のかさ（明かり on で中が明るい）
export const FloorLamp:React.FC<{at?:number[],on?:boolean,shade?:string}>=({at=[0,0,0],on=true,shade='#f3e3c4'})=>
  <group position={at as any}>
    <Shade w={0.32} d={0.32} at={[0,0,0]} h={1.4} round o={0.3}/>
    <mesh position={[0,0.015,0]}><cylinderGeometry args={[0.15,0.16,0.03,32]}/><M c={PROP.DARK}/></mesh>
    <mesh position={[0,0.7,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.014,0.014,1.36,12]}/><M c={PROP.GOLD2} r={0.35} m={0.4}/></mesh>
    <mesh position={[0,1.36,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.15,0.22,0.26,32,1,true]}/><meshStandardMaterial color={shade} side={THREE.DoubleSide} roughness={0.9} emissive={on?'#f7d99a':'#000000'} emissiveIntensity={on?0.25:0}/></mesh>
    <mesh position={[0,1.3,0]} userData={{allowSink:true}}><sphereGeometry args={[0.045,14,10]}/><meshBasicMaterial color={on?'#fff3d0':'#e6e2d6'} toneMapped={false}/></mesh>
  </group>;
// じゅうたん：床から少し上の薄い板＋ふちの模様
export const Rug:React.FC<{at?:number[],rotY?:number,w?:number,d?:number,color?:string,edge?:string}>=({at=[0,0,0],rotY=0,w=2.2,d=1.5,color=PROP.CLOTH,edge='#c98a7e'})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <RBox w={w} h={0.012} d={d} r={0.005} at={[0,0,0]} color={color} shadow={false}/>
    <mesh position={[0,0.015,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[w-0.02,d-0.02]}/><meshStandardMaterial map={canvasTex('rug'+color+edge,512,Math.round(512*d/w),g=>{const W=512,H=Math.round(512*d/w);g.fillStyle=color;g.fillRect(0,0,W,H);
      g.strokeStyle=edge;g.lineWidth=14;g.strokeRect(24,24,W-48,H-48);g.lineWidth=4;g.strokeRect(46,46,W-92,H-92);g.strokeStyle=edge;g.lineWidth=5;g.beginPath();g.ellipse(W/2,H/2,W*0.16,H*0.2,0,0,Math.PI*2);g.stroke();g.beginPath();g.ellipse(W/2,H/2,W*0.08,H*0.1,0,0,Math.PI*2);g.stroke();})} roughness={1}/></mesh>
  </group>;
// 花の鉢：素焼きの鉢・土・葉・花（チューリング形の小さな花を数本）
export const FlowerPot:React.FC<{at?:number[],s?:number,color?:string,t?:number}>=({at=[0,0,0],s=1,color='#e86a6a',t=0})=>
  <group position={at as any} scale={s}>
    <Shade w={0.24} d={0.24} at={[0,0,0]} h={0.4} round o={0.3}/>
    <mesh position={[0,0.09,0]}><cylinderGeometry args={[0.11,0.08,0.18,24]}/><M c="#c47a52" r={0.9}/></mesh>
    <mesh position={[0,0.175,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.122,0.122,0.035,24]}/><M c="#b96a44" r={0.9}/></mesh>
    <mesh position={[0,0.19,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.1,0.1,0.006,24]}/><M c="#6a4a35" r={1}/></mesh>
    {[0,1,2,3].map(i=>{const a=i/4*Math.PI*2+0.4;const sw=Math.sin(t*1.2+i)*0.04;const h=0.18+rnd(i)*0.08;
      return <group key={i} position={[Math.cos(a)*0.04,0.19,Math.sin(a)*0.04]} rotation={[Math.sin(a)*0.25+sw,0,-Math.cos(a)*0.25]}>
        <mesh position={[0,h/2,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.005,0.006,h,6]}/><M c="#5f9b58"/></mesh>
        <mesh position={[0.025,h*0.35,0]} rotation={[0,0,-0.6]} scale={[0.5,1,0.25]} userData={{allowSink:true}}><sphereGeometry args={[0.05,10,8]}/><M c="#79b46a"/></mesh>
        <mesh position={[0,h+0.025,0]} userData={{allowSink:true}}><sphereGeometry args={[0.032,14,10,0,Math.PI*2,0,Math.PI*0.62]}/><meshStandardMaterial color={i%2?color:PROP.YELLOW} side={THREE.DoubleSide} roughness={0.7}/></mesh>
      </group>;})}
  </group>;
// スマホ：角の丸い本体・画面（色）・カメラの点。lying=true で机に寝かせる
export const Phone:React.FC<{at?:number[],rotY?:number,s?:number,screen?:string,lying?:boolean}>=({at=[0,0,0],rotY=0,s=1,screen='#a9cbe0',lying=true})=>{
  const W=0.075,H=0.155,T=0.009;
  const body=<group>
    <RBox w={W} h={T} d={H} r={0.004} at={[0,0,0]} color="#2b2e34" rough={0.4} shadow={false} sink={!lying}/>
    <mesh position={[0,T+0.001,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[W-0.008,H-0.012]}/><meshStandardMaterial color={screen} roughness={0.25}/></mesh>
    <mesh position={[0,T+0.004,-H/2+0.012]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.003,12]}/><M c="#111"/></mesh>
  </group>;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    {lying?<><Shade w={W} d={H} at={[0,0,0]} h={0.02} o={0.3}/>{body}</>:
      <><Shade w={0.1} d={0.08} at={[0,0,0]} h={0.15} o={0.3}/><RBox w={0.08} h={0.012} d={0.07} r={0.004} at={[0,0,0]} color={PROP.DARK} shadow={false}/>
        <group position={[0,0.012,-0.01]} rotation={[Math.PI/2-0.25,0,0]}><group position={[0,-T/2,H/2]}>{body}</group></group></>}
  </group>;};

// =====================================================================
// 4) 登る・閉じこめる
// =====================================================================
// 階段：n 段（段ごとに少しずつ色が変わる）。hi 段目を強調
export const Stairs:React.FC<{at?:number[],rotY?:number,n?:number,w?:number,sh?:number,sd?:number,hi?:number,color?:string,hiColor?:string}>=({at=[0,0,0],rotY=0,n=6,w=1.2,sh=0.18,sd=0.3,hi=-1,color='#e9e1d2',hiColor=SOFT.HL})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w} d={n*sd} at={[0,0,-(n*sd)/2+sd/2]} h={n*sh*0.5} o={0.3}/>
    {Array.from({length:n},(_,k)=><RBox key={k} w={w} h={(k+1)*sh} d={sd} r={0.02} at={[0,0,-k*sd]} color={k===hi?hiColor:k%2?color:'#f1ebe0'} shadow={false} sink={k>0}/>)}
  </group>;
// はしご：2本の柱・横木。足は at（地面）、lean だけ奥へ傾く
export const Ladder:React.FC<{at?:number[],rotY?:number,n?:number,lean?:number,hi?:number,color?:string}>=({at=[0,0,0],rotY=0,n=8,lean=0.25,hi=-1,color=PROP.WOOD})=>{
  const gap=0.28,L=n*gap+0.1;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.6} d={0.4} at={[0,0,0]} h={0.6} o={0.3}/>
    <group rotation={[-lean,0,0]}>
      {[-1,1].map(q=><RBox key={q} w={0.05} h={L} d={0.05} r={0.012} at={[q*0.22,0,0]} color={PROP.WOOD2} shadow={false} sink/>)}
      {Array.from({length:n},(_,i)=><mesh key={i} position={[0,0.2+i*gap,0]} rotation={[0,0,Math.PI/2]} userData={{allowSink:true}}><cylinderGeometry args={[0.018,0.018,0.44,10]}/><M c={i===hi?SOFT.HL:color}/></mesh>)}
    </group>
  </group>;};
// 鳥かご：台の輪・縦の細い棒・上の丸屋根と輪。children を中に
export const Cage:React.FC<{at?:number[],r?:number,h?:number,n?:number,color?:string,children?:any}>=({at=[0,0,0],r=0.5,h=1.0,n=20,color='#c9a24a',children})=>
  <group position={at as any}>
    <Shade w={r*2} d={r*2} at={[0,0,0]} h={h} round o={0.3}/>
    <mesh position={[0,0.04,0]}><cylinderGeometry args={[r+0.04,r+0.06,0.08,48]}/><M c={PROP.DARK} r={0.5}/></mesh>
    {Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return <mesh key={i} position={[Math.cos(a)*r,0.08+h/2,Math.sin(a)*r]} userData={{allowSink:true}}><cylinderGeometry args={[0.008,0.008,h,6]}/><M c={color} r={0.35} m={0.5}/></mesh>;})}
    {[0.35,0.7].map(y=><mesh key={y} position={[0,0.08+h*y,0]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><torusGeometry args={[r,0.01,8,64]}/><M c={color} r={0.35} m={0.5}/></mesh>)}
    <mesh position={[0,0.08+h,0]} userData={{allowSink:true}}><sphereGeometry args={[r,48,16,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color={color} roughness={0.35} metalness={0.5} wireframe/></mesh>
    <mesh position={[0,0.08+h,0]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><torusGeometry args={[r,0.014,8,64]}/><M c={color} r={0.35} m={0.5}/></mesh>
    <mesh position={[0,0.08+h+r+0.05,0]} userData={{allowSink:true}}><torusGeometry args={[0.07,0.014,8,24]}/><M c={color} r={0.35} m={0.5}/></mesh>
    <group position={[0,0.08,0]}>{children}</group>
  </group>;
// 鎖：a から b へ、少したるんだ輪のつながり（輪は交互に90度回す）
export const Chain:React.FC<{a:number[],b:number[],sag?:number,color?:string,link?:number}>=({a,b,sag=0.12,color='#8d96a3',link=0.07})=>{
  const A=new THREE.Vector3(...(a as [number,number,number])),B=new THREE.Vector3(...(b as [number,number,number]));
  const n=Math.max(2,Math.round(A.distanceTo(B)/(link*0.78)));
  const P=(t:number)=>A.clone().lerp(B,t).add(new THREE.Vector3(0,-Math.sin(t*Math.PI)*sag,0));
  return <group>{Array.from({length:n},(_,i)=>{const t=(i+0.5)/n;const p=P(t);const d=P(Math.min(1,t+0.01)).sub(P(Math.max(0,t-0.01))).normalize();
    const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1,0,0),d);const e=new THREE.Euler().setFromQuaternion(q);
    return <group key={i} position={p} rotation={e}><mesh rotation={[i%2?Math.PI/2:0,0,0]} scale={[1.4,1,1]} userData={{allowSink:true}}><torusGeometry args={[link*0.36,link*0.1,8,20]}/><M c={color} r={0.35} m={0.6}/></mesh></group>;})}</group>;};
