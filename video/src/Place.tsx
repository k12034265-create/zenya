// 3Dの置き方の決まり：高さを手で書かない。台の上面の高さに、物の底をそろえて置く
import React,{useLayoutEffect,useRef} from 'react';
import * as THREE from 'three';

// 机の天板の厚み。Table の上面＝脚の高さ h ＋ 天板の半分
export const TABLE_THICK=0.05;
export const tableTop=(h=0.74)=>h+TABLE_THICK/2;

// 中身のいちばん下を測って、底が y=0（＝置いた所の上面）に来るように下げる。
// 最初のコマで1回だけ測る（中のふたが開くなどの動きで物全体が上下しないように）
const tmp=new THREE.Box3();
export const Sit:React.FC<{children:any,gap?:number}>=({children,gap=0})=>{const g=useRef<THREE.Group>(null);const done=useRef(false);
  useLayoutEffect(()=>{const o=g.current;if(!o||done.current)return;o.position.y=0;o.updateWorldMatrix(true,true);
    const inv=new THREE.Matrix4().copy(o.parent!.matrixWorld).invert();const b=new THREE.Box3();
    o.traverse(c=>{const m=c as THREE.Mesh;if(!(m as any).isMesh)return;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
      tmp.copy(m.geometry.boundingBox!).applyMatrix4(m.matrixWorld).applyMatrix4(inv);b.union(tmp);});
    if(!b.isEmpty()){o.position.y=-b.min.y+gap;done.current=true;}});
  return <group ref={g}>{children}</group>;};
