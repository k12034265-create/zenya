// 書き出し前の「作りの検査」。inputProps に lint:true を渡したときだけ動く（本番の書き出しには影響しない）
// 3D：浮いている物／めり込んでいる物／同じ面で重なる板（ちらつき）／半透明どうしの重なり／文字の入った物が画面の外にはみ出す
// 画面の文字：パネルの中で文字がはみ出す・途中で折り返す
// 結果は console に [LINT] から始まる1行の JSON で出す（lint9.mjs が集める）
import React,{useLayoutEffect} from 'react';
import * as THREE from 'three';
import {useThree,useFrame} from '@react-three/fiber';
import {VehicleLint} from './VehicleLint';

const EPS=0.004;
const isSurf=(o:{b:THREE.Box3,flat:number})=>{const z=o.b.getSize(new THREE.Vector3());const a=[z.x,z.y,z.z].sort((p,q)=>q-p);return a[0]*a[1]>2&&a[2]<0.1;}; // 床・壁・天井のような大きい面
const isGhost=(m:THREE.Mesh)=>{const mt=m.material as any;return !!mt&&mt.transparent&&(mt.opacity<0.6||mt.blending===THREE.AdditiveBlending);}; // 光の筋・もや // 4mm より大きい隙間・めり込みを問題にする
type Item={m:THREE.Mesh,b:THREE.Box3,flat:number,desc:string};
const descOf=(m:THREE.Mesh,b:THREE.Box3)=>{const mat=m.material as any;const c=mat?.color?('#'+mat.color.getHexString()):'';const g=(m.geometry as any).type.replace('Geometry','');const ce=b.getCenter(new THREE.Vector3());const sz=b.getSize(new THREE.Vector3());
  return `${m.name||m.userData.name||g} ${c} 中心(${ce.x.toFixed(2)},${ce.y.toFixed(2)},${ce.z.toFixed(2)}) 大きさ(${sz.x.toFixed(2)},${sz.y.toFixed(2)},${sz.z.toFixed(2)})`;};
const overlapXZ=(a:THREE.Box3,b:THREE.Box3,m=0)=>a.min.x<b.max.x-m&&a.max.x>b.min.x+m&&a.min.z<b.max.z-m&&a.max.z>b.min.z+m;
const gap=(a:THREE.Box3,b:THREE.Box3)=>{const dx=Math.max(0,a.min.x-b.max.x,b.min.x-a.max.x),dy=Math.max(0,a.min.y-b.max.y,b.min.y-a.max.y),dz=Math.max(0,a.min.z-b.max.z,b.min.z-a.max.z);return Math.max(dx,dy,dz);};

export const SceneLint:React.FC<{s:number,tag:string}>=({s,tag})=>{const {scene,camera}=useThree();
  useFrame(()=>{
    scene.updateMatrixWorld(true);
    const items:Item[]=[];
    scene.traverse(o=>{const m=o as THREE.Mesh;if(!(m as any).isMesh)return;if(m.userData.shadow)return; // 置いた影（Blob）は黒どうしの重なりで順番が変わっても色が同じなので調べない
    let vis=true;let p:THREE.Object3D|null=m;while(p){if(!p.visible){vis=false;break;}p=p.parent;}if(!vis)return;
      if(m.userData.lintSkip)return;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();const b=m.geometry.boundingBox!.clone().applyMatrix4(m.matrixWorld);if(b.isEmpty())return;
      const sz=b.getSize(new THREE.Vector3());const d=[sz.x,sz.y,sz.z].sort((p,q)=>q-p);if(d[0]>9&&d[1]>3)return; // 床・壁・天井は対象外（長い電線などは調べる）
      const flat=sz.x<0.002?0:sz.y<0.002?1:sz.z<0.002?2:-1;items.push({m,b,flat,desc:descOf(m,b)});});
    const out:any[]=[];
    // 1) 浮いている：どこにも触れていない物（壁にも床にも、ほかの物にも）
    const big:THREE.Box3[]=[];scene.traverse(o=>{const m=o as THREE.Mesh;if(!(m as any).isMesh||!m.visible)return;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();const b=m.geometry.boundingBox!.clone().applyMatrix4(m.matrixWorld);const sz=b.getSize(new THREE.Vector3());const d=[sz.x,sz.y,sz.z].sort((p,q)=>q-p);if(d[0]>9&&d[1]>3)big.push(b);});
    // 床・壁・天井から、触れている物をたどって行けない物のかたまり＝浮いている（物どうしでくっついているだけでもだめ）
    const lim=(it:Item,o:Item)=>{const te=it.flat>=0||o.flat>=0?0.012:EPS;return isSurf(o)||isSurf(it)?Math.max(te,0.03):te;};
    const ok=new Set<Item>();const q:Item[]=[];
    const fl=(o:THREE.Object3D|null):boolean=>!!o&&(!!o.userData.float||fl(o.parent));
    const wk=(o:THREE.Object3D|null):number=>!o?0:(o.userData.person&&o.userData.walk?o.getWorldScale(new THREE.Vector3()).y:wk(o.parent)); // 歩いている人は、上げた足が床から離れるのを浮きにしない
    for(const it of items){if(fl(it.m)||it.b.min.y<EPS+0.1*wk(it.m)||big.some(w=>gap(it.b,w)<=0.03)){ok.add(it);q.push(it);}}
    while(q.length){const c=q.pop()!;for(const o of items){if(ok.has(o))continue;if(gap(c.b,o.b)<=lim(c,o)){ok.add(o);q.push(o);}}}
    const left=items.filter(it=>!ok.has(it));const done=new Set<Item>();
    for(const it of left){if(done.has(it))continue;const grp=[it];done.add(it);for(let i=0;i<grp.length;i++)for(const o of left)if(!done.has(o)&&gap(grp[i].b,o.b)<=lim(grp[i],o)){done.add(o);grp.push(o);}
      const low=grp.reduce((p,c)=>c.b.min.y<p.b.min.y?c:p);out.push({k:'浮き',d:low.desc+(grp.length>1?` ほか${grp.length-1}個のかたまり`:'')});}
    // 2) めり込み：上に置かれた物の底が、下の物の上面より下に沈んでいる（中身が下の物の外側に大きく出ている時だけ）
    for(const a of items){if(a.flat>=0||a.m.userData.allowSink||isGhost(a.m))continue;for(const b of items){if(a===b||b.flat>=0||b.m.userData.allowSink||isGhost(b.m))continue;
      // 細い柱が下から物に刺さっている（ポールの上のカメラなど）は取り付け
      if(b.b.max.x-b.b.min.x<0.12&&b.b.max.z-b.b.min.z<0.12&&b.b.min.x>=a.b.min.x&&b.b.max.x<=a.b.max.x&&b.b.min.z>=a.b.min.z&&b.b.max.z<=a.b.max.z)continue;
      const sink=b.b.max.y-a.b.min.y;const ah=a.b.max.y-a.b.min.y;
      if(sink>EPS*2&&sink<ah*0.5&&a.b.min.y>b.b.min.y+0.01&&a.b.max.y>b.b.max.y+0.02&&overlapXZ(a.b,b.b,0.01)){
        // 机の脚と天板のような「部品どうし」は同じ親の中なら許す
        if(a.m.parent===b.m.parent&&a.m.parent!==scene&&a.m.userData.part!==false)continue;
        out.push({k:'めり込み',d:`${a.desc} が ${b.desc} に ${(sink*100).toFixed(1)}cm 沈む`});}}}
    // 3) ちらつき：向きが同じ板（またはその面）が 2mm 以内の距離で重なっている
    for(let i=0;i<items.length;i++){const a=items[i];if(a.flat<0)continue;for(let j=i+1;j<items.length;j++){const b=items[j];
      if(b.flat<0&&(isSurf(a)||(b.m.geometry as any).type!=='BoxGeometry'))continue; // 丸い物（ペン・円柱）の接点はちらつかない // 床・壁と、そこに置いた箱の底・背中は見えないので問題にしない
      const ax=['x','y','z'][a.flat] as 'x'|'y'|'z';const bmin=b.b.min[ax],bmax=b.b.max[ax],av=a.b.min[ax];
      if(b.flat>=0&&b.flat!==a.flat)continue; // 直角に交わる板どうしはちらつかない
      if(a.flat===1&&b.flat<0&&Math.abs(b.b.min.y-av)<0.0015)continue; // 床の模様（横断歩道・砂など）の上に置いた箱の底は上から見えないのでちらつかない
      {const ca=(a.m.material as any)?.color,cb=(b.m.material as any)?.color,ta=(a.m.material as any)?.transparent,tb=(b.m.material as any)?.transparent;if(ca&&cb&&!ta&&!tb&&Math.abs(ca.r-cb.r)+Math.abs(ca.g-cb.g)+Math.abs(ca.b-cb.b)<0.06&&!(a.m.material as any).map&&!(b.m.material as any).map)continue;} // 同じ色の不透明な板どうしは入れ替わっても見た目が変わらない
      const near=b.flat===a.flat?Math.abs(b.b.min[ax]-av)<0.003:(Math.abs(bmin-av)<0.0015||Math.abs(bmax-av)<0.0015);if(!near)continue;
      const o2=['x','y','z'].filter(k=>k!==ax) as ('x'|'y'|'z')[];if(o2.every(k=>a.b.min[k]<b.b.max[k]-0.005&&a.b.max[k]>b.b.min[k]+0.005))out.push({k:'ちらつき',d:`${a.desc} と ${b.desc} が同じ面で重なる`});}}
    // 4) 半透明どうしの重なり（並び順が毎コマ入れ替わってちらつく）
    const tr=items.filter(it=>{const mt=it.m.material as any;return mt&&mt.transparent&&mt.opacity<0.999&&mt.opacity>0.01;});
    for(let i=0;i<tr.length;i++)for(let j=i+1;j<tr.length;j++)if(tr[i].b.intersectsBox(tr[j].b))out.push({k:'半透明の重なり',d:`${tr[i].desc} と ${tr[j].desc}`});
    // 5) 文字の入った物（userData.text）が画面の安全枠（外側5%）からはみ出す
    for(const it of items){if(!it.m.userData.text)continue;const c=[it.b.min,it.b.max];let inside=0,out5=0,front=0;
      for(let k=0;k<8;k++){const v=new THREE.Vector3(c[k&1].x,c[(k>>1)&1].y,c[(k>>2)&1].z).project(camera);if(v.z<1)front++;if(Math.abs(v.x)<=1&&Math.abs(v.y)<=1)inside++;if(Math.abs(v.x)>0.9||Math.abs(v.y)>0.9)out5++;}
      if(front===8&&inside>0&&out5>0)out.push({k:'文字が画面端',d:it.desc});}
    // 6) 人（userData.person）：向きと位置を [MOT] で出す（check_geom.mjs が2コマの差から進行方向を出す）／体の芯が他の物に食い込む量
    {const ps:THREE.Object3D[]=[];scene.traverse(o=>{if(!o.userData.person)return;let v=true,p:THREE.Object3D|null=o;while(p){if(!p.visible){v=false;break;}p=p.parent;}if(v)ps.push(o);});
      const mot:any[]=[],pen:any[]=[];
      const nameOf=(m:THREE.Object3D)=>{let p:THREE.Object3D|null=m;while(p){if(p.name||p.userData.name)return p.name||p.userData.name;p=p.parent;}return '';};
      ps.forEach((o,i)=>{const wp=new THREE.Vector3(),wq=new THREE.Quaternion(),ws=new THREE.Vector3();o.matrixWorld.decompose(wp,wq,ws);const sc=ws.y;
        const fw=new THREE.Vector3(0,0,1).applyQuaternion(wq);
        const c=new THREE.Vector3(wp.x,wp.y+0.35*sc,wp.z).project(camera);const inView=c.z<1&&Math.abs(c.x)<1.15&&Math.abs(c.y)<1.15;
        mot.push({i,p:[+wp.x.toFixed(3),+wp.y.toFixed(3),+wp.z.toFixed(3)],f:[+fw.x.toFixed(3),+fw.z.toFixed(3)],walk:+(o.userData.walk||0).toFixed(3),inView});
        if(!inView)return;
        const hx=0.09*sc,core=new THREE.Box3(new THREE.Vector3(wp.x-hx,wp.y+0.1*sc,wp.z-hx),new THREE.Vector3(wp.x+hx,wp.y+0.6*sc,wp.z+hx));
        const mine=new Set<THREE.Object3D>();o.traverse(q=>mine.add(q));
        scene.traverse(q=>{const m=q as THREE.Mesh;if(!(m as any).isMesh||mine.has(m)||m.userData.shadow||m.userData.lintSkip||isGhost(m))return;
          let v=true,p:THREE.Object3D|null=m;while(p){if(!p.visible||p.userData.lintSkip){v=false;break;}p=p.parent;}if(!v)return;
          if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();const b=m.geometry.boundingBox!.clone().applyMatrix4(m.matrixWorld);if(b.isEmpty())return;
          const z=b.getSize(new THREE.Vector3());const d=[z.x,z.y,z.z].sort((p,q)=>q-p);if((d[0]>9&&d[1]>3)||d[2]<0.003)return; // 床・壁・紙のように薄い面は対象外
          const dx=Math.min(core.max.x,b.max.x)-Math.max(core.min.x,b.min.x),dy=Math.min(core.max.y,b.max.y)-Math.max(core.min.y,b.min.y),dz=Math.min(core.max.z,b.max.z)-Math.max(core.min.z,b.min.z);
          const th=0.04*sc;if(dx>th&&dy>th&&dz>th)pen.push({i,who:'人'+i,with:descOf(m,b),part:nameOf(m),depth:[+dx.toFixed(2),+dy.toFixed(2),+dz.toFixed(2)]});});});
      if(mot.length)console.log('[MOT]'+JSON.stringify({tag,s:+s.toFixed(2),mot,pen}));}
    if(out.length)console.log('[LINT]'+JSON.stringify({tag,s:+s.toFixed(2),n:items.length,items:out}));
  },1);
  return <VehicleLint s={s} tag={tag}/>;}; // 車の向き（[VEH]）も同じ場面で出す。check_vehicles.mjs が読む

// 画面に重ねる文字：はみ出し・途中の折り返しを調べる
export const HtmlLint:React.FC<{s:number,tag:string}>=({s,tag})=>{useLayoutEffect(()=>{const out:any[]=[];const W=window.innerWidth,H=window.innerHeight;
  document.body.querySelectorAll('div,span,b').forEach(c=>{const e=c as HTMLElement;if([...e.childNodes].every(n=>n.nodeType!==3||!(n.textContent||'').trim()))return;const t=(e.textContent||'').trim();
    let op=1;for(let q:HTMLElement|null=e;q;q=q.parentElement){op*=parseFloat(getComputedStyle(q).opacity);if(getComputedStyle(q).display==='none')op=0;}if(op<0.05)return;
    const range=document.createRange();range.selectNodeContents(e);const rs=[...range.getClientRects()].filter(r=>r.width>0);if(!rs.length)return;
    const fs=parseFloat(getComputedStyle(e).fontSize);const lines:number[]=[];for(const r of rs){const cy=r.bottom;if(!lines.some(l=>Math.abs(l-cy)<fs*0.6))lines.push(cy);}
    if(lines.length>1){const lastTop=Math.max(...lines);const lastW=rs.filter(r=>Math.abs(r.bottom-lastTop)<fs*0.6).reduce((a,r)=>a+r.width,0);if(lastW<fs*2.6)out.push({k:'1〜2文字だけ折り返し',d:t.slice(-12)});}
    const fit=parseFloat(e.closest('[data-fit]')?.getAttribute('data-fit')||'1');if(fit<0.85)out.push({k:'自動で大きく縮めた（文を短くする）',d:t.slice(0,20)+' ×'+fit});
    for(const r of rs){if(r.right>W*0.985||r.left<W*0.015||r.bottom>H*0.995){out.push({k:'文字が画面端',d:t.slice(0,20)});break;}}});
  if(out.length)console.log('[LINT]'+JSON.stringify({tag,s:+s.toFixed(2),items:out}));});
  return null;};
