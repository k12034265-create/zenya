// ep19A 試作v2：場面ごとに背景も動きも変わる版（約5〜8秒ごとに別の場所・別の動き）
import React from 'react';
import {AbsoluteFill,Img,useCurrentFrame,getInputProps,Audio,Sequence,staticFile,getStaticFiles} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftCam,ramp,Shade,RBox,useImg} from './SoftKit';
import {useThree} from '@react-three/fiber';
import {Person as TPerson} from './TownKit';
import {Sitter,PERSON_S} from './LifeKit';
import {WinFlag,GameProp,AiOnPedestal,DeskCalendar,Arena,ScoreFrame,MatchTable,WinCoin,CardStack,TrophyStand,BlackCabinet,SoftChessBoard,SoftPiece,SoftGo,AiBall,sq,TABLE_POS,TABLE_H,AR,COIN_R} from './ArenaKit';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';
import {DUR_RAW,LINES} from './ep19Dur';

const FPS=30;const LINT=!!(getInputProps() as any).lint;
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const LEAD=0.5,GAP=0.45,PRE:{[i:number]:number}={9:1.0};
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
};

// ---- ショートの並び（どの行のどこで切り替えるか）----
const SHOTS:[string,number][]=[
  ['gym',0],['cal',TF(1,0.5)],['eight',st(2)],['gone',st(3)],['remain',st(4)],['tokyo',st(5)],['tower',TF(5,0.5)],
  ['you',st(6)],['win',st(7)],['empty',st(8)],['doors',st(9)],['last',st(10)],['parlor',st(11)],['game',st(12)],['resign',st(13)],
  ['quiz',st(14)],['goroom',st(15)],['retire',st(16)]];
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
const Who:React.FC<{name:string,role:string}>=({name,role})=><div style={{display:'flex',alignItems:'center',gap:16,marginTop:12}}>
  <div style={{width:84,height:84,borderRadius:42,background:'#d9dde5',display:'flex',alignItems:'flex-end',justifyContent:'center',overflow:'hidden'}}><div style={{width:44,height:44,borderRadius:22,background:'#aab1bf',marginBottom:-6}}/></div>
  <div><div style={{fontSize:30,fontWeight:800}}>{name}</div><div style={{fontSize:22,color:'#6b6f7a'}}>{role}</div></div></div>;
const Facts:React.FC<{s:number}>=({s})=><>
  <FactCard s={s} a={st(1)+0.3} b={en(1)} tag="calc" title="人が勝てる最後の「頭の勝負」が消える年" big="早ければ2027年" src="このチャンネルの試算（AtCoder 2025→2026の差の縮み方から）" side="r" w={720}/>
  <FactCard s={s} a={st(3)+0.2} b={en(3)} tag="fact" title="人間がAIに負けた4つの勝負" src="HISTORY.com／TNW（2019）／VnExpress（2026-07）／officechai（2026-07）" side="r" w={700}>
    <div style={{fontSize:30,fontWeight:700,lineHeight:1.6,marginTop:8}}>{[['1997','チェス'],['2016','囲碁'],['2026','数学オリンピック 満点（報道）'],['2026','プログラミング']].map(([y,t],i)=><div key={i} style={{opacity:ramp(s,st(3)+0.3+i*0.7,st(3)+0.6+i*0.7)}}><span style={{color:'#d9423b',marginRight:16}}>{y}</span>{t}</div>)}</div></FactCard>
  <FactCard s={s} a={TF(5,0.5)} b={en(5)} tag="fact" title="AtCoder 世界大会 2026（東京・7月）" src="officechai（2026-07-08）" side="r" w={640}><Bars s={s} a={TF(5,0.5)}/></FactCard>
  <FactCard s={s} a={st(7)+0.2} b={en(7)} tag="quote" title="「人類は勝った。いまのところは」" src="Tom's Hardware（2025-07）" side="r" w={720}>
    <div style={{fontSize:24,color:'#6b6f7a',marginTop:4,fontStyle:'italic'}}>"Humanity has prevailed (for now)!"</div><Who name="プシホ（Przemysław Dębiak）" role="AtCoder世界大会2025 優勝・ポーランド"/></FactCard>
  <FactCard s={s} a={st(8)+0.2} b={en(8)+0.8} tag="fact" title="人類勝利賞（AIに勝った人に贈る賞）2026" big="受賞者なし" src="officechai（2026-07-08）" side="l" w={700}/>
  <FactCard s={s} a={st(12)+0.3} b={en(12)} tag="fact" title="1997年5月11日　IBM Deep Blue 対 カスパロフ（6局）" big="AI 2勝・人 1勝・3分け" src="HISTORY.com" side="l" w={860}><Who name="ガルリ・カスパロフ" role="当時のチェス世界王者"/></FactCard>
  <FactCard s={s} a={st(13)+0.4} b={en(13)} tag="quote" title="「戦う気持ちを失った」" src="HISTORY.com" side="r" w={640}><div style={{fontSize:24,color:'#6b6f7a',marginTop:4,fontStyle:'italic'}}>"I lost my fighting spirit"</div><Who name="ガルリ・カスパロフ" role="第6局（19手で投了）のあと"/></FactCard>
  <FactCard s={s} a={TF(15,0.35)} b={en(15)} tag="fact" title="2016年3月　AlphaGo 対 イ・セドル九段" big="AI 4勝・人 1勝" src="TNW（2019-11-27）" side="l" w={700}><Who name="イ・セドル" role="囲碁九段（韓国）"/></FactCard>
  <FactCard s={s} a={TF(16,0.45)} b={en(16)} tag="quote" title="「どうやっても負かせない存在がいる」" src="聯合通信（TNW 2019-11-27 の引用）" side="l" w={760}><div style={{fontSize:24,color:'#6b6f7a',marginTop:4,fontStyle:'italic'}}>"there is an entity that cannot be defeated"</div><Who name="イ・セドル" role="2019年11月、引退を発表したとき"/></FactCard>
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
const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.25){i=k;break;}}if(i<0)return null;
  return <div style={{position:'absolute',left:'8%',right:'8%',bottom:'6%',textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:i===0?58:46,color:'#fff',WebkitTextStroke:'8px #000',paintOrder:'stroke fill' as any}} lang="ja">{LINES[i]}</div>;};
const hasFile=(n:string)=>{try{return getStaticFiles().some(f=>f.name===n);}catch(e){return false;}};
const hasPhoto=hasFile('ep19/photo/code.jpg');
export const Ep19Proto2:React.FC=()=>{const f=useCurrentFrame();const s=f/FPS;const voice=hasFile('ep19/001.wav');
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:38,position:[0,1.5,11],near:0.05,far:120}}>
      <World s={s}/>
    </ThreeCanvas>
    <Photos s={s}/><TextRoot><Tally/><Facts s={s}/><Quiz s={s}/><Ans s={s}/><Sub s={s}/>{LINT&&<HtmlLint s={s} tag={'文字'}/>}</TextRoot>
    {hasFile('ep19/bgm.mp3')&&Array.from({length:Math.ceil(END/134.4)}).map((_,k)=><Sequence key={'bgm'+k} from={Math.round(k*134.4*FPS)} durationInFrames={Math.round(134.4*FPS)} layout="none"><Audio src={staticFile('ep19/bgm.mp3')} volume={(fr:number)=>{const t=fr/FPS+k*134.4;const base=t<30?0.16:t<32?0.16-(t-30)/2*0.07:0.09;return base*Math.min(1,t/1.5)*Math.min(1,Math.max(0,(END-t)/2.5));}}/></Sequence>)}
    {voice&&DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`ep19/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
  </AbsoluteFill>;};
