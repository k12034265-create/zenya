// 書き出し前の「作りの検査」。inputProps に lint:true を渡したときだけ動く（本番の書き出しには影響しない）
// 3D：浮いている物／めり込んでいる物／同じ面で重なる板（ちらつき）／半透明どうしの重なり／文字の入った物が画面の外にはみ出す
// 画面の文字：パネルの中で文字がはみ出す・途中で折り返す
// 結果は console に [LINT] から始まる1行の JSON で出す（lint9.mjs が集める）
import React,{useLayoutEffect} from 'react';
import * as THREE from 'three';
import {useThree,useFrame} from '@react-three/fiber';

const EPS=0.004; // 4mm より大きい隙間・めり込みを問題にする
type Item={m:THREE.Mesh,b:THREE.Box3,flat:number,desc:string};
const descOf=(m:THREE.Mesh,b:THREE.Box3)=>{const mat=m.material as any;const c=mat?.color?('#'+mat.color.getHexString()):'';const g=(m.geometry as any).type.replace('Geometry','');const ce=b.getCenter(new THREE.Vector3());const sz=b.getSize(new THREE.Vector3());
  return `${m.name||m.userData.name||g} ${c} 中心(${ce.x.toFixed(2)},${ce.y.toFixed(2)},${ce.z.toFixed(2)}) 大きさ(${sz.x.toFixed(2)},${sz.y.toFixed(2)},${sz.z.toFixed(2)})`;};
const overlapXZ=(a:THREE.Box3,b:THREE.Box3,m=0)=>a.min.x<b.max.x-m&&a.max.x>b.min.x+m&&a.min.z<b.max.z-m&&a.max.z>b.min.z+m;
const gap=(a:THREE.Box3,b:THREE.Box3)=>{const dx=Math.max(0,a.min.x-b.max.x,b.min.x-a.max.x),dy=Math.max(0,a.min.y-b.max.y,b.min.y-a.max.y),dz=Math.max(0,a.min.z-b.max.z,b.min.z-a.max.z);return Math.max(dx,dy,dz);};

export const SceneLint:React.FC<{s:number,tag:string}>=({s,tag})=>{const {scene,camera}=useThree();
  useFrame(()=>{
    scene.updateMatrixWorld(true);
    const items:Item[]=[];
    scene.traverse(o=>{const m=o as THREE.Mesh;if(!(m as any).isMesh)return;let vis=true;let p:THREE.Object3D|null=m;while(p){if(!p.visible){vis=false;break;}p=p.parent;}if(!vis)return;
      if(m.userData.lintSkip)return;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();const b=m.geometry.boundingBox!.clone().applyMatrix4(m.matrixWorld);if(b.isEmpty())return;
      const sz=b.getSize(new THREE.Vector3());if(Math.max(sz.x,sz.y,sz.z)>9)return; // 床・壁・天井は対象外
      const flat=sz.x<0.002?0:sz.y<0.002?1:sz.z<0.002?2:-1;items.push({m,b,flat,desc:descOf(m,b)});});
    const out:any[]=[];
    // 1) 浮いている：どこにも触れていない物（壁にも床にも、ほかの物にも）
    const big:THREE.Box3[]=[];scene.traverse(o=>{const m=o as THREE.Mesh;if(!(m as any).isMesh||!m.visible)return;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();const b=m.geometry.boundingBox!.clone().applyMatrix4(m.matrixWorld);const sz=b.getSize(new THREE.Vector3());if(Math.max(sz.x,sz.y,sz.z)>9)big.push(b);});
    for(const it of items){if(it.m.userData.float)continue;if(it.b.min.y<EPS)continue;
      let touch=false;for(const o of items){if(o===it)continue;if(gap(it.b,o.b)<=EPS){touch=true;break;}}if(!touch)for(const w of big){if(gap(it.b,w)<=EPS){touch=true;break;}}
      if(!touch)out.push({k:'浮き',d:it.desc});}
    // 2) めり込み：上に置かれた物の底が、下の物の上面より下に沈んでいる（中身が下の物の外側に大きく出ている時だけ）
    for(const a of items){if(a.flat>=0||a.m.userData.allowSink)continue;for(const b of items){if(a===b||b.flat>=0||b.m.userData.allowSink)continue;
      const sink=b.b.max.y-a.b.min.y;const ah=a.b.max.y-a.b.min.y;
      if(sink>EPS*2&&sink<ah*0.5&&a.b.min.y>b.b.min.y+0.01&&a.b.max.y>b.b.max.y+0.02&&overlapXZ(a.b,b.b,0.01)){
        // 机の脚と天板のような「部品どうし」は同じ親の中なら許す
        if(a.m.parent===b.m.parent&&a.m.parent!==scene&&a.m.userData.part!==false)continue;
        out.push({k:'めり込み',d:`${a.desc} が ${b.desc} に ${(sink*100).toFixed(1)}cm 沈む`});}}}
    // 3) ちらつき：向きが同じ板（またはその面）が 2mm 以内の距離で重なっている
    for(let i=0;i<items.length;i++){const a=items[i];if(a.flat<0)continue;for(let j=i+1;j<items.length;j++){const b=items[j];
      const ax=['x','y','z'][a.flat] as 'x'|'y'|'z';const bmin=b.b.min[ax],bmax=b.b.max[ax],av=a.b.min[ax];
      const near=b.flat===a.flat?Math.abs(b.b.min[ax]-av)<0.002:(Math.abs(bmin-av)<0.0015||Math.abs(bmax-av)<0.0015);if(!near)continue;
      const o2=['x','y','z'].filter(k=>k!==ax) as ('x'|'y'|'z')[];if(o2.every(k=>a.b.min[k]<b.b.max[k]-0.005&&a.b.max[k]>b.b.min[k]+0.005))out.push({k:'ちらつき',d:`${a.desc} と ${b.desc} が同じ面で重なる`});}}
    // 4) 半透明どうしの重なり（並び順が毎コマ入れ替わってちらつく）
    const tr=items.filter(it=>{const mt=it.m.material as any;return mt&&mt.transparent&&mt.opacity<0.999&&mt.opacity>0.01;});
    for(let i=0;i<tr.length;i++)for(let j=i+1;j<tr.length;j++)if(tr[i].b.intersectsBox(tr[j].b))out.push({k:'半透明の重なり',d:`${tr[i].desc} と ${tr[j].desc}`});
    // 5) 文字の入った物（userData.text）が画面の安全枠（外側5%）からはみ出す
    for(const it of items){if(!it.m.userData.text)continue;const c=[it.b.min,it.b.max];let inside=0,out5=0,front=0;
      for(let k=0;k<8;k++){const v=new THREE.Vector3(c[k&1].x,c[(k>>1)&1].y,c[(k>>2)&1].z).project(camera);if(v.z<1)front++;if(Math.abs(v.x)<=1&&Math.abs(v.y)<=1)inside++;if(Math.abs(v.x)>0.9||Math.abs(v.y)>0.9)out5++;}
      if(front===8&&inside>0&&out5>0)out.push({k:'文字が画面端',d:it.desc});}
    if(out.length)console.log('[LINT]'+JSON.stringify({tag,s:+s.toFixed(2),items:out}));
  },1);
  return null;};

// 画面に重ねる文字：はみ出し・途中の折り返しを調べる
export const HtmlLint:React.FC<{s:number,tag:string}>=({s,tag})=>{useLayoutEffect(()=>{const out:any[]=[];const W=window.innerWidth,H=window.innerHeight;
  document.body.querySelectorAll('div,span,b').forEach(c=>{const e=c as HTMLElement;if([...e.childNodes].every(n=>n.nodeType!==3||!(n.textContent||'').trim()))return;const t=(e.textContent||'').trim();
    const op=parseFloat(getComputedStyle(e).opacity);if(op===0)return;
    const range=document.createRange();range.selectNodeContents(e);const rs=[...range.getClientRects()].filter(r=>r.width>0);if(!rs.length)return;
    const lines=[...new Set(rs.map(r=>Math.round(r.top)))];
    if(lines.length>1){const lastTop=Math.max(...lines);const lastW=rs.filter(r=>Math.round(r.top)===lastTop).reduce((a,r)=>a+r.width,0);const fs=parseFloat(getComputedStyle(e).fontSize);if(lastW<fs*2.6)out.push({k:'1〜2文字だけ折り返し',d:t.slice(-12)});}
    for(const r of rs){if(r.right>W*0.985||r.left<W*0.015||r.bottom>H*0.995){out.push({k:'文字が画面端',d:t.slice(0,20)});break;}}});
  if(out.length)console.log('[LINT]'+JSON.stringify({tag,s:+s.toFixed(2),items:out}));});
  return null;};
