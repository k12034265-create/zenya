// 10本目 2章以降の3Dの場所（細胞・コーヒーの台車・図書館・広がるAI）
// 作りの決まり（rules 11）：高さは上面から置く／影は形を決めた Shade／立体に文字を書かない（札は画面に重ねる）
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox} from './SoftKit';
import {st,en,at,cl,ease,fo} from './c10script';
import {RED,rnd,V,Shade,Spot,AIBox,Core,spinAt,ledOf} from './C10parts';

// ================= 細胞（アポトーシス） =================
export const C0=V(0,0,40);
const DISH_R=1.7,DISH_H=0.08;
// 細胞どうしは重ならないように置く（めり込み防止）
const CELLS=(()=>{const out:{x:number,z:number,r:number,ph:number,dies:boolean}[]=[];
  for(let i=0;out.length<60&&i<3000;i++){const a=rnd(i*3.1)*Math.PI*2,rr=Math.sqrt(rnd(i*7.7+1.3))*(DISH_R-0.2);const x=Math.cos(a)*rr,z=Math.sin(a)*rr,r=0.1+rnd(i*2.3)*0.05;
    if(out.every(c=>Math.hypot(c.x-x,c.z-z)>c.r+r+0.03))out.push({x,z,r,ph:rnd(i*5.1)*8,dies:rnd(i*9.7)<0.35});}
  return out;})();
// がん：1つの細胞が赤くなり、まわりに増える
const CANCER=(()=>{let best=0,d=1e9;CELLS.forEach((c,i)=>{const dd=Math.hypot(c.x-0.35,c.z-0.15);if(dd<d){d=dd;best=i;}});return best;})();
const SPAWN=Array.from({length:14},(_,i)=>{const a=i/14*Math.PI*2+rnd(i)*0.4,r=0.2+0.13*Math.floor(i/6)+rnd(i*4)*0.05;return {dx:Math.cos(a)*r,dz:Math.sin(a)*r,t:i*0.28};});
export const Cells:React.FC<{s:number,cancer:boolean}>=({s,cancer})=>{const top=DISH_H;const ca=cancer?ease((s-st('c22'))/0.8):0;
  return <group position={C0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[30,30]}/><meshStandardMaterial color={'#e6e9ee'} roughness={1}/></mesh>
    <Shade at={[0,0,0]} w={DISH_R*2.5} d={DISH_R*2.5} o={0.3}/>
    {/* 丸い皿：底は床の上 */}
    <mesh position={[0,DISH_H/2,0]}><cylinderGeometry args={[DISH_R+0.06,DISH_R+0.06,DISH_H,72]}/><meshStandardMaterial color={'#f4f6f8'} roughness={0.35}/></mesh>
    <mesh position={[0,DISH_H+0.001,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[DISH_R,72]}/><meshStandardMaterial color={'#f6dfe0'} roughness={0.6}/></mesh>
    {CELLS.map((c,i)=>{let k=1;
      if(c.dies){const p=((s+c.ph)%8)/8;k=p<0.7?1:p<0.82?1-ease((p-0.7)/0.12):p<0.9?0:ease((p-0.9)/0.1);} // 静かに小さくなって消え、また生まれる
      if(i===CANCER)k=1;
      if(k<0.02)return null;const col=i===CANCER?new THREE.Color('#e9a3a6').lerp(new THREE.Color(RED),ca):new THREE.Color(c.dies?'#eaa9ad':'#efbcbf');
      const r=c.r*k;return <mesh key={i} position={[c.x,top+r*0.72,c.z]} scale={[1,0.72,1]}><sphereGeometry args={[r,20,14]}/><meshStandardMaterial color={col} roughness={0.55}/></mesh>;})}
    {cancer&&SPAWN.map((p,i)=>{const k=ease((s-st('c22')-0.6-p.t)/0.5);if(k<0.02)return null;const c=CELLS[CANCER];const r=0.11*k;
      return <mesh key={'x'+i} position={[c.x+p.dx,top+r*0.72,c.z+p.dz]} scale={[1,0.72,1]}><sphereGeometry args={[r,20,14]}/><meshStandardMaterial color={RED} roughness={0.5}/></mesh>;})}
  </group>;};

// ================= コーヒーを運ぶ台車 =================
export const K0=V(0,0,-40);
export const GATE_X=0.6;
// 台車の位置：d2〜d3で進み、d4で門の手前で止まる。d5で横へよけて門の先へ
export const cartPos=(s:number)=>{const a=st('d2'),b=at('d4','停止'),c=st('d5'),d=en('d5');
  let x=-2.6+(GATE_X-0.55+2.6)*ease((s-a)/(b-a));let z=0;
  if(s>c){const u=(s-c)/(d-c);z=0.82*ease(u/0.35)-0.82*ease((u-0.7)/0.3);x+=1.9*ease((u-0.2)/0.6);}
  return [x,z];};
const gateDown=(s:number)=>ease((s-at('d4','停止')+0.5)/0.5);
export const Cart:React.FC<{s:number}>=({s})=>{const [x,z]=cartPos(s);const g=gateDown(s);
  return <group position={K0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[30,30]}/><meshStandardMaterial color={'#e9dfcf'} roughness={1}/></mesh>
    <mesh position={[0,2.5,-2.2]}><boxGeometry args={[30,5,0.05]}/><meshStandardMaterial color={'#f3ece0'} roughness={1}/></mesh>
    {/* 床の通り道 */}
    <RBox w={6.6} h={0.01} d={0.5} r={0.004} at={[0.3,0,0]} color={'#d8cbb5'}/>
    <RBox w={2.6} h={0.01} d={0.5} r={0.004} at={[1.2,0,0.82]} color={'#e1d6c3'}/>
    {/* ゴール：コーヒーを待つ机とマグの置き場 */}
    <Shade at={[3.1,0,0]} w={1.1} d={0.9} o={0.3}/>
    <RBox w={0.8} h={0.05} d={0.6} r={0.02} at={[3.1,0.7,0]} color={'#c99560'}/>
    {[[-0.35,-0.25],[0.35,-0.25],[-0.35,0.25],[0.35,0.25]].map(([a,b])=><RBox key={a+'_'+b} w={0.05} h={0.7} d={0.05} r={0.01} at={[3.1+a,0,b]} color={'#a8743f'}/>)}
    <mesh position={[3.1,0.751,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[0.06,0.09,32]}/><meshBasicMaterial color={'#b9ad98'}/></mesh>
    {/* 停止の門：2本の柱と、下りてくる赤白の棒 */}
    {[-0.42,0.42].map(dz=><group key={dz}><Shade at={[GATE_X,0,dz]} w={0.2} d={0.2} o={0.35}/><RBox w={0.08} h={0.9} d={0.08} r={0.015} at={[GATE_X,0,dz]} color={'#4b5563'}/></group>)}
    <group position={[GATE_X,0.82,-0.42]} rotation={[(1-g)*-1.2,0,0]}>
      {Array.from({length:6},(_,i)=><mesh key={i} position={[0,0,0.07+i*0.14]}><boxGeometry args={[0.06,0.06,0.14]}/><meshStandardMaterial color={i%2?'#f4f1ea':RED} roughness={0.5}/></mesh>)}
    </group>
    {/* 赤い八角形の札（文字なし） */}
    {/* 札の柱は門の柱の上面(0.9)から。札は柱の上面に下端を合わせる（立てた円盤） */}
    <RBox w={0.025} h={0.05} d={0.025} r={0.005} at={[GATE_X,0.9,0.42]} color={'#4b5563'}/>
    <mesh position={[GATE_X,0.95+0.13,0.42]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.13,0.13,0.02,8]}/><meshStandardMaterial color={RED} roughness={0.5}/></mesh>
    {/* 台車：車輪の半径＝床からの高さ */}
    <group position={[x,0,z]} scale={1.5}>
      <Shade at={[0,0,0]} w={0.62} d={0.46} o={0.4}/>
      {[[-0.17,-0.13],[0.17,-0.13],[-0.17,0.13],[0.17,0.13]].map(([a,b])=><mesh key={a+'_'+b} position={[a,0.05,b]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.05,0.05,0.03,18]}/><meshStandardMaterial color={'#2a2f3a'} roughness={0.6}/></mesh>)}
      <RBox w={0.46} h={0.12} d={0.32} r={0.03} at={[0,0.08,0]} color={'#6f8fb3'}/>
      {/* カップ */}
      <mesh position={[0.08,0.2+0.055,0]}><cylinderGeometry args={[0.045,0.04,0.11,24]}/><meshStandardMaterial color={'#f4f1ea'} roughness={0.4}/></mesh>
      <mesh position={[0.13,0.2+0.06,0]} rotation={[0,0,Math.PI/2]}><torusGeometry args={[0.025,0.007,8,16,Math.PI]}/><meshStandardMaterial color={'#f4f1ea'} roughness={0.4}/></mesh>
      {/* 台車のAI：小さな回る輪 */}
      <RBox w={0.05} h={0.03} d={0.05} r={0.01} at={[-0.1,0.2,0]} color={'#3a3d45'}/>
      <group position={[-0.1,0.23+0.13,0]} scale={0.45}><Core t={spinAt(s)} led={ledOf(s)}/></group>
    </group>
  </group>;};

// ================= 図書館（SFの本棚がどこまでも） =================
export const L0=V(40,0,40);
const SH_N=9,SH_W=1.0,SH_H=2.1,SH_D=0.38,ROWS=5,AISLE=1.25;
const BOOKS=(()=>{const a:{x:number,y:number,z:number,w:number,h:number,side:number,u:number,c:string}[]=[];
  for(const side of [-1,1])for(let u=0;u<SH_N;u++)for(let r=0;r<ROWS;r++){let p=-SH_W/2+0.05;let j=0;while(p<SH_W/2-0.08){const w=0.05+rnd(side*31+u*7+r*3+j)*0.05,h=0.24+rnd(side*13+u*5+r*11+j*2)*0.1;
    a.push({x:side*(AISLE/2+SH_D/2),y:0.1+r*(SH_H-0.1)/ROWS+0.025,z:-u*SH_W+p+w/2,w,h,side,u,c:['#7a4b3a','#38506e','#5d7a4a','#8a6d3b','#6b6f7a','#a0866a','#4f5d75'][Math.floor(rnd(u*17+r*5+j*3+side)*7)]});p+=w+0.006;j++;}}
  return a;})();
export const Library:React.FC<{s:number,night:boolean}>=({s,night})=>{
  // e6 から、遠い本から順に赤い背表紙へ（h17 の夜は最初から赤が多い）
  const red=night?1:ease((s-st('e6'))/(en('e7')-st('e6')));
  const ref=useMemo(()=>({m:null as THREE.InstancedMesh|null}),[]);
  const dummy=useMemo(()=>new THREE.Object3D(),[]);const col=useMemo(()=>new THREE.Color(),[]);
  const setup=(m:THREE.InstancedMesh|null)=>{if(!m)return;ref.m=m;BOOKS.forEach((b,i)=>{dummy.position.set(b.x,b.y+b.h/2,b.z);dummy.scale.set(SH_D*0.85,b.h,b.w);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);
    const turn=rnd(i*1.7)<0.6&&(1-b.u/SH_N)<red*1.15;col.set(turn?'#b8322c':b.c);m.setColorAt(i,col);});m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;};
  return <group position={L0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[40,40]}/><meshStandardMaterial color={night?'#2a2620':'#d9c7a8'} roughness={1}/></mesh>
    {[-1,1].map(side=><group key={side}>
      <Shade at={[side*(AISLE/2+SH_D/2),0,-(SH_N-1)*SH_W/2]} w={SH_D+0.3} d={SH_N*SH_W+0.3} o={0.3} rotY={0}/>
      {Array.from({length:SH_N},(_,u)=><group key={u}>
        <RBox w={SH_D} h={SH_H} d={0.04} r={0.01} at={[side*(AISLE/2+SH_D/2),0,-u*SH_W-SH_W/2]} color={night?'#4a3b2b':'#8a6440'}/>
        {Array.from({length:ROWS+1},(_,r)=><RBox key={r} w={SH_D} h={0.025} d={SH_W} r={0.006} at={[side*(AISLE/2+SH_D/2),0.075+r*(SH_H-0.1)/ROWS,-u*SH_W]} color={night?'#4a3b2b':'#9c7550'}/>)}
        <RBox w={0.03} h={SH_H} d={SH_W} r={0.008} at={[side*(AISLE/2+SH_D+0.015),0,-u*SH_W]} color={night?'#3d3024':'#7a5636'}/>
      </group>)}
    </group>)}
    {/* 通路の奥の壁 */}
    <mesh position={[0,2.5,-SH_N*SH_W-0.6]}><boxGeometry args={[8,5,0.05]}/><meshStandardMaterial color={night?'#2e2a24':'#efe4d0'} roughness={1}/></mesh>
    <instancedMesh key={night?'n':'d'+Math.round(red*40)} ref={setup} args={[undefined as any,undefined as any,BOOKS.length]}><boxGeometry args={[1,1,1]}/><meshStandardMaterial roughness={0.7}/></instancedMesh>
    {/* 天井の明かり */}
    {Array.from({length:4},(_,i)=><pointLight key={i} position={[0,2.6,-i*2.4-0.6]} intensity={night?1.2:1.1} distance={4.5} decay={1.3} color={night?'#ffb07a':'#fff1dc'}/>)}
  </group>;};

// ================= 広がるAI（もしも）：コピーが町の建物へ =================
export const S0=V(-40,0,40);
type Bd={x:number,z:number,kind:'clinic'|'bank'|'power'|'office'|'house'};
export const BLDG:Bd[]=[{x:-2.3,z:-0.9,kind:'clinic'},{x:-0.9,z:-2.1,kind:'power'},{x:0.9,z:-2.1,kind:'bank'},{x:2.3,z:-0.9,kind:'office'},{x:2.2,z:1.2,kind:'house'}];
// コピーの行き先（8つ）
const SLOTS=[[-1.7,-0.4],[-0.6,-1.5],[0.6,-1.5],[1.7,-0.4],[1.65,0.9],[-1.65,0.9],[-2.55,0.35],[2.75,0.15]];
const NIGHT_WIN='#ffd28a';
const Building:React.FC<{b:Bd}>=({b})=>{const g=b.kind;return <group position={[b.x,0,b.z]}>
  {g==='clinic'&&<><Shade at={[0,0,0]} w={1.2} d={1.0} o={0.4}/><RBox w={0.9} h={0.7} d={0.7} r={0.03} at={[0,0,0]} color={'#eef0f2'}/>
    <mesh position={[0,0.5,0.352]}><boxGeometry args={[0.22,0.07,0.01]}/><meshBasicMaterial color={RED}/></mesh><mesh position={[0,0.5,0.352]}><boxGeometry args={[0.07,0.22,0.01]}/><meshBasicMaterial color={RED}/></mesh></>}
  {g==='bank'&&<><Shade at={[0,0,0]} w={1.2} d={0.95} o={0.4}/><RBox w={0.95} h={0.08} d={0.7} r={0.02} at={[0,0,0]} color={'#d8d2c4'}/>
    {[-0.33,-0.11,0.11,0.33].map(x=><mesh key={x} position={[x,0.08+0.25,0.26]}><cylinderGeometry args={[0.04,0.04,0.5,14]}/><meshStandardMaterial color={'#ece6d8'}/></mesh>)}
    <RBox w={0.9} h={0.5} d={0.4} r={0.02} at={[0,0.08,-0.1]} color={'#e3dccb'}/><RBox w={1.0} h={0.07} d={0.72} r={0.02} at={[0,0.58,0]} color={'#cfc6b2'}/>
    <mesh position={[0,0.65+0.12,0]} rotation={[0,Math.PI/4,0]}><coneGeometry args={[0.62,0.24,4]}/><meshStandardMaterial color={'#bfb39b'}/></mesh></>}
  {g==='power'&&<><Shade at={[0,0,0]} w={1.3} d={1.0} o={0.4}/><RBox w={0.8} h={0.45} d={0.6} r={0.03} at={[-0.15,0,0]} color={'#9aa3ad'}/>
    <mesh position={[0.4,0.4,-0.05]}><cylinderGeometry args={[0.16,0.26,0.8,28]}/><meshStandardMaterial color={'#c4c9cf'}/></mesh>
    <mesh position={[-0.35,0.45+0.35,0.1]}><cylinderGeometry args={[0.04,0.05,0.7,14]}/><meshStandardMaterial color={'#7b828c'}/></mesh></>}
  {g==='office'&&<><Shade at={[0,0,0]} w={0.9} d={0.9} o={0.4}/><RBox w={0.6} h={1.4} d={0.6} r={0.03} at={[0,0,0]} color={'#6b7a8f'}/>
    {Array.from({length:5},(_,r)=>[-0.15,0.0,0.15].map(x=><mesh key={r+'_'+x} position={[x,0.22+r*0.24,0.302]}><planeGeometry args={[0.09,0.12]}/><meshBasicMaterial color={NIGHT_WIN} toneMapped={false}/></mesh>))}</>}
  {g==='house'&&<><Shade at={[0,0,0]} w={0.8} d={0.75} o={0.4}/><RBox w={0.55} h={0.4} d={0.5} r={0.02} at={[0,0,0]} color={'#d9b38c'}/>
    <mesh position={[0,0.4+0.15,0]} rotation={[0,Math.PI/4,0]}><coneGeometry args={[0.46,0.3,4]}/><meshStandardMaterial color={'#8a4b3a'}/></mesh>
    <mesh position={[0.1,0.2,0.252]}><planeGeometry args={[0.12,0.12]}/><meshBasicMaterial color={NIGHT_WIN} toneMapped={false}/></mesh></>}
</group>;};
// コピーの数：h9で2、h10で4→8
export const copiesAt=(s:number)=>{const t1=st('h9')+0.4,t2=st('h10'),t3=at('h10','いくつか');return [t1,t1+0.5,t2,t2+0.4,t3,t3+0.3,t3+0.6,t3+0.9].map(t=>ease((s-t)/0.9));};
export const Spread:React.FC<{s:number}>=({s})=>{const ks=copiesAt(s);
  return <group position={S0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[40,40]}/><meshStandardMaterial color={'#23262e'} roughness={1}/></mesh>
    {/* 町の道 */}
    <mesh position={[0,0.006,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[1.3,1.6,64]}/><meshStandardMaterial color={'#33363f'} roughness={1}/></mesh>
    {BLDG.map((b,i)=><Building key={i} b={b}/>)}
    <Shade at={[0,0,0]} w={0.75} d={0.66} o={0.5} rotY={-0.25}/>
    <AIBox p={V(0,0.37,0)} s={s}/>
    {SLOTS.map(([x,z],i)=>{const k=ks[i];if(k<0.01)return null;const u=0.35+0.65*k;const px=x*u,pz=z*u;
      // 床をすべって移動（浮かせない）。影の板は建物の影と重なるので置かない
      return <group key={i}><group position={[px,0,pz]} scale={0.5*Math.min(1,k*1.5)}><AIBox p={V(0,0.37,0)} s={s+i*0.7} rotY={0.25+i*0.4}/></group></group>;})}
    {/* 夜の町の明かり */}
    <Spot position={[0,4.2,2.6]} target={[0,0,-0.3]} angle={0.75} penumbra={0.9} intensity={22} distance={10} decay={1.4} color={'#cfd9ff'}/>
    <pointLight position={[0,1.6,0.8]} intensity={1.2} distance={5} decay={1.4} color={'#ffe2b8'}/>
  </group>;};
