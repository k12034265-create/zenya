// 失敗の見本集の検査が本当に見つけるかの自己テスト（2026-12-16）。わざと悪い作りを1つずつ置く。
//   0〜2秒「悪い」：座りの浮き・窓ガラスが壁と同じ面・寝た車輪・暗い札に暗い字・札が主役（アカツキ）にかぶる
//   2〜4秒「良い」：同じ物を正しく置く（検査は何も出さない）
//   全体で同じ舞台が4秒続く（--same 3 で「同じ舞台が長い」が出る）
// 確かめ方: tools/lint_selftest.sh
import React from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill,useCurrentFrame,getInputProps} from 'remotion';
import {SceneLint,HtmlLint} from './SceneLint';
import {Person2} from './Person2';
import {Window} from './RoomKit';
import {AiNet2} from './AiNet2';
const LINT=!!(getInputProps() as any).lint;
export const LINT_TEST_DUR=120;
const Wheel:React.FC<{at:number[],flat:boolean}>=({at,flat})=><mesh position={at as any} rotation={flat?[Math.PI/2,0,0]:[0,0,0]} userData={{wheel:true,allowSink:true}}><torusGeometry args={[0.3,0.04,8,24]}/><meshStandardMaterial color="#2b2e34"/></mesh>;
export const LintSelfTest:React.FC=()=>{const f=useCurrentFrame();const bad=f<60;const s=f/30;
  return <AbsoluteFill style={{background:'#cfe3f2'}}>
    <ThreeCanvas linear width={1920} height={1080} camera={{position:[0,1.6,6],fov:45}} onCreated={({camera})=>camera.lookAt(0,1,0)}>
      <ambientLight intensity={1.2}/><directionalLight position={[3,5,4]} intensity={1.5}/>
      {/* 床と奥の壁（ep01L の ClayPlane と同じく lintSkip の背景） */}
      <mesh rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><planeGeometry args={[10,6]}/><meshStandardMaterial color="#e9dcc6"/></mesh>
      <mesh position={[0,1.6,-2]} userData={{lintSkip:true}}><planeGeometry args={[10,3.2]}/><meshStandardMaterial color="#f3e7d6"/></mesh>
      {/* 窓：悪い＝壁と同じ深さに貼った板（Window 部品は 12/16 から作りで手前に出るので、悪い例は素の板で作る）／良い＝Window */}
      {bad?<mesh position={[-2.2,1.5,-2]}><planeGeometry args={[1.2,1.0]}/><meshStandardMaterial color="#bfe3ff"/></mesh>:<Window at={[-2.2,0,-1.95]} w={1.2} h={1.0} sill={1.0}/>}
      {/* ベッドの台（上面 0.4）と座る人：悪い＝座面 0.5（10cm 浮く）／良い＝0.4 */}
      <mesh position={[0.8,0.2,-0.5]}><boxGeometry args={[1.4,0.4,1.0]}/><meshStandardMaterial color="#9fc3d6"/></mesh>
      <Person2 at={[0.8,0,-0.5]} sit={bad?0.5:0.4}/>
      {/* 車輪：悪い＝寝ている／良い＝立っている */}
      <Wheel at={[2.6,bad?0.04:0.34,0.5]} flat={bad}/>
      {/* 主役 */}
      <AiNet2 f={f} p={[-0.6,1.9,0]} s={0.35}/>
      {LINT&&<SceneLint s={s} tag="3D 自己テストの部屋"/>}
    </ThreeCanvas>
    {/* 札：悪い＝主役に重なる位置で、暗い地に暗い字／良い＝右上で白い字 */}
    <div style={{position:'absolute',left:bad?640:1500,top:bad?120:60,padding:'14px 22px',background:'#2a3140',color:bad?'#3b4456':'#ffffff',fontSize:40,fontWeight:900,borderRadius:10}}>記録 2026年11月</div>
    {LINT&&<HtmlLint s={s} tag="文字"/>}
  </AbsoluteFill>;};
