// 今のキットの人（TownKit Person）に足した動きの見本：待つ・歩く・手を上げる・両手を上げる・拾う、座る(LifeKit Sitter)
import React from 'react';
import {Composition,useCurrentFrame,AbsoluteFill,interpolate} from 'remotion';
import {DayStage} from './hyb/World3D';
import {Person,TOWN} from './TownKit';
import {Sitter,Chair,CHAIR_SEAT} from './LifeKit';
const Title:React.FC<{t:string}>=({t})=><div style={{position:'absolute',top:40,left:0,right:0,textAlign:'center',fontFamily:'"Noto Sans JP"',fontWeight:800,fontSize:54,color:'#22283a'}}>{t}</div>;
const Pose:React.FC=()=>{const f=useCurrentFrame();const sec=Math.floor(f/60);
  const t=(f%60)/60;const e=interpolate(t,[0,0.35,0.7,1],[0,1,1,0.3]);
  const names=['待つ','歩く','手を上げる','両手を上げる（喜ぶ）','かがんで拾う','座る'];
  const k=Math.min(5,sec);
  const x=[-2.2,-1.1,0,1.1,2.2];
  return <AbsoluteFill><DayStage cam={[0,0.95,4.7]} look={[0,0.42,0]} fov={34} tag="今のキットの人">
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.012,0]}><circleGeometry args={[5,64]}/><meshStandardMaterial color="#efe4d2" roughness={0.95}/></mesh>
    {x.map((px,i)=>{const props:any={
      walk:k===1?f*0.26+i:0, wave:k===2?e:0, cheer:k===3?e:0, bend:k===4?e:0};
      if(k===5)return i===2?<React.Fragment key={i}><Chair at={[0,0,0.1]}/><Sitter at={[0,CHAIR_SEAT,0.12]} rotY={0} s={1.15} cloth={TOWN.CLOTH[3]} face="smile"/></React.Fragment>:null;
      return <Person key={i} at={[k===1?px+((f%60)/60-0.5)*0.0:px,0,0]} rotY={0} s={1.15} cloth={TOWN.CLOTH[(i*2+1)%8]} hair={TOWN.HAIR[i%4]} skin={TOWN.SKIN[i%3]} face={(['smile','happy','open','wink','smile'] as any)[i]} hairStyle={(['short','bob','pony','short','long'] as any)[i]} {...props}/>;})}
  </DayStage><Title t={`今のキットの人（動き: ${names[k]}）`}/></AbsoluteFill>;};
export const RootPose=()=><Composition id="PersonPose" component={Pose} durationInFrames={360} fps={30} width={1920} height={1080}/>;
