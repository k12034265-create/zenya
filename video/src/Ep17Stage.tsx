// ep17B「AIの言葉」：舞台表の5つの舞台を3Dで組む（見本画像に合わせる）。静止画の確認用。各4秒
// S1 朝のオフィス（目線の高さ）／S2 商店街のパン屋の電話（低い位置から見上げ）／S3 夜の食卓（真上）／S4 夕方の港（空撮）／S5 丘のガラスの図書館（ふもとから見上げ）
import React from 'react';
import {AbsoluteFill,useCurrentFrame,Composition,getInputProps} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SoftCam,RBox,Shade} from './SoftKit';
import {TOWN,Person,Crowd,Tree,Building,Truck,Car,StreetLamp,Cloud} from './TownKit';
import {ROOM,RoomShell,Desk,OfficeChair,Plant,Mug,PaperStack,Bookshelf,DESK_TOP} from './RoomKit';
import {LIFE,PERSON_S,Sitter,Kitchen,DiningTable,DINING_TOP,Dish} from './LifeKit';
import {STREET,StreetGround,SIDEWALK_Y,ShopHouse} from './StreetKit';
import {BreadShelf} from './MarketKit';
import {Ship,Sea} from './StoryKit';
import {LANG,DeskPhone,Handset,SignalRibbon,WallScreen,Tablet,CodeSheets,ContainerStack,GantryCrane,Quay,Warehouse,GlassLibrary,GrassHill,hillY,StoneTablet,ShowCase,WallLamp,Apron,BeepRings,MiniTown,MeadowGrass,BreadBasket} from './LangKit';
import {FlowerPot} from './PropKit';
import {Laptop} from './DKit';
import {ChatBubble3D} from './AIKit';
import {AiNet2} from './AiNet2';
import {OpenNotebook} from './RoomKit';
import {SceneLint} from './SceneLint';

const FPS=30;const DUR=4*FPS;
const LINT=!!(getInputProps() as any).lint;
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const skyCache:{[k:string]:THREE.Texture}={};
const skyTex=(stops:[number,string][])=>{const k=JSON.stringify(stops);if(skyCache[k])return skyCache[k];const c=document.createElement('canvas');c.width=16;c.height=256;const g=c.getContext('2d')!;
  const gr=g.createLinearGradient(0,0,0,256);stops.forEach(([o,col])=>gr.addColorStop(o,col));g.fillStyle=gr;g.fillRect(0,0,16,256);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;skyCache[k]=t;return t;};
export type Cam={pos:number[],look:number[],fov?:number};
type SP={s:number,cam?:Cam,opt?:any};
const CamOr:React.FC<{cam?:Cam,pos:number[],look:number[],fov?:number}>=({cam,pos,look,fov})=>cam?<SoftCam pos={cam.pos} look={cam.look} fov={cam.fov??fov}/>:<SoftCam pos={pos} look={look} fov={fov}/>;

// ---------------------------------------------------------------- S1 朝のオフィス
// 左の壁に議事録の大きな画面。右の壁は床から天井までのガラス窓（外に街と緑）。6人が画面へ振り向く（顔がカメラに見える向き）
const S1:React.FC<SP>=({s,cam,opt})=>{const k=Math.min(1,s/4);
  const W=9,D=6.5,H=2.9;
  const seats:[number,number,number,number,string,any,boolean][]=[ // x,z,ずれ,服,髪型,顔,女性
    [-1.4,-2.4,0.1,0,'pony','open',true],[0.6,-2.4,0.05,2,'bald','open',false],[2.6,-2.4,-0.05,4,'bob','flat',true],
    [-1.4,-0.5,-0.1,6,'short','open',false],[0.6,-0.5,0.0,1,'twin','happy',true],[2.6,-0.5,0.1,5,'short','flat',false]];
  const SC=[-W/2,1.0,2.0];
  return <>
    <CamOr cam={cam} pos={mix([2.9,1.6,5.0],[2.6,1.55,4.6],k)} look={[-1.6,1.0,-0.6]} fov={52}/>
    <hemisphereLight args={['#fffaf0','#b8a58a',1.35]}/>
    <directionalLight position={[8,6,2]} intensity={1.6} color="#fff1d8"/>
    <directionalLight position={[-4,5,6]} intensity={0.45}/>
    <group rotation={[0,Math.PI/2,0]}><RoomShell w={D} d={W} h={H} open={['front','right','left']} floor="wood"/></group>
    <mesh rotation={[Math.PI/2,0,0]} position={[0,H-0.03,0]} userData={{lintSkip:true}}><planeGeometry args={[W+0.4,D+0.4]}/><meshStandardMaterial color="#f6f4ef" side={THREE.DoubleSide}/></mesh>
    {/* 右：床から天井までのガラス窓（細い白い枠）＋外の街 */}
    {Array.from({length:8},(_,i)=><RBox key={i} w={0.08} h={H} d={0.08} r={0.01} at={[-W/2+i*W/7,0,-D/2]} color={ROOM.WHITE} shadow={false}/>)}
    <RBox w={W} h={0.09} d={0.12} r={0.01} at={[0,0,-D/2]} color={ROOM.WHITE} shadow={false}/>
    <RBox w={W} h={0.08} d={0.1} r={0.01} at={[0,H-0.08,-D/2]} color={ROOM.WHITE} shadow={false}/>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.01,-D/2-14]}><planeGeometry args={[60,28]}/><meshStandardMaterial color="#cfd6cf" roughness={1}/></mesh>
    <group position={[0,0,-D/2-1.2]} scale={2.6}>
      {[-2.6,-1.4,-0.2,1.0,2.2].map((x,i)=><Tree key={i} at={[x,0,-0.4]} s={0.9} seed={i+3}/>)}
      {[-3.2,-1.6,0,1.6,3.2].map((x,i)=><Building key={'b'+i} at={[x,0,-2.6-rnd(i)*0.8]} h={2.2+rnd(i*3)*1.6} floors={6+i%3} wall={TOWN.WALL[i%4]} w={1.4} entrance={false}/>)}
    </group>
    <primitive attach="background" object={skyTex([[0,'#b9d3e6'],[0.7,'#e8eff3'],[1,'#f6eedd']])}/>
    {/* 左の壁：議事録の画面（上の4行は読める、下は記号） */}
    <WallScreen at={[-W/2+0.05,1.0,SC[2]]} rotY={Math.PI/2} w={2.6} h={1.45} rows={8} read={opt?.read??4}/>
    <Plant at={[-W/2+0.5,0,-D/2+0.6]} s={1.4} seed={2}/><Plant at={[W/2-0.6,0,-D/2+0.6]} s={1.2} seed={5}/>
    <Bookshelf at={[-W/2+0.25,0,-2.2]} rotY={Math.PI/2} w={1.4} h={1.9} seed={3}/>
    {/* 机の島：机は画面の側（-x）に向く。人は画面へ振り向く */}
    {seats.map(([x,z,ry,c,hs,fc,fem],i)=><group key={i} position={[x,0,z]} rotation={[0,Math.atan2(-(SC[0]-x),-(SC[2]-z))*0.75+Math.PI/2*0.25,0]}>
      <Desk at={[0,0,-0.5]} w={1.3} d={0.7} drawer/>
      <RBox w={0.46} h={0.3} d={0.03} r={0.01} at={[0.15,DESK_TOP+0.08,-0.7]} color={ROOM.BLACK} shadow={false}/>
      <mesh position={[0.15,DESK_TOP+0.23,-0.683]}><planeGeometry args={[0.42,0.26]}/><meshBasicMaterial color="#dfe8ee" toneMapped={false}/></mesh>
      <RBox w={0.04} h={0.08} d={0.04} r={0.005} at={[0.15,DESK_TOP,-0.72]} color={ROOM.BLACK} shadow={false}/>
      <Mug at={[0.5,DESK_TOP,-0.4]} color={i%2?LANG.RED:'#e9e4da'}/>
      <PaperStack at={[-0.42,DESK_TOP,-0.45]} n={6}/>
      <OfficeChair at={[0,0,0.05]} rotY={Math.PI+ry} color={LANG.RED}/>
      <Sitter at={[0,0.47,0.05]} rotY={Math.PI+ry} cloth={TOWN.CLOTH[c]} hairStyle={hs as any} face={fc} hair={hs==='bald'?TOWN.HAIR[3]:TOWN.HAIR[i%3]} skirt={fem?'#5d6b7a':undefined} skin={TOWN.SKIN[i%4]} arm={0.6}/>
    </group>)}
    {LINT&&<SceneLint s={s} tag="S1"/>}
  </>;};

// ---------------------------------------------------------------- S2 商店街のパン屋の電話
// 通りの真ん中の低い位置からパン屋を見上げる。年配の店主が店先の台の奥で受話器を耳から離して驚く。受話器から言葉の帯が通りへ流れ出る
const S2:React.FC<SP>=({s,cam,opt})=>{const k=Math.min(1,s/4);const FRONT=1.1+0.08+1.2;
  const P=[FRONT-0.24,SIDEWALK_Y,-0.12];const hand=[P[0]-0.03,SIDEWALK_Y+0.5,P[2]+0.17];
  return <>
    <CamOr cam={cam} pos={mix([1.15,0.36,0.95],[1.2,0.36,0.85],k)} look={[FRONT-0.25,0.5,-0.45]} fov={46}/>
    <primitive attach="background" object={skyTex([[0,'#a9c8e0'],[0.6,'#dfe9f0'],[1,'#f6ead4']])}/>
    <fog attach="fog" args={['#f1eadf',10,30]}/>
    <hemisphereLight args={['#fff6e8','#a89a86',1.3]}/>
    <directionalLight position={[-3,6,6]} intensity={1.6} color="#ffecd0"/>
    <directionalLight position={[4,4,-6]} intensity={0.4}/>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.001,0]}><planeGeometry args={[80,80]}/><meshStandardMaterial color="#cfccc5" roughness={1}/></mesh>
    <StreetGround len={40} at={[0,0,-8]}/>
    {/* 右の店並び：正面がパン屋（赤いひさし） */}
    <ShopHouse at={[FRONT,SIDEWALK_Y,-0.3]} rotY={-Math.PI/2} w={2.4} floors={3} kind="bakery" wall={STREET.WALL[3]} awn={LANG.RED} seed={2} lit={0.6}/>
    <ShopHouse at={[FRONT,SIDEWALK_Y,-2.75]} rotY={-Math.PI/2} w={2.4} floors={4} kind="cafe" wall={STREET.WALL[0]} awn={STREET.AWN[0]} seed={5} lit={0.3}/>
    <ShopHouse at={[FRONT,SIDEWALK_Y,2.15]} rotY={-Math.PI/2} w={2.4} floors={3} kind="flower" wall={STREET.WALL[2]} awn={STREET.AWN[1]} seed={8} lit={0.3}/>
    <ShopHouse at={[-FRONT,SIDEWALK_Y,-2.0]} rotY={Math.PI/2} w={2.4} floors={3} kind="plain" wall={STREET.WALL[1]} awn={STREET.AWN[3]} seed={11}/>
    <ShopHouse at={[-FRONT,SIDEWALK_Y,-4.5]} rotY={Math.PI/2} w={2.4} floors={4} kind="bakery" wall={STREET.WALL[4]} awn={STREET.AWN[2]} seed={14}/>
    {/* 店先の台（パンのガラスケース）と、横の小さな台の赤い電話 */}
    <ShowCase at={[FRONT-0.52,SIDEWALK_Y,-0.42]} rotY={-Math.PI/2} w={0.95} seed={2}/>
    <group position={[FRONT-0.1,SIDEWALK_Y,-0.95]} rotation={[0,-Math.PI/2,0]} scale={0.3}><BreadShelf at={[0,0,0]} w={1.6} full={1}/></group>
    <group position={[FRONT-0.1,SIDEWALK_Y,0.55]} rotation={[0,-Math.PI/2,0]} scale={0.3}><BreadShelf at={[0,0,0]} w={1.2} full={0.8}/></group>
    <RBox w={0.2} h={0.36} d={0.24} r={0.01} at={[FRONT-0.52,SIDEWALK_Y,0.26]} color={LANG.WOOD} shadow={true}/>
    <BreadBasket at={[FRONT-0.52,SIDEWALK_Y+0.36,0.32]} s={0.4} seed={9}/>
    <DeskPhone at={[FRONT-0.52,SIDEWALK_Y+0.36,0.2]} rotY={-Math.PI/2} s={0.4} handset={false}/>
    <WallLamp at={[FRONT-0.005,SIDEWALK_Y+0.98,0.85]} rotY={-Math.PI/2} s={1.6}/>
    <WallLamp at={[FRONT-0.005,SIDEWALK_Y+0.98,-1.55]} rotY={-Math.PI/2} s={1.6}/>
    <FlowerPot at={[FRONT-0.2,SIDEWALK_Y,0.95]} s={0.4} color="#e86a6a"/>
    <FlowerPot at={[FRONT-0.75,SIDEWALK_Y,-1.05]} s={0.45} color="#f3d34a"/>
    {/* 店主（年配・めがね・驚いた口）：受話器を耳から離して持つ */}
    <Person at={P} rotY={-Math.PI/2+0.55} cloth="#f2efe8" pants="#5d6b7a" old face="open" glasses wave={0.38}/>
    <Apron at={P} rotY={-Math.PI/2+0.55}/>
    <Handset at={hand} rot={[0.3,0,1.0]} s={0.5}/>
    <SignalRibbon pts={[hand,[hand[0]+0.06,hand[1]+0.3,hand[2]-0.04],[hand[0]-0.35,hand[1]+0.46,hand[2]+0.2],[hand[0]-1.0,hand[1]+0.4,hand[2]+0.35],[hand[0]-1.6,hand[1]+0.3,hand[2]+0.7]]} r={0.0045} t={s} n={7}/>
    {(opt?.beep??0)>0&&<BeepRings at={[hand[0]-0.05,hand[1]+0.02,hand[2]+0.02]} rotY={-Math.PI/2+0.4} s={0.35} t={s} on={opt.beep}/>}
    <SignalRibbon pts={[hand,[hand[0]+0.04,hand[1]+0.34,hand[2]-0.08],[hand[0]-0.45,hand[1]+0.55,hand[2]+0.05],[hand[0]-1.0,hand[1]+0.6,hand[2]+0.02]]} r={0.003} t={s+1.3} n={5}/>
    {/* 歩道の母と子（手前へ歩く） */}
    <Person at={[1.75,SIDEWALK_Y,-1.9]} rotY={-0.15} cloth="#efe3cf" hairStyle="long" hair={TOWN.HAIR[1]} skirt="#c9a27a" pants={TOWN.SKIN[0]} walk={0.7} bag face="happy"/>
    <Person at={[1.55,SIDEWALK_Y,-1.8]} rotY={-0.1} cloth="#7fa3c8" kid hairStyle="short" walk={-0.8} face="open"/>
    <Person at={[-1.6,SIDEWALK_Y,-3.0]} rotY={Math.PI} cloth={TOWN.CLOTH[3]} walk={0.9}/>
    {[1.3,-1.3].map((x,i)=><Tree key={i} at={[x,SIDEWALK_Y,-5.5+i*1.2]} s={0.85} seed={i+4}/>)}
    <StreetLamp at={[1.25,SIDEWALK_Y,-1.7]} rotY={-Math.PI/2} h={1.5}/>
    {[-4,-1.5,1,3.5].map((x,i)=><Building key={'b'+i} at={[x,0,-16-rnd(i)*3]} h={3+rnd(i*3)*2} floors={8} wall={TOWN.WALL[i%4]} w={2} entrance={false}/>)}
    {LINT&&<SceneLint s={s} tag="S2"/>}
  </>;};

// ---------------------------------------------------------------- S3 夜の食卓（真上）
const S3:React.FC<SP>=({s,cam})=>{const k=Math.min(1,s/4);
  const T=DINING_TOP;
  return <>
    <CamOr cam={cam} pos={mix([0.05,3.4,1.5],[0.05,3.2,1.35],k)} look={[0,0.6,-0.1]} fov={50}/>
    <color attach="background" args={['#2b2722']}/>
    <hemisphereLight args={['#ffe8c4','#5a4a3a',0.9]}/>
    <pointLight position={[0,2.3,0]} intensity={7} distance={6} decay={1.4} color="#ffd9a0"/>
    <directionalLight position={[2,5,3]} intensity={0.5} color="#ffe2b8"/>
    <RoomShell w={4.6} d={4} h={2.6} open={['front']} floor="wood" lights={false}/>
    <Kitchen at={[-0.4,0,-1.66]} w={2.6}/>
    {/* 布のテーブルクロス（天板の上 3mm、少し垂れる） */}
    <DiningTable at={[0,0,0]} w={1.5} d={0.9} chairs={4}/>
    <RBox w={1.56} h={0.006} d={0.96} r={0.003} at={[0,T+0.003,0]} color="#efe3cf" shadow={false} sink/>
    <RBox w={0.4} h={0.007} d={0.96} r={0.003} at={[0,T+0.008,0]} color={LANG.RED} shadow={false} sink/>
    {/* 家族4人（父・母・女の子・祖母） */}
    <Sitter at={[-0.3,0.45,-0.63]} rotY={0} cloth="#5d7f9a" hairStyle="short" face="flat"/>
    <Sitter at={[0.3,0.45,-0.63]} rotY={0} cloth="#efe3cf" hairStyle="bob" hair={TOWN.HAIR[1]} face="smile" skirt="#7f8fa6"/>
    <Sitter at={[-0.3,0.45,0.63]} rotY={Math.PI} cloth="#e58b6a" kid hairStyle="twin" face="open" arm={1}/>
    <Sitter at={[0.3,0.45,0.63]} rotY={Math.PI} cloth="#a7b79a" hairStyle="bun" hair={TOWN.HAIR[3]} face="happy" skirt="#6b5b4f"/>
    {/* 食卓の上：記号の契約書の束・タブレット・単語帳・器 */}
    <CodeSheets at={[0.05,T+0.012,-0.05]} rotY={0.2} n={12} spread={3}/>
    <Tablet at={[0.42,T+0.012,0.05]} rotY={-0.4} read={1}/>
    <OpenNotebook at={[-0.3,T+0.012,0.25]} rotY={Math.PI+0.15} cover={LANG.RED}/>
    <Dish at={[-0.55,T+0.012,-0.2]} food="#d9a066"/><Dish at={[0.6,T+0.012,-0.25]} food="#9cc46f"/>
    {LINT&&<SceneLint s={s} tag="S3"/>}
  </>;};

// ---------------------------------------------------------------- S4 夕方の港（空撮）
const S4:React.FC<SP>=({s,cam,opt})=>{const k=Math.min(1,s/4);
  const cranes=[[3.2,-3.8],[3.2,-0.6],[3.2,2.6],[3.2,5.8]];
  const top=(c:number[])=>[c[0]+0.7,2.62,c[1]];
  return <>
    <CamOr cam={cam} pos={mix([-8.5,5.2,10.5],[-8.0,5.0,9.8],k)} look={[3.0,0.2,-1.0]} fov={48}/>
    <primitive attach="background" object={skyTex([[0,'#c9cfdc'],[0.35,'#f4d2a8'],[0.6,'#f7c08a'],[1,'#f3b07a']])}/>
    <fog attach="fog" args={['#f0d2ae',18,46]}/>
    <hemisphereLight args={['#ffe4c4','#8a7a6a',1.1]}/>
    <directionalLight position={[20,6,-8]} intensity={2.0} color="#ffc98a"/>
    <directionalLight position={[-6,8,8]} intensity={0.5} color="#e8eef6"/>
    <Sea at={[22,-0.06,0]} w={36} d={70} t={s}/>
    <Quay at={[-2,0,0]} w={10} d={20} h={0.12}/>
    <mesh rotation={[-Math.PI/2,0,0]} position={[-20,0.11,0]}><planeGeometry args={[26,60]}/><meshStandardMaterial color="#c9c3b6" roughness={1}/></mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[-2,0.11,-22]}><planeGeometry args={[10,24]}/><meshStandardMaterial color="#c9c3b6" roughness={1}/></mesh>
    {/* コンテナの山 */}
    {[[-5.5,-4],[-5.5,1],[-5.5,6],[-2.6,-4],[-2.6,1],[-2.6,6],[0.2,-3],[0.2,2.5]].map(([x,z],i)=><ContainerStack key={i} at={[x,0.12,z]} cols={2} rows={8} tiers={4} seed={i+1}/>)}
    <group userData={{float:1}}><AiNet2 f={s*30} p={[1.2,4.6,1.0]} s={0.7}/></group>
    {cranes.map(([x,z],i)=><GantryCrane key={i} at={[x,0.12,z]} lift={0.3+0.4*rnd(i)} trolley={0.4+0.4*rnd(i*3)}/>)}
    {/* 船2隻と遠くの船 */}
    <Ship at={[5.0,0,-2.2]} rotY={Math.PI/2} s={1.6} bob={s}/>
    <Ship at={[5.0,0,3.8]} rotY={Math.PI/2} s={1.5} bob={s+1}/>
    <Ship at={[14,0,-8]} rotY={0.3} s={0.9}/><Ship at={[18,0,6]} rotY={-0.2} s={0.8}/>
    {/* 倉庫・トラック・作業員 */}
    {[[-6.5,-8.5],[-3.6,-8.5],[-0.7,-8.5]].map(([x,z],i)=><Warehouse key={i} at={[x,0.12,z]} w={2.6} d={1.6}/>)}
    {[[-4,-1.6],[-1.2,-1.4],[1.6,4.6],[-1.2,3.7]].map(([x,z],i)=><Truck key={i} at={[x,0.12,z]} rotY={i%2?Math.PI/2:-Math.PI/2} color={i%2?LANG.RED:TOWN.CAR[2]} box={LANG.BOX[(i*3)%8]}/>)}
    <Crowd n={7} cols={4} gap={0.3} at={[-0.8,0.122,8.5]} seed={6}/>
    {opt?.kids&&<group>
      {[[1.3,8.0,'#e58b6a','twin','open'],[1.1,8.3,'#4f7fa8','short','happy'],[1.35,8.6,'#e2c169','bob','open'],[0.95,7.85,'#6f9a7a','short','smile'],[1.05,8.75,'#c9b3e6','pony','happy']].map(([x,z,c,h,f],i)=><Person key={i} at={[x as number,0.122,z as number]} rotY={Math.PI/2+0.3-(i%3)*0.3} kid cloth={c as string} hairStyle={h as any} face={f as any} hair={TOWN.HAIR[i%3]}/>)}
      <Person at={[1.75,0.122,7.7]} rotY={-Math.PI/2-0.5} cloth="#2f5d7c" pants="#3b4252" hairStyle="short" face="smile" wave={0.5}/>
    </group>}
    {/* 機械どうしの言葉：クレーンの上どうし・クレーンと船・トラックを結ぶ光の筋 */}
    {cranes.slice(0,3).map((c,i)=>{const a=top(c),b=top(cranes[i+1]);return <SignalRibbon key={'c'+i} pts={[a,[(a[0]+b[0])/2,a[1]+1.1,(a[2]+b[2])/2],b]} r={0.025} t={s+i} n={6}/>;})}
    <SignalRibbon pts={[top(cranes[1]),[2,2.8,-2.4],[-1.2,1.6,-1.4],[-1.2,0.8,-1.4]]} r={0.02} t={s+2} n={5}/>
    <SignalRibbon pts={[top(cranes[2]),[4.6,3.0,2.8],[5.6,1.8,3.8],[5.6,0.9,3.8]]} r={0.02} t={s+0.5} n={5}/>
    <SignalRibbon pts={[[-4,0.8,-1.6],[-4.5,2.2,0.2],[-1.2,2.5,2.0],[-1.2,0.8,3.7]]} r={0.02} t={s+1.5} n={5}/>
    {LINT&&<SceneLint s={s} tag="S4"/>}
  </>;};

// ---------------------------------------------------------------- S5 丘の上のガラスの図書館（ふもとから見上げ）
const S5:React.FC<SP>=({s,cam})=>{const k=Math.min(1,s/4);
  const R=9,HH=1.3;const y=(x:number,z:number)=>hillY(x,z,R,HH);
  const lib=[0.3,y(0.3,-1.4),-1.4];const tab=[-0.55,y(-0.55,0.9),0.9];
  const path=Array.from({length:44},(_,i)=>{const u=i/43;return [0.6-u*0.2+Math.sin(u*4)*0.35+(rnd(i)-0.5)*0.18,0,4.6-u*3.6];}).filter(p=>Math.hypot(p[0]-0.05,p[2]-1.6)>0.2&&Math.hypot(p[0]-0.32,p[2]-1.75)>0.2);
  return <>
    <CamOr cam={cam} pos={mix([1.0,y(1.0,3.0)+0.3,3.0],[0.95,y(0.95,2.85)+0.3,2.85],k)} look={[-0.05,y(0,0)+0.45,-0.3]} fov={50}/>
    <primitive attach="background" object={skyTex([[0,'#8fb8dc'],[0.6,'#c9e0f0'],[1,'#eef4f2']])}/>
    <hemisphereLight args={['#f4f8ff','#8aa06a',1.35]}/>
    <directionalLight position={[-6,8,6]} intensity={1.7} color="#fff3dc"/>
    <directionalLight position={[5,4,-4]} intensity={0.4}/>
    {[[-6,6,-18,2.2],[5,7,-20,2.6],[9,5.5,-16,1.8],[-11,7.5,-22,2.4]].map(([x,yy,z,sc],i)=><Cloud key={i} at={[x,yy,z]} s={sc} seed={i}/>)}
    <GrassHill r={R} h={HH} n={0} seed={2} path={path}/>
    <MeadowGrass y={y} r={R*1.15} n={30000} seed={3} flowers={320} avoid={[...path.map(p=>[p[0],0,p[2],0.11]),[lib[0],0,lib[2],1.75],[tab[0],0,tab[2],0.25],[0.18,0,1.68,0.25]]}/>
    {[[-1.6,-0.35],[2.15,-0.45],[-1.55,-1.95],[2.25,-2.4],[-1.0,0.1]].map(([x,z],i)=><group key={'bu'+i} position={[x,y(x,z),z]}>{[0,1,2].map(j=><mesh key={j} position={[(j-1)*0.13,0.08+(j%2)*0.04,(rnd(i*5+j)-0.5)*0.1]}><icosahedronGeometry args={[0.12+rnd(i*3+j)*0.05,1]}/><meshStandardMaterial color={['#5f8f3f','#6f9e4c','#4f7f36'][j]} roughness={0.85} flatShading/></mesh>)}</group>)}
    <GlassLibrary at={lib} w={2.6} d={1.7} h={1.05}/>
    <StoneTablet at={tab} rotY={0.25}/>
    {[[-2.6,-1.8,1.1],[3.0,-2.2,1.0],[-3.6,1.0,0.8],[4.2,0.4,0.9]].map(([x,z,sc],i)=><Tree key={i} at={[x,y(x,z),z]} s={sc} seed={i+5}/>)}
    {/* 男の子と白髪の老人が手をつないで石板を見る（後ろからでなく横顔が見える向き） */}
    <Person at={[0.05,y(0.05,1.6),1.6]} rotY={-0.9} kid cloth="#4f7fa8" hairStyle="short" hair={TOWN.HAIR[1]} face="open" bag/>
    <Person at={[0.32,y(0.32,1.75),1.75]} rotY={-1.1} old cloth="#efe3cf" pants="#8a6a4f" face="smile"/>
    {LINT&&<SceneLint s={s} tag="S5"/>}
  </>;};


// ---------------------------------------------------------------- S6 仮想の町の実験（8つの丸い台の町。町どうしを言葉の帯が結ぶ）
const S6:React.FC<SP>=({s,cam})=>{const k=Math.min(1,s/4);const RR=3.1;
  const tints=['#e3eedc','#eaf0e2','#e6ecf2','#f2ece0','#e3eedc','#ece6f0','#eef2e2','#e6efe8'];
  const P=Array.from({length:8},(_,i)=>{const a=i/8*Math.PI*2;return [Math.cos(a)*RR,0,Math.sin(a)*RR];});
  return <>
    <CamOr cam={cam} pos={mix([0,5.2,7.6],[1.2,4.4,6.6],k)} look={[0,0.2,0]} fov={46}/>
    <primitive attach="background" object={skyTex([[0,'#dfe7ee'],[0.7,'#f3f1ea'],[1,'#f6f3ec']])}/>
    <fog attach="fog" args={['#f3f1ea',14,30]}/>
    <hemisphereLight args={['#ffffff','#c9c2b4',1.4]}/>
    <directionalLight position={[-5,8,6]} intensity={1.5} color="#fff4e2"/>
    <directionalLight position={[6,5,-4]} intensity={0.4}/>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,0]}><circleGeometry args={[30,64]}/><meshStandardMaterial color="#e8e1d3" roughness={1}/></mesh>
    {[4.6,5.0].map((r,i)=><mesh key={i} rotation={[-Math.PI/2,0,0]} position={[0,0.002,0]}><ringGeometry args={[r,r+0.03,96]}/><meshStandardMaterial color="#d6d0c4" roughness={1}/></mesh>)}
    {P.map((p,i)=><MiniTown key={i} at={p} r={0.85} seed={i} t={s} tint={tints[i]}/>)}
    {P.map((p,i)=>{const q=P[(i+1)%8];return <SignalRibbon key={'r'+i} pts={[[p[0],0.5,p[2]],[(p[0]+q[0])*0.6,1.25,(p[2]+q[2])*0.6],[q[0],0.5,q[2]]]} r={0.018} t={s+i*0.7} n={5} color={i%2?LANG.GOLD:'#e9b5a8'}/>;})}
    {[0,2,5].map(i=>{const q=P[(i+4)%8];const p=P[i];return <SignalRibbon key={'x'+i} pts={[[p[0],0.5,p[2]],[0,1.6+i*0.1,0],[q[0],0.5,q[2]]]} r={0.012} t={s+i} n={4}/>;})}
    <group userData={{float:1}}><AiNet2 f={s*30} p={[0,2.1,0]} s={0.55}/></group>
    {P.map((p,i)=><ChatBubble3D key={'c'+i} at={[p[0],1.05+0.05*Math.sin(s*2+i),p[2]]} rotY={0} s={0.9} t={s+i*0.4} color={i===2?LANG.RED:'#ffffff'} side={i%2?1:-1}/>)}
    {LINT&&<SceneLint s={s} tag="S6"/>}
  </>;};

// ---------------------------------------------------------------- S7 2つのAIの電話（机の上のノートパソコンとスマホ。言葉の吹き出し→ピロピロの音の輪へ）
const S7:React.FC<SP>=({s,cam,opt})=>{const k=Math.min(1,s/4);const T=0.74;const b=opt?.beep??Math.max(0,Math.min(1,(s-4.6)/0.6));
  return <>
    <CamOr cam={cam} pos={mix([0.12,1.08,1.15],[0.05,1.0,0.95],k)} look={[0,0.82,0]} fov={40}/>
    <color attach="background" args={['#efe6d8']}/>
    <hemisphereLight args={['#fff7ea','#a89a86',1.25]}/>
    <directionalLight position={[-2,4,3]} intensity={1.5} color="#fff0d8"/>
    <directionalLight position={[3,2,-2]} intensity={0.35}/>
    {/* 奥の壁と窓の光、机 */}
    <mesh position={[0,1.3,-1.4]}><planeGeometry args={[8,4]}/><meshStandardMaterial color="#f1e8da" roughness={1}/></mesh>
    {[-1.2,0.2,1.6].map((x,i)=><group key={i}><mesh position={[x,1.45,-1.39]}><planeGeometry args={[1.0,1.1]}/><meshStandardMaterial color="#f9f3e6" emissive="#fff3da" emissiveIntensity={0.45} roughness={0.5}/></mesh>
      <mesh position={[x,1.45,-1.385]}><planeGeometry args={[0.03,1.1]}/><meshStandardMaterial color="#d9cdb8"/></mesh></group>)}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,0]}><planeGeometry args={[10,10]}/><meshStandardMaterial color="#cdb796" roughness={1}/></mesh>
    <RBox w={1.7} h={0.04} d={0.9} r={0.01} at={[0,T-0.04,0]} color={LANG.WOOD}/>
    {[[-0.78,-0.38],[0.78,-0.38],[-0.78,0.38],[0.78,0.38]].map(([x,z],i)=><RBox key={i} w={0.05} h={T-0.04} d={0.05} r={0.01} at={[x,0,z]} color={LANG.WOOD2} shadow={false}/>)}
    <Laptop p={[-0.36,T,-0.02]} rot={Math.PI/2-0.35} s={0.5}/>
    <group position={[0.32,T,0.0]} rotation={[0,-Math.PI/2+0.35,0]} scale={1.4}>
      <Shade w={0.1} d={0.09} at={[0,0,0]} h={0.15} o={0.3}/>
      <RBox w={0.09} h={0.012} d={0.08} r={0.004} at={[0,0,0]} color={LANG.DARK} shadow={false}/>
      <group position={[0,0.012,-0.01]} rotation={[-0.22,0,0]}>
        <RBox w={0.076} h={0.156} d={0.009} r={0.004} at={[0,0,0]} color="#2b2e34" shadow={false} sink/>
        <mesh position={[0,0.078,0.0052]}><planeGeometry args={[0.068,0.142]}/><meshStandardMaterial color="#bfe0f0" emissive="#bfe0f0" emissiveIntensity={0.3} roughness={0.3}/></mesh>
        <mesh position={[0,0.14,0.0055]}><circleGeometry args={[0.003,12]}/><meshBasicMaterial color="#111"/></mesh>
      </group></group>
    <Mug at={[0.62,T,-0.25]} color={LANG.RED}/>
    <PaperStack at={[-0.6,T,0.26]} n={4}/>
    {/* はじめは人の言葉（吹き出し）、気づいたら音の輪へ */}
    {b<1&&<ChatBubble3D at={[-0.4,T+0.36,0.0]} s={0.26*(1-b)+0.001} t={s} side={1}/>}
    {b<1&&<ChatBubble3D at={[0.36,T+0.33,0.0]} s={0.26*(1-b)+0.001} t={s+0.5} side={-1}/>}
    <BeepRings at={[-0.24,T+0.16,0]} rotY={Math.PI/2} s={0.6} t={s} on={b}/>
    <BeepRings at={[0.26,T+0.14,0]} rotY={-Math.PI/2} s={0.6} t={s+0.3} on={b} color="#f0a7b8"/>
    {LINT&&<SceneLint s={s} tag="S7"/>}
  </>;};

export const SCENES:{[k:string]:[React.FC<SP>,number]}={S1:[S1,1.2],S2:[S2,1.15],S3:[S3,1.15],S4:[S4,1.1],S5:[S5,1.15],S6:[S6,1.1],S7:[S7,1.1]};
const mk=(id:string)=>{const [Sc,exp]=SCENES[id];return ()=>{const s=useCurrentFrame()/FPS;
  return <AbsoluteFill style={{background:'#eef1f3'}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:exp}} camera={{fov:46,position:[0,2,8],near:0.05,far:200}}>
      <Sc s={s}/>
    </ThreeCanvas>
  </AbsoluteFill>;};};
// 場面を1枚の3Dの絵として出す（冒頭の試作などから使う）。cam を渡すとカメラを差し替える
export const Stage3D:React.FC<{id:string,s:number,cam?:Cam,opt?:any}>=({id,s,cam,opt})=>{const [Sc,exp]=SCENES[id];
  return <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:exp}} camera={{fov:46,position:[0,2,8],near:0.05,far:200}}><Sc s={s} cam={cam} opt={opt}/></ThreeCanvas>;};
export const Ep17StageRoot:React.FC=()=><>{Object.keys(SCENES).map(id=><Composition key={id} id={'Ep17'+id} component={mk(id)} durationInFrames={DUR} fps={FPS} width={1920} height={1080}/>)}</>;
