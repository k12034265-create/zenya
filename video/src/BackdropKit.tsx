// 背景の部品キット（BackdropKit）— 街の外側・遠景・乗り物・公園・農場
// 遠景のビル群、海とヨット、川と橋、飛行機、気球、鳥の群れ、風車、納屋と畑、ブランコ、すべり台、噴水、看板、バス停、駅舎、灯台
// 大きさは TownKit と同じ町の縮尺（House 幅1.4・高さ0.9）。at は底の中心。影は Shade、角は丸める（RBox）。t を渡すと動く（フレーム駆動）
import React from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';
import {TOWN} from './TownKit';
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const SK={userData:{allowSink:true}};
type P={at?:number[],rotY?:number,s?:number};
const G:React.FC<P&{children:any,float?:boolean}>=({at=[0,0,0],rotY=0,s=1,children,float})=><group position={at as any} rotation={[0,rotY,0]} scale={s} userData={float?{float:1}:{}}>{children}</group>;
const Mat=(c:string,r=0.8,m=0)=><meshStandardMaterial color={c} roughness={r} metalness={m}/>;
// 遠景のビル群：色をぼかした箱が横に並ぶ。遠くに置く用（窓の模様は付けない）
export const Skyline:React.FC<P&{w?:number,seed?:number,tint?:string,hMax?:number}>=({at,rotY,s,w=14,seed=1,tint='#a9b9cc',hMax=3})=><G at={at} rotY={rotY} s={s}>
  {(()=>{const out:any[]=[];let x=-w/2;let i=0;while(x<w/2){const bw=0.5+rnd(seed+i)*0.7;const bh=0.8+rnd(seed*3+i)*hMax;const c=new THREE.Color(tint).offsetHSL(0,0,(rnd(seed*7+i)-0.5)*0.08).getStyle();out.push(<mesh key={i} position={[x+bw/2,bh/2,(rnd(seed*5+i)-0.5)*0.6]} {...SK}><boxGeometry args={[bw,bh,0.6]}/>{Mat(c,0.95)}</mesh>);if(rnd(seed*11+i)>0.7)out.push(<mesh key={'t'+i} position={[x+bw/2,bh+0.25,(rnd(seed*5+i)-0.5)*0.6]} {...SK}><cylinderGeometry args={[0.012,0.02,0.5,6]}/>{Mat(c,0.95)}</mesh>);x+=bw+0.05;i++;}return out;})()}
  </G>;
// 海：深い青の面に波の細い帯。ヨットつき
export const Sea:React.FC<P&{w?:number,d?:number,t?:number}>=({at,rotY,s,w=10,d=6,t=0})=><G at={at} rotY={rotY} s={s}>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.002,0]}><planeGeometry args={[w,d]}/>{Mat('#4a8fc2',0.5)}</mesh>
  {Array.from({length:Math.round(d/0.5)},(_,i)=><mesh key={i} rotation={[-Math.PI/2,0,0]} position={[((t*0.3+i*0.7)%2)-1,0.006,-d/2+0.25+i*0.5]}><planeGeometry args={[w*0.35,0.04]}/>{Mat('#cfe6f5',0.6)}</mesh>)}
  </G>;
export const Sailboat:React.FC<P&{t?:number,color?:string}>=({at,rotY,s,t=0,color='#f2efe8'})=><G at={at} rotY={rotY} s={s}><group position={[0,Math.sin(t*2)*0.01,0]} rotation={[0,0,Math.sin(t*1.7)*0.04]}>
  <mesh position={[0,0.06,0]} {...SK}><boxGeometry args={[0.7,0.1,0.22]}/>{Mat('#c8553d')}</mesh>
  <mesh position={[0.37,0.06,0]} rotation={[0,0,-Math.PI/2]} {...SK}><coneGeometry args={[0.11,0.12,4]}/>{Mat('#c8553d')}</mesh>
  <mesh position={[0,0.5,0]} {...SK}><cylinderGeometry args={[0.012,0.012,0.9,6]}/>{Mat('#6b4a2e')}</mesh>
  <mesh position={[-0.12,0.45,0]} rotation={[0,Math.PI/2,0]} {...SK}><coneGeometry args={[0.28,0.7,3]}/><meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.9}/></mesh></group></G>;
// 川と橋：細長い水面と、アーチの橋
export const River:React.FC<P&{len?:number,w?:number}>=({at,rotY,s,len=10,w=1.2})=><G at={at} rotY={rotY} s={s}>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.012,0]}><planeGeometry args={[len,w]}/>{Mat('#5aa0cf',0.4)}</mesh>
  {[-1,1].map(q=><mesh key={q} rotation={[-Math.PI/2,0,0]} position={[0,0.0035,q*(w/2+0.1)]}><planeGeometry args={[len,0.2]}/>{Mat('#a99a7a',1)}</mesh>)}
  </G>;
export const Bridge:React.FC<P&{len?:number,w?:number}>=({at,rotY,s,len=2.2,w=0.6})=><G at={at} rotY={rotY} s={s}>
  <Shade w={len} d={w+0.2} at={[0,0,0]} h={0.3} o={0.2}/>
  <RBox w={len} h={0.07} d={w} r={0.02} at={[0,0.2,0]} color="#cfc7b8" shadow={false}/>
  {[-1,1].map(q=><group key={q}><RBox w={len} h={0.05} d={0.04} r={0.01} at={[0,0.34,q*w/2]} color="#9b4f3a" shadow={false}/>{Array.from({length:9},(_,i)=><RBox key={i} w={0.025} h={0.07} d={0.025} r={0.006} at={[-len/2+0.1+i*(len-0.2)/8,0.27,q*w/2]} color="#9b4f3a" shadow={false}/>)}</group>)}
  {[-1,1].map(q=><RBox key={q} w={0.2} h={0.19} d={w+0.1} r={0.02} at={[q*(len/2-0.1),0,0]} color="#b8afa0" shadow={false}/>)}
  </G>;
// 飛行機：胴体・主翼・尾翼・窓の列（t で前に進む）
export const Airplane:React.FC<P&{t?:number,color?:string}>=({at,rotY,s,t=0,color='#f2efe8'})=><G at={at} rotY={rotY} s={s} float><group rotation={[0,0,Math.sin(t*1.5)*0.02]}>
  <mesh rotation={[0,0,Math.PI/2]} {...SK}><capsuleGeometry args={[0.1,1.1,8,16]}/>{Mat(color,0.5)}</mesh>
  <mesh position={[0.1,0,0]} {...SK}><boxGeometry args={[0.24,0.025,1.5]}/>{Mat('#d6dbe0',0.5)}</mesh>
  <mesh position={[-0.62,0.12,0]} {...SK}><boxGeometry args={[0.18,0.2,0.025]}/>{Mat('#d9423b',0.5)}</mesh>
  <mesh position={[-0.6,0.02,0]} {...SK}><boxGeometry args={[0.14,0.02,0.4]}/>{Mat('#d6dbe0',0.5)}</mesh>
  {Array.from({length:8},(_,i)=>[1,-1].map(q=><mesh key={i+'_'+q} position={[0.3-i*0.12,0.03,q*0.098]} {...SK}><circleGeometry args={[0.018,8]}/>{Mat('#3f6aa0',0.3)}</mesh>))}
  {[-0.4,0.4].map((z,i)=><mesh key={i} position={[0.15,-0.06,z]} rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[0.04,0.04,0.16,12]}/>{Mat('#9aa0a8',0.4,0.4)}</mesh>)}</group></G>;
// 気球：縞の大きな玉・ロープ・かご
export const HotBalloon:React.FC<P&{t?:number}>=({at,rotY,s,t=0})=><G at={at} rotY={rotY} s={s} float><group position={[0,Math.sin(t*1.2)*0.04,0]}>
  {['#d9423b','#f2efe8','#e6b53c','#3f8fb5','#d9423b','#f2efe8'].map((c,i)=><mesh key={i} position={[0,0.75,0]} rotation={[0,i*Math.PI/3,0]} {...SK}><sphereGeometry args={[0.5,16,12,0,Math.PI/3,0.2,Math.PI*0.8]}/><meshStandardMaterial color={c} roughness={0.8} side={THREE.DoubleSide}/></mesh>)}
  {[[-0.2,0.2],[0.2,0.2],[-0.2,-0.2],[0.2,-0.2]].map(([x,z],i)=><mesh key={i} position={[x*0.9,0.38,z*0.9]} rotation={[z*0.5,0,-x*0.5]} {...SK}><cylinderGeometry args={[0.004,0.004,0.36,4]}/>{Mat('#6b4a2e')}</mesh>)}
  <RBox w={0.22} h={0.14} d={0.22} r={0.015} at={[0,0.14,0]} color="#a8743f" shadow={false}/></group></G>;
// 鳥の群れ：V字に並ぶ。t で羽ばたく
export const BirdFlock:React.FC<P&{n?:number,t?:number}>=({at,rotY,s,n=7,t=0})=><G at={at} rotY={rotY} s={s} float>
  {Array.from({length:n},(_,i)=>{const k=Math.ceil(i/2);const q=i%2?1:-1;const fl=Math.sin(t*9+i)*0.5;return <group key={i} position={[-k*0.32,0,i===0?0:q*k*0.25]}>{[-1,1].map(w=><mesh key={w} position={[0,0,w*0.07]} rotation={[w*fl,0,0]} {...SK}><boxGeometry args={[0.1,0.012,0.16]}/>{Mat('#3a3f48',0.9)}</mesh>)}<mesh {...SK}><sphereGeometry args={[0.03,8,6]}/>{Mat('#3a3f48',0.9)}</mesh></group>;})}
  </G>;
// 風車：石の塔・屋根・4枚の羽根（t で回る）
export const Windmill:React.FC<P&{t?:number}>=({at,rotY,s,t=0})=><G at={at} rotY={rotY} s={s}>
  <Shade w={0.7} d={0.7} at={[0,0,0]} h={1.2} round o={0.28}/>
  <mesh position={[0,0.55,0]} {...SK}><cylinderGeometry args={[0.18,0.3,1.1,16]}/>{Mat('#e8dcc6',0.9)}</mesh>
  <mesh position={[0,1.2,0]} {...SK}><coneGeometry args={[0.24,0.3,16]}/>{Mat('#b5593d',0.8)}</mesh>
  <group position={[0,1.0,0.22]} rotation={[0,0,t*0.8]}>{[0,1,2,3].map(i=><group key={i} rotation={[0,0,i*Math.PI/2]}><mesh position={[0,0.4,0]} {...SK}><boxGeometry args={[0.02,0.8,0.02]}/>{Mat('#6b4a2e')}</mesh><mesh position={[0.07,0.5,0.01]} {...SK}><boxGeometry args={[0.12,0.5,0.01]}/>{Mat('#f2efe8',0.9)}</mesh></group>)}<mesh {...SK}><sphereGeometry args={[0.04,10,8]}/>{Mat('#6b4a2e')}</mesh></group>
  <mesh position={[0,0.12,0.29]} {...SK}><boxGeometry args={[0.14,0.24,0.02]}/>{Mat('#6b4a2e')}</mesh></G>;
// 納屋：赤い壁・白いX印の戸・屋根・サイロ
export const Barn:React.FC<P>=({at,rotY,s})=><G at={at} rotY={rotY} s={s}>
  <Shade w={1.6} d={1.2} at={[0,0,0]} h={0.9} o={0.28}/>
  <RBox w={1.2} h={0.6} d={0.9} r={0.02} at={[0,0,0]} color="#b8432f" shadow={false}/>
  {[-1,1].map(q=><mesh key={'r'+q} position={[0,0.78,q*0.26]} rotation={[q*0.72,0,0]} {...SK}><boxGeometry args={[1.3,0.03,0.62]}/>{Mat('#7a3a2e',0.85)}</mesh>)}
  <mesh position={[0,0.64,0.2]} {...SK}><boxGeometry args={[1.16,0.1,0.02]}/>{Mat('#b8432f')}</mesh>
  <RBox w={0.4} h={0.38} d={0.02} r={0.005} at={[0,0,0.46]} color="#f2efe8" shadow={false}/>
  <mesh position={[0.85,0.45,0]} {...SK}><cylinderGeometry args={[0.18,0.18,0.9,16]}/>{Mat('#c9ced6',0.5,0.3)}</mesh><mesh position={[0.85,0.93,0]} {...SK}><sphereGeometry args={[0.18,14,8,0,Math.PI*2,0,Math.PI/2]}/>{Mat('#9aa0a8',0.5,0.3)}</mesh>
  </G>;
// 畑：うねと作物の列（色で作物を変える）
export const Field:React.FC<P&{w?:number,d?:number,crop?:string,soil?:string}>=({at,rotY,s,w=3,d=2,crop='#6fae6a',soil='#8b6a4a'})=><G at={at} rotY={rotY} s={s}>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.002,0]}><planeGeometry args={[w,d]}/>{Mat(soil,1)}</mesh>
  {Array.from({length:Math.round(d/0.28)},(_,r)=><group key={r}><mesh position={[0,0.03,-d/2+0.2+r*0.28]} {...SK}><boxGeometry args={[w*0.94,0.05,0.12]}/>{Mat('#7a5a3a',1)}</mesh>{Array.from({length:Math.round(w/0.2)},(_,i)=><mesh key={i} position={[-w/2+0.12+i*0.2,0.09,-d/2+0.2+r*0.28]} scale={[1,1.2,1]} {...SK}><icosahedronGeometry args={[0.055,0]}/>{Mat(crop,0.9)}</mesh>)}</group>)}
  </G>;
// ブランコ：A字の柱・横棒・鎖・座面
export const Swing:React.FC<P&{t?:number}>=({at,rotY,s,t=0})=>{const a=Math.sin(t*2.4)*0.35;return <G at={at} rotY={rotY} s={s} float>
  {[-1,1].map(q=>[-1,1].map(z=><mesh key={q+'_'+z} position={[q*0.45,0.3,z*0.15]} rotation={[z*0.25,0,0]} {...SK}><cylinderGeometry args={[0.018,0.018,0.64,8]}/>{Mat('#c8553d',0.6)}</mesh>))}
  <mesh position={[0,0.6,0]} rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[0.02,0.02,0.96,8]}/>{Mat('#c8553d',0.6)}</mesh>
  {[-0.18,0.18].map((x,i)=><group key={i} position={[x,0.6,0]} rotation={[a,0,0]} userData={{float:1}}>{[-0.07,0.07].map(dx=><mesh key={dx} position={[dx,-0.2,0]} {...SK}><cylinderGeometry args={[0.004,0.004,0.4,4]}/>{Mat('#6a6f77',0.4,0.5)}</mesh>)}<RBox w={0.2} h={0.025} d={0.08} r={0.008} at={[0,-0.42,0]} color="#3f8fb5" shadow={false} sink/></group>)}
  </G>;};
// すべり台：はしご・踊り場・すべる面
export const Slide:React.FC<P>=({at,rotY,s})=><G at={at} rotY={rotY} s={s}>
  <Shade w={0.5} d={1.2} at={[0,0,0]} h={0.6} o={0.22}/>
  <RBox w={0.34} h={0.04} d={0.3} r={0.01} at={[0,0.5,-0.35]} color="#e6b53c" shadow={false}/>
  {[[-1,-1],[1,-1]].map(([x,z],i)=><mesh key={i} position={[x*0.14,0.25,-0.52]} {...SK}><cylinderGeometry args={[0.014,0.014,0.5,6]}/>{Mat('#c8553d',0.6)}</mesh>)}
  {[0.1,0.22,0.34,0.46].map((y,i)=><RBox key={i} w={0.26} h={0.018} d={0.04} r={0.005} at={[0,y,-0.52+i*0.0]} color="#c8553d" shadow={false}/>)}
  <mesh position={[0,0.27,0.18]} rotation={[0.72,0,0]} {...SK}><boxGeometry args={[0.28,0.02,0.78]}/>{Mat('#6aa9d4',0.35)}</mesh>
  </G>;
// 噴水：段になった水盤と、水の弧（t で脈打つ）
export const Fountain:React.FC<P&{t?:number}>=({at,rotY,s,t=0})=><G at={at} rotY={rotY} s={s} float>
  <mesh position={[0,0.08,0]} {...SK}><cylinderGeometry args={[0.7,0.75,0.16,28]}/>{Mat('#cfc7b8',0.9)}</mesh><mesh position={[0,0.165,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.64,28]}/>{Mat('#7fbfe0',0.3)}</mesh>
  <mesh position={[0,0.3,0]} {...SK}><cylinderGeometry args={[0.07,0.1,0.28,14]}/>{Mat('#cfc7b8',0.9)}</mesh><mesh position={[0,0.46,0]} {...SK}><cylinderGeometry args={[0.3,0.1,0.07,22]}/>{Mat('#cfc7b8',0.9)}</mesh>
  {Array.from({length:8},(_,i)=>{const a=i/8*Math.PI*2;const k=0.5+0.5*Math.sin(t*4+i);return <mesh key={i} position={[Math.cos(a)*0.2,0.55+k*0.04,Math.sin(a)*0.2]} {...SK}><sphereGeometry args={[0.03,8,6]}/>{Mat('#bfe3f5',0.2)}</mesh>;})}
  <mesh position={[0,0.62+0.05*Math.sin(t*4),0]} scale={[1,2,1]} {...SK}><sphereGeometry args={[0.04,8,6]}/>{Mat('#bfe3f5',0.2)}</mesh></G>;
// 看板（広告板）：2本の脚と大きな板。色面だけ（文字は画面側で重ねる）
export const Billboard:React.FC<P&{color?:string,w?:number}>=({at,rotY,s,color='#e6b53c',w=1.6})=><G at={at} rotY={rotY} s={s}>
  {[-1,1].map(q=><mesh key={q} position={[q*w*0.3,0.45,0]} {...SK}><cylinderGeometry args={[0.03,0.04,0.9,8]}/>{Mat('#6a6f77',0.5,0.3)}</mesh>)}
  <RBox w={w} h={0.7} d={0.06} r={0.015} at={[0,0.9,0]} color="#2b2e34" shadow={false}/>
  <RBox w={w-0.1} h={0.6} d={0.01} r={0.01} at={[0,0.95,0.035]} color={color} shadow={false}/>
  </G>;
// バス停：屋根・ベンチ・ポール・丸い標識
export const BusStop:React.FC<P>=({at,rotY,s})=><G at={at} rotY={rotY} s={s}>
  <Shade w={1.0} d={0.5} at={[0,0,0]} h={0.5} o={0.24}/>
  {[-1,1].map(q=><mesh key={q} position={[q*0.42,0.3,-0.12]} {...SK}><cylinderGeometry args={[0.014,0.014,0.6,6]}/>{Mat('#6a6f77',0.5,0.3)}</mesh>)}
  <RBox w={1.0} h={0.03} d={0.4} r={0.01} at={[0,0.6,0]} color="#3f8fb5" shadow={false}/>
  <RBox w={0.8} h={0.025} d={0.14} r={0.008} at={[0,0.17,-0.1]} color="#a8743f" shadow={false}/>
  <mesh position={[0.7,0.28,0.1]} {...SK}><cylinderGeometry args={[0.012,0.012,0.56,6]}/>{Mat('#6a6f77')}</mesh><mesh position={[0.7,0.6,0.1]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.07,0.07,0.015,18]}/>{Mat('#d9423b',0.5)}</mesh>
  </G>;
// 駅舎：横長の建物・時計・ひさし・ホームの屋根
export const StationHouse:React.FC<P>=({at,rotY,s})=><G at={at} rotY={rotY} s={s}>
  <Shade w={2.6} d={1.2} at={[0,0,0]} h={0.9} o={0.26}/>
  <RBox w={2.2} h={0.7} d={0.8} r={0.03} at={[0,0,0]} color="#e8dcc6" shadow={false}/>
  <RBox w={2.3} h={0.07} d={0.9} r={0.02} at={[0,0.7,0]} color="#9b4f3a" shadow={false}/>
  <RBox w={0.5} h={0.35} d={0.8} r={0.03} at={[0,0.77,0]} color="#e8dcc6" shadow={false}/><RBox w={0.55} h={0.05} d={0.85} r={0.015} at={[0,1.12,0]} color="#9b4f3a" shadow={false}/>
  <mesh position={[0,0.93,0.405]} {...SK}><circleGeometry args={[0.11,24]}/>{Mat('#f7f5f0',0.5)}</mesh>
  {[-0.7,-0.35,0.35,0.7].map((x,i)=><RBox key={i} w={0.2} h={0.26} d={0.01} r={0.005} at={[x,0.2,0.405]} color="#9ccce0" shadow={false}/>)}
  <RBox w={0.3} h={0.38} d={0.01} r={0.005} at={[0,0,0.405]} color="#6b4a2e" shadow={false}/>
  <RBox w={2.4} h={0.04} d={0.5} r={0.01} at={[0,0.62,0.65]} color="#3f8fb5" shadow={false}/>
  </G>;
// 灯台：赤白の縞の塔・ガラス室・屋根（光は色だけ）
export const Lighthouse:React.FC<P>=({at,rotY,s})=><G at={at} rotY={rotY} s={s}>
  <Shade w={0.7} d={0.7} at={[0,0,0]} h={1.6} round o={0.26}/>
  {[0,1,2,3,4].map(i=><mesh key={i} position={[0,0.15+i*0.3,0]} {...SK}><cylinderGeometry args={[0.2-i*0.02-0.02,0.2-i*0.02+0.02,0.3,20]}/>{Mat(i%2?'#d9423b':'#f2efe8',0.7)}</mesh>)}
  <mesh position={[0,1.52,0]} {...SK}><cylinderGeometry args={[0.15,0.15,0.04,20]}/>{Mat('#2b2e34')}</mesh>
  <mesh position={[0,1.64,0]} {...SK}><cylinderGeometry args={[0.1,0.1,0.2,16]}/><meshBasicMaterial color="#fff1c8" toneMapped={false}/></mesh>
  <mesh position={[0,1.82,0]} {...SK}><coneGeometry args={[0.15,0.16,16]}/>{Mat('#d9423b',0.6)}</mesh>
  </G>;
export const BACKDROP_PARTS:{n:string,C:React.FC<any>,p?:any,s?:number}[]=[
  {n:'遠景のビル群',C:Skyline,p:{w:3.4,hMax:1.0},s:0.45},{n:'海',C:Sea,p:{w:1.45,d:1.2},s:1},{n:'ヨット',C:Sailboat,s:1.6},{n:'川',C:River,p:{len:1.45,w:0.5},s:1},{n:'橋',C:Bridge,s:1.2},
  {n:'飛行機',C:Airplane,s:1.3},{n:'気球',C:HotBalloon,s:1.3},{n:'鳥の群れ',C:BirdFlock,s:2},{n:'風車',C:Windmill,s:1.2},{n:'納屋',C:Barn,s:1.2},
  {n:'畑',C:Field,p:{w:1.6,d:1.2},s:1.2},{n:'ブランコ',C:Swing,s:1.8},{n:'すべり台',C:Slide,s:1.8},{n:'噴水',C:Fountain,s:1.4},{n:'看板',C:Billboard,s:1.4},
  {n:'バス停',C:BusStop,s:1.8},{n:'駅舎',C:StationHouse,s:0.9},{n:'灯台',C:Lighthouse,s:1.1}];
