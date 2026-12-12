// 無料（CC0）の3Dモデルを読み込んで使う部品。モデルは public/cc0/*.glb（Quaternius の CC0 パックを Blender で glb に変換）。
// 時間はすべて useCurrentFrame から（useFrame は使わない）。人の動き（歩く・待つ・手を上げる）はモデルについている動きを、コマ数で決めた時刻に合わせて出す。
import React,{useMemo,useState,useEffect} from 'react';
import {staticFile,delayRender,continueRender,useCurrentFrame,useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import {Shade} from './SoftKit';

type Loaded={scene:THREE.Group,anims:THREE.AnimationClip[],box:THREE.Box3};
const cache=new Map<string,Promise<Loaded>>();
const load=(name:string)=>{
  if(!cache.has(name))cache.set(name,new Promise<Loaded>((res,rej)=>new GLTFLoader().load(staticFile('cc0/'+name+'.glb'),g=>{
    g.scene.updateMatrixWorld(true);
    const box=new THREE.Box3().setFromObject(g.scene,true);
    g.scene.traverse((o:any)=>{if(o.isMesh){o.frustumCulled=false;const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach((m:any)=>{m.metalness=0;m.roughness=Math.max(0.75,m.roughness??1);m.opacity=1;m.transparent=false;m.alphaTest=0;});}});
    res({scene:g.scene,anims:g.animations,box});},undefined,rej)));
  return cache.get(name)!;};
const useGlb=(name:string)=>{
  const [d,setD]=useState<Loaded|null>(null);
  const [h]=useState(()=>delayRender('cc0 '+name,{timeoutInMilliseconds:120000}));
  useEffect(()=>{load(name).then(x=>{setD(x);continueRender(h);});},[name]);
  return d;};

// 置くだけの物（建物・木・道・街灯・車）。底を地面(y=0)に、真ん中を at に合わせ、高さ h（または幅 w）に合わせて大きさをそろえる。
const texCache=new Map<string,THREE.Texture>();
const tex=(file:string)=>{if(!texCache.has(file)){const h=delayRender('tex '+file);const t=new THREE.TextureLoader().load(staticFile('cc0/'+(file.includes('/')?file:'tex/'+file)),()=>continueRender(h));t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;texCache.set(file,t);}return texCache.get(file)!;};
export const Model:React.FC<{name:string,at?:number[],rotY?:number,h?:number,w?:number,s?:number,shade?:boolean,colors?:Record<string,string>,map?:string,floor?:boolean}>=({name,at=[0,0,0],rotY=0,h,w,s,shade=true,colors,map,floor=false})=>{
  const d=useGlb(name);const ck=JSON.stringify(colors||{})+(map||'')+floor;
  const obj=useMemo(()=>{if(!d)return null;const c=d.scene.clone(true);
    if(colors||map)c.traverse((o:any)=>{if(o.isMesh){const one=(m:any)=>{m=m.clone();const col=colors?.[m.name]??colors?.['*'];if(col)m.color=new THREE.Color(col);if(map){m.map=tex(map);m.color=new THREE.Color('#ffffff');}return m;};o.material=Array.isArray(o.material)?o.material.map(one):one(o.material);}});
    if(floor)c.traverse((o:any)=>{if(o.isMesh)o.userData.allowSink=true;});return c;},[d,ck]);
  if(!d||!obj)return null;
  const sz=d.box.getSize(new THREE.Vector3());const cx=(d.box.min.x+d.box.max.x)/2,cz=(d.box.min.z+d.box.max.z)/2;
  const k=s??(h?h/sz.y:w?w/Math.max(sz.x,sz.z):1);
  // floor: 道のタイル（歩道と車道が1つの部品で、箱で測ると車輪が「沈む」と誤検出される床）だけに使う。上に立つ物の支えとしては検査に残す
  return <group position={at as any} rotation={[0,rotY,0]}>
    {shade&&<Shade w={sz.x*k*0.95} d={sz.z*k*0.95} at={[0,0,0]} h={sz.y*k*0.2} o={0.28}/>}
    <group scale={k}><primitive object={obj} position={[-cx,-d.box.min.y,-cz]}/></group>
  </group>;};

// 動く人。act=動きの名前（Walk, Idle, Victory, PickUp, SitDown など）。t0 で動きの始まりをずらす（同じ動きがそろわないように）。
export const SKIN=['#f2cfb3','#e0b08c','#c98f68','#f6dcc6'];
// animFrom: 動きが別ファイルのとき（Kenney の主人公モデル）、その glb の名前。tex: 体に貼る肌・服のテクスチャ（cc0/ からの道）
export const Char:React.FC<{name:string,at?:number[],rotY?:number,h?:number,act?:string,t0?:number,speed?:number,skin?:string,animFrom?:string,tex?:string}>=({name,at=[0,0,0],rotY=0,h=0.72,act='Idle',t0=0,speed=1,skin=SKIN[0],animFrom,tex:texFile})=>{
  const d=useGlb(name);const ad=useGlb(animFrom||name);const f=useCurrentFrame();const {fps}=useVideoConfig();
  const rig=useMemo(()=>{if(!d)return null;const c=SkeletonUtils.clone(d.scene) as THREE.Group;
    c.traverse((o:any)=>{if(o.isMesh){const one=(m:any)=>{if(texFile){m=m.clone();m.map=tex(texFile);m.color=new THREE.Color('#ffffff');return m;}if(m.name!=='Skin')return m;m=m.clone();m.color=new THREE.Color(skin);return m;};o.material=Array.isArray(o.material)?o.material.map(one):one(o.material);}});const mixer=new THREE.AnimationMixer(c);return {c,mixer};},[d,skin,texFile]);
  if(!d||!rig||!ad)return null;
  const pool=ad.anims.length?ad.anims:d.anims;
  const clip=pool.find(a=>a.name.endsWith('|'+act)||a.name===act)||pool.find(a=>a.name.toLowerCase()===act.toLowerCase())||pool[pool.length-1];
  const a=rig.mixer.clipAction(clip);rig.mixer.stopAllAction();a.reset();a.play();
  rig.mixer.setTime(Math.max(0,(f/fps)*speed+t0));
  const sz=d.box.getSize(new THREE.Vector3());const k=h/sz.y;
  return <group position={at as any} rotation={[0,rotY,0]} userData={{person:true,walk:act.startsWith('Walk')?1:0,name:'CC0人 '+name}}>
    <Shade w={0.3} d={0.24} at={[0,0,0]} h={0.5} round o={0.3}/>
    <group scale={k}><primitive object={rig.c} position={[-(d.box.min.x+d.box.max.x)/2,-d.box.min.y,-(d.box.min.z+d.box.max.z)/2]}/></group>
  </group>;};

// 道に沿って歩く人。向き＝進む向き（+z がモデルの前）。
export const CharWalker:React.FC<{name:string,from:number[],to:number[],dur:number,phase?:number,h?:number,skin?:string}>=({name,from,to,dur,phase=0,h=0.72,skin})=>{
  const f=useCurrentFrame();const k=((f/dur)+phase)%1;
  const p=from.map((v,i)=>v+(to[i]-v)*k);const rot=Math.atan2(to[0]-from[0],to[2]-from[2]);
  return <Char name={name} at={p} rotY={rot} h={h} act="Walk" t0={phase*3} skin={skin}/>;};

export const CC0_PEOPLE=['Casual_Male','Casual_Female','Casual2_Male','Casual2_Female','Casual3_Male','Casual3_Female','Suit_Male','Suit_Female','OldClassy_Male','OldClassy_Female','Worker_Female','Doctor_Male_Young'];
