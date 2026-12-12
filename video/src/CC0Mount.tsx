// 山の種類の見本帳：9種
import React from 'react';
import {Composition,useCurrentFrame,AbsoluteFill} from 'remotion';
import {DayStage} from './hyb/World3D';
import {Mountain,MOUNT_KINDS,MountainKind,Pine} from './TownKit';
const NAMES:Record<MountainKind,string>={snow:'雪の山',round:'まるい草山',rocky:'とがった岩山',volcano:'火山',mesa:'赤い台地',range:'山脈',forest:'森の山',dune:'砂丘',autumn:'紅葉の山'};
const PAGE=90;const PAGES=[MOUNT_KINDS.slice(0,5),MOUNT_KINDS.slice(5)];
const Page:React.FC<{ks:MountainKind[],f:number}>=({ks,f})=>{
  const cam=[0,2.2,15];const half=15*Math.tan(17*Math.PI/180)*16/9;const ppm=960/half;const sp=3.1;const x0=-(ks.length-1)*sp/2;
  return <><DayStage cam={cam as any} look={[0,1.5,0] as any} fov={34} tag="山">
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.012,0]}><circleGeometry args={[40,64]}/><meshStandardMaterial color="#cfe0b8" roughness={0.95}/></mesh>
    {ks.map((k,i)=><Mountain key={k} kind={k} at={[x0+i*sp,0,0]} h={k==='dune'?1.2:k==='mesa'?2.2:3} r={k==='range'?1.6:k==='mesa'?1.5:1.6} seed={i+2} rotY={f*0.0}/>)}
  </DayStage>
  {ks.map((k,i)=><div key={k} style={{position:'absolute',left:960+(x0+i*sp)*ppm-200,width:400,top:900,textAlign:'center',fontFamily:'"Noto Sans JP"',fontWeight:800,fontSize:46,color:'#22283a'}}>{NAMES[k]}</div>)}</>;};
const All:React.FC=()=>{const f=useCurrentFrame();const k=Math.min(1,Math.floor(f/PAGE));return <AbsoluteFill><Page ks={PAGES[k]} f={f}/><div style={{position:'absolute',top:36,left:0,right:0,textAlign:'center',fontFamily:'"Noto Sans JP"',fontWeight:800,fontSize:56,color:'#22283a'}}>山の種類（{k+1}/2）</div></AbsoluteFill>;};
export const RootMount=()=><><Composition id="MountainAll" component={All} durationInFrames={PAGE*2} fps={30} width={1920} height={1080}/>{[0,1].map(i=><Composition key={i} id={'MountainPage'+i} component={()=>{const f=useCurrentFrame();return <AbsoluteFill><Page ks={PAGES[i]} f={f}/><div style={{position:'absolute',top:36,left:0,right:0,textAlign:'center',fontFamily:'"Noto Sans JP"',fontWeight:800,fontSize:56,color:'#22283a'}}>山の種類（{i+1}/2）</div></AbsoluteFill>;}} durationInFrames={PAGE} fps={30} width={1920} height={1080}/>)}</>;
