// 共通アセット置き場（bl/）のglTFを読み込む共通部品。bl/assets.json に目録、bl/README.md に使い方。
import React,{useEffect,useMemo,useState} from 'react';
import {staticFile,delayRender,continueRender} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';

export const useGlb=(names:string[])=>{
  const [a,setA]=useState<Record<string,THREE.Object3D>|null>(null);
  const [h]=useState(()=>delayRender('glb'));
  useEffect(()=>{const L=new GLTFLoader();
    Promise.all(names.map(n=>new Promise<[string,THREE.Object3D]>((res,rej)=>L.load(staticFile(`glb/${n}.glb`),g=>res([n,g.scene]),undefined,rej))))
      .then(r=>{setA(Object.fromEntries(r));continueRender(h);}).catch(e=>{console.error('glb load',e);continueRender(h);});},[]);
  return a;
};
// アセットを1つ置く。tint＝名前が paint の材質の色を変える。pose＝名前つきの子ノードの回転 {arm_l:[x,y,z]} など
export const Inst:React.FC<{o:THREE.Object3D;p?:[number,number,number];ry?:number;rot?:[number,number,number];s?:number;tint?:string;pose?:Record<string,[number,number,number]>;shadow?:boolean}>=({o,p=[0,0,0],ry=0,rot,s=1,tint,pose,shadow=true})=>{
  const c=useMemo(()=>{const k=o.clone(true);k.traverse((m:any)=>{if(m.isMesh){m.castShadow=shadow;m.receiveShadow=shadow;if(m.material){m.material=m.material.clone();if(tint&&m.material.name==='paint')m.material.color=new THREE.Color(tint);}}});return k;},[o,tint,shadow]);
  if(pose)for(const n of Object.keys(pose)){const g=c.getObjectByName(n);if(g)g.rotation.set(pose[n][0],pose[n][1],pose[n][2]);}
  return <primitive object={c} position={p} rotation={rot??[0,ry,0]} scale={s}/>;
};
