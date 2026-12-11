// オフィスの質感の部品キット（OfficeKit）— 実際のオフィス写真の特徴を取り入れた壁・床・窓・机・照明
// 特徴：長い白いベンチ型の机＋モニター、白いメッシュの椅子、灰色のタイルカーペット、窓の外の街並み（床から天井までのガラス）、
//      壁面の白い収納棚、木のルーバー壁、柱のテレビ、アクセントカラーの壁、パントリーの島とスツール、吊り下げ照明
// 大きさは実寸（m）。at は底の中心。文字は3Dに書かない
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';
import {ROOM} from './RoomKit';
const SK={userData:{allowSink:true}};
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const Mat=(c:string,r=0.7,m=0)=><meshStandardMaterial color={c} roughness={r} metalness={m}/>;
type P={at?:number[],rotY?:number};
const G:React.FC<P&{children:any,float?:boolean}>=({at=[0,0,0],rotY=0,children,float})=><group position={at as any} rotation={[0,rotY,0]} userData={float?{float:1}:{}}>{children}</group>;
const cache:{[k:string]:THREE.Texture}={};
const ctex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void,rep?:[number,number])=>{const k=key+(rep?rep.join('x'):'');if(cache[k])return cache[k];
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d')!);const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);}cache[k]=t;return t;};
// 窓の外の景色（昼の街並み）：空のグラデーション・雲・ビルのシルエットと窓の点
const cityTex=(seed:number)=>ctex('city'+seed,1024,512,g=>{
  const sg=g.createLinearGradient(0,0,0,512);sg.addColorStop(0,'#7fb8e8');sg.addColorStop(0.7,'#cfe6f5');sg.addColorStop(1,'#eef5f8');g.fillStyle=sg;g.fillRect(0,0,1024,512);
  g.fillStyle='rgba(255,255,255,0.9)';for(let i=0;i<5;i++){const x=rnd(seed+i)*900,y=40+rnd(seed*3+i)*120;g.beginPath();g.ellipse(x,y,70,20,0,0,7);g.ellipse(x+40,y+8,50,16,0,0,7);g.fill();}
  const layers:[string,number,number][]=[['#b9c9d8',200,330],['#9fb3c6',150,260],['#7f95ab',110,190]];
  layers.forEach(([col,hMin,hMax],L)=>{let x=-20;let i=0;while(x<1050){const w=50+rnd(seed*7+L*50+i)*70;const h=hMin+rnd(seed*11+L*50+i)*(hMax-hMin);g.fillStyle=col;g.fillRect(x,512-h,w,h);g.fillStyle=L===2?'#c9d8e6':'#dfeaf2';for(let yy=512-h+12;yy<500;yy+=16)for(let xx=x+7;xx<x+w-8;xx+=14){if(rnd(xx*3+yy*7+L)>0.35)g.fillRect(xx,yy,6,8);}x+=w+(L===2?4:2);i++;}});
  g.fillStyle='#8fa0ae';g.fillRect(0,498,1024,14);});
const carpetTex=(c1:string,c2:string,n:number)=>ctex('carpet'+c1+c2,256,256,g=>{g.fillStyle=c1;g.fillRect(0,0,256,256);g.fillStyle=c2;for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2===0)g.fillRect(i*64,j*64,64,64);g.strokeStyle='rgba(0,0,0,0.12)';g.lineWidth=2;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,256);g.stroke();g.beginPath();g.moveTo(0,i*64);g.lineTo(256,i*64);g.stroke();}},[n,n]);
const woodTex=(rep:number)=>ctex('woodf',256,256,g=>{g.fillStyle='#c9a77f';g.fillRect(0,0,256,256);for(let i=0;i<8;i++){g.fillStyle=['#c9a77f','#bd9b72','#d2b48b','#c4a077'][i%4];g.fillRect(0,i*32,256,31);g.fillStyle='rgba(0,0,0,0.15)';g.fillRect(0,i*32+31,256,1);for(let k=0;k<2;k++)g.fillRect((rnd(i*5+k)*220)|0,i*32,1,31);}},[rep,rep]);
// 床の貼り分け：carpet＝灰色のタイルカーペット（市松）／wood＝板張り／tile＝白い床タイル。at は中心、床より3mm上
export const FloorPatch:React.FC<P&{w:number,d:number,kind?:'carpet'|'wood'|'tile'|'carpetBlue'|'carpetGreen'}>=({at=[0,0,0],rotY=0,w,d,kind='carpet'})=>{
  const tex=kind==='wood'?woodTex(Math.max(1,Math.round(w/1.6))):kind==='carpetBlue'?carpetTex('#6f8aa3','#7a95ae',Math.round(w/1.2)):kind==='carpetGreen'?carpetTex('#7fa58b','#89b095',Math.round(w/1.2)):carpetTex('#8d9298','#979ca3',Math.round(w/1.2));
  return <mesh position={[at[0],at[1]+0.004,at[2]]} rotation={[-Math.PI/2,0,rotY]}><planeGeometry args={[w,d]}/><meshStandardMaterial map={tex} roughness={0.95}/></mesh>;};
// 窓の壁：床近くから天井近くまでの大きなガラス（外は街並みの絵）・黒い細い枠・巻き上げブラインド。at は壁の内側の面
// 窓の外の奥行き用：透明な街並みの層（L=0 遠い・L=2 近い）。空は別の板
const cityLayerTex=(seed:number,L:number)=>ctex('cityL'+seed+'_'+L,1024,512,g=>{
  g.clearRect(0,0,1024,512);
  const cols=['#aebfd0','#8ea3b9','#6f879f'];const hs:[number,number][]=[[130,300],[100,230],[70,170]];
  let x=-20,i=0;while(x<1050){const w=46+rnd(seed*7+L*50+i)*(60+L*18);const h=hs[L][0]+rnd(seed*11+L*50+i)*(hs[L][1]-hs[L][0]);
    g.fillStyle=cols[L];g.fillRect(x,512-h,w,h);g.fillStyle=L===0?'#d3e0ec':L===1?'#c3d3e2':'#b4c7d9';
    for(let yy=512-h+12;yy<500;yy+=16)for(let xx=x+6;xx<x+w-8;xx+=13)if(rnd(xx*3.1+yy*7.7+seed)>0.35)g.fillRect(xx,yy,6,8);
    x+=w+(rnd(seed*3+L*20+i)*10);i++;}
});
const skyTex=()=>ctex('skyg',16,256,g=>{const sg=g.createLinearGradient(0,0,0,256);sg.addColorStop(0,'#7fb8e8');sg.addColorStop(0.65,'#cfe6f5');sg.addColorStop(1,'#eef5f8');g.fillStyle=sg;g.fillRect(0,0,16,256);});
// 窓の壁：床近くから天井近くまでの大きなガラス。外は空と3層の街並み（カメラが動くと奥行きでずれる）・黒い細い枠・巻き上げブラインド。at は壁の内側の面
export const WindowWall:React.FC<P&{w?:number,h?:number,n?:number,blind?:number,seed?:number}>=({at,rotY,w=6,h=2.5,n=2,blind=0.25,seed=1})=><G at={at} rotY={rotY} float>
  <mesh position={[0,3.4,-7-seed*0.05]}><planeGeometry args={[w*3.2,12]}/><meshBasicMaterial map={skyTex()} toneMapped={false}/></mesh>
  {[0,1,2].map(L=>{const sc=[1.9,1.5,1.2][L];const zz=[-4.6,-2.7,-1.1][L]-seed*0.04;const ph=[5.4,4.2,3.2][L];
    return <mesh key={L} position={[0,ph/2-0.1,zz]}><planeGeometry args={[w*sc,ph]}/><meshBasicMaterial map={cityLayerTex(seed,L)} transparent toneMapped={false} depthWrite={false}/></mesh>;})}
  {Array.from({length:n+1},(_,i)=><RBox key={i} w={0.06} h={h-0.06} d={0.07} r={0.01} at={[-w/2+i*w/n,0.48,0.04]} color="#2f3338" shadow={false}/>)}
  <RBox w={w+0.06} h={0.06} d={0.07} r={0.01} at={[0,0.45+h-0.03,0.04]} color="#2f3338" shadow={false}/><RBox w={w+0.06} h={0.06} d={0.08} r={0.01} at={[0,0.42,0.04]} color="#2f3338" shadow={false}/>
  <RBox w={w} h={0.04} d={0.2} r={0.01} at={[0,0.38,0.1]} color="#e9e6df" shadow={false}/>
  {Array.from({length:n},(_,i)=><RBox key={i} w={w/n-0.12} h={h*blind} d={0.02} r={0.004} at={[-w/2+(i+0.5)*w/n,0.45+h-h*blind,0.09]} color="#eceae4" shadow={false}/>)}
  </G>;
// 天井の照明：長い蛍光灯のバー（吊りボルトつき）とダクト。天井は外してあるので、空中に浮かせる。at は列の中心、y は天井の高さ
export const CeilingLights:React.FC<P&{len?:number,rows?:number,gap?:number}>=({at=[0,3.05,0],rotY,len=7,rows=2,gap=3.9})=><G at={at} rotY={rotY} float>
  {Array.from({length:rows},(_,r)=>{const z=(r-(rows-1)/2)*gap;return <group key={r} position={[0,0,z]}>
    <RBox w={len} h={0.05} d={0.18} r={0.012} at={[0,-0.05,0]} color="#f7f6f1" shadow={false}/>
    <mesh position={[0,-0.078,0]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><planeGeometry args={[len-0.1,0.12]}/><meshBasicMaterial color="#fffdf2" toneMapped={false}/></mesh>
    {[-1,1].map(s=><RBox key={s} w={0.02} h={0.3} d={0.02} r={0.004} at={[s*(len/2-0.3),0.0,0]} color="#8a8f96" shadow={false}/>)}
  </group>;})}
  <RBox w={len+0.8} h={0.1} d={0.14} r={0.01} at={[0,0.22,0]} color="#aab0b8" shadow={false}/>
  </G>;
// 壁面の収納棚：白い扉が並ぶ（上段は小さな扉）。奥行き0.45
export const WallCabinets:React.FC<P&{w?:number,h?:number,n?:number,color?:string,upper?:boolean}>=({at,rotY,w=4,h=1.1,n=5,color='#f2f1ed',upper=true})=><G at={at} rotY={rotY}>
  <Shade w={w+0.1} d={0.6} at={[0,0,0]} h={h+0.6} o={0.24}/>
  <RBox w={w} h={h} d={0.45} r={0.015} at={[0,0,0]} color={color} shadow={false}/>
  <RBox w={w+0.04} h={0.04} d={0.47} r={0.01} at={[0,h,0]} color="#c9b79c" shadow={false}/>
  {Array.from({length:n},(_,i)=>{const x=-w/2+(i+0.5)*w/n;return <group key={i}><RBox w={w/n-0.04} h={h-0.1} d={0.012} r={0.005} at={[x,0.05,0.228]} color="#faf9f6" shadow={false}/><RBox w={0.02} h={0.18} d={0.02} r={0.006} at={[x+w/n/2-0.1,h*0.5,0.24]} color="#9aa0a8" shadow={false}/></group>;})}
  {upper&&Array.from({length:n},(_,i)=>{const x=-w/2+(i+0.5)*w/n;return <group key={'u'+i}><RBox w={w/n-0.03} h={0.5} d={0.34} r={0.01} at={[x,h+0.55,-0.05]} color={color} shadow={false}/><RBox w={w/n-0.07} h={0.44} d={0.01} r={0.004} at={[x,h+0.58,0.12]} color="#faf9f6" shadow={false}/></group>;})}
  </G>;
// 木のルーバー壁：縦の細い板を並べ、暗い下地に付ける。at は壁の内側の面
export const SlatWall:React.FC<P&{w?:number,h?:number,color?:string}>=({at,rotY,w=3,h=2.6,color='#c8955d'})=><G at={at} rotY={rotY}>
  <RBox w={w} h={h} d={0.02} r={0.004} at={[0,0,0.01]} color="#3a3027" shadow={false}/>
  {Array.from({length:Math.floor(w/0.07)},(_,i)=><RBox key={i} w={0.04} h={h} d={0.05} r={0.008} at={[-w/2+0.05+i*0.07,0,0.045]} color={i%3===0?'#b98450':color} shadow={false}/>)}
  </G>;
// アクセント壁：色つきのパネル（壁に貼る）
export const AccentWall:React.FC<P&{w?:number,h?:number,color?:string}>=({at,rotY,w=4,h=2.8,color='#3f9aa6'})=><G at={at} rotY={rotY}>
  <RBox w={w} h={h} d={0.03} r={0.004} at={[0,0,0.015]} color={color} shadow={false}/></G>;
// 柱と壁掛けテレビ：木の化粧板の四角い柱に画面
export const PillarTV:React.FC<P&{h?:number,screen?:string}>=({at,rotY,h=3.1,screen='#2f7fb8'})=><G at={at} rotY={rotY}>
  <RBox w={0.6} h={h} d={0.6} r={0.01} at={[0,0,0]} color="#d9c4a3" shadow={false}/>
  <RBox w={0.62} h={0.1} d={0.62} r={0.01} at={[0,0,0]} color="#8d7a60" shadow={false}/>
  <RBox w={0.95} h={0.56} d={0.04} r={0.01} at={[0,1.55,0.32]} color="#1f2226" shadow={false}/>
  <mesh position={[0,1.83,0.345]}><planeGeometry args={[0.88,0.5]}/><meshBasicMaterial color={screen} toneMapped={false}/></mesh>
  <mesh position={[-0.2,1.88,0.349]}><planeGeometry args={[0.35,0.1]}/><meshBasicMaterial color="#e8f2fa" toneMapped={false}/></mesh>
  </G>;
// ベンチ型の机：長い白い天板・脚のパネル・中央の低い仕切り・配線のカバー
export const BenchDesk:React.FC<P&{w?:number,d?:number,top?:string,divider?:boolean}>=({at,rotY,w=3.4,d=1.5,top='#f4f3ef',divider=true})=>{const H=ROOM.DESK_H;
  return <G at={at} rotY={rotY}>
    <Shade w={w*1.02} d={d*1.04} at={[0,0,0]} h={H+0.05} o={0.26}/>
    <RBox w={w} h={0.045} d={d} r={0.012} at={[0,H,0]} color={top} shadow={false}/>
    {[-1,1].map(s=><RBox key={s} w={0.04} h={H} d={d-0.2} r={0.008} at={[s*(w/2-0.1),0,0]} color="#e0dfda" shadow={false}/>)}
    <RBox w={w-0.2} h={0.3} d={0.02} r={0.006} at={[0,H-0.3,0]} color="#cfcdc7" shadow={false}/>
    {divider&&<RBox w={w-0.1} h={0.3} d={0.03} r={0.006} at={[0,H+0.045,0]} color="#b9cfdc" shadow={false}/>}
  </G>;};
// 吊り下げ照明：コードと円すいのかさ（色つき）。at は吊り下げの位置（天井側）
export const Pendant:React.FC<P&{drop?:number,color?:string}>=({at,rotY,drop=0.7,color='#2f3338'})=><G at={at} rotY={rotY} float>
  <mesh position={[0,-drop/2,0]} {...SK}><cylinderGeometry args={[0.006,0.006,drop,5]}/>{Mat('#2b2e34')}</mesh>
  <mesh position={[0,-drop-0.08,0]} {...SK}><coneGeometry args={[0.2,0.2,22,1,true]}/><meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.5}/></mesh>
  <mesh position={[0,-drop-0.14,0]} {...SK}><sphereGeometry args={[0.05,12,8]}/><meshBasicMaterial color="#fff1c8" toneMapped={false}/></mesh>
  </G>;
// バースツール
export const BarStool:React.FC<P&{color?:string}>=({at,rotY,color='#e6b53c'})=><G at={at} rotY={rotY}>
  <Shade w={0.4} d={0.4} at={[0,0,0]} h={0.7} round o={0.26}/>
  <mesh position={[0,0.35,0]} {...SK}><cylinderGeometry args={[0.018,0.018,0.7,8]}/>{Mat('#8d949c',0.4,0.5)}</mesh>
  <mesh position={[0,0.015,0]} {...SK}><cylinderGeometry args={[0.18,0.18,0.03,20]}/>{Mat('#8d949c',0.4,0.5)}</mesh>
  <mesh position={[0,0.72,0]} {...SK}><cylinderGeometry args={[0.17,0.17,0.06,20]}/>{Mat(color,0.6)}</mesh>
  <mesh position={[0,0.3,0]} rotation={[Math.PI/2,0,0]} {...SK}><torusGeometry args={[0.15,0.008,6,20]}/>{Mat('#8d949c',0.4,0.5)}</mesh>
  </G>;
// パントリーの島：下の収納＋石の天板（手前にはり出す）
export const KitchenIsland:React.FC<P&{w?:number,color?:string}>=({at,rotY,w=2.8,color='#3f9aa6'})=><G at={at} rotY={rotY}>
  <Shade w={w+0.2} d={1.5} at={[0,0,0]} h={1.0} o={0.26}/>
  <RBox w={w} h={0.9} d={0.7} r={0.02} at={[0,0,-0.1]} color={color} shadow={false}/>
  <RBox w={w+0.1} h={0.05} d={1.0} r={0.015} at={[0,0.9,0]} color="#efede8" shadow={false}/>
  {[-1,0,1].map(i=><RBox key={i} w={w/3-0.06} h={0.4} d={0.01} r={0.004} at={[i*w/3,0.25,0.256]} color="#e4e0d8" shadow={false}/>)}
  </G>;

// 机の上の小物：マグ・書類の束・ノート・ペン立て・小さな鉢のどれか（seed で決まる）。at は天板の上面
export const DeskClutter:React.FC<P&{seed?:number,side?:number}>=({at,rotY,seed=0,side=1})=>{
  const k=Math.floor(rnd(seed)*5);const x=side*(0.38+rnd(seed+9)*0.08);
  const col=['#d9643b','#3f9aa6','#e6b53c','#f2efe8','#7fa58b'][Math.floor(rnd(seed+3)*5)];
  return <G at={at} rotY={rotY}>
    {k===0&&<><mesh position={[x,0.045,0.08]}><cylinderGeometry args={[0.035,0.032,0.09,16]}/>{Mat(col,0.5)}</mesh><mesh position={[x+0.045,0.045,0.08]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[0.022,0.006,6,12]}/>{Mat(col,0.5)}</mesh></>}
    {k===1&&<><RBox w={0.22} h={0.035} d={0.3} r={0.004} at={[x,0,0.08]} color="#f4f4f0" shadow={false}/><RBox w={0.2} h={0.012} d={0.28} r={0.003} at={[x+0.01,0.035,0.08]} color="#e9ecf0" shadow={false}/></>}
    {k===2&&<><RBox w={0.16} h={0.018} d={0.22} r={0.004} at={[x,0,0.1]} color={col} shadow={false}/><RBox w={0.15} h={0.012} d={0.21} r={0.003} at={[x,0.018,0.1]} color="#f7f3e6" shadow={false}/></>}
    {k===3&&<><mesh position={[x,0.05,0.05]}><cylinderGeometry args={[0.04,0.04,0.1,14]}/>{Mat('#4a4f57',0.6)}</mesh>{[0,1,2].map(i=><mesh key={i} position={[x+(i-1)*0.014,0.14,0.05]} rotation={[0,0,(i-1)*0.18]}><cylinderGeometry args={[0.004,0.004,0.12,6]}/>{Mat(['#d9643b','#2f6fb8','#222'][i],0.5)}</mesh>)}</>}
    {k===4&&<><mesh position={[x,0.03,0.08]}><cylinderGeometry args={[0.04,0.032,0.06,14]}/>{Mat('#efede8',0.7)}</mesh><mesh position={[x,0.1,0.08]}><sphereGeometry args={[0.05,12,10]}/>{Mat('#5f9a63',0.8)}</mesh></>}
  </G>;};
// 壁のポスター／額：グラフ風の絵（文字なし）。壁の内側の面に貼る。color で色味を変える
export const PosterFrame:React.FC<P&{w?:number,h?:number,color?:string,kind?:number}>=({at,rotY,w=0.9,h=0.65,color='#3f9aa6',kind=0})=>{
  const tex=ctex('poster'+color+kind,256,192,g=>{g.fillStyle='#fbfaf6';g.fillRect(0,0,256,192);
    if(kind===0){for(let i=0;i<6;i++){const hh=30+rnd(i+kind*7)*110;g.fillStyle=i%2?color:'#e6b53c';g.fillRect(22+i*38,170-hh,26,hh);}}
    else if(kind===1){g.strokeStyle=color;g.lineWidth=6;g.beginPath();g.moveTo(16,150);for(let i=1;i<7;i++)g.lineTo(16+i*37,150-rnd(i+3)*110);g.stroke();g.fillStyle='#d9643b';g.beginPath();g.arc(240,40+rnd(2)*30,10,0,7);g.fill();}
    else{g.fillStyle=color;g.beginPath();g.arc(100,96,70,0,7);g.fill();g.fillStyle='#e6b53c';g.beginPath();g.arc(160,96,50,0,7);g.fill();g.fillStyle='rgba(255,255,255,0.7)';g.fillRect(60,30,130,8);g.fillRect(60,156,90,8);}
  });
  return <G at={at} rotY={rotY}>
    <RBox w={w+0.06} h={h+0.06} d={0.03} r={0.008} at={[0,-0.03,0]} color="#2f3338" shadow={false}/>
    <mesh position={[0,h/2,0.0165]} {...SK}><planeGeometry args={[w,h]}/><meshStandardMaterial map={tex} roughness={0.5}/></mesh>
  </G>;};
// 案内板（壁に付ける）：色の帯と矢印の記号だけ（文字なし）
export const SignPlate:React.FC<P&{color?:string,arrow?:'left'|'right'|'up'}>=({at,rotY,color='#2f7fb8',arrow='right'})=>{
  const tex=ctex('sign'+color+arrow,256,96,g=>{g.fillStyle=color;g.fillRect(0,0,256,96);g.fillStyle='#fff';g.beginPath();
    if(arrow==='right'){g.moveTo(170,22);g.lineTo(230,48);g.lineTo(170,74);g.closePath();g.fillRect(150,40,40,16);}
    else if(arrow==='left'){g.moveTo(86,22);g.lineTo(26,48);g.lineTo(86,74);g.closePath();g.fillRect(66,40,40,16);}
    else{g.moveTo(208,16);g.lineTo(236,50);g.lineTo(180,50);g.closePath();g.fillRect(200,50,16,34);}
    g.fill();g.fillRect(24,30,110,12);g.fillRect(24,54,80,10);});
  return <G at={at} rotY={rotY}>
    <RBox w={0.72} h={0.28} d={0.03} r={0.008} at={[0,0,0]} color="#2f3338" shadow={false}/>
    <mesh position={[0,0.14,0.0165]} {...SK}><planeGeometry args={[0.68,0.255]}/><meshStandardMaterial map={tex} roughness={0.5}/></mesh>
  </G>;};
// 電子レンジ（カウンターの上）
export const Microwave:React.FC<P>=({at,rotY})=><G at={at} rotY={rotY}>
  <RBox w={0.46} h={0.28} d={0.34} r={0.02} at={[0,0,0]} color="#e9e9ec" shadow={false}/>
  <mesh position={[-0.05,0.14,0.172]} {...SK}><planeGeometry args={[0.28,0.2]}/>{Mat('#2b2e34',0.3)}</mesh>
  <RBox w={0.1} h={0.2} d={0.01} r={0.004} at={[0.17,0.04,0.172]} color="#c7cad0" shadow={false}/>
  </G>;
export const OFFICE_PARTS:{n:string,C:React.FC<any>,p?:any,s?:number}[]=[
  {n:'窓の壁',C:WindowWall,p:{w:3,n:2,h:2.4},s:0.5},{n:'収納棚の壁',C:WallCabinets,p:{w:3.5,n:4},s:0.55},{n:'木のルーバー壁',C:SlatWall,p:{w:2},s:0.7},{n:'アクセント壁',C:AccentWall,p:{w:1.6,h:2.4},s:0.7},{n:'柱とテレビ',C:PillarTV,s:0.6},
  {n:'ベンチ型の机',C:BenchDesk,p:{w:2.6,d:1.4},s:0.8},{n:'吊り下げ照明',C:Pendant,s:2.2},{n:'バースツール',C:BarStool,s:1.4},{n:'パントリーの島',C:KitchenIsland,p:{w:2},s:0.8},{n:'天井の照明',C:CeilingLights,p:{len:3,rows:1},s:1.4},{n:'ポスターの額',C:PosterFrame,s:1.2},{n:'案内板',C:SignPlate,s:1.4},{n:'電子レンジ',C:Microwave,s:2.2},{n:'机の上の小物',C:DeskClutter,p:{seed:3},s:5}];
