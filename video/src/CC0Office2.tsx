// オフィス1フロア（作り直し）：実際のオフィス写真の特徴を取り入れる
import React from 'react';
import {Composition,useCurrentFrame,AbsoluteFill,interpolate} from 'remotion';
import {DayStage} from './hyb/World3D';
import {Whiteboard,RoomShell,Desk,OfficeChair,Plant,TrashBin,DeskLamp,WallClock,Door,ROOM,DESK_TOP} from './RoomKit';
import {Sitter,Chair,CHAIR_SEAT,PERSON_S,MeetingTable,Fridge,Sofa} from './LifeKit';
import {Person,TOWN,FaceKind,HairStyle} from './TownKit';
import {CubiclePanel,DeskSetup,CoffeeMachine,ReceptionCounter,Printer,WaterCooler} from './InteriorKit';
import {CeilingLights,DeskClutter,PosterFrame,SignPlate,Microwave,FloorPatch,WindowWall,WallCabinets,SlatWall,AccentWall,PillarTV,BenchDesk,Pendant,BarStool,KitchenIsland} from './OfficeKit';
const C=TOWN.CLOTH,SKN=TOWN.SKIN,HR=TOWN.HAIR;
const HS:HairStyle[]=['short','bob','pony','short','long','bun','short'];
const W=15,D=9.6,H=3.2;
const SUIT=['#2f3a4f','#f2efe8','#d9b45a','#8fae96','#a79bc9','#e08a78','#d9c9b0','#566074'];
const rnd2=(i:number)=>{const x=Math.sin(i*91.7+13.3)*43758.5;return x-Math.floor(x);};
const Seat:React.FC<{x:number,z:number,facing:1|-1,i:number,t:number}>=({x,z,facing,i,t})=>{
  const rot=facing>0?0:Math.PI;
  const face:FaceKind=(['flat','smile','flat','sleepy','flat','smile','flat','angry'] as FaceKind[])[i%8];
  return <group>
    <OfficeChair at={[x,0,z]} rotY={rot} color="#d9dde2"/>
    <Sitter at={[x,0.46,z]} rotY={rot} s={PERSON_S} cloth={SUIT[(i*3+1)%8]} pants={i%2?'#2f3a4f':'#4a4f57'} hair={HR[i%4]} skin={SKN[i%3]} hairStyle={HS[i%7]} face={face} seatPose={i%5===3?'think':i%7===4?'phone':'type'} t={t+i*0.37}/>
  </group>;};
const Bench:React.FC<{x:number,z:number,k:number,t:number}>=({x,z,k,t})=>{
  const xs=[-1.05,0,1.05];
  return <group>
    <BenchDesk at={[x,0,z]} w={3.5} d={1.5}/>
    {xs.map((dx,j)=><group key={j}>
      <DeskSetup at={[x+dx,DESK_TOP,z+0.42]} screen={['#9ccce0','#cfe6c8','#f3d9a0'][(k+j)%3]}/>
      <DeskSetup at={[x+dx,DESK_TOP,z-0.42]} rotY={Math.PI} screen={['#cfe6c8','#9ccce0','#f3d9a0'][(k+j)%3]}/>
      {rnd2(k*7+j*2)>0.55&&<DeskClutter at={[x+dx,DESK_TOP,z+0.42]} seed={k*13+j*2} side={j%2?1:-1}/>}
      {rnd2(k*7+j*2+1)>0.55&&<DeskClutter at={[x+dx,DESK_TOP,z-0.42]} rotY={Math.PI} seed={k*13+j*2+1} side={j%2?-1:1}/>}
      <Seat x={x+dx} z={z+0.95} facing={-1} i={k*6+j*2} t={t}/>
      <Seat x={x+dx} z={z-0.95} facing={1} i={k*6+j*2+1} t={t}/>
    </group>)}
  </group>;};
const Office:React.FC<{t:number}>=({t})=>{
  return <group>
    <RoomShell w={W} d={D} h={H} open={['front','back']} floor="tile" lights={false} wall="#f1efe9"/>
    {/* 奥の壁：窓の部分は開けて、外の街並みの層が見えるようにする */}
    {[[0,0.45,W+0.24,0],[3.0,0.2,W+0.24,0],[0.45,2.55,0.42,-7.41],[0.45,2.55,0.7,2.15],[0.45,2.55,0.32,7.46]].map(([y,h,w,x],i)=>
      <mesh key={i} position={[x,y+h/2,-D/2-0.06]}><boxGeometry args={[w,h,0.12]}/><meshStandardMaterial color="#f1efe9" roughness={0.95}/></mesh>)}
    {/* 床：作業エリアは灰色のタイルカーペット、パントリーは板張り、通路は白タイルのまま */}
    <FloorPatch at={[-2.6,0,-0.4]} w={8.6} d={7.4} kind="carpet"/>
    <FloorPatch at={[4.9,0,-2.9]} w={4.8} d={3.0} kind="wood"/>
    <FloorPatch at={[4.9,0,1.9]} w={4.8} d={5.0} kind="carpetBlue"/>
    {/* 窓の壁（外は街並み）・ブラインド */}
    <WindowWall at={[-2.7,0,-D/2]} w={9} h={2.55} n={3} blind={0.22} seed={2}/>
    <WindowWall at={[4.9,0,-D/2]} w={4.8} h={2.55} n={2} blind={0.0} seed={5}/>
    <WallClock at={[0.5,2.9,-D/2]} hour={10.1}/>
    {/* 左の壁：白い収納棚と木のルーバー、アクセント壁 */}
    <WallCabinets at={[-W/2+0.25,0,-1.2]} rotY={Math.PI/2} w={5} n={6}/>
    <SlatWall at={[-W/2,0.3,3.0]} rotY={Math.PI/2} w={2.6} h={2.6}/>
    <Plant at={[-W/2+0.55,0,1.9]} s={1.5} seed={3}/>
    {/* ベンチ型の机2列：向かい合う6人 */}
    <Bench x={-2.8} z={-2.4} k={0} t={t}/>
    <Bench x={-2.8} z={1.5} k={1} t={t}/>
    <Printer at={[-6.5,0,-3.9]}/>
    <PillarTV at={[2.15,0,-D/2+0.31]} screen="#2f7fb8"/>
    {/* パントリー：島・スツール・冷蔵庫・コーヒー・吊り下げ照明 */}
    <KitchenIsland at={[5.3,0,-2.3]} w={2.8}/>
    {[-0.9,0,0.9].map((dx,i)=><BarStool key={i} at={[5.3+dx,0,-1.45]} color={['#e6b53c','#d9643b','#e6b53c'][i]}/>)}
    {[-0.9,0.9].map((dx,i)=><Pendant key={i} at={[5.3+dx,2.95,-2.2]} drop={0.6} color={i?'#e6b53c':'#2f3338'}/>)}
    <Fridge at={[7.0,0,-D/2+0.45]}/>
    <CoffeeMachine at={[5.75,DESK_TOP,-D/2+0.45]} s={1.2}/><Desk at={[6.0,0,-D/2+0.45]} w={1.3} d={0.6}/>
    <WaterCooler at={[3.2,0,-D/2+0.4]}/>
    {/* 打ち合わせ（右手前）：アクセント壁と青いカーペット */}
    <AccentWall at={[W/2-0.03,0,1.6]} rotY={-Math.PI/2} w={5.2} h={2.8} color="#3f9aa6"/>
    <MeetingTable at={[5.4,0,1.6]} rotY={Math.PI/2} w={3.0} chairs={6}/>
    {[0,1,2,3,4,5].map(i=>{const side=i%2?1:-1;const col=Math.floor(i/2);const n=3;const z=1.6+(col-(n-1)/2)*(3.0-0.6)/(n-1);const x=5.4+side*0.7;
      return <Sitter key={i} at={[x,CHAIR_SEAT,z]} rotY={side>0?-Math.PI/2:Math.PI/2} s={PERSON_S} cloth={SUIT[(i*2+2)%8]} pants="#3d4352" hair={HR[(i+1)%4]} skin={SKN[(i+1)%3]} hairStyle={HS[(i+2)%7]} face={(['smile','flat','smile','happy','flat','surprised'] as FaceKind[])[i]} seatPose={i===1?'phone':i===4?'book':i===2?'think':undefined} t={t}/>;})}
    <Person at={[5.4,0,4.4]} rotY={Math.PI} s={PERSON_S} cloth={SUIT[0]} pants="#2f3a4f" skin={SKN[1]} hair={HR[2]} hairStyle="bob" face="smile" pose="point" t={t}/>
    {/* 受付と歩く人 */}
    <ReceptionCounter at={[-6.2,0,4.0]} w={2.2} rotY={0}/>
    <Person at={[-6.2,0,3.35]} rotY={0} s={PERSON_S} cloth={SUIT[5]} pants="#2f3a4f" skin={SKN[0]} hair={HR[1]} hairStyle="long" face="smile" pose="phoneCall" t={t}/>
    <Person at={[-0.2,0,3.2]} rotY={-0.6} s={PERSON_S} cloth={SUIT[1]} pants="#2f3a4f" skin={SKN[2]} hair={HR[3]} face="smile" pose="phone" t={t}/>
    <Person at={[1.2,0,-0.3+3.9]} rotY={0.9} s={PERSON_S} cloth={SUIT[3]} pants="#4a4f57" skin={SKN[1]} hair={HR[0]} face="smile" pose="sip" t={t}/>
    {/* 壁の物：ポスター・案内板・ホワイトボード・ゴミ箱・電子レンジ・低い仕切り */}
    <PosterFrame at={[-W/2+0.03,1.35,-3.6]} rotY={Math.PI/2} color="#3f9aa6" kind={0}/>
    <PosterFrame at={[-W/2+0.03,1.35,-2.5]} rotY={Math.PI/2} color="#d9643b" kind={1}/>
    <PosterFrame at={[W/2-0.04,1.5,-3.4]} rotY={-Math.PI/2} w={1.2} h={0.8} color="#2f7fb8" kind={2}/>
    <SignPlate at={[W/2-0.03,2.4,-1.2]} rotY={-Math.PI/2} color="#2f7fb8" arrow="left"/>
    <SignPlate at={[-W/2+0.03,2.4,3.6]} rotY={Math.PI/2} color="#3f9aa6" arrow="up"/>
    <Whiteboard at={[3.3,0,2.9]} rotY={-0.4} w={1.7} h={1.05}/>
    <Microwave at={[6.35,DESK_TOP,-D/2+0.45]}/>
    <TrashBin at={[2.2,0,-2.2]}/><TrashBin at={[-6.7,0,-0.6]}/><TrashBin at={[7.2,0,-1.2]}/>
    <CubiclePanel at={[-6.9,0,2.9]} rotY={Math.PI/2} w={1.2} color="#8aa7c4"/>
    <CubiclePanel at={[-5.0,0,3.0]} rotY={0} w={1.6} color="#8aa7c4"/>
    <CeilingLights at={[-2.8,3.05,-0.5]} len={7} rows={2} gap={3.9}/>
    <CeilingLights at={[5.0,3.05,-1.0]} len={4} rows={1}/>
    <Plant at={[2.3,0,3.9]} s={1.4} seed={5}/><Plant at={[W/2-0.5,0,-0.4]} s={1.5} seed={2}/>
  </group>;};
const Scene:React.FC=()=>{const f=useCurrentFrame();const t=f/30;
  const z=interpolate(f,[0,300],[16.8,15.0],{extrapolateRight:'clamp'});
  return <AbsoluteFill><DayStage cam={[0,7.0,z] as any} look={[0,0.9,-0.2] as any} fov={34} tag="オフィス2">
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.0015,-D/2-14]}><planeGeometry args={[80,28]}/><meshStandardMaterial color="#9aa0a8" roughness={1}/></mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.0015,D/2+8]}><planeGeometry args={[80,16]}/><meshStandardMaterial color="#9aa0a8" roughness={1}/></mesh>
    <Office t={t}/></DayStage></AbsoluteFill>;};
export const RootOffice2=()=><Composition id="OfficeScene2" component={Scene} durationInFrames={300} fps={30} width={1920} height={1080}/>;
