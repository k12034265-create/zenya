// 部品キットの使用例（舞台の見本）。Demo1=研究室 Demo2=街 Demo3=夜のデータセンター Demo4=知能の階段
import React from 'react';
import {AbsoluteFill,useCurrentFrame,interpolate} from 'remotion';
import * as K from './DKit';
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
  const cam=K.camMix([10,9,17],[8.5,9.6,16],t),look=[0,2,0];const st=Math.min(5,Math.floor(f/26));
  return <AbsoluteFill><K.DStage cam={cam} look={look} fov={34} mood="dusk" area={16}><K.BaseBoard w={18} d={18} kind="sand" round/>
    <K.Stairs p={[-4.6,0,-0.5]} rot={-Math.PI/2} n={7} hi={st} w={2.6} sh={0.55} sd={1.0} labels={['計算','会話','試験','研究','発明','？','？']}/>
    <K.Robot p={[-4.6+st*1.0,(st+1)*0.55,-0.5]} rot={Math.PI/2} s={0.8} armR={st>3?2.6:0.4} step={(f%26)<10?f*0.6:0}/>
    <K.Doll p={[-3.2,0,2.4]} rot={2.6} kind="m" suit armR={2.2}/><K.Crowd p={[-1.5,0,4.2]} n={18} cols={6} f={f} rot={Math.PI}/>
    <K.Globe p={[5.2,0,-3.4]} s={1.3} spin={f*0.01}/><K.Hourglass p={[5.6,0,2.2]} t={0.3+t*0.4} s={1.1}/><K.Meter p={[2.6,0,4.6]} rot={0.3} v={0.2+st*0.14} label="AIの力"/><K.Signboard p={[-6.4,0,3.4]} rot={0.5} text="知能の階段" sub="いま ここ"/>
    <K.Mountain p={[-3,0,-16]} h={8} r={7} c="#c9b89a" snow={0.2}/><K.Cloud p={[5,10,-12]} s={2.6} c="#ffe9d6"/><K.Sun p={[-12,7,-22]} s={2.4} c="#ffb86a" f={f}/>
  </K.DStage><Float at={[-4.6+st*1.0,(st+1)*0.55+2.3,-0.5]} cam={cam} look={look} fov={34}><div style={{fontFamily:SANS,fontWeight:900,fontSize:44,color:'#fff',background:'#d6453a',padding:'6px 26px',borderRadius:10,transform:'skewX(-8deg)'}}>{st+1}段目</div></Float></AbsoluteFill>;};
