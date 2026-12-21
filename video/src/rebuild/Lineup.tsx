// 部品の作り直しの前後を見比べる並べ（2026-12-16）。同じカメラ・同じ光で部品を横に並べる
import React from 'react';
import {Composition,AbsoluteFill} from 'remotion';
import {DioStage} from '../dio/DioStage';
import {Tree,Pine,Bush} from '../TownKit';
import {StreetTree,Ginkgo,Maple,Sakura} from '../NatureKit';
import {Car,Bus} from '../TownKit';
import {JHouse,ShopHouse,Taxi,Minivan} from '../dio/StageKit';
import {Apartment,GlassOffice,ConveniStore} from '../CivicKit';
import {RoomShell,Desk,OfficeChair,Bookshelf,Plant,Window} from '../RoomKit';
import {DesktopPC,ServerRack} from '../InfraKit';
import {Person2} from '../Person2';

const Trees:React.FC=()=><DioStage time="day" cam={[0,1.6,7.2]} look={[0,0.7,0]} fov={34} tag="lineup-trees" ground="#a9cd8c">
  <Tree at={[-3.3,0,0]} s={1.25} seed={1}/>
  <Pine at={[-2.1,0,0]} s={1.25}/>
  <Bush at={[-1.15,0,0.6]} s={1.6} seed={2}/>
  <StreetTree at={[-0.2,0,0]} s={1.25}/>
  <Ginkgo at={[0.95,0,0]} s={1.25}/>
  <Maple at={[2.15,0,0]} s={1.25}/>
  <Sakura at={[3.4,0,0]} s={1.15} seed={3}/>
</DioStage>;

const Bldg:React.FC=()=><DioStage time="day" cam={[0,2.6,9.5]} look={[0,1.0,0]} fov={36} tag="lineup-bldg" ground="#a9cd8c">
  <JHouse at={[-4.2,0,0]}/>
  <ShopHouse at={[-2.3,0,0]}/>
  <ConveniStore at={[-0.3,0,0]}/>
  <Apartment at={[2.2,0,-0.3]} floors={5}/>
  <GlassOffice at={[4.6,0,-0.2]} h={3.0}/>
</DioStage>;
const Cars:React.FC=()=><DioStage time="day" cam={[0,1.3,4.6]} look={[0,0.25,0]} fov={34} tag="lineup-cars" ground="#b9c2b0">
  <Car at={[-2.2,0,0]} rotY={0.5}/>
  <Taxi at={[-0.8,0,0.2]} rotY={0.5}/>
  <Minivan at={[0.6,0,0]} rotY={0.5}/>
  <Bus at={[2.4,0,-0.4]} rotY={0.5}/>
</DioStage>;
const Room:React.FC=()=><DioStage time="day" cam={[0,1.7,5.4]} look={[0,0.8,0]} fov={44} tag="lineup-room" ground="#c8b9a0">
  <RoomShell w={7} d={4.4} h={2.6} at={[0,0,-0.8]}/>
  <Window at={[-1.6,0,-2.99]}/>
  <Desk at={[-0.6,0,-0.4]}/><DesktopPC at={[-0.6,0.74,-0.55]}/><OfficeChair at={[-0.6,0,0.25]} rotY={Math.PI}/>
  <Bookshelf at={[2.2,0,-2.7]}/>
  <Plant at={[1.0,0,-0.8]}/>
  <ServerRack at={[-2.7,0,-2.4]}/>
  <Person2 at={[0.8,0,0.4]} s={1.6} rotY={-0.4}/>
</DioStage>;
const People:React.FC=()=><DioStage time="day" cam={[0,1.0,3.2]} look={[0,0.55,0]} fov={34} tag="lineup-people" ground="#b9c2b0">
  {[-1.5,-0.9,-0.3,0.3,0.9,1.5].map((x,i)=><Person2 key={i} at={[x,0,0]} s={1.5} outfit={(['tee','suit','hoodie','labcoat','cardigan','shirt'] as any)[i]} age={i===5?'old':i===2?'kid':undefined}/>)}
</DioStage>;

export const RootRebuild:React.FC=()=><>
  <Composition id="LineTrees" component={Trees} durationInFrames={30} fps={30} width={1600} height={700}/>
  <Composition id="LineBldg" component={Bldg} durationInFrames={30} fps={30} width={1600} height={700}/>
  <Composition id="LineCars" component={Cars} durationInFrames={30} fps={30} width={1600} height={700}/>
  <Composition id="LineRoom" component={Room} durationInFrames={30} fps={30} width={1600} height={700}/>
  <Composition id="LinePeople" component={People} durationInFrames={30} fps={30} width={1600} height={700}/>
</>;
