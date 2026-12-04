// AIの絵：ガラスの箱の中を漂う小さな光の粒の雲（ロボット・人の形にはしない）
// ふだん：ゆっくり息をするように漂う／order（気づいた・お行儀よく）：粒が格子にそろう／scatter（隠す・警戒）：粒が速く散らばる
// 粒は小さく、まわりを照らさない（グロー控えめ）
import React,{useLayoutEffect,useMemo,useRef} from 'react';
import * as THREE from 'three';

const N=7*7*6;
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const ease=(x:number)=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};

export const Swarm:React.FC<{t:number,color:THREE.Color,order:number,scatter:number}>=({t,color,order,scatter})=>{
  const ref=useRef<THREE.InstancedMesh>(null);
  const D=useMemo(()=>Array.from({length:N},(_,i)=>{
    // 雲の中の位置（真ん中ほど濃い）
    const u=rnd(i*3),v=rnd(i*3+1),w=rnd(i*3+2);const th=u*Math.PI*2,ph=Math.acos(2*v-1),r=0.16*Math.cbrt(w);
    const base=new THREE.Vector3(r*Math.sin(ph)*Math.cos(th),r*Math.cos(ph)*1.25,r*Math.sin(ph)*Math.sin(th));
    // そろったときの格子
    const gx=i%7,gy=Math.floor(i/7)%7,gz=Math.floor(i/49);
    const grid=new THREE.Vector3((gx-3)*0.045,(gy-3)*0.06,(gz-2.5)*0.05);
    return {base,grid,ph:rnd(i*7)*6.28,sp:0.6+rnd(i*11)*0.8,sz:0.6+rnd(i*13)*0.8};}),[]);
  const m=useMemo(()=>new THREE.Matrix4(),[]);const q=useMemo(()=>new THREE.Quaternion(),[]);
  useLayoutEffect(()=>{const im=ref.current;if(!im)return;const o=ease(order),sc=ease(scatter);const p=new THREE.Vector3(),sv=new THREE.Vector3();
    const breathe=1+0.06*Math.sin(t*1.3);
    for(let i=0;i<N;i++){const d=D[i];
      const a=t*d.sp+d.ph;
      p.copy(d.base).multiplyScalar(breathe).add(sv.set(Math.sin(a)*0.012,Math.cos(a*1.3)*0.012,Math.sin(a*0.7)*0.012));
      // 散らばる：外へ広がり、速く揺れる（箱の内側に収める）
      if(sc>0){const k=1+0.35*sc;p.multiplyScalar(k).add(sv.set(Math.sin(a*4)*0.01*sc,Math.cos(a*5)*0.01*sc,0));}
      p.lerp(d.grid,o);
      p.x=Math.max(-0.2,Math.min(0.2,p.x));p.y=Math.max(-0.27,Math.min(0.27,p.y));p.z=Math.max(-0.17,Math.min(0.17,p.z));
      const s=0.006*d.sz*(1-0.25*o);m.compose(p,q,sv.set(s,s,s));im.setMatrixAt(i,m);}
    im.instanceMatrix.needsUpdate=true;});
  const c=useMemo(()=>color.clone().lerp(new THREE.Color('#ffffff'),0.25),[color]);
  return <instancedMesh ref={ref} args={[undefined as any,undefined as any,N]} userData={{float:1,lintSkip:1}}>
    <sphereGeometry args={[1,8,6]}/><meshBasicMaterial color={c} toneMapped={false}/></instancedMesh>;};
