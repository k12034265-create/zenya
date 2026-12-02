import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame} from 'remotion';
import scenes7 from './scenes7.json';
import {frames,Sky,Sub,Chrome,rnd,SERIF} from './Pilot';
export const GAP=6;
import {VA7} from './E7a';
import {VB7} from './E7b';
import {MiniCounter} from './K7';
export const TAIL7=75;
// 字幕（助詞や読点の後で折る）
const br2=(t:string)=>{if(t.length<=25)return [t];const mid=t.length/2;let best=-1,bs=1e9;for(let i=5;i<t.length-5;i++){const a=t[i-1],b=t[i];if('、。？！」』）ぁぃぅぇぉっゃゅょー'.includes(b))continue;let pen=3;if('、。？！」'.includes(a))pen=0;else if(b==='「')pen=0.3;else if('はがをにでともへ'.includes(a)&&!/[ぁ-ん]/.test(b))pen=1;else if(/[ぁ-ん]/.test(a)&&/[一-龠ァ-ヶA-Za-z0-9]/.test(b))pen=1.6;const sc=Math.abs(i-mid)+pen*4;if(sc<bs){bs=sc;best=i;}}return [t.slice(0,best),t.slice(best)];};
const Sub7:React.FC<{text:string;dur:number}>=({text,dur})=>{const f=useCurrentFrame();
  const parts=React.useMemo(()=>{const p0=text.split(/(?<=。)/).filter(Boolean);const p:string[]=[];for(const x of p0){if(x.length<=44){p.push(x);continue;}const q=x.split(/(?<=、)/);let c='';for(const y of q){if((c+y).length<=36){c+=y;}else{if(c)p.push(c);c=y;}}if(c)p.push(c);}const out:string[]=[];let cur='';for(const x of p){if((cur+x).length<=46){cur+=x;}else{if(cur)out.push(cur);cur=x;}}if(cur)out.push(cur);return out;},[text]);
  const total=parts.reduce((a,p)=>a+p.length,0);let acc=0;const tf=frames(dur);let show=parts[parts.length-1];for(const p of parts){const end=acc+p.length;if(f<(end/total)*tf){show=p;break;}acc=end;}
  const lines=br2(show);const sh='0 0 6px #000,0 0 6px #000,0 0 14px #000,3px 3px 0 #000,-3px 3px 0 #000,3px -3px 0 #000,-3px -3px 0 #000';
  return <AbsoluteFill style={{justifyContent:'flex-end',alignItems:'center'}}><div style={{position:'absolute',bottom:0,left:0,right:0,height:360,background:'linear-gradient(to top, rgba(0,0,0,.85) 0%, rgba(0,0,0,.6) 55%, rgba(0,0,0,0) 100%)'}}/>
    <div style={{position:'relative',zIndex:2,marginBottom:64,textAlign:'center',fontFamily:SERIF,fontWeight:900,fontSize:Math.min(58,Math.floor(1700/Math.max(...lines.map(l=>l.length)))),lineHeight:1.4,color:'#fff',textShadow:sh,letterSpacing:2,whiteSpace:'nowrap'}}>{lines.map((l,i)=><div key={i}>{l}</div>)}</div></AbsoluteFill>;};
// 仕上げ：粒子＋周辺減光
const Finish:React.FC=()=>{const f=useCurrentFrame();const url=React.useMemo(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d')!;const d=g.createImageData(256,256);const r=rnd(7);for(let i=0;i<d.data.length;i+=4){const v=Math.floor(r()*255);d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255;}g.putImageData(d,0,0);return c.toDataURL();},[]);
  const k=Math.floor(f/2);return <AbsoluteFill style={{pointerEvents:'none'}}><AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 55%, rgba(0,0,0,.42) 100%)'}}/><AbsoluteFill style={{backgroundImage:`url(${url})`,backgroundSize:'256px 256px',backgroundPosition:`${(k*97)%256}px ${(k*53)%256}px`,opacity:0.055,mixBlendMode:'overlay'}}/></AbsoluteFill>;};
// ゆっくり寄るカメラ（絵と名札をまとめて動かす）
const Drift:React.FC<{i:number;T:number;children:any}>=({i,T,children})=>{const f=useCurrentFrame();const u=Math.min(1,f/Math.max(1,T));const z=1+0.035*u;const ox=[50,38,62,46,56][i%5],oy=[46,52,40,48][i%4];return <AbsoluteFill style={{transform:`scale(${z})`,transformOrigin:`${ox}% ${oy}%`}}>{children}</AbsoluteFill>;};
const sfx=(s:string,at:number,v:number,key:string)=><Sequence key={key} from={Math.max(0,Math.round(at))} durationInFrames={90}><Audio src={staticFile(`s/${s}.wav`)} volume={v}/></Sequence>;
const FX:{[i:number]:[string,number,number][]}={1:[['riser',0,.25]],4:[['flip',20,.3]],6:[['ding',40,.22]],8:[['sting',0,.3]],12:[['pop',40,.18],['pop',70,.18]],13:[['type',10,.15],['click',185,.25]],14:[['click',70,.3]],16:[['whoosh',90,.15]]};
const SC=scenes7 as any[];
const OPEN=[9,18,29,38,46,54,63,71,77,87,95,110];
const label=(ch:string)=>ch==='OP'?'OPENING':ch==='ED'?'ENDING':ch==='数える'?'数えてみる':ch==='現実'?'現実では':ch;
export const dur7=(upto?:number,from=1)=>SC.filter(s=>s.i>=from&&(!upto||s.i<=upto)).reduce((a,s)=>a+frames(s.dur)+GAP,0)+TAIL7;
export const Full7:React.FC<{upto?:number;from?:number}>=({upto,from=1})=>{
  let at=0;const list=SC.filter(s=>s.i>=from&&(!upto||s.i<=upto));const n=list[list.length-1].i;
  return <AbsoluteFill style={{background:'#02040d'}}><Sky/>
    {list.map((s:any)=>{const d=frames(s.dur)+GAP;const st=at;at+=d;const last=s.i===n;const title=s.i===8||s.i===152;
      return <Sequence key={s.i} from={st} durationInFrames={d+(last?TAIL7:0)}>
        <Drift i={s.i} T={d}>{s.i<=62?<VA7 i={s.i} dur={s.dur}/>:<VB7 i={s.i} dur={s.dur}/>}</Drift>
        {(FX[s.i]||[]).map((x,k)=>sfx(x[0],x[1],x[2],'fx'+k))}
        {OPEN.includes(s.i)&&sfx('whoosh',0,.22,'op')}
        {s.i>=9&&s.i<=119&&<MiniCounter/>}
        {!title&&<Sub7 text={s.text} dur={s.dur}/>}
        <Chrome label={label(s.ch)} tag={s.tag}/>
        <Audio src={staticFile(`a7/${String(s.i).padStart(3,'0')}.wav`)}/>
      </Sequence>;})}
    <Finish/>
  </AbsoluteFill>;
};
// 1場面だけ（確認用）
export const One7:React.FC<{i:number}>=({i})=>{const s=SC.find(x=>x.i===i);return <AbsoluteFill style={{background:'#02040d'}}><Sky/><AbsoluteFill>{i<=62?<VA7 i={i} dur={s.dur}/>:<VB7 i={i} dur={s.dur}/>}</AbsoluteFill>{i>=9&&i<=119&&<MiniCounter/>}{i!==8&&i!==152&&<Sub7 text={s.text} dur={s.dur}/>}<Chrome label={label(s.ch)} tag={s.tag}/></AbsoluteFill>;};
