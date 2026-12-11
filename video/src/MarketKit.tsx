// 店と明かりと物差しの部品キット（MarketKit）
// 店：パン屋の外観・れんがのかまど・パンの棚・こね台と生地・屋台・自販機・レジ
// 物差し：段ボール箱の階段（数を大きさに）・天井と床の板（上限と下限をはさむ）
// 明かり：たいまつ・光の道（年表の道）・燭台・王の長い食卓
// 小物：大きな鉛筆・金のレコード・クジラ
// 決まり（rules 11）: at は底の中心。影は形を決めた影（Shade）。角は丸める（RBox）。半透明なし。文字は3Dに書かない（札は無地の板）
// 大きさは実寸（m）。人と並べるときは TownKit の Person を s=2.6（LifeKit の PERSON_S）で
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';
import {Strut} from './InfraKit';
import {CardboardBox} from './WorkKit';

export const MARKET={WOOD:'#c99560',WOOD2:'#8f5f38',BRICK:'#b8644a',BRICK2:'#9c5340',CREAM:'#f6ecd8',WHITE:'#f7f5f0',DARK:'#3b3f4a',IRON:'#6b727c',STEEL:'#b9bfc7',
  GOLD:'#d9b44a',BLUE:'#5b8fd0',RED:'#d9483d',GREEN:'#5fb36f',YELLOW:'#f2c14e',ORANGE:'#f08a3c',WARM:'#ffd38a',BREAD:'#d79a52',CRUST:'#b06e2f',
  AWN:[['#d9483d','#f7f5f0'],['#4f86c6','#f7f5f0'],['#5fb36f','#f7f5f0'],['#f2c14e','#f7f5f0']] as [string,string][]};
const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
const V2=(x:number,y:number)=>new THREE.Vector2(x,y);
const M:React.FC<{c:string,r?:number,m?:number}>=({c,r=0.6,m=0})=><meshStandardMaterial color={c} roughness={r} metalness={m}/>;
// 光る面（窓の明かり・炎）。発光は弱め（グロー抑えめの決まり）
const Glow:React.FC<{c:string,k?:number}>=({c,k=0.45})=><meshStandardMaterial color={c} emissive={c} emissiveIntensity={k} roughness={0.7}/>;
const SK={userData:{allowSink:true}};
const FL={userData:{float:1,allowSink:true}};
const clamp01=(x:number)=>Math.min(1,Math.max(0,x));
const flameGeo=(()=>{let g:THREE.LatheGeometry|null=null;return ()=>g||(g=new THREE.LatheGeometry(Array.from({length:14},(_,i)=>{const u=i/13;return V2(Math.sin(Math.PI*Math.pow(u,0.7))*0.5*(1-u*0.6)+0.0001,u);}),20));})();
// 小さな炎（ろうそく・たいまつ用）。at は炎の根元。h は高さ
const Flame:React.FC<{at:number[],h:number,t?:number,i?:number}>=({at,h,t=0,i=0})=>{const fl=1+0.08*Math.sin(t*8+i*1.7)+0.04*Math.sin(t*13+i);const sw=0.06*Math.sin(t*5+i*2.1);
  return <group position={at as any} rotation={[0,0,sw]}>
    <mesh geometry={flameGeo()} scale={[h*0.42,h*fl,h*0.42]} {...SK}><Glow c={MARKET.ORANGE} k={0.5}/></mesh>
    <mesh geometry={flameGeo()} position={[0,0.002,0]} scale={[h*0.22,h*0.6*fl,h*0.22]} {...SK}><Glow c="#fbe39a" k={0.55}/></mesh>
  </group>;};
// 日よけ（しま模様の布）。at は取りつけ口の中心（壁側の上の辺）。前へ d だけ出て、tilt だけ下がる
const Awning:React.FC<{at:number[],w:number,d:number,tilt?:number,cols:[string,string],n?:number}>=({at,w,d,tilt=0.35,cols,n=8})=>{
  const sw=w/n;
  return <group position={at as any} rotation={[tilt,0,0]}>
    {Array.from({length:n},(_,i)=><RBox key={i} w={sw+0.002} h={0.025} d={d} r={0.008} at={[-w/2+sw*(i+0.5),-0.0125,d/2]} color={cols[i%2]} shadow={false} sink/>)}
    {/* 前のへりのたれ（波の代わりに小さな板） */}
    {Array.from({length:n},(_,i)=><RBox key={'v'+i} w={sw*0.92} h={0.12} d={0.02} r={0.03} at={[-w/2+sw*(i+0.5),-0.13,d]} color={cols[i%2]} shadow={false} sink/>)}
  </group>;};

// =====================================================================
// 1) 店
// =====================================================================
// パン屋の外観：れんがの1階＋クリーム色の2階、灯る大きな窓、木のドア、日よけ、無地の看板板、窓の前の台にパン
// lit 0〜1 で窓の明かり（夜明け前の店に使う）。w は店の幅
export const Bakery:React.FC<{at?:number[],rotY?:number,w?:number,lit?:number,awning?:[string,string]}>=({at=[0,0,0],rotY=0,w=3.2,lit=1,awning=MARKET.AWN[0]})=>{
  const D=2.2,H1=2.4,H2=1.7,ROOF=0.9;
  const win=new THREE.Color('#8fa4b8').lerp(new THREE.Color(MARKET.WARM),lit).getStyle();
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.05} d={D*1.05} at={[0,0,0]} h={H1+H2} o={0.32}/>
    <RBox w={w} h={H1} d={D} r={0.03} at={[0,0,0]} color={MARKET.BRICK} shadow={false}/>
    {/* れんがの目地（横の細い帯） */}
    {Array.from({length:7},(_,i)=>{const y=0.3+i*0.3;
      // 窓とドアのところは目地を切る（板どうしが重ならないように）
      const holes:[number,number][]=[[0.3*w-0.47,0.3*w+0.47]];if(y>0.45)holes.push([-0.43*w-0.06,0.07*w+0.06]);holes.sort((p,q)=>p[0]-q[0]);
      const segs:[number,number][]=[];let x0=-w/2+0.01;for(const [h0,h1] of holes){if(h0>x0+0.02)segs.push([x0,h0]);x0=Math.max(x0,h1);}if(w/2-0.01>x0+0.02)segs.push([x0,w/2-0.01]);
      return segs.map(([p,q],j)=><mesh key={i+'_'+j} position={[(p+q)/2,y,D/2+0.003]}><planeGeometry args={[q-p,0.025]}/><M c={MARKET.BRICK2}/></mesh>);})}
    <RBox w={w-0.1} h={H2} d={D-0.1} r={0.03} at={[0,H1,0]} color={MARKET.CREAM} shadow={false} sink/>
    {/* 屋根（前後に傾いた2枚） */}
    {[-1,1].map(q=><mesh key={q} position={[0,H1+H2+ROOF/2-0.02,q*(D/4)]} rotation={[q*Math.atan2(ROOF,D/2),0,0]} {...SK}><boxGeometry args={[w+0.2,0.08,Math.hypot(ROOF,D/2)+0.15]}/><M c="#7b4a3a" r={0.7}/></mesh>)}
    <mesh position={[-(w-0.1)/2,H1+H2,0]} rotation={[0,Math.PI/2,0]} {...SK}><extrudeGeometry args={[new THREE.Shape([V2(-D/2+0.05,0),V2(D/2-0.05,0),V2(0,ROOF-0.04)]),{depth:w-0.1,bevelEnabled:false}]}/><M c={MARKET.CREAM}/></mesh>
    {/* 2階の窓 2つ */}
    {[-1,1].map(q=><group key={'w2'+q} position={[q*w*0.25,H1+0.45,D/2-0.05]}>
      <RBox w={0.62} h={0.82} d={0.06} r={0.02} at={[0,0,0]} color={MARKET.WOOD2} shadow={false} sink/>
      <mesh position={[0,0.41,0.033]}><planeGeometry args={[0.52,0.72]}/><Glow c={win} k={0.2*lit}/></mesh>
      <RBox w={0.03} h={0.72} d={0.02} r={0.005} at={[0,0.05,0.035]} color={MARKET.WOOD2} shadow={false} sink/>
    </group>)}
    {/* 1階：大きな窓（左）とドア（右） */}
    <group position={[-w*0.18,0.55,D/2]}>
      <RBox w={w*0.5} h={1.35} d={0.08} r={0.02} at={[0,0,0]} color={MARKET.WOOD2} shadow={false} sink/>
      <mesh position={[0,0.675,0.043]}><planeGeometry args={[w*0.5-0.1,1.25]}/><Glow c={win} k={0.35*lit}/></mesh>
      {[-1,1].map(q=><RBox key={q} w={0.03} h={1.25} d={0.02} r={0.005} at={[q*w*0.08,0.05,0.045]} color={MARKET.WOOD2} shadow={false} sink/>)}
      {/* 窓の前の台とパン */}
      <RBox w={w*0.52} h={0.06} d={0.28} r={0.015} at={[0,-0.06,0.14]} color={MARKET.WOOD} shadow={false} sink/>
      {[-2,-1,0,1,2].map(i=><Loaf key={i} at={[i*w*0.09,0,0.15]} rotY={0.3*i} s={0.8}/>)}
    </group>
    <group position={[w*0.3,0,D/2]}>
      <RBox w={0.9} h={2.0} d={0.06} r={0.02} at={[0,0,0]} color={MARKET.WOOD2} shadow={false} sink/>
      <RBox w={0.76} h={1.86} d={0.04} r={0.02} at={[0,0.02,0.03]} color={MARKET.WOOD} shadow={false} sink/>
      <mesh position={[0,1.4,0.052]}><planeGeometry args={[0.44,0.5]}/><Glow c={win} k={0.25*lit}/></mesh>
      <mesh position={[0.28,0.95,0.07]} {...SK}><sphereGeometry args={[0.035,14,10]}/><M c={MARKET.GOLD} r={0.3} m={0.6}/></mesh>
    </group>
    <Awning at={[0,H1-0.05,D/2]} w={w-0.1} d={0.75} cols={awning}/>
    {/* 無地の看板板（文字は2Dで重ねる） */}
    <RBox w={0.9} h={0.42} d={0.06} r={0.03} at={[0,H1+0.75,D/2-0.02]} color={MARKET.DARK} shadow={false} sink/>
    <mesh position={[0,H1+0.96,D/2+0.012]}><planeGeometry args={[0.82,0.34]}/><M c="#f3e3c3"/></mesh>
  </group>;};
// パン（山形の食パン・丸パン・細長いバゲット）。at は底の中心
export const Loaf:React.FC<{at?:number[],rotY?:number,s?:number,kind?:'round'|'long'|'tin'}>=({at=[0,0,0],rotY=0,s=1,kind='round'})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    {kind==='round'&&<mesh position={[0,0,0]} scale={[1,0.62,1]} {...SK}><sphereGeometry args={[0.07,24,16,0,Math.PI*2,0,Math.PI/2]}/><M c={MARKET.BREAD} r={0.75}/></mesh>}
    {kind==='long'&&<mesh position={[0,0.03,0]} rotation={[0,0,Math.PI/2]} {...SK}><capsuleGeometry args={[0.03,0.2,8,14]}/><M c={MARKET.BREAD} r={0.75}/></mesh>}
    {kind==='tin'&&<group><RBox w={0.18} h={0.08} d={0.1} r={0.02} at={[0,0,0]} color={MARKET.CRUST} shadow={false} sink/>
      <mesh position={[0,0.08,0]} rotation={[0,0,Math.PI/2]} scale={[1,1,0.95]} {...SK}><cylinderGeometry args={[0.05,0.05,0.18,20,1,false,0,Math.PI]}/><M c={MARKET.BREAD} r={0.75}/></mesh></group>}
    {kind==='round'&&[-1,0,1].map(i=><mesh key={i} position={[i*0.025,0.043,0]} rotation={[0,0.5,0]} {...SK}><boxGeometry args={[0.008,0.004,0.06]}/><M c={MARKET.CRUST}/></mesh>)}
  </group>;
// れんがのかまど：丸い口の中に火（fire 0〜1）。上に煙突
export const BreadOven:React.FC<{at?:number[],rotY?:number,fire?:number,t?:number}>=({at=[0,0,0],rotY=0,fire=1,t=0})=>{
  const W=1.3,D=1.1,H=1.1;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W*1.05} d={D*1.05} at={[0,0,0]} h={H} o={0.3}/>
    <RBox w={W} h={0.55} d={D} r={0.04} at={[0,0,0]} color={MARKET.BRICK2} shadow={false}/>
    <mesh position={[0,0.55,0]} scale={[W/2,H-0.55,D/2]} {...SK}><sphereGeometry args={[1,32,18,0,Math.PI*2,0,Math.PI/2]}/><M c={MARKET.BRICK} r={0.85}/></mesh>
    {/* 口（暗い半円）と中の火 */}
    <mesh position={[0,0.58,D/2-0.005]} {...SK}><circleGeometry args={[0.24,24,0,Math.PI]}/><M c="#2a1f1a" r={1}/></mesh>
    <RBox w={0.56} h={0.05} d={0.12} r={0.015} at={[0,0.53,D/2-0.04]} color={MARKET.BRICK2} shadow={false} sink/>
    {fire>0&&[-0.08,0,0.08].map((x,i)=><Flame key={i} at={[x,0.58,D/2-0.12]} h={0.16*fire*(i===1?1.2:0.9)} t={t} i={i}/>)}
    <RBox w={0.2} h={0.6} d={0.2} r={0.02} at={[0,H-0.1,-D*0.2]} color={MARKET.BRICK2} shadow={false} sink/>
  </group>;};
// パンの棚：3段の木の棚にパンが並ぶ（full 0〜1 で量）
export const BreadShelf:React.FC<{at?:number[],rotY?:number,w?:number,full?:number}>=({at=[0,0,0],rotY=0,w=1.4,full=1})=>{
  const D=0.4,H=1.6,LV=[0.35,0.85,1.35];const kinds:('round'|'long'|'tin')[]=['round','tin','long'];
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.05} d={D*1.1} at={[0,0,0]} h={H} o={0.28}/>
    {[-1,1].map(q=><RBox key={q} w={0.05} h={H} d={D} r={0.012} at={[q*(w/2-0.025),0,0]} color={MARKET.WOOD2} shadow={false}/>)}
    <RBox w={w} h={H} d={0.03} r={0.01} at={[0,0,-D/2+0.015]} color={MARKET.WOOD2} shadow={false} sink/>
    {LV.map((y,li)=>{const n=Math.round((kinds[li]==='long'?4:5)*full);return <group key={li}>
      <RBox w={w-0.1} h={0.035} d={D-0.04} r={0.01} at={[0,y-0.035,0.01]} color={MARKET.WOOD} shadow={false} sink/>
      {Array.from({length:n},(_,i)=><Loaf key={i} kind={kinds[li]} at={[-(w-0.3)/2+(w-0.3)*(i+0.5)/(kinds[li]==='long'?4:5),y,0.02]} rotY={kinds[li]==='long'?0:0.15*(i%3-1)} s={1.1}/>)}
    </group>;})}
  </group>;};
// こね台と生地：木の台の上に、knead 0〜1 で丸→平たくなる生地。粉の袋つき
export const DOUGH_TOP=0.85;
export const KneadTable:React.FC<{at?:number[],rotY?:number,knead?:number}>=({at=[0,0,0],rotY=0,knead=0})=>{
  const W=1.3,D=0.7;const k=clamp01(knead);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W} d={D} at={[0,0,0]} h={0.8} o={0.28}/>
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><RBox key={i} w={0.07} h={DOUGH_TOP-0.06} d={0.07} r={0.015} at={[x*(W/2-0.08),0,z*(D/2-0.08)]} color={MARKET.WOOD2} shadow={false}/>)}
    <RBox w={W} h={0.06} d={D} r={0.015} at={[0,DOUGH_TOP-0.06,0]} color={MARKET.WOOD} shadow={false} sink/>
    <mesh position={[0,DOUGH_TOP,0]} scale={[0.17*(1+k*0.5),0.12*(1-k*0.55),0.15*(1+k*0.4)]} {...SK}><sphereGeometry args={[1,28,16,0,Math.PI*2,0,Math.PI/2]}/><M c="#f1e2c4" r={0.9}/></mesh>
    {/* めん棒 */}
    <mesh position={[0.4,DOUGH_TOP+0.025,0.05]} rotation={[0,0.3,Math.PI/2]} {...SK}><cylinderGeometry args={[0.025,0.025,0.42,14]}/><M c={MARKET.WOOD}/></mesh>
    {/* 粉の袋 */}
    <group position={[-0.42,DOUGH_TOP,-0.1]}>
      <RBox w={0.2} h={0.24} d={0.13} r={0.05} at={[0,0,0]} color={MARKET.WHITE} shadow={false} sink/>
      <mesh position={[0,0.225,0]} {...SK}><sphereGeometry args={[0.06,14,10,0,Math.PI*2,0,Math.PI/2]}/><M c="#fbf8f0" r={1}/></mesh>
    </group>
  </group>;};
// 屋台：4本柱にしま模様の屋根、台の上に品物の箱（色は cols）。goods 0〜1 で品物の量
export const MarketStall:React.FC<{at?:number[],rotY?:number,w?:number,cols?:[string,string],goods?:number,goodsColor?:string}>=({at=[0,0,0],rotY=0,w=1.8,cols=MARKET.AWN[1],goods=1,goodsColor=MARKET.ORANGE})=>{
  const D=1.0,TOP=0.85,H=2.1;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.05} d={D*1.1} at={[0,0,0]} h={H} o={0.28}/>
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><RBox key={i} w={0.06} h={z<0?H+0.25:H} d={0.06} r={0.015} at={[x*(w/2-0.04),0,z*(D/2-0.04)]} color={MARKET.WOOD2} shadow={false}/>)}
    <RBox w={w} h={0.7} d={D*0.85} r={0.02} at={[0,0.1,0.02]} color={MARKET.WOOD} shadow={false} sink/>
    <RBox w={w+0.04} h={0.05} d={D*0.9} r={0.015} at={[0,TOP-0.05,0.02]} color={MARKET.WOOD2} shadow={false} sink/>
    {/* 屋根：後ろが高い斜めのしま */}
    <group position={[0,H+0.25,-D/2]} rotation={[0.24,0,0]}>
      {Array.from({length:8},(_,i)=><RBox key={i} w={w/8+0.002} h={0.03} d={D+0.3} r={0.008} at={[-w/2+w/8*(i+0.5),0,(D+0.3)/2-0.05]} color={cols[i%2]} shadow={false} sink/>)}
      {Array.from({length:8},(_,i)=><RBox key={'v'+i} w={w/8*0.92} h={0.14} d={0.02} r={0.035} at={[-w/2+w/8*(i+0.5),-0.14,D+0.24]} color={cols[i%2]} shadow={false} sink/>)}
    </group>
    {/* 品物：浅い木箱に色の玉（果物・商品の代わり） */}
    {[-1,0,1].map(i=><group key={i} position={[i*w*0.3,TOP,0.05]}>
      <RBox w={w*0.26} h={0.1} d={0.4} r={0.015} at={[0,0,0]} color="#e2b98a" shadow={false} sink/>
      {Array.from({length:Math.round(6*goods)},(_,j)=><mesh key={j} position={[((j%3)-1)*w*0.07,0.12,(Math.floor(j/3)-0.5)*0.15]} {...SK}><sphereGeometry args={[0.055,14,10]}/><M c={i===0?goodsColor:i===1?MARKET.GREEN:MARKET.RED} r={0.5}/></mesh>)}
    </group>)}
  </group>;};
// 自販機：箱・明るい商品窓に缶の列・ボタン・取り出し口。lit で窓の明かり。sold 0〜1 で缶が減る
export const VendingMachine:React.FC<{at?:number[],rotY?:number,color?:string,lit?:number,sold?:number}>=({at=[0,0,0],rotY=0,color=MARKET.RED,lit=1,sold=0})=>{
  const W=1.0,D=0.75,H=1.85;const CAN=['#4f86c6','#f2c14e','#5fb36f','#d9483d','#f7f5f0','#f08a3c'];
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W*1.05} d={D*1.05} at={[0,0,0]} h={H} o={0.32}/>
    <RBox w={W} h={H} d={D} r={0.04} at={[0,0,0]} color={color} rough={0.45} shadow={false}/>
    <mesh position={[0.05-0.1,1.22,D/2+0.003]}><planeGeometry args={[0.72,0.95]}/><Glow c={new THREE.Color('#dfe6ee').lerp(new THREE.Color('#fff7e6'),lit).getStyle()} k={0.25*lit}/></mesh>
    {[0,1,2].map(r=>Array.from({length:5},(_,c)=>{const idx=r*5+c;if(idx<Math.round(sold*15))return null;return <group key={r+'_'+c} position={[-0.38+c*0.14,0.83+r*0.31,D/2+0.005]}>
      <mesh position={[0,0.075,0.03]} {...SK}><cylinderGeometry args={[0.035,0.035,0.15,14]}/><M c={CAN[(r*2+c)%CAN.length]} r={0.35} m={0.4}/></mesh>
      <RBox w={0.1} h={0.02} d={0.02} r={0.004} at={[0,-0.04,0.03]} color="#e8ecef" shadow={false} sink/>
    </group>;}))}
    {/* ボタンの列と、お金の口 */}
    <RBox w={0.16} h={0.95} d={0.03} r={0.02} at={[0.39,0.75,D/2]} color="#2f3238" shadow={false} sink/>
    {[0,1,2,3,4].map(i=><mesh key={i} position={[0.39,0.85+i*0.17,D/2+0.012]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.025,0.025,0.02,12]}/><M c={i%2?'#f2c14e':'#e8ecef'}/></mesh>)}
    <RBox w={0.62} h={0.24} d={0.05} r={0.02} at={[-0.1,0.18,D/2]} color="#2f3238" shadow={false} sink/>
  </group>;};
// レジ：台の上のレジ（画面・キー・お金の引き出し）。open 0〜1 で引き出しが出る
export const CashRegister:React.FC<{at?:number[],rotY?:number,open?:number,color?:string}>=({at=[0,0,0],rotY=0,open=0,color='#e8ecef'})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.45} d={0.45} at={[0,0,0]} h={0.3} o={0.3}/>
    <RBox w={0.42} h={0.1} d={0.4} r={0.02} at={[0,0,0]} color={MARKET.DARK} shadow={false}/>
    <RBox w={0.36} h={0.07} d={0.3} r={0.01} at={[0,0.015,0.05+open*0.2]} color={MARKET.IRON} shadow={false} sink/>
    {open>0.1&&[-1,0,1].map(i=><RBox key={i} w={0.08} h={0.02} d={0.12} r={0.004} at={[i*0.1,0.075,0.05+open*0.2]} color={i===0?'#8cc47a':'#c9b37a'} shadow={false} sink/>)}
    <mesh position={[0,0.1,0.02]} rotation={[-0.35,0,0]} {...SK}><boxGeometry args={[0.38,0.12,0.3]}/><M c={color} r={0.5}/></mesh>
    {Array.from({length:12},(_,i)=><RBox key={i} w={0.045} h={0.015} d={0.04} r={0.006} at={[-0.1+(i%4)*0.065,0.15+Math.floor(i/4)*-0.0+0.0,0.1-Math.floor(i/4)*0.07+0.0]} color={i%4===3?MARKET.RED:'#f7f5f0'} shadow={false} sink/>)}
    <RBox w={0.26} h={0.14} d={0.04} r={0.015} at={[0,0.2,-0.12]} color={MARKET.DARK} shadow={false} sink/>
    <mesh position={[0,0.27,-0.098]}><planeGeometry args={[0.22,0.1]}/><Glow c="#9fe0b0" k={0.3}/></mesh>
  </group>;

// =====================================================================
// 2) 物差し
// =====================================================================
// 段ボール箱の階段：n 段。左から右へ箱が高く積み上がる（数を大きさで見せる）。grow 0〜1 で右へ伸びる
// ratio は1段ごとに高さが何倍になるか（1 なら同じ高さずつ増える階段）
export const BoxStairs:React.FC<{at?:number[],rotY?:number,n?:number,step?:number,grow?:number,ratio?:number,base?:number}>=({at=[0,0,0],rotY=0,n=8,step=0.5,grow=1,ratio=1,base=0.22})=>{
  const hs=useMemo(()=>Array.from({length:n},(_,i)=>ratio===1?base*(i+1):base*Math.pow(ratio,i)),[n,ratio,base]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    {hs.map((h,i)=>{const k=clamp01(grow*n-i);if(k<=0)return null;const x=(i-(n-1)/2)*step;const BH=0.3;const cnt=ratio===1?i+1:Math.max(1,Math.round(h/BH));
      return <group key={i}>{Array.from({length:Math.max(1,Math.ceil(cnt*k))},(_,j)=><CardboardBox key={j} at={[x,j*BH,0]} rotY={(j%2?0.04:-0.03)} w={step*0.92} h={BH-0.004} d={0.42} shadow={j===0}/>)}</group>;})}
  </group>;};
// 天井と床の板：目盛りの柱2本の間に、上の板（金・天井＝今わかっている一番よい値）と下の板（青・床＝これ以上は無理の値）
// ceil・floor は 0〜1（柱の高さに対する位置）。w は板の幅。H は柱の高さ
export const BoundPlates:React.FC<{at?:number[],rotY?:number,ceil?:number,floor?:number,w?:number,H?:number}>=({at=[0,0,0],rotY=0,ceil=1,floor=0,w=1.6,H=2.2})=>{
  const B=0.12;const y=(v:number)=>B+clamp01(v)*(H-B-0.12);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w+0.5} d={0.7} at={[0,0,0]} h={H} o={0.28}/>
    <RBox w={w+0.5} h={B} d={0.6} r={0.03} at={[0,0,0]} color={MARKET.DARK} shadow={false}/>
    {[-1,1].map(q=><group key={q} position={[q*(w/2+0.12),B,0]}>
      <RBox w={0.08} h={H-B} d={0.08} r={0.02} at={[0,0,0]} color={MARKET.STEEL} shadow={false} sink/>
      {/* 目盛り（10本） */}
      {Array.from({length:11},(_,i)=><RBox key={i} w={i%5?0.06:0.1} h={0.012} d={0.012} r={0.004} at={[-q*0.06,(H-B-0.12)*i/10,0.03]} color={MARKET.DARK} shadow={false} sink/>)}
    </group>)}
    <RBox w={w} h={0.06} d={0.5} r={0.02} at={[0,y(ceil),0]} color={MARKET.GOLD} rough={0.35} shadow={false} sink/>
    <RBox w={w} h={0.06} d={0.5} r={0.02} at={[0,y(floor),0]} color={MARKET.BLUE} rough={0.45} shadow={false} sink/>
  </group>;};

// =====================================================================
// 3) 明かり
// =====================================================================
// たいまつ：木の柄の先に布を巻いた頭と炎。手に持たせるときは at を手の位置に（柄の下端が at）
export const Torch:React.FC<{at?:number[],rot?:number[],len?:number,t?:number,lit?:number}>=({at=[0,0,0],rot=[0,0,0],len=0.5,t=0,lit=1})=>
  <group position={at as any} rotation={rot as any}>
    <mesh position={[0,len/2,0]} {...SK}><cylinderGeometry args={[0.018,0.014,len,12]}/><M c={MARKET.WOOD2}/></mesh>
    <mesh position={[0,len+0.03,0]} {...SK}><cylinderGeometry args={[0.032,0.024,0.08,14]}/><M c="#7b6a55" r={0.9}/></mesh>
    {lit>0&&<Flame at={[0,len+0.07,0]} h={0.16*lit} t={t}/>}
  </group>;
// 光の道：地面に小さな灯り（石の台＋丸い光）を点々と並べた道。pts は道の通る点、k 0〜1 で手前から灯る
// gap を小さくした区間ほど光が詰まる（発明の間隔が縮む、のように使う）
export const LanternPath:React.FC<{at?:number[],pts?:number[][],n?:number,k?:number,t?:number,squeeze?:number}>=({at=[0,0,0],pts=[[-3,0,1],[-1,0,-0.5],[1,0,0.5],[3,0,-1]],n=24,k=1,t=0,squeeze=0})=>{
  const curve=useMemo(()=>new THREE.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],p[2]))),[JSON.stringify(pts)]);
  return <group position={at as any}>
    {Array.from({length:n},(_,i)=>{const u0=i/(n-1);const u=squeeze>0?Math.pow(u0,1+squeeze*1.5):u0;const p=curve.getPoint(u);const on=clamp01(k*n-i);
      return <group key={i} position={[p.x,p.y,p.z]}>
        <RBox w={0.12} h={0.04} d={0.12} r={0.02} at={[0,0,0]} color="#8f8a80" shadow={false}/>
        <mesh position={[0,0.09,0]} scale={0.6+0.4*on} {...FL}><sphereGeometry args={[0.05,14,10]}/><Glow c={on>0?MARKET.WARM:'#6d6a64'} k={0.55*on*(0.92+0.08*Math.sin(t*3+i))}/></mesh>
      </group>;})}
  </group>;};
// ろうそく1本（at は底の中心）と、3本立ての燭台
export const Candle:React.FC<{at?:number[],h?:number,t?:number,lit?:number,i?:number}>=({at=[0,0,0],h=0.18,t=0,lit=1,i=0})=>
  <group position={at as any}>
    <mesh position={[0,h/2,0]} {...SK}><cylinderGeometry args={[0.022,0.024,h,16]}/><M c="#f6efe0" r={0.8}/></mesh>
    <mesh position={[0,h+0.01,0]} {...SK}><cylinderGeometry args={[0.002,0.002,0.02,4]}/><M c="#2a2a2a"/></mesh>
    {lit>0&&<Flame at={[0,h+0.012,0]} h={0.06*lit} t={t} i={i}/>}
  </group>;
export const Candelabra:React.FC<{at?:number[],t?:number,lit?:number,s?:number}>=({at=[0,0,0],t=0,lit=1,s=1})=>
  <group position={at as any} scale={s}>
    <Shade w={0.2} d={0.2} at={[0,0,0]} h={0.3} round o={0.3}/>
    <mesh position={[0,0.015,0]} {...SK}><cylinderGeometry args={[0.07,0.08,0.03,20]}/><M c={MARKET.GOLD} r={0.3} m={0.6}/></mesh>
    <mesh position={[0,0.195,0]} {...SK}><cylinderGeometry args={[0.012,0.016,0.36,12]}/><M c={MARKET.GOLD} r={0.3} m={0.6}/></mesh>
    <mesh position={[0,0.37,0]} rotation={[0,0,Math.PI]} {...SK}><torusGeometry args={[0.1,0.01,8,24,Math.PI]}/><M c={MARKET.GOLD} r={0.3} m={0.6}/></mesh>
    {[-0.1,0,0.1].map((x,i)=><group key={i} position={[x,0.365,0]}>
      <mesh position={[0,0.008,0]} {...SK}><cylinderGeometry args={[0.03,0.022,0.02,14]}/><M c={MARKET.GOLD} r={0.3} m={0.6}/></mesh>
      <Candle at={[0,0.018,0]} h={0.13} t={t} lit={lit} i={i}/></group>)}
  </group>;
// 王の長い食卓：白い布の長机、皿がずらり（dishes 枚）、燭台、奥に背の高い王のいす
export const FEAST_TOP=0.76;
export const FeastTable:React.FC<{at?:number[],rotY?:number,len?:number,dishes?:number,t?:number}>=({at=[0,0,0],rotY=0,len=3.6,dishes=14,t=0})=>{
  const D=1.1;const FOOD=['#d9483d','#8cc47a','#f2c14e','#b06e2f','#f08a3c','#c9a7e0'];
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={len*1.03} d={D*1.1} at={[0,0,0]} h={0.8} o={0.3}/>
    <RBox w={len} h={FEAST_TOP} d={D} r={0.03} at={[0,0,0]} color={MARKET.WHITE} shadow={false}/>
    <RBox w={len+0.04} h={0.05} d={0.3} r={0.01} at={[0,FEAST_TOP-0.05+0.002,0]} color="#b3262e" shadow={false} sink/>
    {Array.from({length:dishes},(_,i)=>{const row=i%2;const col=Math.floor(i/2);const nc=Math.ceil(dishes/2);const x=(col-(nc-1)/2)*(len-0.4)/Math.max(1,nc-1);const z=(row?1:-1)*0.3;
      return <group key={i} position={[x,FEAST_TOP,z]}>
        <mesh position={[0,0.008,0]} {...SK}><cylinderGeometry args={[0.13,0.1,0.016,24]}/><M c="#f3f0ea" r={0.35}/></mesh>
        <mesh position={[0,0.016,0]} scale={[1,0.5,1]} {...SK}><sphereGeometry args={[0.07,16,10,0,Math.PI*2,0,Math.PI/2]}/><M c={FOOD[i%FOOD.length]} r={0.6}/></mesh>
      </group>;})}
    {[-1,0,1].map(q=><Candelabra key={q} at={[q*len*0.33,FEAST_TOP,0]} t={t} s={1.4}/>)}
    {/* 奥の端に王のいす */}
    <group position={[-len/2-0.45,0,0]} rotation={[0,Math.PI/2,0]}>
      <Shade w={0.6} d={0.6} at={[0,0,0]} h={1.5} o={0.3}/>
      <RBox w={0.6} h={0.5} d={0.55} r={0.03} at={[0,0,0]} color="#8a2a30" shadow={false}/>
      <RBox w={0.6} h={1.5} d={0.1} r={0.04} at={[0,0,-0.27]} color="#8a2a30" shadow={false} sink/>
      <RBox w={0.66} h={0.06} d={0.14} r={0.02} at={[0,1.5,-0.27]} color={MARKET.GOLD} shadow={false} sink/>
    </group>
  </group>;};

// =====================================================================
// 4) 小物
// =====================================================================
// 大きな鉛筆：六角の軸・削った木・芯・金具・消しゴム。寝かせて置く（at は底の中心、長さ len）
export const Pencil:React.FC<{at?:number[],rotY?:number,len?:number,color?:string,stand?:boolean}>=({at=[0,0,0],rotY=0,len=1.2,color=MARKET.YELLOW,stand=false})=>{
  const R=len*0.045;const BODY=len*0.72,TIP=len*0.16,FER=len*0.05,ER=len*0.07;
  const parts=<group>
    <mesh position={[0,ER+FER+BODY/2,0]} {...SK}><cylinderGeometry args={[R,R,BODY,6]}/><M c={color} r={0.5}/></mesh>
    <mesh position={[0,ER+FER+BODY+TIP/2,0]} {...SK}><cylinderGeometry args={[R*0.28,R*0.98,TIP,6]}/><M c="#e9c99a" r={0.8}/></mesh>
    <mesh position={[0,ER+FER+BODY+TIP+TIP*0.12,0]} {...SK}><coneGeometry args={[R*0.28,TIP*0.25,12]}/><M c="#3b3f4a" r={0.5}/></mesh>
    <mesh position={[0,ER+FER/2,0]} {...SK}><cylinderGeometry args={[R*1.02,R*1.02,FER,20]}/><M c={MARKET.STEEL} r={0.3} m={0.7}/></mesh>
    <mesh position={[0,ER/2,0]} {...SK}><cylinderGeometry args={[R,R,ER,20]}/><M c="#e98a8a" r={0.8}/></mesh>
  </group>;
  if(stand)return <group position={at as any} rotation={[0,rotY,0]}><Shade w={R*3} d={R*3} at={[0,0,0]} h={len} round o={0.3}/>{parts}</group>;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={len*1.05} d={R*3} at={[0,0,0]} h={R*2} o={0.3}/>
    <group position={[-len/2,R*0.87,0]} rotation={[0,0,-Math.PI/2]}><group rotation={[0,Math.PI/6,0]}>{parts}</group></group>
  </group>;};
// 金のレコード：金の円盤・溝の輪・中央のラベル。stand=true で斜めの台に立てる
export const RecordDisc:React.FC<{at?:number[],rotY?:number,r?:number,spin?:number,stand?:boolean}>=({at=[0,0,0],rotY=0,r=0.3,spin=0,stand=true})=>{
  const disc=<group rotation={[0,0,spin]}>
    <mesh rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[r,r,0.012,48]}/><M c={MARKET.GOLD} r={0.3} m={0.75}/></mesh>
    {[0.45,0.6,0.75,0.9].map(k=><mesh key={k} position={[0,0,0.0065]} {...SK}><ringGeometry args={[r*k-0.004,r*k,48]}/><M c="#b8932f" r={0.4} m={0.6}/></mesh>)}
    <mesh position={[0,0,0.007]} {...SK}><circleGeometry args={[r*0.3,32]}/><M c="#f3e3b0" r={0.6}/></mesh>
    <mesh position={[0,0,0.008]} {...SK}><circleGeometry args={[r*0.04,12]}/><M c={MARKET.DARK}/></mesh>
  </group>;
  if(!stand)return <group position={at as any} rotation={[0,rotY,0]}><Shade w={r*2} d={r*2} at={[0,0,0]} h={0.05} round o={0.3}/><group position={[0,0.006,0]} rotation={[-Math.PI/2,0,0]}>{disc}</group></group>;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={r*2} d={r*1.2} at={[0,0,0]} h={r*2} o={0.3}/>
    <RBox w={r*1.5} h={0.05} d={r*0.7} r={0.015} at={[0,0,0]} color={MARKET.WOOD2} shadow={false}/>
    <RBox w={r*1.2} h={0.04} d={0.05} r={0.01} at={[0,0.05,0.04]} color={MARKET.WOOD} shadow={false} sink/>
    <group position={[0,0.05+r*0.97,-0.04]} rotation={[-0.2,0,0]}>{disc}</group>
    <Strut a={[0,0.05,-r*0.3]} b={[0,0.05+r*1.1,-0.1]} r={0.01} color={MARKET.WOOD2}/>
  </group>;};
// クジラ（マッコウクジラ）：四角い大きな頭・細い下あご・胸びれ・尾びれ。swim で尾が上下する。宙（水中）に浮く印つき
// at は体の中心。len は全長（m）。実寸の16mだと画面に入らないので、他の物と並べるときは len を小さくしてよい
export const Whale:React.FC<{at?:number[],rotY?:number,len?:number,swim?:number,color?:string}>=({at=[0,0,0],rotY=0,len=4,swim=0,color='#4a5563'})=>{
  const L=len;const body=useMemo(()=>new THREE.LatheGeometry(Array.from({length:18},(_,i)=>{const u=i/17;const r=u<0.35?0.16+0.02*Math.sin(u*9):0.17*Math.pow(1-(u-0.35)/0.65,1.3)+0.015;return V2(Math.max(0.0001,i===0||i===17?0.0001:r),u);}),24),[]);
  const tail=Math.sin(swim)*0.25;const belly=new THREE.Color(color).lerp(new THREE.Color('#c9cfd6'),0.45).getStyle();
  return <group position={at as any} rotation={[0,rotY,0]} scale={L} userData={{float:1,allowSink:true}}>
    {/* 胴（頭は前・x+ 向き） */}
    <mesh geometry={body} rotation={[0,0,Math.PI/2]} position={[0.5,0,0]} scale={[1,1,0.92]} {...FL}><M c={color} r={0.55}/></mesh>
    {/* 頭のかたまり（四角っぽい） */}
    <mesh position={[0.32,0.01,0]} scale={[0.2,0.165,0.14]} {...FL}><sphereGeometry args={[1,28,20]}/><M c={color} r={0.55}/></mesh>
    {/* 下あご */}
    <mesh position={[0.3,-0.14,0]} rotation={[0,0,Math.PI/2-0.05]} {...FL}><capsuleGeometry args={[0.022,0.17,6,12]}/><M c={belly} r={0.6}/></mesh>
    {/* 目 */}
    {[-1,1].map(q=><mesh key={q} position={[0.25,-0.04,q*0.118]} {...FL}><sphereGeometry args={[0.012,10,8]}/><M c="#1e2228" r={0.3}/></mesh>)}
    {/* 胸びれ */}
    {[-1,1].map(q=><mesh key={'p'+q} position={[0.18,-0.1,q*0.12]} rotation={[q*0.6,0,-0.5]} scale={[0.08,0.012,0.035]} {...FL}><sphereGeometry args={[1,14,10]}/><M c={color} r={0.6}/></mesh>)}
    {/* 尾びれ（左右に広がる平たい形）。swim で上下 */}
    <group position={[-0.5,0,0]} rotation={[0,0,tail]}>
      {[-1,1].map(q=><mesh key={q} position={[-0.05,0,q*0.11]} rotation={[0,q*0.55,0]} scale={[0.08,0.014,0.15]} {...FL}><sphereGeometry args={[1,16,10]}/><M c={color} r={0.6}/></mesh>)}
    </group>
    {/* 背中のこぶ */}
    <mesh position={[-0.12,0.12,0]} scale={[0.05,0.03,0.03]} {...FL}><sphereGeometry args={[1,12,8]}/><M c={color} r={0.6}/></mesh>
  </group>;};
