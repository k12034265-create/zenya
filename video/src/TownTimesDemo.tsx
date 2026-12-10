// 町のジオラマを朝・昼・夕方・夜で見比べる見本（TimeStage＋TownDiorama）。props: time, view(0=遠景 1=通り)
import React from 'react';
import {Composition,useCurrentFrame} from 'remotion';
import {TimeStage,TimeOfDay,TIME_LOOK,LampGlow} from './SkyKit';
import {TownDiorama} from './TownSetKit';
import {TOWN,Person,Tree,Pine,Bench,StreetLamp} from './TownKit';
const Demo:React.FC<{time:TimeOfDay,view:number}>=({time,view})=>{const f=useCurrentFrame();const s=f/30+3;const T=TIME_LOOK[time];
  const V=[{cam:[0.5,6.0,12.0],look:[0,0,-8.5]},{cam:[-4.5,0.6,-9.65],look:[1.5,1.2,-13]}][view];
  const lamps=[[-7.5,0,-11.5],[-2.5,0,-11.5],[2.5,0,-11.5],[7.5,0,-11.5],[-3,0,0],[3,0,0]];
  return <TimeStage time={time} cam={V.cam} look={V.look} fov={40} tag={'町 '+time} lights={lamps.map(q=>[q[0]+0.26,1.6,q[2],1,2.6,4.2])}>
    <TownDiorama s={s} time={time}/>
    {[-5,-3,-1,1,3,5].map((x,i)=>i%2?<Pine key={i} at={[x,0,-3.5]} s={0.9}/>:<Tree key={i} at={[x,0,-3.5]} seed={i} color={time==='evening'?'#d08a4a':undefined}/>)}
    {[[-3,0,0],[3,0,0]].map((q,i)=><group key={i}><StreetLamp at={q} on={T.lamp}/>{T.lamp&&<LampGlow at={[q[0]+0.26,0,q[2]]} h={1.57}/>}</group>)}
    <Bench at={[0,0,-1.2]}/>
    {[0,1,2,3].map(i=>{const x=-8+((s*0.5+i*4)%16);return <Person key={i} at={[x,0,-9.55]} rotY={Math.PI/2} s={1.1} walk={f*0.2+i} cloth={TOWN.CLOTH[(i*3+1)%8]} hair={TOWN.HAIR[i%4]} face="smile"/>;})}
  </TimeStage>;};
export const RootTown=()=><Composition id="TownTimes" component={Demo as any} durationInFrames={60} fps={30} width={1920} height={1080} defaultProps={{time:'night',view:0}}/>;
