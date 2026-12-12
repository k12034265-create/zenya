// オフィス1フロア：窓・机の列（社員がPC入力）・仕切り・会議エリア（スクリーンと発表者）・受付・給湯スペース・コピー機・本棚・観葉植物
import React from 'react';
import {Composition,useCurrentFrame,AbsoluteFill,interpolate} from 'remotion';
import {DayStage} from './hyb/World3D';
import {RoomShell,Desk,OfficeChair,Window,WallClock,Plant,Bookshelf,TrashBin,DeskLamp,PaperStack,Whiteboard,ROOM,DESK_TOP} from './RoomKit';
import {Sitter,Chair,CHAIR_SEAT,PERSON_S,MeetingTable} from './LifeKit';
import {Person,TOWN,FaceKind,HairStyle} from './TownKit';
import {DeskSetup,CubiclePanel,Printer,WaterCooler,FilingCabinet,CoffeeMachine,ReceptionCounter,ProjectorScreen,Wardrobe,Curtain} from './InteriorKit';
const C=TOWN.CLOTH,SKN=TOWN.SKIN,HR=TOWN.HAIR;
const HS:HairStyle[]=['short','bob','pony','short','long','bun','short'];
const W=13,D=8.4,H=3.1;
const Worker:React.FC<{x:number,z:number,i:number,t:number}>=({x,z,i,t})=>{
  const face:FaceKind=(['flat','smile','flat','sleepy','flat','smile','flat','angry'] as FaceKind[])[i%8];
  return <group>
    <OfficeChair at={[x,0,z]} rotY={Math.PI}/>
    <Sitter at={[x,0.46,z]} rotY={Math.PI} s={PERSON_S} cloth={C[(i*3+1)%8]} hair={HR[i%4]} skin={SKN[i%3]} hairStyle={HS[i%7]} face={face} seatPose={i%4===3?'think':'type'} t={t+i*0.37}/>
  </group>;};
const Office:React.FC<{t:number}>=({t})=>{
  const rows=[-2.5,0.2];const cols=[-4.7,-2.7,-0.7];
  const items:any[]=[];let k=0;
  rows.forEach((zd,r)=>cols.forEach((xd,c)=>{items.push({xd,zd,k:k++});}));
  return <group>
    <RoomShell w={W} d={D} h={H} open={['front']} floor="tile" lights={false}/>
    {/* 窓（奥の壁）と時計 */}
    {[-5,-2.3,0.4].map((x,i)=><Window key={i} at={[x,0,-D/2]} w={1.9} h={1.3} sill={0.9}/>)}
    <WallClock at={[2.3,2.2,-D/2]} hour={10.1}/>
    {/* 机の列 */}
    {items.map(({xd,zd,k})=><group key={k}>
      <Desk at={[xd,0,zd]} w={1.4} d={0.7}/>
      <DeskSetup at={[xd,DESK_TOP,zd]} screen={['#9ccce0','#cfe6c8','#f3d9a0'][k%3]}/>
      {k%2===0&&<PaperStack at={[xd-0.5,DESK_TOP,zd+0.05]} n={8}/>}
      {k%3===1&&<DeskLamp at={[xd+0.55,DESK_TOP,zd-0.2]} on={false}/>}
      <Worker x={xd} z={zd+0.52} i={k} t={t}/>
      <CubiclePanel at={[xd+1.0,0,zd+0.1]} rotY={Math.PI/2} w={1.3}/>
    </group>)}
    {/* 左の壁：本棚とキャビネット、観葉植物 */}
    <Bookshelf at={[-W/2+0.2,0,-1.5]} rotY={Math.PI/2} w={2.2} h={2.0} n={5} seed={3}/>
    <FilingCabinet at={[-W/2+0.4,0,1.2]} rotY={Math.PI/2}/><FilingCabinet at={[-W/2+0.4,0,1.85]} rotY={Math.PI/2}/>
    <Plant at={[-W/2+0.6,0,3.3]} s={1.3} seed={1}/>
    {/* 給湯・コピー：奥の右寄り */}
    <Desk at={[1.6,0,-D/2+0.55]} w={1.3} d={0.6}/>
    <CoffeeMachine at={[1.35,DESK_TOP,-D/2+0.55]} s={1.4}/>
    <WaterCooler at={[0.3,0,-D/2+0.45]}/>
    <Printer at={[2.9,0,-D/2+0.55]}/>
    <TrashBin at={[2.45,0,-D/2+1.0]}/>
    {/* 会議エリア（右） */}
    <ProjectorScreen at={[4.8,0,-D/2+0.04]} w={2.6} h={1.45}/>
    <MeetingTable at={[4.5,0,-0.6]} w={3.2} chairs={6}/>
    {[0,1,2,3,4,5].map(i=>{const side=i%2?1:-1;const col=Math.floor(i/2);const n=3;const x=4.5+(col-(n-1)/2)*(3.2-0.6)/(n-1);const z=-0.6+side*(0.5+0.2);
      return <Sitter key={i} at={[x,CHAIR_SEAT,z]} rotY={side>0?Math.PI:0} s={PERSON_S} cloth={C[(i*2+3)%8]} hair={HR[(i+1)%4]} skin={SKN[(i+1)%3]} hairStyle={HS[(i+2)%7]} face={(['smile','flat','smile','happy','flat','surprised'] as FaceKind[])[i]} seatPose={i===1?'phone':i===4?'book':i===2?'think':undefined} t={t}/>;})}
    <Person at={[3.3,0,-2.55]} rotY={Math.PI-0.3} s={PERSON_S} cloth={C[5]} skin={SKN[1]} hair={HR[2]} hairStyle="bob" face="smile" pose="point" t={t}/>
    <Whiteboard at={[W/2-0.07,0,-1.0]} rotY={-Math.PI/2} w={1.8} h={1.0}/>
    {/* 受付ロビー：右手前 */}
    <ReceptionCounter at={[4.6,0,3.2]} w={2.2}/>
    <Person at={[4.6,0,2.55]} rotY={0} s={PERSON_S} cloth={C[2]} skin={SKN[0]} hair={HR[1]} hairStyle="long" face="smile" pose="phoneCall" t={t}/>
    <Person at={[2.8,0,3.0]} rotY={0.6} s={PERSON_S} cloth={C[7]} skin={SKN[2]} hair={HR[3]} face="smile" pose="phone" t={t}/>
    <Plant at={[W/2-0.6,0,3.3]} s={1.4} seed={5}/><Plant at={[-0.4,0,3.4]} s={1.1} seed={2}/>
    <Person at={[0.9,0,2.2]} rotY={-0.9} s={PERSON_S} cloth={C[4]} skin={SKN[1]} hair={HR[0]} face="smile" pose="sip" t={t}/>
  </group>;};
const Scene:React.FC=()=>{const f=useCurrentFrame();const t=f/30;
  const z=interpolate(f,[0,300],[14.6,13.0],{extrapolateRight:'clamp'});
  return <AbsoluteFill><DayStage cam={[0,6.2,z] as any} look={[0,0.9,-0.4] as any} fov={34} tag="オフィス"><Office t={t}/></DayStage></AbsoluteFill>;};
export const RootOffice=()=><Composition id="OfficeScene" component={Scene} durationInFrames={300} fps={30} width={1920} height={1080}/>;
