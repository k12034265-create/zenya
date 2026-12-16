// ep33：持ち主のいないAIは、2030年に誰が止めるのか。ep34 の型（lines.ts＋timeline.json だけで全編を組む）。
// 気持ちの狙い：「AIが勝手なことをしても会社が止めるでしょ」→ 止めるスイッチが1つずつ人の手から離れていくのに静かにぞっと → 「自分のAIの止めるボタンは自分でも握っておこう」。
// 調子：明るい箱庭のまま、静かで知的。見立ては「止める部屋」1つ（壁に4つのブレーカー：持ち主・会社・国・？）。章が進むと窓の光が昼→夕→夜→朝。
// 効果音は2種類（ブレーカーのカチッ・紙の札）だけ、無音2か所。
import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,Composition,getInputProps,interpolate,Easing} from 'remotion';
import T from './timeline.json';
import {LINES,CH_NAMES,DATES,Line,Ov} from './lines';
import * as THREE from 'three';
import {Diorama,dioById} from '../dio/Dioramas';
import {DioStage} from '../dio/DioStage';
import {Person2} from '../Person2';
import {NetBall} from '../hyb/World3D';
import {DesktopPC} from '../InfraKit';
import {RoomShell,Window,Desk,OfficeChair,Bookshelf,PaperStack,Mug,Plant,WallClock,DeskLamp,DESK_TOP} from '../RoomKit';
import {Sub,DateTag} from '../FactKit';
import {TextRoot} from '../TextFit';
import {HtmlLint} from '../SceneLint';

export const LINT=!!(getInputProps() as any).lint;
export const FPS=30;
const TL:any=T;
export const EP33_DUR=Math.ceil((TL.total+2.2)*FPS);
const LN:{n:number,start:number,dur:number,text:string}[]=TL.lines;
const S=(i:number)=>Math.round(LN[i].start*FPS);
const ez=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.inOut(Easing.cubic)});
const io=(t:number,d=10)=>t<0?0:Math.min(1,t/d);
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const RED='#d23a32',GOLD='#ffd15a',INK='#1b1f2a',NAVY='#14284b',SUBC='#3d5275',TEAL='#1f8a8a';
const SANS="'Noto Sans CJK JP','Noto Sans JP',sans-serif";
export const lineIdx=(f:number)=>{let n=0;for(let i=0;i<LN.length;i++)if(f>=S(i)-4)n=i;return n;};
const chapterOf=(i:number)=>{let c=-1;for(let k=0;k<=i;k++)if(k===0||LINES[k].ch)c++;return c;};
const idxOf=(head:string)=>LINES.findIndex(l=>l.text.startsWith(head));
const swAt=(li:number)=>{let s='----';for(let i=0;i<=li;i++)if(LINES[i].sw)s=LINES[i].sw!;return s;};

// ======================= 止める部屋 =======================
// 奥の壁（z=-2.5）に配電盤。ブレーカー4つ（x=-1.05,-0.35,0.35,1.05）。レバーは上＝入。
const BX=[-1.05,-0.35,0.35,1.05];const PANEL_Z=-2.5;const LV_Y=1.42;
const BCOL=['#2f9e8f','#3f78c9','#e08a2e','#8a8f9a'];
const NAMES=['持ち主','会社','国','？'];
const plateTex=(()=>{const m:Record<string,THREE.CanvasTexture>={};return (txt:string,col:string)=>{const k=txt+col;if(m[k])return m[k];const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d')!;
  g.fillStyle='#fffdf6';g.fillRect(0,0,256,96);g.fillStyle=col;g.fillRect(0,0,256,10);g.fillStyle='#1b1f2a';g.font="900 50px 'Noto Sans CJK JP','Noto Sans JP',sans-serif";g.textAlign='center';g.textBaseline='middle';g.fillText(txt,128,56);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;m[k]=t;return t;};})();
const RB:React.FC<{w:number,h:number,d:number,at:number[],color:string,rough?:number,metal?:number}>=({w,h,d,at,color,rough=0.6,metal=0})=>
  <mesh position={at as any}><boxGeometry args={[w,h,d]}/><meshStandardMaterial color={color} roughness={rough} metalness={metal}/></mesh>;
// 自動の腕：天井から下りる2節のアーム、先がレバーをつかむ
const AutoArm:React.FC<{x:number,s:number,on:number}>=({x,s,on})=>{const bob=0.012*Math.sin(s*2.2);
  return <group position={[x,0,PANEL_Z+0.32]} userData={{lintSkip:true}}>
    <RB w={0.16} h={0.06} d={0.16} at={[0,2.66,0]} color="#c9ced6" metal={0.3}/>
    <mesh position={[0,2.3,0]}><cylinderGeometry args={[0.03,0.03,0.66,16]}/><meshStandardMaterial color="#e6e9ee" metalness={0.3} roughness={0.4}/></mesh>
    <mesh position={[0,1.97,0]}><sphereGeometry args={[0.055,20,14]}/><meshStandardMaterial color="#7d8693" metalness={0.4} roughness={0.4}/></mesh>
    <mesh position={[0,1.8+bob,-0.06]} rotation={[0.35,0,0]} userData={{lintSkip:true}}><cylinderGeometry args={[0.026,0.026,0.34,16]}/><meshStandardMaterial color="#e6e9ee" metalness={0.3} roughness={0.4}/></mesh>
    <group userData={{lintSkip:true}}><RB w={0.12} h={0.06} d={0.07} at={[0,LV_Y+0.14+bob,-0.14]} color={BCOL[1]}/></group>
    <mesh position={[0,LV_Y+0.2+bob,-0.08]}><sphereGeometry args={[0.018,12,10]}/><meshBasicMaterial color={on>0.5?'#7fe0a0':'#ffb0a0'} toneMapped={false}/></mesh>
  </group>;};
// 工事中：三角コーンと黄黒のテープ
const Works:React.FC<{x:number}>=({x})=><group position={[x,0,PANEL_Z+0.55]} userData={{lintSkip:true}}>
  {[-0.18,0.18].map(dx=><group key={dx} position={[dx,0,0]}>
    <mesh position={[0,0.2,0]}><coneGeometry args={[0.09,0.4,20]}/><meshStandardMaterial color="#f07a2a" roughness={0.6}/></mesh>
    <mesh position={[0,0.22,0]}><cylinderGeometry args={[0.062,0.072,0.06,20]}/><meshStandardMaterial color="#ffffff"/></mesh>
    <RB w={0.2} h={0.02} d={0.2} at={[0,0.01,0]} color="#f07a2a"/></group>)}
  <mesh position={[0,0.36,0]}><boxGeometry args={[0.36,0.05,0.012]}/><meshStandardMaterial color="#f2cf2e"/></mesh>
  {[-0.12,0,0.12].map(dx=><mesh key={dx} position={[dx,0.36,0.007]} rotation={[0,0,0.6]}><planeGeometry args={[0.035,0.06]}/><meshBasicMaterial color="#222"/></mesh>)}
</group>;
const Breaker:React.FC<{i:number,state:string,s:number,f:number,flipT:number,focus:boolean}>=({i,state,s,f,flipT,focus})=>{const x=BX[i];
  // レバー角：入＝上(-0.5rad)。カチッの行は最初の0.4秒で下→上に倒れる
  const k=Math.min(1,Math.max(0,flipT/12));const ang=state==='-'?0.55:-0.55+(1-k)*1.1*(flipT>=0&&flipT<12?1:0);
  const dark=state==='q';const glow=state==='i';
  return <group>
    <RB w={0.5} h={0.78} d={0.14} at={[x,LV_Y,PANEL_Z+0.07]} color={dark?'#5b606b':'#eef0f2'} rough={0.5}/>
    <RB w={0.5} h={0.07} d={0.145} at={[x,LV_Y+0.355,PANEL_Z+0.072]} color={BCOL[i]}/>
    <RB w={0.18} h={0.36} d={0.05} at={[x,LV_Y,PANEL_Z+0.16]} color="#2d323b"/>
    <group position={[x,LV_Y,PANEL_Z+0.19]} rotation={[ang,0,0]}>
      <RB w={0.1} h={0.05} d={0.3} at={[0,0,0.13]} color={dark?'#3a3e46':BCOL[i]}/></group>
    <mesh position={[x,LV_Y-0.31,PANEL_Z+0.146]}><planeGeometry args={[0.42,0.158]}/><meshBasicMaterial map={plateTex(NAMES[i],BCOL[i])} toneMapped={false}/></mesh>
    {glow&&<group userData={{float:true,lintSkip:true}}><NetBall f={f} p={[x,LV_Y+0.22,PANEL_Z+0.3]} s={0.07} power={0.9} rings={false}/></group>}
    {focus&&<mesh position={[x,LV_Y,PANEL_Z+0.003]}><planeGeometry args={[0.62,0.92]}/><meshBasicMaterial color="#fff6c8" transparent opacity={0.55} toneMapped={false} depthWrite={false}/></mesh>}
  </group>;};
const StopRoom:React.FC<{f:number,li:number}>=({f,li})=>{const s=f/FPS;const sw=swAt(li);const line=LINES[li];
  const flipIdx=line.sfx==='click'?(()=>{const p=li>0?swAt(li-1):'----';for(let q=0;q<4;q++)if(p[q]!==sw[q])return q;return line.lv?line.lv-1:-1;})():-1;
  const flipT=f-S(li)-8;
  return <group>
    <RoomShell w={6} d={5} h={2.8} open={['front','right']} wall="#f4e8dc"/>
    {/* 配電盤の台板 */}
    <RB w={2.6} h={1.25} d={0.04} at={[0,LV_Y+0.05,PANEL_Z+0.02]} color="#dfe3e8" rough={0.55} metal={0.1}/>
    <RB w={2.6} h={0.05} d={0.06} at={[0,LV_Y+0.69,PANEL_Z+0.03]} color="#b9c0c8"/>
    {BX.map((_,i)=><Breaker key={i} i={i} state={sw[i]} s={s} f={f} flipT={flipIdx===i?flipT:-1} focus={!!line.lv&&line.lv-1===i&&(line.sh.startsWith('lever'))}/>)}
    {/* 1つ目：人の手（持ち主） */}
    {sw[0]==='h'&&!/^(lever|panel$)/.test(line.sh)&&<Person2 at={[-1.5,0,-1.95]} rotY={-0.55+Math.PI} s={2.6} t={s} pose="operate" hairStyle="short" top="#7aa0b8"/>}
    {/* 2つ目：自動の腕 */}
    {(sw[1]==='a')&&<AutoArm x={BX[1]} s={s} on={1}/>}
    {sw[2]==='b'&&<Works x={BX[2]}/>}
    {sw[2]==='a'&&<AutoArm x={BX[2]} s={s+1.3} on={1}/>}
    {/* 窓・時計・棚・机 */}
    <Window at={[-2.98,0,-0.6]} rotY={Math.PI/2} w={1.5} h={1.2} sill={0.9}/>
    <WallClock at={[1.9,2.15,PANEL_Z]} hour={(()=>{const st=line.st;return st.endsWith('morn')||st.endsWith('dawn')?7.2:st.endsWith('eve')?17.5:st.endsWith('night')?23.4:13.1;})()}/>
    <Bookshelf at={[-2.55,0,-2.15]} w={0.8} n={4} seed={5}/>
    <Desk at={[1.85,0,-0.7]} w={1.3} d={0.7}/>
    <DesktopPC at={[1.95,DESK_TOP,-0.85]} on={1}/>
    <PaperStack at={[1.45,DESK_TOP,-0.6]} rotY={0.2} n={10} hl={-1}/>
    <DeskLamp at={[2.35,DESK_TOP,-0.55]} on={line.st.endsWith('night')||line.st.endsWith('eve')}/>
    <Mug at={[1.6,DESK_TOP,-0.95]}/>
    <Plant at={[2.55,0,-2.1]} s={1.3} seed={2}/>
    {line.st.endsWith('night')&&<pointLight position={[0,2.2,-1.2]} intensity={0.7} distance={5} color="#ffd9a8"/>}
  </group>;};
type Sh={cam:number[],cam2:number[],look:number[],fov:number};
const ROOMSH:Record<string,Sh>={
  wide:{cam:[2.7,1.95,2.6],cam2:[2.35,1.85,2.2],look:[-0.2,1.2,-2.0],fov:46},
  panel:{cam:[0.35,1.5,0.5],cam2:[0.2,1.48,0.25],look:[0,1.38,-2.45],fov:46},
  panelWide:{cam:[0.6,1.7,2.0],cam2:[0.4,1.65,1.6],look:[0,1.3,-2.4],fov:50},
  lever1:{cam:[-0.55,1.5,-1.05],cam2:[-0.65,1.48,-1.2],look:[-1.05,1.38,-2.45],fov:42},
  lever2:{cam:[0.1,1.55,-1.0],cam2:[0.0,1.52,-1.15],look:[-0.35,1.45,-2.45],fov:44},
  lever3:{cam:[0.8,1.4,-0.95],cam2:[0.7,1.38,-1.1],look:[0.35,1.0,-2.45],fov:48},
  lever4:{cam:[0.7,1.5,-0.95],cam2:[0.7,1.48,-1.1],look:[0.7,1.35,-2.45],fov:36},
  hand:{cam:[-0.2,1.75,-0.4],cam2:[-0.3,1.7,-0.55],look:[-1.2,1.25,-2.3],fov:46},
  desk:{cam:[1.4,1.75,0.3],cam2:[1.45,1.68,0.15],look:[1.85,0.8,-0.75],fov:40},
  desk2:{cam:[1.0,1.35,-0.05],cam2:[1.05,1.3,-0.2],look:[1.5,0.82,-0.65],fov:40},
};
// あなたの部屋（AI秘書）：机と人と小さなAIの球
const HOMESH:Record<string,Sh>={
  home:{cam:[1.9,1.5,0.15],cam2:[1.8,1.47,0.0],look:[-0.25,0.95,-1.35],fov:42},
  empty:{cam:[0.9,1.35,0.1],cam2:[0.82,1.32,-0.05],look:[-0.15,1.0,-1.6],fov:44},
  wide:{cam:[2.3,1.85,2.0],cam2:[2.0,1.75,1.7],look:[0.1,0.95,-1.4],fov:44},
};
const HomeRoom:React.FC<{f:number,time:string,li:number}>=({f,time,li})=>{const s=f/FPS;const line=LINES[li];const empty=!!line.story;const eight=line.text.includes('8体');
  return <group>
    <RoomShell w={6} d={5} h={2.7} open={['front','right']} wall="#f6eadf"/>
    <Window at={[-1.3,0,-2.5]} w={1.7} h={1.25} sill={0.9}/>
    <WallClock at={[0.6,2.05,-2.5]} hour={time==='morning'?7.4:20.6}/>
    <Bookshelf at={[-2.4,0,-2.2]} w={1.0} n={4} seed={3}/>
    <Plant at={[-1.9,0,-0.3]} s={1.3}/>
    <Desk at={[0,0,-1.5]} w={1.5} d={0.75}/>
    <DesktopPC at={[-0.15,DESK_TOP,-1.62]} on={1}/>
    <Mug at={[0.45,DESK_TOP,-1.3]}/>
    <OfficeChair at={[-0.12,0,-0.82]} rotY={Math.PI}/>
    {!empty&&<Person2 at={[-0.12,0.02,-0.86]} rotY={Math.PI} s={2.6} sit={0.46} t={s} pose="typing" hairStyle="bob" top="#3f8f86"/>}
    <group userData={{float:true,lintSkip:true}}><NetBall f={f} p={[0.55,1.42+0.02*Math.sin(s*1.4),-1.75]} s={0.09} power={0.75} rings={false}/></group>
    {eight&&<group userData={{float:true,lintSkip:true}}>{[0,1,2,3,4,5,6,7].map(q=>{const a=q/8*Math.PI*2+s*0.25;return <NetBall key={q} f={f+q*17} p={[-0.12+0.62*Math.cos(a),1.55+0.05*Math.sin(s*1.3+q),-1.0+0.42*Math.sin(a)]} s={0.085} power={0.75} rings={false}/>;})}</group>}
    {time!=='morning'&&<pointLight position={[0.6,1.4,-1.3]} intensity={0.6} distance={3} color="#ffd9a8"/>}
  </group>;};
const OFFICE_SH:Record<string,Sh>={
  wide:{cam:[-6.5,5.2,9.5],cam2:[-5.6,4.8,8.8],look:[0.5,1.0,-1],fov:42},
  street:{cam:[-2.6,0.7,3.2],cam2:[-2.3,0.72,2.7],look:[1.5,0.9,-1.5],fov:48},
  window:{cam:[-2.0,1.4,3.4],cam2:[-1.8,1.5,3.0],look:[1.8,1.8,-2.5],fov:46},
};
type Stage={kind:'room'|'home'|'dio',id?:string,time:'morning'|'day'|'evening'|'night'};
const stageOf=(st:string):Stage=>{const [a,b]=st.split('_');const tm=({day:'day',eve:'evening',night:'night',morn:'morning',dawn:'morning'} as any)[b]||'day';
  if(a==='room')return {kind:'room',time:tm};if(a==='home')return {kind:'home',time:tm};
  return {kind:'dio',id:({office:'office',civic:'civic',shop:'shopstreet',future:'future'} as any)[a],time:tm};};
const shotOf=(st:string,sh:string):Sh|null=>{const S0=stageOf(st);if(S0.kind==='room')return ROOMSH[sh]||ROOMSH.wide;if(S0.kind==='home')return HOMESH[sh]||HOMESH.home;if(S0.id==='office')return OFFICE_SH[sh]||OFFICE_SH.wide;return null;};
const DioView:Record<string,string>={civic:'wide',shopstreet:'street',future:'wide'};
const Scene3D:React.FC<{f:number}>=({f})=>{const li=lineIdx(f);const line=LINES[li];
  const a=S(li),b=li+1<LN.length?S(li+1):EP33_DUR;const k=ez(f,a,b+10);const st=stageOf(line.st);
  const sh=shotOf(line.st,line.sh);
  if(st.kind!=='dio'||st.id==='office'){
    let cam=mix(sh!.cam,sh!.cam2,k),look=sh!.look,fov=sh!.fov;
    if(li>0&&LINES[li-1].st===line.st&&LINES[li-1].sh!==line.sh){const p=shotOf(line.st,LINES[li-1].sh)!;const m=ez(f,a-4,a+30);cam=mix(p.cam2,cam,m);look=mix(p.look,look,m);fov=p.fov+(fov-p.fov)*m;}
    if(st.kind==='room')return <DioStage time={st.time} cam={cam} look={look} fov={fov} tag={'止める部屋 '+st.time} ground="#cdbb9e" lights={[]}><StopRoom f={f} li={li}/></DioStage>;
    if(st.kind==='home')return <DioStage time={st.time} cam={cam} look={look} fov={fov} tag={'あなたの部屋 '+st.time} ground="#cdbb9e" lights={[]}><HomeRoom f={f} time={st.time} li={li}/></DioStage>;
    return <Diorama id="office" era="now" time={st.time} cam={cam} look={look} fov={fov}><group userData={{float:true,lintSkip:true}}>{[0,1,2].map(q=><NetBall key={q} f={f+q*23} p={[0.2+q*0.9,1.6+0.3*q+0.06*Math.sin(f/30+q),-1.6-q*0.6]} s={0.12} power={0.7} rings={false}/>)}</group></Diorama>;}
  const view=st.id==='shopstreet'?(line.sh==='shop'?'street':'wide'):(dioById(st.id!).views as any)[line.sh]?line.sh:DioView[st.id!]||'wide';
  const ex=st.id==='shopstreet'?<group userData={{float:true,lintSkip:true}}><NetBall f={f} p={[1.2,1.3,-3.2]} s={0.14} power={0.7} rings={false}/></group>
    :st.id==='future'?<group userData={{float:true,lintSkip:true}}><NetBall f={f} p={[0,3.2,-3]} s={0.3} power={0.7} rings={true}/></group>:null;
  const V:any=dioById(st.id!).views[view];const c0=V.cam,dir=[V.look[0]-V.cam[0],V.look[1]-V.cam[1],V.look[2]-V.cam[2]];const L=Math.hypot(...dir);const c1=c0.map((v:number,q:number)=>v+dir[q]/L*0.5);
  return <Diorama id={st.id!} era="now" time={st.time} cam={mix(c0,c1,k)} look={V.look} fov={V.fov}>{ex}</Diorama>;};

// ======================= 2Dの図（型） =======================
const Out=(c=NAVY,w=10):React.CSSProperties=>({WebkitTextStroke:`${w}px ${c}`,paintOrder:'stroke fill'});
const glassBox:React.CSSProperties={background:'rgba(255,253,246,.9)',backdropFilter:'blur(10px)',borderRadius:20,boxShadow:'0 14px 34px rgba(20,30,50,.25)',fontFamily:SANS,color:INK};
const hl=(text:string,hi?:string,col=GOLD)=>{if(!hi||!text.includes(hi))return text;const [x,...r]=text.split(hi);return <>{x}<span style={{color:col}}>{hi}</span>{r.join(hi)}</>;};
const Big:React.FC<{o:any,t:number}>=({o,t})=>{const a=io(t,9);const b=io(t-8,9);
  return <div style={{position:'absolute',left:60,top:90,fontFamily:SANS,maxWidth:1300,padding:'18px 34px 24px',borderRadius:22,background:`linear-gradient(90deg,rgba(24,32,56,${0.5*a}),rgba(24,32,56,${0.28*a}))`}}>
    <div style={{opacity:a,transform:`translateY(${(1-a)*18}px)`,fontSize:64,fontWeight:900,color:'#fff',...Out(NAVY,10)}}>{hl(o.a,o.hi)}</div>
    {o.b&&<div style={{opacity:b,transform:`translateY(${(1-b)*18}px)`,fontSize:104,fontWeight:900,lineHeight:1.12,color:'#fff',marginTop:6,...Out(NAVY,14)}}>{hl(o.b,o.hi,o.hi==='AI'?'#8fe0ff':GOLD)}</div>}
  </div>;};
// 数字：数えて上がる（単調）。v が数字で始まらないときは文字のまま
const Num:React.FC<{o:any,t:number}>=({o,t})=>{const a=io(t,9);const m=String(o.v).match(/^([+−-]?)(\d+(?:\.\d+)?)(.*)$/);const k=ez(t,4,34);
  let shown:any=o.v;if(m){const val=parseFloat(m[2]);const dec=(m[2].split('.')[1]||'').length;shown=m[1]+(val*k).toFixed(dec)+m[3];}
  return <div style={{position:'absolute',right:80,top:155,width:780,opacity:a,transform:`translateX(${(1-a)*30}px)`,...glassBox,padding:'26px 34px'}}>
    <div style={{fontSize:30,fontWeight:800,color:SUBC,lineHeight:1.35,whiteSpace:'pre-line'}}>{o.label}</div>
    <div style={{fontSize:150,fontWeight:900,lineHeight:1.05,color:String(o.v).startsWith('−')?RED:NAVY,marginTop:6,whiteSpace:'nowrap'}}>{shown}<span style={{fontSize:80}}>{o.unit||''}</span></div>
    {o.sub&&<div style={{fontSize:40,fontWeight:900,color:RED,marginTop:4}}>{o.sub}</div>}
  </div>;};
const Fact:React.FC<{o:any,t:number}>=({o,t})=>{const a=io(t,10);
  return <div style={{position:'absolute',right:80,top:150,width:860,opacity:a,transform:`translateY(${(1-a)*24}px)`,...glassBox,border:`5px solid ${TEAL}`,padding:'22px 32px'}}>
    <div style={{display:'flex',gap:14,alignItems:'center'}}><span style={{background:TEAL,color:'#fff',fontWeight:900,fontSize:26,padding:'3px 14px',borderRadius:8}}>記録</span><span style={{fontSize:30,fontWeight:900,color:SUBC}}>{o.date}</span></div>
    <div style={{fontSize:30,fontWeight:800,color:SUBC,marginTop:10}}>{o.org}</div>
    <div style={{fontSize:56,fontWeight:900,lineHeight:1.2,marginTop:6}}>{o.title}</div>
    {o.body&&<div style={{fontSize:32,fontWeight:700,lineHeight:1.45,marginTop:12,whiteSpace:'pre-line'}}>{o.body}</div>}
  </div>;};
// 全画面の紙芝居の板（大事な引用・要約だけ）
const Board:React.FC<{o:any,t:number}>=({o,t})=>{const a=io(t,10);
  return <AbsoluteFill style={{opacity:a,background:`radial-gradient(ellipse at 50% 40%, #fbf5e9 0%, #efe5d0 65%, #e2d6bd 100%)`,fontFamily:SANS,color:INK}}>
    <AbsoluteFill style={{backgroundImage:'linear-gradient(rgba(27,31,42,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(27,31,42,.035) 1px,transparent 1px)',backgroundSize:'48px 48px'}}/>
    <div style={{position:'absolute',left:170,right:170,top:150,transform:`scale(${1+0.025*io(t,240)})`,transformOrigin:'30% 40%'}}>
      <div style={{fontSize:36,fontWeight:800,color:SUBC}}>{o.head}</div>
      <div style={{fontSize:96,fontWeight:900,lineHeight:1.3,marginTop:34,whiteSpace:'pre-line',opacity:io(t-8,12)}}>{o.q}</div>
      {o.sub&&<div style={{fontSize:44,fontWeight:900,color:RED,marginTop:40,opacity:io(t-22,10)}}>{o.sub}</div>}
    </div></AbsoluteFill>;};
const Bars:React.FC<{o:any,t:number}>=({o,t})=>{const a=io(t,10);const mx=o.max??Math.max(...o.rows.map((r:any)=>r[1]));
  return <div style={{position:'absolute',right:80,top:155,width:900,opacity:a,...glassBox,padding:'24px 32px'}}>
    <div style={{fontSize:34,fontWeight:900,color:NAVY,lineHeight:1.3}}>{o.title}</div>
    {o.rows.map((r:any,i:number)=>{const g=ez(t,8+i*14,40+i*14);return <div key={i} style={{marginTop:18}}>
      <div style={{fontSize:28,fontWeight:800,color:SUBC}}>{r[0]}</div>
      <div style={{display:'flex',alignItems:'center',gap:16,marginTop:6}}>
        <div style={{height:54,width:Math.max(10,620*r[1]/mx*g),background:i===o.rows.length-1?RED:'#7f93b5',borderRadius:8}}/>
        <div style={{fontSize:44,fontWeight:900,color:i===o.rows.length-1?RED:NAVY,opacity:io(t-20-i*14,8),whiteSpace:'nowrap'}}>{r[2]}</div></div></div>;})}
  </div>;};
const List:React.FC<{o:any,t:number}>=({o,t})=>{const a=io(t,10);const many=o.items.length>4;
  return <div style={{position:'absolute',right:80,top:150,width:many?820:900,opacity:a,...glassBox,padding:'22px 30px'}}>
    <div style={{fontSize:38,fontWeight:900,color:NAVY}}>{o.title}</div>
    <div style={{display:'grid',gridTemplateColumns:many?'1fr 1fr 1fr':'1fr',gap:many?10:14,marginTop:14}}>
      {o.items.map((x:string,i:number)=>{const b=io(t-6-i*(many?5:10),8);const hot=o.hi===i+1;
        return <div key={i} style={{opacity:b,transform:`translateY(${(1-b)*12}px)`,background:hot?RED:many?'#eef1f6':'transparent',color:hot?'#fff':INK,borderRadius:10,padding:many?'10px 12px':'4px 0',fontSize:many?30:42,fontWeight:900,lineHeight:1.3}}>
          {many&&<span style={{color:hot?'#fff':TEAL}}>{'①②③④⑤⑥⑦⑧⑨'[i]} </span>}{!many&&<span style={{color:hot?'#fff':TEAL}}>● </span>}{x}</div>;})}
    </div></div>;};
const Pred:React.FC<{o:any,t:number}>=({o,t})=>{const a=io(t,10);const meta=o.kind==='meta';const c=meta?'#b5600c':'#6a4cb7';
  return <div style={{position:'absolute',right:80,top:155,width:860,opacity:a,transform:`translateY(${(1-a)*24}px)`,...glassBox,border:`5px solid ${c}`,padding:'22px 32px'}}>
    <div style={{display:'flex',gap:14,alignItems:'center'}}><span style={{background:c,color:'#fff',fontWeight:900,fontSize:26,padding:'3px 14px',borderRadius:8}}>{meta?'うちの予想':'予測'}</span><span style={{fontSize:30,fontWeight:900,color:SUBC}}>{o.when}</span></div>
    <div style={{fontSize:30,fontWeight:800,color:SUBC,marginTop:10}}>{o.who}</div>
    <div style={{fontSize:58,fontWeight:900,lineHeight:1.22,marginTop:6}}>{o.v}</div>
    {o.sub&&<div style={{fontSize:32,fontWeight:800,color:SUBC,marginTop:10}}>{o.sub}</div>}
  </div>;};
const Overlay:React.FC<{o:Ov,t:number}>=({o,t})=>{switch(o.k){
  case 'big':return <Big o={o} t={t}/>;case 'num':return <Num o={o} t={t}/>;case 'fact':return <Fact o={o} t={t}/>;
  case 'board':return <Board o={o} t={t}/>;case 'bars':return <Bars o={o} t={t}/>;case 'list':return <List o={o} t={t}/>;
  case 'pred':return <Pred o={o} t={t}/>;default:return null;}};


// ======================= 定点：右上「4つのブレーカー」 =======================
const ST_TXT:Record<string,[string,string]>={h:['人の手','#1f6f64'],a:['自動','#2f5fa6'],b:['工事中','#9a560f'],q:['？','#4f545e'],i:['AIの内側','#5a3fa6'],'-':['—','#6b7180']};
const SwitchChip:React.FC<{sw:string,t:number}>=({sw,t})=>
  <div style={{position:'absolute',right:30,top:22,width:430,background:'rgba(255,253,246,.94)',borderRadius:12,border:`3px solid ${NAVY}`,padding:'8px 12px',fontFamily:SANS,boxShadow:'0 8px 22px rgba(0,0,0,.2)',opacity:io(t,10)}}>
    <div style={{fontSize:22,fontWeight:900,color:NAVY}}>AIを止めるスイッチ</div>
    <div style={{display:'flex',gap:6,marginTop:6}}>{NAMES.map((n,i)=>{const [tx,c]=ST_TXT[sw[i]]||ST_TXT['-'];return <div key={i} style={{flex:1,borderRadius:6,background:'#f1f3f7',borderTop:`5px solid ${BCOL[i]}`,padding:'4px 2px',textAlign:'center'}}>
      <div style={{fontSize:18,fontWeight:900,color:INK}}>{n}</div><div style={{fontSize:16,fontWeight:900,color:c,whiteSpace:'nowrap'}}>{tx}</div></div>;})}</div>
  </div>;
const KindLine2:React.FC<{kind:'fact'|'pred'|'meta'|'story',src?:string,t:number}>=({kind,src='',t})=>{const L={fact:['記録','#2f8f6f'],pred:['予測','#7a5cc7'],meta:['うちの予想','#b5600c'],story:['作り話','#c2577a']}[kind];
  return <div style={{position:'absolute',left:110,right:110,bottom:158,display:'flex',justifyContent:'center',opacity:io(t,8),fontFamily:SANS}}>
    <div style={{display:'flex',alignItems:'center',gap:12,background:'rgba(255,253,246,.92)',borderRadius:6,padding:'4px 14px 4px 4px'}}>
      <span style={{background:L[1],color:'#fff',fontWeight:900,fontSize:19,padding:'3px 10px',borderRadius:4,whiteSpace:'nowrap'}}>{L[0]}</span>
      {src&&<span style={{fontSize:18,color:SUBC,whiteSpace:'nowrap'}}>出典：{src}</span>}</div></div>;};

// ======================= 字幕 =======================
const chunks=(text:string)=>{const out:string[]=[];text.split('。').filter(Boolean).forEach(s=>{let cur='';s.split('、').forEach((p,i,a)=>{const piece=p+(i<a.length-1?'、':'');if((cur+piece).length>26&&cur){out.push(cur);cur=piece;}else cur+=piece;});if(cur)out.push(cur);});return out;};
const subAt=(f:number)=>{const s=f/FPS;for(let i=0;i<LN.length;i++){const l=LN[i];if(s>=l.start-0.05&&s<l.start+l.dur+0.1){const cs=chunks(LINES[i].text);const tot=cs.reduce((a,c)=>a+c.length,0);let t=l.start;
  for(const c of cs){const d=l.dur*c.length/tot;if(s<t+d+0.05)return c;t+=d;}return cs[cs.length-1];}}return '';};
// 行の種類と出典：札に src があればそれ、無ければ記録の札の発行元
const kindOf=(line:Line):{kind:'fact'|'pred'|'meta'|'story',src?:string}|null=>{const a:any=line.ov;if(line.story)return {kind:'story'};
  if(a.k==='pred')return {kind:a.kind==='meta'?'meta':'pred',src:a.kind==='meta'?'':a.who};if(a.src)return {kind:a.kind||'fact',src:a.src};if(a.k==='fact')return {kind:'fact',src:a.org};return null;};

// 効果音2種：ブレーカーの「カチッ」＝sfx:'click'、紙の札＝sfx:'paper'。一瞬の無音＝hush の行の頭
const BGM_SRC='bgm/suno01.m4a',BGM_LEN=405;
const bgmVol=(t:number,total:number,hush:number[])=>{let v=t<30?0.045:t<32?0.045-(t-30)/2*0.013:0.032;for(const h of hush){if(t>h-1.4&&t<h+0.1)v*=Math.max(0,Math.min(1,Math.abs(t-(h-0.65))/0.75-0.2));}
  return v*Math.min(1,Math.max(0,(total-t)/2.5));};
const Bgm33:React.FC=()=>{const seg=Math.floor(BGM_LEN*FPS);const n=Math.ceil(EP33_DUR/seg);const total=EP33_DUR/FPS;const hush=LINES.map((l,i)=>l.hush?LN[i].start:-99).filter(x=>x>0);
  return <>{Array.from({length:n},(_,k)=><Sequence key={'b'+k} from={k*seg} durationInFrames={seg} layout="none"><Audio src={staticFile(BGM_SRC)} volume={(fr:number)=>bgmVol((fr+k*seg)/FPS,total,hush)}/></Sequence>)}</>;};

export const Ep33:React.FC=()=>{const f=useCurrentFrame();const li=lineIdx(f);const line=LINES[li];const t=f-S(li);const ch=chapterOf(li);
  const board=line.ov.k==='board';const sub=subAt(f);const kd=kindOf(line);const sw=swAt(li);const sw0=LINES.findIndex(l=>!!l.sw);
  return <AbsoluteFill style={{background:'#cfd8e3'}}>
    {LN.map((l,i)=><Sequence key={i} from={S(i)} durationInFrames={Math.ceil(l.dur*FPS)+8}><Audio src={staticFile(`z33/${String(l.n).padStart(3,'0')}.wav`)}/></Sequence>)}
    <Bgm33/>
    {LINES.map((l,i)=>l.sfx?<Sequence key={'s'+i} from={S(i)+8} durationInFrames={20} layout="none"><Audio src={staticFile(`${l.sfx==='click'?'ep33/sfx_click':'ep34/sfx_paper'}.wav`)} volume={l.sfx==='paper'?0.16:0.2}/></Sequence>:null)}
    {!(board&&t>12)&&<AbsoluteFill><Scene3D f={f}/></AbsoluteFill>}
    <TextRoot>
      {line.ov.k!=='none'&&<Overlay key={li} o={line.ov} t={t-4}/>}
      {!board&&li>=sw0&&sw0>=0&&<SwitchChip sw={sw} t={f-S(sw0)}/>}
      {!board&&<DateTag date={line.story?'作り話':DATES[ch]} sub={CH_NAMES[ch]}/>}
      {kd&&!board&&<KindLine2 kind={kd.kind} src={kd.src} t={t+3}/>}
      {sub&&<Sub text={sub}/>}
      {LINT&&<HtmlLint s={f/FPS} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};
export const Ep33Bg:React.FC=()=>{const f=useCurrentFrame();return <AbsoluteFill><Scene3D f={f}/></AbsoluteFill>;};
export const RootEp33=()=><>
  <Composition id="Ep33Bg" component={Ep33Bg} durationInFrames={EP33_DUR} fps={FPS} width={1920} height={1080}/>
  <Composition id="Ep33" component={Ep33} durationInFrames={EP33_DUR} fps={FPS} width={1920} height={1080}/>
</>;
