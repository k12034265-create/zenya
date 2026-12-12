// 立った姿勢から小物を持つまで・しまうまでのつなぎの動き（6秒の繰り返し）
import React from 'react';
import {Composition,useCurrentFrame,AbsoluteFill} from 'remotion';
import {DayStage} from './hyb/World3D';
import {Person,TOWN,PoseName,FaceKind} from './TownKit';
import {Sitter,Chair,CHAIR_SEAT,PERSON_S} from './LifeKit';
import {Desk} from './RoomKit';
import {Laptop} from './DKit';
const C=TOWN.CLOTH,SKN=TOWN.SKIN,HR=TOWN.HAIR;
const ss=(x:number)=>{const k=Math.max(0,Math.min(1,x));return k*k*(3-2*k);};
const LIST:{n:string,p:PoseName,rot:number}[]=[{n:'スマホを見る',p:'phone',rot:0},{n:'電話する',p:'phoneCall',rot:-1.1},{n:'タブレット',p:'tablet',rot:0},{n:'本を読む',p:'readBook',rot:0.7},{n:'コップで飲む',p:'sip',rot:0}];
const Trans:React.FC=()=>{const f=useCurrentFrame();const t=f/30;const lt=t%6;
  // 0〜1秒 立つ → 1〜2.4秒 持ち上げる → 2.4〜4.4秒 そのまま → 4.4〜5.8秒 おろす
  const bl=ss((lt-1)/1.4)*(1-ss((lt-4.4)/1.4));
  const x0=-1.56;
  const stage=lt<1?'立つ':lt<2.4?'持ち上げる':lt<4.4?'そのまま':'おろす';
  return <AbsoluteFill><DayStage cam={[0,0.78,3.9] as any} look={[0,0.46,0] as any} fov={34} tag="つなぎ">
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.012,0]}><circleGeometry args={[14,64]}/><meshStandardMaterial color="#efe4d2" roughness={0.95}/></mesh>
    {LIST.map((it,i)=>{const x=x0+i*0.78;return <Person key={i} at={[x,0,0]} rotY={-Math.atan2(x,3.9)*0.9+it.rot*bl} s={1.55} cloth={C[(i*3+1)%8]} hair={HR[i%4]} skin={SKN[i%3]} hairStyle={(['short','bob','long','bun','twin'] as any)[i]} face={'smile'} pose={it.p} blend={bl} t={t}/>;})}
  </DayStage>
  <div style={{position:'absolute',top:36,left:0,right:0,textAlign:'center',fontFamily:'"Noto Sans JP"',fontWeight:800,fontSize:56,color:'#22283a'}}>立った姿勢からのつなぎ　{stage}</div>
  {LIST.map((it,i)=><div key={i} style={{position:'absolute',left:960+(x0+i*0.78)*(960/(3.9*Math.tan(17*Math.PI/180)*16/9))-220,width:440,top:915,textAlign:'center',fontFamily:'"Noto Sans JP"',fontWeight:800,fontSize:44,color:'#22283a'}}>{it.n}</div>)}</AbsoluteFill>;};
const SeatTrans:React.FC=()=>{const f=useCurrentFrame();const t=f/30;const lt=t%6;
  const bl=ss((lt-1)/1.4)*(1-ss((lt-4.4)/1.4));
  const xs=[-2.5,-1.25,0,1.25,2.5];const names=['PC入力','スマホ','読書','考える','泣く'];const SP:any[]=['type','phone','book','think','coverFace'];const FC:FaceKind[]=['flat','smile','flat','flat','sad'];
  const half=7.2*Math.tan(17*Math.PI/180)*16/9;const ppm=960/half;
  const stage=lt<1?'座っている':lt<2.4?'手を動かす':lt<4.4?'そのまま':'もどす';
  return <AbsoluteFill><DayStage cam={[0,1.5,7.2] as any} look={[0,0.85,0] as any} fov={34} tag="座るつなぎ">
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.012,0]}><circleGeometry args={[14,64]}/><meshStandardMaterial color="#efe4d2" roughness={0.95}/></mesh>
    <Desk at={[xs[0],0,0.62]} w={1.1} d={0.7}/><Laptop p={[xs[0],0.77,0.62]} rot={Math.PI} s={0.8}/>
    {xs.map((x,i)=><React.Fragment key={i}><Chair at={[x,0,0]}/><Sitter at={[x,CHAIR_SEAT,0.02]} s={PERSON_S} cloth={C[(i*3+2)%8]} hair={HR[i%4]} skin={SKN[i%3]} hairStyle={(['short','long','bun','twin','bob'] as any)[i]} face={FC[i]} seatPose={SP[i]} t={t} blend={bl}/></React.Fragment>)}
  </DayStage>
  <div style={{position:'absolute',top:36,left:0,right:0,textAlign:'center',fontFamily:'"Noto Sans JP"',fontWeight:800,fontSize:56,color:'#22283a'}}>座ってのつなぎ　{stage}</div>
  {xs.map((x,i)=><div key={i} style={{position:'absolute',left:960+x*ppm-200,width:400,top:940,textAlign:'center',fontFamily:'"Noto Sans JP"',fontWeight:800,fontSize:44,color:'#22283a'}}>{names[i]}</div>)}</AbsoluteFill>;};
export const RootTrans=()=><><Composition id="SeatTrans" component={SeatTrans} durationInFrames={360} fps={30} width={1920} height={1080}/><RootTrans0/></>;
export const RootTrans0=()=><Composition id="PersonTrans" component={Trans} durationInFrames={360} fps={30} width={1920} height={1080}/>;
