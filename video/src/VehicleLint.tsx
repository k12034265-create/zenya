// 車・トラック・バスの向き検査。inputProps に lint:true を渡したときだけ使う（<VehicleLint s={t} tag="場面名"/> を ThreeCanvas の中に置く）
// 車の部品（TownKit の Car/Truck/Bus）は、前がローカルの +x。userData.vehicle を持つ。
// 毎コマ、各車の「前の向き（ワールド）」と位置を console に [VEH] で出す。check_vehicles.mjs が2コマ分を比べて、進む向きと前のずれを見つける
import React from 'react';
import * as THREE from 'three';
import {useThree,useFrame} from '@react-three/fiber';

export const VehicleLint:React.FC<{s:number,tag:string}>=({s,tag})=>{const {scene,camera}=useThree();
  useFrame(()=>{
    scene.updateMatrixWorld(true);
    const out:any[]=[];const cam=camera as THREE.PerspectiveCamera;
    scene.traverse(o=>{if(!o.userData.vehicle)return;
      let vis=true;let p:THREE.Object3D|null=o;while(p){if(!p.visible){vis=false;break;}p=p.parent;}if(!vis)return;
      const pos=new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
      const fwd=new THREE.Vector3(1,0,0).transformDirection(o.matrixWorld);
      const ndc=pos.clone().project(cam);const inView=Math.abs(ndc.x)<1.05&&Math.abs(ndc.y)<1.05&&ndc.z<1;
      out.push({k:o.userData.vehicle,p:[+pos.x.toFixed(3),+pos.y.toFixed(3),+pos.z.toFixed(3)],f:[+fwd.x.toFixed(3),+fwd.z.toFixed(3)],inView});});
    console.log('[VEH]'+JSON.stringify({s:+s.toFixed(3),tag,veh:out}));
  });
  return null;};
