// 話の小道具の部品キット（StoryKit）
// 裁きと勝負：木づち・裁判官の席・チェスの駒と盤・サイコロ・ドミノ・トロフィー・王冠・盾・錠前・鍵
// 報道と守り：新聞・マイク・テレビカメラ・演台・停止ボタン・れんがの壁
// エネルギーと乗り物：太陽光パネル・風車・飛行機・船
// 宇宙と観察：ロケット・人工衛星・望遠鏡・顕微鏡
// 決まり（rules 11）: at は底の中心。影は形を決めた影（Shade）。角は丸める（RBox）。模様は面から3mm手前。半透明なし。文字は3Dに書かない
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';
import {Strut} from './InfraKit';

export const STORY={GOLD:'#d8b45a',GOLD2:'#b8923e',WOOD:'#c99560',WOOD2:'#8f5f38',DARK:'#3b3f4a',STEEL:'#b9bfc7',RED:'#d9483d',WHITE:'#f7f5f0',BLACK:'#2f3238',BRICK:'#c4694f',BLUE:'#4f86c6'};
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const texCache:{[k:string]:THREE.Texture}={};
const canvasTex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void,repeat?:[number,number])=>{
  const k=key+(repeat?repeat.join('x'):'');if(texCache[k])return texCache[k];
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d')!;draw(g);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;
  if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat[0],repeat[1]);}
  texCache[k]=t;return t;};
const M:React.FC<{c:string,r?:number,m?:number}>=({c,r=0.6,m=0})=><meshStandardMaterial color={c} roughness={r} metalness={m}/>;
const SK={userData:{allowSink:true}};
const lathe=(pts:number[][],seg=32)=>new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),seg);

// =====================================================================
// 1) 裁きと勝負
// =====================================================================
// 木づち：打つ台＋づち。swing 0（上げた所）〜1（打った所）
export const Gavel:React.FC<{at?:number[],rotY?:number,s?:number,swing?:number}>=({at=[0,0,0],rotY=0,s=1,swing=1})=>{
  const a=(1-swing)*0.9; // 柄の端を軸に持ち上がる
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.5} d={0.3} at={[0.05,0,0]} h={0.1} o={0.3}/>
    <mesh position={[-0.12,0.02,0]}><cylinderGeometry args={[0.1,0.11,0.04,32]}/><M c={STORY.WOOD2}/></mesh>
    <group position={[0.3,0.075,0]} rotation={[0,0,-a]}>
      <mesh position={[-0.2,0,0]} rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[0.014,0.018,0.4,12]}/><M c={STORY.WOOD}/></mesh>
      <group position={[-0.42,0,0]}>
        <mesh {...SK}><cylinderGeometry args={[0.05,0.05,0.16,24]}/><M c={STORY.WOOD2}/></mesh>
        {[-1,1].map(q=><mesh key={q} position={[0,q*0.055,0]} {...SK}><cylinderGeometry args={[0.054,0.054,0.016,24]}/><M c={STORY.GOLD} r={0.35} m={0.5}/></mesh>)}
      </group>
    </group>
  </group>;};
// 裁判官の席：高い机（前に板の飾り）＋背の高いいす
export const JudgeBench:React.FC<{at?:number[],rotY?:number,w?:number}>=({at=[0,0,0],rotY=0,w=2.0})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.05} d={1.3} at={[0,0,-0.2]} h={1.2} o={0.3}/>
    <RBox w={w+0.2} h={0.12} d={1.3} r={0.02} at={[0,0,-0.25]} color="#7a4f30" shadow={false}/>
    <RBox w={w} h={1.0} d={0.5} r={0.025} at={[0,0.12,0.1]} color={STORY.WOOD2} shadow={false}/>
    <RBox w={w+0.12} h={0.06} d={0.62} r={0.02} at={[0,1.12,0.1]} color={STORY.WOOD} shadow={false} sink/>
    {[-1,0,1].map(q=><mesh key={q} position={[q*w*0.3,0.62,0.353]}><planeGeometry args={[w*0.24,0.7]}/><M c="#a5713f"/></mesh>)}
    <RBox w={0.6} h={1.6} d={0.1} r={0.04} at={[0,0.12,-0.62]} color="#6a3f2a" shadow={false}/>
    <RBox w={0.5} h={0.1} d={0.45} r={0.03} at={[0,0.62,-0.38]} color="#8a3a34" shadow={false} sink/>
    <RBox w={0.5} h={0.5} d={0.4} r={0.02} at={[0,0.12,-0.38]} color="#6a3f2a" shadow={false} sink/>
  </group>;
// チェスの駒：kind = pawn / rook / king。white=false で黒
const PIECE:{[k:string]:number[][]}={
  pawn:[[0,0],[0.07,0],[0.075,0.015],[0.055,0.035],[0.035,0.06],[0.028,0.11],[0.045,0.125],[0.03,0.135],[0.045,0.16],[0.048,0.185],[0.035,0.215],[0,0.225]],
  rook:[[0,0],[0.08,0],[0.085,0.02],[0.06,0.04],[0.048,0.08],[0.045,0.17],[0.065,0.185],[0.068,0.25],[0.05,0.25],[0.05,0.225],[0,0.225]],
  king:[[0,0],[0.085,0],[0.09,0.02],[0.062,0.045],[0.042,0.09],[0.034,0.2],[0.058,0.215],[0.04,0.23],[0.05,0.3],[0.062,0.32],[0.03,0.33],[0,0.33]],
};
export const ChessPiece:React.FC<{at?:number[],kind?:string,white?:boolean,s?:number,fall?:number}>=({at=[0,0,0],kind='pawn',white=true,s=1,fall=0})=>{
  const g=useMemo(()=>lathe(PIECE[kind]||PIECE.pawn),[kind]);const c=white?'#f3ecdf':STORY.BLACK;
  return <group position={at as any} scale={s}>
    <Shade w={0.2} d={0.2} at={[0,0,0]} h={0.2} round o={0.3}/>
    <group position={[0.08,0,0]} rotation={[0,0,-fall*Math.PI/2]}><group position={[-0.08,0,0]}>
      <mesh geometry={g}><M c={c} r={0.45}/></mesh>
      {kind==='king'&&<><mesh position={[0,0.365,0]} {...SK}><boxGeometry args={[0.018,0.08,0.018]}/><M c={c} r={0.45}/></mesh><mesh position={[0,0.375,0]} {...SK}><boxGeometry args={[0.05,0.018,0.018]}/><M c={c} r={0.45}/></mesh></>}
    </group></group>
  </group>;};
// チェス盤：8×8 のます目。ます目の中心は boardCell(i,j)
export const BOARD_CELL=0.2;
export const boardCell=(i:number,j:number)=>[(i-3.5)*BOARD_CELL,0.043,(j-3.5)*BOARD_CELL];
export const ChessBoard:React.FC<{at?:number[],rotY?:number}>=({at=[0,0,0],rotY=0})=>{const L=BOARD_CELL*8;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={L+0.16} d={L+0.16} at={[0,0,0]} h={0.06} o={0.3}/>
    <RBox w={L+0.16} h={0.04} d={L+0.16} r={0.012} at={[0,0,0]} color={STORY.WOOD2} shadow={false}/>
    <mesh position={[0,0.043,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[L,L]}/><meshStandardMaterial map={canvasTex('chess',256,256,g=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){g.fillStyle=(i+j)%2?'#8a6a50':'#efe2c8';g.fillRect(i*32,j*32,32,32);}})} roughness={0.6}/></mesh>
  </group>;};
// サイコロ：角の丸い白い箱＋目（面から3mm）。上の面は1、前は2、右は3
export const Dice:React.FC<{at?:number[],rotY?:number,s?:number,color?:string}>=({at=[0,0,0],rotY=0,s=1,color=STORY.WHITE})=>{
  const D=0.16;const pip=(n:number)=>canvasTex('pip'+n,128,128,g=>{g.clearRect(0,0,128,128);g.fillStyle=n===1?'#d9483d':'#2f3238';
    const P:{[k:number]:number[][]}={1:[[64,64]],2:[[36,36],[92,92]],3:[[32,32],[64,64],[96,96]],4:[[36,36],[92,36],[36,92],[92,92]],5:[[34,34],[94,34],[64,64],[34,94],[94,94]],6:[[36,30],[36,64],[36,98],[92,30],[92,64],[92,98]]};
    P[n].forEach(([x,y])=>{g.beginPath();g.arc(x,y,n===1?17:12,0,Math.PI*2);g.fill();});});
  const F:[number,number[],number[]][]=[[1,[0,D+0.003,0],[-Math.PI/2,0,0]],[2,[0,D/2,D/2+0.003],[0,0,0]],[3,[D/2+0.003,D/2,0],[0,Math.PI/2,0]],[4,[-D/2-0.003,D/2,0],[0,-Math.PI/2,0]],[5,[0,D/2,-D/2-0.003],[0,Math.PI,0]]];
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={D} d={D} at={[0,0,0]} h={D} o={0.32}/>
    <RBox w={D} h={D} d={D} r={0.025} at={[0,0,0]} color={color} rough={0.4} shadow={false}/>
    {F.map(([n,p,r])=><mesh key={n} position={p as any} rotation={r as any}><planeGeometry args={[D*0.8,D*0.8]}/><meshStandardMaterial map={pip(n)} transparent alphaTest={0.5} roughness={0.4}/></mesh>)}
  </group>;};
// ドミノの列：n 枚。fall（0〜n）まで順に倒れる（local +x 方向へ）
export const DominoRow:React.FC<{at?:number[],rotY?:number,n?:number,fall?:number,gap?:number,color?:string,hiColor?:string}>=({at=[0,0,0],rotY=0,n=8,fall=0,gap=0.16,color=STORY.WHITE,hiColor=STORY.RED})=>{
  const H=0.28,T=0.035,W=0.14;const rest=Math.PI/2-Math.asin(Math.min(1,T/gap)); // 倒れて次の札の根元にもたれる角度
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={n*gap+0.1} d={W} at={[0,0,0]} h={0.15} o={0.28}/>
    {Array.from({length:n},(_,i)=>{const k=Math.min(1,Math.max(0,fall-i));const a=k*(i===n-1?Math.PI/2:rest);
      const x=-(n-1)*gap/2+i*gap;
      return <group key={i} position={[x+T/2,0,0]} rotation={[0,0,-a]}><group position={[-T/2,0,0]}>
        <RBox w={T} h={H} d={W} r={0.008} at={[0,0,0]} color={i===0?hiColor:color} rough={0.4} shadow={false} sink/>
      </group></group>;})}
  </group>;};
// トロフィー：台・足・カップ・取っ手2つ
export const Trophy:React.FC<{at?:number[],rotY?:number,s?:number}>=({at=[0,0,0],rotY=0,s=1})=>{
  const cup=useMemo(()=>lathe([[0,0.2],[0.03,0.2],[0.035,0.24],[0.09,0.3],[0.125,0.38],[0.135,0.48],[0.12,0.48],[0.11,0.39],[0.08,0.32],[0,0.3]]),[]);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.3} d={0.3} at={[0,0,0]} h={0.4} round o={0.3}/>
    <RBox w={0.22} h={0.08} d={0.22} r={0.015} at={[0,0,0]} color={STORY.WOOD2} shadow={false}/>
    <mesh position={[0,0.1,0]} {...SK}><cylinderGeometry args={[0.05,0.075,0.04,24]}/><M c={STORY.GOLD} r={0.3} m={0.6}/></mesh>
    <mesh position={[0,0.16,0]} {...SK}><cylinderGeometry args={[0.022,0.03,0.1,16]}/><M c={STORY.GOLD} r={0.3} m={0.6}/></mesh>
    <mesh geometry={cup} {...SK}><meshStandardMaterial color={STORY.GOLD} roughness={0.3} metalness={0.6} side={THREE.DoubleSide}/></mesh>
    {[-1,1].map(q=><mesh key={q} position={[q*0.135,0.39,0]} rotation={[0,0,q>0?-Math.PI/2:Math.PI/2]} {...SK}><torusGeometry args={[0.055,0.012,10,20,Math.PI]}/><M c={STORY.GOLD} r={0.3} m={0.6}/></mesh>)}
  </group>;};
// 王冠：輪・とがり5つ・玉・赤いクッション
export const Crown:React.FC<{at?:number[],rotY?:number,s?:number,cushion?:boolean}>=({at=[0,0,0],rotY=0,s=1,cushion=true})=>{
  const R=0.13;const y0=cushion?0.07:0;
  const band=useMemo(()=>{const n=5,seg=40;const pos:number[]=[],idx:number[]=[];
    for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2;const k=(i/seg*n)%1;const top=0.1+0.09*Math.abs(1-2*k);
      for(const r of [R,R-0.012]){pos.push(Math.cos(a)*r,0,Math.sin(a)*r,Math.cos(a)*r,top,Math.sin(a)*r);}}
    for(let i=0;i<seg;i++){const b=i*4;idx.push(b,b+1,b+4,b+1,b+5,b+4, b+2,b+6,b+3,b+3,b+6,b+7, b+1,b+3,b+5,b+3,b+7,b+5);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;},[]);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.36} d={0.36} at={[0,0,0]} h={0.2} round o={0.3}/>
    {cushion&&<RBox w={0.34} h={0.07} d={0.34} r={0.035} at={[0,0,0]} color="#b3363a" shadow={false}/>}
    <group position={[0,y0,0]}>
      <mesh geometry={band} {...SK}><meshStandardMaterial color={STORY.GOLD} roughness={0.3} metalness={0.6} side={THREE.DoubleSide}/></mesh>
      <mesh position={[0,0.02,0]} rotation={[Math.PI/2,0,0]} {...SK}><torusGeometry args={[R-0.003,0.016,10,40]}/><M c={STORY.GOLD2} r={0.3} m={0.6}/></mesh>
      {Array.from({length:5},(_,i)=>{const a=i/5*Math.PI*2;return <React.Fragment key={i}>
        <mesh position={[Math.cos(a)*(R-0.006),0.2,Math.sin(a)*(R-0.006)]} {...SK}><sphereGeometry args={[0.018,12,10]}/><M c={STORY.GOLD} r={0.3} m={0.6}/></mesh>
        <mesh position={[Math.cos(a+Math.PI/5)*(R+0.004),0.06,Math.sin(a+Math.PI/5)*(R+0.004)]} {...SK}><sphereGeometry args={[0.016,12,10]}/><M c={i%2?'#4f86c6':'#d9483d'} r={0.25}/></mesh></React.Fragment>;})}
    </group>
  </group>;};
// 盾：台に立てた盾（ふち・十字の帯）
export const Shield:React.FC<{at?:number[],rotY?:number,s?:number,color?:string}>=({at=[0,0,0],rotY=0,s=1,color=STORY.BLUE})=>{
  const mk=(k:number,depth:number)=>{const sh=new THREE.Shape();const w=0.26*k,h=0.62*k;sh.moveTo(-w,h*0.5);sh.lineTo(w,h*0.5);sh.lineTo(w,h*0.05);sh.quadraticCurveTo(w,-h*0.3,0,-h*0.5);sh.quadraticCurveTo(-w,-h*0.3,-w,h*0.05);sh.closePath();
    const g=new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelSize:0.012,bevelThickness:0.012,bevelSegments:3,curveSegments:16});g.translate(0,0,-depth/2);return g;};
  const g1=useMemo(()=>mk(1,0.03),[]);const g2=useMemo(()=>mk(0.84,0.03),[]);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.5} d={0.26} at={[0,0,0]} h={0.6} o={0.3}/>
    <RBox w={0.36} h={0.05} d={0.2} r={0.015} at={[0,0,0]} color={STORY.WOOD2} shadow={false}/>
    <group position={[0,0.05+0.295,0]} rotation={[-0.12,0,0]}>
      <mesh geometry={g1} {...SK}><M c={STORY.STEEL} r={0.35} m={0.5}/></mesh>
      <mesh geometry={g2} position={[0,0.012,0.016]} {...SK}><M c={color} r={0.5}/></mesh>
      <mesh position={[0,0.06,0.047]}><ringGeometry args={[0.075,0.11,32]}/><M c={STORY.WHITE}/></mesh>
      <mesh position={[0,0.06,0.05]}><circleGeometry args={[0.04,24]}/><M c={STORY.GOLD} r={0.35} m={0.5}/></mesh>
    </group>
  </group>;};
// 錠前：金の本体・銀のつる（open 0〜1。長い足は刺さったまま、短い足だけ抜けて回る）・鍵穴
export const Padlock:React.FC<{at?:number[],rotY?:number,s?:number,open?:number,color?:string}>=({at=[0,0,0],rotY=0,s=1,open=0,color=STORY.GOLD})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.3} d={0.14} at={[0,0,0]} h={0.3} o={0.3}/>
    <RBox w={0.28} h={0.22} d={0.1} r={0.03} at={[0,0,0]} color={color} rough={0.35} shadow={false}/>
    {/* つる：長い足（左）は本体に刺さったまま。前半で 5cm 上がって短い足が抜け、後半で長い足を軸に回る */}
    <group position={[-0.075,0.2+Math.min(1,open*2)*0.05,0]} rotation={[0,-Math.max(0,open*2-1)*1.0,0]}>
      <mesh position={[0.075,0.08,0]} {...SK}><torusGeometry args={[0.075,0.02,12,24,Math.PI]}/><M c={STORY.STEEL} r={0.3} m={0.6}/></mesh>
      <mesh position={[0,-0.02,0]} {...SK}><cylinderGeometry args={[0.02,0.02,0.2,12]}/><M c={STORY.STEEL} r={0.3} m={0.6}/></mesh>
      <mesh position={[0.15,0.035,0]} {...SK}><cylinderGeometry args={[0.02,0.02,0.09,12]}/><M c={STORY.STEEL} r={0.3} m={0.6}/></mesh>
    </group>
    {/* 短い足の入る穴（上面から3mm） */}
    <mesh position={[0.075,0.223,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.024,16]}/><M c={STORY.BLACK}/></mesh>
    <mesh position={[0,0.125,0.053]}><circleGeometry args={[0.024,20]}/><M c={STORY.BLACK}/></mesh>
    <mesh position={[0,0.085,0.053]}><planeGeometry args={[0.02,0.06]}/><M c={STORY.BLACK}/></mesh>
  </group>;
// 鍵：輪の持ち手・軸・歯（机に寝かせる）
export const Key:React.FC<{at?:number[],rotY?:number,s?:number,color?:string}>=({at=[0,0,0],rotY=0,s=1,color=STORY.GOLD})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.3} d={0.1} at={[0.05,0,0]} h={0.02} o={0.3}/>
    <group position={[0,0.012,0]}>
      <mesh position={[-0.06,0,0]} rotation={[Math.PI/2,0,0]} {...SK}><torusGeometry args={[0.04,0.012,10,24]}/><M c={color} r={0.3} m={0.6}/></mesh>
      <mesh position={[0.08,0,0]} rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[0.01,0.01,0.2,10]}/><M c={color} r={0.3} m={0.6}/></mesh>
      {[0.13,0.165].map((x,i)=><mesh key={x} position={[x,0,0.02]} {...SK}><boxGeometry args={[0.02,0.016,0.03+i*0.012]}/><M c={color} r={0.3} m={0.6}/></mesh>)}
    </group>
  </group>;

// =====================================================================
// 2) 報道と守り
// =====================================================================
// 新聞：二つ折りの紙。見出しと記事は線と四角（文字なし）。hl=true で見出しに赤い帯
export const Newspaper:React.FC<{at?:number[],rotY?:number,s?:number,hl?:boolean}>=({at=[0,0,0],rotY=0,s=1,hl=false})=>{
  const W=0.34,D=0.46;
  const tex=canvasTex('news'+hl,340,460,g=>{g.fillStyle='#f4f0e6';g.fillRect(0,0,340,460);g.fillStyle='#2f3238';g.fillRect(20,18,300,26);g.fillRect(20,52,300,3);
    g.fillStyle=hl?'#d9483d':'#2f3238';g.fillRect(20,68,210,22);g.fillStyle='#8f949c';g.fillRect(20,104,140,100);
    g.fillStyle='#6b7078';for(let c=0;c<2;c++)for(let i=0;i<26;i++){if(c===0&&i<9)continue;const x=c?180:20;g.fillRect(x,108+i*13,(i%5===4?90:140),4);}});
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={W} d={D} at={[0,0,0]} h={0.03} o={0.3}/>
    <RBox w={W} h={0.012} d={D} r={0.004} at={[0,0,0]} color="#ece7da" shadow={false}/>
    <mesh position={[0,0.015,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[W-0.004,D-0.004]}/><meshStandardMaterial map={tex} roughness={0.95}/></mesh>
  </group>;};
// マイク：丸い台・柱・首・網の頭
export const Mic:React.FC<{at?:number[],rotY?:number,s?:number,h?:number}>=({at=[0,0,0],rotY=0,s=1,h=0.26})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.16} d={0.16} at={[0,0,0]} h={0.2} round o={0.3}/>
    <mesh position={[0,0.01,0]}><cylinderGeometry args={[0.065,0.07,0.02,24]}/><M c={STORY.DARK}/></mesh>
    <mesh position={[0,h/2,0]} {...SK}><cylinderGeometry args={[0.008,0.008,h,8]}/><M c={STORY.STEEL} r={0.3} m={0.5}/></mesh>
    <group position={[0,h,0]} rotation={[0.9,0,0]}>
      <mesh position={[0,0.045,0]} {...SK}><cylinderGeometry args={[0.016,0.013,0.09,12]}/><M c={STORY.DARK}/></mesh>
      <mesh position={[0,0.108,0]} {...SK}><sphereGeometry args={[0.03,16,12]}/><meshStandardMaterial color="#8d939b" roughness={0.5} metalness={0.5} map={canvasTex('mesh',64,64,g=>{g.fillStyle='#b5bac1';g.fillRect(0,0,64,64);g.fillStyle='#6b7078';for(let i=0;i<8;i++)for(let j=0;j<8;j++)g.fillRect(i*8+2,j*8+2,4,4);},[3,2])}/></mesh>
      <mesh position={[0,0.09,0]} rotation={[Math.PI/2,0,0]} {...SK}><torusGeometry args={[0.022,0.005,8,20]}/><M c={STORY.STEEL} r={0.3} m={0.5}/></mesh>
    </group>
  </group>;
// テレビカメラ：三脚・本体・レンズ・ファインダー・赤いランプ（rec）
export const TVCamera:React.FC<{at?:number[],rotY?:number,s?:number,rec?:boolean}>=({at=[0,0,0],rotY=0,s=1,rec=true})=>{
  const H=1.15;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.7} d={0.7} at={[0,0,0]} h={0.9} round o={0.3}/>
    {[0,1,2].map(i=>{const a=i/3*Math.PI*2+Math.PI/2;return <Strut key={i} a={[Math.cos(a)*0.34,0,Math.sin(a)*0.34]} b={[0,H,0]} r={0.016} color={STORY.DARK}/>;})}
    <mesh position={[0,H+0.02,0]} {...SK}><cylinderGeometry args={[0.05,0.05,0.05,16]}/><M c={STORY.DARK}/></mesh>
    <RBox w={0.22} h={0.2} d={0.42} r={0.03} at={[0,H+0.04,0]} color="#4a5058" shadow={false} sink/>
    <mesh position={[0,H+0.14,0.26]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.07,0.055,0.14,24]}/><M c={STORY.BLACK} r={0.4}/></mesh>
    <mesh position={[0,H+0.14,0.333]}><circleGeometry args={[0.058,24]}/><M c="#5a7a94" r={0.15}/></mesh>
    <RBox w={0.07} h={0.07} d={0.14} r={0.015} at={[0.1,H+0.22,-0.1]} color={STORY.BLACK} shadow={false} sink/>
    <mesh position={[0,H+0.25,0.16]} {...SK}><sphereGeometry args={[0.016,10,8]}/><meshBasicMaterial color={rec?'#ff5a4a':'#5a2a26'} toneMapped={false}/></mesh>
  </group>;};
// 演台：前が広い台＋上の板＋マイク
export const Podium:React.FC<{at?:number[],rotY?:number,mic?:boolean}>=({at=[0,0,0],rotY=0,mic=true})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.75} d={0.55} at={[0,0,0]} h={1.0} o={0.3}/>
    <RBox w={0.7} h={0.06} d={0.5} r={0.015} at={[0,0,0]} color={STORY.WOOD2} shadow={false}/>
    <RBox w={0.6} h={0.98} d={0.4} r={0.025} at={[0,0.06,0]} color={STORY.WOOD} shadow={false}/>
    <mesh position={[0,0.55,0.203]}><planeGeometry args={[0.44,0.7]}/><M c="#b5824f"/></mesh>
    <RBox w={0.72} h={0.04} d={0.5} r={0.012} at={[0,1.04,0]} color={STORY.WOOD2} shadow={false} sink/>
    {mic&&<Mic at={[0,1.08,-0.05]} rotY={Math.PI} h={0.16}/>}
  </group>;
// 停止ボタン：黄色い箱・黒い輪・赤いきのこ形のボタン（press 0〜1 で沈む）
export const EStop:React.FC<{at?:number[],rotY?:number,s?:number,press?:number}>=({at=[0,0,0],rotY=0,s=1,press=0})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.26} d={0.26} at={[0,0,0]} h={0.2} o={0.32}/>
    <RBox w={0.24} h={0.1} d={0.24} r={0.02} at={[0,0,0]} color="#f2c14e" shadow={false}/>
    <mesh position={[0,0.108,0]} {...SK}><cylinderGeometry args={[0.07,0.075,0.016,32]}/><M c={STORY.BLACK}/></mesh>
    <group position={[0,0.116-press*0.03,0]}>
      <mesh position={[0,0.02,0]} {...SK}><cylinderGeometry args={[0.04,0.04,0.04,24]}/><M c="#a8322b"/></mesh>
      <mesh position={[0,0.04,0]} scale={[1,0.45,1]} {...SK}><sphereGeometry args={[0.085,32,16,0,Math.PI*2,0,Math.PI/2]}/><M c={STORY.RED} r={0.35}/></mesh>
      <mesh position={[0,0.04,0]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.085,0.085,0.002,32]}/><M c="#a8322b"/></mesh>
    </group>
  </group>;
// れんがの壁（local x 方向に w）：厚い板＋れんがの模様（両面）＋上の笠
export const BrickWall:React.FC<{at?:number[],rotY?:number,w?:number,h?:number,color?:string}>=({at=[0,0,0],rotY=0,w=3,h=1.6,color=STORY.BRICK})=>{
  const tex=canvasTex('brick'+color,256,128,g=>{g.fillStyle='#e6dccb';g.fillRect(0,0,256,128);for(let r=0;r<4;r++)for(let c=-1;c<4;c++){const x=c*64+(r%2)*32+3,y=r*32+3;const k=rnd(r*7+c*13);
    g.fillStyle=color;g.fillRect(x,y,58,26);g.fillStyle=`rgba(0,0,0,${k*0.12})`;g.fillRect(x,y,58,26);}},[Math.max(1,Math.round(w/0.8)),Math.max(1,Math.round(h/0.4))]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w} d={0.3} at={[0,0,0]} h={h*0.6} o={0.3}/>
    <RBox w={w} h={h} d={0.22} r={0.012} at={[0,0,0]} color="#d9c8b4" shadow={false}/>
    {[-1,1].map(q=><mesh key={q} position={[0,h/2,q*0.113]} rotation={[0,q>0?0:Math.PI,0]}><planeGeometry args={[w-0.02,h-0.02]}/><meshStandardMaterial map={tex} roughness={0.95}/></mesh>)}
    <RBox w={w+0.06} h={0.06} d={0.3} r={0.015} at={[0,h,0]} color="#cfc6b8" shadow={false} sink/>
  </group>;};

// =====================================================================
// 3) エネルギーと乗り物
// =====================================================================
// 太陽光パネル：傾いた板（青います目）＋足。cols 枚を横に
export const SolarPanel:React.FC<{at?:number[],rotY?:number,cols?:number}>=({at=[0,0,0],rotY=0,cols=2})=>{
  const PW=1.0,PD=1.5,T=0.5;const w=cols*PW;
  const tex=canvasTex('solar',128,192,g=>{g.fillStyle='#e8edf2';g.fillRect(0,0,128,192);for(let i=0;i<4;i++)for(let j=0;j<6;j++){g.fillStyle=(i+j)%2?'#2f4f86':'#35589a';g.fillRect(i*32+2,j*32+2,28,28);}},[cols,1]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w} d={PD*0.9} at={[0,0,0]} h={0.5} o={0.3}/>
    {Array.from({length:cols+1},(_,i)=>{const x=-w/2+i*PW*(w-0.1)/w+0.05;return <React.Fragment key={i}>
      <Strut a={[x,0,-0.45]} b={[x,0.98,-0.45]} r={0.022} color="#8d939b"/><Strut a={[x,0,0.45]} b={[x,0.48,0.45]} r={0.022} color="#8d939b"/></React.Fragment>;})}
    <group position={[0,0.74,0]} rotation={[T,0,0]}>
      <mesh {...SK}><boxGeometry args={[w,0.05,PD]}/><M c="#cfd4d9" r={0.4} m={0.3}/></mesh>
      <mesh position={[0,0.029,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[w-0.04,PD-0.04]}/><meshStandardMaterial map={tex} roughness={0.25} metalness={0.2}/></mesh>
    </group>
  </group>;};
// 風車（風力発電）：白い柱・箱・羽根3枚（t で回る）
export const Windmill:React.FC<{at?:number[],rotY?:number,h?:number,t?:number,s?:number}>=({at=[0,0,0],rotY=0,h=3.2,t=0,s=1})=>{
  const blade=useMemo(()=>{const sh=new THREE.Shape();sh.moveTo(-0.04,0);sh.quadraticCurveTo(-0.12,0.4,-0.02,1.25);sh.lineTo(0.02,1.25);sh.quadraticCurveTo(0.07,0.4,0.04,0);sh.closePath();return new THREE.ExtrudeGeometry(sh,{depth:0.025,bevelEnabled:false});},[]);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.5} d={0.5} at={[0,0,0]} h={1.2} round o={0.3}/>
    <mesh position={[0,0.03,0]}><cylinderGeometry args={[0.2,0.22,0.06,24]}/><M c="#cfc6b8"/></mesh>
    <mesh position={[0,h/2,0]} {...SK}><cylinderGeometry args={[0.05,0.1,h,20]}/><M c={STORY.WHITE} r={0.5}/></mesh>
    <RBox w={0.16} h={0.16} d={0.42} r={0.05} at={[0,h-0.04,0.03]} color={STORY.WHITE} shadow={false} sink/>
    <group position={[0,h+0.04,0.27]} rotation={[0,0,t*1.6]} userData={{float:1}}>
      <mesh rotation={[Math.PI/2,0,0]} {...SK}><coneGeometry args={[0.07,0.14,20]}/><M c={STORY.WHITE} r={0.5}/></mesh>
      {[0,1,2].map(i=><mesh key={i} geometry={blade} rotation={[0,0,i*Math.PI*2/3]} position={[0,0,-0.03]} {...SK}><M c={STORY.WHITE} r={0.5}/></mesh>)}
    </group>
  </group>;};
// 飛行機：胴体・主翼・尾翼・エンジン2つ・窓の帯。宙に浮く印つき（地上に置くときは gear=true で車輪）
export const Airplane:React.FC<{at?:number[],rotY?:number,s?:number,bank?:number,color?:string,gear?:boolean}>=({at=[0,2,0],rotY=0,s=1,bank=0,color=STORY.BLUE,gear=false})=>{
  const body=useMemo(()=>{const g=lathe([[0,-1.0],[0.06,-0.96],[0.13,-0.8],[0.16,-0.5],[0.16,0.45],[0.13,0.75],[0.07,0.93],[0,1.0]],28);g.rotateZ(-Math.PI/2);return g;},[]);
  const wing=(L:number,c0:number,c1:number,sweep:number,th=0.03)=>{const sh=new THREE.Shape();sh.moveTo(c0/2,0);sh.lineTo(c1/2-sweep,L);sh.lineTo(-c1/2-sweep,L);sh.lineTo(-c0/2,0);sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:th,bevelEnabled:true,bevelSize:0.008,bevelThickness:0.008,bevelSegments:2});g.rotateX(Math.PI/2);return g;};
  const mainW=useMemo(()=>wing(0.95,0.42,0.16,0.3),[]);const tailW=useMemo(()=>wing(0.38,0.22,0.1,0.14,0.02),[]);
  const fin=useMemo(()=>{const g=wing(0.36,0.28,0.12,0.2,0.02);g.rotateX(-Math.PI/2);return g;},[]);
  const y0=gear?0.26:0;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s} userData={gear?{}:{float:1}}>
    {gear&&<Shade w={2.0} d={1.9} at={[0,0,0]} h={0.3} o={0.26}/>}
    <group position={[0,y0,0]} rotation={[bank,0,0]}>
      <mesh geometry={body} {...SK}><M c={STORY.WHITE} r={0.4}/></mesh>
      {/* 窓の帯と操縦席（面から少し外） */}
      {[-1,1].map(q=><mesh key={q} position={[0,0.04,q*0.161]} rotation={[0,q>0?0:Math.PI,0]}><planeGeometry args={[0.9,0.035]}/><M c="#4a6680" r={0.2}/></mesh>)}
      <mesh position={[0.78,0.07,0]} rotation={[0,0,-0.5]} scale={[1,0.5,1]} {...SK}><sphereGeometry args={[0.09,14,10]}/><M c="#4a6680" r={0.2}/></mesh>
      {[-1,1].map(q=><React.Fragment key={q}>
        <mesh geometry={mainW} position={[0.1,-0.04,0]} scale={[1,1,q]} {...SK}><meshStandardMaterial color={STORY.WHITE} roughness={0.4} side={THREE.DoubleSide}/></mesh>
        <mesh geometry={tailW} position={[-0.82,0.05,0]} scale={[1,1,q]} {...SK}><meshStandardMaterial color={STORY.WHITE} roughness={0.4} side={THREE.DoubleSide}/></mesh>
        <mesh position={[0.12,-0.13,q*0.42]} rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[0.065,0.055,0.26,18]}/><M c={color} r={0.4}/></mesh>
        <mesh position={[0.255,-0.13,q*0.42]} rotation={[0,Math.PI/2,0]}><circleGeometry args={[0.05,16]}/><M c={STORY.BLACK}/></mesh>
      </React.Fragment>)}
      <mesh geometry={fin} position={[-0.8,0.1,0.01]} {...SK}><meshStandardMaterial color={color} roughness={0.4} side={THREE.DoubleSide}/></mesh>
      {gear&&[[0.6,0],[-0.05,0.2],[-0.05,-0.2]].map(([x,z],i)=><React.Fragment key={i}><Strut a={[x,-0.1,z]} b={[x,-0.2,z]} r={0.012} color={STORY.DARK}/>
        <mesh position={[x,-0.21,z]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.05,0.05,0.04,16]}/><M c={STORY.BLACK}/></mesh></React.Fragment>)}
    </group>
  </group>;};
// 船（貨物船）：船体・甲板・コンテナ・ブリッジ・煙突。海の板（Sea）の上に置く
export const Ship:React.FC<{at?:number[],rotY?:number,s?:number,bob?:number}>=({at=[0,0,0],rotY=0,s=1,bob=0})=>{
  const hull=useMemo(()=>{const sh=new THREE.Shape();sh.moveTo(-1.2,0.25);sh.lineTo(1.0,0.25);sh.quadraticCurveTo(1.35,0.25,1.5,0);sh.quadraticCurveTo(1.35,-0.25,1.0,-0.25);sh.lineTo(-1.2,-0.25);sh.closePath();
    const g=new THREE.ExtrudeGeometry(sh,{depth:0.3,bevelEnabled:true,bevelSize:0.02,bevelThickness:0.02,bevelSegments:2,curveSegments:12});g.rotateX(-Math.PI/2);return g;},[]);
  const C=['#d9584a','#4f86c6','#f2c14e','#6aa07a','#ecebe6'];
  return <group position={[at[0],at[1]+Math.sin(bob)*0.015,at[2]]} rotation={[Math.sin(bob*0.7)*0.015,rotY,0]} scale={s}>
    <mesh geometry={hull} position={[0,-0.08,0]} {...SK}><M c="#3f5a7a" r={0.6}/></mesh>
    {/* 甲板は船体の上面（0.24）より 1.5cm 上に出す。同じ高さにするとちらつく */}
    <mesh position={[0.05,0.245,0]} {...SK}><boxGeometry args={[2.3,0.02,0.44]}/><M c="#b9826a"/></mesh>
    {Array.from({length:10},(_,i)=>{const col=i%5,row=Math.floor(i/5);return <RBox key={i} w={0.28} h={0.13} d={0.36} r={0.008} at={[-0.25+col*0.3,0.24+row*0.13,0]} color={C[(i*3+row)%5]} shadow={false} sink/>;})}
    <RBox w={0.3} h={0.42} d={0.4} r={0.02} at={[-0.9,0.24,0]} color={STORY.WHITE} shadow={false} sink/>
    <mesh position={[-0.747,0.56,0]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[0.34,0.07]}/><M c="#4a6680" r={0.2}/></mesh>
    <mesh position={[-0.98,0.76,0]} {...SK}><cylinderGeometry args={[0.05,0.06,0.2,14]}/><M c={STORY.RED}/></mesh>
  </group>;};
// 海の板：船の下に敷く青い面（波の模様）
export const Sea:React.FC<{at?:number[],w?:number,d?:number,t?:number}>=({at=[0,0,0],w=8,d=5,t=0})=>{
  const tex=canvasTex('sea',256,256,g=>{g.fillStyle='#6fa8d6';g.fillRect(0,0,256,256);g.strokeStyle='rgba(255,255,255,0.35)';g.lineWidth=3;for(let i=0;i<14;i++){const x=rnd(i)*256,y=rnd(i*3)*256;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+14,y-7,x+28,y);g.stroke();}},[Math.round(w/2),Math.round(d/2)]);
  tex.offset.x=(t*0.03)%1;
  return <RBoxSea at={at} w={w} d={d} tex={tex}/>;};
const RBoxSea:React.FC<{at:number[],w:number,d:number,tex:THREE.Texture}>=({at,w,d,tex})=>
  <group position={at as any}>
    <RBox w={w} h={0.06} d={d} r={0.02} at={[0,0,0]} color="#5f97c6" shadow={false}/>
    <mesh position={[0,0.063,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[w-0.04,d-0.04]}/><meshStandardMaterial map={tex} roughness={0.5}/></mesh>
  </group>;

// =====================================================================
// 4) 宇宙と観察
// =====================================================================
// ロケット：胴体・先・羽根3枚・窓・噴射口。fire 0〜1 で炎（不透明）。lift で持ち上がる（宙に浮く印）
export const Rocket:React.FC<{at?:number[],s?:number,fire?:number,lift?:number,t?:number}>=({at=[0,0,0],s=1,fire=0,lift=0,t=0})=>{
  const body=useMemo(()=>lathe([[0,0.12],[0.1,0.12],[0.16,0.22],[0.18,0.6],[0.18,1.1],[0.15,1.35],[0.08,1.55],[0,1.65]],32),[]);
  const nose=useMemo(()=>lathe([[0.166,1.28],[0.155,1.35],[0.085,1.55],[0.03,1.64],[0,1.655]],32),[]);
  const fin=useMemo(()=>{const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(0.2,-0.12);sh.lineTo(0.2,0.1);sh.lineTo(0,0.42);sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:0.03,bevelEnabled:true,bevelSize:0.006,bevelThickness:0.006,bevelSegments:2});g.translate(0,0,-0.015);return g;},[]);
  const fl=0.9+0.1*Math.sin(t*40);
  return <group position={[at[0],at[1]+lift,at[2]]} scale={s} userData={lift>0?{float:1}:{}}>
    {lift<=0&&<Shade w={0.6} d={0.6} at={[0,0,0]} h={1.0} round o={0.3}/>}
    <mesh geometry={body} {...SK}><M c={STORY.WHITE} r={0.4}/></mesh>
    <mesh geometry={nose} {...SK}><M c={STORY.RED} r={0.4}/></mesh>
    <mesh position={[0,0.06,0]}><cylinderGeometry args={[0.07,0.11,0.12,20]}/><M c={STORY.DARK}/></mesh>
    {[0,1,2].map(i=><group key={i} rotation={[0,i*Math.PI*2/3,0]}><mesh geometry={fin} position={[0.16,0.12,0]} {...SK}><M c={STORY.RED} r={0.4}/></mesh></group>)}
    <mesh position={[0,1.0,0.172]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.058,0.058,0.02,24]} /><M c={STORY.STEEL} r={0.3} m={0.5}/></mesh>
    <mesh position={[0,1.0,0.178]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.042,0.042,0.014,24]}/><M c="#4a6680" r={0.2}/></mesh>
    {fire>0.02&&<group position={[0,0,0]} userData={{float:1}}>
      <mesh position={[0,-0.3*fire*fl,0]} rotation={[Math.PI,0,0]} userData={{lintSkip:true}}><coneGeometry args={[0.1,0.6*fire*fl,16]}/><meshBasicMaterial color="#f6a23a" toneMapped={false}/></mesh>
      <mesh position={[0,-0.17*fire*fl,0]} rotation={[Math.PI,0,0]} userData={{lintSkip:true}}><coneGeometry args={[0.055,0.34*fire*fl,12]}/><meshBasicMaterial color="#fde9a8" toneMapped={false}/></mesh>
    </group>}
  </group>;};
// 人工衛星：金色の本体・太陽電池の板2枚・皿のアンテナ。宙に浮く印つき
export const Satellite:React.FC<{at?:number[],rotY?:number,s?:number,tilt?:number}>=({at=[0,2.5,0],rotY=0,s=1,tilt=0.3})=>{
  const tex=canvasTex('satp',128,64,g=>{g.fillStyle='#e8edf2';g.fillRect(0,0,128,64);for(let i=0;i<6;i++)for(let j=0;j<3;j++){g.fillStyle='#2f4f86';g.fillRect(i*21+3,j*21+2,17,17);}});
  return <group position={at as any} rotation={[tilt,rotY,tilt*0.5]} scale={s} userData={{float:1}}>
    <RBox w={0.24} h={0.28} d={0.24} r={0.03} at={[0,-0.14,0]} color={STORY.GOLD} rough={0.4} shadow={false} sink/>
    {[-1,1].map(q=><group key={q}>
      <Strut a={[q*0.12,0,0]} b={[q*0.2,0,0]} r={0.012} color={STORY.STEEL}/>
      <mesh position={[q*0.5,0,0]} {...SK}><boxGeometry args={[0.6,0.015,0.26]}/><M c="#cfd4d9" r={0.4}/></mesh>
      {[-1,1].map(f=><mesh key={f} position={[q*0.5,f*0.011,0]} rotation={[-f*Math.PI/2,0,0]} {...SK}><planeGeometry args={[0.58,0.24]}/><meshStandardMaterial map={tex} roughness={0.3}/></mesh>)}
    </group>)}
    <Strut a={[0,0.14,0]} b={[0,0.22,0]} r={0.01} color={STORY.STEEL}/>
    <mesh position={[0,0.26,0]} rotation={[Math.PI,0,0]} {...SK}><sphereGeometry args={[0.12,24,10,0,Math.PI*2,0,Math.PI*0.35]}/><meshStandardMaterial color={STORY.WHITE} side={THREE.DoubleSide} roughness={0.5}/></mesh>
  </group>;};
// 望遠鏡：三脚・筒（上を向く）・のぞく所
export const Telescope:React.FC<{at?:number[],rotY?:number,s?:number,up?:number}>=({at=[0,0,0],rotY=0,s=1,up=0.6})=>{
  const H=0.85;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.6} d={0.6} at={[0,0,0]} h={0.8} round o={0.3}/>
    {[0,1,2].map(i=>{const a=i/3*Math.PI*2+0.5;return <Strut key={i} a={[Math.cos(a)*0.28,0,Math.sin(a)*0.28]} b={[0,H,0]} r={0.014} color={STORY.WOOD2}/>;})}
    <mesh position={[0,H,0]} {...SK}><sphereGeometry args={[0.045,14,10]}/><M c={STORY.DARK}/></mesh>
    <group position={[0,H+0.05,0]} rotation={[0,0,up]}>
      <mesh rotation={[0,0,Math.PI/2]} position={[0.05,0,0]} {...SK}><cylinderGeometry args={[0.06,0.045,0.6,24]}/><M c={STORY.WHITE} r={0.4}/></mesh>
      <mesh rotation={[0,0,Math.PI/2]} position={[0.36,0,0]} {...SK}><cylinderGeometry args={[0.068,0.068,0.05,24]}/><M c={STORY.GOLD} r={0.3} m={0.5}/></mesh>
      <mesh rotation={[0,0,Math.PI/2]} position={[-0.3,0,0]} {...SK}><cylinderGeometry args={[0.03,0.022,0.12,16]}/><M c={STORY.DARK}/></mesh>
    </group>
  </group>;};
// 顕微鏡：台・曲がった腕・筒・のせる台・レンズ
export const Microscope:React.FC<{at?:number[],rotY?:number,s?:number}>=({at=[0,0,0],rotY=0,s=1})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.24} d={0.3} at={[0,0,0]} h={0.3} o={0.3}/>
    <RBox w={0.2} h={0.03} d={0.26} r={0.012} at={[0,0,0]} color={STORY.DARK} shadow={false}/>
    <Strut a={[0,0.03,-0.09]} b={[0,0.22,-0.1]} r={0.02} color={STORY.STEEL}/>
    <Strut a={[0,0.22,-0.1]} b={[0,0.33,-0.03]} r={0.02} color={STORY.STEEL}/>
    <RBox w={0.14} h={0.012} d={0.14} r={0.004} at={[0,0.13,0.0]} color={STORY.BLACK} shadow={false} sink/>
    <Strut a={[0,0.13,-0.06]} b={[0,0.13,-0.1]} r={0.012} color={STORY.STEEL}/>
    <group position={[0,0.3,0.0]} rotation={[-0.35,0,0]}>
      <mesh {...SK}><cylinderGeometry args={[0.024,0.024,0.22,16]}/><M c={STORY.WHITE} r={0.4}/></mesh>
      <mesh position={[0,0.125,0]} {...SK}><cylinderGeometry args={[0.02,0.028,0.04,16]}/><M c={STORY.DARK}/></mesh>
      <mesh position={[0,-0.13,0]} {...SK}><cylinderGeometry args={[0.03,0.016,0.05,16]}/><M c={STORY.GOLD} r={0.3} m={0.5}/></mesh>
    </group>
    <mesh position={[0.03,0.12,-0.1]} rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[0.022,0.022,0.03,14]}/><M c={STORY.DARK}/></mesh>
  </group>;
