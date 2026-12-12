// 「AIの言葉」回（ep17B）の部品キット（LangKit）。TownKit と同じ大きさ（人の背 0.62 ≒ 1.65m）。部屋の中の物は RoomKit と同じ m 単位（s で合わせる）
// ・DeskPhone：店の黒電話（本体・ダイヤル・受話器・コード）。handset=false で受話器を外す（手に持たせる）
// ・Handset：受話器だけ（人の手もとに置く）
// ・SignalRibbon：機械どうしの言葉の帯（曲線の細い管。t で光の粒が流れる）。音の波・光の筋に使う
// ・WallScreen：壁の大きな画面。議事録の行（灰の線）が下へ行くほど記号（赤い小さな形）に変わる。read=人が読める行の数（0〜rows）
// ・Tablet：机に寝かせるタブレット（画面の色）
// ・CodeSheets：記号だらけの契約書の束（紙に灰の短い記号）
// ・GantryCrane：港のコンテナクレーン（4本脚・横の梁・海へ張り出すブーム・運ぶ箱）。lift 0〜1
// ・ContainerStack：コンテナの山（cols×rows×tiers、色はばらばら）
// ・Quay：港の岸壁（コンクリートの板＋縁＋係船柱）
// ・Warehouse：倉庫（低い三角屋根・巻き上げ扉）
// ・GlassLibrary：丘の上の小さなガラス張りの図書館（木の柱・ガラス・赤い屋根のへり・赤い扉・中に本棚）
// ・GrassHill：芝の丘（なだらかな丘＋草の房＋石の小道）
// ・StoneTablet：石板（角の丸い背の高い石。前の面に1行の溝）
// 決まり（rules 11）：物は底の高さで置く。影は Shade。グローなし。3Dに字を書かない（字は画面に重ねる）
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';
import {TOWN} from './TownKit';

export const LANG={RED:'#d9483d',RED2:'#b8392f',CREAM:'#f6ecd8',PAPER:'#fbf8f1',INK:'#9aa3ab',DARK:'#2f3238',WOOD:'#c99560',WOOD2:'#8f5f38',
  STEEL:'#b9bfc7',CONC:'#cfcac0',CONC2:'#bdb7ab',GRASS:'#86b35f',GRASS2:'#6f9e4c',STONE:'#b9b2a6',GLASS:'#cfe3ee',GOLD:'#f3d79a',
  BOX:['#c4553f','#d9814a','#4f7fa8','#6f9a7a','#e2c169','#9aa3ab','#b8392f','#efe9dd']};
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const SK={userData:{allowSink:true}};
const M:React.FC<{c:string,r?:number,m?:number}>=({c,r=0.8,m=0})=><meshStandardMaterial color={c} roughness={r} metalness={m}/>;
const texCache:{[k:string]:THREE.Texture}={};
const canvasTex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void,repeat?:[number,number])=>{
  const k=key+(repeat?repeat.join('x'):'');if(texCache[k])return texCache[k];
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d')!;draw(g);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;
  if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat[0],repeat[1]);}
  texCache[k]=t;return t;};

// =====================================================================
// 1) 電話と言葉の帯
// =====================================================================
// 受話器（長さ約 0.22 × s）。at は受話器の中心。rot で向き
export const Handset:React.FC<{at?:number[],rot?:number[],s?:number,color?:string}>=({at=[0,0,0],rot=[0,0,0],s=1,color=LANG.RED})=>
  <group position={at as any} rotation={rot as any} scale={s}>
    <mesh {...SK}><capsuleGeometry args={[0.018,0.14,6,12]}/><M c={color} r={0.35}/></mesh>
    {[-1,1].map(q=><mesh key={q} position={[0,q*0.085,0.02]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.032,0.028,0.035,18]}/><M c={color} r={0.35}/></mesh>)}
  </group>;
// 黒電話（色は赤も可）。at は底の中心。幅約 0.24 × s
export const DeskPhone:React.FC<{at?:number[],rotY?:number,s?:number,color?:string,handset?:boolean}>=({at=[0,0,0],rotY=0,s=1,color=LANG.RED,handset=true})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.26} d={0.22} at={[0,0,0]} h={0.12} o={0.3}/>
    <RBox w={0.22} h={0.08} d={0.2} r={0.03} at={[0,0,0]} color={color} rough={0.35} shadow={false}/>
    {/* ダイヤル：前に傾いた面の上の白い円 */}
    <group position={[0,0.085,0.035]} rotation={[-0.45,0,0]}>
      <mesh {...SK}><cylinderGeometry args={[0.06,0.062,0.012,28]}/><M c="#f2efe8" r={0.4}/></mesh>
      {Array.from({length:10},(_,i)=>{const a=i/10*Math.PI*1.6+0.4;return <mesh key={i} position={[Math.cos(a)*0.042,0.0075,Math.sin(a)*0.042]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.008,10]}/><M c="#5a5f66"/></mesh>;})}
    </group>
    {/* 受話器の台（2つの突起） */}
    {[-1,1].map(q=><RBox key={q} w={0.03} h={0.03} d={0.05} r={0.01} at={[q*0.075,0.075,-0.05]} color={color} rough={0.35} shadow={false} sink/>)}
    {handset&&<Handset at={[0,0.125,-0.05]} rot={[0,0,Math.PI/2]} color={color}/>}
  </group>;
// 言葉の帯：pts を通るなめらかな細い管。t で明るい粒が流れる。r は太さ。color は帯の色
export const SignalRibbon:React.FC<{pts:number[][],r?:number,t?:number,color?:string,dot?:string,n?:number,k?:number}>=({pts,r=0.012,t=0,color=LANG.GOLD,dot='#fff6dc',n=6,k=1})=>{
  const curve=useMemo(()=>new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],p[2]))),[JSON.stringify(pts)]);
  const geo=useMemo(()=>new THREE.TubeGeometry(curve,64,r,8,false),[curve,r]);
  const kk=Math.max(0,Math.min(1,k));
  return <group>
    <mesh geometry={geo} {...SK}><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} roughness={0.5} transparent={kk<1} opacity={kk}/></mesh>
    {Array.from({length:n},(_,i)=>{const u=((t*0.25+i/n)%1);if(u>kk)return null;const p=curve.getPointAt(u);return <mesh key={i} position={p}><sphereGeometry args={[r*2.2,12,10]}/><meshBasicMaterial color={dot} toneMapped={false}/></mesh>;})}
  </group>;};

// =====================================================================
// 2) 議事録の画面・タブレット・契約書
// =====================================================================
// 議事録の行の模様（上は灰の線＝読める行、下は赤い記号＝読めない行）
const minutesTex=(rows:number,read:number)=>canvasTex(`min${rows}_${read}`,1024,576,g=>{
  g.fillStyle='#fbf8f1';g.fillRect(0,0,1024,576);
  g.fillStyle='#e8e2d6';g.fillRect(0,0,1024,64);g.fillStyle=LANG.RED;g.fillRect(48,22,220,22);
  const lh=(576-96)/rows;
  for(let i=0;i<rows;i++){const y=88+i*lh;
    if(i<read){const len=520+rnd(i*7)*360;g.fillStyle='#9aa3ab';g.fillRect(64,y,len*0.55,12);g.fillRect(64+len*0.58,y,len*0.4,12);}
    else{let x=64;let j=0;while(x<900){const w=14+rnd(i*31+j)*30;const shape=Math.floor(rnd(i*13+j*5)*3);g.fillStyle=rnd(i*3+j)>0.65?LANG.RED:'#5a5f66';
      if(shape===0)g.fillRect(x,y-2,w*0.6,16);else if(shape===1){g.beginPath();g.arc(x+8,y+6,8,0,Math.PI*2);g.fill();}else{g.beginPath();g.moveTo(x,y+14);g.lineTo(x+9,y-3);g.lineTo(x+18,y+14);g.fill();}
      x+=w+10;j++;}}}
});
// 壁の大きな画面。at は画面の下の端の中央（壁の面から少し手前に置く）。w×h
export const WallScreen:React.FC<{at?:number[],rotY?:number,w?:number,h?:number,rows?:number,read?:number}>=({at=[0,0,0],rotY=0,w=2.2,h=1.25,rows=8,read=4})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <RBox w={w+0.08} h={h+0.08} d={0.06} r={0.02} at={[0,-0.04,0]} color={LANG.DARK} rough={0.4} shadow={false}/>
    <mesh position={[0,h/2,0.032]}><planeGeometry args={[w,h]}/><meshBasicMaterial map={minutesTex(rows,read)} toneMapped={false}/></mesh>
  </group>;
// タブレット：机に寝かせる。at は底の中心
export const Tablet:React.FC<{at?:number[],rotY?:number,s?:number,read?:number}>=({at=[0,0,0],rotY=0,s=1,read=1})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <RBox w={0.25} h={0.012} d={0.18} r={0.006} at={[0,0,0]} color={LANG.DARK} rough={0.4}/>
    <mesh position={[0,0.0125,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.23,0.16]}/><meshBasicMaterial map={minutesTex(6,read)} toneMapped={false}/></mesh>
  </group>;
// 記号だらけの紙の模様
const codeTex=(seed:number)=>canvasTex('code'+seed,256,360,g=>{g.fillStyle=LANG.PAPER;g.fillRect(0,0,256,360);
  for(let i=0;i<14;i++){let x=20;let j=0;const y=26+i*23;while(x<230){const w=6+rnd(seed*97+i*31+j)*16;g.fillStyle=rnd(seed+i*3+j)>0.8?LANG.RED:'#6b7178';g.fillRect(x,y,w,8);x+=w+6;j++;}}});
// 契約書の束：n 枚（上の数枚は少しずつずらして広げる）。at は底の中心
export const CodeSheets:React.FC<{at?:number[],rotY?:number,n?:number,spread?:number,s?:number}>=({at=[0,0,0],rotY=0,n=10,spread=3,s=1})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <RBox w={0.21} h={0.003*n} d={0.297} r={0.002} at={[0,0,0]} color={LANG.PAPER}/>
    {Array.from({length:spread},(_,i)=><group key={i} position={[0.05*(i+1)*(i%2?1:-1)*0.6,0.003*n+0.004*(i+1),0.02*(i+1)]} rotation={[0,(rnd(i+3)-0.5)*0.6,0]}>
      <mesh rotation={[-Math.PI/2,0,0]} {...SK}><planeGeometry args={[0.21,0.297]}/><meshStandardMaterial map={codeTex(i+1)} roughness={0.9}/></mesh>
    </group>)}
  </group>;

// =====================================================================
// 3) 港
// =====================================================================
// コンテナ1個（長さ L）。at は底の中心。ひだの模様つき
const ribTex=(c:string)=>canvasTex('rib'+c,128,64,g=>{g.fillStyle=c;g.fillRect(0,0,128,64);for(let i=0;i<16;i++){g.fillStyle='rgba(0,0,0,0.12)';g.fillRect(i*8,0,3,64);}g.fillStyle='rgba(0,0,0,0.15)';g.fillRect(0,0,128,4);g.fillRect(0,60,128,4);});
export const Container:React.FC<{at?:number[],rotY?:number,color?:string,L?:number}>=({at=[0,0,0],rotY=0,color=LANG.BOX[0],L=0.95})=>
  <group position={[at[0],at[1]+0.1,at[2]]} rotation={[0,rotY,0]}>
    <mesh {...SK}><boxGeometry args={[L,0.2,0.24]}/><meshStandardMaterial map={ribTex(color)} roughness={0.7}/></mesh>
  </group>;
// コンテナの山：cols（x 方向の列）× rows（z 方向）× tiers（段）。at は山の底の中心。top は段の数をばらつかせる
export const ContainerStack:React.FC<{at?:number[],rotY?:number,cols?:number,rows?:number,tiers?:number,seed?:number,L?:number}>=({at=[0,0,0],rotY=0,cols=2,rows=6,tiers=3,seed=0,L=0.95})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={cols*(L+0.04)} d={rows*0.26} at={[0,0,0]} h={0.6} o={0.25}/>
    {Array.from({length:cols*rows},(_,i)=>{const c=i%cols,r=Math.floor(i/cols);const n=1+Math.floor(rnd(seed*41+i)*tiers);
      return Array.from({length:n},(_,k)=><Container key={i+'_'+k} at={[(c-(cols-1)/2)*(L+0.04),k*0.2,(r-(rows-1)/2)*0.26]} color={LANG.BOX[Math.floor(rnd(seed*7+i*3+k)*LANG.BOX.length)]} L={L}/>);})}
  </group>;
// 港のクレーン：4本の脚（門形）＋上の梁＋海へ張り出すブーム（+x 方向）＋運ぶ箱。at は脚の真ん中の足もと
export const GantryCrane:React.FC<{at?:number[],rotY?:number,s?:number,lift?:number,color?:string,trolley?:number}>=({at=[0,0,0],rotY=0,s=1,lift=0.5,color=LANG.RED,trolley=0.6})=>{
  const W=0.9,D=0.7,H=2.2,B=3.2;const tx=-0.6+trolley*(B-0.2);
  const leg=(x:number,z:number)=><RBox key={x+'_'+z} w={0.07} h={H} d={0.07} r={0.01} at={[x,0,z]} color={color} rough={0.5} shadow={false}/>;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={W+0.3} d={D+0.3} at={[0,0,0]} h={H} o={0.22}/>
    {[-W/2,W/2].map(x=>[-D/2,D/2].map(z=>leg(x,z)))}
    {/* 脚のすじかいと上の枠 */}
    {[-D/2,D/2].map(z=><group key={z}>
      <RBox w={W+0.07} h={0.07} d={0.07} r={0.01} at={[0,H*0.45,z]} color={color} rough={0.5} shadow={false} sink/>
      <RBox w={W+0.07} h={0.09} d={0.07} r={0.01} at={[0,H,z]} color={color} rough={0.5} shadow={false} sink/>
    </group>)}
    {[-W/2,W/2].map(x=><RBox key={x} w={0.07} h={0.07} d={D} r={0.01} at={[x,H,0]} color={color} rough={0.5} shadow={false} sink/>)}
    {/* ブーム（海へ）と後ろの張り出し */}
    <RBox w={B+1.2} h={0.12} d={0.16} r={0.02} at={[B/2-0.6-0.6+0.6,H+0.09,0]} color={color} rough={0.5} shadow={false}/>
    {/* 運転室・塔・吊りワイヤー */}
    <RBox w={0.22} h={0.16} d={0.2} r={0.02} at={[0.15,H-0.1,D/2-0.08]} color="#f2efe8" shadow={false} sink/>
    <RBox w={0.08} h={0.7} d={0.08} r={0.01} at={[0,H+0.21,0]} color={color} rough={0.5} shadow={false} sink/>
    {[[-0.6,0.3],[1.9,0.3]].map(([x],i)=>{const a=new THREE.Vector3(0,H+0.9,0),b=new THREE.Vector3(x,H+0.2,0);const d=b.clone().sub(a);
      return <mesh key={i} position={a.clone().add(b).multiplyScalar(0.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())} {...SK}><cylinderGeometry args={[0.012,0.012,d.length(),6]}/><M c="#e7e2d8" r={0.5}/></mesh>;})}
    {/* トロリーと吊った箱 */}
    <RBox w={0.2} h={0.08} d={0.2} r={0.01} at={[tx,H+0.02,0]} color="#f2efe8" shadow={false} sink/>
    <mesh position={[tx,H-(0.2+lift*0.9)/2,0]} {...SK}><cylinderGeometry args={[0.006,0.006,0.2+lift*0.9,6]}/><M c="#3b3f4a"/></mesh>
    <group userData={{float:1}}><Container at={[tx,H-0.2-lift*0.9-0.2,0]} rotY={Math.PI/2} color={LANG.BOX[2]}/></group>
  </group>;};
// 岸壁：コンクリートの板（上面の高さ h）＋海側の縁＋係船柱。海は -z 側ではなく +x 側（端 at[0]+w/2）
const concTex=()=>canvasTex('conc',256,256,g=>{g.fillStyle=LANG.CONC;g.fillRect(0,0,256,256);for(let i=0;i<500;i++){g.fillStyle=`rgba(0,0,0,${0.02+rnd(i)*0.04})`;g.fillRect(rnd(i*3)*256,rnd(i*5)*256,2+rnd(i*7)*4,2+rnd(i*9)*4);}
  g.strokeStyle='rgba(255,255,255,0.5)';g.lineWidth=3;g.setLineDash([18,12]);g.beginPath();g.moveTo(0,128);g.lineTo(256,128);g.stroke();},[6,6]);
export const Quay:React.FC<{at?:number[],w?:number,d?:number,h?:number}>=({at=[0,0,0],w=10,d=12,h=0.2})=>
  <group position={at as any}>
    <mesh position={[0,h/2,0]} {...SK}><boxGeometry args={[w,h,d]}/><M c={LANG.CONC2} r={0.95}/></mesh>
    <mesh position={[0,h+0.002,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[w,d]}/><meshStandardMaterial map={concTex()} roughness={0.95}/></mesh>
    <RBox w={0.1} h={0.04} d={d} r={0.01} at={[w/2-0.05,h,0]} color="#e8e4dc" shadow={false}/>
    {Array.from({length:Math.floor(d/1.5)},(_,i)=><mesh key={i} position={[w/2-0.22,h+0.04,-d/2+0.75+i*1.5]} {...SK}><cylinderGeometry args={[0.04,0.05,0.08,12]}/><M c="#3b3f4a" r={0.5}/></mesh>)}
  </group>;
// 倉庫：低い三角屋根。前の面（+z）に巻き上げ扉。at は底の中心
export const Warehouse:React.FC<{at?:number[],rotY?:number,w?:number,d?:number,h?:number,roof?:string,wall?:string}>=({at=[0,0,0],rotY=0,w=2.4,d=1.4,h=0.7,roof='#8d969e',wall='#e9e4da'})=>{
  const geo=useMemo(()=>{const sh=new THREE.Shape();sh.moveTo(-w/2-0.05,0);sh.lineTo(0,0.3);sh.lineTo(w/2+0.05,0);sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:d+0.1,bevelEnabled:false});g.translate(0,0,-(d+0.1)/2);return g;},[w,d]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <RBox w={w} h={h} d={d} r={0.02} at={[0,0,0]} color={wall}/>
    <mesh geometry={geo} position={[0,h,0]} {...SK}><M c={roof} r={0.6} m={0.2}/></mesh>
    {[-1,0,1].map(q=><group key={q}><mesh position={[q*w*0.3,h*0.38,d/2+0.003]}><planeGeometry args={[w*0.2,h*0.7]}/><M c="#a9b0b6" r={0.6}/></mesh>
      {Array.from({length:6},(_,i)=><mesh key={i} position={[q*w*0.3,0.06+i*h*0.1,d/2+0.008]}><planeGeometry args={[w*0.2,0.01]}/><M c="#8a9198"/></mesh>)}</group>)}
  </group>;};

// =====================================================================
// 4) 丘と図書館と石板
// =====================================================================
const grassTex=()=>canvasTex('grass',256,256,g=>{g.fillStyle=LANG.GRASS;g.fillRect(0,0,256,256);for(let i=0;i<1400;i++){const k=rnd(i);g.fillStyle=k>0.6?'rgba(70,110,40,0.25)':k>0.3?'rgba(170,210,120,0.25)':'rgba(110,150,70,0.2)';g.fillRect(rnd(i*3)*256,rnd(i*5)*256,2,5);}},[10,10]);
// 芝の丘：半径 r、高さ h のなだらかな丘（上は平ら）。草の房 n。path=石の小道の点（丘の上の高さに合わせて置く）
export const hillY=(x:number,z:number,r=8,h=1.2)=>{const d=Math.sqrt(x*x+z*z)/r;return d>=1?0:h*(1-d*d*(3-2*d));};
export const GrassHill:React.FC<{at?:number[],r?:number,h?:number,n?:number,seed?:number,path?:number[][]}>=({at=[0,0,0],r=8,h=1.2,n=260,seed=0,path=[]})=>{
  const geo=useMemo(()=>{const g=new THREE.PlaneGeometry(r*3.2,r*3.2,140,140);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){p.setY(i,hillY(p.getX(i),p.getZ(i),r,h));}g.computeVertexNormals();return g;},[r,h]);
  return <group position={at as any}>
    <mesh geometry={geo} {...SK}><meshStandardMaterial map={grassTex()} roughness={1}/></mesh>
    {Array.from({length:n},(_,i)=>{const a=rnd(seed*13+i)*Math.PI*2,d=Math.sqrt(rnd(seed*7+i*3))*r*1.3;const x=Math.cos(a)*d,z=Math.sin(a)*d;const y=hillY(x,z,r,h);
      return <mesh key={i} position={[x,y+0.03,z]} rotation={[0,a,(rnd(i*11)-0.5)*0.5]} {...SK}><coneGeometry args={[0.035,0.1+rnd(i*5)*0.06,4]}/><meshStandardMaterial color={rnd(i*17)>0.5?LANG.GRASS2:'#9cc46f'} roughness={0.9} flatShading/></mesh>;})}
    {path.map((p,i)=><mesh key={'s'+i} position={[p[0],hillY(p[0],p[2],r,h)+0.015,p[2]]} rotation={[-Math.PI/2,0,rnd(i*3)*3]} {...SK}><circleGeometry args={[0.07+rnd(i*7)*0.03,7]}/><M c={i%2?'#d8d2c6':'#cbc4b6'} r={0.95}/></mesh>)}
  </group>;};
// 石板：at は底の中心。前の面（+z）に1行の溝
export const StoneTablet:React.FC<{at?:number[],rotY?:number,w?:number,h?:number}>=({at=[0,0,0],rotY=0,w=0.32,h=0.62})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.3} d={0.25} at={[0,0,0]} h={h} o={0.3}/>
    <mesh position={[0,h/2,0]} scale={[1,1,0.42]} rotation={[0,0,0.04]} {...SK}><capsuleGeometry args={[w/2,h-w,6,14]}/><meshStandardMaterial color={LANG.STONE} roughness={0.95} flatShading/></mesh>
    <mesh position={[0,h*0.62,0.066]}><planeGeometry args={[w*0.7,0.035]}/><M c="#8f887c" r={1}/></mesh>
    {Array.from({length:6},(_,i)=><mesh key={i} position={[(rnd(i)-0.5)*w*0.8,h*(0.15+rnd(i*3)*0.7),0.066]}><circleGeometry args={[0.012+rnd(i*5)*0.015,7]}/><M c="#a39b8e" r={1}/></mesh>)}
  </group>;
// ガラスの図書館：at は床の底の中心。前（+z）に赤い扉とベンチ。屋根は片流れ（前が高い）
export const GlassLibrary:React.FC<{at?:number[],rotY?:number,w?:number,d?:number,h?:number}>=({at=[0,0,0],rotY=0,w=2.4,d=1.6,h=1.0})=>{
  const cols=6;const post=(x:number,z:number,hh:number,k:string)=><RBox key={k} w={0.05} h={hh} d={0.05} r={0.008} at={[x,0.08,z]} color={LANG.WOOD} shadow={false}/>;
  const hz=(z:number)=>h+0.12+(z+d/2)/d*0.18;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.1} d={d*1.1} at={[0,0,0]} h={h} o={0.28}/>
    {/* 床の台・奥の白い壁・本棚 */}
    <RBox w={w+0.1} h={0.08} d={d+0.1} r={0.02} at={[0,0,0]} color="#e9e4da" shadow={false}/>
    <RBox w={w*0.35} h={h} d={0.06} r={0.01} at={[-w*0.32,0.08,-d/2+0.04]} color="#f4f1ea" shadow={false}/>
    {[-0.1,0.25].map((x,i)=><group key={i}>
      <RBox w={w*0.3} h={h*0.75} d={0.16} r={0.01} at={[x*w,0.08,-d/2+0.15]} color={LANG.WOOD2} shadow={false}/>
      {Array.from({length:4},(_,j)=>Array.from({length:9},(_,b)=><mesh key={j+'_'+b} position={[x*w-w*0.13+b*w*0.032,0.08+0.06+j*h*0.18+0.05,-d/2+0.2]} {...SK}><boxGeometry args={[w*0.026,0.1+rnd(i*50+j*9+b)*0.03,0.08]}/><M c={['#c4553f','#4f7fa8','#e2c169','#6f9a7a','#efe9dd'][Math.floor(rnd(i*7+j*13+b)*5)]}/></mesh>))}
    </group>)}
    {/* 柱（前と横）と梁 */}
    {Array.from({length:cols+1},(_,i)=>{const x=-w/2+w*i/cols;return [post(x,d/2,hz(d/2)-0.08,'f'+i),post(x,-d/2,hz(-d/2)-0.08,'b'+i)];})}
    {[-1,1].map(q=>[0.33,0.66].map((z,i)=>post(q*w/2,-d/2+d*z,hz(-d/2+d*z)-0.08,'s'+q+i)))}
    <RBox w={w} h={0.05} d={0.06} r={0.008} at={[0,h*0.55,d/2]} color={LANG.WOOD} shadow={false} sink/>
    {/* ガラス：前と左右（半透明の板。中の本棚が見える） */}
    <mesh position={[0,0.08+(hz(d/2)-0.08)/2,d/2]}><planeGeometry args={[w,hz(d/2)-0.08]}/><meshStandardMaterial color={LANG.GLASS} transparent opacity={0.28} roughness={0.08} metalness={0.1} depthWrite={false}/></mesh>
    {[-1,1].map(q=><mesh key={q} position={[q*w/2,0.08+(h+0.1)/2,0]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[d,h+0.1]}/><meshStandardMaterial color={LANG.GLASS} transparent opacity={0.28} roughness={0.08} depthWrite={false} side={THREE.DoubleSide}/></mesh>)}
    {/* 片流れの屋根（前が高い）＋赤いへり */}
    <group position={[0,hz(0),0]} rotation={[0.11,0,0]}>
      <RBox w={w+0.5} h={0.07} d={d+0.5} r={0.015} at={[0,0,0]} color="#f2efe8" shadow={false}/>
      <RBox w={w+0.52} h={0.05} d={0.05} r={0.01} at={[0,0.0,(d+0.5)/2]} color={LANG.RED} shadow={false} sink/>
      {[-1,1].map(q=><RBox key={q} w={0.05} h={0.05} d={d+0.52} r={0.01} at={[q*(w+0.5)/2,0,0]} color={LANG.RED} shadow={false} sink/>)}
    </group>
    {/* 赤い扉（前の面の右寄り）と前のベンチ */}
    <RBox w={0.34} h={0.72} d={0.04} r={0.01} at={[w*0.22,0.08,d/2+0.02]} color={LANG.RED} shadow={false} sink/>
    <mesh position={[w*0.22+0.11,0.45,d/2+0.045]} {...SK}><sphereGeometry args={[0.015,10,8]}/><M c="#c9a24a" r={0.3} m={0.6}/></mesh>
    <group position={[-w*0.18,0,d/2+0.35]}>
      <RBox w={0.6} h={0.04} d={0.16} r={0.01} at={[0,0.17,0]} color={LANG.RED}/>
      {[-1,1].map(q=><RBox key={q} w={0.04} h={0.17} d={0.12} r={0.005} at={[q*0.25,0,0]} color={LANG.DARK} shadow={false}/>)}
    </group>
  </group>;};

// =====================================================================
// 5) v2で追加：パン屋の店先・音の輪・仮想の町・草の多い丘
// =====================================================================
// ・ShowCase：パンのガラスケース（木の台＋斜めのガラス＋2段にかごのパン）。TownKit の大きさ（高さ約0.36≒95cm）。at は底の中心、前は +z
// ・BreadBasket：かごに盛ったパン（丸・細長）。at は底の中心
// ・WallLamp：壁の小さなランプ（腕金＋かさ＋灯り）。at は壁の取り付け位置、前は +z
// ・Apron：人の前に着けるエプロン（Person と同じ at・rotY を渡す。s も同じ）
// ・BeepRings：機械の「ピロピロ」の音を見せる輪（広がって消える輪と、上下する短い棒）。at は出どころ、dir の向きへ広がる
// ・MiniTown：仮想の町の丸い台（家3軒・木・小さな人）。実験の「町」に使う。at は台の底の中心
// ・MeadowGrass：草の葉をたくさん（InstancedMesh）＋小さな花。y(x,z) で地面の高さに合わせる
const Loaf2:React.FC<{at:number[],s:number,kind:number,rotY?:number}>=({at,s,kind,rotY=0})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    {kind===0&&<mesh scale={[1,0.62,1]} {...SK}><sphereGeometry args={[0.07,20,14,0,Math.PI*2,0,Math.PI/2]}/><M c="#d49a58" r={0.7}/></mesh>}
    {kind===1&&<mesh position={[0,0.028,0]} rotation={[0,0,Math.PI/2]} {...SK}><capsuleGeometry args={[0.028,0.16,8,14]}/><M c="#c98a4f" r={0.7}/></mesh>}
    {kind===2&&<mesh scale={[1.25,0.7,0.95]} {...SK}><sphereGeometry args={[0.06,20,14,0,Math.PI*2,0,Math.PI/2]}/><M c="#b97a42" r={0.65}/></mesh>}
    {kind===0&&[-1,0,1].map(i=><mesh key={i} position={[i*0.022,0.042,0]} rotation={[0,0.5,0]} {...SK}><boxGeometry args={[0.007,0.004,0.05]}/><M c="#9a6433"/></mesh>)}
  </group>;
export const BreadBasket:React.FC<{at?:number[],rotY?:number,s?:number,seed?:number}>=({at=[0,0,0],rotY=0,s=1,seed=0})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <mesh position={[0,0.025,0]} {...SK}><cylinderGeometry args={[0.13,0.1,0.05,20,1,true]}/><meshStandardMaterial color="#b98a52" roughness={0.95} side={THREE.DoubleSide}/></mesh>
    <mesh position={[0,0.003,0]} rotation={[-Math.PI/2,0,0]} {...SK}><circleGeometry args={[0.1,20]}/><M c="#a8783f" r={1}/></mesh>
    {[0,1,2].map(i=><mesh key={i} position={[0,0.012+i*0.016,0]} rotation={[Math.PI/2,0,0]} {...SK}><torusGeometry args={[0.101+i*0.0095,0.004,6,24]}/><M c="#9c7040" r={1}/></mesh>)}
    {Array.from({length:5},(_,i)=>{const a=i/5*Math.PI*2+seed;const k=Math.floor(rnd(seed*9+i)*3);return <Loaf2 key={i} at={[Math.cos(a)*0.055,0.03+(i%2)*0.012,Math.sin(a)*0.055]} s={0.75} kind={k} rotY={a}/>;})}
  </group>;
export const ShowCase:React.FC<{at?:number[],rotY?:number,w?:number,seed?:number}>=({at=[0,0,0],rotY=0,w=0.9,seed=0})=>{
  const D=0.26,B=0.2,H=0.36;const n=Math.max(2,Math.round(w/0.2));
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.05} d={D*1.2} at={[0,0,0]} h={H} o={0.3}/>
    {/* 木の台：板張りの前面 */}
    <RBox w={w} h={B} d={D} r={0.008} at={[0,0,0]} color={LANG.WOOD} shadow={false}/>
    {Array.from({length:Math.round(w/0.06)},(_,i)=><mesh key={i} position={[-w/2+0.03+i*0.06,B/2,D/2+0.001]}><planeGeometry args={[0.004,B-0.02]}/><M c={LANG.WOOD2}/></mesh>)}
    <RBox w={w+0.02} h={0.015} d={D+0.02} r={0.004} at={[0,B,0]} color={LANG.WOOD2} shadow={false} sink/>
    {/* 中の段（2段）とかごのパン */}
    <RBox w={w-0.03} h={0.008} d={D-0.06} r={0.002} at={[0,B+0.075,-0.02]} color="#f1e6d2" shadow={false} sink/>
    {Array.from({length:n},(_,i)=><BreadBasket key={'a'+i} at={[-w/2+(i+0.5)*w/n,B+0.015,0.04]} s={0.36} seed={seed*7+i}/>)}
    {Array.from({length:n},(_,i)=><BreadBasket key={'b'+i} at={[-w/2+(i+0.5)*w/n,B+0.083,-0.03]} s={0.33} seed={seed*5+i+3}/>)}
    {/* ガラス（前は斜め）と木の枠 */}
    <mesh position={[0,B+(H-B)/2+0.005,D/2-0.03]} rotation={[-0.32,0,0]}><planeGeometry args={[w-0.02,H-B+0.02]}/><meshStandardMaterial color="#e6f1f5" transparent opacity={0.22} roughness={0.05} depthWrite={false} side={THREE.DoubleSide}/></mesh>
    <RBox w={w} h={0.012} d={D*0.5} r={0.003} at={[0,H,-D*0.2]} color={LANG.WOOD2} shadow={false} sink/>
    {[-1,1].map(q=><RBox key={q} w={0.014} h={H-B} d={D-0.02} r={0.003} at={[q*(w/2-0.007),B,0]} color={LANG.WOOD2} shadow={false} sink/>)}
  </group>;};
export const WallLamp:React.FC<{at?:number[],rotY?:number,s?:number}>=({at=[0,0,0],rotY=0,s=1})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s} userData={{float:1}}>
    <RBox w={0.03} h={0.05} d={0.012} r={0.003} at={[0,-0.025,0.006]} color={LANG.DARK} shadow={false} sink/>
    <mesh position={[0,0.0,0.04]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.004,0.004,0.07,6]}/><M c={LANG.DARK} m={0.4}/></mesh>
    <mesh position={[0,-0.02,0.075]} {...SK}><coneGeometry args={[0.028,0.035,12,1,true]}/><meshStandardMaterial color={LANG.DARK} side={THREE.DoubleSide} roughness={0.5}/></mesh>
    <mesh position={[0,-0.035,0.075]} {...SK}><sphereGeometry args={[0.012,10,8]}/><meshBasicMaterial color="#ffe2a8" toneMapped={false}/></mesh>
  </group>;
export const Apron:React.FC<{at?:number[],rotY?:number,s?:number,color?:string}>=({at=[0,0,0],rotY=0,s=1,color=LANG.RED})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s} userData={{lintSkip:true}}>
    <RBox w={0.1} h={0.2} d={0.012} r={0.004} at={[0,0.17,0.058]} color={color} shadow={false} sink/>
    <RBox w={0.06} h={0.07} d={0.01} r={0.003} at={[0,0.36,0.062]} color={color} shadow={false} sink/>
    <RBox w={0.12} h={0.012} d={0.1} r={0.003} at={[0,0.355,0.0]} color={color} shadow={false} sink/>
  </group>;
export const BeepRings:React.FC<{at?:number[],rotY?:number,s?:number,t?:number,on?:number,color?:string}>=({at=[0,0,0],rotY=0,s=1,t=0,on=1,color=LANG.GOLD})=>{
  const k=Math.max(0,Math.min(1,on));if(k<=0)return null;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    {[0,1,2,3].map(i=>{const u=((t*1.6+i/4)%1);return <mesh key={i} position={[0,0,0.05+u*0.5]} scale={0.04+u*0.22} userData={{float:1,allowSink:true}}><torusGeometry args={[1,0.06,8,40]}/><meshBasicMaterial color={color} transparent opacity={(1-u)*0.9*k} toneMapped={false}/></mesh>;})}
    {false&&Array.from({length:7},(_,i)=>{const h=0.03+Math.abs(Math.sin(t*14+i*1.7))*0.12;return <mesh key={'b'+i} position={[(i-3)*0.035,0.2+h/2,0.08]} {...SK}><boxGeometry args={[0.02,h,0.02]}/><meshBasicMaterial color={i%2?LANG.RED:color} transparent opacity={k} toneMapped={false}/></mesh>;})}
  </group>;};
export const MiniTown:React.FC<{at?:number[],r?:number,seed?:number,t?:number,tint?:string}>=({at=[0,0,0],r=0.9,seed=0,t=0,tint='#e9efe6'})=>{
  const H=0.12;
  return <group position={at as any}>
    <Shade w={r*2.1} d={r*2.1} at={[0,0,0]} h={0.3} round o={0.25}/>
    <mesh position={[0,H/2,0]} {...SK}><cylinderGeometry args={[r,r*1.02,H,48]}/><M c="#f7f5f0" r={0.6}/></mesh>
    <mesh position={[0,H+0.002,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[r*0.96,48]}/><M c={tint} r={0.95}/></mesh>
    <mesh position={[0,H+0.009,0]} rotation={[-Math.PI/2,0,0.3+seed]}><planeGeometry args={[r*1.8,0.09]}/><M c="#d8d3c8" r={1}/></mesh>
    {children3(seed,r,H,t)}
  </group>;};
// 町の中身（家・木・人の点）。TownKit を使わず軽く作る（台の上の小さな模型）
const children3=(seed:number,r:number,H:number,t:number)=>{
  const out:React.ReactNode[]=[];const roofs=['#c4553f','#4f7fa8','#d9a33a','#6f9a7a'];
  for(let i=0;i<4;i++){const a=seed*1.7+i*Math.PI/2+0.4;const d=r*0.55;const x=Math.cos(a)*d,z=Math.sin(a)*d;
    out.push(<group key={'h'+i} position={[x,H,z]} rotation={[0,-a,0]}>
      <RBox w={0.22} h={0.16} d={0.18} r={0.01} at={[0,0,0]} color="#fbf8f1" shadow={false}/>
      <mesh position={[0,0.2,0]} rotation={[0,Math.PI/4,0]} {...SK}><coneGeometry args={[0.17,0.1,4]}/><M c={roofs[(i+seed)%4]} r={0.7}/></mesh>
      <mesh position={[0,0.06,0.091]}><planeGeometry args={[0.05,0.08]}/><M c="#8f5f38"/></mesh></group>);}
  for(let i=0;i<3;i++){const a=seed*2.3+i*2.1+1.2;const d=r*0.78;out.push(<group key={'t'+i} position={[Math.cos(a)*d,H,Math.sin(a)*d]}>
    <mesh position={[0,0.04,0]} {...SK}><cylinderGeometry args={[0.012,0.015,0.08,6]}/><M c="#8a6a4f"/></mesh>
    <mesh position={[0,0.12,0]} {...SK}><icosahedronGeometry args={[0.07,1]}/><meshStandardMaterial color={i%2?'#7fb06a':'#5f9a55'} roughness={0.85} flatShading/></mesh></group>);}
  for(let i=0;i<5;i++){const a=t*0.4*(i%2?1:-1)+i*1.3+seed;const d=r*(0.2+0.12*(i%3));out.push(<group key={'p'+i} position={[Math.cos(a)*d,H,Math.sin(a)*d]}>
    <mesh position={[0,0.035,0]} {...SK}><capsuleGeometry args={[0.018,0.035,4,8]}/><M c={['#4f7fa8','#c4553f','#e2c169','#6f9a7a','#8a6a9e'][i]}/></mesh>
    <mesh position={[0,0.085,0]} {...SK}><sphereGeometry args={[0.02,10,8]}/><M c="#f1d3b5"/></mesh></group>);}
  return out;};
export const MeadowGrass:React.FC<{y:(x:number,z:number)=>number,r:number,n?:number,seed?:number,avoid?:number[][],flowers?:number}>=({y,r,n=5000,seed=0,avoid=[],flowers=260})=>{
  const blades=useMemo(()=>{const g=new THREE.ConeGeometry(0.006,0.04,3);g.translate(0,0.02,0);
    const m=new THREE.MeshStandardMaterial({roughness:0.9,flatShading:true});const im=new THREE.InstancedMesh(g,m,n);
    const o=new THREE.Object3D();const c=new THREE.Color();const cols=['#5f8f3f','#7aa94f','#8fbc5c','#a6c96a','#4f7f36'];
    for(let i=0;i<n;i++){const a=rnd(seed*13+i*1.3)*Math.PI*2,d=Math.sqrt(rnd(seed*7+i*3.1))*r;const x=Math.cos(a)*d,z=Math.sin(a)*d;
      let skip=false;for(const p of avoid){if(Math.hypot(x-p[0],z-p[2])<(p[3]??0.12)){skip=true;break;}}
      o.position.set(x,skip?-5:y(x,z)-0.005,z);o.rotation.set((rnd(i*5)-0.5)*0.6,rnd(i*7)*6,(rnd(i*11)-0.5)*0.6);const sc=0.6+rnd(i*17)*0.9;o.scale.set(sc,sc*(0.8+rnd(i*19)*0.8),sc);o.updateMatrix();im.setMatrixAt(i,o.matrix);
      c.set(cols[Math.floor(rnd(i*23)*cols.length)]);im.setColorAt(i,c);}
    im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.userData={allowSink:true};return im;},[n,seed,r]);
  return <group>
    <primitive object={blades}/>
    {Array.from({length:flowers},(_,i)=>{const a=rnd(seed*31+i*2.7)*Math.PI*2,d=Math.sqrt(rnd(seed*37+i*1.9))*r*0.95;const x=Math.cos(a)*d,z=Math.sin(a)*d;
      if(avoid.some(p=>Math.hypot(x-p[0],z-p[2])<(p[3]??0.12)+0.05))return null;
      return <mesh key={i} position={[x,y(x,z)+0.03+rnd(i)*0.015,z]} {...SK}><sphereGeometry args={[0.008,8,6]}/><M c={['#ffffff','#f3d34a','#f0a7b8','#ffffff','#c9b3e6'][i%5]} r={0.6}/></mesh>;})}
  </group>;};
