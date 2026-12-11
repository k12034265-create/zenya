// 役所・窓口の入口まわりの部品（ep25 で追加）。目録に無かった物だけ。
// BoomBarrier：赤白の棒の遮断機と、赤い「立入禁止」の丸札（文字は3Dに書かない。言葉は2Dで重ねる）。正面は +z、棒は +x へ伸びる。
// DoorChime：壁につけるインターホン（呼び出しボタンが光る）。壁の面に背中をつけて置く（正面 +z）。
// 決まり（rules 11）：影は形を決めた影（Shade）、発光は弱め、半透明・グローなし。
import React from 'react';
import {RBox,Shade} from './SoftKit';

const M:React.FC<{c:string,r?:number,m?:number,e?:string,ei?:number}>=({c,r=0.6,m=0,e,ei=0})=><meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e||'#000000'} emissiveIntensity={ei}/>;

export const BoomBarrier:React.FC<{at?:number[],rotY?:number,len?:number,s?:number,lift?:number,sign?:number}>=({at=[0,0,0],rotY=0,len=0.9,s=1,lift=0,sign=1})=>{
  const H=0.34;                       // 棒の高さ
  const ang=lift*1.35;                // 上がる角度（0で水平）
  const seg=8;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.16} d={0.14} at={[0,0,0]} h={0.4} o={0.3}/>
    <Shade w={len} d={0.06} at={[len*0.5,0,0]} h={0.25} o={0.16*(1-lift)}/>
    {/* 支柱の箱（黄色と黒の帯） */}
    <RBox w={0.11} h={H+0.04} d={0.1} r={0.012} at={[0,0,0]} color="#f2c230" rough={0.55}/>
    {[0.06,0.14,0.22].map((y,i)=><mesh key={i} position={[0,y,0.0505]}><planeGeometry args={[0.111,0.026]}/><M c="#2b2e34"/></mesh>)}
    <RBox w={0.13} h={0.02} d={0.12} r={0.006} at={[0,H+0.04,0]} color="#3b4252"/>
    {/* 回る軸と棒 */}
    <group position={[0.05,H,0]} rotation={[0,0,ang]}>
      <mesh rotation={[Math.PI/2,0,0]} position={[0,0,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.022,0.022,0.12,14]}/><M c="#5a6270" m={0.4} r={0.4}/></mesh>
      {Array.from({length:seg},(_,i)=><mesh key={i} position={[(i+0.5)*len/seg,0,0]} rotation={[0,0,Math.PI/2]} userData={{allowSink:true}}>
        <cylinderGeometry args={[0.016,0.016,len/seg+0.0005,12]}/><M c={i%2?'#f4f2ec':'#d6372f'} r={0.45}/></mesh>)}
      <mesh position={[len,0,0]} userData={{allowSink:true}}><sphereGeometry args={[0.02,12,10]}/><M c="#d6372f" r={0.45}/></mesh>
      {/* 丸い札：赤い円＋白い横棒（立入禁止のしるし）。棒の中ほどに下げる */}
      {sign>0&&<group position={[len*0.55,-0.075,0]} rotation={[0,0,-ang]}>
        <mesh position={[0,0.045,0]} userData={{allowSink:true}}><boxGeometry args={[0.006,0.03,0.006]}/><M c="#5a6270"/></mesh>
        <mesh rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.07,0.07,0.012,32]}/><M c="#d6372f" r={0.4} e="#d6372f" ei={0.08}/></mesh>
        {[1,-1].map(q=><mesh key={q} position={[0,0,q*0.0065]} userData={{allowSink:true}}><boxGeometry args={[0.09,0.022,0.002]}/><M c="#ffffff" r={0.4}/></mesh>)}
      </group>}
    </group>
  </group>;};

export const DoorChime:React.FC<{at?:number[],rotY?:number,s?:number,on?:number}>=({at=[0,0,0],rotY=0,s=1,on=0})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <mesh position={[0,0,0.006]} userData={{allowSink:true}}><boxGeometry args={[0.05,0.08,0.012]}/><M c="#e9e4da" r={0.5}/></mesh>
    <mesh position={[0,0.017,0.0125]} userData={{allowSink:true}}><boxGeometry args={[0.03,0.02,0.002]}/><M c="#2b2e34" r={0.3}/></mesh>
    <mesh position={[0,-0.017,0.0135]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.011,0.011,0.004,18]}/><M c={on>0?'#ffd56b':'#c9c3b5'} e="#ffb52e" ei={on*0.9}/></mesh>
  </group>;
