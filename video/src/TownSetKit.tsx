// TownSetKit：町のジオラマ（時間帯つき）。大学や広場などの主役の舞台の「外側」に置く町一式。
// 原点の広場（半径約7）を空けて、その奥と左右に町を作る：大通り(z=-10.6, x方向)・左右の横道(x=±9.2)・4列の家並み・店・遠くのビル・山。
// time に合わせて窓明かり・街灯が灯る（TimeStage の TIME_LOOK）。車とバスは前が+x、左側通行。s は秒（車の位置）。
// 使う部品はすべて TownKit の既存品（House/Building/Shop/Road/Car/Bus/StreetLamp/Mountain）＋ SkyKit の LampGlow。
import React from 'react';
import {TOWN,Car,Bus,House,Building,Shop,Road,StreetLamp,Mountain} from './TownKit';
import {LampGlow,TIME_LOOK,TimeOfDay} from './SkyKit';
const MT:{[k in TimeOfDay]:[string,string]}={morning:['#7f9e8a','#6f8ea0'],day:['#7f9e74','#6f8f6a'],golden:['#8a8a74','#7a7f78'],evening:['#6a5a78','#5a4e70'],night:['#3d5470','#36506a']};
// 町のジオラマ一式
export const TownDiorama:React.FC<{s:number,time:TimeOfDay}>=({s,time})=>{const T=TIME_LOOK[time];const W=T.win;
  return <group>
    {/* 町の道を行き来する車とバス（前は+x。左側通行で2車線）。ライトが灯る */}
    {[0,1,2].map(i=>{const x=-20+((s*0.9+i*13.3)%40);return <Car key={'c'+i} at={[x,0,-10.95]} rotY={0} dist={s*0.9} color={TOWN.CAR[i%5]}/>;})}
    {[0,1].map(i=>{const x=20-((s*0.78+i*20)%40);return <Car key={'d'+i} at={[x,0,-10.25]} rotY={Math.PI} dist={s*0.78} color={TOWN.CAR[(i+2)%5]}/>;})}
    {(()=>{const x=-20+((s*0.9+6.6)%40);return <Bus at={[x,0,-10.95]} rotY={0} dist={s*0.9}/>;})()}
    {/* キャンパスの外の町：大通り・両わきの横道・窓の灯る家並み・店・遠くのビルの灯り */}
    <Road at={[0,0,-10.6]} len={44} w={1.4}/>
    <Road at={[9.2,0,-1.6]} rotY={Math.PI/2} len={16} w={1.2}/><Road at={[-9.2,0,-1.6]} rotY={Math.PI/2} len={16} w={1.2}/>
    {[-9,-6.6,-4.2,-1.8,0.6,3.0,5.4,7.8,10.2].map((x,i)=><House key={i} at={[x,0,-12.6-(i%2)*0.5]} rotY={0} roof={TOWN.ROOF[i%4]} wall={TOWN.WALL[i%4]} glow={W*(i%3===1?0.4:1)}/>)}
    {[-10.2,-7.8,-5.4,-3.0,-0.6,1.8,4.2,6.6,9.0].map((x,i)=><House key={'b'+i} at={[x,0,-15.2-(i%2)*0.4]} rotY={0} roof={TOWN.ROOF[(i+2)%4]} wall={TOWN.WALL[(i+1)%4]} glow={W*(i%2?1:0.6)}/>)}
    {[-11.4,-9.0,-6.6,-4.2,-1.8,0.6,3.0,5.4,7.8,10.2].map((x,i)=><House key={'c'+i} at={[x,0.0,-18.0-(i%3)*0.3]} rotY={0} roof={TOWN.ROOF[(i+1)%4]} wall={TOWN.WALL[(i+3)%4]} glow={W*(i%4===2?0.3:1)}/>)}
    {[3.6,1.2,-1.2,-3.6,-6.0].map((z,i)=><House key={'r'+i} at={[11.0,0,z]} rotY={-Math.PI/2} roof={TOWN.ROOF[i%4]} wall={TOWN.WALL[(i+2)%4]} glow={W*(i%2?1:0.5)}/>)}
    {[3.6,1.2,-1.2,-3.6,-6.0].map((z,i)=><House key={'l'+i} at={[-11.0,0,z]} rotY={Math.PI/2} roof={TOWN.ROOF[(i+3)%4]} wall={TOWN.WALL[i%4]} glow={W*(i%2?0.5:1)}/>)}
    <Shop at={[-10.9,0,-8.4]} rotY={Math.PI/2} color="#4f86c6" glow={W}/><Shop at={[10.9,0,-8.4]} rotY={-Math.PI/2} color="#d9584a" glow={W}/>
    <Shop at={[-6.0,0,-8.9]} rotY={Math.PI} color="#6aa07a" glow={W}/><Shop at={[7.0,0,-8.9]} rotY={Math.PI} color="#e0a040" glow={W}/>
    {[-16,-11,-6,-1,4,9,14,19].map((x,i)=><Building key={'s'+i} at={[x,0,-25-(i%3)*1.5]} w={2.2} d={1.6} h={2.4+((i*37)%5)*0.6} floors={6+(i%4)} wall={['#8d9bb5','#a49aa8','#9fb0a8','#b3a58f'][i%4]} lit={0.5} glow={W} entrance={false}/>)}
    {[[-7.5,0,-11.5],[-2.5,0,-11.5],[2.5,0,-11.5],[7.5,0,-11.5]].map((q,i)=><group key={'m'+i}><StreetLamp at={q} rotY={0} on={T.lamp}/>{T.lamp&&<LampGlow at={[q[0]+0.26,0,q[2]]} h={1.57} r={1.1} o={time==='night'?0.5:0.3}/>}</group>)}
    <Mountain at={[-16,0,-34]} h={6} r={7} color={MT[time][0]}/><Mountain at={[10,0,-38]} h={8} r={8} color={MT[time][1]}/>
  </group>;};
