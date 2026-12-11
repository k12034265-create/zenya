// 無料3Dサイト（Free Game 3D Assets・CC0 1.0）の町の部品。クレジット不要・商用OK（規約は 3d.freegameui.net/terms）。
// 使う前に: node tools/fetch_fg3d.mjs（public/glb/fg/ に取ってくる。git には入れない）
// 目録の対応は rules/05 の「無料3Dサイトの部品」。GLBの中は1ファイルに複数の型が入るので、名前の頭で選ぶ。
// 大きさは実寸（1単位＝1m）。人（Person2）は s=2.6 で約1.7m。at は底の中心、正面は +z（車は +x）。
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {useGlb} from './GlbLib';

export const FG_MODELS={
  convenience:'fg/convenience',taxi:'fg/taxi',kei_car:'fg/kei_car',vending:'fg/vending',
  utility_pole:'fg/utility_pole',street_tree:'fg/street_tree',bus_stop:'fg/bus_stop',clinic_shop:'fg/clinic_shop',
} as const;
export const useFg=()=>useGlb(Object.values(FG_MODELS));

// GLBの子のうち、名前の頭が prefix のものだけを取り出し、底の中心を原点にそろえる（LOD は外す）
const pick=(scene:THREE.Object3D|undefined,prefix:string[],skip=/_LOD[12]/)=>{
  if(!scene)return null;const g=new THREE.Group();
  scene.children.forEach(ch=>{const n=ch.name||'';if(prefix.some(p=>n.startsWith(p))&&!skip.test(n))g.add(ch.clone(true));});
  const b=new THREE.Box3().setFromObject(g);const c=b.getCenter(new THREE.Vector3());
  g.position.set(-c.x,-b.min.y,-c.z);const w=new THREE.Group();w.add(g);return w;};

type P={at?:number[],rotY?:number,s?:number};
const Put:React.FC<P&{o:THREE.Object3D|null}>=({o,at=[0,0,0],rotY=0,s=1})=>o?<primitive object={o} position={at as any} rotation={[0,rotY,0]} scale={s}/>:null;

export const useFgParts=(g:Record<string,THREE.Object3D>|null)=>useMemo(()=>g?({
  convenience:pick(g[FG_MODELS.convenience],['CVS_','CVT_']),
  taxi:pick(g[FG_MODELS.taxi],['SD_','AN_']),
  keiBody:pick(g[FG_MODELS.kei_car],['KCA_']),
  vendingRed:pick(g[FG_MODELS.vending],['VMR_']),
  pole:pick(g[FG_MODELS.utility_pole],['UtilityPole']),
  tree:pick(g[FG_MODELS.street_tree],['TGK_','TDW_']),
  busStop:pick(g[FG_MODELS.bus_stop],['POLE_']),
  clinic:pick(g[FG_MODELS.clinic_shop],['CL_']),
}):null,[g]);
export type FgParts=NonNullable<ReturnType<typeof useFgParts>>;

// 1つずつ置く部品（呼ぶ側で useFg → useFgParts した結果を渡す）
export const FgConvenience:React.FC<P&{parts:FgParts}>=({parts,...p})=><Put o={parts.convenience} {...p}/>;
export const FgTaxi:React.FC<P&{parts:FgParts}>=({parts,...p})=><Put o={parts.taxi} {...p}/>;
export const FgKeiCar:React.FC<P&{parts:FgParts}>=({parts,...p})=><Put o={parts.keiBody} {...p}/>;
export const FgVending:React.FC<P&{parts:FgParts}>=({parts,...p})=><Put o={parts.vendingRed} {...p}/>;
export const FgUtilityPole:React.FC<P&{parts:FgParts}>=({parts,...p})=><Put o={parts.pole} {...p}/>;
export const FgStreetTree:React.FC<P&{parts:FgParts}>=({parts,...p})=><Put o={parts.tree} {...p}/>;
export const FgBusStop:React.FC<P&{parts:FgParts}>=({parts,...p})=><Put o={parts.busStop} {...p}/>;
export const FgClinic:React.FC<P&{parts:FgParts}>=({parts,...p})=><Put o={parts.clinic} {...p}/>;
