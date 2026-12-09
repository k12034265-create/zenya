// ep19A 試作v2：場面ごとに背景も動きも変わる版（約5〜8秒ごとに別の場所・別の動き）
import React from 'react';
import {AbsoluteFill,Img,useCurrentFrame,getInputProps,Audio,Sequence,staticFile,getStaticFiles} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftCam,ramp,Shade,RBox,useImg} from './SoftKit';
import {useThree} from '@react-three/fiber';
import {Person as TPerson,House,Road,Car,Crowd,Shop as TShop} from './TownKit';
import {Bookshelf,Door,Stamp} from './RoomKit';
import {Sitter,PERSON_S,Chair} from './LifeKit';
import {Medal,Laptop,SafeBox,Shop,TubeRack,ArmBot,LightBeam,WinFlag,GameProp,AiOnPedestal,DeskCalendar,Arena,ScoreFrame,MatchTable,WinCoin,CardStack,TrophyStand,BlackCabinet,SoftChessBoard,SoftPiece,SoftGo,AiBall,sq,TABLE_POS,TABLE_H,AR,COIN_R} from './ArenaKit';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';
import {DUR_RAW,LINES} from './ep19Dur';

const FPS=30;const LINT=!!(getInputProps() as any).lint;
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const LEAD=0.5,GAP=0.45,PRE:{[i:number]:number}={9:1.0,22:1.0};
const DUR=DUR_RAW.map(d=>Math.round(d*FPS)/FPS);
const ST:number[]=[];{let t=LEAD;DUR.forEach((d,i)=>{t+=PRE[i+1]||0;ST.push(t);t+=d+GAP;});}
const st=(i:number)=>ST[i-1];const en=(i:number)=>ST[i-1]+DUR[i-1];
const TF=(i:number,k:number)=>st(i)+DUR[i-1]*k;
export const P2_DUR=Math.round((en(DUR.length)+1.5)*FPS);
const END=P2_DUR/FPS;

const BG:React.FC<{bg:string}>=({bg})=>{const {scene}=useThree();React.useLayoutEffect(()=>{scene.background=new THREE.Color(bg);});return null;};
// 画像を大きく出す板（見本の絵を壁に）
const Pic:React.FC<{img:string,at:number[],w:number,h:number}>=({img,at,w,h})=>{const t=useImg(img);
  return <group position={at as any}><mesh position={[0,0,-0.03]}><boxGeometry args={[w+0.3,h+0.3,0.05]}/><meshStandardMaterial color={'#f4efe6'} roughness={0.6}/></mesh>
    <mesh><planeGeometry args={[w,h]}/>{t?<meshBasicMaterial map={t} toneMapped={false}/>:<meshBasicMaterial color={'#ddd'}/>}</mesh></group>;};
// ---- 舞台（背景色・霧・床）----
const Stage:React.FC<{bg:string,floor:string,fogN?:number,fogF?:number,children?:any}>=({bg,floor,fogN=12,fogF=34,children})=>
  <group>
    <BG bg={bg}/><fog attach="fog" args={[bg,fogN,fogF]}/>
    <hemisphereLight args={['#fff6ea','#b89c7c',1.3]}/><directionalLight position={[5,9,6]} intensity={1.5}/>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,60]}/><meshStandardMaterial color={floor} roughness={1}/></mesh>
    {children}
  </group>;
const BackWall:React.FC<{z?:number,w?:number,h?:number,color:string}>=({z=-6,w=40,h=10,color})=><mesh position={[0,h/2,z-0.1]}><boxGeometry args={[w,h,0.2]}/><meshStandardMaterial color={color} roughness={1}/></mesh>;
const Cam:React.FC<{a:number[],b:number[],la:number[],lb:number[],p:number,fov?:number}>=({a,b,la,lb,p,fov=38})=><SoftCam pos={mix(a,b,ramp(p,0,1))} look={mix(la,lb,ramp(p,0,1))} fov={fov}/>;
const FL:React.FC<{children:any}>=({children})=><group userData={{float:true}}>{children}</group>; // 落下中・舞う物
const bounceY=(p:number,h:number)=>{const q=Math.min(1,Math.max(0,p));return q<1?h*(1-q)*(1-q):0;};

// ---- 各ショット。s=秒, p=ショット内の進み 0〜1 ----
type SP={s:number,p:number,f:number,a:number,b:number};
const ICON_X=[-5.6,-4.0,-2.4,-0.8,0.8,2.4,4.0,5.6];
const Pedestal:React.FC<{x:number,c:string,children?:any}>=({x,c,children})=><group position={[x,0,0]}>
  <Shade w={1.3} d={1.3} at={[0,0,0]} h={0.6} round o={0.34}/>
  <mesh position={[0,0.3,0]}><cylinderGeometry args={[0.55,0.6,0.6,40]}/><meshStandardMaterial color={c} roughness={0.7}/></mesh>{children}</group>;
const Icon:React.FC<{k:number}>=({k})=>{const y=0.6;const c=['#f6efe0','#e8bf78','#e8c04a','#f3efe6','#9aa3b5','#c97b6b','#8fb5a0','#7a9ad0'][k];
  if(k===0)return <SoftPiece at={[0,y,0]} kind="king" s={1.1}/>;
  if(k===1)return <SoftGo at={[0,y,0]} stones={[[3,3,1],[5,4,0],[4,5,1]]} drop={1}/>;
  if(k===2)return <group><mesh position={[0,y+0.32,0]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.28,0.28,0.06,32]}/><meshStandardMaterial color={c} roughness={0.4}/></mesh><RBox w={0.12} h={0.34} d={0.05} r={0.02} at={[0,y,0]} color={'#c43d3d'} shadow={false}/></group>;
  if(k===3)return <CardStack at={[0,y,0]} h={0.5} w={0.4}/>;
  return <RBox w={0.5} h={0.4+((k*3)%3)*0.1} d={0.5} r={0.08} at={[0,y,0]} color={c} shadow={false}/>;};

const Shots:{[k:string]:React.FC<SP>}={
  // 1) 体育館（入口）：8卓とスコア枠。前へ進む
  gym:({s,p,f})=><>
    <Cam a={[0,1.5,12]} b={[0,1.7,8.6]} la={[0,2.7,-8]} lb={[0,2.7,-8]} p={p} fov={40}/>
    <Stage bg={SOFT.SKY} floor={AR.FLOOR} fogN={14} fogF={38}>
      <Arena/><ScoreFrame coins={['h','h','h','h','a','a','a','a']}/>
      {TABLE_POS.map((q,i)=><MatchTable key={i} at={q} f={f+i*37}/>)}
    </Stage></>,
  // 2) 日めくりカレンダー：ページがめくれて、人の側の最後の黄色いコインが紺に変わる
  cal:({s,p})=>{const pg=ramp(p,0.3,0.6),fl=ramp(p,0.72,0.9);
    return <>
    <Cam a={[0.6,1.3,5.6]} b={[1.0,1.3,5.0]} la={[0.8,0.9,0]} lb={[1.0,0.9,0]} p={p}/>
    <Stage bg={'#ffe3ea'} floor={'#f2c8d4'}>
      <BackWall color={'#ffeef2'} z={-3}/>
      <group scale={1.6}><DeskCalendar at={[0,0,0]} flip={pg}/></group>
      <WinFlag at={[1.9,0,0.4]} who="h" flip={fl} h={1.5}/>
    </Stage></>;},
  // 3) 8つの勝負：8つの道具を台に並べ、前に黄色いコイン。終わりに4つが紺に変わる
  eight:({s,p})=><>
    <Cam a={[-6,1.8,5]} b={[6,1.8,5]} la={[-4,0.7,0]} lb={[8,0.7,0]} p={p}/>
    <Stage bg={'#dfeaf2'} floor={'#cfd9e0'}><BackWall color={'#e9f0f5'} z={-3}/><Pic img="ep19/img/03.jpg" at={[0,3.6,-2.95]} w={9.6} h={5.4}/>
      {ICON_X.map((x,i)=>{const flip=i>=4?ramp(p,0.72+(i-4)*0.05,0.8+(i-4)*0.05):0;
        return <Pedestal key={i} x={x} c={'#d8d0c0'}><GameProp k={i} at={[0,0.6,0]}/>
          <WinFlag at={[-0.25,0,1.0]} who="h" flip={flip} h={1.0}/></Pedestal>;})}
    </Stage></>,
  // 4) 消えた4つ：チェス・囲碁・金メダル・パソコン。AIの球の前に紺のコインが順に現れる
  gone:({s,p})=><>
    <Cam a={[-3.6,2.2,4.2]} b={[-0.6,1.5,3.6]} la={[0,0.8,0]} lb={[0,0.8,0]} p={p}/>
    <Stage bg={'#cfe3e0'} floor={'#b7cfcb'}><BackWall color={'#dcebe8'} z={-3}/>
      {[0,1,2,3].map(i=>{const k=ramp(p,0.1+i*0.2,0.22+i*0.2);
        return <Pedestal key={i} x={-2.4+i*1.6} c={'#d8d0c0'}><GameProp k={i} at={[0,0.6,0]}/>
          <AiOnPedestal at={[0.0,0,-1.1]} f={s*30+i*40} s={0.42}/>
          <WinFlag at={[-0.25,0,1.0]} who="h" flip={k} h={1.0}/></Pedestal>;})}
    </Stage></>,
  // 5) 残る4つ：暗い部屋で、金庫・売店・試験管・ロボットアームのスポットが順に点く
  remain:({s,p})=><>
    <Cam a={[0,2.4,9]} b={[0,1.6,4.5]} la={[0,0.6,0]} lb={[0,0.6,0]} p={p}/>
    <Stage bg={'#26304a'} floor={'#39425e'} fogN={8} fogF={22}>
      {[0,1,2,3].map(i=>{const x=-3.6+i*2.4;const on=ramp(p,0.1+i*0.18,0.25+i*0.18);return <group key={i}>
        <mesh position={[x,0.006,0]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><circleGeometry args={[1.3,40]}/><meshBasicMaterial color={'#fff3c4'} transparent opacity={0.8*on} depthWrite={false}/></mesh>
        <group visible={on>0.05}><Pedestal x={x} c={'#e9dfc8'}><GameProp k={4+i} at={[0,0.6,0]}/>
          <AiOnPedestal at={[0,0,-1.1]} f={s*30+i*40} s={0.4}/>
          <WinFlag at={[-0.25,0,1.0]} who="h" flip={0} h={1.0}/></Pedestal></group>
      </group>;})}
    </Stage></>,
  // 6) 東京の夜景：ビルの窓が点き、机へパン
  tokyo:({s,p})=>{const bl=[[-7,3.2],[-5,5],[-3.2,2.4],[-1.4,4.2],[0.6,3.0],[2.4,5.5],[4.4,2.8],[6.4,4.6],[8.2,3.4],[-9,4.2]];
    return <>
    <Cam a={[-5,2.4,6]} b={[1.6,1.5,4.2]} la={[-3,2.6,-4]} lb={[1.2,0.9,0]} p={p} fov={40}/>
    <Stage bg={'#2a3358'} floor={'#4a4f6e'} fogN={10} fogF={40}>
      {bl.map(([x,h],i)=><group key={i}><RBox w={1.5} h={h} d={1.3} r={0.06} at={[x,0,-6+((i*5)%3)*0.5]} color={['#59658f','#6a74a0','#7882ad'][i%3]} shadow={false}/>
        {Array.from({length:Math.floor(h*1.2)}).map((_,j)=><mesh key={j} position={[x+((j%2)?0.35:-0.35),0.5+Math.floor(j/2)*0.7,-6+((i*5)%3)*0.5+0.66]}><planeGeometry args={[0.3,0.3]}/><meshBasicMaterial color={(i+j)%3===0?'#ffe9a0':'#7e86a8'}/></mesh>)}</group>)}
      <RBox w={3} h={0.7} d={1.4} r={0.06} at={[1.2,0,0]} color={AR.WOOD}/>
      <TPerson at={[-0.2,0,0.9]} s={2.2} rotY={0.5} face="smile" cloth="#6fb3d2"/>
      <AiOnPedestal at={[2.2,0.7,0]} f={s*30} s={0.5}/>
    </Stage></>;},
  // 7) 札の山と塔：7倍に積み上がる
  tower:({s,p})=>{const k=ramp(p,0.15,0.55);
    return <>
    <Cam a={[1.4,1.5,5.2]} b={[-0.2,1.4,4.0]} la={[-0.4,1.0,0]} lb={[-0.4,1.0,0]} p={p}/>
    <Stage bg={'#d9ecd2'} floor={'#b5d3a8'}><BackWall color={'#e4f2dc'} z={-2.5}/><Pic img="ep19/img/06.jpg" at={[0,3.0,-2.45]} w={6.4} h={3.6}/>
      <RBox w={3.6} h={0.7} d={1.4} r={0.06} at={[0,0,0]} color={AR.WOOD}/>
      <CardStack at={[-1.0,0.7,0]} h={0.15} w={0.4}/>
      <CardStack at={[1.0,0.7,0]} h={1.05} w={0.4} k={k}/>
      <TPerson at={[-2.3,0,0.6]} s={2.2} rotY={0.9} face="happy" hairStyle="bob" skirt="#c97b9a" cloth="#f3d36b"/>
      <AiOnPedestal at={[0.0,0.7,-0.45]} f={s*30} s={0.5}/>
    </Stage></>;},
  // 8) あなた：遠くから人が歩いてきて、座席札の椅子に座る
  you:({s,p,f})=>{const w=ramp(p,0,0.7),sit=ramp(p,0.7,0.9);
    return <>
    <Cam a={[-3.2,1.1,9]} b={[-5.0,1.0,5.6]} la={[-6,0.8,0]} lb={[-6.6,0.5,3]} p={p} fov={40}/>
    <Stage bg={SOFT.SKY} floor={AR.FLOOR} fogN={14} fogF={38}><Arena/>
      {TABLE_POS.slice(0,4).map((q,i)=><MatchTable key={i} at={q} f={f+i*37} seatCard={i===0?1:0}/>)}
      {w<1?<TPerson at={mix([-3.6,0,9],[-8.3,0,3],w)} s={2.2} rotY={Math.atan2(-4.7,-6)} walk={w*45} face="smile" hairStyle="bob" skirt="#e86a6a" cloth="#f3d36b"/>:<Sitter at={[-7.35,0.52,3]} s={2.2} rotY={Math.PI/2} face="smile" hairStyle="bob" skirt="#e86a6a" cloth="#f3d36b"/>}
    </Stage></>;},
  // 9) 去年は人間の勝ち：舞台で人が万歳、紙ふぶき
  win:({s,p})=>{const conf=Array.from({length:26});
    return <>
    <Cam a={[0,1.2,6.5]} b={[1.2,1.8,5]} la={[0,1.1,0]} lb={[0,1.4,0]} p={p}/>
    <Stage bg={'#7b1f2a'} floor={'#8a5a3b'} fogN={10} fogF={30}>
      <mesh position={[0,3,-3]}><boxGeometry args={[14,6,0.3]}/><meshStandardMaterial color={'#a32a35'} roughness={1}/></mesh>
      <RBox w={2.2} h={0.5} d={1.6} r={0.06} at={[0,0,0]} color={'#f1e7d3'}/>
      <FL><TPerson at={[0,0.5,0.1]} s={2.2} wave={ramp(p,0.2,0.4)} face="happy" cloth="#6fb3d2"/></FL>
      <FL><TPerson at={[-2.0,0,1.0]} s={2.2} rotY={0.5} wave={ramp(p,0.3,0.5)} face="open" kid cloth="#7cc47f"/></FL>
      <FL><TPerson at={[2.2,0,1.0]} s={2.2} rotY={-0.5} wave={ramp(p,0.35,0.55)} face="smile" hairStyle="long" skirt="#b79be0" cloth="#ffffff"/></FL>
      <TPerson at={[3.4,0,0.4]} s={2.2} rotY={-0.7} face="smile" old glasses/>
      <RBox w={0.22} h={0.04} d={0.22} r={0.01} at={[0.8,0.5,0.1]} color={'#7a4a2b'} shadow={false}/>
      <mesh position={[0.8,0.66,0.1]}><cylinderGeometry args={[0.03,0.03,0.24,16]}/><meshStandardMaterial color={'#e8c04a'} roughness={0.4}/></mesh>
      <mesh position={[0.8,0.92,0.1]}><cylinderGeometry args={[0.16,0.06,0.28,24]}/><meshStandardMaterial color={'#e8c04a'} roughness={0.35}/></mesh>
      <FL>{conf.map((_,i)=>{const y=((3.2-((p*2.2+i*0.37)%1)*2.5));return <mesh key={i} position={[(()=>{const x=-2+((i*37)%40)/10;return x>0.3&&x<1.3?x-1.2:x;})(),y,-0.5+((i*13)%10)/10]} rotation={[y,i,0]}><boxGeometry args={[0.1,0.02,0.14]}/><meshStandardMaterial color={['#f2b93b','#6fb3d2','#e86a6a','#7cc47f'][i%4]} roughness={0.6}/></mesh>;})}</FL>
    </Stage></>;},
  // 10) 賞は空：暗い舞台に空の台、人は去っていく
  empty:({s,p})=><>
    <Cam a={[0,1.0,6.5]} b={[0,0.8,4.2]} la={[0,0.7,0]} lb={[0,0.7,0]} p={p}/>
    <Stage bg={'#1d1f2b'} floor={'#2c2d3c'} fogN={6} fogF={18}><BackWall color={'#242636'} z={-3}/>
      <TrophyStand at={[0,0,0]} spot={1}/>
      <TPerson at={mix([1.6,0,-0.5],[5.5,0,-3.5],ramp(p,0.05,1))} s={2.2} rotY={2.23} walk={p*70} face="flat" cloth="#8aa2d0"/>
    </Stage></>,
  // 11) 予告：廊下の4つの扉が順に開く
  doors:({s,p})=>{const open=(i:number)=>ramp(p,0.12+i*0.2,0.3+i*0.2);const cols=['#7fb5a8','#d9a35a','#8a9bd0','#d97b7b'];
    return <>
    <Cam a={[-5,1.5,4.5]} b={[5.5,1.5,4.5]} la={[-3,1.4,0]} lb={[8,1.4,0]} p={p} fov={40}/>
    <Stage bg={'#d6ecf5'} floor={'#9fc3d6'}><BackWall color={'#e5f3fa'} z={0.05}/>
      {cols.map((c,i)=>{const x=-3+i*3.2;return <group key={i} position={[x,0,0]}>
        {/* 戸口の奥の色（次の世界）：壁の面から少し手前 */}
        <mesh position={[0,1.1,0.07]}><planeGeometry args={[1.5,2.2]}/><meshBasicMaterial color={c}/></mesh>
        {/* 枠（壁の面に接して手前へ0.1） */}
        <RBox w={0.14} h={2.35} d={0.1} r={0.03} at={[-0.82,0,0.05]} color={'#f8f4ea'} shadow={false}/>
        <RBox w={0.14} h={2.35} d={0.1} r={0.03} at={[0.82,0,0.05]} color={'#f8f4ea'} shadow={false}/>
        <RBox w={1.78} h={0.14} d={0.1} r={0.03} at={[0,2.21,0.05]} color={'#f8f4ea'} shadow={false}/>
        {/* 扉：左の蝶番（枠の内側の縁）を軸に、手前へ開く */}
        <group position={[-0.75,0,0.17]} rotation={[0,-open(i)*1.45,0]}>
          <RBox w={1.5} h={2.2} d={0.06} r={0.02} at={[0.75,0,0]} color={['#2f8f84','#e08a22','#4a55c9','#d65a5a'][i]} shadow={false}/>
          <mesh position={[1.3,1.0,0.045]}><sphereGeometry args={[0.06,16,12]}/><meshStandardMaterial color={'#f1e2b0'} roughness={0.4}/></mesh>
        </group>
      </group>;})}
    </Stage></>;},
  // 12) 最後の1つ：黒い扉、すき間から細い光が広がる。小さな人影
  last:({s,p})=><>
    <Cam a={[0,1.3,7]} b={[0,1.3,4.3]} la={[0,1.2,0]} lb={[0,1.2,0]} p={p}/>
    <Stage bg={'#14151d'} floor={'#22232f'} fogN={6} fogF={18}><BackWall color={'#2b2d3d'} z={0.05}/>
      <RBox w={1.9} h={2.5} d={0.1} r={0.03} at={[0,0,0.05]} color={'#3a3c4e'} shadow={false}/>
      <mesh position={[0.25*ramp(p,0.2,1),1.2,0.12]}><planeGeometry args={[0.5*ramp(p,0.2,1)+0.02,2.3]}/><meshBasicMaterial color={'#fff2c9'}/></mesh>
      <RBox w={1.8} h={2.3} d={0.06} r={0.02} at={[-0.9,0,0.14]} color={'#0e0f14'} shadow={false}/>
      <TPerson at={[0,0,2.2]} s={2.2} rotY={Math.PI} cloth="#c8d0e8"/>
    </Stage></>,
  // 13) チェスの部屋：木の壁の部屋にゆっくり入る
  parlor:({s,p})=><>
    <Cam a={[-1,1.2,6]} b={[0.4,1.3,3.6]} la={[0,0.9,0]} lb={[0,0.9,0]} p={p}/>
    <Stage bg={'#27304f'} floor={'#3b4a74'}><BackWall color={'#2f4a6b'} z={-3}/><Pic img="ep19/img/04.jpg" at={[0,2.7,-2.95]} w={5.2} h={2.9}/>
      <mesh position={[0,0.004,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[2.6,48]}/><meshStandardMaterial color={'#8e2f36'} roughness={1}/></mesh>
      <MatchTable at={[0,0,0]} aiOn={false}><SoftChessBoard at={[0,TABLE_H,0]}>{[[0,3],[1,2],[1,3],[1,4]].map(([i,j],k)=><SoftPiece key={k} at={sq(i,j)} kind={k===0?'king':'pawn'} s={0.62}/>)}{[[7,4],[6,3],[6,4],[6,5]].map(([i,j],k)=><SoftPiece key={k} at={sq(i,j)} kind={k===0?'king':'pawn'} dark s={0.62}/>)}</SoftChessBoard></MatchTable>
      <BlackCabinet at={[1.6,0,0]} rotY={-Math.PI/2} lamps={0.25}/>
    </Stage></>,
  // 14) 1997：駒が動き人の駒が減る。人が頭を抱える
  game:({s,p})=>{const gone=Math.min(3,Math.floor(p*4));const adv=Math.min(3,Math.floor(p*4));
    return <>
    <Cam a={[-2.0,1.7,4.0]} b={[-0.8,2.0,3.0]} la={[-0.4,0.9,0]} lb={[0,0.8,0]} p={p}/>
    <Stage bg={'#27304f'} floor={'#3b4a74'}><BackWall color={'#33406b'} z={-3}/>
      <MatchTable at={[0,0,0]} aiOn={false}><SoftChessBoard at={[0,TABLE_H,0]}>
        {[[0,3],[1,2],[1,3],[1,4]].map(([i,j],k)=>k>=1&&k-1<gone?null:<SoftPiece key={k} at={sq(i,j)} kind={k===0?'king':'pawn'} s={0.62}/>)}
        {[[7,4],[6,3],[6,4],[6,5]].map(([i,j],k)=><SoftPiece key={k} at={sq(k>=1&&k-1<adv?i-1:i,j)} kind={k===0?'king':'pawn'} dark s={0.62}/>)}
      </SoftChessBoard></MatchTable>
      <Sitter at={[-1.35,0.52,0]} s={2.2} rotY={Math.PI/2} arm={ramp(p,0.4,0.8)} face="flat" cloth="#e8a65a"/>
      <BlackCabinet at={[1.6,0,0]} rotY={-Math.PI/2} lamps={ramp(p,0,1)}/>
    </Stage></>;},
  // 15) 19手で投了：王が倒れ、人が立ち上がって離れる
  resign:({s,p})=>{const fall=ramp(p,0.2,0.4);const up=ramp(p,0.45,0.6),walk=ramp(p,0.6,1);
    return <>
    <Cam a={[-1.0,1.7,3.4]} b={[-0.6,1.6,2.6]} la={[0,0.9,0]} lb={[-0.8,0.9,0]} p={p}/>
    <Stage bg={'#27304f'} floor={'#3b4a74'}><BackWall color={'#33406b'} z={-3}/>
      <MatchTable at={[0,0,0]} aiOn={false}><SoftChessBoard at={[0,TABLE_H,0]}>
        <SoftPiece at={sq(0,3)} kind="king" fall={fall} s={0.62}/><SoftPiece at={sq(7,4)} kind="king" dark s={0.62}/><SoftPiece at={sq(6,4)} dark s={0.62}/></SoftChessBoard></MatchTable>
      {up<=0?<Sitter at={[-1.35,0.52,0]} s={2.2} rotY={Math.PI/2} arm={1} face="flat" cloth="#e8a65a"/>:<TPerson at={[-2.05-walk*1.5,0,walk*1.2]} s={2.2} rotY={-1.07} walk={walk*40} face="flat" cloth="#e8a65a"/>}
      <BlackCabinet at={[1.6,0,0]} rotY={-Math.PI/2} lamps={1}/>
    </Stage></>;},
  // 16) クイズ：コインが3つの門（5年・19年・40年）を転がって通り過ぎる
  quiz:({s,p})=>{const x=-5+9*ramp(p,0.05,0.95);
    return <>
    <Cam a={[-5,1.6,7]} b={[2,1.6,7]} la={[-4,0.8,0]} lb={[3,0.8,0]} p={p} fov={40}/>
    <Stage bg={'#e6d9f0'} floor={'#d8c9e6'}><BackWall color={'#efe6f6'} z={-3}/>
      {[0,1,2].map(i=>{const gx=-2.2+i*3.2;const c=['#e8a65a','#7cc47f','#6fb3d2'][i];return <group key={i} position={[gx,0,0]}>
        <RBox w={0.25} h={2.2} d={0.25} r={0.06} at={[-0.9,0,0]} color={c}/><RBox w={0.25} h={2.2} d={0.25} r={0.06} at={[0.9,0,0]} color={c}/><RBox w={2.05} h={0.3} d={0.3} r={0.06} at={[0,2.2,0]} color={c}/></group>;})}
      <RBox w={11} h={0.03} d={0.5} r={0.01} at={[-0.5,0,0]} color={'#c9b79a'} shadow={false}/>
      <TPerson at={[x,0,0.8]} s={2.2} rotY={Math.PI/2} walk={x*5} face="smile" cloth="#f2b93b"/>
    </Stage></>;},
  // 17) 正解は19年：畳と障子の囲碁の部屋。石が置かれる
  goroom:({s,p})=>{const d=ramp(p,0.45,0.6);
    return <>
    <Cam a={[0.4,2.0,4.2]} b={[0.1,1.7,3.2]} la={[-0.2,0.5,0]} lb={[-0.2,0.4,0]} p={p}/>
    <Stage bg={'#efe6cf'} floor={'#9fb06b'}><BackWall color={'#f6efd9'} z={-3}/><Pic img="ep19/img/05.jpg" at={[2.2,2.4,-2.95]} w={3.6} h={2.0}/>
      {[-3,-1.5,0,1.5,3].map(x=><mesh key={x} position={[x,1.4,-2.97]}><boxGeometry args={[1.4,2.4,0.05]}/><meshBasicMaterial color={'#fffaf0'}/></mesh>)}
      <RBox w={1.5} h={0.04} d={1.5} r={0.01} at={[0,0,0]} color={'#8aa05a'} shadow={false}/>
      <SoftGo at={[0,0.0,0]} stones={[[2,2,1],[6,2,0],[2,6,0],[6,6,1],[4,4,1],[3,5,0],[5,3,1]]} drop={d}/>
      <TPerson at={[-1.4,0,0]} s={2.2} rotY={Math.PI/2} face="flat" cloth="#7cc47f"/>
      <AiOnPedestal at={[1.3,0,0]} f={s*30} s={0.4}/>
    </Stage></>;},
  // 18) 引退：人が窓の光のほうへ歩き去る。AIの球は残る
  retire:({s,p})=>{const w=ramp(p,0.2,1);
    return <>
    <Cam a={[-2.5,1.3,5]} b={[-1.2,1.2,3.2]} la={[0,1.1,-2]} lb={[0,1.1,-2.5]} p={p}/>
    <Stage bg={'#d8e4f2'} floor={'#c9bfae'}><BackWall color={'#e7edf6'} z={-3}/>
      <Pic img="ep19/img/19.jpg" at={[0.6,2.2,-2.95]} w={5.4} h={3.0}/>
      <TPerson at={[-0.6+w*0.8,0,0.5-w*2.2]} s={2.2} rotY={Math.PI} walk={w*50} face="smile" cloth="#7cc47f"/>
      <RBox w={1.6} h={0.6} d={1.0} r={0.06} at={[-2.2,0,0]} color={AR.WOOD}/><AiOnPedestal at={[-2.2,0.6,0]} f={s*30} s={0.5}/>
    </Stage></>;},
  // ===== 17〜90行（最初の2分のあと）=====
  // 17) 数学：黒板の教室、メダルとAI
  math:({s,p})=><>
    <Cam a={[-3.4,1.6,6.4]} b={[1.6,1.5,5.2]} la={[0,1.0,0]} lb={[0.4,1.1,0]} p={p}/>
    <Stage bg={'#cfe3f0'} floor={'#9fbfd3'}><BackWall color={'#dfeef7'} z={-3}/>
      <RBox w={6} h={2.4} d={0.12} r={0.05} at={[0,1.0,-2.94]} color={'#2f5d50'}/>
      <RBox w={2.6} h={0.7} d={1.2} r={0.06} at={[0,0,0]} color={AR.WOOD}/>
      <Medal at={[0.3,0.7,0.1]}/><AiOnPedestal at={[-0.8,0.7,0]} f={s*30} s={0.5}/>
      <TPerson at={[2.3,0,0.8]} s={2.2} rotY={-0.7} face="open" kid hairStyle="twin" cloth="#e86a6a"/>
      <TPerson at={[-2.5,0,0.9]} s={2.2} rotY={0.7} face="smile" glasses cloth="#7cc47f"/>
    </Stage></>,
  // 18) プログラミング：3卓、真ん中がAI
  lab:({s,p,f})=><>
    <Cam a={[-5,1.8,7.5]} b={[3,1.6,6.5]} la={[-1,0.8,0]} lb={[1,0.8,0]} p={p}/>
    <Stage bg={'#e4f0d6'} floor={'#b9d6a0'}><BackWall color={'#eef6e4'} z={-3}/>
      {[-3.4,0,3.4].map((x,i)=><MatchTable key={i} at={[x,0,0]} f={f+i*29} aiOn={i===1}><Laptop at={[i===1?-0.45:0,TABLE_H,0.1]}/></MatchTable>)}
      <Sitter at={[-4.75,0.52,0]} s={2.2} rotY={Math.PI/2} arm={1} face="smile" cloth="#f3d36b"/>
      <RSeat at={[4.75,0,0]} arm={1} face="happy" hairStyle="bob" skirt="#7a9ad0" cloth="#ffffff"/>
    </Stage></>,
  // 19) 東京で人が勝った：机に向かって書く人
  write:({s,p})=><>
    <Cam a={[2.6,1.5,4.4]} b={[1.2,1.4,3.6]} la={[0,0.9,0]} lb={[-0.4,1.0,0]} p={p}/>
    <Stage bg={'#f6e2c8'} floor={'#e0bf95'}><BackWall color={'#fbefdc'} z={-3}/>
      <MatchTable at={[0,0,0]} aiOn={false}><Laptop at={[0,TABLE_H,0.1]}/></MatchTable>
      <Sitter at={[-1.35,0.52,0]} s={2.2} rotY={Math.PI/2} arm={1} face="happy" cloth="#6fb3d2" hairStyle="short"/>
      <TPerson at={[1.9,0,1.0]} s={2.2} rotY={-0.9} face="smile" glasses cloth="#c97b9a" hairStyle="long" skirt="#c97b9a"/>
    </Stage></>,
  // 21) 受賞者なしの賞：空のトロフィー台3つ（明るい色）
  award3:({s,p})=><>
    <Cam a={[-4,1.6,6.5]} b={[3,1.7,6.0]} la={[-1,1.0,0]} lb={[1,1.0,0]} p={p}/>
    <Stage bg={'#eadcf5'} floor={'#cdb8e0'}><BackWall color={'#f3eaf9'} z={-3}/>
      {[-3,0,3].map((x,i)=><TrophyStand key={i} at={[x,0,0]} spot={0.8}/>)}
      <TPerson at={[4.6,0,1.4]} s={2.2} rotY={-1.9} face="flat" cloth="#6fb3d2"/>
    </Stage></>,
  // 22) 19年→9年→約1年：道に旗が並ぶ（間が縮む）
  years:({s,p})=>{const w=ramp(p,0.05,0.95);
    return <>
    <Cam a={[-6,1.6,6.5]} b={[3.5,1.6,6.5]} la={[-4,1,0]} lb={[5,1,0]} p={p}/>
    <Stage bg={'#d8ecf7'} floor={'#b8d9a0'}><BackWall color={'#e6f3fa'} z={-4}/>
      <Road len={20} w={1.4} at={[0,0,0]} rotY={Math.PI/2} walk={0}/>
      {[[-6,'h'],[0,'a'],[4,'a'],[6.2,'a']].map(([x,w2]:any,i)=><WinFlag key={i} at={[x,0,-1.2]} who={w2} flip={0} h={1.3}/>)}
      <TPerson at={[-6.5+w*14,0,0.2]} s={2.2} rotY={Math.PI/2} walk={w*60} face="smile" cloth="#f2b93b"/>
    </Stage></>;},
  // 23) 自分と何億回も対戦するAI
  selfplay:({s,p,f})=><>
    <Cam a={[-6,1.6,5]} b={[4,1.7,5]} la={[-3,0.9,0]} lb={[3,0.9,0]} p={p}/>
    <Stage bg={'#2c3a78'} floor={'#3d4d92'}><BackWall color={'#34428a'} z={-3}/>
      {[-4.5,-3,-1.5,0,1.5,3,4.5].map((x,i)=><group key={i}><RBox w={0.9} h={0.55} d={0.9} r={0.08} at={[x,0,0]} color={'#cfd6ee'}/><AiOnPedestal at={[x,0.55,0]} f={f+i*17} s={0.34}/></group>)}
      <SoftChessBoard at={[-0.75,0.0,1.4]}><SoftPiece at={sq(3,3)} kind="king" s={0.62}/></SoftChessBoard>
    </Stage></>,
  // 24) チェスは人間同士で今も指される
  humanplay:({s,p})=><>
    <Cam a={[-2.5,1.8,5]} b={[2,1.6,4.2]} la={[-1,0.9,0]} lb={[1,0.9,0]} p={p}/>
    <Stage bg={'#f7e3c0'} floor={'#e0b98a'}><BackWall color={'#fdf0d8'} z={-3}/>
      {[-2.2,2.2].map((x,i)=><MatchTable key={i} at={[x,0,0]} aiOn={false}><SoftChessBoard at={[0,TABLE_H,0]}><SoftPiece at={sq(0,3)} kind="king" s={0.62}/><SoftPiece at={sq(7,4)} kind="king" dark s={0.62}/><SoftPiece at={sq(3,3)} s={0.62}/><SoftPiece at={sq(4,4)} dark s={0.62}/></SoftChessBoard></MatchTable>)}
      <Sitter at={[-3.55,0.52,0]} s={2.2} rotY={Math.PI/2} arm={1} face="smile" cloth="#e8a65a"/><RSeat at={[-0.85,0,0]} arm={1} face="flat" hairStyle="bob" skirt="#b79be0" cloth="#ffffff"/>
      <Sitter at={[0.85,0.52,0]} s={2.2} rotY={Math.PI/2} arm={1} face="happy" hair="#e6e6e6" cloth="#9aa3b5"/><RSeat at={[3.55,0,0]} arm={1} face="open" hairStyle="twin" skirt="#7cc47f" cloth="#e86a6a"/>
    </Stage></>,
  // 25) ハッキング競技の部屋
  hackroom:({s,p,f})=><>
    <Cam a={[-3,1.7,6]} b={[2.5,1.5,5]} la={[0,1.0,0]} lb={[0.5,1.0,0]} p={p}/>
    <Stage bg={'#1f5c68'} floor={'#17464f'}><BackWall color={'#26707e'} z={-3}/>
      {[-3.6,0,3.6].map((x,i)=><BlackCabinet key={i} at={[x,0,-2.0]} lamps={ramp(p,0,1)}/>)}
      <MatchTable at={[0,0,0.6]} f={f} aiOn={false}><Laptop at={[0,TABLE_H,0.1]}/></MatchTable>
      <Sitter at={[-1.35,0.52,0.6]} s={2.2} rotY={Math.PI/2} arm={1} face="flat" cloth="#f3d36b"/>
    </Stage></>,
  // 26) 穴を空けた金庫
  safe1:({s,p})=><>
    <Cam a={[-2.5,1.3,5]} b={[1.5,1.5,4.2]} la={[0,0.9,0]} lb={[0.3,1.0,0]} p={p}/>
    <Stage bg={'#d8d0f0'} floor={'#bcb0de'}><BackWall color={'#e6e0f6'} z={-3}/>
      <RBox w={2.6} h={0.7} d={1.2} r={0.06} at={[0,0,0]} color={AR.WOOD}/><SafeBox at={[0,0.7,0]}/>
      <FL><TPerson at={[2.3,0,0.9]} s={2.2} rotY={-0.7} face="open" cloth="#7cc47f" wave={ramp(p,0.4,0.6)}/></FL>
      <TPerson at={[-2.3,0,0.9]} s={2.2} rotY={0.7} face="smile" hairStyle="bun" skirt="#e86a6a" cloth="#f3d36b"/>
    </Stage></>,
  // 27) 36問と32問：2枚の板にタイル
  grid36:({s,p})=>{const tile=(n:number,x0:number,c:string,miss:number)=>Array.from({length:n}).map((_,i)=><RBox key={i} w={0.34} h={0.34} d={0.05} r={0.02} at={[x0+(i%6)*0.42,0.85+Math.floor(i/6)*0.42,-2.875]} color={i>=n-miss?'#efe9dc':c} shadow={false}/>);
    return <>
    <Cam a={[0,1.7,6.6]} b={[0,1.9,5.6]} la={[0,1.6,0]} lb={[0,1.7,0]} p={p}/>
    <Stage bg={'#e9f0fb'} floor={'#c3d3ea'}><BackWall color={'#f2f6fd'} z={-3}/>
      <RBox w={3.2} h={3.0} d={0.1} r={0.05} at={[-2.6,0.7,-2.95]} color={'#f6d878'}/><RBox w={3.2} h={3.0} d={0.1} r={0.05} at={[2.6,0.7,-2.95]} color={'#7a8fd0'}/>
      {tile(36,-3.65,'#c98a00',0)}{tile(36,1.55,'#233b7a',4)}
      <TPerson at={[-3.2,0,0.6]} s={2.2} face="happy" cloth="#f3d36b"/><TPerson at={[-2.2,0,0.9]} s={2.2} rotY={0.2} face="open" hairStyle="bob" skirt="#7cc47f" cloth="#ffffff"/>
      <AiOnPedestal at={[2.6,0.55,0.5]} f={s*30} s={0.5}/><RBox w={1.0} h={0.55} d={1.0} r={0.08} at={[2.6,0,0.5]} color={'#cfd6ee'}/>
    </Stage></>;},
  // 28) AIを使うチームは3.2倍速い：2卓
  race:({s,p,f})=><>
    <Cam a={[-5,1.7,6]} b={[5,1.7,6]} la={[-2,0.9,0]} lb={[2,0.9,0]} p={p}/>
    <Stage bg={'#ffe9c9'} floor={'#e8c79c'}><BackWall color={'#fff3df'} z={-3}/>
      <MatchTable at={[-3,0,0]} f={f} aiOn={false}><Laptop at={[0,TABLE_H,0.1]}/></MatchTable><MatchTable at={[3,0,0]} f={f+9} aiOn><Laptop at={[-0.45,TABLE_H,0.1]}/></MatchTable>
      <Sitter at={[-4.35,0.52,0]} s={2.2} rotY={Math.PI/2} arm={1} face="flat" cloth="#f3d36b"/><Sitter at={[1.65,0.52,0]} s={2.2} rotY={Math.PI/2} arm={1} face="open" hairStyle="bob" skirt="#7a9ad0" cloth="#ffffff"/>
    </Stage></>,
  // 29) ぐらついている金庫（別の色・低い角度）
  safe2:({s,p})=><>
    <Cam a={[3,0.9,5.4]} b={[-1,1.2,4.4]} la={[0,0.9,0]} lb={[0,1.0,0]} p={p}/>
    <Stage bg={'#f3d9d0'} floor={'#dfb5a6'}><BackWall color={'#fbe9e2'} z={-3}/>
      <RBox w={2.6} h={0.7} d={1.2} r={0.06} at={[0,0,0]} color={AR.WOOD}/><SafeBox at={[0,0.7,0]} rotY={0.4}/>
      <TPerson at={[-2.4,0,1.0]} s={2.2} rotY={0.8} face="flat" cloth="#6fb3d2" glasses/>
    </Stage></>,
  // 30) 2027年にハッキングの卓が裏返る
  cal27:({s,p})=>{const pg=ramp(p,0.25,0.55),fl=ramp(p,0.6,0.9);
    return <>
    <Cam a={[0.2,1.4,5.8]} b={[0.8,1.3,5.0]} la={[0.4,0.9,0]} lb={[0.8,0.9,0]} p={p}/>
    <Stage bg={'#fbe0b8'} floor={'#efc690'}><BackWall color={'#fdeccd'} z={-3}/>
      <group scale={1.5}><DeskCalendar at={[-0.4,0,0]} flip={pg} a="2026" b="2027"/></group>
      <WinFlag at={[2.2,0,0.4]} who="h" flip={fl} h={1.5}/>
    </Stage></>;},
  // 31) 会社を回す卓
  office:({s,p})=><>
    <Cam a={[-3.5,1.6,6.2]} b={[2.5,1.5,5.2]} la={[0,1.0,0]} lb={[0.3,1.0,0]} p={p}/>
    <Stage bg={'#fff1c9'} floor={'#ecd49a'}><BackWall color={'#fff8e2'} z={-3}/>
      <Bookshelf at={[-3.6,0,-2.7]} w={1.6} h={2.4}/><Bookshelf at={[3.6,0,-2.7]} w={1.6} h={2.4} seed={3}/>
      <RBox w={2.8} h={0.7} d={1.2} r={0.06} at={[0,0,0]} color={AR.WOOD}/><AiOnPedestal at={[0,0.7,0]} f={s*30} s={0.5}/>
      <TPerson at={[-2.3,0,1.0]} s={2.2} rotY={0.8} face="smile" cloth="#7a9ad0"/><TPerson at={[2.3,0,1.0]} s={2.2} rotY={-0.8} face="flat" hairStyle="bun" skirt="#c97b9a" cloth="#ffffff"/>
    </Stage></>,
  // 32) 売店：赤字・タングステン・青いブレザー
  shopA:({s,p})=><>
    <Cam a={[-3,1.5,5.4]} b={[1.5,1.4,4.4]} la={[0,0.9,0]} lb={[0.2,1.0,0]} p={p}/>
    <Stage bg={'#ffe1cf'} floor={'#efc2a3'}><BackWall color={'#fff0e6'} z={-3}/>
      <RBox w={3.0} h={0.7} d={1.2} r={0.06} at={[0,0,0]} color={AR.WOOD}/><Shop at={[-0.4,0.7,0]}/>
      {[[0.9,0],[1.15,0],[1.02,0.24]].map(([x,y]:any,i)=><RBox key={i} w={0.24} h={0.24} d={0.24} r={0.03} at={[x,0.7+y,0.1]} color={'#8d97a6'} shadow={false}/>)}
      <AiOnPedestal at={[-1.2,0.7,0.1]} f={s*30} s={0.4}/>
      <TPerson at={[2.4,0,1.0]} s={2.2} rotY={-0.8} face="wink" cloth="#3b6ed0" hairStyle="short"/>
    </Stage></>,
  // 33) 第2期：玉ねぎと偽のCEO
  shopB:({s,p})=><>
    <Cam a={[3,1.5,5.6]} b={[-1.5,1.4,4.6]} la={[0,0.9,0]} lb={[-0.2,1.0,0]} p={p}/>
    <Stage bg={'#fff0cf'} floor={'#ecd29f'}><BackWall color={'#fff8e4'} z={-3}/>
      <RBox w={3.0} h={0.7} d={1.2} r={0.06} at={[0,0,0]} color={AR.WOOD}/><Shop at={[0.5,0.7,0]}/>
      {[[-0.9,0.1],[-1.2,0],[-0.6,0.15],[-1.05,0.3]].map(([x,z]:any,i)=><RBox key={i} w={0.22} h={0.22} d={0.22} r={0.1} at={[x,0.7,z]} color={'#e8c070'} shadow={false}/>)}
      <TPerson at={[-2.4,0,1.0]} s={2.2} rotY={0.8} face="wink" cloth="#2f3a4a" glasses hairStyle="short"/>
    </Stage></>,
  // 34) AIのCEOが店長を見張る
  ceo:({s,p})=><>
    <Cam a={[-3,1.8,6]} b={[2,1.7,5.2]} la={[0,1.3,0]} lb={[0.3,1.2,0]} p={p}/>
    <Stage bg={'#e9e0ff'} floor={'#cbbcee'}><BackWall color={'#f3eeff'} z={-3}/>
      <RBox w={1.2} h={0.55} d={1.2} r={0.08} at={[-1.6,0,0]} color={'#cfd6ee'}/><AiOnPedestal at={[-1.6,0.55,0]} f={s*30} s={0.34}/>
      <RBox w={1.2} h={1.3} d={1.2} r={0.08} at={[1.6,0,0]} color={'#f2d57a'}/><AiOnPedestal at={[1.6,1.3,0]} f={s*30+40} s={0.5}/>
    </Stage></>,
  // 35) 棚に並べているのは人間
  stock:({s,p})=>{const w=ramp(p,0.05,0.95);
    return <>
    <Cam a={[-3,1.5,6]} b={[3,1.5,6]} la={[-1,1.0,0]} lb={[2,1.0,0]} p={p}/>
    <Stage bg={'#fff0d6'} floor={'#ecd1a2'}><BackWall color={'#fff8ea'} z={-3}/>
      <Bookshelf at={[-3,0,-2.6]} w={2.2} h={2.0} seed={5}/><Bookshelf at={[0.2,0,-2.6]} w={2.2} h={2.0} seed={8}/><Bookshelf at={[3.4,0,-2.6]} w={2.2} h={2.0} seed={2}/>
      <TPerson at={[-4+w*8,0,-1.2]} s={2.2} rotY={Math.PI/2} walk={w*50} face="smile" cloth="#7cc47f" bag/>
    </Stage></>;},
  // 36) GDPval：44の職業の机
  gdp1:({s,p,f})=><>
    <Cam a={[-7,3.2,9]} b={[5,2.6,8]} la={[-2,0.8,0]} lb={[2,0.8,0]} p={p}/>
    <Stage bg={'#e0ecff'} floor={'#b9cdea'} fogN={16} fogF={44}><BackWall color={'#ecf3ff'} z={-6} />
      {[[-6,0,2],[-2,0,2],[2,0,2],[6,0,2],[-4,0,-2.5],[0,0,-2.5],[4,0,-2.5]].map((q,i)=><MatchTable key={i} at={q} f={f+i*19} aiOn={false}><Laptop at={[0,TABLE_H,0.1]}/></MatchTable>)}
      {[[-7.35,2],[-3.35,2],[0.65,2],[-5.35,-2.5],[-1.35,-2.5]].map(([x,z]:any,i)=><Sitter key={i} at={[x,0.52,z]} s={2.2} rotY={Math.PI/2} arm={1} face={i%2?'flat':'smile'} cloth={['#f3d36b','#7cc47f','#6fb3d2','#e86a6a','#b79be0'][i]}/>)}
    </Stage></>,
  // 37) 約半分・100倍速い
  gdp2:({s,p,f})=><>
    <Cam a={[0,1.4,5.2]} b={[0,1.6,4.6]} la={[0,0.9,0]} lb={[0,1.0,0]} p={p}/>
    <Stage bg={'#e6f6ee'} floor={'#bfe0cd'}><BackWall color={'#f0faf5'} z={-3}/>
      <MatchTable at={[0,0,0]} f={f} aiOn><Laptop at={[-0.45,TABLE_H,0.1]}/></MatchTable>
      <Sitter at={[-1.35,0.52,0]} s={2.2} rotY={Math.PI/2} arm={1} face="flat" cloth="#6fb3d2"/>
    </Stage></>,
  // 38) 難しい実務だけ：書類の山
  gdp3:({s,p})=><>
    <Cam a={[-2.5,1.8,6]} b={[2.5,2.2,5.4]} la={[0,1.4,0]} lb={[0.3,1.7,0]} p={p}/>
    <Stage bg={'#ece3f7'} floor={'#cfc0e4'}><BackWall color={'#f5eefb'} z={-3}/>
      <Bookshelf at={[0,0,-2.6]} w={4.5} h={3.2} n={7} seed={11}/>
      <TPerson at={[-1.8,0,1.2]} s={2.2} rotY={0.4} face="open" cloth="#f3d36b"/>
      <RBox w={1.2} h={0.5} d={1.0} r={0.06} at={[1.8,0,1.0]} color={AR.WOOD}/><CardStack at={[1.8,0.5,1.0]} h={0.9} w={0.5}/>
    </Stage></>,
  // 39・40) 半分と12%の間：道の上、AIが速く進む
  gap:({s,p})=>{const x=-4+8*ramp(p,0.1,0.95);
    return <>
    <Cam a={[-5.5,1.7,6.5]} b={[4,1.7,6.5]} la={[-3,1,0]} lb={[3,1,0]} p={p}/>
    <Stage bg={'#dff0e6'} floor={'#b5d9bf'}><BackWall color={'#eaf6ef'} z={-4}/>
      <Road len={20} w={1.4} at={[0,0,0]} rotY={Math.PI/2} walk={0}/>
      <WinFlag at={[-4,0,-1.2]} who="a" flip={0} h={1.2}/><WinFlag at={[4,0,-1.2]} who="h" flip={0} h={1.2}/>
      <RBox w={0.7} h={0.3} d={0.7} r={0.06} at={[x,0,0]} color={'#cfd6ee'}/><AiOnPedestal at={[x,0.3,0]} f={s*30} s={0.34}/>
    </Stage></>;},
  // 41) もしも：2028年月曜の朝、会社の机にAI
  mon1:({s,p})=>{const w=ramp(p,0,0.8);
    return <>
    <Cam a={[-3.2,1.6,6.8]} b={[1.8,1.5,5.4]} la={[0,1.0,0]} lb={[0.4,1.0,0]} p={p}/>
    <Stage bg={'#dff1ff'} floor={'#b8d6ec'}><BackWall color={'#eaf6ff'} z={-3}/>
      <RBox w={2.6} h={0.7} d={1.2} r={0.06} at={[0,0,0]} color={AR.WOOD}/><AiOnPedestal at={[0.3,0.7,0]} f={s*30} s={0.5}/>
      <TPerson at={[-4+w*2.2,0,1.6-w*0.4]} s={2.2} rotY={Math.PI/2} walk={w*40} face="smile" cloth="#f3d36b" bag/>
    </Stage></>;},
  // 42) 1行だけ頼む
  ask:({s,p})=><>
    <Cam a={[2.4,1.5,4.2]} b={[0.8,1.4,3.6]} la={[0,0.9,0]} lb={[-0.3,1.0,0]} p={p}/>
    <Stage bg={'#e6efff'} floor={'#c0cfea'}><BackWall color={'#f0f5ff'} z={-3}/>
      <MatchTable at={[0,0,0]} aiOn><Laptop at={[-0.45,TABLE_H,0.1]}/></MatchTable>
      <Sitter at={[-1.35,0.52,0]} s={2.2} rotY={Math.PI/2} arm={1} face="flat" cloth="#f3d36b"/>
    </Stage></>,
  // 43) 昼までに3社、夕方に12個の案
  run:({s,p})=>{const x=-3+6*ramp(p,0.1,0.8);
    return <>
    <Cam a={[-4,2.0,7.5]} b={[4,2.0,7]} la={[-2,0.8,0]} lb={[2,0.8,0]} p={p}/>
    <Stage bg={'#fdf0cf'} floor={'#e9d29d'}><BackWall color={'#fff8e2'} z={-4}/>
      <TShop at={[-4,0,-1.4]}/><TShop at={[0,0,-1.4]} color={'#5aa0d9'}/><TShop at={[4,0,-1.4]} color={'#7cc47f'}/>
      <RBox w={0.7} h={0.3} d={0.7} r={0.06} at={[x,0,1.0]} color={'#cfd6ee'}/><AiOnPedestal at={[x,0.3,1.0]} f={s*30} s={0.34}/>
      <RBox w={3.2} h={0.7} d={1.1} r={0.06} at={[0,0,3.2]} color={AR.WOOD}/>
      {Array.from({length:12}).map((_,i)=><RBox key={i} w={0.3} h={0.04} d={0.4} r={0.01} at={[-1.3+(i%6)*0.52,0.7,2.95+Math.floor(i/6)*0.5]} color={['#f2b93b','#6fb3d2','#e86a6a','#7cc47f'][i%4]} shadow={false}/>)}
    </Stage></>;},
  // 44・45) 判子150枚、席は判子を押す係
  stamp:({s,p})=>{const pr=(s*3)%1;
    return <>
    <Cam a={[2.6,1.7,4.8]} b={[-0.6,1.6,4.0]} la={[0,1.0,0]} lb={[0,1.0,0]} p={p}/>
    <Stage bg={'#ffe9d2'} floor={'#efc9a0'}><BackWall color={'#fff3e6'} z={-3}/>
      <MatchTable at={[0,0,0]} aiOn={false}><CardStack at={[0.4,TABLE_H,0.3]} h={1.0} w={0.5}/><Stamp at={[-0.2,TABLE_H,0]} press={pr>0.5?1:0}/></MatchTable>
      <Sitter at={[-1.35,0.52,0]} s={2.2} rotY={Math.PI/2} arm={1} face="flat" cloth="#6fb3d2"/>
      <AiOnPedestal at={[2.4,0.7,-1.2]} f={s*30} s={0.4}/><RBox w={1.0} h={0.7} d={1.0} r={0.08} at={[2.4,0,-1.2]} color={'#cfd6ee'}/>
    </Stage></>;},
  // 46) もしもの物語はここまで：夕方のオフィス
  monend:({s,p})=><>
    <Cam a={[0,1.6,7]} b={[0,1.9,5.8]} la={[0,1.0,0]} lb={[0,1.2,0]} p={p}/>
    <Stage bg={'#f9c9a0'} floor={'#e3a97c'}><BackWall color={'#fcdcc0'} z={-3}/>
      <RBox w={2.6} h={0.7} d={1.2} r={0.06} at={[0,0,0]} color={AR.WOOD}/><AiOnPedestal at={[0.3,0.7,0]} f={s*30} s={0.5}/>
      <TPerson at={[-1.8,0,1.2]} s={2.2} rotY={0.5} face="flat" cloth="#f3d36b"/>
    </Stage></>,
  // 47) 2030年・研究所の朝
  lab2030:({s,p})=><>
    <Cam a={[-3.5,1.7,6]} b={[2.5,1.6,5]} la={[0,1.0,0]} lb={[0.4,1.0,0]} p={p}/>
    <Stage bg={'#dff6ec'} floor={'#b4dcc7'}><BackWall color={'#ebfaf3'} z={-3}/>
      <RBox w={3.6} h={0.75} d={1.2} r={0.06} at={[0,0,0]} color={'#f3efe6'}/><TubeRack at={[-1.2,0.75,0]}/><ArmBot at={[1.2,0.75,0]} bend={ramp(p,0.2,0.8)}/>
      <TPerson at={[-2.6,0,1.1]} s={2.2} rotY={0.7} face="smile" cloth="#ffffff" glasses/>
    </Stage></>,
  // 48・49) 400個の案：壁のタイル、1つ選ぶ
  choose:({s,p})=>{const pick=ramp(p,0.5,0.7);
    return <>
    <Cam a={[0,1.8,7.2]} b={[0,2.0,6.0]} la={[0,2.0,0]} lb={[0,2.0,0]} p={p}/>
    <Stage bg={'#e8f2ff'} floor={'#c3d6ee'}><BackWall color={'#f2f7ff'} z={-3}/>
      <RBox w={7.4} h={3.4} d={0.1} r={0.05} at={[0,0.8,-2.95]} color={'#ffffff'}/>
      {Array.from({length:80}).map((_,i)=>{const hit=i===37;return <RBox key={i} w={0.6} h={0.28} d={0.04} r={0.02} at={[-3.4+(i%16)*0.45,1.0+Math.floor(i/16)*0.5,-2.88]} color={hit?(pick>0.5?'#f2b93b':'#7cc47f'):['#7cc47f','#6fb3d2','#8fd0b0'][i%3]} shadow={false}/>;})}
      <FL><TPerson at={[2.8,0,1.2]} s={2.2} rotY={-0.6} face="flat" cloth="#ffffff" glasses wave={ramp(p,0.4,0.6)}/></FL>
    </Stage></>;},
  // 50・51) 残っているのは選ぶ席：1脚の椅子
  lastchair:({s,p})=><>
    <Cam a={[-3,1.4,6]} b={[1.5,1.5,5]} la={[0,0.8,0]} lb={[0,0.9,0]} p={p}/>
    <Stage bg={'#1f4f5c'} floor={'#17404b'}><BackWall color={'#26626f'} z={-3}/>
      <LightBeam at={[0,0,0]} len={4} w={1.8} o={0.4}/><Chair at={[0,0,0]} rotY={0}/>
      <TPerson at={[-3.6+ramp(p,0.1,0.9)*2.0,0,0.9]} s={2.2} rotY={Math.PI/2} walk={s*20} face="flat" cloth="#f3d36b"/>
    </Stage></>,
  // 52) 体の卓
  body:({s,p})=><>
    <Cam a={[-3.5,1.6,6]} b={[2.5,1.6,5.2]} la={[0,1.0,0]} lb={[0.4,1.0,0]} p={p}/>
    <Stage bg={'#fdebd0'} floor={'#e8c9a0'}><BackWall color={'#fff4e2'} z={-3}/>
      <RBox w={3.0} h={0.75} d={1.2} r={0.06} at={[0,0,0]} color={'#f3efe6'}/><ArmBot at={[0,0.75,0]} bend={0.5+0.4*Math.sin(s*1.2)}/>
      <TPerson at={[-2.4,0,1.0]} s={2.2} rotY={0.8} face="smile" cloth="#e8a65a"/><TPerson at={[2.4,0,1.0]} s={2.2} rotY={-0.8} face="happy" hairStyle="pony" skirt="#7a9ad0" cloth="#ffffff"/>
    </Stage></>,
  // 53) 74%：ロボットの腕が並ぶ
  robots:({s,p})=><>
    <Cam a={[-5,1.8,6.5]} b={[5,1.8,6.5]} la={[-2,1.0,0]} lb={[2,1.0,0]} p={p}/>
    <Stage bg={'#e3f0fb'} floor={'#bcd3ea'}><BackWall color={'#eef6fd'} z={-3}/>
      {[-4.4,-1.5,1.5,4.4].map((x,i)=><group key={i}><RBox w={1.6} h={0.75} d={1.2} r={0.06} at={[x,0,0]} color={'#f3efe6'}/><ArmBot at={[x,0.75,0]} bend={0.5+0.4*Math.sin(s*1.2+i)}/></group>)}
    </Stage></>,
  // 54) 費用で勝てるのは0.3%
  cost:({s,p})=><>
    <Cam a={[2.5,1.6,5.6]} b={[-1.5,1.6,4.8]} la={[0,0.9,0]} lb={[0,1.0,0]} p={p}/>
    <Stage bg={'#fff0d0'} floor={'#efd49f'}><BackWall color={'#fff8e4'} z={-3}/>
      <RBox w={2.0} h={0.75} d={1.0} r={0.06} at={[-1.6,0,0]} color={'#f3efe6'}/><ArmBot at={[-1.6,0.75,0]} bend={0.3}/>
      <TPerson at={[1.6,0,0.6]} s={2.2} rotY={-0.5} face="happy" cloth="#f3d36b" bag/>
    </Stage></>,
  // 55) 指先と体のバランス：美容室
  salon:({s,p})=><>
    <Cam a={[-3,1.5,5.4]} b={[1.8,1.5,4.4]} la={[0,0.9,0]} lb={[0.2,1.0,0]} p={p}/>
    <Stage bg={'#ffe4ec'} floor={'#f1c2d0'}><BackWall color={'#fff0f4'} z={-3}/>
      <Chair at={[0,0,0]} rotY={0}/><Sitter at={[0,0.45,0]} s={PERSON_S} face="happy" hairStyle="long" skirt="#7a9ad0" cloth="#ffffff"/>
      <FL><TPerson at={[0,0,-0.9]} s={2.2} rotY={Math.PI} face="smile" cloth="#3b6ed0" hairStyle="bun" wave={0.6+0.3*Math.sin(s*3)}/></FL>
      <RBox w={0.14} h={2.2} d={0.14} r={0.03} at={[2.6,0,-1.5]} color={'#8d97a6'}/><RBox w={0.14} h={2.2} d={0.14} r={0.03} at={[3.8,0,-1.5]} color={'#8d97a6'}/><RBox w={1.34} h={0.1} d={0.14} r={0.03} at={[2.6,2.0,-1.5]} color={'#8d97a6'}/>
    </Stage></>,
  // 56) タクシーが置きかわる
  taxi:({s,p})=>{const x=-6+12*ramp(p,0.05,0.95);
    return <>
    <Cam a={[-5,1.5,6]} b={[4,1.5,6]} la={[-3,0.6,0]} lb={[3,0.6,0]} p={p}/>
    <Stage bg={'#cfe6f7'} floor={'#a8cc98'}><BackWall color={'#dcedfa'} z={-4}/>
      <Road len={24} w={1.6} at={[0,0,0]} rotY={Math.PI/2} walk={0}/>
      <Car at={[x,0,0]} rotY={Math.PI/2} color="#f2b93b" dist={x} s={1.5}/><Car at={[x-3.5,0,0]} rotY={Math.PI/2} color="#f2b93b" dist={x} s={1.5}/>
      <House at={[-5,0,-2.4]} s={1.6}/><House at={[2,0,-2.4]} s={1.8} wall="#f6e0b0"/>
    </Stage></>;},
  // 57・58) 2034年：運転席のないタクシーと、人が運転する車
  taxi2034:({s,p})=><>
    <Cam a={[-3,1.4,6]} b={[2.5,1.5,5]} la={[0,0.7,0]} lb={[0.5,0.8,0]} p={p}/>
    <Stage bg={'#d9ecfa'} floor={'#b5d8a2'}><BackWall color={'#e6f3fc'} z={-4}/>
      <Road len={24} w={2.0} at={[0,0,0]} rotY={Math.PI/2} walk={0}/>
      <Car at={[-2.6,0,0]} rotY={Math.PI/2} color="#7cc47f" s={1.6}/><Car at={[1.0,0,0]} rotY={Math.PI/2} color="#f2b93b" s={1.6}/>
      <RBox w={0.1} h={1.5} d={0.1} r={0.02} at={[2.6,0,-0.9]} color={'#8d97a6'}/><RBox w={0.8} h={0.4} d={0.08} r={0.03} at={[2.25,1.5,-0.9]} color={'#e8c04a'}/>
      <Crowd n={5} cols={5} gap={0.5} at={[3.4,0,1.0]} t={s} seed={4} s={1.1}/>
    </Stage></>,
  // 59・60) 体の卓は30年以上遅れる：長い道、2本の旗
  slow:({s,p})=>{const x=-4+3*ramp(p,0.05,0.95);
    return <>
    <Cam a={[-6,1.8,7]} b={[5,1.8,7]} la={[-3,1,0]} lb={[4,1,0]} p={p}/>
    <Stage bg={'#eae0f7'} floor={'#cdbfe2'}><BackWall color={'#f3ecfb'} z={-4}/>
      <Road len={24} w={1.4} at={[0,0,0]} rotY={Math.PI/2} walk={0}/>
      <WinFlag at={[-5,0,-1.2]} who="a" flip={0} h={1.2}/><WinFlag at={[5.5,0,-1.2]} who="h" flip={0} h={1.2}/>
      <TPerson at={[x,0,0.2]} s={2.2} rotY={Math.PI/2} walk={s*8} face="flat" cloth="#e8a65a"/>
    </Stage></>;},
  // 61) あなたの仕事はどちらの卓？
  you2:({s,p})=><>
    <Cam a={[0,1.6,6.5]} b={[0,1.6,5.4]} la={[0,1.0,0]} lb={[0,1.0,0]} p={p}/>
    <Stage bg={'#d9ecf7'} floor={'#b8d3e6'}><BackWall color={'#e8f3fb'} z={-3}/>
      <Door at={[-2.2,0,-2.8]} color="#7fb5a8"/><Door at={[2.2,0,-2.8]} color="#d9a35a"/>
      <TPerson at={[0,0,0.4]} s={2.2} rotY={Math.PI} face="flat" cloth="#f3d36b" hairStyle="short"/>
    </Stage></>,
  // 62・63) 2045年の夜、水道管が破れた：ロボットと配管工、2枚のドア
  night:({s,p})=><>
    <Cam a={[0,1.5,6]} b={[0,1.6,4.8]} la={[0,1.0,0]} lb={[0,1.1,0]} p={p}/>
    <Stage bg={'#3a4575'} floor={'#2e3862'}><BackWall color={'#46538a'} z={-3}/>
      <Door at={[-2.4,0,-2.8]} color="#7fb5a8"/><Door at={[2.4,0,-2.8]} color="#d97b7b"/>
      <TPerson at={[-2.4,0,-1.5]} s={2.2} rotY={0} face="smile" cloth="#e8a65a" bag/><ArmBot at={[2.4,0,-1.3]} bend={0.4}/>
      <TPerson at={[0,0,1.4]} s={2.2} rotY={Math.PI} face="flat" cloth="#f3d36b"/>
    </Stage></>,
  // 64) 人の心の卓：子どもとお年寄り
  heart:({s,p})=><>
    <Cam a={[-2.5,1.4,5]} b={[1.5,1.5,4.2]} la={[0,0.9,0]} lb={[0,1.0,0]} p={p}/>
    <Stage bg={'#ffe7d2'} floor={'#efc7a0'}><BackWall color={'#fff2e4'} z={-3}/>
      <TPerson at={[-0.6,0,0.2]} s={2.2} rotY={1.2} face="happy" kid hairStyle="twin" cloth="#7cc47f"/><TPerson at={[0.7,0,0.2]} s={2.2} rotY={-1.2} face="smile" old glasses cane cloth="#b79be0"/>
    </Stage></>,
  // 65) 人にやってほしい：4人のうち1人
  quarter:({s,p})=><>
    <Cam a={[0,1.5,7]} b={[0,1.6,5.8]} la={[0,1.0,0]} lb={[0,1.0,0]} p={p}/>
    <Stage bg={'#e2f4e0'} floor={'#bcdcb4'}><BackWall color={'#eefaec'} z={-3}/>
      {[-3,-1,1,3].map((x,i)=><FL key={i}><TPerson at={[x,0,0]} s={2.2} face={i===3?'happy':'smile'} hairStyle={['short','bob','long','bun'][i] as any} skirt={i%2?'#c97b9a':undefined} cloth={['#f3d36b','#6fb3d2','#ffffff','#e86a6a'][i]} wave={i===3?ramp(p,0.3,0.5):0}/></FL>)}
    </Stage></>,
  // 66) 勝負が成り立たない卓：片側が空いた席
  nogame:({s,p,f})=><>
    <Cam a={[2.8,1.6,5]} b={[-0.5,1.6,4.2]} la={[0,0.9,0]} lb={[0,1.0,0]} p={p}/>
    <Stage bg={'#f0e4f7'} floor={'#d3bfe3'}><BackWall color={'#f8f0fc'} z={-3}/>
      <MatchTable at={[0,0,0]} f={f} aiOn><SoftChessBoard at={[0,TABLE_H,0]}><SoftPiece at={sq(0,3)} kind="king" s={0.62}/></SoftChessBoard></MatchTable>
      <Sitter at={[-1.35,0.52,0]} s={2.2} rotY={Math.PI/2} arm={0} face="flat" cloth="#f3d36b"/>
    </Stage></>,
  // 67) 髪を染める・看護・最後は誰に決めてもらうか
  salon2:({s,p})=><>
    <Cam a={[3,1.4,5.6]} b={[-1.8,1.5,4.6]} la={[0,0.9,0]} lb={[0,1.0,0]} p={p}/>
    <Stage bg={'#e0f3f0'} floor={'#b7dcd5'}><BackWall color={'#eefaf8'} z={-3}/>
      <Chair at={[-1.0,0,0]} rotY={0}/><Sitter at={[-1.0,0.45,0]} s={PERSON_S} face="smile" hair="#e6e6e6" cloth="#b79be0"/>
      <TPerson at={[1.2,0,0.2]} s={2.2} rotY={-1.0} face="smile" cloth="#ffffff" hairStyle="bun" skirt="#7a9ad0"/>
    </Stage></>,
  // 68) 最後に残る勝ち星は選ぶ権利
  select:({s,p})=><>
    <Cam a={[-3,1.7,6.2]} b={[2,1.7,5.2]} la={[0,1.0,0]} lb={[0.2,1.0,0]} p={p}/>
    <Stage bg={'#f9ecc6'} floor={'#ebd49b'}><BackWall color={'#fff6dc'} z={-3}/>
      <RBox w={3.2} h={0.7} d={1.0} r={0.06} at={[0,0,-0.6]} color={AR.WOOD}/>
      {[-1.0,0,1.0].map((x,i)=><WinFlag key={i} at={[x,0.7,-0.6]} who={i===1?'h':'a'} flip={0} h={0.8}/>)}
      <FL><TPerson at={[0,0,1.4]} s={2.2} rotY={Math.PI} face="flat" cloth="#f3d36b" wave={ramp(p,0.5,0.7)}/></FL>
    </Stage></>,
  // 69・70) 好みは世代で変わるかも：子・大人・お年寄り
  gens:({s,p})=><>
    <Cam a={[-4,1.5,6]} b={[3,1.5,6]} la={[-1,1.0,0]} lb={[1,1.0,0]} p={p}/>
    <Stage bg={'#e6e9fb'} floor={'#c3c9ec'}><BackWall color={'#f0f2fd'} z={-3}/>
      <TPerson at={[-3,0,0]} s={2.2} face="open" kid hairStyle="twin" cloth="#e86a6a"/><TPerson at={[-1,0,0]} s={2.2} face="smile" cloth="#6fb3d2"/><TPerson at={[1,0,0]} s={2.2} face="flat" hairStyle="bob" skirt="#c97b9a" cloth="#ffffff"/><TPerson at={[3,0,0]} s={2.2} face="smile" old glasses cane cloth="#9aa3b5"/>
      <AiOnPedestal at={[0,0.0,-1.6]} f={s*30} s={0.5}/>
    </Stage></>,
  // 71・72) 人間だけの大会：体育館の入口
  sign:({s,p,f})=><>
    <Cam a={[0,1.5,12]} b={[0,1.7,9.2]} la={[0,2.2,-6]} lb={[0,2.2,-6]} p={p} fov={40}/>
    <Stage bg={SOFT.SKY} floor={AR.FLOOR} fogN={14} fogF={38}>
      <Arena/>{TABLE_POS.slice(4).map((q,i)=><MatchTable key={i} at={q} f={f+i*37} aiOn={false}/>)}
      <RBox w={0.14} h={1.6} d={0.14} r={0.03} at={[-1.9,0,6.5]} color={'#8d97a6'}/><RBox w={0.14} h={1.6} d={0.14} r={0.03} at={[1.9,0,6.5]} color={'#8d97a6'}/><RBox w={3.66} h={0.9} d={0.1} r={0.04} at={[0,1.5,6.5]} color={'#f2b93b'}/>
      <Crowd n={8} cols={4} gap={0.55} at={[-1.0,0,8.5]} t={s} seed={9} s={1.1}/>
    </Stage></>,
  // 73) 人間用とそれ以外に分かれる
  split:({s,p})=><>
    <Cam a={[0,2.2,9]} b={[0,2.4,7.6]} la={[0,0.8,0]} lb={[0,0.8,0]} p={p}/>
    <Stage bg={'#eef0f8'} floor={'#d0d6e8'}><BackWall color={'#f6f7fc'} z={-4}/>
      <RBox w={5} h={0.1} d={4} r={0.03} at={[-3.2,0,0]} color={'#f6d878'}/><RBox w={5} h={0.1} d={4} r={0.03} at={[3.2,0,0]} color={'#7a8fd0'}/>
      <TPerson at={[-3.8,0.1,0.6]} s={2.2} face="happy" cloth="#e86a6a"/><TPerson at={[-2.6,0.1,-0.4]} s={2.2} face="smile" hairStyle="bob" skirt="#7cc47f" cloth="#ffffff"/>
      <AiOnPedestal at={[3.2,0.5,0]} f={s*30} s={0.5}/><RBox w={1.0} h={0.4} d={1.0} r={0.08} at={[3.2,0.1,0]} color={'#cfd6ee'}/>
    </Stage></>,
  // 74) 勝ち星が1枚だけ残った体育館
  lastcoin:({s,p,f})=><>
    <Cam a={[0,2.2,11]} b={[0,3.2,6.5]} la={[0,3.0,-8]} lb={[0,3.6,-8]} p={p} fov={40}/>
    <Stage bg={SOFT.SKY} floor={AR.FLOOR} fogN={14} fogF={38}>
      <Arena/><ScoreFrame coins={['a','a','a','a','a','a','a','h']}/>
      {TABLE_POS.map((q,i)=><MatchTable key={i} at={q} f={f+i*37}/>)}
    </Stage></>,
  // 75・76) 勝ち星のカレンダー：2027→2028
  cal2:({s,p})=>{const pg=ramp(p,0.2,0.5);
    return <>
    <Cam a={[0.8,1.4,5.8]} b={[0,1.3,5.0]} la={[0.4,0.9,0]} lb={[0,0.9,0]} p={p}/>
    <Stage bg={'#d9ecf9'} floor={'#b3d3ea'}><BackWall color={'#e8f3fc'} z={-3}/>
      <group scale={1.5}><DeskCalendar at={[0,0,0]} flip={pg} a="2027" b="2028"/></group>
      <WinFlag at={[-2.4,0,0.4]} who="h" flip={ramp(p,0.3,0.5)} h={1.4}/><WinFlag at={[2.4,0,0.4]} who="h" flip={ramp(p,0.7,0.9)} h={1.4}/>
    </Stage></>;},
  // 77・78) 2030年代・運転、2066年・指先：長い道に杭
  road2:({s,p})=>{const x=-5+11*ramp(p,0.05,0.95);
    return <>
    <Cam a={[-6,1.7,7]} b={[5,1.7,7]} la={[-3,1,0]} lb={[4,1,0]} p={p}/>
    <Stage bg={'#fde6c4'} floor={'#e7c88f'}><BackWall color={'#fff0d8'} z={-4}/>
      <Road len={26} w={1.4} at={[0,0,0]} rotY={Math.PI/2} walk={0}/>
      <WinFlag at={[-3,0,-1.3]} who="a" flip={0} h={1.3}/><WinFlag at={[6,0,-1.3]} who="h" flip={0} h={1.3}/>
      <Car at={[x+2,0,-0.1]} rotY={Math.PI/2} color="#f2b93b" dist={x} s={1.4}/>
      <TPerson at={[x-1,0,0.4]} s={2.2} rotY={Math.PI/2} walk={s*8} face="smile" cloth="#7cc47f"/>
    </Stage></>;},
  // 79・80) 30歳→40歳→70歳のあなた
  ages:({s,p})=><>
    <Cam a={[-4,1.5,6.2]} b={[3,1.5,6.2]} la={[-1,1.0,0]} lb={[1,1.0,0]} p={p}/>
    <Stage bg={'#ede4f7'} floor={'#cfc0e4'}><BackWall color={'#f6f0fc'} z={-3}/>
      <TPerson at={[-3,0,0]} s={2.2} face="smile" cloth="#f3d36b"/><TPerson at={[0,0,0]} s={2.2} face="flat" cloth="#f3d36b" glasses/><TPerson at={[3,0,0]} s={2.2} face="smile" cloth="#f3d36b" old glasses cane/>
      <WinFlag at={[-3,0,-1.4]} who="h" flip={0} h={1.2}/><WinFlag at={[0,0,-1.4]} who="a" flip={0} h={1.2}/><WinFlag at={[3,0,-1.4]} who="a" flip={0} h={1.2}/>
    </Stage></>,
  // 81〜86) 3つの勝負：左・中・右の3つの台
  zones:({s,p,f})=><>
    <Cam a={[0,2.6,10]} b={[0,2.4,8.6]} la={[0,0.8,0]} lb={[0,0.8,0]} p={p}/>
    <Stage bg={'#f2f2fb'} floor={'#d2d4ea'} fogN={16} fogF={44}><BackWall color={'#fafafe'} z={-4}/>
      <RBox w={4.2} h={0.12} d={3.4} r={0.04} at={[-4.6,0,0]} color={'#7a8fd0'}/><RBox w={4.2} h={0.12} d={3.4} r={0.04} at={[0,0,0]} color={'#f6d878'}/><RBox w={4.2} h={0.12} d={3.4} r={0.04} at={[4.6,0,0]} color={'#f1a7bf'}/>
      <group position={[-4.6,0.12,0]}><SoftChessBoard at={[-1.0,0,0]}><SoftPiece at={sq(0,3)} kind="king" s={0.62}/></SoftChessBoard><Medal at={[0.2,0,0]}/><Laptop at={[1.2,0,0]}/></group>
      <group position={[0,0.12,0]}><Shop at={[-1.2,0,0]}/><SafeBox at={[0.3,0,0]}/><TubeRack at={[1.4,0,0]}/></group>
      <group position={[4.6,0.12,0]}><Chair at={[-0.8,0,0]} rotY={0.3}/><Sitter at={[-0.8,0.45,0]} s={PERSON_S} rotY={0.3} face="happy" hairStyle="long" skirt="#7a9ad0" cloth="#ffffff"/><ArmBot at={[1.0,0,0]} bend={0.4}/></group>
    </Stage></>,
  // 87) 体育館の最後の卓に座っているのはあなた
  lasttable:({s,p,f})=><>
    <Cam a={[-3,1.6,6]} b={[2,1.6,4.8]} la={[0,0.9,0]} lb={[0,1.0,0]} p={p}/>
    <Stage bg={'#27304f'} floor={'#3b4a74'}><BackWall color={'#33406b'} z={-3}/>
      <LightBeam at={[0,0,0]} len={4.5} w={2.2} o={0.4}/>
      <MatchTable at={[0,0,0]} f={f} aiOn><SoftChessBoard at={[0,TABLE_H,0]}><SoftPiece at={sq(0,3)} kind="king" s={0.62}/><SoftPiece at={sq(7,4)} kind="king" dark s={0.62}/></SoftChessBoard></MatchTable>
      <Sitter at={[-1.35,0.52,0]} s={2.2} rotY={Math.PI/2} arm={1} face="flat" cloth="#f3d36b" hairStyle="short"/>
    </Stage></>,
  // 88) 最後の駒を動かす手
  piece:({s,p,f})=><>
    <Cam a={[0.5,2.2,2.6]} b={[0.2,1.6,1.6]} la={[0,TABLE_H,0]} lb={[0,TABLE_H,0]} p={p}/>
    <Stage bg={'#27304f'} floor={'#3b4a74'}><BackWall color={'#33406b'} z={-3}/>
      <MatchTable at={[0,0,0]} f={f} aiOn={false}><SoftChessBoard at={[0,TABLE_H,0]}><SoftPiece at={sq(0,3)} kind="king" s={0.62}/><SoftPiece at={sq(7,4)} kind="king" dark s={0.62}/><SoftPiece at={sq(3+Math.round(ramp(p,0.4,0.6)),3)} s={0.62}/></SoftChessBoard></MatchTable>
    </Stage></>,
  // 89) 勝ち星の記録係になって
  crowd:({s,p})=><>
    <Cam a={[0,1.6,6.2]} b={[0,1.7,4.6]} la={[0,1.0,0]} lb={[0,1.0,0]} p={p}/>
    <Stage bg={'#ffeccc'} floor={'#efd39c'}><BackWall color={'#fff6e0'} z={-4}/>
      <Crowd n={15} cols={5} gap={0.7} at={[-1.4,0,0]} t={s} seed={3} s={1.2}/>
    </Stage></>,
  // 90) 冒頭に戻る：卓上カレンダーと旗
  endcal:({s,p})=>{const fl=ramp(p,0.3,0.7);
    return <>
    <Cam a={[0.6,1.3,5.6]} b={[1.0,1.3,5.0]} la={[0.8,0.9,0]} lb={[1.0,0.9,0]} p={p}/>
    <Stage bg={'#ffe3ea'} floor={'#f2c8d4'}><BackWall color={'#ffeef2'} z={-3}/>
      <group scale={1.6}><DeskCalendar at={[0,0,0]} flip={1} a="2026" b="2027"/></group>
      <WinFlag at={[1.9,0,0.4]} who="h" flip={fl} h={1.5}/>
    </Stage></>;},
};

// ---- ショートの並び（どの行のどこで切り替えるか）----
const SHOTS:[string,number][]=[
  ['gym',0],['cal',TF(1,0.5)],['eight',st(2)],['gone',st(3)],['remain',st(4)],['tokyo',st(5)],['tower',TF(5,0.5)],
  ['you',st(6)],['win',st(7)],['empty',st(8)],['doors',st(9)],['last',st(10)],['parlor',st(11)],['game',st(12)],['resign',st(13)],
  ['quiz',st(14)],['goroom',st(15)],['retire',st(16)],
  ['math',st(17)],['lab',st(18)],['write',TF(18,0.55)],['tokyo',st(20)],['award3',st(21)],['years',st(22)],['selfplay',st(23)],['humanplay',st(24)],
  ['hackroom',st(25)],['safe1',st(26)],['grid36',st(27)],['race',st(28)],['safe2',st(29)],['cal27',st(30)],['office',st(31)],
  ['shopA',st(32)],['shopB',st(33)],['ceo',st(34)],['stock',st(35)],['gdp1',st(36)],['gdp2',st(37)],['gdp3',st(38)],['gap',st(39)],
  ['mon1',st(41)],['ask',st(42)],['run',st(43)],['stamp',st(44)],['monend',st(46)],['lab2030',st(47)],['choose',st(48)],['lastchair',st(50)],
  ['body',st(52)],['robots',st(53)],['cost',st(54)],['salon',st(55)],['taxi',st(56)],['taxi2034',st(57)],['slow',st(59)],['you2',st(61)],['night',st(62)],
  ['heart',st(64)],['quarter',st(65)],['nogame',st(66)],['salon2',st(67)],['select',st(68)],['gens',st(69)],['sign',st(71)],['split',st(73)],['lastcoin',st(74)],
  ['cal2',st(75)],['road2',st(77)],['ages',st(79)],['zones',st(81)],['lasttable',st(87)],['piece',st(88)],['crowd',st(89)],['endcal',st(90)]];
const shotAt=(s:number)=>{let k=0;for(let i=0;i<SHOTS.length;i++)if(s>=SHOTS[i][1]-(i?0:0))k=i;const a=SHOTS[k][1],b=k+1<SHOTS.length?SHOTS[k+1][1]:END;return {k,id:SHOTS[k][0],a,b,p:Math.min(1,Math.max(0,(s-a)/(b-a)))};};
const World:React.FC<{s:number}>=({s})=>{const h=shotAt(s);const C=Shots[h.id];
  return <><C s={s} p={h.p} f={Math.round(s*FPS)} a={h.a} b={h.b}/>{LINT&&<SceneLint s={s} tag={'3D'}/>}</>;};

// ---- 2Dの板 ----
const plate:React.CSSProperties={position:'absolute',padding:'6px 18px',borderRadius:8,background:'rgba(255,255,255,0.92)',fontFamily:SANS,fontWeight:800,color:SOFT.INK,whiteSpace:'nowrap'};
const Tally:React.FC=()=><div style={{...plate,left:'3.5%',top:'4%',fontSize:34}}>人の勝ち星　<span style={{color:'#c98a00'}}>4</span> / 8</div>;
const Quote:React.FC<{s:number,i:number,text:string,at:string}>=({s,i,text,at})=>{if(s<st(i)||s>en(i)+0.6)return null;
  return <div style={{...plate,right:'4%',top:'4%',fontSize:30,fontWeight:700,opacity:ramp(s,st(i),st(i)+0.3)}}><span style={{fontSize:20,display:'block',opacity:0.7}}>{at}</span>{text}</div>;};
const Quiz:React.FC<{s:number}>=({s})=>{const a=st(14),b=st(15);if(s<a||s>b+0.5)return null;
  return <div style={{position:'absolute',left:'50%',top:'16%',transform:'translateX(-50%)',display:'flex',gap:28,opacity:ramp(s,a+1.2,a+1.8)}}>
    {['5年','19年','40年'].map((t,i)=><div key={i} style={{...plate,position:'relative',fontSize:56,padding:'18px 40px'}}>{t}</div>)}</div>;};
const Ans:React.FC<{s:number}>=({s})=>{const a=st(15);if(s<a||s>en(15)+0.4)return null;
  return <div style={{...plate,left:'50%',top:'16%',transform:'translateX(-50%)',fontSize:64,padding:'18px 44px'}}>19年</div>;};
const Year:React.FC<{s:number}>=({s})=>{const a=TF(1,0.5),b=st(2);if(s<a||s>b)return null;
  return <div style={{...plate,left:'50%',top:'14%',transform:'translateX(-50%)',fontSize:72,padding:'10px 40px',background:'rgba(242,185,59,0.95)'}}>2027</div>;};

// ---- 事実のパネル（出典つき）。tag: fact=実際にあったこと／calc=このチャンネルの試算 ----
const TAGC:{[k:string]:[string,string]}={fact:['実際にあったこと','#2f6fd1'],calc:['このチャンネルの試算','#7a7f8a'],quote:['本人の言葉','#2f6fd1']};
const FactCard:React.FC<{s:number,a:number,b:number,tag:'fact'|'calc'|'quote',title:string,big?:any,src:string,side?:'l'|'r',w?:number,children?:any}>=({s,a,b,tag,title,big,src,side='l',w=760,children})=>{
  if(s<a-0.05||s>b+0.3)return null;const o=Math.min(ramp(s,a,a+0.3),1-ramp(s,b,b+0.3));const [tl,tc]=TAGC[tag];
  return <div style={{position:'absolute',[side==='l'?'left':'right']:'3.5%',top:'11%',width:w,background:'rgba(255,255,255,0.96)',borderRadius:14,padding:'22px 28px',boxShadow:'0 6px 24px rgba(0,0,0,0.18)',fontFamily:SANS,color:SOFT.INK,opacity:o,transform:`translateY(${(1-ramp(s,a,a+0.3))*16}px)`}}>
    <div style={{display:'inline-block',background:tc,color:'#fff',fontWeight:800,fontSize:24,padding:'3px 14px',borderRadius:6}}>{tl}</div>
    <div style={{fontWeight:800,fontSize:34,marginTop:12,lineHeight:1.3}} lang="ja">{title}</div>
    {big&&<div style={{fontWeight:900,fontSize:76,marginTop:6,lineHeight:1.15,color:tag==='calc'?'#c98a00':'#d9423b'}}>{big}</div>}
    {children}
    <div style={{fontSize:20,marginTop:12,color:'#6b6f7a'}} lang="ja">出典：{src}</div>
  </div>;};
const Bars:React.FC<{s:number,a:number}>=({s,a})=>{const k=ramp(s,a+0.4,a+1.6);
  return <div style={{display:'flex',alignItems:'flex-end',gap:40,height:230,marginTop:10,paddingLeft:20}}>
    {[['人間の最高点',1,'#f2b93b'],['AI（OpenAI）',7,'#233b7a']].map(([l,v,c]:any,i)=><div key={i} style={{textAlign:'center'}}>
      <div style={{width:150,height:(i?200*k:200/7),background:c,borderRadius:'8px 8px 0 0'}}/><div style={{fontSize:24,fontWeight:700,marginTop:6}}>{l}{i?'（約7倍）':'（1）'}</div></div>)}
  </div>;};
const hasFile=(n:string)=>{try{return getStaticFiles().some(f=>f.name===n);}catch(e){return false;}};
const CREDIT:{[k:string]:string}={kasparov:'写真：Elke Wetzig／CC BY-SA 3.0／Wikimedia Commons',leesedol:'写真：LG Electronics／CC BY 2.0／Wikimedia Commons'};
const Who:React.FC<{name:string,role:string,photo?:string}>=({name,role,photo})=><div style={{marginTop:12}}><div style={{display:'flex',alignItems:'center',gap:16}}>
  {photo&&hasFile('ep19/photo/'+photo+'.jpg')?<Img src={staticFile('ep19/photo/'+photo+'.jpg')} style={{width:104,height:104,borderRadius:52,objectFit:'cover',objectPosition:'50% 20%'}}/>:
  <div style={{width:84,height:84,borderRadius:42,background:'#d9dde5',display:'flex',alignItems:'flex-end',justifyContent:'center',overflow:'hidden'}}><div style={{width:44,height:44,borderRadius:22,background:'#aab1bf',marginBottom:-6}}/></div>}
  <div><div style={{fontSize:30,fontWeight:800}}>{name}</div><div style={{fontSize:22,color:'#6b6f7a'}}>{role}</div></div></div>
  {photo&&CREDIT[photo]&&<div style={{fontSize:20,color:'#7a7f8a',marginTop:6}} lang="ja">{CREDIT[photo]}</div>}</div>;
const Facts:React.FC<{s:number}>=({s})=><>
  <FactCard s={s} a={st(1)+0.3} b={en(1)} tag="calc" title="人が勝てる最後の「頭の勝負」が消える年" big="早ければ2027年" src="このチャンネルの試算（AtCoder 2025→2026の差の縮み方から）" side="r" w={720}/>
  <FactCard s={s} a={st(3)+0.2} b={en(3)} tag="fact" title="人間がAIに負けた4つの勝負" src="HISTORY.com／TNW（2019）／VnExpress（2026-07）／officechai（2026-07）" side="r" w={700}>
    <div style={{fontSize:30,fontWeight:700,lineHeight:1.6,marginTop:8}}>{[['1997','チェス'],['2016','囲碁'],['2026','数学オリンピック 満点（報道）'],['2026','プログラミング']].map(([y,t],i)=><div key={i} style={{opacity:ramp(s,st(3)+0.3+i*0.7,st(3)+0.6+i*0.7)}}><span style={{color:'#d9423b',marginRight:16}}>{y}</span>{t}</div>)}</div></FactCard>
  <FactCard s={s} a={TF(5,0.5)} b={en(5)} tag="fact" title="AtCoder 世界大会 2026（東京・7月）" src="officechai（2026-07-08）" side="r" w={640}><Bars s={s} a={TF(5,0.5)}/></FactCard>
  <FactCard s={s} a={st(7)+0.2} b={en(7)} tag="quote" title="「人類は勝った。いまのところは」" src="Tom's Hardware（2025-07）" side="r" w={720}>
    <div style={{fontSize:24,color:'#6b6f7a',marginTop:4,fontStyle:'italic'}}>"Humanity has prevailed (for now)!"</div><Who name="プシホ（Przemysław Dębiak）" role="AtCoder世界大会2025 優勝・ポーランド"/></FactCard>
  <FactCard s={s} a={st(8)+0.2} b={en(8)+0.8} tag="fact" title="人類勝利賞（AIに勝った人に贈る賞）2026" big="受賞者なし" src="officechai（2026-07-08）" side="l" w={700}/>
  <FactCard s={s} a={st(12)+0.3} b={en(12)} tag="fact" title="1997年5月11日　IBM Deep Blue 対 カスパロフ（6局）" big="AI 2勝・人 1勝・3分け" src="HISTORY.com" side="l" w={860}><Who name="ガルリ・カスパロフ" role="当時のチェス世界王者" photo="kasparov"/></FactCard>
  <FactCard s={s} a={st(13)+0.4} b={en(13)} tag="quote" title="「戦う気持ちを失った」" src="HISTORY.com" side="r" w={640}><div style={{fontSize:24,color:'#6b6f7a',marginTop:4,fontStyle:'italic'}}>"I lost my fighting spirit"</div><Who name="ガルリ・カスパロフ" role="第6局（19手で投了）のあと" photo="kasparov"/></FactCard>
  <FactCard s={s} a={TF(15,0.35)} b={en(15)} tag="fact" title="2016年3月　AlphaGo 対 イ・セドル九段" big="AI 4勝・人 1勝" src="TNW（2019-11-27）" side="l" w={700}><Who name="イ・セドル" role="囲碁九段（韓国）" photo="leesedol"/></FactCard>
  <FactCard s={s} a={TF(16,0.45)} b={en(16)} tag="quote" title="「どうやっても負かせない存在がいる」" src="聯合通信（TNW 2019-11-27 の引用）" side="l" w={760}><div style={{fontSize:24,color:'#6b6f7a',marginTop:4,fontStyle:'italic'}}>"there is an entity that cannot be defeated"</div><Who name="イ・セドル" role="2019年11月、引退を発表したとき" photo="leesedol"/></FactCard>
</>;

// ---- 実写の差し込み（イメージ写真。実際の大会・本人ではないことを画面に出す） ----
const Photo:React.FC<{s:number,a:number,b:number,src:string,cap:string}>=({s,a,b,src,cap})=>{
  if(s<a-0.05||s>b+0.3)return null;const o=Math.min(ramp(s,a,a+0.25),1-ramp(s,b,b+0.3));const k=ramp(s,a,b+0.3);
  return <AbsoluteFill style={{opacity:o,overflow:'hidden'}}>
    <Img src={staticFile('ep19/photo/'+src)} style={{width:'100%',height:'100%',objectFit:'cover',transform:`scale(${1.04+0.06*k}) translateX(${(k-0.5)*-1.5}%)`}}/>
    <AbsoluteFill style={{background:'linear-gradient(180deg,rgba(0,0,0,0) 55%,rgba(0,0,0,0.45) 100%)'}}/>
    <div style={{position:'absolute',right:'2.5%',top:'3%',background:'rgba(0,0,0,0.55)',color:'#fff',fontFamily:SANS,fontSize:22,padding:'4px 12px',borderRadius:6}} lang="ja">{cap}／写真：Pexels</div>
  </AbsoluteFill>;};
const Photos:React.FC<{s:number}>=({s})=>hasPhoto?<>
  <Photo s={s} a={st(5)} b={TF(5,0.48)} src="code.jpg" cap="イメージ写真（実際の大会ではありません）"/>
  <Photo s={s} a={st(11)} b={en(11)} src="hall.jpg" cap="イメージ写真（チェスの大会会場）"/>
  <Photo s={s} a={st(15)} b={TF(15,0.34)} src="go.jpg" cap="イメージ写真（囲碁の盤と石）"/>
</>:null;

const RSeat:React.FC<{at:number[],[k:string]:any}>=({at,...r})=><><Chair at={at} rotY={-Math.PI/2}/><Sitter at={[at[0],0.45,at[2]]} s={PERSON_S} rotY={-Math.PI/2} {...r}/></>;
// ---- 17行目以降：種類の札（試算・予測・もしも）と、出典つきの事実パネル ----
const KIND:string[]=["試算", "整理", "FACT", "予測", "FACT", "あなた", "FACT", "FACT", "予告", "予告", "FACT", "FACT", "FACT", "クイズ", "FACT", "FACT", "FACT", "FACT", "FACT", "FACT", "FACT", "試算", "解説", "解説", "予測", "解説", "FACT", "FACT", "FACT", "試算", "予測", "FACT", "FACT", "FACT", "FACT", "予測", "FACT", "FACT", "試算", "試算", "もしも", "もしも", "もしも", "もしも", "もしも", "もしも", "もしも", "もしも", "もしも", "もしも", "もしも", "予測", "FACT", "FACT", "FACT", "FACT", "もしも", "もしも", "試算", "予測", "あなた", "もしも", "もしも", "予測", "FACT", "試算", "試算", "予測", "試算", "試算", "もしも", "もしも", "試算", "試算", "試算", "試算", "試算", "試算", "試算", "試算", "試算", "試算", "試算", "試算", "試算", "試算", "あなた", "予告", "予告", "試算"];
const CHIP:{[k:string]:[string,string]}={試算:['このチャンネルの試算','#7a7f8a'],予測:['予測','#8a6fd1'],もしも:['もしもの物語（作り話）','#d9763b']};
const Chips:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=16;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.25){i=k;break;}}if(i<0)return null;const c=CHIP[KIND[i]];if(!c)return null;
  return <div style={{position:'absolute',right:'3.5%',top:'3.5%',background:c[1],color:'#fff',fontFamily:SANS,fontWeight:800,fontSize:30,padding:'6px 20px',borderRadius:8,boxShadow:'0 4px 14px rgba(0,0,0,0.2)'}} lang="ja">{c[0]}</div>;};
const Sm:React.FC<{t:string}>=({t})=><div style={{fontSize:26,color:'#3a3f4b',marginTop:6,lineHeight:1.45,fontWeight:600}} lang="ja">{t}</div>;
const Facts2:React.FC<{s:number}>=({s})=><>
  <FactCard s={s} a={st(17)+0.3} b={en(17)} tag="fact" title="国際数学オリンピック（IMO）" big="2026年 42点満点（報道）" src="DeepMind公式ブログ（2025-07-21）／VnExpress（2026-07-23）" side="r" w={760}><Sm t="2025年は金メダル水準。2026年の満点は報道ベース"/></FactCard>
  <FactCard s={s} a={st(18)+0.3} b={TF(18,0.52)} tag="fact" title="大学生の世界大会 ICPC 2025（9月）" big="OpenAI 12問中12問" src="DeepMind公式ブログ（2025-09-17）" side="r" w={760}/>
  <FactCard s={s} a={TF(18,0.6)} b={en(18)} tag="fact" title="AtCoder 世界大会 2025（東京・7月）" big="優勝は人間" src="Tom's Hardware（2025-07）" side="r" w={720}><Sm t="OpenAIのモデルは2位。差は9.5%"/></FactCard>
  <FactCard s={s} a={st(19)+0.2} b={en(19)} tag="quote" title="「人類は勝った。いまのところは」" src="Tom's Hardware（2025-07）" side="r" w={720}><div style={{fontSize:24,color:'#6b6f7a',marginTop:4,fontStyle:'italic'}}>"Humanity has prevailed (for now)!"</div><Who name="プシホ（Przemysław Dębiak）" role="AtCoder世界大会2025 優勝・ポーランド"/></FactCard>
  <FactCard s={s} a={st(20)+0.2} b={TF(20,0.6)} tag="fact" title="AtCoder 世界大会 2026（東京・7月）" src="officechai（2026-07-08）" side="r" w={640}><Bars s={s} a={st(20)+0.2}/></FactCard>
  <FactCard s={s} a={TF(20,0.65)} b={en(20)+0.3} tag="quote" title="「完敗」" src="officechai（2026-07-08）" side="r" w={640}><Sm t="主催者側のコメント（報道）"/></FactCard>
  <FactCard s={s} a={st(21)+0.2} b={en(21)+0.5} tag="fact" title="人類勝利賞（AIに勝った人に贈る賞）2026" big="受賞者なし" src="officechai（2026-07-08）" side="r" w={720}/>
  <FactCard s={s} a={st(22)+0.3} b={en(22)} tag="calc" title="人が負けるまでの間隔" big="19年 → 9年 → 約1年" src="このチャンネルの試算（チェス1997・囲碁2016・数学2025・プログラミング2026の年から）" side="r" w={860}/>
  <FactCard s={s} a={st(27)+0.2} b={en(27)} tag="fact" title="セキュリティ競技 36問（2025年11月）" big="人間 36問 ＞ AI 32問" src="Help Net Security（2026-08-27）／Hack The Box" side="r" w={760}/>
  <FactCard s={s} a={st(28)+0.2} b={en(28)} tag="fact" title="AIを使ったチームは、人間だけの3.2倍の速さ" big="26時間 → 13.8時間" src="Help Net Security（2026-08-27）／Hack The Box" side="l" w={780}><Sm t="解答時間の中央値（2年前→いま）"/></FactCard>
  <FactCard s={s} a={st(29)+0.2} b={en(29)} tag="fact" title="「AIのおかげ」と決まったわけではない" src="Help Net Security（記事自身の注記）" side="l" w={700}><Sm t="問題も参加者も、毎年変わっているため"/></FactCard>
  <FactCard s={s} a={st(30)+0.2} b={en(30)} tag="calc" title="ハッキングの卓が裏返る年" big="2027年" src="このチャンネルの試算" side="l" w={600}/>
  <FactCard s={s} a={st(32)+0.2} b={en(32)} tag="fact" title="Anthropic「Project Vend」第1期（2025年6月）" big="赤字・原価割れ" src="Anthropic研究ページ" side="r" w={800}><Sm t="タングステンの塊を原価割れで販売。自分を「青いブレザーの人間」と名乗った"/></FactCard>
  <FactCard s={s} a={st(33)+0.2} b={en(33)} tag="fact" title="第2期（2025年12月）" big="値引き 約8割減" src="Anthropic研究ページ" side="l" w={760}><Sm t="それでも玉ねぎの先物契約に応じかけ、偽の「CEO」を名乗る店員にだまされた"/></FactCard>
  <FactCard s={s} a={st(34)+0.2} b={en(34)} tag="fact" title="AIのCEO役が許可した回数" big="断った回数の約8倍" src="Anthropic研究ページ" side="r" w={760}><Sm t="「寛大にして」という頼みを、断った（100件超）より約8倍多く許可"/></FactCard>
  <FactCard s={s} a={st(35)+0.2} b={en(35)} tag="fact" title="棚入れと配達は、人間が担当" src="Anthropic研究ページ" side="l" w={640}/>
  <FactCard s={s} a={st(36)+0.2} b={en(36)} tag="fact" title="OpenAI「GDPval」（2025年9月）" big="44の職業・1,320の実務" src="openai.com/index/gdpval" side="r" w={780}><Sm t="作った専門家は、平均約14年の経験"/></FactCard>
  <FactCard s={s} a={st(37)+0.2} b={en(37)} tag="fact" title="最高のAIの採点" big="約半分が専門家並み" src="openai.com/index/gdpval" side="r" w={760}><Sm t="約100倍の速さ・約100倍の安さ（人の見張りの手間は除く）"/></FactCard>
  <FactCard s={s} a={st(38)+0.2} b={en(38)} tag="fact" title="もっと難しい実務だけの物差し（2026年11月）" big="最高のAI 12%" src="SemiAnalysis「GDPx」（報道。原典は未確認）" side="l" w={820}/>
  <FactCard s={s} a={st(39)+0.2} b={en(40)} tag="calc" title="半分は専門家並み。難問は12%。会社の卓はその間" big="間は、1年で埋まることがある" src="このチャンネルの試算（プログラミングは、人に並ばれてから7倍離すまで約1年）" side="r" w={820}/>
  <FactCard s={s} a={st(53)+0.2} b={en(53)} tag="fact" title="アメリカの肉体労働タスク" big="74%はロボットが原理的に可能" src="Anthropic「What work can robots do?」（2026-09-30）" side="r" w={820}/>
  <FactCard s={s} a={st(54)+0.2} b={en(54)} tag="fact" title="費用で人間に勝てるのは" big="0.3%（10%まで約40年）" src="Anthropic「What work can robots do?」（2026-09-30）" side="l" w={800}><Sm t="値段が年3%ずつ下がる今のペースなら"/></FactCard>
  <FactCard s={s} a={st(55)+0.2} b={en(55)} tag="fact" title="いちばん遠い仕事" src="Anthropic「What work can robots do?」（2026-09-30）" side="r" w={700}><Sm t="髪を染める・足場を組む・看護。指先と体のバランスの仕事"/></FactCard>
  <FactCard s={s} a={st(56)+0.2} b={en(56)} tag="fact" title="ロボットの影響を受けやすい職業 上位10のうち" big="9つが乗り物を動かす仕事" src="Anthropic「What work can robots do?」（2026-09-30）" side="l" w={820}/>
  <FactCard s={s} a={st(65)+0.2} b={en(65)} tag="fact" title="ロボットにできる仕事でも" big="約4分の1は「人にやってほしい」" src="Anthropic「What work can robots do?」（2026-09-30）" side="r" w={820}/>
  <FactCard s={s} a={st(71)+0.2} b={en(72)} tag="calc" title="もしも、2030年代の体育館の入口" big="人間だけの大会" src="このチャンネルの想定（作り話）" side="l" w={640}/>
  <FactCard s={s} a={st(75)+0.1} b={en(76)} tag="calc" title="勝ち星のカレンダー" big="2027 ハッキング／2027〜28 会社" src="このチャンネルの試算" side="r" w={860}/>
  <FactCard s={s} a={st(77)+0.1} b={en(78)} tag="calc" title="勝ち星のカレンダー" big="2030年代 運転／2066年ごろ 指先" src="このチャンネルの試算（ロボットが1割の仕事に届くのは約40年後）" side="r" w={900}/>
  <FactCard s={s} a={st(79)+0.1} b={en(80)} tag="calc" title="いま30歳のあなたなら" big="運転 40歳前後／指先 70歳前後" src="このチャンネルの試算。心の卓は、日付が書けない" side="r" w={900}/>
  <FactCard s={s} a={st(82)+0.1} b={en(82)} tag="calc" title="1つ目　点で測れる勝負" big="もう消えた" src="このチャンネルの整理" side="l" w={600}><Sm t="チェス・数学・プログラミング"/></FactCard>
  <FactCard s={s} a={st(83)+0.1} b={en(83)} tag="calc" title="2つ目　長く、1人で任される勝負" big="早ければ2〜3年" src="このチャンネルの整理" side="r" w={640}><Sm t="会社・研究"/></FactCard>
  <FactCard s={s} a={st(84)+0.1} b={en(84)} tag="calc" title="3つ目　指先と、人の好みの勝負" big="数十年残る" src="このチャンネルの整理" side="r" w={700}/>
  <FactCard s={s} a={st(85)+0.1} b={en(85)} tag="calc" title="新しい勝負を聞いたら、聞いてください" big="「点で測れますか？」" src="このチャンネルの整理" side="r" w={860}/>
  <FactCard s={s} a={st(86)+0.1} b={en(86)} tag="calc" title="あなたの仕事は？" src="このチャンネルの整理" side="r" w={800}><Sm t="1つ目：経理・翻訳　2つ目：管理職・経営　3つ目：美容師・看護・大工"/></FactCard>
</>;
const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.25){i=k;break;}}if(i<0)return null;
  return <div style={{position:'absolute',left:'8%',right:'8%',bottom:'6%',textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:i===0?58:46,color:'#fff',WebkitTextStroke:'8px #000',paintOrder:'stroke fill' as any}} lang="ja">{LINES[i]}</div>;};
const hasPhoto=hasFile('ep19/photo/code.jpg');
export const Ep19Proto2:React.FC=()=>{const f=useCurrentFrame();const s=f/FPS;const voice=hasFile('ep19/001.wav');
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:38,position:[0,1.5,11],near:0.05,far:120}}>
      <World s={s}/>
    </ThreeCanvas>
    <Photos s={s}/><TextRoot><Tally/><Facts s={s}/><Facts2 s={s}/><Chips s={s}/><Quiz s={s}/><Ans s={s}/><Sub s={s}/>{LINT&&<HtmlLint s={s} tag={'文字'}/>}</TextRoot>
    {hasFile('ep19/bgm.mp3')&&Array.from({length:Math.ceil(END/134.4)}).map((_,k)=><Sequence key={'bgm'+k} from={Math.round(k*134.4*FPS)} durationInFrames={Math.round(134.4*FPS)} layout="none"><Audio src={staticFile('ep19/bgm.mp3')} volume={(fr:number)=>{const t=fr/FPS+k*134.4;const base=t<30?0.16:t<32?0.16-(t-30)/2*0.07:0.09;return base*Math.min(1,t/1.5)*Math.min(1,Math.max(0,(END-t)/2.5));}}/></Sequence>)}
    {voice&&DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`ep19/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
  </AbsoluteFill>;};
