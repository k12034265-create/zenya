// 商店街の部品キット（StreetKit）。TownKit と同じ大きさ（人の背 0.62 ≒ 1.65m、1m ≒ 0.375）
// ・ShopHouse：1階が店、上が住まいの2〜4階建て（店の種類：花屋・パン屋・カフェ・ふつう）
// ・FlowerStand：花屋の店先のひな段（鉢とバケツの花）
// ・CafeSet：丸テーブルと椅子2つ
// ・Umbrella：開いた傘（人の手に持たせる位置で置く）
// ・StreetGround：車道・歩道（タイル）・縁石をまとめた道
// ・WindowBox：窓の下の花のプランター
// 決まり（rules 11）：物は底の高さで置く。影は Shade（形を決めた影）。グローなし。看板に字は入れない
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';
import {TOWN} from './TownKit';
import {FlowerPot} from './PropKit';

export const STREET={
  WALL:['#e9e5dd','#e6dfd2','#dfe2e0','#ece4d6','#e3e2da'],TRIM:'#ffffff',CORNICE:'#d3d0c8',
  AWN:['#6f8a9c','#7f9a86','#b9bfc2','#8394a6','#9aab94'],SHOPFRONT:['#6c7f8c','#7d8f80','#8a8f94','#5f7488','#94897a'],
  WINFRAME:'#6f8190',STONE:'#b9b4aa',TREE:['#5f7a55','#6d8a60','#7d9a6c'],WOOD:'#9a6c45',WOOD2:'#7a5232',IRON:'#5f666e',
  TILE:'#d8d6d0',TILE2:'#c9c6bf',CURB:'#bdbab3',ROAD:'#8d9298',LINE:'#f4f1e8',
  FLOWER:['#f3a6c0','#f6d36b','#f7f5f0','#b79be0','#f2b880'],LEAF:['#6fa86a','#5f9b58','#86bd76'],
};
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const SK={userData:{allowSink:true}};
const texCache:{[k:string]:THREE.Texture}={};
const canvasTex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void,repeat?:[number,number])=>{
  const k=key+(repeat?repeat.join('x'):'');if(texCache[k])return texCache[k];
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d')!;draw(g);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;
  if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat[0],repeat[1]);}
  texCache[k]=t;return t;};
const M:React.FC<{c:string,r?:number,m?:number}>=({c,r=0.8,m=0})=><meshStandardMaterial color={c} roughness={r} metalness={m}/>;
// しっくいの壁：うすいむら
const plasterTex=(c:string)=>canvasTex('pl'+c,256,256,g=>{g.fillStyle=c;g.fillRect(0,0,256,256);
  for(let i=0;i<1400;i++){const v=rnd(i)>0.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${0.025+rnd(i*7)*0.04})`;g.fillRect(rnd(i*3)*256,rnd(i*5)*256,2+rnd(i*11)*6,2+rnd(i*13)*6);}
  // 雨のしみ（たての薄いすじ）
  for(let i=0;i<10;i++){const x=rnd(i*17+3)*256,gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'rgba(80,72,60,0.07)');gr.addColorStop(1,'rgba(80,72,60,0)');g.fillStyle=gr;g.fillRect(x,0,6+rnd(i*19)*14,140+rnd(i*23)*110);}},[1.5,1.5]);
const awnTex=(c:string)=>canvasTex('saw'+c,256,64,g=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#eeebe3':c;g.fillRect(i*32,0,32,64);}
  g.fillStyle='rgba(0,0,0,0.08)';g.fillRect(0,56,256,8);});
const tileTex=(rep:[number,number])=>canvasTex('tile',256,256,g=>{g.fillStyle=STREET.TILE;g.fillRect(0,0,256,256);
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){const k=rnd(y*17+x*3);g.fillStyle=k>0.7?STREET.TILE2:k>0.35?'#d2d0c9':STREET.TILE;g.fillRect(x*64+2,y*64+2,60,60);}},rep);
const roadTex=(rep:[number,number])=>canvasTex('sroad',128,512,g=>{g.fillStyle=STREET.ROAD;g.fillRect(0,0,128,512);
  for(let i=0;i<300;i++){g.fillStyle=`rgba(255,255,255,${0.03+rnd(i)*0.05})`;g.fillRect(rnd(i*3)*128,rnd(i*5)*512,2,2);}},rep);

// 道：車道（幅 rw）＋両側の歩道（幅 sw）＋縁石。z 方向に len の長さ。中央線は点線
export const StreetGround:React.FC<{len?:number,rw?:number,sw?:number,at?:number[]}>=({len=30,rw=2.2,sw=1.2,at=[0,0,0]})=>
  <group position={at as any}>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.003,0]}><planeGeometry args={[rw,len]}/><meshStandardMaterial map={roadTex([1,len/4])} roughness={0.95}/></mesh>
    {Array.from({length:Math.floor(len/1.2)},(_,i)=><mesh key={i} rotation={[-Math.PI/2,0,0]} position={[0,0.006,-len/2+0.6+i*1.2]}><planeGeometry args={[0.05,0.55]}/><M c={STREET.LINE}/></mesh>)}
    {[-1,1].map(q=><group key={q}>
      <RBox w={0.08} h={0.06} d={len} r={0.01} at={[q*(rw/2+0.04),0,0]} color={STREET.CURB} shadow={false}/>
      <mesh rotation={[-Math.PI/2,0,0]} position={[q*(rw/2+0.08+sw/2),0.05,0]}><planeGeometry args={[sw,len]}/><meshStandardMaterial map={tileTex([sw/0.5,len/0.5])} roughness={0.9}/></mesh>
      {/* 歩道の厚み（縁石の内側を埋める） */}
      <mesh position={[q*(rw/2+0.08+sw/2),0.025,0]} {...SK}><boxGeometry args={[sw,0.05,len]}/><M c={STREET.TILE2}/></mesh>
    </group>)}
  </group>;
export const SIDEWALK_Y=0.05;

// 窓の下のプランター（葉と小さな花）
export const WindowBox:React.FC<{at?:number[],w?:number,seed?:number}>=({at=[0,0,0],w=0.5,seed=0})=>
  <group position={at as any}>
    <RBox w={w} h={0.08} d={0.12} r={0.015} at={[0,0,0]} color={STREET.WOOD} shadow={false} sink/>
    {Array.from({length:Math.max(3,Math.round(w/0.09))},(_,i)=>{const n=Math.max(3,Math.round(w/0.09));const x=-w/2+0.05+(w-0.1)*i/(n-1);return <group key={i}>
      <mesh position={[x,0.1+rnd(seed+i)*0.02,0]} {...SK}><icosahedronGeometry args={[0.05+rnd(seed*3+i)*0.015,1]}/><meshStandardMaterial color={STREET.LEAF[i%3]} roughness={0.85} flatShading/></mesh>
      {rnd(seed*5+i)>0.35&&<mesh position={[x+0.02,0.15,0.03]} {...SK}><sphereGeometry args={[0.022,10,8]}/><M c={STREET.FLOWER[Math.floor(rnd(seed*7+i)*5)]}/></mesh>}
    </group>;})}
  </group>;

// 1階が店の建物。前の面は +z 向き。at は前の面の中央の足もと（底）
// 1階は奥へ 0.3 へこんだ店先（中に明かりと棚が見える）。上の階は窓に窓台と庇。看板の板は無地（字は画面に重ねる）
export type ShopKind='flower'|'bakery'|'cafe'|'plain';
const REC=0.3; // 店先のへこみ
const ShopGoods:React.FC<{kind:ShopKind,w:number,seed:number}>=({kind,w,seed})=>{
  const n=Math.max(4,Math.round(w/0.13));
  return <>{[0.3,0.58].map((y,r)=><group key={r}>
    <mesh position={[0,y,-REC+0.08]} {...SK}><boxGeometry args={[w,0.018,0.12]}/><M c={kind==='bakery'?STREET.WOOD:'#d9d3c7'}/></mesh>
    {Array.from({length:n},(_,i)=>{const x=-w/2+0.06+(w-0.12)*i/(n-1);const k=rnd(seed*19+r*7+i);
      if(kind==='bakery')return <mesh key={i} position={[x,y+0.03,-REC+0.08]} rotation={[0,0,Math.PI/2]} {...SK}><capsuleGeometry args={[0.022,0.04+k*0.02,4,10]}/><M c={k>0.5?'#c98a4b':'#dba86a'} r={0.7}/></mesh>;
      if(kind==='flower')return <group key={i} position={[x,y+0.009,-REC+0.08]}><mesh position={[0,0.025,0]} {...SK}><cylinderGeometry args={[0.022,0.017,0.05,10]}/><M c="#b8735a"/></mesh>
        <mesh position={[0,0.07,0]} {...SK}><icosahedronGeometry args={[0.035,1]}/><meshStandardMaterial color={k>0.5?STREET.FLOWER[i%5]:STREET.LEAF[i%3]} roughness={0.85} flatShading/></mesh></group>;
      if(kind==='cafe')return <mesh key={i} position={[x,y+0.03,-REC+0.08]} {...SK}><cylinderGeometry args={[0.018,0.014,0.042,10]}/><M c={k>0.5?'#f2efe8':'#c9b79c'} r={0.4}/></mesh>;
      return <mesh key={i} position={[x,y+0.009+0.03,-REC+0.08]} {...SK}><boxGeometry args={[0.07,0.06+k*0.03,0.06]}/><M c={['#b9c2c9','#d6cbb8','#a9b6a4','#c7b9a8'][i%4]}/></mesh>;})}
  </group>)}</>;};
export const ShopHouse:React.FC<{at?:number[],rotY?:number,w?:number,floors?:number,wall?:string,awn?:string,kind?:ShopKind,seed?:number,lit?:number,balcony?:boolean}>=({at=[0,0,0],rotY=0,w=2.0,floors=3,wall=STREET.WALL[0],awn=STREET.AWN[0],kind='plain',seed=0,lit=0.2,balcony=true})=>{
  const D=1.8,G=1.2,FH=1.0;const H=G+(floors-1)*FH;
  const nwin=w>1.8?3:2;const PW=0.14;const wi=w-PW*2; // 柱の幅・店先の内のり
  const front=STREET.SHOPFRONT[seed%STREET.SHOPFRONT.length];
  const doorX=wi/2-0.2,winW=wi-0.44,winX=-wi/2+winW/2;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.04} d={D*1.04} at={[0,0,-D/2]} h={H} o={0.3}/>
    {/* 上の階の箱と、1階の奥の箱（前が REC へこむ） */}
    <mesh position={[0,G+(H-G)/2,-D/2]}><boxGeometry args={[w,H-G,D]}/><meshStandardMaterial map={plasterTex(wall)} color="#ffffff" roughness={0.92}/></mesh>
    <mesh position={[0,G/2,-REC-(D-REC)/2]}><boxGeometry args={[w-0.02,G,D-REC]}/><meshStandardMaterial color="#efe2c8" roughness={0.9}/></mesh>
    {/* 店の中：明かりのついた奥の壁と天井 */}
    <mesh position={[0,G/2,-REC+0.006]}><planeGeometry args={[wi,G]}/><meshStandardMaterial color="#f3dfb8" emissive="#f0c98a" emissiveIntensity={0.18+lit*0.4} roughness={0.9}/></mesh>
    <mesh position={[0,G-0.006,-REC/2]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[wi,REC]}/><meshStandardMaterial color="#f6e7c9" emissive="#f0c98a" emissiveIntensity={0.25} side={THREE.DoubleSide}/></mesh>
    <mesh position={[0,0.004,-REC/2]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[wi,REC]}/><M c="#b8a68c"/></mesh>
    <group position={[winX,0,0]}><ShopGoods kind={kind} w={winW-0.08} seed={seed}/></group>
    {/* 両脇の柱（しっくい）と柱の足もとの石 */}
    {[-1,1].map(q=><group key={q}>
      <mesh position={[q*(w/2-PW/2),G/2,-REC/2]}><boxGeometry args={[PW,G,REC+0.02]}/><meshStandardMaterial map={plasterTex(wall)} color="#f4f2ee" roughness={0.92}/></mesh>
      <RBox w={PW+0.03} h={0.14} d={0.04} r={0.008} at={[q*(w/2-PW/2),0,0.012]} color={STREET.STONE} shadow={false} sink/>
    </group>)}
    {/* 店先：腰板・窓の枠・桟・ガラス・扉 */}
    <RBox w={winW} h={0.2} d={0.06} r={0.01} at={[winX,0,-0.03]} color={front} shadow={false} sink/>
    {[0.2,0.97].map((y,i)=><RBox key={i} w={winW} h={0.035} d={0.05} r={0.006} at={[winX,y,-0.025]} color={front} shadow={false} sink/>)}
    {Array.from({length:4},(_,i)=><RBox key={'m'+i} w={0.03} h={0.77} d={0.04} r={0.006} at={[winX-winW/2+0.015+(winW-0.03)*i/3,0.2,-0.025]} color={front} shadow={false} sink/>)}
    <mesh position={[winX,0.585,-0.035]} userData={{float:1}}><planeGeometry args={[winW-0.03,0.74]}/><meshStandardMaterial color="#dfe9ee" transparent opacity={0.16} roughness={0.05} metalness={0.3} depthWrite={false}/></mesh>
    <RBox w={0.36} h={0.97} d={0.05} r={0.01} at={[doorX,0,-0.03]} color={front} shadow={false} sink/>
    <mesh position={[doorX,0.6,0.0]}><planeGeometry args={[0.24,0.5]}/><meshStandardMaterial color="#f2dcb0" emissive="#f0c98a" emissiveIntensity={0.15} roughness={0.2}/></mesh>
    <mesh position={[doorX+0.12,0.45,0.012]} {...SK}><sphereGeometry args={[0.016,10,8]}/><M c="#c9a24a" r={0.3} m={0.6}/></mesh>
    {/* 看板の帯（柱の間）と無地の看板、店ごとの絵 */}
    <RBox w={w-0.02} h={0.22} d={0.06} r={0.01} at={[0,0.97,-0.02]} color={front} shadow={false} sink/>
    <RBox w={w*0.46} h={0.13} d={0.03} r={0.03} at={[0,1.015,0.012]} color="#f4f0e6" shadow={false} sink/>
    {kind==='bakery'&&<mesh position={[w*0.33,1.085,0.03]} rotation={[0,0,Math.PI/2]} {...SK}><capsuleGeometry args={[0.04,0.13,6,14]}/><M c="#c98a4b" r={0.6}/></mesh>}
    {kind==='cafe'&&<mesh position={[w*0.33,1.085,0.028]} {...SK}><cylinderGeometry args={[0.045,0.035,0.06,14]}/><M c="#f2efe8" r={0.4}/></mesh>}
    {/* ひさし（前に傾いた布）と垂れ */}
    <group position={[0,1.2,0.01]} rotation={[0.55,0,0]}>
      <mesh position={[0,0,0.24]} rotation={[-Math.PI/2,0,0]} {...SK}><planeGeometry args={[w*0.92,0.5]}/><meshStandardMaterial map={awnTex(awn)} side={THREE.DoubleSide} roughness={0.85}/></mesh>
    </group>
    <mesh position={[0,0.97,0.445]} userData={{allowSink:true,float:1}}><planeGeometry args={[w*0.92,0.07]}/><meshStandardMaterial map={awnTex(awn)} side={THREE.DoubleSide}/></mesh>
    {/* 突き出しの看板（無地） */}
    <group position={[w/2-0.05,G+0.35,0.0]} userData={{float:1}}>
      <mesh position={[0,0.12,0.1]} {...SK}><boxGeometry args={[0.012,0.012,0.2]}/><M c={STREET.IRON}/></mesh>
      <RBox w={0.03} h={0.34} d={0.22} r={0.01} at={[0,-0.24,0.16]} color="#f4f0e6" shadow={false} sink/>
    </group>
    {/* 1階と2階の境の帯・最上部のコーニス */}
    <RBox w={w+0.04} h={0.06} d={0.08} r={0.012} at={[0,G+0.005,0.0]} color={STREET.CORNICE} shadow={false} sink/>
    <RBox w={w+0.1} h={0.1} d={0.14} r={0.02} at={[0,H-0.08,0.0]} color={STREET.CORNICE} shadow={false} sink/>
    <RBox w={w-0.004} h={0.12} d={D+0.008} r={0.01} at={[0,H,-D/2]} color={wall} shadow={false} sink/>
    {seed%3===0&&<RBox w={0.3} h={0.24} d={0.3} r={0.02} at={[-w*0.25,H+0.12,-D*0.6]} color={STREET.CORNICE} shadow={false} sink/>}
    {/* 雨どい */}
    <mesh position={[-w/2+0.04,(G+H)/2,0.03]} {...SK}><cylinderGeometry args={[0.013,0.013,H-G,8]}/><M c="#a7adb3" r={0.5}/></mesh>
    {/* 上の階：窓（窓台・庇・カーテン）・ベランダ・プランター・つる */}
    {Array.from({length:floors-1},(_,f)=>{const y=G+f*FH+0.24;return <group key={f}>
      {Array.from({length:nwin},(_,i)=>{const x=(i-(nwin-1)/2)*w/nwin;const on=rnd(seed*31+f*7+i)<lit;const cur=rnd(seed*13+f*3+i);return <group key={i} position={[x,y,0]}>
        <RBox w={0.46} h={0.06} d={0.09} r={0.01} at={[0,-0.06,0.0]} color={STREET.CORNICE} shadow={false} sink/>
        <RBox w={0.5} h={0.07} d={0.07} r={0.012} at={[0,0.6,0.0]} color={STREET.CORNICE} shadow={false} sink/>
        <RBox w={0.4} h={0.6} d={0.04} r={0.008} at={[0,0,0]} color={STREET.WINFRAME} shadow={false} sink/>
        <mesh position={[0,0.3,0.022]}><planeGeometry args={[0.33,0.53]}/><meshStandardMaterial color={on?'#efdcb0':'#7f93a3'} roughness={0.12} metalness={0.2}/></mesh>
        {cur>0.35&&[-1,1].map(q=><mesh key={q} position={[q*0.12,0.3,0.027]}><planeGeometry args={[0.08,0.52]}/><M c={cur>0.7?'#ece6da':'#d9d2c4'}/></mesh>)}
        <mesh position={[0,0.3,0.032]}><planeGeometry args={[0.018,0.53]}/><M c={STREET.WINFRAME}/></mesh>
        <mesh position={[0,0.42,0.036]}><planeGeometry args={[0.33,0.016]}/><M c={STREET.WINFRAME}/></mesh>
        {!(balcony&&f===0)&&rnd(seed*17+f+i*5)>0.45&&<WindowBox at={[0,-0.14,0.09]} w={0.42} seed={seed*9+f*3+i}/>}
      </group>;})}
      {balcony&&f===0&&<group position={[0,G+0.02,0]}>
        <RBox w={w*0.9} h={0.04} d={0.32} r={0.01} at={[0,0,0.16]} color={STREET.CORNICE} shadow={false} sink/>
        {Array.from({length:Math.round(w*0.9/0.15)+1},(_,i)=><mesh key={i} position={[-w*0.45+w*0.9*i/Math.round(w*0.9/0.15),0.18,0.31]} {...SK}><cylinderGeometry args={[0.015,0.015,0.28,6]}/><M c={STREET.IRON} r={0.5} m={0.3}/></mesh>)}
        <mesh position={[0,0.32,0.31]} {...SK}><boxGeometry args={[w*0.9,0.035,0.04]}/><M c={STREET.IRON} r={0.5} m={0.3}/></mesh>
        {Array.from({length:Math.round(w/0.5)},(_,i)=><group key={'p'+i}>
          <mesh position={[-w*0.38+w*0.76*i/Math.max(1,Math.round(w/0.5)-1),0.09,0.18]} {...SK}><cylinderGeometry args={[0.05,0.04,0.1,12]}/><M c="#b8735a" r={0.9}/></mesh>
          <mesh position={[-w*0.38+w*0.76*i/Math.max(1,Math.round(w/0.5)-1),0.19,0.18]} {...SK}><icosahedronGeometry args={[0.08,1]}/><meshStandardMaterial color={STREET.LEAF[i%3]} roughness={0.85} flatShading/></mesh>
        </group>)}
              </group>}
    </group>;})}
    {/* 壁をはうつる（花屋だけ） */}
    {kind==='flower'&&Array.from({length:18},(_,i)=><mesh key={'iv'+i} position={[w/2-0.12-Math.sin(i*0.9)*0.05-rnd(seed*5+i)*0.03,G+0.08+i*0.07,0.03]} scale={[1,1.1,0.5]} {...SK}><icosahedronGeometry args={[0.032,1]}/><meshStandardMaterial color={STREET.LEAF[i%3]} roughness={0.85} flatShading/></mesh>)}
  </group>;};

// =====================================================================
// 朝の日の影（形を決めた影）。日は奥の左から低く差す。影は手前右へ長くのびる
// =====================================================================
export const SUN_DIR:[number,number]=[0.55,0.835]; // 影ののびる向き（x,z）
const longTex=(()=>{let t:THREE.Texture|null=null;return ()=>{if(t)return t;const c=document.createElement('canvas');c.width=64;c.height=256;const g=c.getContext('2d')!;
  g.filter='blur(6px)';const gr=g.createLinearGradient(0,256,0,0);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(0.7,'rgba(0,0,0,0.75)');gr.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=gr;g.beginPath();(g as any).roundRect(14,10,36,240,18);g.fill();t=new THREE.CanvasTexture(c);return t;};})();
// at は足もと（地面の高さ）。h は物の高さ、w は影の幅
export const LongShade:React.FC<{at:number[],h:number,w?:number,o?:number,dir?:[number,number],k?:number}>=({at,h,w=0.16,o=0.26,dir=SUN_DIR,k=1.5})=>{
  const L=h*k;const th=Math.atan2(-dir[0],-dir[1]);
  return <group position={[at[0],at[1]+0.003,at[2]]} rotation={[0,th,0]}>
    <mesh position={[0,0,-L/2+0.03]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}} renderOrder={1}>
      <planeGeometry args={[w,L]}/><meshBasicMaterial map={longTex()} transparent opacity={o} depthWrite={false}/></mesh>
  </group>;};
// 建物の並びが道に落とす影：1枚の板に、建物ごとの影の幅を段々に描いてぼかす（重ならないのでチカチカしない）
// segs: [z手前, z奥, 影の幅]。x0 は建物の前の面、向きは +x（右）へのびる
const bandCache:{[k:string]:THREE.Texture}={};
export const RowShade:React.FC<{x0:number,segs:[number,number,number][],o?:number,y?:number}>=({x0,segs,o=0.24,y=0.004})=>{
  const zA=Math.max(...segs.map(q=>q[0]))+0.5,zB=Math.min(...segs.map(q=>q[1]))-0.5,W=Math.max(...segs.map(q=>q[2]))+0.3;
  const key=JSON.stringify(segs);
  if(!bandCache[key]){const c=document.createElement('canvas');c.width=64;c.height=1024;const g=c.getContext('2d')!;g.filter='blur(4px)';g.fillStyle='#000';
    for(const [z0,z1,wx] of segs){const y0=(zA-z0)/(zA-zB)*1024,y1=(zA-z1)/(zA-zB)*1024;g.fillRect(0,y0-2,wx/W*64,y1-y0+4);}
    bandCache[key]=new THREE.CanvasTexture(c);}
  return <mesh position={[x0+W/2,y,(zA+zB)/2]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}} renderOrder={1}>
    <planeGeometry args={[W,zA-zB]}/><meshBasicMaterial map={bandCache[key]} transparent opacity={o} depthWrite={false}/></mesh>;};

// 街路樹：細い幹が2つに分かれ、小さな葉のかたまりが卵形に集まる（くすんだ緑）
export const StreetTree:React.FC<{at?:number[],s?:number,seed?:number}>=({at=[0,0,0],s=1,seed=0})=>{
  const B=useMemo(()=>Array.from({length:22},(_,i)=>{const a=rnd(seed*7+i)*Math.PI*2,r=Math.sqrt(rnd(seed*3+i))*0.3,yy=(rnd(seed*5+i)-0.5)*0.55;
    return {x:Math.cos(a)*r*(1-Math.abs(yy)*0.8),y:1.15+yy,z:Math.sin(a)*r*(1-Math.abs(yy)*0.8),r:0.1+rnd(seed*11+i)*0.06,c:STREET.TREE[Math.floor(rnd(seed*13+i)*3)]};}),[seed]);
  return <group position={at as any} scale={s}>
    <Shade w={0.5} d={0.5} at={[0,0,0]} h={0.6} round o={0.28}/>
    <mesh position={[0,0.012,0]} {...SK}><boxGeometry args={[0.3,0.024,0.3]}/><M c="#8f8a80"/></mesh>
    <mesh position={[0,0.45,0]}><cylinderGeometry args={[0.025,0.04,0.9,10]}/><meshStandardMaterial color="#6b5544" roughness={0.9}/></mesh>
    {[-1,1].map(q=><mesh key={q} position={[q*0.06,0.95,0]} rotation={[0,0,-q*0.45]} {...SK}><cylinderGeometry args={[0.015,0.022,0.3,8]}/><meshStandardMaterial color="#6b5544" roughness={0.9}/></mesh>)}
    {B.map((b,i)=><mesh key={i} position={[b.x,b.y,b.z]} userData={{allowSink:true}}><icosahedronGeometry args={[b.r,1]}/><meshStandardMaterial color={b.c} roughness={0.9} flatShading/></mesh>)}
  </group>;};
// 立て看板（A形の黒板、無地）
export const ABoard:React.FC<{at?:number[],rotY?:number}>=({at=[0,0,0],rotY=0})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.2} d={0.16} at={[0,0,0]} h={0.25} o={0.24}/>
    {[-1,1].map(q=><group key={q} position={[0,0,q*0.035]} rotation={[q*0.16,0,0]}>
      <RBox w={0.18} h={0.26} d={0.015} r={0.004} at={[0,0,0]} color={STREET.WOOD2} shadow={false} sink/>
      <mesh position={[0,0.135,q*0.009]} rotation={[0,q<0?Math.PI:0,0]}><planeGeometry args={[0.15,0.2]}/><M c="#2f3532" r={0.9}/></mesh>
    </group>)}
  </group>;
// 吊り鉢（ひさしの下）
export const HangingPot:React.FC<{at?:number[],seed?:number}>=({at=[0,0,0],seed=0})=>
  <group position={at as any} userData={{float:1}}>
    <mesh position={[0,0.09,0]} {...SK}><cylinderGeometry args={[0.005,0.005,0.18,5]}/><M c="#5a5048"/></mesh>
    <mesh position={[0,-0.02,0]} {...SK}><sphereGeometry args={[0.045,12,8,0,Math.PI*2,Math.PI/2,Math.PI/2]}/><M c="#b8735a"/></mesh>
    {Array.from({length:4},(_,i)=><mesh key={i} position={[(rnd(seed+i)-0.5)*0.07,-0.04-rnd(seed*3+i)*0.08,(rnd(seed*5+i)-0.5)*0.07]} {...SK}><icosahedronGeometry args={[0.035,1]}/><meshStandardMaterial color={STREET.LEAF[i%3]} roughness={0.85} flatShading/></mesh>)}
  </group>;

// 花屋の店先：3段のひな段に鉢、手前に花のバケツ
export const FlowerStand:React.FC<{at?:number[],rotY?:number,w?:number,seed?:number,bz?:number}>=({at=[0,0,0],rotY=0,w=0.9,seed=0,bz=0.68})=>{
  const LV=[[0.1,0.42],[0.2,0.28],[0.3,0.14]];
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.1} d={0.6} at={[0,0,0.2]} h={0.3} o={0.28}/>
    {LV.map(([h,z],i)=><group key={i}>
      <RBox w={w} h={h} d={0.14} r={0.01} at={[0,0,z]} color={i%2?STREET.WOOD:STREET.WOOD2} shadow={false}/>
      {Array.from({length:Math.round(w/0.15)},(_,j)=><FlowerPot key={j} at={[-w/2+0.08+(w-0.16)*j/Math.max(1,Math.round(w/0.15)-1),h,z]} s={0.32} color={STREET.FLOWER[(i*3+j+seed)%5]}/>)}
    </group>)}
    {/* バケツの花（背の高い花束） */}
    {[-1,0,1].map((q,i)=><group key={'b'+i} position={[q*w*0.32,0,bz]}>
      <mesh position={[0,0.07,0]}><cylinderGeometry args={[0.06,0.05,0.14,14]}/><M c="#9aa3ab" r={0.4} m={0.4}/></mesh>
      {Array.from({length:6},(_,k)=>{const a=k/6*Math.PI*2;return <group key={k} position={[Math.cos(a)*0.025,0.14,Math.sin(a)*0.025]} rotation={[Math.sin(a)*0.25,0,-Math.cos(a)*0.25]}>
        <mesh position={[0,0.09,0]} {...SK}><cylinderGeometry args={[0.004,0.004,0.18,5]}/><M c="#5f9b58"/></mesh>
        <mesh position={[0,0.19,0]} {...SK}><sphereGeometry args={[0.028,10,8]}/><M c={STREET.FLOWER[(i+k+seed)%5]}/></mesh>
      </group>;})}
    </group>)}
  </group>;};

// カフェの丸テーブルと椅子2つ
export const CafeSet:React.FC<{at?:number[],rotY?:number}>=({at=[0,0,0],rotY=0})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.6} d={0.4} at={[0,0,0]} h={0.3} round o={0.26}/>
    <mesh position={[0,0.13,0]}><cylinderGeometry args={[0.012,0.012,0.26,8]}/><M c={STREET.IRON}/></mesh>
    <mesh position={[0,0.005,0]} {...SK}><cylinderGeometry args={[0.06,0.07,0.01,16]}/><M c={STREET.IRON}/></mesh>
    <mesh position={[0,0.265,0]}><cylinderGeometry args={[0.11,0.11,0.014,24]}/><M c="#f7f5f0" r={0.5}/></mesh>
    <mesh position={[0.03,0.283,0.02]} {...SK}><cylinderGeometry args={[0.018,0.014,0.03,12]}/><M c="#ffffff" r={0.4}/></mesh>
    {[-1,1].map(q=><group key={q} position={[q*0.2,0,0]} rotation={[0,q*Math.PI/2,0]}>
      <RBox w={0.12} h={0.015} d={0.12} r={0.005} at={[0,0.155,0]} color={STREET.IRON} shadow={false} sink/>
      {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><mesh key={i} position={[x*0.05,0.078,z*0.05]}><cylinderGeometry args={[0.006,0.006,0.155,6]}/><M c={STREET.IRON}/></mesh>)}
      <RBox w={0.12} h={0.13} d={0.012} r={0.005} at={[0,0.17,-0.06]} color={STREET.IRON} shadow={false} sink/>
    </group>)}
  </group>;

// 開いた傘：at は持つ手の位置（人の右手の横あたり）。h は手から傘の頂点まで
export const Umbrella:React.FC<{at?:number[],color?:string,r?:number,h?:number,tilt?:number}>=({at=[0,0,0],color='#d9423b',r=0.26,h=0.34,tilt=0.15})=>
  <group position={at as any} rotation={[tilt,0,-tilt*0.6]} userData={{float:1}}>
    <mesh position={[0,h/2,0]} {...SK}><cylinderGeometry args={[0.005,0.005,h,6]}/><M c="#3b3f4a"/></mesh>
    <mesh position={[0,h-0.06,0]} {...SK}><coneGeometry args={[r,0.12,8,1,true]}/><meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.6} flatShading/></mesh>
    <mesh position={[0,h+0.015,0]} {...SK}><sphereGeometry args={[0.01,8,6]}/><M c="#3b3f4a"/></mesh>
  </group>;

// =====================================================================
// 駅の改札（TownKit の人と同じ大きさ）
// =====================================================================
// 改札機の列：n 台。前後は z 方向（人は z 方向に通る）。at は列の中央の床。開いたフラップ open 0〜1
export const TicketGates:React.FC<{at?:number[],n?:number,gap?:number,open?:number}>=({at=[0,0,0],n=5,gap=0.3,open=1})=>
  <group position={at as any}>
    {Array.from({length:n+1},(_,i)=>{const x=(i-n/2)*gap;return <group key={i} position={[x,0,0]}>
      <Shade w={0.1} d={0.52} at={[0,0,0]} h={0.36} o={0.26}/>
      <RBox w={0.08} h={0.34} d={0.5} r={0.02} at={[0,0,0]} color="#e9ecef" shadow={false}/>
      <RBox w={0.085} h={0.04} d={0.5} r={0.015} at={[0,0.34,0]} color="#9aa3ab" shadow={false} sink/>
      {/* 読み取り部（青い板）とランプ */}
      <mesh position={[0,0.385,0.14]} rotation={[-Math.PI/2+0.3,0,0]} {...SK}><planeGeometry args={[0.07,0.09]}/><M c="#4f86c6" r={0.3}/></mesh>
      <mesh position={[0,0.36,-0.2]} {...SK}><sphereGeometry args={[0.012,10,8]}/><M c={i%2?'#7cc47f':'#7cc47f'} r={0.3}/></mesh>
      {/* フラップ（左右に開く） */}
      {i<n&&<mesh position={[0.04+0.05*(1-open)*0.6,0.22,0]} {...SK}><boxGeometry args={[0.1*(1-open)+0.004,0.08,0.02]}/><M c="#d9584a"/></mesh>}
    </group>;})}
  </group>;
// 駅のコンコース：床（白いタイル）、奥の壁、柱、壁の大時計、上の案内板（無地）。奥の壁は z=-D/2
export const Concourse:React.FC<{w?:number,d?:number,h?:number,hour?:number}>=({w=7,d=6,h=2.2,hour=7})=>{
  const ha=-(hour%12)/12*Math.PI*2,ma=-(hour%1)*Math.PI*2;
  return <group>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.002,0]}><planeGeometry args={[w,d]}/><meshStandardMaterial map={tileTex([w/0.4,d/0.4])} roughness={0.6}/></mesh>
    <mesh position={[0,h/2,-d/2]}><boxGeometry args={[w,h,0.1]}/><meshStandardMaterial map={plasterTex('#eef1f3')} color="#ffffff" roughness={0.9}/></mesh>
    {/* 天井の梁と照明の帯 */}
    {[-2,-1,0,1].map(i=><mesh key={i} position={[0,h,-d/2+0.8+i*1.4+1.2]} userData={{allowSink:true,float:1}}><boxGeometry args={[w,0.08,0.12]}/><M c="#cfd4d9"/></mesh>)}
    {/* 柱 */}
    {[-1,1].map(q=><RBox key={q} w={0.22} h={h} d={0.22} r={0.03} at={[q*w*0.32,0,-d/2+0.6]} color="#e6e9ec"/>)}
    {/* 大時計（奥の壁の中央）：文字盤・12の目盛・針 */}
    <group position={[0,1.45,-d/2+0.055]}>
      <mesh rotation={[Math.PI/2,0,0]} position={[0,0,0.02]}><cylinderGeometry args={[0.36,0.36,0.05,48]}/><M c="#3b3f4a" r={0.4}/></mesh>
      <mesh position={[0,0,0.047]}><circleGeometry args={[0.32,48]}/><M c="#fbf7ef" r={0.6}/></mesh>
      {Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;return <mesh key={i} position={[Math.sin(a)*0.27,Math.cos(a)*0.27,0.052]} rotation={[0,0,-a]}><planeGeometry args={[0.018,i%3?0.04:0.07]}/><M c="#3b3f4a"/></mesh>;})}
      <group rotation={[0,0,ha]}><mesh position={[0,0.08,0.057]}><planeGeometry args={[0.03,0.17]}/><M c="#3b3f4a"/></mesh></group>
      <group rotation={[0,0,ma]}><mesh position={[0,0.12,0.061]}><planeGeometry args={[0.018,0.25]}/><M c="#3b3f4a"/></mesh></group>
      <mesh position={[0,0,0.066]}><circleGeometry args={[0.02,16]}/><M c="#d9423b"/></mesh>
    </group>
    {/* 案内板（無地。字は画面に重ねる） */}
    {[-1,1].map(q=><group key={'s'+q} position={[q*1.8,1.75,-d/2+0.07]}>
      <RBox w={1.2} h={0.3} d={0.04} r={0.02} at={[0,0,0]} color="#2f3a4a" shadow={false} sink/>
      <mesh position={[-0.42,0.15,0.022]}><circleGeometry args={[0.08,20]}/><M c={q<0?'#7cc47f':'#f2a65a'}/></mesh>
      <mesh position={[0.12,0.15,0.022]}><planeGeometry args={[0.7,0.05]}/><M c="#e9ecef"/></mesh>
    </group>)}
  </group>;};
