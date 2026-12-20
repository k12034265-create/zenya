// アカツキ 改良版（AiNet2）。点と線でつながった球は残し、ガラス玉の節点・細い金属リング・淡い金の芯にした版。
// 呼び方は AiNet と同じ（f, p, s, power, n, dead, col）。発光は弱め（眩しくしない）。
// 見本：ChatGPTで作った改良版の絵（2026-12-06）。次の動画から AiNet の代わりにこちらを使う。
import React,{useMemo,useLayoutEffect,useRef} from 'react';
import * as THREE from 'three';
import {Glow} from './Ep';

const GOLD='#f3d9a4',ICE='#bfe3ff',BLUE='#6fa8f0';

export const AiNet2:React.FC<any>=({f=0,p=[0,0,0],s=1,power=1,n=46,dead=0,col='#8fe0ff',rings=true})=>{
  const g=useMemo(()=>{
    const pts:THREE.Vector3[]=[];
    for(let i=0;i<n;i++){const u=(i+0.5)/n*2-1,t=i*2.399963;const q=Math.sqrt(1-u*u);pts.push(new THREE.Vector3(q*Math.cos(t),u,q*Math.sin(t)));}
    const thr=1.19*Math.sqrt(4*Math.PI/n);const seg:number[]=[];
    for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++)if(pts[i].distanceTo(pts[j])<thr){seg.push(pts[i].x,pts[i].y,pts[i].z,pts[j].x,pts[j].y,pts[j].z);}
    const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(seg,3));
    // 内側のうっすらした網（奥行き用）：半径0.72の小さい球に同じ形をもう1枚
    const lg2=new THREE.BufferGeometry();lg2.setAttribute('position',new THREE.Float32BufferAttribute(seg.map(v=>v*0.7),3));
    return {pts,lg,lg2};
  },[n]);
  const mix=(c:string)=>new THREE.Color(c).lerp(new THREE.Color('#4a5270'),dead).getStyle();
  const k=Math.sqrt(46/n);
  const pr=0.019*k+0.011;                       // 節点の大きさ
  const beadRef=useRef<THREE.InstancedMesh>(null);
  const hiRef=useRef<THREE.InstancedMesh>(null);
  const rimRef=useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(()=>{
    const m=new THREE.Matrix4(),m2=new THREE.Matrix4(),m3=new THREE.Matrix4(),c=new THREE.Color();
    g.pts.forEach((v,i)=>{
      const sz=pr*(1+0.55*((i*7)%3)/2);        // 大中小をまぜる
      m.compose(v,new THREE.Quaternion(),new THREE.Vector3(sz,sz,sz));beadRef.current!.setMatrixAt(i,m);
      const off=v.clone().add(new THREE.Vector3(-0.35,0.45,0.6).normalize().multiplyScalar(sz*0.38));
      m2.compose(off,new THREE.Quaternion(),new THREE.Vector3(sz*0.3,sz*0.3,sz*0.3));hiRef.current!.setMatrixAt(i,m2);
      m3.compose(v,new THREE.Quaternion(),new THREE.Vector3(sz*1.35,sz*1.35,sz*1.35));rimRef.current!.setMatrixAt(i,m3);
      beadRef.current!.setColorAt(i,c.set(mix(i%5===0?'#ffffff':'#bcdcf8')));
    });
    [beadRef,hiRef,rimRef].forEach(r=>{r.current!.instanceMatrix.needsUpdate=true;});
    if(beadRef.current!.instanceColor)beadRef.current!.instanceColor.needsUpdate=true;
  },[g,pr,dead]);
  const t=f*0.012;
  return <group position={p} scale={s} userData={{float:1,hero:'アカツキ'}}>
    {/* 背景のごく弱い光：青が主、金は点ほどに */}
    <group position={[0,0,-0.5]}>
      <Glow r={2.2} color={mix(BLUE)} o={0.11*power*(1-dead)}/>
      <group position={[-0.5,-0.7,0.05]}><Glow r={1.0} color={mix(GOLD)} o={0.06*power*(1-dead)}/></group>
    </group>
    {/* 中心の縦の細い軸（上下に薄れる） */}
    <mesh position={[0,0,0]} userData={{lintSkip:true}}><cylinderGeometry args={[0.0025,0.0025,3.2,6]}/><meshBasicMaterial color={mix(GOLD)} transparent opacity={0.22*(1-dead)}/></mesh>
    <group rotation={[0.3,t,0]}>
      <lineSegments geometry={g.lg}><lineBasicMaterial color={mix(col)} transparent opacity={0.8-0.35*dead}/></lineSegments>
      <lineSegments geometry={g.lg2}><lineBasicMaterial color={mix(BLUE)} transparent opacity={0.2}/></lineSegments>
      {/* ガラス玉：本体＋ふちのうっすら＋左上のハイライト */}
      <instancedMesh ref={rimRef} args={[undefined,undefined,n]}><sphereGeometry args={[1,14,14]}/><meshBasicMaterial color={mix(ICE)} transparent opacity={0.06} blending={THREE.AdditiveBlending} depthWrite={false}/></instancedMesh>
      <instancedMesh ref={beadRef} args={[undefined,undefined,n]}><sphereGeometry args={[1,16,16]}/><meshBasicMaterial transparent opacity={0.8}/></instancedMesh>
      <instancedMesh ref={hiRef} args={[undefined,undefined,n]}><sphereGeometry args={[1,8,8]}/><meshBasicMaterial color="#ffffff"/></instancedMesh>
    </group>
    {/* 中心の核：ガラス玉＋淡い金の芯 */}
    <mesh><sphereGeometry args={[0.15,32,32]}/><meshBasicMaterial color={mix('#dff1ff')} transparent opacity={0.85}/></mesh>
    <mesh><sphereGeometry args={[0.08,24,24]}/><meshBasicMaterial color={mix('#fff4dc')}/></mesh>
    <mesh position={[-0.05,0.06,0.12]}><sphereGeometry args={[0.026,12,12]}/><meshBasicMaterial color="#ffffff"/></mesh>
    <group scale={0.5}><Glow r={0.8} color={mix(GOLD)} o={0.09*power*(1-dead)}/></group>
    {/* 細い金属リング2本＋ごく薄い外輪。小さな光の点が1つ回る */}
    {rings&&<>
      <group rotation={[0,f*0.05,0]}>
        <group rotation={[1.25+0.05*Math.sin(f*0.05),0.1,-0.32]}>
          <mesh><torusGeometry args={[1.42,0.006,8,160]}/><meshStandardMaterial color={mix(GOLD)} metalness={0.9} roughness={0.25} emissive={mix(GOLD)} emissiveIntensity={0.25}/></mesh>
          <mesh position={[1.42*Math.cos(f*0.09),1.42*Math.sin(f*0.09),0]}><sphereGeometry args={[0.022,12,12]}/><meshBasicMaterial color="#fff6e2"/></mesh>
        </group>
      </group>
      <group rotation={[0.3*Math.sin(f*0.02),-f*0.07,0]}>
        <group rotation={[0.55,0,1.15]}><mesh><torusGeometry args={[1.22,0.004,8,140]}/><meshBasicMaterial color={mix(ICE)} transparent opacity={0.5}/></mesh></group>
      </group>
      <group rotation={[1.5+0.2*Math.sin(f*0.015),f*0.03,0]}><mesh><torusGeometry args={[1.85,0.0025,6,160]}/><meshBasicMaterial color={mix(BLUE)} transparent opacity={0.18}/></mesh></group>
    </>}
  </group>;
};
