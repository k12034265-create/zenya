// 2色の図解キット 追加部品 その2（MonoKit3）
// 月と街並み（SkylineMoon）・湯気つきマグ（MonoMug）・目覚まし時計とナイトテーブル（AlarmClock/Nightstand）・ピペット（Pipette）
// ・小カードの群れ（FloatingCards）・赤い光の帯（LightBand）・承認ボタンのスマホ画面（ApprovalPhone）
// 決まり（MonoKit・MonoKit2 と同じ）: at は底の中心。影は Shade。文字は3Dに書かない（文書は灰色の線）。赤は意味のある1か所。発光は弱く
import React,{useMemo,useLayoutEffect,useRef} from 'react';
import * as THREE from 'three';
import {Shade,RBox} from './SoftKit';
import {MONO,clamp01,ease,ramp} from './MonoKit';

const mix=(a:string,b:string,k:number)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),clamp01(k)).getHexString();
const SK={userData:{allowSink:true}};
const FLT={userData:{float:1,allowSink:true}};
const M:React.FC<{c:string,r?:number,m?:number}>=({c,r=0.85,m=0})=><meshStandardMaterial color={c} roughness={r} metalness={m}/>;
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};

// =====================================================================
// 1) 月と平たい街並み：遠景の背景。ビルの列（窓の点）と月。at は街並みの手前の底の中央
// =====================================================================
// width: 並べる幅  n: ビルの数  lit: 灯る窓の割合  moon: 月を出す  moonAt: 月の位置 [x,y]（街並みの中心から）
export const SkylineMoon:React.FC<{at?:number[],width?:number,n?:number,lit?:number,moon?:boolean,moonAt?:[number,number],seed?:number}>=
({at=[0,0,-14],width=34,n=26,lit=0.25,moon=true,moonAt=[5,9],seed=3})=>{
  const blds=useMemo(()=>Array.from({length:n},(_,i)=>{const w=0.9+rnd(i*3+seed)*1.1;const h=2.2+rnd(i*5+seed+1)*5.2;const d=1.2+rnd(i*7+seed)*1;
    return {x:-width/2+(i+0.5)*(width/n)+(rnd(i+seed)-0.5)*0.4,w,h,d,z:-(i%3)*1.2};}),[n,width,seed]);
  const ref=useRef<THREE.InstancedMesh>(null);
  const wins=useMemo(()=>{const a:{x:number,y:number,z:number,on:number}[]=[];
    blds.forEach((b,i)=>{const cols=Math.max(2,Math.floor(b.w/0.32)),rows=Math.floor((b.h-0.5)/0.55);
      for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const u=rnd(i*977+r*31+c*7+seed);a.push({x:b.x+(c-(cols-1)/2)*0.3,y:0.5+r*0.55,z:b.z+b.d/2+0.004,on:u});}});return a;},[blds,seed]);
  const m4=useMemo(()=>new THREE.Matrix4(),[]),col=useMemo(()=>new THREE.Color(),[]);
  useLayoutEffect(()=>{const im=ref.current;if(!im)return;
    wins.forEach((w,i)=>{m4.makeTranslation(w.x,w.y,w.z);im.setMatrixAt(i,m4);col.set(w.on<lit?'#f0e4c4':'#232b38');im.setColorAt(i,col);});
    im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;},[wins,lit]);
  return <group position={at as any}>
    {blds.map((b,i)=><mesh key={i} position={[b.x,b.h/2,b.z]} {...SK}><boxGeometry args={[b.w,b.h,b.d]}/><M c={mix('#3a4456','#566174',rnd(i+9))} r={0.95}/></mesh>)}
    <instancedMesh ref={ref} args={[undefined as any,undefined as any,wins.length]} frustumCulled={false} userData={{lintSkip:true}}>
      <planeGeometry args={[0.14,0.2]}/><meshBasicMaterial color="#ffffff"/></instancedMesh>
    {moon&&<mesh position={[moonAt[0],moonAt[1],-3]} userData={{float:1,allowSink:true}}><sphereGeometry args={[1.1,32,24]}/><meshBasicMaterial color="#e9edf3"/></mesh>}
  </group>;};

// =====================================================================
// 2) 湯気つきマグ：机の上のマグ（底が at）。湯気は細いうねる帯が立ちのぼる。stop=1 で湯気が止まる（口に運ぶ手前で止まる演出用）
// =====================================================================
export const MUG_H=0.18;
export const MonoMug:React.FC<{at?:number[],rotY?:number,s?:number,t?:number,steam?:number,body?:string,coffee?:string}>=
({at=[0,0,0],rotY=0,s=1,t=0,steam=1,body=MONO.WHITE,coffee='#2a1f1a'})=>{
  const ribbons=useMemo(()=>[0,1,2].map(i=>({x:(i-1)*0.025,ph:i*2.1})),[]);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.2} d={0.2} at={[0,0,0]} h={MUG_H} o={0.32} round/>
    <mesh position={[0,MUG_H/2,0]} {...SK}><cylinderGeometry args={[0.07,0.065,MUG_H,28,1,true]}/><meshStandardMaterial color={body} roughness={0.55} side={THREE.DoubleSide}/></mesh>
    <mesh position={[0,0.004,0]} {...SK}><cylinderGeometry args={[0.065,0.065,0.008,28]}/><M c={body} r={0.55}/></mesh>
    <mesh position={[0,MUG_H-0.02,0]} {...SK}><cylinderGeometry args={[0.066,0.066,0.006,28]}/><M c={coffee} r={0.4}/></mesh>
    <mesh position={[0.066,MUG_H*0.5,0]} rotation={[0,0,-Math.PI/2]} {...SK}><torusGeometry args={[0.042,0.0105,10,24,Math.PI]}/><M c={body} r={0.55}/></mesh>
    {steam>0&&<group position={[0,MUG_H,0]} userData={{float:1,allowSink:true}}>
      {ribbons.map((r,i)=>{const h=0.24;const k=(t*0.35+i*0.33)%1;
        // 立ちのぼる帯：下は細く、上は薄れて消える。形は毎コマ同じ（うねりだけ位相で動く）
        return <Wisp key={i} x={r.x} h={h} k={k} ph={r.ph+t*1.2} a={steam}/>;})}
    </group>}
  </group>;};
const Wisp:React.FC<{x:number,h:number,k:number,ph:number,a:number}>=({x,h,k,ph,a})=>{
  const g=useMemo(()=>{const n=14;const pos:number[]=[],idx:number[]=[];
    for(let i=0;i<=n;i++){const u=i/n;const sx=Math.sin(u*6+ph)*0.018*u;const w=0.007*(1-u*0.5);
      pos.push(x+sx-w,u*h,0, x+sx+w,u*h,0);if(i<n){const o=i*2;idx.push(o,o+1,o+2,o+1,o+3,o+2);}}
    const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg.setIndex(idx);return gg;},[x,h,ph]);
  return <mesh geometry={g} position={[0,k*0.06,0]} userData={{lintSkip:true}}><meshBasicMaterial color="#d7dde7" side={THREE.DoubleSide} transparent opacity={0.6*a*(1-k*0.8)} depthWrite={false}/></mesh>;};

// =====================================================================
// 3) ナイトテーブルと目覚まし時計（朝の場面・「もう一度寝る」に）
// =====================================================================
export const NIGHT_TOP=0.55;
export const Nightstand:React.FC<{at?:number[],rotY?:number,s?:number,drawer?:number}>=({at=[0,0,0],rotY=0,s=1,drawer=0})=>(
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.5} d={0.4} at={[0,0,0]} h={NIGHT_TOP} o={0.34}/>
    {[[-0.2,-0.15],[0.2,-0.15],[-0.2,0.15],[0.2,0.15]].map(([x,z],i)=><mesh key={i} position={[x,0.07,z]} {...SK}><boxGeometry args={[0.04,0.14,0.04]}/><M c={MONO.OBJ2}/></mesh>)}
    <RBox w={0.5} h={NIGHT_TOP-0.14-0.03} d={0.4} r={0.015} at={[0,0.14,0]} color={MONO.OBJ} shadow={false} sink/>
    <RBox w={0.52} h={0.03} d={0.42} r={0.01} at={[0,NIGHT_TOP-0.03,0]} color={MONO.LIGHT} shadow={false} sink/>
    {/* 引き出しの面（手前から3mm出る）と取っ手 */}
    <group position={[0,0,drawer*0.12]}>
      <RBox w={0.44} h={0.16} d={0.02} r={0.008} at={[0,0.26,0.2]} color={MONO.OBJ2} shadow={false} sink/>
      <mesh position={[0,0.34,0.2165]} {...SK}><boxGeometry args={[0.1,0.014,0.014]}/><M c={MONO.LIGHT}/></mesh>
    </group>
  </group>);
export const CLOCK_R=0.07;
// minute: 分針の角度（0〜1で1周）  ring: ベルが震える度合い（0〜1）。震えるのは頭のベルだけ、文字盤は動かさない
export const AlarmClock:React.FC<{at?:number[],rotY?:number,s?:number,hour?:number,minute?:number,ring?:number,t?:number,red?:boolean}>=
({at=[0,0,0],rotY=0,s=1,hour=0.25,minute=0,ring=0,t=0,red=false})=>{
  const sh=ring*0.04*Math.sin(t*60);
  const R=CLOCK_R;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.2} d={0.12} at={[0,0,0]} h={0.16} o={0.3}/>
    {/* 足 */}
    {[-1,1].map(q=><mesh key={q} position={[q*0.04,0.012,0]} {...SK}><cylinderGeometry args={[0.012,0.014,0.024,10]}/><M c={MONO.OBJ2}/></mesh>)}
    {/* 本体（円柱を正面向きに寝かせる）。底は足の上 */}
    <group position={[0,0.024+R,0]}>
      <mesh rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[R,R,0.05,36]}/><M c={red?MONO.RED:MONO.LIGHT} r={0.6}/></mesh>
      {/* 文字盤（正面から3mm手前）。目盛りは12個の小さな点 */}
      <mesh position={[0,0,0.025+0.003]} {...SK}><circleGeometry args={[R*0.86,36]}/><meshStandardMaterial color="#1b2230" roughness={0.7}/></mesh>
      {Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;return <mesh key={i} position={[Math.sin(a)*R*0.72,Math.cos(a)*R*0.72,0.031]} {...SK}><boxGeometry args={[0.006,i%3?0.006:0.012,0.002]}/><M c={MONO.WHITE}/></mesh>;})}
      {/* 針（短針・長針）。同じ面に重ねない：短針は z+0.0335、長針は z+0.0355（目盛りは z+0.031） */}
      <group position={[0,0,0.0335]} rotation={[0,0,-hour*Math.PI*2]}><mesh position={[0,R*0.2,0]} {...SK}><boxGeometry args={[0.008,R*0.5,0.002]}/><M c={MONO.WHITE}/></mesh></group>
      <group position={[0,0,0.0355]} rotation={[0,0,-minute*Math.PI*2]}><mesh position={[0,R*0.3,0]} {...SK}><boxGeometry args={[0.005,R*0.72,0.002]}/><M c={MONO.RED} /></mesh></group>
      {/* 頭のベル2つ（ring で小さく震える） */}
      {[-1,1].map(q=><group key={q} position={[q*R*0.6,R*0.86,0]} rotation={[0,0,q*(-0.5)+sh*q]}>
        <mesh position={[0,0.012,0]} {...SK}><sphereGeometry args={[0.032,16,10,0,Math.PI*2,0,Math.PI/2]}/><M c={MONO.OBJ} r={0.4} m={0.3}/></mesh></group>)}
      <mesh position={[0,R*0.98,0]} {...SK}><boxGeometry args={[0.008,0.03,0.008]}/><M c={MONO.OBJ2}/></mesh>
    </group>
  </group>;};

// =====================================================================
// 4) ピペット：台に立てたスポイト。drop（0〜1）で先の雫が落ちる
// =====================================================================
export const Pipette:React.FC<{at?:number[],rotY?:number,s?:number,drop?:number,fill?:number}>=({at=[0,0,0],rotY=0,s=1,drop=0,fill=0.7})=>{
  const H=0.5;const tipY=0.12;
  const fallY=tipY-0.02-drop*0.08;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.16} d={0.16} at={[0,0,0]} h={H} o={0.3} round/>
    {/* 台と支柱 */}
    <mesh position={[0,0.012,0]} {...SK}><cylinderGeometry args={[0.07,0.075,0.024,24]}/><M c={MONO.OBJ2}/></mesh>
    <mesh position={[0,0.024+0.18,-0.04]} {...SK}><cylinderGeometry args={[0.009,0.009,0.36,10]}/><M c={MONO.OBJ}/></mesh>
    <mesh position={[0,0.024+0.3,-0.02]} {...SK}><boxGeometry args={[0.03,0.012,0.05]}/><M c={MONO.OBJ}/></mesh>
    {/* ピペット本体：ガラス筒（薄い灰色）＋中の液（赤は意味のある1か所）＋上のゴムのふくらみ */}
    <mesh position={[0,tipY+0.15,0]} {...SK}><cylinderGeometry args={[0.014,0.014,0.30,16]}/><M c="#9aa5b6" r={0.35}/></mesh>
    <mesh position={[0,tipY+0.15*fill,0]} {...SK}><cylinderGeometry args={[0.0152,0.0152,0.30*fill,16]}/><M c={MONO.RED} r={0.4}/></mesh>
    <mesh position={[0,tipY-0.012,0]} {...SK}><cylinderGeometry args={[0.014,0.004,0.04,14]}/><M c="#9aa5b6" r={0.35}/></mesh>
    <mesh position={[0,tipY+0.30+0.026,0]} {...SK}><sphereGeometry args={[0.032,18,14]}/><M c={MONO.OBJ2} r={0.7}/></mesh>
    {drop>0&&<mesh position={[0,fallY,0]} scale={[1,1.3,1]} userData={{float:1,allowSink:true}}><sphereGeometry args={[0.007,12,10]}/><M c={MONO.RED} r={0.3}/></mesh>}
  </group>;};

// =====================================================================
// 5) 小カードの群れ：文字を書かない小さな文書カードが空中に漂う（「ほとんどの人は読み飛ばす」）
//    pick の1枚だけ、1行が赤くなる（pickK 0〜1）
// =====================================================================
export const FloatingCards:React.FC<{at?:number[],t?:number,n?:number,spread?:[number,number,number],pick?:number,pickK?:number,seed?:number}>=
({at=[0,2,0],t=0,n=36,spread=[9,4,5],pick=7,pickK=0,seed=5})=>{
  const cards=useMemo(()=>Array.from({length:n},(_,i)=>({x:(rnd(i*3+seed)-0.5)*spread[0],y:(rnd(i*5+seed)-0.5)*spread[1],z:(rnd(i*7+seed)-0.5)*spread[2],ry:(rnd(i*11+seed)-0.5)*0.9,rx:(rnd(i*13+seed)-0.5)*0.3,w:0.5+rnd(i*17)*0.25,ph:rnd(i*19)*6.28})),[n,spread[0],spread[1],spread[2],seed]);
  return <group position={at as any} userData={{float:1,allowSink:true}}>
    {cards.map((c,i)=>{const dy=Math.sin(t*0.6+c.ph)*0.06,dx=Math.sin(t*0.35+c.ph*1.7)*0.08;const hot=i===pick;
      return <group key={i} position={[c.x+dx,c.y+dy,c.z]} rotation={[c.rx,c.ry,0]}>
        <mesh {...SK}><boxGeometry args={[c.w,c.w*0.68,0.012]}/><M c={hot?mix(MONO.OBJ,MONO.LIGHT,0.4):MONO.OBJ2} r={0.8}/></mesh>
        {[0,1,2].map(l=>{const red=hot&&l===1;return <mesh key={l} position={[-c.w*0.08,c.w*0.18-l*c.w*0.15,0.0095]} {...SK}><boxGeometry args={[c.w*(0.7-l*0.12),c.w*0.045,0.004]}/><M c={red?mix(MONO.BAR,MONO.RED,pickK):MONO.BAR} r={0.7}/></mesh>;})}
      </group>;})}
  </group>;};

// =====================================================================
// 6) 赤い光の帯：細い赤い帯がゆるやかな弧を描いて流れる（空・夜の街に）。グローなし
// =====================================================================
export const LightBand:React.FC<{from?:number[],to?:number[],bow?:number,width?:number,t?:number,k?:number}>=({from=[-14,6,-10],to=[14,4,-10],bow=1.2,width=0.22,t=0,k=1})=>{
  const g=useMemo(()=>{const a=new THREE.Vector3(...from),b=new THREE.Vector3(...to);const mid=a.clone().add(b).multiplyScalar(0.5).add(new THREE.Vector3(0,bow,0));
    const c=new THREE.QuadraticBezierCurve3(a,mid,b);const n=60;const pos:number[]=[],idx:number[]=[];
    for(let i=0;i<=n;i++){const p=c.getPoint(i/n);pos.push(p.x,p.y-width/2,p.z,p.x,p.y+width/2,p.z);if(i<n){const o=i*2;idx.push(o,o+1,o+2,o+1,o+3,o+2);}}
    const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg.setIndex(idx);gg.setAttribute('uv',new THREE.Float32BufferAttribute(Array.from({length:(n+1)*2},(_,i)=>[Math.floor(i/2)/n,i%2]).flat(),2));return gg;},[from.join(),to.join(),bow,width]);
  const mat=useMemo(()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:{value:0},uK:{value:1},uC:{value:new THREE.Color(MONO.RED)}},
    vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`varying vec2 vUv;uniform float uT;uniform float uK;uniform vec3 uC;void main(){float e=smoothstep(0.0,0.35,vUv.y)*smoothstep(1.0,0.65,vUv.y);float f=smoothstep(0.0,0.08,vUv.x)*smoothstep(1.0,0.92,vUv.x);float reveal=step(vUv.x,uK);float w=0.78+0.22*sin(vUv.x*14.0-uT*1.6);gl_FragColor=vec4(uC,e*f*reveal*w*0.9);}`}),[]);
  mat.uniforms.uT.value=t;mat.uniforms.uK.value=k;
  return <mesh geometry={g} material={mat} userData={{lintSkip:true,float:1}}/>;};

// =====================================================================
// 7) 承認ボタンのスマホ画面：立てたスマホ。項目（チェック欄＋灰色の線）が並び、最後に赤い承認ボタン
//    checks: チェックが入った項目の数（小数で途中）  press: ボタンを押す度合い  底は at（立てかけた姿）
// =====================================================================
export const PHONE_H=0.78,PHONE_W=0.4;
export const ApprovalPhone:React.FC<{at?:number[],rotY?:number,s?:number,checks?:number,press?:number}>=({at=[0,0,0],rotY=0,s=1,checks=0,press=0})=>{
  const tilt=-0.22; // 後ろへ少し倒す
  const rows=4;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={PHONE_W*1.1} d={0.3} at={[0,0,-0.1]} h={PHONE_H} o={0.3}/>
    <group position={[0,0,0]} rotation={[tilt,0,0]}>
      <RBox w={PHONE_W} h={PHONE_H} d={0.025} r={0.03} at={[0,0,0]} color={MONO.OBJ2} shadow={false} sink/>
      {/* 画面（本体の前面から3mm手前） */}
      <mesh position={[0,PHONE_H/2,0.0125+0.003]} {...SK}><planeGeometry args={[PHONE_W-0.04,PHONE_H-0.06]}/><meshStandardMaterial color="#10151d" roughness={0.5}/></mesh>
      {Array.from({length:rows},(_,i)=>{const y=PHONE_H-0.13-i*0.1;const on=ease(clamp01(checks-i));
        return <group key={i} position={[0,y,0.0125+0.006]}>
          <mesh position={[-0.13,0,0]} {...SK}><planeGeometry args={[0.04,0.04]}/><meshBasicMaterial color={mix('#2a3240',MONO.LIGHT,on)}/></mesh>
          <mesh position={[0.03,0.012,0]} {...SK}><planeGeometry args={[0.2,0.012]}/><meshBasicMaterial color={MONO.BAR}/></mesh>
          <mesh position={[0.0,-0.012,0]} {...SK}><planeGeometry args={[0.14,0.01]}/><meshBasicMaterial color="#3a4456"/></mesh>
        </group>;})}
      {/* 赤い承認ボタン（押すと少し沈む＝色が暗くなるだけ。位置は動かさない） */}
      <mesh position={[0,0.1,0.0125+0.006]} {...SK}><planeGeometry args={[0.3,0.08]}/><meshBasicMaterial color={mix(MONO.RED,'#8f2a24',press)}/></mesh>
      <mesh position={[0,0.1,0.0125+0.009]} {...SK}><planeGeometry args={[0.12,0.012]}/><meshBasicMaterial color={mix(MONO.WHITE,MONO.RED,press*0.5)}/></mesh>
    </group>
    {/* 立てかける脚（後ろ） */}
    <mesh position={[0,0.25,-0.205]} rotation={[0.36,0,0]} {...SK}><boxGeometry args={[0.04,0.5,0.02]}/><M c={MONO.OBJ}/></mesh>
  </group>;};
