// 共通アセットのカタログ（静止画で一覧を確認する用）
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {DStage} from './DKit';
import {useGlb,Inst} from './GlbLib';
export const CAT_NAMES=['ai_orb','doll','globe','bld_a','bld_b','bld_c','bld_d','bld_e','tree','car'];
export const BlCatalog:React.FC=()=>{
  const a=useGlb(CAT_NAMES);const f=60;
  return <AbsoluteFill style={{background:'#dfeaf3'}}>{a&&<DStage cam={[0,7.5,19]} look={[0,1.4,0]} fov={34} mood="day" tilt={0} area={22} sun={[-8,16,12]}>
    <mesh rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[80,80]}/><meshStandardMaterial color="#e9e4d6"/></mesh>
    <Inst o={a.ai_orb} p={[-7.2,1.6,3]} s={1.15} pose={{net_outer:[0.3,f*0.012,0],net_inner:[-0.4,-f*0.02,0.3]}} shadow={false}/>
    <Inst o={a.doll} p={[-4.6,0,3]} s={1.5} tint="#f2a3b3" pose={{arm_r:[-2.4,0,0],arm_l:[0.2,0,0]}}/>
    <Inst o={a.doll} p={[-2.8,0,3]} s={1.5} tint="#4a5878"/>
    <Inst o={a.globe} p={[-0.2,0,3]} s={1.2} pose={{globe_spin:[0,1.0,0]}}/>
    <Inst o={a.car} p={[3.2,0,3.2]} s={2.2} tint="#e4572e"/><Inst o={a.car} p={[5.4,0,3.2]} s={2.2} tint="#2e86de"/>
    <Inst o={a.tree} p={[7.4,0,3.2]} s={2.0}/>
    <Inst o={a.bld_a} p={[-7.5,0,-3.5]} s={0.5}/><Inst o={a.bld_b} p={[-3.6,0,-3.5]} s={0.5}/><Inst o={a.bld_c} p={[0,0,-3.5]} s={0.5}/><Inst o={a.bld_d} p={[3.6,0,-3.5]} s={0.5}/><Inst o={a.bld_e} p={[7.2,0,-3.5]} s={0.5}/>
  </DStage>}</AbsoluteFill>;
};
