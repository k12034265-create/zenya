import React from 'react';
import {AbsoluteFill,Sequence,Audio,Img,staticFile,useCurrentFrame} from 'remotion';
import scenes from './scenes.json';
import {GAP,frames,Sky,SERIF,SANS,ease,V,SizeCtx} from './Pilot';
import {VA} from './P2a';
import {VB} from './P2b';
import {VC} from './P2c';
import {VD} from './P2d';
import {V1} from './Part1';

export const END=120; // 本編への誘導画面（4秒）
const WY=430,WH=960; // 絵を出す窓（縦長画面の中）
type K={t:number;cx:number;cy:number;z:number};
// シーンごとの切り出し（t=シーン内の割合、cx/cy=元の横長画面の座標、z=拡大率）
const CAM:{[i:number]:K[]}={
  1:[{t:0,cx:960,cy:430,z:1.2}],
  2:[{t:0,cx:364,cy:440,z:1.0},{t:0.28,cx:364,cy:440,z:1.0},{t:0.36,cx:960,cy:440,z:1.0},{t:0.58,cx:960,cy:440,z:1.0},{t:0.66,cx:1556,cy:440,z:1.0}],
  3:[{t:0,cx:1050,cy:520,z:1.05},{t:1,cx:880,cy:520,z:1.12}],
  4:[{t:0,cx:960,cy:380,z:1.05},{t:0.42,cx:960,cy:380,z:1.05},{t:0.52,cx:955,cy:450,z:0.9}],
  5:[{t:0,cx:968,cy:470,z:0.64}],
  6:[{t:0,cx:1110,cy:440,z:0.8}],
  26:[{t:0,cx:810,cy:420,z:0.8}],
  27:[{t:0,cx:900,cy:470,z:0.75}],
  28:[{t:0,cx:880,cy:470,z:0.72}],
  29:[{t:0,cx:960,cy:470,z:0.85},{t:0.17,cx:960,cy:470,z:0.85},{t:0.24,cx:470,cy:400,z:1.1},{t:0.45,cx:470,cy:400,z:1.1},{t:0.53,cx:1330,cy:480,z:1.0}],
  30:[{t:0,cx:760,cy:460,z:0.8},{t:1,cx:1160,cy:460,z:0.8}],
};
const camAt=(ks:K[],p:number)=>{if(p<=ks[0].t)return ks[0];for(let k=1;k<ks.length;k++){if(p<=ks[k].t){const a=ks[k-1],b=ks[k];const u=(p-a.t)/(b.t-a.t);const e=u*u*(3-2*u);return {t:p,cx:a.cx+(b.cx-a.cx)*e,cy:a.cy+(b.cy-a.cy)*e,z:a.z+(b.z-a.z)*e};}}return ks[ks.length-1];};
const Scene:React.FC<{i:number;dur:number}>=({i,dur})=>(i===8||i===108)?<V i={i} dur={dur}/>:i<=15?<V1 i={i} dur={dur}/>:i<=37?<VA i={i} dur={dur}/>:i<=60?<VB i={i} dur={dur}/>:i<=86?<VC i={i} dur={dur}/>:<VD i={i} dur={dur}/>;
const Win:React.FC<{i:number;dur:number}>=({i,dur})=>{const f=useCurrentFrame();const c=camAt(CAM[i]||[{t:0,cx:960,cy:540,z:0.6}],Math.min(1,f/frames(dur)));
  return <div style={{position:'absolute',left:0,top:WY,width:1080,height:WH,overflow:'hidden',WebkitMaskImage:'linear-gradient(to bottom,transparent 0,black 60px,black calc(100% - 60px),transparent 100%)',maskImage:'linear-gradient(to bottom,transparent 0,black 60px,black calc(100% - 60px),transparent 100%)'}}>
    <div style={{position:'absolute',left:0,top:0,width:1920,height:1080,transformOrigin:'0 0',transform:`translate(${540-c.cx*c.z}px,${WH/2-c.cy*c.z}px) scale(${c.z})`}}>
      <SizeCtx.Provider value={{width:1920,height:1080}}><AbsoluteFill><Scene i={i} dur={dur}/></AbsoluteFill></SizeCtx.Provider></div></div>;};
// 縦用の字幕（1行13文字まで、最大3行）
const wrap=(t:string,n=16)=>{const out:string[]=[];let c=t;const bad=(k:number)=>'、。」'.includes(c[k]||'')||(/[0-9A-Za-z]/.test(c[k-1]||'')&&/[0-9A-Za-z]/.test(c[k]||''));
  const find=(ok:(j:number)=>boolean,min=6)=>{for(let j=Math.min(n,c.length-1);j>=min;j--){if(ok(j)&&!bad(j))return j;}return -1;};
  while(c.length>n){let k=find(j=>'、。」'.includes(c[j-1]),3);if(k<0)k=find(j=>['から','まで','まま','ない'].includes(c.slice(j-2,j)));if(k<0)k=find(j=>'をにがはでと'.includes(c[j-1]));if(k<0)k=find(j=>'のもへや'.includes(c[j-1]));if(k<0){k=n;while(k>6&&bad(k))k--;}out.push(c.slice(0,k));c=c.slice(k);}if(c)out.push(c);
  for(let k=out.length-1;k>0;k--){if(out[k].length<=2&&/^[、。」]+$/.test(out[k])){out[k-1]+=out[k];out.splice(k,1);}}return out;};
const VSub:React.FC<{text:string;dur:number}>=({text,dur})=>{const f=useCurrentFrame();
  const parts:string[]=[];for(const s of text.split(/(?<=。)/).filter(Boolean)){if(s.length<=26){parts.push(s);continue;}let c='';for(const y of s.split(/(?<=、)/)){if((c+y).length<=26)c+=y;else{if(c)parts.push(c);c=y;}}if(c)parts.push(c);}
  const total=parts.reduce((a,p)=>a+p.length,0);let acc=0,show=parts[parts.length-1];const tf=frames(dur);for(const p of parts){if(f<((acc+p.length)/total)*tf){show=p;break;}acc+=p.length;}
  const sh='0 0 8px #000,0 0 8px #000,0 0 18px #000,4px 4px 0 #000,-4px 4px 0 #000,4px -4px 0 #000,-4px -4px 0 #000';
  return <div style={{position:'absolute',left:40,right:40,top:WY+WH+20,textAlign:'center',fontFamily:SERIF,fontWeight:900,fontSize:58,lineHeight:1.38,color:'#fff',textShadow:sh,letterSpacing:2}}>{wrap(show).map((l,k)=><div key={k}>{l}</div>)}</div>;};
const Hook:React.FC<{lines:string[];hi:number}>=({lines,hi})=>(<div style={{position:'absolute',left:0,right:0,top:150,textAlign:'center'}}>
  <div style={{display:'inline-block',fontFamily:SANS,fontWeight:800,fontSize:30,letterSpacing:6,color:'#cfe0ff',padding:'6px 22px',border:'2px solid rgba(143,180,255,.55)',borderRadius:30,marginBottom:18}}>超知能の前夜</div>
  {lines.map((l,k)=><div key={k} style={{fontFamily:SANS,fontWeight:900,fontSize:76,lineHeight:1.18,color:k===hi?'#ffd84a':'#fff',textShadow:`0 0 14px ${k===hi?'rgba(255,200,60,.7)':'rgba(150,220,255,.6)'},0 4px 14px rgba(0,0,0,.9)`,whiteSpace:'nowrap'}}>{l}</div>)}</div>);
const Tag:React.FC<{tag:string}>=({tag})=>!tag?null:(<div style={{position:'absolute',left:40,top:WY+18,fontFamily:SANS,fontWeight:900,fontSize:28,letterSpacing:3,padding:'4px 16px',borderRadius:8,background:tag==='FACT'?'#ffd84a':'#3f6fd8',color:tag==='FACT'?'#1b2238':'#fff'}}>{tag}</div>);
// 本編への誘導
const EndCard:React.FC=()=>{const f=useCurrentFrame();const o=ease(f,0,12);const bob=Math.sin(f/6)*10;
  return <AbsoluteFill style={{opacity:o}}><AbsoluteFill style={{background:'rgba(2,4,13,.85)'}}/>
    <div style={{position:'absolute',left:0,right:0,top:300,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:84,color:'#fff',textShadow:'0 0 18px rgba(150,220,255,.6)'}}>続きは本編で</div>
    <div style={{position:'absolute',left:0,right:0,top:410,textAlign:'center',fontFamily:SANS,fontWeight:700,fontSize:40,color:'#cfe0ff'}}>超知能が生まれて、最初の24時間（13分）</div>
    <Img src={staticFile('thumb01.jpg')} style={{position:'absolute',left:60,top:500,width:960,height:540,borderRadius:24,boxShadow:'0 0 60px rgba(120,170,255,.45)',border:'3px solid rgba(190,220,255,.6)'}}/>
    <div style={{position:'absolute',left:0,right:0,top:1090,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:58,color:'#ffd84a',letterSpacing:1}}>youtu.be/PCsncxPwS7s</div>
    <div style={{position:'absolute',left:0,right:0,top:1190,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:44,color:'#fff'}}>下のリンクから見られます</div>
    <div style={{position:'absolute',left:510,top:1290+bob,width:0,height:0,borderLeft:'30px solid transparent',borderRight:'30px solid transparent',borderTop:'44px solid #ffd84a'}}/></AbsoluteFill>;};

export const shortList=(ids:number[])=>(scenes as any[]).filter(s=>ids.includes(s.i));
export const shortLen=(ids:number[])=>shortList(ids).reduce((a:number,s:any)=>a+frames(s.dur)+GAP,0)+END;
export const Short:React.FC<{ids:number[];hook:string[];hi:number;audio?:boolean}>=({ids,hook,hi,audio=true})=>{
  const list=shortList(ids);let at=0;const total=shortLen(ids);
  return <AbsoluteFill style={{background:'#02040d'}}><Sky/>
    {list.map((s:any)=>{const d=frames(s.dur)+GAP;const from=at;at+=d;
      return <Sequence key={s.i} from={from} durationInFrames={d}><Win i={s.i} dur={s.dur}/><Tag tag={s.tag}/><VSub text={s.text} dur={s.dur}/>{audio&&<Audio src={staticFile(`a/${String(s.i).padStart(3,'0')}.wav`)}/>}</Sequence>;})}
    <Sequence from={0} durationInFrames={at}><Hook lines={hook} hi={hi}/></Sequence>
    <Sequence from={at} durationInFrames={END}><EndCard/></Sequence>
    {audio&&<Audio src={staticFile('bgm.mp3')} volume={(f)=>{const base=0.065*(1+0.41*Math.min(1,Math.max(0,(34*30-f)/120)));const fi=Math.min(1,f/30);const fo=Math.min(1,(total-f)/45);return base*fi*Math.max(0,fo);}}/>}
  </AbsoluteFill>;
};
