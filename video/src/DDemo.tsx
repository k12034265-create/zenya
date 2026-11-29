// 部品キットの使用例（舞台の見本）。Demo1=研究室 Demo2=街 Demo3=夜のデータセンター Demo4=知能の階段
import React from 'react';
import {AbsoluteFill,useCurrentFrame,interpolate} from 'remotion';
import * as K from './DKit';
import * as Q from './DKit2';
const {D}=K;
const SERIF='"Noto Serif CJK JP","Hiragino Mincho ProN",serif';const SANS='"Noto Sans CJK JP","Hiragino Sans",sans-serif';
const Float:React.FC<any>=({at,cam,look,fov,children,dy=0,style})=>{const n=K.proj3(cam,look,fov,at);return <div style={{position:'absolute',left:n[0],top:n[1]+dy,transform:'translate(-50%,-50%)',whiteSpace:'nowrap',...style}}>{children}</div>;};
const num={fontFamily:SERIF,fontWeight:900,color:'#fff',WebkitTextStroke:'10px #2a2018',paintOrder:'stroke fill' as any,textShadow:'0 8px 0 rgba(42,32,24,.25)'};
export const DDemo:React.FC<{v:number}>=({v})=>{const f=useCurrentFrame();const t=f/150;
  if(v===1){const cam=K.camMix([8.2,8.8,12.2],[6.6,7.6,11.2],t),look=[0.2,1.0,-0.6];
    return <AbsoluteFill><K.DStage cam={cam} look={look} fov={32}><K.RoomShell/>
      <K.Shelf p={[5.1,0,-4.2]} w={1.5} h={2.8}/><K.Shelf p={[-5.65,0,-3.0]} w={1.4} h={1.2} n={3} rot={Math.PI/2}/>
      <K.Desk p={[3.4,0,1.2]} w={2.4} rot={-0.05}/><K.Mon p={[3.0,0.8,1.0]} screen="40点" red/><K.Mon p={[3.9,0.8,1.0]} rot={-0.2} screen="本当は100点"/><K.Chair p={[3.3,0,2.05]} rot={Math.PI}/><K.Pot p={[2.3,0.8,1.0]} s={0.7} sway={f*0.05}/>
      <K.Desk p={[-2.6,0,-3.6]} w={2.0} d={0.8}/><K.Lamp p={[-3.3,0.8,-3.7]}/><K.Chair p={[-2.6,0,-2.8]} rot={Math.PI}/><K.Laptop p={[-2.3,0.8,-3.6]}/>
      <K.Pot p={[5.5,0,-1.6]} s={1.4} sway={f*0.04}/><K.Pot p={[0.2,1.2,-4.4]} s={0.6}/><K.Clock p={[-5.95,2.5,1.4]} rot={Math.PI/2} s={0.45} wall hour={10+f/900}/><K.Board p={[-5.94,2.0,-1.0]} rot={Math.PI/2} w={2} h={1.1} stand={false} text={'テスト計画'}/>
      <K.Rug p={[0.3,0,0.6]}/><K.OrbStand p={[0.4,0,-0.1]} f={f}/>
      <K.Doll p={[-1.7,0,1.4]} rot={0.85} glasses armR={0.9+Math.sin(f*0.08)*0.15} nod={Math.sin(f*0.1)*0.06}/><K.Doll p={[-4.4+t*1.2,0,2.6]} rot={Math.PI/2} kind="m" coat hair="#3a2a1e" step={f*0.25} base={false}/>
      <K.Paper p={[2.0,0.02,2.7]} rx={-Math.PI/2} rot={0.3} s={0.4} text={'答案'}/><K.Town f={f}/><K.Cloud p={[-3,7,-22]} s={3}/><K.Cloud p={[9+t,8,-24]} s={2.4}/>
    </K.DStage><Float at={[0.4,3.6,-0.1]} cam={cam} look={look} fov={32}><div style={{...num,fontSize:150,transform:`scale(${interpolate(f,[20,28,34],[0,1.15,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})})`}}>40<span style={{fontSize:70}}>点</span></div></Float></AbsoluteFill>;}
  if(v===2){const cam=K.camMix([-11,11,21],[-8,10,20],t),look=[0.5,1.6,0];const tx=-14+f*0.06;
    return <AbsoluteFill><K.DStage cam={cam} look={look} fov={34} area={20} sun={[-10,16,8]}><K.BaseBoard w={30} d={20} kind="grass"/>
      <K.Road p={[0,0,2.2]} rot={Math.PI/2} len={30} w={2.4} cross/><K.Rails p={[0,0,7.2]} rot={Math.PI/2} len={30}/><K.Train p={[tx,0.12,7.2]} rot={Math.PI/2} cars={3} spin={f*0.4}/>
      <K.House p={[-9,0,-2.5]} c="#f6e6c4"/><K.Shop p={[-5.2,0,-2.3]} sign="パン屋"/><K.Bldg p={[-1.4,0,-2.8]} w={2.6} h={5.4} d={2.4} c="#cfe0e8" sign="会社" seed={3}/><K.Public p={[3.4,0,-2.9]} mark="dome" sign="AI研究所" c="#e6eef2"/><K.Bldg p={[8,0,-3]} w={2.4} h={7} d={2.4} c="#e9c9c4" seed={5}/><K.House p={[11.6,0,-2.4]} c="#dfe8d0" roof="#8fa3b5"/>
      <K.Bldg p={[-7,0,-7.5]} w={3} h={8} d={2.4} c="#f1e0d6" seed={7}/><K.Bldg p={[-2.5,0,-8]} w={2.6} h={10} d={2.4} c="#e3d6ec" seed={8}/><K.Factory p={[3.5,0,-8]} f={f}/><K.Bldg p={[9.5,0,-8]} w={3} h={9} d={2.4} c="#cfe0e8" seed={9}/><K.Tower p={[13,0,-7]} h={7} f={f}/>
      {[-11,-7,-3,5.6,10,13].map((x,k)=><K.Tree key={k} p={[x,0,0.2]} kind={k%3?'round':'pine'} sway={f*0.05+k}/>)}{[-12.5,-1,6.4].map((x,k)=><K.StreetLamp key={k} p={[x,0,0.4]}/>)}<K.Signal p={[1.6,0,0.5]} state={Math.floor(f/50)%3===0?2:0}/><K.Bench p={[8,0,0.5]}/>
      <K.Signboard p={[-7.5,0,4.6]} rot={-0.25} text="AGIまで" sub="あと 3 年？"/>
      <K.Car p={[-12+f*0.07,0.04,1.6]} rot={Math.PI/2} c={D.red} spin={f*0.4}/><K.Car p={[10-f*0.05,0.04,2.8]} rot={-Math.PI/2} c={D.blue} kind="truck" spin={f*0.4}/>
      {[0,1,2,3,4,5].map(k=><K.Doll key={k} p={[-10+k*4.2+(k%2?1:-1)*f*0.018,0.1,k%2?0.9:3.9]} rot={k%2?Math.PI/2:-Math.PI/2} s={0.75} kind={['w','m','kid','old-m','w','m'][k]} body={['#f2a3b3','#e8e0cc','#f1c75b','#9cc9a0','#8cb4d9','#e99a5b'][k]} suit={k===5} base={false} step={f*0.28+k}/>)}
      <K.Doll p={[4.2,0.1,4.4]} rot={-0.5} kind="w" glasses armR={2.4} happy/><K.Robot p={[5.5,0.05,4.5]} rot={-0.7} s={0.9} armL={1.2+Math.sin(f*0.2)*0.4}/>
      <K.Mountain p={[-16,0,-16]} h={9} r={7}/><K.Mountain p={[18,0,-18]} h={7} r={6} seed={3} snow={0.25}/><K.Cloud p={[-6,11,-14]} s={3}/><K.Cloud p={[8+t*2,12,-16]} s={2.6}/><K.Sun p={[14,13,-20]} s={1.6} f={f}/><K.Drone p={[1+Math.sin(f*0.03)*2,6,1]} f={f} s={1.2}/>
    </K.DStage></AbsoluteFill>;}
  if(v===3){const cam=K.camMix([7,6.2,11.5],[5.6,5.4,10.4],t),look=[0,1.5,-1];const ev=f>75;
    return <AbsoluteFill><K.DStage cam={cam} look={look} fov={34} mood={ev?'horror':'night'} sun={[-6,12,6]}><K.BaseBoard w={14} d={11} kind="night"/>
      <K.DataCenter p={[-3.6,0,-4.4]} rows={2} cols={4} f={f} evil={ev}/><K.DataCenter p={[3.6,0,-4.4]} rows={2} cols={4} f={f+9} evil={ev}/>
      <K.OrbStand p={[0,0,-0.6]} f={f} evil={ev}/><K.Doll p={[-2.2,0,1.6]} rot={0.9} kind="m" coat glasses hair="#2a2420" sad={ev} lean={ev?-0.12:0}/><K.Desk p={[2.6,0,1.4]} w={1.8} rot={-0.4} drawer={false}/><K.Laptop p={[2.6,0.8,1.4]} rot={-0.4} screen={ev?'停止 不可':'停止 する?'}/><K.Lever p={[-4.4,0,2.6]} rot={0.6} on={ev?0:1}/>
      <K.Cage p={[-5.2,0,-0.4]} s={0.9}/>
    </K.DStage>{ev&&<AbsoluteFill style={{boxShadow:'inset 0 0 260px 60px rgba(160,0,0,.55)'}}/>}</AbsoluteFill>;}
  if(v===5){const cam=K.camMix([7.6,7.6,11],[6.4,6.8,10.2],t),look=[0,1.1,-0.4];
    return <AbsoluteFill><K.DStage cam={cam} look={look} fov={32} mood="dusk"><K.RoomShell w={11} d={8.5} wallL="#f6e6c4" wallB="#f1e0d6" win={[-4.4,-1.2]}/>
      <K.Rug p={[0.2,0,0.6]} s={[4.6,3.6]} c="#b9d6e6"/><Q.DiningSet p={[0.2,0,0.6]} steam={f}/>
      <K.Doll kind="m" sit p={[-0.35,-0.02,-0.3]} body="#e8e0cc" hair="#2a2420" face="happy" armR={1.3+Math.sin(f*0.15)*0.2} base={false}/><K.Doll sit p={[0.75,0.1,-0.3]} face="happy" base={false} nod={Math.sin(f*0.1)*0.08}/>
      <K.Doll kind="kid" sit p={[-0.35,0.22,1.5]} rot={Math.PI} body={D.yel} hair="#3a2a1e" face="happy" armL={2.4} armR={2.4} base={false}/><K.Robot p={[2.6,0,1.6]} rot={-1.9} s={0.85} armL={1.3}/><Q.Dish p={[2.2,1.05,1.5]} food="#e9b65a"/>
      <Q.Kitchen p={[2.6,0,-3.85]} w={3.2}/><Q.Fridge p={[4.9,0,-3.8]}/><K.TV p={[-5.1,0,1.2]} rot={Math.PI/2} screen={'AIが\n家事をする時代'}/><K.Sofa p={[-3.2,0,1.2]} rot={-Math.PI/2} c="#e8b4ac"/>
      <K.Clock p={[0.6,2.6,-4.2]} s={0.4} wall hour={19.2+f/900}/><K.Pot p={[-4.9,0,-3.6]} s={1.5} sway={f*0.04}/><K.Calendar p={[-5.44,2.3,-1.4]} rot={Math.PI/2} s={0.5} wall top="2030年" big="24" sub="日曜日"/><K.Shelf p={[-5.2,0,-2.6]} w={1.3} h={1.2} n={3} rot={Math.PI/2}/>
      <K.Town z={-12} lit={0.6} f={f}/><K.Moon p={[-6,9,-26]} s={1.6}/>
    </K.DStage></AbsoluteFill>;}
  if(v===6){const cam=K.camMix([7.5,7.2,10.5],[6.2,6.6,10],t),look=[0,1.2,-0.6];const hands=f>60;
    return <AbsoluteFill><K.DStage cam={cam} look={look} fov={32}><K.RoomShell w={12} d={9} wallL="#dfe8ee" wallB="#eef0f2" win={[1.5,5.2]} floor="tile"/>
      <Q.Meeting p={[-0.3,0,0.6]} n={8} len={5}/>{Array.from({length:8},(_,i)=>{const q=Q.seatPos(8,i,5);const yes=hands&&i!==5;return <K.Doll key={i} p={[q[0]-0.3,-0.02,q[2]+0.6+(q[2]>0?-0.05:0.05)]} rot={q[3]} sit base={false} kind={i%3?'m':'w'} suit={i%3===1} body={['#f2a3b3','#e8e0cc','#8cb4d9','#9cc9a0'][i%4]} hair={['#2a2420','#7a5132','#3a2a1e'][i%3]} glasses={i===2} armR={yes?2.9:0} face={i===5?(hands?'fear':'normal'):'normal'}/>;})}
      <Q.BigScreen p={[-5.86,1.4,0.4]} rot={Math.PI/2} stand={false} w={4} h={2.3} title="AIに任せる仕事" grow={Math.min(1,f/70)} vals={[0.08,0.1,0.14,0.2,0.32,0.55,0.95]}/><K.OrbStand p={[4.4,0,-1.6]} s={0.8} f={f}/><K.Pot p={[5.3,0,-3.6]} s={1.5}/><K.Board p={[-2.5,1.9,-4.44]} stand={false} w={2.6} h={1.3} text={'議題\n人間は必要か'}/>
      <K.Town f={f}/><K.Cloud p={[6,8,-24]} s={2.6}/>
    </K.DStage>{hands&&(()=>{const n=K.proj3(cam,look,32,[1.0,2.9,0.6]);return <div style={{position:'absolute',left:n[0],top:n[1],transform:'translate(-50%,-50%) skewX(-8deg)',fontFamily:SANS,fontWeight:900,fontSize:54,color:'#fff',background:'#d6453a',padding:'6px 30px',borderRadius:10}}>賛成 7 ／ 反対 1</div>;})()}</AbsoluteFill>;}
  if(v===7){const cam=K.camMix([9,7,15],[7,6.4,14],t),look=[0,1.4,0.5];const tx=Math.min(0,-16+f*0.16);
    return <AbsoluteFill><K.DStage cam={cam} look={look} fov={34} area={20}><K.BaseBoard w={30} d={18} kind="grass"/>
      <Q.Station p={[0,0,-1.6]} len={11} name="みらい駅"/><K.Rails p={[0,0,1.2]} rot={Math.PI/2} len={30}/><K.Train p={[tx+4,0.12,1.2]} rot={Math.PI/2} cars={3} spin={tx<0?f*0.4:0} c="#5b8fb8"/>
      {[0,1,2,3,4].map(k=><K.Doll key={k} p={[-3.6+k*1.7,0.4,-1.0+(k%2)*0.35]} rot={0.2*(k-2)} s={0.8} kind={['m','w','m','old-m','kid'][k]} suit={k===0||k===2} body={['#3d4660','#f2a3b3','#3d4660','#9cc9a0','#f1c75b'][k]} base={false} face={k===2?'sleep':'normal'} nod={k===2?0.3:0}/>)}
      <K.Robot p={[4.2,0.4,-0.9]} rot={-0.3} s={0.75} armR={1.2+Math.sin(f*0.2)*0.3}/><K.Signboard p={[-9,0,3.6]} rot={0.4} text="通勤" sub="あと何年？"/>
      {[-12,-8,7,11].map((x,k)=><React.Fragment key={k}><Q.Pole p={[x,0,-4.2]}/>{k<3&&[-0.65,0,0.65].map(z=><Q.Wire key={z} a={[x,3.8,-4.2+z]} b={[[-8,7,11][k],3.8,-4.2+z]} sag={k===1?1.1:0.4}/>)}</React.Fragment>)}
      <K.Bldg p={[-9,0,-7]} w={3} h={7} d={2.4} c="#b9d6e6" seed={2}/><K.Bldg p={[-4.5,0,-7.5]} w={2.6} h={9} d={2.4} c="#f0c4ae" seed={4}/><K.Bldg p={[1,0,-7.5]} w={3} h={6} d={2.4} c="#f5dca0" seed={6} sign="会社"/><K.Bldg p={[6,0,-7]} w={2.6} h={8} d={2.4} c="#d8c4ea" seed={8}/><K.House p={[10.5,0,-6]} c="#cfe2b4"/>
      {[-13,-11,9,13].map((x,k)=><K.Tree key={k} p={[x,0,-2.5]} kind={k%2?'pine':'round'} sway={f*0.05+k}/>)}<K.Cloud p={[-5,11,-14]} s={3}/><K.Cloud p={[9,12,-16]} s={2.4}/><Q.Plane p={[-6+f*0.05,10,-10]} rot={Math.PI/2} s={0.7}/>
    </K.DStage></AbsoluteFill>;}
  if(v===8){const cam=K.camMix([6,4.5,12],[5,4,11],t),look=[0,2.2,0];
    return <AbsoluteFill><K.DStage cam={cam} look={look} fov={36} mood="night" bg="#0d1430" sun={[8,10,6]} tilt={3}><Q.MoonGround r={11}/><Q.Stars f={f}/>
      <K.Globe p={[-7,7.5,-16]} s={3} stand={false} spin={f*0.004}/><Q.Planet p={[9,8,-20]} s={2.2} spin={f*0.01}/><Q.Satellite p={[2.5+Math.sin(f*0.02)*0.6,5.6,-3]} rot={f*0.01} s={0.8}/>
      <K.Rocket p={[-3.4,0.45,-1.5]} s={1.5}/><Q.Astronaut p={[0.4,0.1+Math.abs(Math.sin(f*0.08))*0.25,1.2]} rot={-0.4}/><K.Robot p={[2.2,0,0.6]} rot={-0.8} s={0.9} armR={2.4}/><K.Flag p={[3.6,0,-1.2]} f={f} c="#5b8fb8"/>
      <Q.GlassDome p={[5.6,0,-4.5]} r={2.6}/><K.House p={[5.2,0,-4.8]} s={0.7} lit/><K.Tree p={[6.9,0,-3.9]} s={0.8}/><K.Rock p={[-1.5,0,3]} s={1.2}/><K.Rock p={[-5,0,1.6]} s={0.8}/><K.Rock p={[4,0,3.4]}/>
      <K.OrbStand p={[-0.8,0,-3.2]} s={0.8} f={f}/>
    </K.DStage></AbsoluteFill>;}
  const cam=K.camMix([10,9,17],[8.5,9.6,16],t),look=[0,2,0];const st=Math.min(5,Math.floor(f/26));
  return <AbsoluteFill><K.DStage cam={cam} look={look} fov={34} mood="dusk" area={16}><K.BaseBoard w={18} d={18} kind="sand" round/>
    <K.Stairs p={[-4.6,0,-0.5]} rot={-Math.PI/2} n={7} hi={st} w={2.6} sh={0.55} sd={1.0} labels={['計算','会話','試験','研究','発明','？','？']}/>
    <K.Robot p={[-4.6+st*1.0,(st+1)*0.55,-0.5]} rot={Math.PI/2} s={0.8} armR={st>3?2.6:0.4} step={(f%26)<10?f*0.6:0}/>
    <K.Doll p={[-3.2,0,2.4]} rot={2.6} kind="m" suit armR={2.2}/><K.Crowd p={[-1.5,0,4.2]} n={18} cols={6} f={f} rot={Math.PI}/>
    <K.Globe p={[5.2,0,-3.4]} s={1.3} spin={f*0.01}/><K.Hourglass p={[5.6,0,2.2]} t={0.3+t*0.4} s={1.1}/><K.Meter p={[2.6,0,4.6]} rot={0.3} v={0.2+st*0.14} label="AIの力"/><K.Signboard p={[-6.4,0,3.4]} rot={0.5} text="知能の階段" sub="いま ここ"/>
    <K.Mountain p={[-3,0,-16]} h={8} r={7} c="#c9b89a" snow={0.2}/><K.Cloud p={[5,10,-12]} s={2.6} c="#ffe9d6"/><K.Sun p={[-12,7,-22]} s={2.4} c="#ffb86a" f={f}/>
  </K.DStage><Float at={[-4.6+st*1.0,(st+1)*0.55+2.3,-0.5]} cam={cam} look={look} fov={34}><div style={{fontFamily:SANS,fontWeight:900,fontSize:44,color:'#fff',background:'#d6453a',padding:'6px 26px',borderRadius:10,transform:'skewX(-8deg)'}}>{st+1}段目</div></Float></AbsoluteFill>;};
