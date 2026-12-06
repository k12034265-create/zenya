// AIの中身・人とAIの関係・仕事・リスクの部品キット（WorkKit）
// AIの中身：AIの玉と台・神経網の板・黒い箱・データの漏斗（AIは人やロボットの姿にしない。玉や箱で見せる）
// 人とAIの関係：握手・引き綱・操り板・仮面・契約書
// 仕事：事務の机の列・段ボール・箱を運ぶ人・履歴書の山・給料袋・掲示板・配達機
// リスク：危険の標識・ウイルス・クリップの山・砂の城・ひび割れた地面
// 火と爆発・つり合い：たき火・爆弾・爆発・シーソー
// 決まり（rules 11）: at は底の中心。影は形を決めた影（Shade）。角は丸める（RBox）。模様は面から3mm手前。半透明なし。文字は3Dに書かない。光は弱め
// 大きさは実寸（m）。人は TownKit の Person を s=PERSON_S（2.6）で並べる
import React,{useMemo,useEffect} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';
import {Strut,DesktopPC} from './InfraKit';
import {TOWN} from './TownKit';
import {Desk,OfficeChair} from './RoomKit';
import {Sitter,PERSON_S} from './LifeKit';

export const WORK={AI:'#8fc3e8',AI2:'#4f86c6',STAND:'#e9e6df',STAND2:'#c9c4ba',INK:'#2b2e34',BOX:'#c79a62',BOX2:'#a87b45',KRAFT:'#b98a55',PAPER:'#fbf8f1',CORK:'#c49a68',WOOD:'#a8743f',WOOD2:'#8f5f38',
  RED:'#d9483d',YELLOW:'#f2c14e',ORANGE:'#ef8a3a',GREEN:'#5fb36f',SAND:'#e2c48e',EARTH:'#c9a26e',STEEL:'#b9bfc7',IRON:'#6b727c',NOTE:['#f7e27a','#f5b7a8','#a9d8c4','#b9cdef','#f2f0e8']};
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const clamp01=(x:number)=>Math.max(0,Math.min(1,x));
const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
const V2=(x:number,y:number)=>new THREE.Vector2(x,y);
const texCache:{[k:string]:THREE.Texture}={};
const canvasTex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void)=>{
  if(texCache[key])return texCache[key];
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d')!;draw(g);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;texCache[key]=t;return t;};
const M:React.FC<{c:string,r?:number,m?:number,e?:number}>=({c,r=0.6,m=0,e=0})=><meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e?c:'#000000'} emissiveIntensity={e}/>;
const SK={userData:{allowSink:true}};
const FL={userData:{float:1,allowSink:true}};

// ひも・針金：点を通る管。pts は親の座標
export const Rope:React.FC<{pts:number[][],r?:number,color?:string,seg?:number}>=({pts,r=0.008,color=WORK.INK,seg=48})=>{
  const key=pts.map(p=>p.map(v=>v.toFixed(4)).join(',')).join(';');
  const g=useMemo(()=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],p[2]))),seg,r,8,false),[key,r,seg]);
  useEffect(()=>()=>g.dispose(),[g]);
  return <mesh geometry={g} {...SK}><M c={color} r={0.8}/></mesh>;};
// a から b へ、まん中が sag だけ下がる点の列
export const sagPts=(a:number[],b:number[],sag=0.2,n=12)=>Array.from({length:n+1},(_,i)=>{const u=i/n;return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-sag*4*u*(1-u),a[2]+(b[2]-a[2])*u];});

// =====================================================================
// 1) AIの中身
// =====================================================================
// AIの玉と台：台の上の受け皿に玉が乗る。玉のまわりを細い輪がゆっくり回る（輪は宙に浮く印つき）。think 0〜1 で少し明るく
export const AI_CORE_TOP=0.62;
export const AICore:React.FC<{at?:number[],rotY?:number,t?:number,stand?:boolean,r?:number,color?:string,think?:number,rings?:boolean}>=({at=[0,0,0],rotY=0,t=0,stand=true,r=0.26,color=WORK.AI,think=0,rings=true})=>{
  const B=stand?AI_CORE_TOP:0;const cup=r*0.55;const cy=B+0.05+Math.sqrt(r*r-cup*cup)-0.01;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={stand?0.9:r*2.2} d={stand?0.9:r*2.2} at={[0,0,0]} h={stand?0.9:r*2} round o={0.3}/>
    {stand&&<group>
      <mesh position={[0,0.04,0]}><cylinderGeometry args={[0.36,0.4,0.08,40]}/><M c={WORK.STAND} r={0.5}/></mesh>
      <mesh position={[0,0.08+(B-0.14)/2,0]} {...SK}><cylinderGeometry args={[0.13,0.17,B-0.14,32]}/><M c={WORK.STAND} r={0.5}/></mesh>
      <mesh position={[0,B-0.03,0]} {...SK}><cylinderGeometry args={[0.26,0.22,0.06,40]}/><M c={WORK.STAND2} r={0.5}/></mesh>
    </group>}
    {/* 受け皿 */}
    <mesh position={[0,B+0.025,0]} {...SK}><cylinderGeometry args={[cup,cup*0.8,0.05,32]}/><M c={WORK.IRON} r={0.4} m={0.3}/></mesh>
    {/* 玉 */}
    <mesh position={[0,cy,0]} {...SK}><sphereGeometry args={[r,48,32]}/><M c={color} r={0.25} e={0.1+0.15*think}/></mesh>
    {rings&&[0,1].map(i=><mesh key={i} position={[0,cy,0]} rotation={[Math.PI/2+(i?0.5:-0.4),t*(i?0.5:-0.35),0]} {...FL}><torusGeometry args={[r*1.22+i*0.04,0.008,8,64]}/><M c={WORK.AI2} r={0.4}/></mesh>)}
  </group>;};

// 神経網の板：台に立つ板の前に、点（丸）と線。t 0〜層の数 で左の層から順に明るくなる
export const NeuralNet:React.FC<{at?:number[],rotY?:number,layers?:number[],w?:number,h?:number,t?:number}>=({at=[0,0,0],rotY=0,layers=[3,5,5,2],w=1.3,h=0.8,t=-1})=>{
  const Y0=0.42,Z=0.03;const L=layers.length;const mx=Math.max(...layers);const R=0.035;
  const pos=layers.map((n,i)=>Array.from({length:n},(_,j)=>[-w/2+0.12+i*(w-0.24)/(L-1),Y0+h/2+(j-(n-1)/2)*(h-0.16)/(mx-1)]));
  const lit=(i:number)=>clamp01(t-i+1);
  const col=(k:number)=>new THREE.Color('#9fb3c8').lerp(new THREE.Color(WORK.YELLOW),k).getStyle();
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w+0.3} d={0.45} at={[0,0,0]} h={0.4} o={0.28}/>
    <RBox w={w*0.5} h={0.04} d={0.36} r={0.015} at={[0,0,0]} color={WORK.STAND2} shadow={false}/>
    <RBox w={0.08} h={Y0} d={0.06} r={0.015} at={[0,0.04,-0.02]} color={WORK.STAND2} shadow={false} sink/>
    <RBox w={w} h={h} d={0.04} r={0.02} at={[0,Y0,-0.02]} color="#2f3b4c" shadow={false}/>
    {pos.slice(0,-1).map((A,i)=>A.map((a,j)=>pos[i+1].map((b,m)=>{const k=Math.min(lit(i),lit(i+1));
      return <Strut key={i+'-'+j+'-'+m} a={[a[0],a[1],Z+0.004]} b={[b[0],b[1],Z+0.004]} r={0.004+0.002*k} color={col(k*0.85)} seg={6}/>;})))}
    {pos.map((A,i)=>A.map((a,j)=><mesh key={i+'n'+j} position={[a[0],a[1],Z]} {...SK}><sphereGeometry args={[R,20,14]}/><M c={col(lit(i))} r={0.4} e={0.12*lit(i)}/></mesh>))}
  </group>;};

// 黒い箱：中が見えない箱。open 0〜1 でふたが後ろへ開く（中も黒い）。cables で左右に線
export const BlackBox:React.FC<{at?:number[],rotY?:number,s?:number,open?:number,cables?:boolean}>=({at=[0,0,0],rotY=0,s=0.6,open=0,cables=true})=>{
  const H=s*0.82,LT=s*0.12;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={s*1.15} d={s*1.15} at={[0,0,0]} h={s} o={0.34}/>
    <RBox w={s} h={H} d={s} r={0.03} at={[0,0,0]} color="#1f2227" rough={0.5} shadow={false}/>
    <mesh position={[0,H+0.001,0]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><planeGeometry args={[s-0.06,s-0.06]}/><meshBasicMaterial color="#060708"/></mesh>
    <group position={[0,H,-s/2]} rotation={[-open*1.2,0,0]}><RBox w={s} h={LT} d={s} r={0.03} at={[0,0.002,s/2]} color="#26292f" rough={0.45} shadow={false} sink/></group>
    {cables&&[-1,1].map(q=><Rope key={q} pts={[[q*s/2-q*0.01,H*0.45,0],[q*(s/2+0.12),H*0.4,0.02],[q*(s/2+0.25),0.06,0.06],[q*(s/2+0.55),0.012,0.1]]} r={0.012} color={q<0?'#4f86c6':'#e0a43a'}/>)}
  </group>;};

// データの漏斗：三本足の大きな漏斗。上から小さな箱（データ）が落ちて吸いこまれ、下の箱にたまる。t で落ちる
export const DataFunnel:React.FC<{at?:number[],rotY?:number,t?:number,n?:number}>=({at=[0,0,0],rotY=0,t=0,n=10})=>{
  const BOT=0.62,TOP=1.12,RT=0.42,RN=0.05;
  const geo=useMemo(()=>new THREE.LatheGeometry([V2(RN,BOT-0.12),V2(RN,BOT),V2(RT*0.35,BOT+0.14),V2(RT,TOP),V2(RT+0.02,TOP+0.01)],40),[]);
  const CC=['#4f86c6','#5fb36f','#f2c14e','#d9483d','#8a6fc0'];
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={1.0} d={1.0} at={[0,0,0]} h={1.0} round o={0.28}/>
    <mesh geometry={geo} {...SK}><meshStandardMaterial color="#c3cad2" roughness={0.35} metalness={0.35} side={THREE.DoubleSide}/></mesh>
    {[0,1,2].map(i=>{const a=i/3*Math.PI*2+0.5;return <Strut key={i} a={[Math.cos(a)*0.5,0,Math.sin(a)*0.5]} b={[Math.cos(a)*(RT+0.005),TOP-0.01,Math.sin(a)*(RT+0.005)]} r={0.016} color={WORK.IRON}/>;})}
    <RBox w={0.36} h={0.3} d={0.36} r={0.03} at={[0,0,0]} color={WORK.AI2} shadow={false}/>
    <mesh position={[0,0.3+(BOT-0.42)/2,0]} {...SK}><cylinderGeometry args={[RN*0.8,RN*0.8,BOT-0.12-0.3+0.02,16]}/><M c="#c3cad2" r={0.35} m={0.35}/></mesh>
    {Array.from({length:n},(_,i)=>{const ph=((t*0.45+rnd(i*3))%1);const y=TOP+0.75-ph*0.9;if(y<TOP-0.12)return null;
      const sc=y<TOP?clamp01((y-(TOP-0.12))/0.12):1;const rr=(0.12+rnd(i*7)*0.2)*(y<TOP?sc:1);const a=rnd(i*11)*6.28;
      return <mesh key={i} position={[Math.cos(a)*rr,y,Math.sin(a)*rr]} rotation={[t*1.3+i,t+i*2,0]} scale={sc} {...FL}><boxGeometry args={[0.06,0.06,0.06]}/><M c={CC[i%5]} r={0.5}/></mesh>;})}
  </group>;};

// =====================================================================
// 2) 人とAIの関係
// =====================================================================
// 握手：左右から来た手が組み合う形。宙に浮く印つき（図として浮かべて使う）。at は手の中心
export const Handshake:React.FC<{at?:number[],rotY?:number,s?:number,skinL?:string,skinR?:string,sleeveL?:string,sleeveR?:string}>=({at=[0,1,0],rotY=0,s=1,skinL=TOWN.SKIN[0],skinR=TOWN.SKIN[2],sleeveL='#3f6aa0',sleeveR='#e6e2da'})=>{
  const side=(q:number,skin:string,sleeve:string)=><group>
    <mesh position={[q*0.197,-0.06,-q*0.01]} rotation={[0,0,Math.PI/2-q*0.5]} {...SK}><cylinderGeometry args={[0.042,0.05,0.2,20]}/><M c={sleeve} r={0.8}/></mesh>
    <mesh position={[q*0.102,-0.01,-q*0.01]} rotation={[0,0,Math.PI/2-q*0.5]} {...SK}><cylinderGeometry args={[0.044,0.044,0.02,20]}/><M c={WORK.PAPER}/></mesh>
    <RBox w={0.1} h={0.085} d={0.034} r={0.014} at={[q*0.045,-0.045,-q*0.016]} color={skin} rough={0.7} shadow={false} sink/>
    {[0,1,2,3].map(i=><mesh key={i} position={[-q*(0.02+i*0.002),0.026-i*0.021,-q*0.048]} rotation={[Math.PI/2,0,-q*0.15]} {...SK}><capsuleGeometry args={[0.0115,0.06-Math.abs(i-1.5)*0.006,6,10]}/><M c={skin} r={0.7}/></mesh>)}
    <mesh position={[q*0.01,0.042,q*0.008]} rotation={[0,0,Math.PI/2+q*0.25]} {...SK}><capsuleGeometry args={[0.012,0.05,6,10]}/><M c={skin} r={0.7}/></mesh>
  </group>;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s} userData={{float:1}}>{side(1,skinR,sleeveR)}{side(-1,skinL,sleeveL)}</group>;};

// 引き綱：a（持ち手の輪）から b（首輪）まで、まん中がたるむ綱。ring は首輪の半径（AIの玉にかけるなら玉の半径＋少し）
export const Leash:React.FC<{a:number[],b:number[],sag?:number,ring?:number,color?:string,ringRot?:number[]}>=({a,b,sag=0.25,ring=0.06,color=WORK.RED,ringRot=[Math.PI/2,0,0]})=>
  <group>
    <Rope pts={sagPts(a,[b[0],b[1],b[2]+ring],sag,16)} r={0.012} color={color}/>
    <mesh position={a as any} rotation={[0,0,0.3]} {...SK}><torusGeometry args={[0.045,0.012,8,24]}/><M c={color} r={0.6}/></mesh>
    <mesh position={b as any} rotation={ringRot as any} {...SK}><torusGeometry args={[ring,0.014,10,48]}/><M c={color} r={0.5}/></mesh>
  </group>;

// 操り板：十字の木の板から糸が下りる。to は糸の先（親の座標。人の頭・手など）。swing で板が少し傾く。宙に浮く印つき
export const PuppetBar:React.FC<{at?:number[],to?:number[][],swing?:number}>=({at=[0,2.4,0],to=[],swing=0})=>{
  const c=Math.cos(swing),s=Math.sin(swing);
  const tips=[[-0.26,0,0],[0.26,0,0],[0,0,-0.16],[0,0,0.16]].map(p=>[at[0]+p[0]*c,at[1]+p[0]*s,at[2]+p[2]]);
  return <group>
    <group position={at as any} rotation={[0,0,swing]} userData={{float:1}}>
      <RBox w={0.56} h={0.03} d={0.04} r={0.01} at={[0,-0.015,0]} color={WORK.WOOD} shadow={false} sink/>
      <RBox w={0.04} h={0.03} d={0.36} r={0.01} at={[0,0.012,0]} color={WORK.WOOD2} shadow={false} sink/>
    </group>
    {to.map((p,i)=><Strut key={i} a={tips[i%4]} b={p} r={0.0025} color="#f0ede6" seg={5}/>)}
  </group>;};

// 仮面：台の棒の先に、目の穴（濃い色の丸）と口の線がある白い仮面。frown で口が下がる
export const MaskStand:React.FC<{at?:number[],rotY?:number,color?:string,frown?:boolean,h?:number}>=({at=[0,0,0],rotY=0,color='#f4f1ea',frown=false,h=1.0})=>{
  const ink=new THREE.Color(color).getHSL({h:0,s:0,l:0}).l<0.4?'#e9e4da':'#1c2230';
  const R=0.16,ky=1.25,kz=0.5;const zs=(x:number,y:number)=>R*kz*Math.sqrt(Math.max(0,1-(x/R)**2-(y/(R*ky))**2));
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.3} d={0.3} at={[0,0,0]} h={0.3} round o={0.3}/>
    <mesh position={[0,0.02,0]}><cylinderGeometry args={[0.12,0.14,0.04,32]}/><M c={WORK.INK} r={0.5}/></mesh>
    <Strut a={[0,0.03,0]} b={[0,h-R*ky+0.03,0.016]} r={0.014} color={WORK.INK}/>
    <group position={[0,h,0]}>
      <mesh scale={[1,ky,kz]} {...SK}><sphereGeometry args={[R,40,28,0,Math.PI]}/><meshStandardMaterial color={color} roughness={0.35} side={THREE.DoubleSide}/></mesh>
      {[-1,1].map(q=><mesh key={q} position={[q*0.06,0.04,zs(q*0.06,0.04)+0.004]} rotation={[-0.2,q*0.4,0]} scale={[1,0.62,1]}><circleGeometry args={[0.03,24]}/><meshBasicMaterial color={ink}/></mesh>)}
      <mesh position={[0,frown?-0.11:-0.045,zs(0,-0.08)+0.004]} rotation={[0,0,frown?0.2*Math.PI:1.2*Math.PI]} {...SK}><torusGeometry args={[0.055,0.007,6,24,Math.PI*0.6]}/><meshBasicMaterial color={ink}/></mesh>
    </group>
  </group>;};

// 契約書：平らに置いた紙。行は灰色の線（文字なし）。signed 0〜1 で署名の線が伸びる、seal で赤い印
export const Contract:React.FC<{at?:number[],rotY?:number,signed?:number,seal?:boolean}>=({at=[0,0,0],rotY=0,signed=0,seal=false})=>{
  const st=Math.round(clamp01(signed)*12);
  const tex=canvasTex('contract'+st+(seal?'s':''),256,362,g=>{g.fillStyle=WORK.PAPER;g.fillRect(0,0,256,362);
    g.fillStyle='#8a929c';g.fillRect(60,26,136,10);
    for(let i=0;i<14;i++){const w=i%5===4?120:190-((i*37)%40);g.fillStyle='#b7bdc4';g.fillRect(30,62+i*16,w,5);}
    g.strokeStyle='#8a929c';g.lineWidth=2;g.beginPath();g.moveTo(130,318);g.lineTo(230,318);g.stroke();
    if(st>0){g.strokeStyle='#1f3b6e';g.lineWidth=3;g.lineCap='round';g.beginPath();for(let k=0;k<=st*8;k++){const u=k/96;const x=136+u*88,y=306-Math.sin(u*Math.PI*7)*8*(1-u*0.4)-u*4;k?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();}
    if(seal){g.strokeStyle='#d0352c';g.lineWidth=4;g.beginPath();g.arc(206,284,15,0,Math.PI*2);g.stroke();g.fillStyle='#d0352c';g.fillRect(199,277,14,4);g.fillRect(204,272,4,24);}});
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.24} d={0.32} at={[0,0,0]} h={0.03} o={0.25}/>
    <mesh position={[0,0.0015,0]}><boxGeometry args={[0.21,0.003,0.297]}/><M c={WORK.PAPER} r={0.95}/></mesh>
    <mesh position={[0,0.006,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.205,0.29]}/><meshStandardMaterial map={tex} roughness={0.95}/></mesh>
  </group>;};

// =====================================================================
// 3) 仕事
// =====================================================================
// 事務の机の列：仕切りの板・机・画面・事務いす・座って働く人。empty の番号の席は空き
export const OfficeRow:React.FC<{at?:number[],rotY?:number,n?:number,gap?:number,empty?:number[],seed?:number,people?:boolean}>=({at=[0,0,0],rotY=0,n=3,gap=1.3,empty=[],seed=0,people=true})=>{
  const SEAT=0.505; // 事務いすの座面の上（0.51）より5mm沈める
  return <group position={at as any} rotation={[0,rotY,0]}>
    <RBox w={gap*n+0.06} h={1.22} d={0.05} r={0.015} at={[0,0,-0.45]} color="#8ea3b8"/>
    {Array.from({length:n+1},(_,i)=><RBox key={'p'+i} w={0.05} h={1.22} d={0.86} r={0.015} at={[(i-n/2)*gap,0,-0.02]} color="#8ea3b8" shadow={false}/>)}
    {Array.from({length:n},(_,i)=>{const x=(i-(n-1)/2)*gap;const on=!empty.includes(i);
      return <group key={i} position={[x,0,0]}>
        <Desk w={gap-0.12} d={0.78}/>
        <DesktopPC at={[0,0.79,-0.18]} tower={false} on={on?1:0} accent={['#4f9be0','#6fc28c','#e0a43a'][(i+seed)%3]}/>
        <OfficeChair at={[0,0,0.62]} rotY={Math.PI}/>
        {people&&on&&<Sitter at={[0,SEAT,0.6]} rotY={Math.PI} arm={1} s={PERSON_S} cloth={TOWN.CLOTH[(i*2+seed)%TOWN.CLOTH.length]} hair={TOWN.HAIR[(i+seed)%TOWN.HAIR.length]} skin={TOWN.SKIN[(i+seed*3)%TOWN.SKIN.length]}/>}
      </group>;})}
  </group>;};

// 段ボール：茶色の箱。open 0〜1 でふた（4枚）が外へ開く。閉じているときはテープ
export const CardboardBox:React.FC<{at?:number[],rotY?:number,w?:number,h?:number,d?:number,open?:number,shadow?:boolean}>=({at=[0,0,0],rotY=0,w=0.42,h=0.3,d=0.32,open=0,shadow=true})=>{
  const T=0.008;const a=open*2.0;
  return <group position={at as any} rotation={[0,rotY,0]}>
    {shadow&&<Shade w={w*1.1} d={d*1.1} at={[0,0,0]} h={h} o={0.32}/>}
    <mesh position={[0,T/2,0]}><boxGeometry args={[w,T,d]}/><M c={WORK.BOX2} r={0.9}/></mesh>
    {[-1,1].map(q=><mesh key={'x'+q} position={[q*(w/2-T/2),h/2,0]} {...SK}><boxGeometry args={[T,h,d]}/><M c={WORK.BOX} r={0.9}/></mesh>)}
    {[-1,1].map(q=><mesh key={'z'+q} position={[0,h/2,q*(d/2-T/2)]} {...SK}><boxGeometry args={[w-2*T+0.002,h,T]}/><M c={WORK.BOX} r={0.9}/></mesh>)}
    {open>0.02&&<mesh position={[0,T+0.001,0]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><planeGeometry args={[w-2*T,d-2*T]}/><M c="#8a6436" r={0.9}/></mesh>}
    {[-1,1].map(q=><group key={'fx'+q} position={[q*w/2,h,0]} rotation={[0,0,-q*a*0.95]}><mesh position={[-q*(w/4),T/2,0]} {...SK}><boxGeometry args={[w/2-0.004,T,d-0.006]}/><M c="#bd9058" r={0.9}/></mesh></group>)}
    {[-1,1].map(q=><group key={'fz'+q} position={[0,h+T,q*d/2]} rotation={[q*a,0,0]}><mesh position={[0,T/2,-q*(d/4)]} {...SK}><boxGeometry args={[w-0.006,T,d/2-0.004]}/><M c={WORK.BOX} r={0.9}/></mesh></group>)}
    {open<0.02&&<mesh position={[0,h+2*T+0.0015,0]} {...SK}><boxGeometry args={[0.06,0.003,d+0.004]}/><M c="#d9c79e" r={0.5}/></mesh>}
  </group>;};

// 箱を運ぶ人：TownKit の Person と同じ姿で、両腕を前に出して段ボールを抱える。walk で歩く
export const BoxCarrier:React.FC<{at?:number[],rotY?:number,s?:number,cloth?:string,pants?:string,skin?:string,hair?:string,walk?:number}>=({at=[0,0,0],rotY=0,s=PERSON_S,cloth=TOWN.CLOTH[2],pants='#3b4252',skin=TOWN.SKIN[0],hair=TOWN.HAIR[0],walk=0})=>{
  const sw=Math.sin(walk)*0.4;const LEG=0.24,BODY=0.22,HEAD=0.085;const bob=Math.abs(Math.sin(walk))*0.004;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.24} d={0.24} at={[0,0,0.03]} h={0.5} round o={0.34}/>
    {[-1,1].map(q=><group key={q} position={[q*0.042,LEG,0]} rotation={[q*sw,0,0]}>
      <mesh position={[0,-LEG/2+0.015,0]} {...SK}><capsuleGeometry args={[0.03,LEG-0.07,6,12]}/><M c={pants} r={0.8}/></mesh>
      <RBox w={0.06} h={0.035} d={0.1} r={0.015} at={[0,-LEG,0.015]} color="#2b2e34" shadow={false} sink/>
    </group>)}
    <group position={[0,bob,0]}>
      <mesh position={[0,LEG+BODY/2,0]} {...SK}><capsuleGeometry args={[0.07,BODY-0.08,8,16]}/><M c={cloth} r={0.75}/></mesh>
      {[-1,1].map(q=><group key={q} position={[q*0.088,LEG+BODY-0.02,0]} rotation={[-1.0,0,0]}>
        <mesh position={[0,-0.085,0]} {...SK}><capsuleGeometry args={[0.024,0.13,6,10]}/><M c={cloth} r={0.75}/></mesh>
        <mesh position={[0,-0.17,0]} {...SK}><sphereGeometry args={[0.026,12,10]}/><M c={skin} r={0.7}/></mesh>
      </group>)}
      <CardboardBox at={[0,0.29,0.145]} w={0.15} h={0.12} d={0.12} shadow={false}/>
      <mesh position={[0,LEG+BODY+0.02,0]} {...SK}><cylinderGeometry args={[0.025,0.028,0.04,10]}/><M c={skin}/></mesh>
      <mesh position={[0,LEG+BODY+0.03+HEAD,0]} {...SK}><sphereGeometry args={[HEAD,24,18]}/><M c={skin} r={0.7}/></mesh>
      <mesh position={[0,LEG+BODY+0.03+HEAD+0.008,-0.006]} rotation={[-0.25,0,0]} {...SK}><sphereGeometry args={[HEAD*1.06,24,14,0,Math.PI*2,0,Math.PI*0.52]}/><M c={hair} r={0.85}/></mesh>
    </group>
  </group>;};

// 履歴書の山：写真の四角と行の線がある紙を、少しずつずらして重ねる
const resumeTex=()=>canvasTex('resume',200,282,g=>{g.fillStyle=WORK.PAPER;g.fillRect(0,0,200,282);g.fillStyle='#8a929c';g.fillRect(20,20,90,9);
  g.fillStyle='#c9d3de';g.fillRect(138,18,44,56);g.fillStyle='#9fb0c2';g.beginPath();g.arc(160,40,10,0,Math.PI*2);g.fill();g.fillRect(146,54,28,20);
  for(let i=0;i<13;i++){g.fillStyle=i%4===0?'#9aa2ab':'#c3c8ce';g.fillRect(20,90+i*14,i%4===0?70:150-((i*29)%40),4);}
  g.strokeStyle='#c3c8ce';g.lineWidth=1;g.strokeRect(14,84,172,186);});
export const ResumePile:React.FC<{at?:number[],rotY?:number,n?:number,seed?:number,spread?:number}>=({at=[0,0,0],rotY=0,n=8,seed=0,spread=1})=>{
  const T=0.003;const tex=resumeTex();
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.27} d={0.34} at={[0,0,0]} h={0.04} o={0.28}/>
    {Array.from({length:n},(_,i)=>{const dx=(rnd(seed*5+i)-0.5)*0.05*spread,dz=(rnd(seed*9+i*3)-0.5)*0.05*spread,r=(rnd(seed+i*7)-0.5)*0.4*spread;
      return <mesh key={i} position={[dx,T*(i+0.5),dz]} rotation={[0,r,0]} {...SK}><boxGeometry args={[0.21,T,0.297]}/>
        {[0,1,2,3,4,5].map(f=>f===2?<meshStandardMaterial key={f} attach={`material-${f}`} map={tex} roughness={0.95}/>:<meshStandardMaterial key={f} attach={`material-${f}`} color={WORK.PAPER} roughness={0.95}/>)}</mesh>;})}
  </group>;};

// 給料袋：茶色の封筒の口から、お札が out だけ出る。平らに置く
export const PayEnvelope:React.FC<{at?:number[],rotY?:number,out?:number}>=({at=[0,0,0],rotY=0,out=0.4})=>{
  const W=0.12,D=0.235,T=0.008;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W*1.2} d={D*1.3} at={[0,0,0]} h={0.03} o={0.26}/>
    <mesh position={[0,0.004,-D/2+0.09-out*0.08]} {...SK}><boxGeometry args={[0.076,0.005,0.16]}/><M c="#d9cfb0" r={0.9}/></mesh>
    <RBox w={W} h={T} d={D} r={0.003} at={[0,0,0.02]} color={WORK.KRAFT} rough={0.9} shadow={false} sink/>
    <mesh position={[0,T+0.003,D/2-0.02]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[W*0.6,0.03]}/><M c="#a57a48" r={0.9}/></mesh>
  </group>;};

// 掲示板：脚つきのコルクの板。色とりどりの紙をピンで留め、strings 本の赤い糸でピンどうしを結ぶ。shown で紙が順に増える、hi の紙は赤い縁
export const NoticeBoard:React.FC<{at?:number[],rotY?:number,w?:number,h?:number,n?:number,strings?:number,shown?:number,hi?:number,seed?:number}>=({at=[0,0,0],rotY=0,w=1.5,h=1.0,n=9,strings=5,shown=99,hi=-1,seed=1})=>{
  const Y=0.75,FZ=0.03;
  const lines=canvasTex('notelines',64,80,g=>{g.fillStyle='#ffffff';g.fillRect(0,0,64,80);g.fillStyle='rgba(0,0,0,0.22)';for(let i=0;i<5;i++)g.fillRect(8,14+i*12,i===4?28:48,4);});
  const cols=Math.ceil(Math.sqrt(n*w/h));const rows=Math.ceil(n/cols);
  const notes=Array.from({length:n},(_,i)=>{const c=i%cols,r=Math.floor(i/cols);const cw=(w-0.16)/cols,rh=(h-0.16)/rows;
    return {x:-w/2+0.08+cw*(c+0.5)+(rnd(seed*3+i)-0.5)*cw*0.3,y:Y+h-0.08-rh*(r+0.5)+(rnd(seed*5+i)-0.5)*rh*0.25,rot:(rnd(seed*7+i)-0.5)*0.25,
      nw:Math.min(cw*0.7,0.2)*(0.85+rnd(seed+i)*0.3),nh:Math.min(rh*0.75,0.24)*(0.85+rnd(seed*11+i)*0.3),col:WORK.NOTE[Math.floor(rnd(seed*13+i)*5)]};});
  const pin=(nt:any)=>[nt.x,nt.y+nt.nh/2-0.025,FZ+0.012];
  const vis=(i:number)=>clamp01(shown-i);
  const links=Array.from({length:strings},(_,k)=>[Math.floor(rnd(seed*17+k)*n),Math.floor(rnd(seed*19+k*3)*n)]).filter(([a,b])=>a!==b);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*0.9} d={0.5} at={[0,0,0]} h={0.5} o={0.26}/>
    {[-1,1].map(q=><group key={q}><RBox w={0.06} h={Y+0.1} d={0.05} r={0.012} at={[q*(w/2-0.15),0,-0.02]} color={WORK.WOOD2} shadow={false} sink/>
      <RBox w={0.08} h={0.04} d={0.42} r={0.012} at={[q*(w/2-0.15),0,-0.02]} color={WORK.WOOD2} shadow={false}/></group>)}
    <RBox w={w} h={h} d={0.04} r={0.012} at={[0,Y,0]} color={WORK.WOOD} shadow={false}/>
    <mesh position={[0,Y+h/2,0.021]}><planeGeometry args={[w-0.07,h-0.07]}/><meshStandardMaterial map={canvasTex('cork',128,96,g=>{g.fillStyle=WORK.CORK;g.fillRect(0,0,128,96);for(let i=0;i<900;i++){g.fillStyle=rnd(i)>0.5?'rgba(120,80,40,0.25)':'rgba(255,230,190,0.25)';g.fillRect(rnd(i*3)*128,rnd(i*7)*96,1.5,1.5);}})} roughness={0.95}/></mesh>
    {notes.map((nt,i)=>{const v=vis(i);if(v<=0)return null;const sc=0.6+0.4*v;return <group key={i} position={[nt.x,nt.y,FZ]} rotation={[0,0,nt.rot]} scale={[sc,sc,1]}>
      {i===hi&&<mesh position={[0,0,-0.0045]}><planeGeometry args={[nt.nw+0.025,nt.nh+0.025]}/><M c={WORK.RED} r={0.8}/></mesh>}
      <mesh><planeGeometry args={[nt.nw,nt.nh]}/><meshStandardMaterial map={lines} color={nt.col} roughness={0.9}/></mesh>
      <mesh position={[0,nt.nh/2-0.025,0.008]}><sphereGeometry args={[0.012,12,10]}/><M c={['#d9483d','#4f86c6','#5fb36f'][i%3]} r={0.4}/></mesh>
    </group>;})}
    {links.map(([a,b],k)=>vis(a)>=1&&vis(b)>=1?<Strut key={'s'+k} a={pin(notes[a])} b={pin(notes[b])} r={0.003} color="#c8302a" seg={5}/>:null)}
  </group>;};

// 配達機：6つの車輪の白い箱（人やロボットの姿ではない）。dist で車輪が回る。後ろに旗の棒
export const DeliveryBot:React.FC<{at?:number[],rotY?:number,dist?:number,lid?:number}>=({at=[0,0,0],rotY=0,dist=0,lid=0})=>{
  const W=0.5,H=0.42,D=0.68,WR=0.085,B=0.11;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W*1.25} d={D*1.15} at={[0,0,0]} h={0.5} o={0.32}/>
    {[-1,1].map(q=>[-0.24,0,0.24].map(z=><group key={q+'_'+z} position={[q*(W/2+0.02),WR,z]} rotation={[dist/WR,0,0]}>
      <mesh rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[WR,WR,0.05,22]}/><M c="#2b2e34" r={0.8}/></mesh>
      <mesh position={[q*0.027,0,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[WR*0.45,WR*0.45,0.006,16]}/><M c={WORK.STEEL} r={0.4}/></mesh>
      <mesh position={[q*0.031,WR*0.25,0]}><boxGeometry args={[0.004,0.02,0.02]}/><M c={WORK.IRON}/></mesh>
    </group>))}
    <RBox w={W} h={0.06} d={D-0.04} r={0.02} at={[0,B-0.02,0]} color="#3a3f48" shadow={false} sink/>
    <RBox w={W} h={H-0.08} d={D} r={0.05} at={[0,B+0.03,0]} color="#f2f0ea" shadow={false}/>
    <group position={[0,B+H-0.05,-D/2+0.02]} rotation={[-lid*1.1,0,0]}><RBox w={W-0.02} h={0.08} d={D-0.04} r={0.04} at={[0,0,D/2-0.02]} color="#e8e5de" shadow={false} sink/></group>
    <mesh position={[0,B+0.22,D/2+0.003]}><planeGeometry args={[W*0.7,0.06]}/><M c="#2b2f36" r={0.3}/></mesh>
    <mesh position={[0,B+0.22,D/2+0.007]}><planeGeometry args={[0.05,0.025]}/><meshBasicMaterial color="#7fd0f0"/></mesh>
    <Strut a={[W/2-0.06,B+H-0.02,-D/2+0.08]} b={[W/2-0.06,B+H+0.55,-D/2+0.08]} r={0.008} color={WORK.IRON}/>
    <mesh position={[W/2-0.06,B+H+0.5,-D/2+0.08-0.07]} {...SK}><boxGeometry args={[0.006,0.08,0.14]}/><M c={WORK.ORANGE} r={0.7}/></mesh>
  </group>;};

// =====================================================================
// 4) リスク
// =====================================================================
// 危険の標識：kind='warn' 黄色い三角に「！」の形、'stop' 赤い丸に白い横棒（進入禁止の形）。文字は使わない
export const HazardSign:React.FC<{at?:number[],rotY?:number,kind?:'warn'|'stop',h?:number,s?:number}>=({at=[0,0,0],rotY=0,kind='warn',h=1.15,s=1})=>{
  const R=0.32*s;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.4} d={0.4} at={[0,0,0]} h={0.5} round o={0.3}/>
    <mesh position={[0,0.025,0]}><cylinderGeometry args={[0.14,0.16,0.05,24]}/><M c={WORK.IRON} r={0.5}/></mesh>
    <Strut a={[0,0.04,0]} b={[0,h+R*0.6,-0.025]} r={0.022} color={WORK.STEEL}/>
    <group position={[0,h+R*0.3,0]}>
      {kind==='warn'?<group>
        <mesh rotation={[Math.PI/2,0,0]} position={[0,0,0]}><cylinderGeometry args={[R,R,0.02,3]}/><M c="#2b2e34" r={0.5}/></mesh>
        <mesh rotation={[Math.PI/2,0,0]} position={[0,-R*0.04,0.004]}><cylinderGeometry args={[R*0.8,R*0.8,0.02,3]}/><M c={WORK.YELLOW} r={0.5}/></mesh>
        <mesh position={[0,R*0.04,0.017]} {...SK}><capsuleGeometry args={[R*0.065,R*0.32,6,10]}/><M c="#2b2e34" r={0.5}/></mesh>
        <mesh position={[0,-R*0.34,0.015]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[R*0.075,R*0.075,0.006,16]}/><M c="#2b2e34" r={0.5}/></mesh>
      </group>:<group>
        <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[R*0.9,R*0.9,0.02,40]}/><M c={WORK.RED} r={0.5}/></mesh>
        <RBox w={R*1.2} h={R*0.3} d={0.006} r={0.004} at={[0,-R*0.15,0.012]} color="#ffffff" rough={0.5} shadow={false} sink/>
      </group>}
    </group>
  </group>;};

// ウイルス：丸い体に、先が丸い突起。宙に浮く印つき。t でゆっくり回る
export const Virus:React.FC<{at?:number[],r?:number,t?:number,color?:string,tip?:string}>=({at=[0,1,0],r=0.15,t=0,color='#d9645a',tip=WORK.YELLOW})=>{
  const N=26;const dirs=useMemo(()=>Array.from({length:N},(_,i)=>{const y=1-2*(i+0.5)/N,rr=Math.sqrt(1-y*y),a=i*2.39996;return V(Math.cos(a)*rr,y,Math.sin(a)*rr);}),[]);
  return <group position={at as any} rotation={[t*0.3,t*0.5,0]} userData={{float:1}}>
    <mesh {...SK}><sphereGeometry args={[r,40,28]}/><M c={color} r={0.55}/></mesh>
    {dirs.map((d,i)=>{const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d);const L=r*0.32;
      return <group key={i} quaternion={q}><mesh position={[0,r+L/2-0.005,0]} {...SK}><cylinderGeometry args={[r*0.05,r*0.07,L,8]}/><M c={color} r={0.55}/></mesh>
        <mesh position={[0,r+L,0]} {...SK}><sphereGeometry args={[r*0.1,12,10]}/><M c={tip} r={0.5}/></mesh></group>;})}
  </group>;};

// クリップ：本物の大きさ（長さ約3.3cm）×s。ClipPile は山に積んだたくさんのクリップ
const clipGeo=(()=>{let g:THREE.TubeGeometry|null=null;return ()=>{if(g)return g;
  const P:THREE.Vector3[]=[];const line=(a:number[],b:number[])=>{for(let i=0;i<=6;i++){const u=i/6;P.push(V(a[0]+(b[0]-a[0])*u,0,a[1]+(b[1]-a[1])*u));}};
  const arc=(cx:number,cz:number,r:number,a0:number,a1:number)=>{for(let i=1;i<=12;i++){const a=a0+(a1-a0)*i/12;P.push(V(cx+Math.cos(a)*r,0,cz+Math.sin(a)*r));}};
  line([-0.5,0.12],[0.8,0.12]);arc(0.8,0,0.12,Math.PI/2,-Math.PI/2);line([0.8,-0.12],[-1.0,-0.12]);arc(-1.0,0.06,0.18,-Math.PI/2,-Math.PI*1.5);line([-1.0,0.24],[1.05,0.24]);arc(1.05,0.03,0.21,Math.PI/2,-Math.PI/2);line([1.05,-0.18],[0.0,-0.18]);
  const uniq=P.filter((p,i)=>i===0||p.distanceTo(P[i-1])>1e-4);
  g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(uniq,false,'catmullrom',0.1),220,0.022,6,false);g.scale(0.0148,0.0148,0.0148);return g;};})();
export const Paperclip:React.FC<{at?:number[],rot?:number[],s?:number,color?:string}>=({at=[0,0,0],rot=[0,0,0],s=1,color='#c3c8cf'})=>
  <mesh geometry={clipGeo()} position={[at[0],at[1]+0.00033*s,at[2]]} rotation={rot as any} scale={s} {...SK}><M c={color} r={0.3} m={0.6}/></mesh>;
export const ClipPile:React.FC<{at?:number[],r?:number,h?:number,n?:number,s?:number,seed?:number}>=({at=[0,0,0],r=0.35,h=0.18,n=220,s=4.5,seed=0})=>{
  const C=['#c3c8cf','#c3c8cf','#c3c8cf','#d9483d','#4f86c6','#f2c14e','#5fb36f'];
  const items=useMemo(()=>Array.from({length:n},(_,i)=>{const rr=r*Math.sqrt(rnd(seed+i*3)),a=rnd(seed+i*7)*6.28;const top=h*(1-(rr/r)**2);
    return {p:[Math.cos(a)*rr,top*(0.82+0.18*rnd(i*13+seed)),Math.sin(a)*rr],rot:[(rnd(i*5)-0.5)*1.2,rnd(i*11)*6.28,(rnd(i*17)-0.5)*1.2],c:C[Math.floor(rnd(i*19+seed)*C.length)]};}),[n,r,h,seed]);
  return <group position={at as any}>
    <Shade w={r*2.3} d={r*2.3} at={[0,0,0]} h={h} round o={0.3}/>
    <mesh position={[0,0,0]} scale={[r*0.92,h*0.8,r*0.92]} {...SK}><sphereGeometry args={[1,32,16,0,Math.PI*2,0,Math.PI/2]}/><M c="#8f959c" r={0.6} m={0.3}/></mesh>
    {items.map((it,i)=><Paperclip key={i} at={it.p} rot={it.rot} s={s} color={it.c}/>)}
  </group>;};

// 砂の城：砂の土台・まん中の塔・四すみの塔（上にぎざぎざ）・小さな旗。wash 0〜1 で波にくずれて低く広がる
export const SandCastle:React.FC<{at?:number[],rotY?:number,s?:number,wash?:number}>=({at=[0,0,0],rotY=0,s=1,wash=0})=>{
  const tex=canvasTex('sand',128,128,g=>{g.fillStyle=WORK.SAND;g.fillRect(0,0,128,128);for(let i=0;i<1400;i++){g.fillStyle=rnd(i)>0.5?'rgba(150,110,60,0.22)':'rgba(255,245,220,0.3)';g.fillRect(rnd(i*3)*128,rnd(i*7)*128,1.2,1.2);}});
  const SM=(p:any)=><meshStandardMaterial map={tex} roughness={0.95} {...p}/>;
  const k=1-wash*0.85;const spread=1+wash*0.5;
  const tower=(x:number,z:number,r:number,hh:number,key:string)=>{const H=hh*k;return <group key={key} position={[x*spread,0.06*k,z*spread]}>
    <mesh position={[0,H/2,0]} scale={[1+wash*0.4,1,1+wash*0.4]} {...SK}><cylinderGeometry args={[r*0.85,r,H,24]}/><SM/></mesh>
    {wash<0.6&&Array.from({length:8},(_,i)=>{const a=i/8*Math.PI*2;return <mesh key={i} position={[Math.cos(a)*r*0.75,H+0.012*(1-wash),Math.sin(a)*r*0.75]} rotation={[0,-a,0]} {...SK}><boxGeometry args={[0.03,0.028*(1-wash),r*0.35]}/><SM/></mesh>;})}
  </group>;};
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.8*spread} d={0.8*spread} at={[0,0,0]} h={0.3} round o={0.25}/>
    <mesh scale={[0.42*spread,0.08*k+0.02,0.42*spread]} {...SK}><sphereGeometry args={[1,40,16,0,Math.PI*2,0,Math.PI/2]}/><SM/></mesh>
    {tower(0,0,0.11,0.24,'c')}
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=>tower(x*0.2,z*0.2,0.065,0.15,'t'+i))}
    {[[-1,0],[1,0],[0,-1],[0,1]].map(([x,z],i)=><mesh key={'w'+i} position={[x*0.2*spread*0.5+(z?0:0),0.06*k+0.04*k,z*0.2*spread*0.5]} rotation={[0,x?Math.PI/2:0,0]} {...SK}><boxGeometry args={[0.24*spread,0.08*k,0.05]}/><SM/></mesh>)}
    {wash<0.3&&<group position={[0,0.06*k+0.24*k,0]}><Strut a={[0,0,0]} b={[0,0.12,0]} r={0.004} color={WORK.WOOD2}/>
      <mesh position={[0.03,0.1,0]} {...SK}><boxGeometry args={[0.06,0.035,0.004]}/><M c={WORK.RED} r={0.7}/></mesh></group>}
  </group>;};

// ひび割れた地面：乾いた土の板。crack 0〜1 でひびが伸びる（模様は面から3mm手前）
export const CrackedEarth:React.FC<{at?:number[],rotY?:number,w?:number,d?:number,crack?:number,seed?:number}>=({at=[0,0,0],rotY=0,w=1.6,d=1.2,crack=1,seed=3})=>{
  const st=Math.round(clamp01(crack)*10);
  const tex=canvasTex('crack'+seed+'_'+st,512,384,g=>{g.fillStyle=WORK.EARTH;g.fillRect(0,0,512,384);
    for(let i=0;i<1600;i++){g.fillStyle=rnd(i+seed)>0.5?'rgba(120,80,40,0.16)':'rgba(255,235,200,0.18)';g.fillRect(rnd(i*3)*512,rnd(i*7)*384,2,2);}
    g.strokeStyle='#5a3d22';g.lineCap='round';g.lineJoin='round';
    const walk=(x:number,y:number,a:number,len:number,wd:number,id:number,depth:number)=>{const steps=Math.floor(len*st/10);g.lineWidth=wd;g.beginPath();g.moveTo(x,y);
      for(let k=0;k<steps;k++){a+=(rnd(id*31+k)-0.5)*0.9;x+=Math.cos(a)*9;y+=Math.sin(a)*9;g.lineTo(x,y);
        if(depth<2&&rnd(id*7+k*13)>0.9){g.stroke();walk(x,y,a+(rnd(id+k)>0.5?1:-1)*1.1,len*0.45,wd*0.6,id*5+k,depth+1);g.lineWidth=wd;g.beginPath();g.moveTo(x,y);}}
      g.stroke();};
    for(let c=0;c<7;c++)walk(rnd(seed*11+c)*512,rnd(seed*13+c)*384,rnd(seed*17+c)*6.28,34,4.5,c+seed*100,0);});
  return <group position={at as any} rotation={[0,rotY,0]}>
    <RBox w={w} h={0.05} d={d} r={0.02} at={[0,0,0]} color="#b88f5c"/>
    <mesh position={[0,0.053,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[w-0.04,d-0.04]}/><meshStandardMaterial map={tex} roughness={0.95}/></mesh>
  </group>;};

// =====================================================================
// 5) 火と爆発・つり合い
// =====================================================================
// たき火：石の輪・組んだ薪・しずくの形の炎（後ろが高い橙、前が低い黄）。t でゆっくり揺れる。光は弱め
const flameGeo=(()=>{let g:THREE.LatheGeometry|null=null;return ()=>g||(g=new THREE.LatheGeometry(Array.from({length:14},(_,i)=>{const u=i/13;return V2(Math.sin(Math.PI*Math.pow(u,0.7))*0.5*(1-u*0.6)+0.0001,u);}),20));})();
export const Campfire:React.FC<{at?:number[],t?:number,s?:number,lit?:number}>=({at=[0,0,0],t=0,s=1,lit=1})=>{
  const F=[[0,0,-0.03,0.42,0.22,WORK.ORANGE],[-0.08,0,0.03,0.3,0.16,WORK.ORANGE],[0.08,0,0.02,0.32,0.16,WORK.ORANGE],[0,0,0.07,0.2,0.13,WORK.YELLOW],[-0.04,0,0.09,0.13,0.08,'#fbe39a']] as const;
  return <group position={at as any} scale={s}>
    <Shade w={0.7} d={0.7} at={[0,0,0]} h={0.3} round o={0.3}/>
    {Array.from({length:9},(_,i)=>{const a=i/9*Math.PI*2;return <RBox key={i} w={0.11} h={0.07} d={0.08} r={0.03} at={[Math.cos(a)*0.28,0,Math.sin(a)*0.28]} rotY={-a} color={i%2?'#9a958c':'#b3aea4'} shadow={false}/>;})}
    {[0,1,2,3].map(i=>{const a=i/4*Math.PI*2+0.4;return <Strut key={i} a={[Math.cos(a)*0.17,0.03,Math.sin(a)*0.17]} b={[-Math.cos(a)*0.02,0.3,-Math.sin(a)*0.02]} r={0.028} color={i%2?'#6e4a2c':'#7d5534'} seg={10}/>;})}
    {lit>0&&F.map(([x,,z,hh,ww,c],i)=>{const fl=1+0.1*Math.sin(t*7+i*1.9)+0.05*Math.sin(t*11.3+i);const sw=0.08*Math.sin(t*5+i*2.3);
      return <mesh key={'f'+i} geometry={flameGeo()} position={[x,0.07,z]} rotation={[0,0,sw]} scale={[ww*lit,hh*fl*lit,ww*lit]} {...SK}><meshStandardMaterial color={c} roughness={0.6} emissive={c} emissiveIntensity={0.35}/></mesh>;})}
    {lit>0&&[0,1,2].map(i=>{const ph=(t*0.6+i/3)%1;return <mesh key={'e'+i} position={[Math.sin(i*2+t)*0.06,0.3+ph*0.4,Math.cos(i*3)*0.05]} scale={1-ph} {...FL}><sphereGeometry args={[0.012,8,6]}/><meshStandardMaterial color={WORK.YELLOW} emissive={WORK.YELLOW} emissiveIntensity={0.4}/></mesh>;})}
  </group>;};

// 爆弾：黒い玉・口金・導火線。burn 0〜1 で導火線が短くなり、先に火花
export const Bomb:React.FC<{at?:number[],rotY?:number,r?:number,burn?:number,t?:number}>=({at=[0,0,0],rotY=0,r=0.16,burn=0,t=0})=>{
  const full=[[0,r*2+0.02,0],[0.03,r*2+0.1,0],[0.1,r*2+0.16,0],[0.18,r*2+0.15,0],[0.23,r*2+0.2,0]];
  const pts=useMemo(()=>{const c=new THREE.CatmullRomCurve3(full.map(p=>V(p[0],p[1],p[2])));const u=Math.max(0.12,1-burn*0.88);return Array.from({length:10},(_,i)=>c.getPoint(u*i/9).toArray());},[burn,r]);
  const end=pts[pts.length-1];const sp=0.8+0.25*Math.sin(t*13)+0.1*Math.sin(t*21);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={r*2.4} d={r*2.4} at={[0,0,0]} h={r*2} round o={0.36}/>
    <mesh position={[0,r,0]}><sphereGeometry args={[r,40,28]}/><M c="#23262c" r={0.35} m={0.2}/></mesh>
    <mesh position={[0,r*2-0.005,0]} {...SK}><cylinderGeometry args={[r*0.28,r*0.3,0.05,20]}/><M c={WORK.IRON} r={0.4} m={0.4}/></mesh>
    <Rope pts={pts} r={0.008} color="#b89a6a" seg={20}/>
    {burn>0&&burn<1&&<group position={end as any} scale={sp} userData={{allowSink:true}}>
      <mesh {...SK}><sphereGeometry args={[0.022,12,10]}/><meshStandardMaterial color={WORK.ORANGE} emissive={WORK.ORANGE} emissiveIntensity={0.5}/></mesh>
      {Array.from({length:6},(_,i)=>{const a=i/6*Math.PI*2+t*3;return <mesh key={i} position={[Math.cos(a)*0.03,Math.sin(a)*0.03,0]} rotation={[0,0,a-Math.PI/2]} {...SK}><coneGeometry args={[0.006,0.035,6]}/><meshStandardMaterial color={WORK.YELLOW} emissive={WORK.YELLOW} emissiveIntensity={0.5}/></mesh>;})}
    </group>}
  </group>;};

// 爆発：k 0〜1 で、黄色→橙→灰色の煙の玉がふくらみ、かけらが飛ぶ。宙に浮く印つき。at は地面の中心
export const Explosion:React.FC<{at?:number[],k?:number,s?:number}>=({at=[0,0,0],k=0.5,s=1})=>{
  if(k<=0||k>=1)return null;
  const g=1-Math.pow(1-k,3);const fade=k>0.75?1-(k-0.75)/0.25:1;
  const col=new THREE.Color(WORK.YELLOW).lerp(new THREE.Color(WORK.ORANGE),clamp01(k*2.2)).lerp(new THREE.Color('#9a9894'),clamp01((k-0.35)*1.8)).getStyle();
  const P=Array.from({length:11},(_,i)=>{const a=i*2.39996,y=0.15+0.85*rnd(i*3);const rr=Math.sqrt(1-y*y);return [Math.cos(a)*rr,y,Math.sin(a)*rr,0.5+rnd(i*7)*0.5];});
  return <group position={at as any} scale={s}>
    {P.map(([x,y,z,sz],i)=>{const c=new THREE.Color(col).lerp(new THREE.Color(y>0.6?'#8d8b87':'#fbe39a'),y>0.6?clamp01(k*1.6)*0.8:(1-sz)*1.2*(1-clamp01(k*1.5))).getStyle();
      return <mesh key={i} position={[x*0.45*g,0.1+y*0.6*g+k*0.25,z*0.45*g]} scale={(0.12+0.3*g)*sz*fade+0.001} {...FL}><sphereGeometry args={[1,20,14]}/><meshStandardMaterial color={c} roughness={0.9} emissive={WORK.ORANGE} emissiveIntensity={0.25*(1-clamp01(k*2))}/></mesh>;})}
    {Array.from({length:8},(_,i)=>{const a=i/8*Math.PI*2+0.3;const d=g*1.1;const y=0.1+d*0.9-k*k*1.2;if(y<0.02)return null;
      return <mesh key={'d'+i} position={[Math.cos(a)*d,y,Math.sin(a)*d]} rotation={[k*8+i,k*6,0]} {...FL}><boxGeometry args={[0.04,0.04,0.04]}/><M c="#4a4d53" r={0.8}/></mesh>;})}
  </group>;};

// シーソー：三角の支点と長い板。tilt（-0.32〜0.32）で傾く。left・right に乗せる物（板の上の座席の位置に置かれる）
// 人を乗せるときは Sitter の legGap を広げて板をまたがせる（SEESAW_LEGGAP）。脚が板に刺さらない
export const SEESAW_LEGGAP=0.1;
export const SEESAW_PIVOT=0.42;
export const Seesaw:React.FC<{at?:number[],rotY?:number,tilt?:number,len?:number,left?:any,right?:any,color?:string}>=({at=[0,0,0],rotY=0,tilt=0,len=2.6,left,right,color=WORK.RED})=>{
  const tl=Math.max(-Math.asin((SEESAW_PIVOT-0.03)/(len/2)),Math.min(Math.asin((SEESAW_PIVOT-0.03)/(len/2)),tilt));
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={len*1.05} d={0.6} at={[0,0,0]} h={0.4} o={0.26}/>
    <mesh position={[0,SEESAW_PIVOT/2-0.03,0]} rotation={[0,0,0]}><cylinderGeometry args={[0.14,0.3,SEESAW_PIVOT-0.06,4]}/><M c={WORK.YELLOW} r={0.6}/></mesh>
    <mesh position={[0,SEESAW_PIVOT-0.03,0]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.045,0.045,0.34,16]}/><M c={WORK.IRON} r={0.4} m={0.3}/></mesh>
    <group position={[0,SEESAW_PIVOT,0]} rotation={[0,0,tl]}>
      <RBox w={len} h={0.05} d={0.18} r={0.02} at={[0,-0.03,0]} color={color} shadow={false} sink/>
      {[-1,1].map(q=><group key={q}>
        <RBox w={0.34} h={0.035} d={0.32} r={0.015} at={[q*(len/2-0.25),0.02,0]} color="#3a3f48" shadow={false} sink/>
        <Strut a={[q*(len/2-0.5),0.02,0]} b={[q*(len/2-0.5),0.32,0]} r={0.016} color={WORK.STEEL}/>
        <Strut a={[q*(len/2-0.5),0.3,-0.12]} b={[q*(len/2-0.5),0.3,0.12]} r={0.016} color={WORK.STEEL}/>
      </group>)}
      <group position={[-(len/2-0.25),0.055,0]} rotation={[0,0,-tl]}>{left}</group>
      <group position={[(len/2-0.25),0.055,0]} rotation={[0,0,-tl]}>{right}</group>
    </group>
  </group>;};
