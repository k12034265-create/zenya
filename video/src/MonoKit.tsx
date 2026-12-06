// 2色の図解キット（青みの灰色＋赤）
// 文字をほとんど使わずに「何が起きているか」を見せるための部品。どの回でも使える汎用部品。
// 決まり（rules 11 と同じ）:
//  ・3Dの物は床（y=0）に底をそろえて置く。高さが変わるときは「底から上へ伸びる」だけにする（浮かない・めり込まない）
//  ・赤は意味のある1か所だけ（AI・危険・今・選ばれた1つ）。白は光っている物にだけ使う
//  ・グローは使わないか、ごく弱く（影 8px・不透明度 0.35 まで）
//  ・画面の文字（ラベル）は位置を固定し、出し入れは不透明度だけ。上下に動かさない・揺らさない
//  ・文書は文字を書かずに灰色の線（バー）で描く。強調したい1行だけ赤にする
import React,{useLayoutEffect,useMemo,useRef} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';

// ---------- 色 ----------
export const MONO={
  BG:'#181e28',      // 背景
  FLOOR:'#1d2430',   // 床
  GRID:'#2a3240',    // 床の格子
  OBJ:'#7f8a9c',     // ふつうの物
  OBJ2:'#5f6a7c',    // 一段暗い物
  LIGHT:'#c9d0db',   // 明るい物・済んだもの
  BAR:'#566174',     // 文書の線
  LINE:'#6b7588',    // 枠線
  RED:'#e2483d',     // 意味のある1か所
  WHITE:'#eef1f5',   // 光っている物
};
const SERIF='"Hiragino Mincho ProN","Noto Serif CJK JP","IPAMincho",serif';
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';

const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
export const clamp01=(x:number)=>Math.min(1,Math.max(0,x));
export const ease=(x:number)=>{x=clamp01(x);return x*x*(3-2*x);};
// a秒からb秒にかけて 0→1
export const ramp=(t:number,a:number,b:number)=>ease((t-a)/(b-a));
const mix=(a:string,b:string,k:number)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),clamp01(k)).getHexString();

// ---------- 3D：舞台 ----------
// 暗い床と格子。光は弱いキーライト1つ＋全体の明かり。眩しくしない
export const MonoStage:React.FC<{size?:number,fogNear?:number,fogFar?:number,grid?:boolean,children?:any}>=({size=60,fogNear=12,fogFar=42,grid=true,children})=>{
  return <group>
    <color attach="background" args={[MONO.BG]}/>
    <fog attach="fog" args={[MONO.BG,fogNear,fogFar]}/>
    <hemisphereLight args={['#b9c4d6','#141920',0.9]}/>
    <directionalLight position={[4,9,5]} intensity={1.3}/>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[size,size]}/><meshStandardMaterial color={MONO.FLOOR} roughness={1}/></mesh>
    {/* 格子は床から3mm上（同じ面に重ねない） */}
    {grid&&<gridHelper args={[size,size,MONO.GRID,MONO.GRID]} position={[0,0.003,0]}/>}
    {children}
  </group>;};

// カメラを毎コマ決める（位置と注視点）。ゆっくり動かすのはカメラだけ
export const MonoCam:React.FC<{pos:[number,number,number],look:[number,number,number],fov?:number}>=({pos,look,fov=35})=>{
  const {camera}=useThree();
  useLayoutEffect(()=>{const c=camera as THREE.PerspectiveCamera;c.position.set(...pos);c.fov=fov;c.updateProjectionMatrix();c.lookAt(...look);});
  return null;};

// ---------- 3D：蜂の巣タイル（連鎖・広がり） ----------
// 中心のタイルから赤が外へ広がる。赤くなったタイルは底を床につけたまま上へ少し伸びる
// t: 秒  start: 広がり始め  speed: 1秒に進むタイル数  rings: 何周分のタイルを並べるか
export const HexField:React.FC<{t:number,start?:number,speed?:number,rings?:number,r?:number,h?:number,grow?:number,origin?:[number,number],p?:[number,number,number],maxRing?:number,base?:string}>=
({t,start=0,speed=2.2,rings=7,r=0.5,h=0.14,grow=1.8,origin=[0,0],p=[0,0,0],maxRing=99,base=MONO.OBJ2})=>{
  const ref=useRef<THREE.InstancedMesh>(null);
  const cells=useMemo(()=>{const a:{x:number,z:number,d:number}[]=[];
    for(let q=-rings;q<=rings;q++)for(let s=-rings;s<=rings;s++){const k=-q-s;if(Math.abs(k)>rings)continue;
      const x=r*Math.sqrt(3)*(q+s/2),z=r*1.5*s;
      // 起点からの「タイル何枚分」（六角の距離）
      const oq=origin[0],os=origin[1];const dq=q-oq,ds=s-os;const d=(Math.abs(dq)+Math.abs(ds)+Math.abs(dq+ds))/2;
      a.push({x,z,d});}
    return a;},[rings,r,origin[0],origin[1]]);
  // 底が y=0 になるように形をずらしておく（伸ばしても底は床のまま）
  const geo=useMemo(()=>{const g=new THREE.CylinderGeometry(r*0.93,r*0.93,h,6,1);g.rotateY(Math.PI/6);g.translate(0,h/2,0);return g;},[r,h]);
  const m=useMemo(()=>new THREE.Matrix4(),[]);const col=useMemo(()=>new THREE.Color(),[]);
  const cA=useMemo(()=>new THREE.Color(base),[base]),cR=useMemo(()=>new THREE.Color(MONO.RED),[]),cW=useMemo(()=>new THREE.Color(MONO.LIGHT),[]);
  useLayoutEffect(()=>{const im=ref.current;if(!im)return;const front=(t-start)*speed;
    cells.forEach((c,i)=>{const on=c.d<=maxRing?clamp01(front-c.d):0; // 0→1：赤くなる途中
      const edge=clamp01(1-Math.abs(front-c.d-0.5)*1.6)*(c.d<=maxRing?1:0); // 波の先頭だけ少し明るい
      const sy=1+(grow-1)*ease(on);
      m.makeScale(1,sy,1);m.setPosition(c.x,0,c.z);im.setMatrixAt(i,m);
      col.copy(cA).lerp(cR,ease(on)).lerp(cW,edge*0.35);im.setColorAt(i,col);});
    im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;});
  return <group position={p}><instancedMesh ref={ref} args={[geo,undefined,cells.length]} frustumCulled={false}>
    <meshStandardMaterial color="#ffffff" roughness={0.85} metalness={0}/></instancedMesh></group>;};

// ---------- 3D：並べて1つだけ違う ----------
// 同じ形の物を格子に並べ、pick 番目だけが赤く点く。kind: 'desk'（机とモニター）| 'house'（家）| 'block'（箱）
// onAt: 赤くなる秒  spread: 0より大きいと、pick から周りへ順に赤が移っていく（1秒に何マス）
export const PickRow:React.FC<{t:number,cols?:number,rows?:number,gap?:[number,number],kind?:'desk'|'house'|'block',pick?:number,onAt?:number,spread?:number,p?:[number,number,number]}>=
({t,cols=6,rows=4,gap=[1.5,1.6],kind='desk',pick=9,onAt=1,spread=0,p=[0,0,0]})=>{
  const pr=Math.floor(pick/cols),pc=pick%cols;
  const items=[];
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const i=r*cols+c;
    const d=Math.max(Math.abs(r-pr),Math.abs(c-pc));
    const k=spread>0?ramp(t,onAt+d/spread,onAt+d/spread+0.35):(i===pick?ramp(t,onAt,onAt+0.35):0);
    const x=(c-(cols-1)/2)*gap[0],z=(r-(rows-1)/2)*gap[1];
    items.push(<group key={i} position={[x,0,z]}>{kind==='desk'?<Desk k={k}/>:kind==='house'?<House k={k}/>:<Block k={k}/>}</group>);}
  return <group position={p}>{items}</group>;};

// 机：天板の上面＝DESK_TOP。モニターの台は天板の上面に、画面は台の上に
const DESK_H=0.42,DESK_T=0.04;export const DESK_TOP=DESK_H+DESK_T;
const Desk:React.FC<{k:number}>=({k})=>{const scr=mix(MONO.OBJ2,MONO.RED,k);
  return <group>
    <mesh position={[0,DESK_H+DESK_T/2,0]}><boxGeometry args={[0.9,DESK_T,0.55]}/><meshStandardMaterial color={MONO.OBJ} roughness={0.9}/></mesh>
    {[-0.4,0.4].map(x=><mesh key={x} position={[x,DESK_H/2,0]}><boxGeometry args={[0.05,DESK_H,0.5]}/><meshStandardMaterial color={MONO.OBJ2} roughness={0.9}/></mesh>)}
    {/* モニターの台（天板の上面から） */}
    <mesh position={[0,DESK_TOP+0.06,-0.12]}><boxGeometry args={[0.05,0.12,0.05]}/><meshStandardMaterial color={MONO.OBJ2}/></mesh>
    <mesh position={[0,DESK_TOP+0.12+0.15,-0.12]}><boxGeometry args={[0.5,0.3,0.03]}/><meshStandardMaterial color={MONO.OBJ2} roughness={0.8}/></mesh>
    {/* 画面の面：モニターの前面から3mm手前 */}
    <mesh position={[0,DESK_TOP+0.12+0.15,-0.12+0.015+0.003]}><planeGeometry args={[0.44,0.24]}/><meshStandardMaterial color={scr} emissive={MONO.RED} emissiveIntensity={0.35*k} roughness={0.6}/></mesh>
  </group>;};
const House:React.FC<{k:number}>=({k})=>{const w=mix('#2a3140',MONO.RED,k);
  const roof=useMemo(()=>{const s=new THREE.Shape();s.moveTo(-0.42,0);s.lineTo(0,0.3);s.lineTo(0.42,0);s.lineTo(-0.42,0);const g=new THREE.ExtrudeGeometry(s,{depth:0.62,bevelEnabled:false});g.translate(0,0,-0.31);return g;},[]);
  return <group>
    <mesh position={[0,0.25,0]}><boxGeometry args={[0.7,0.5,0.6]}/><meshStandardMaterial color={MONO.OBJ} roughness={0.9}/></mesh>
    <mesh geometry={roof} position={[0,0.5,0]}><meshStandardMaterial color={MONO.LIGHT} roughness={0.9}/></mesh>
    {/* 窓：壁から3mm手前 */}
    <mesh position={[0,0.27,0.303]}><planeGeometry args={[0.18,0.16]}/><meshStandardMaterial color={w} emissive={MONO.RED} emissiveIntensity={0.4*k}/></mesh>
  </group>;};
const Block:React.FC<{k:number}>=({k})=><mesh position={[0,0.2,0]}><boxGeometry args={[0.6,0.4,0.6]}/><meshStandardMaterial color={mix(MONO.OBJ,MONO.RED,k)} roughness={0.85}/></mesh>;

// ---------- 画面に重ねる部品（2D） ----------
// どれも位置は固定。出し入れは o（不透明度）だけ

// 文書カード：文字の代わりに灰色の線。hi 行だけ赤くなる（hiOn 0→1）
// reveal 0→1 で上の行から順に、左から右へ線が伸びる（上下には動かない）
export const BarDoc:React.FC<{x:number,y:number,w:number,lines?:number,hi?:number,hiOn?:number,reveal?:number,o?:number,icon?:boolean,seed?:number}>=
({x,y,w,lines=7,hi=-1,hiOn=0,reveal=1,o=1,icon=true,seed=1})=>{
  const pad=w*0.07,lh=w*0.06,bh=Math.max(6,w*0.022);const top=icon?w*0.2:pad;const h=top+lines*lh+pad;
  return <div style={{position:'absolute',left:x,top:y,width:w,height:h,opacity:o,background:'rgba(20,25,34,0.94)',border:`2px solid ${MONO.LINE}`,borderRadius:6}}>
    {icon&&<div style={{position:'absolute',left:pad,top:pad,width:w*0.1,height:w*0.1,borderRadius:4,background:MONO.RED}}/>}
    {icon&&<div style={{position:'absolute',left:pad+w*0.14,top:pad+w*0.015,width:w*0.42,height:bh*1.3,borderRadius:bh,background:MONO.LIGHT}}/>}
    {icon&&<div style={{position:'absolute',left:pad+w*0.14,top:pad+w*0.06,width:w*0.25,height:bh,borderRadius:bh,background:MONO.BAR}}/>}
    {Array.from({length:lines},(_,i)=>{const len=(i===lines-1?0.45:0.7+rnd(i*7+seed*13)*0.28)*(w-pad*2);
      const k=clamp01(reveal*lines-i);const isHi=i===hi;const c=isHi?mix(MONO.BAR,MONO.RED,hiOn):MONO.BAR;
      return <div key={i} style={{position:'absolute',left:pad,top:top+i*lh,width:len*ease(k),height:bh,borderRadius:bh,background:c,
        boxShadow:isHi&&hiOn>0?`0 0 8px rgba(226,72,61,${0.35*hiOn})`:'none'}}/>;})}
  </div>;};

// マスの列：済んだマスは明るく、今のマスだけ赤、まだのマスは枠だけ。世代・日数・進み具合
// label は列の上に固定で出す
export const CellRow:React.FC<{x:number,y:number,n:number,done:number,cur?:boolean,size?:number,gap?:number,label?:string,o?:number,cols?:number}>=
({x,y,n,done,cur=true,size=34,gap=10,label,o=1,cols=99})=>{
  const di=Math.floor(done);
  return <div style={{position:'absolute',left:x,top:y,opacity:o}}>
    {label&&<div style={{position:'absolute',left:0,top:-size*0.95,fontFamily:SANS,fontSize:Math.max(30,size*0.62),color:MONO.LIGHT,whiteSpace:'nowrap',letterSpacing:'0.08em'}}>{label}</div>}
    {Array.from({length:n},(_,i)=>{const st=i<di?'done':(i===di&&cur?'cur':'todo');
      return <div key={i} style={{position:'absolute',left:(i%cols)*(size+gap),top:Math.floor(i/cols)*(size+gap),width:size,height:size,boxSizing:'border-box',borderRadius:3,
        background:st==='done'?MONO.LIGHT:st==='cur'?MONO.RED:'transparent',border:st==='todo'?`2px solid ${MONO.LINE}`:'none'}}/>;})}
  </div>;};

// 時間のレール：点線の上に区切り（1週間・1カ月…）。p 0→1 で赤い点が進む。区切りのラベルは固定
export const TimeRail:React.FC<{x:number,y:number,w:number,stops:string[],p:number,o?:number}>=({x,y,w,stops,p,o=1})=>{
  const n=stops.length;const px=w*clamp01(p);
  return <div style={{position:'absolute',left:x,top:y,width:w,height:130,opacity:o}}>
    <svg width={w} height={40} style={{position:'absolute',left:0,top:0,overflow:'visible'}}>
      <line x1={0} y1={20} x2={w} y2={20} stroke={MONO.LINE} strokeWidth={2} strokeDasharray="4 8"/>
      <line x1={0} y1={20} x2={px} y2={20} stroke={MONO.LIGHT} strokeWidth={3}/>
      {stops.map((_,i)=>{const sx=w*i/(n-1);const passed=sx<=px+0.5;return <circle key={i} cx={sx} cy={20} r={9} fill={passed?MONO.LIGHT:MONO.BG} stroke={passed?MONO.LIGHT:MONO.LINE} strokeWidth={2}/>;})}
      <circle cx={px} cy={20} r={11} fill={MONO.RED}/>
    </svg>
    {stops.map((s,i)=>{const sx=w*i/(n-1);const near=Math.abs(sx-px)<w/(n-1)*0.5;
      return <div key={i} style={{position:'absolute',left:sx,top:46,transform:'translateX(-50%)',fontFamily:SANS,fontSize:34,whiteSpace:'nowrap',color:near?MONO.WHITE:MONO.OBJ}}>{s}</div>;})}
  </div>;};

// メーター：v（0→1）で針が回る。limit より右は赤い範囲（limitOn 0→1 で現れる）。ラベルは固定
export const Gauge:React.FC<{cx:number,cy:number,r:number,v:number,limit?:number,limitOn?:number,label?:string,o?:number}>=({cx,cy,r,v,limit=0.7,limitOn=0,label,o=1})=>{
  const A0=-210,A1=30;const ang=(k:number)=>(A0+(A1-A0)*k)*Math.PI/180;
  const pt=(k:number,rr:number)=>[cx+Math.cos(ang(k))*rr,cy+Math.sin(ang(k))*rr];
  const arc=(k0:number,k1:number,rr:number)=>{const [x0,y0]=pt(k0,rr),[x1,y1]=pt(k1,rr);const large=(A1-A0)*(k1-k0)>180?1:0;return `M${x0} ${y0} A${rr} ${rr} 0 ${large} 1 ${x1} ${y1}`;};
  const [nx,ny]=pt(clamp01(v),r*0.82);
  return <div style={{position:'absolute',inset:0,opacity:o}}>
    <svg width="100%" height="100%" style={{position:'absolute',inset:0}}>
      <path d={arc(0,1,r)} stroke={MONO.LINE} strokeWidth={4} fill="none"/>
      {Array.from({length:13},(_,i)=>{const k=i/12;const [a,b]=pt(k,r-6),[c,d]=pt(k,r-(i%3===0?30:18));return <line key={i} x1={a} y1={b} x2={c} y2={d} stroke={MONO.OBJ} strokeWidth={i%3===0?4:2}/>;})}
      <path d={arc(limit,1,r)} stroke={MONO.RED} strokeWidth={10} fill="none" opacity={limitOn}/>
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={MONO.WHITE} strokeWidth={6} strokeLinecap="round"/>
      <circle cx={cx} cy={cy} r={14} fill={MONO.BG} stroke={MONO.WHITE} strokeWidth={4}/>
    </svg>
    {label&&<div style={{position:'absolute',left:cx,top:cy+r*0.42,transform:'translateX(-50%)',fontFamily:SANS,fontSize:32,color:MONO.LIGHT,whiteSpace:'nowrap',letterSpacing:'0.06em'}}>{label}</div>}
  </div>;};

// 章の区切り：黒い画面に小さな文字だけ（例「1カ月目の終わり」）。o で出し入れ
export const ChapterCut:React.FC<{label:string,o:number}>=({label,o})=>
  <div style={{position:'absolute',inset:0,background:'#06080b',opacity:o,display:'flex',alignItems:'center',justifyContent:'center'}}>
    <div style={{fontFamily:SERIF,fontSize:46,color:MONO.WHITE,letterSpacing:'0.2em',whiteSpace:'nowrap'}}>{label}</div>
  </div>;

// 字幕：下中央・白太字・黒フチ（チャンネルの標準）。切り替えはパッと
export const MonoSub:React.FC<{text:string}>=({text})=>
  <div style={{position:'absolute',left:'8%',right:'8%',bottom:'6%',textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#fff',
    WebkitTextStroke:'8px #000',paintOrder:'stroke fill' as any,lineHeight:1.35}}>{text}</div>;
