// 12本目A 冒頭30秒版：黒背景＋光の線の図解（主役＝再生ボタン、定点＝来年12か月の枠）
import React from 'react';
import {AbsoluteFill,useCurrentFrame,Audio,staticFile,Sequence,delayRender,continueRender,Composition} from 'remotion';
import {TextRoot} from './TextFit';
import {zfontsReady} from './zfonts';
import {T,DUR,ST,CS_DUR,st,en,at,cl,ease,fo,FPS} from './c12sscript';
export {CS_DUR};
const SANS='"Hiragino Sans","Noto Sans CJK JP",sans-serif';
const GOLD='#f0c96a',CY='#6fd3ff',RED='#ff5a4d',INK='#1d2330',BG='#070a12';
const pop=(x:number)=>{const t=cl(x);return t<1?1-Math.pow(1-t,3)*Math.cos(t*Math.PI*2.2)*0.9:1;}; // 弾んで出る
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
// ===== 背景：粒子とうすい格子（明暗は s4 の「作り話ではない」で一度ひっくり返す） =====
const lightK=(s:number)=>fo(s,st('s4')-0.25,en('s4')+0.15,0.3,0.3);
const Bg:React.FC<{s:number}>=({s})=>{const k=lightK(s);const bg=`rgb(${Math.round(7+(241-7)*k)},${Math.round(10+(236-10)*k)},${Math.round(18+(224-18)*k)})`;
  return <AbsoluteFill style={{background:bg}}><svg width={1920} height={1080} style={{position:'absolute',left:0,top:0}}>
    <defs><radialGradient id="g" cx="50%" cy="48%" r="70%"><stop offset="0" stopColor={k>0.5?'#fffaf0':'#101a2e'} stopOpacity={0.9}/><stop offset="1" stopColor={bg} stopOpacity={0}/></radialGradient></defs>
    <rect width={1920} height={1080} fill="url(#g)"/>
    {Array.from({length:70},(_,i)=>{const x=(rnd(i)*1920+s*(8+rnd(i+9)*18))%1920;const y=(rnd(i+3)*1080-s*(4+rnd(i+5)*10)+1080*3)%1080;const r=1+rnd(i+7)*2.2;return <circle key={i} cx={x} cy={y} r={r} fill={k>0.5?'#c9b98c':CY} opacity={(0.15+0.35*rnd(i+1))*(0.6+0.4*Math.sin(s*1.5+i))}/>;})}</svg></AbsoluteFill>;};
// ===== 主役：再生ボタン（光の円＋三角）。速さを倍にすると、まわりの光の線が速く走る =====
const Play:React.FC<{x:number,y:number,size:number,o:number,hot:number,s:number}>=({x,y,size,o,hot,s})=>{if(o<=0)return null;const c=hot>0.5?RED:CY;const sp=1+hot*0.9;
  return <svg width={size*2} height={size*2} viewBox="-100 -100 200 200" style={{position:'absolute',left:x-size,top:y-size,opacity:o,overflow:'visible'}}>
    <defs><filter id="bl"><feGaussianBlur stdDeviation="5"/></filter></defs>
    <circle r={70} fill="none" stroke={c} strokeWidth={10} filter="url(#bl)" opacity={0.7}/>
    <circle r={70} fill="none" stroke="#fff" strokeWidth={4}/>
    <circle r={86} fill="none" stroke={c} strokeWidth={3} strokeDasharray="24 40" transform={`rotate(${s*60*sp})`} opacity={0.9}/>
    <circle r={100} fill="none" stroke={c} strokeWidth={2} strokeDasharray="6 30" transform={`rotate(${-s*90*sp})`} opacity={0.6}/>
    <polygon points="-22,-38 -22,38 42,0" fill="#fff"/></svg>;};
const SpeedTxt:React.FC<{v:string,x:number,y:number,size:number,o:number,hot:boolean,dark?:boolean}>=({v,x,y,size,o,hot,dark=true})=>o<=0?null:<div style={{position:'absolute',left:x,top:y,transform:'translate(-50%,-50%)',opacity:o,fontFamily:SANS,fontWeight:900,fontSize:size,color:hot?RED:(dark?'#fff':INK),textShadow:hot?`0 0 28px ${RED}`:`0 0 18px ${CY}`,whiteSpace:'nowrap',letterSpacing:4}}>{v}</div>;
// ===== 1：超知能まで、あと12か月 =====
const Sc1:React.FC<{s:number}>=({s})=>{const a=0,b=st('s2')-0.1;const o=fo(s,a,b,0.01,0.25);if(o<=0)return null;const kb=pop((s-0.15)/0.55);const k2=pop((s-at('s1','あと')+0.1)/0.5);const sp=s>at('s1','あと')?1:0;
  return <><Play x={960} y={400} size={170*kb} o={o} hot={sp} s={s}/>
    <SpeedTxt v={sp?'1.9x':'1.0x'} x={960} y={400} size={0} o={0} hot={!!sp}/>
    <div style={{position:'absolute',left:'50%',top:700,transform:`translateX(-50%) scale(${0.7+0.3*k2})`,opacity:o*k2,fontFamily:SANS,fontWeight:900,fontSize:130,color:'#fff',whiteSpace:'nowrap',textShadow:`0 0 30px ${CY}`}}>超知能まで、あと<span style={{color:RED,textShadow:`0 0 36px ${RED}`}}>12か月</span></div></>;};
// ===== 2：2倍速。2つの光が同じ線を走る（1倍の灰色と、2倍の金） =====
const Sc2:React.FC<{s:number}>=({s})=>{const a=st('s2')-0.1,b=st('s3')-0.15;const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;const t=cl((s-a-0.3)/(b-a-0.5));const kx=pop((s-at('s2','2倍速')+0.15)/0.5);
  const X0=240,X1=1680;const pos=(v:number)=>X0+(X1-X0)*Math.min(1,t*v);
  return <><svg width={1920} height={1080} style={{position:'absolute',left:0,top:0,opacity:o}}>
    {[0,1].map(i=>{const y=470+i*130;const v=i?1.9:1;const c=i?GOLD:'#8a94a8';const p=pos(v);return <g key={i}>
      <line x1={X0} y1={y} x2={X1} y2={y} stroke={c} strokeWidth={3} opacity={0.35}/>
      <line x1={X0} y1={y} x2={p} y2={y} stroke={c} strokeWidth={8} strokeLinecap="round"/>
      {[1,2,3,4,5,6].map(k=><line key={k} x1={p-k*34} y1={y} x2={p-k*34-20} y2={y} stroke={c} strokeWidth={4} opacity={0.5-k*0.07}/>)}
      <circle cx={p} cy={y} r={20} fill={c}/><circle cx={p} cy={y} r={36} fill={c} opacity={0.25}/>
      <text x={X0-30} y={y+14} textAnchor="end" fontFamily={SANS} fontWeight={900} fontSize={44} fill={c}>{i?'いま':'前'}</text></g>;})}</svg>
    <div style={{position:'absolute',left:'50%',top:230,transform:`translateX(-50%) scale(${0.6+0.4*kx})`,opacity:o*kx,fontFamily:SANS,fontWeight:900,fontSize:170,color:GOLD,textShadow:`0 0 40px ${GOLD}`,whiteSpace:'nowrap'}}>2倍速</div></>;};
// ===== 3：AIが、AIを作る研究を手伝う（光の球がもう1つの光の球を生む輪） =====
const Orb:React.FC<{x:number,y:number,r:number,c:string,s:number,o?:number}>=({x,y,r,c,s,o=1})=><g opacity={o}>
  <circle cx={x} cy={y} r={r*1.6} fill={c} opacity={0.12}/><circle cx={x} cy={y} r={r} fill="none" stroke={c} strokeWidth={5}/>
  {[0,1,2].map(i=><ellipse key={i} cx={x} cy={y} rx={r} ry={r*0.35} fill="none" stroke={c} strokeWidth={2} opacity={0.7} transform={`rotate(${i*60+s*40} ${x} ${y})`}/>)}
  <circle cx={x} cy={y} r={r*0.28} fill="#fff"/></g>;
const Sc3:React.FC<{s:number}>=({s})=>{const a=st('s3')-0.1,b=st('s4')-0.15;const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;const k1=pop((s-a)/0.5);const k2=ease((s-at('s3','AIの研究')+0.1)/0.5);const k3=pop((s-at('s3','手伝い')+0.1)/0.5);
  const ph=cl((s-a-0.4)/1.6);
  return <><svg width={1920} height={1080} style={{position:'absolute',left:0,top:0}}>
    <Orb x={620} y={470} r={110*k1} c={CY} s={s} o={o}/>
    {k2>0&&<g opacity={o}>
      <path d="M 740 440 C 860 330, 1060 330, 1180 440" fill="none" stroke={GOLD} strokeWidth={6} strokeDasharray="16 14" strokeDashoffset={-s*120} opacity={k2}/>
      <polygon points="1186,446 1150,452 1166,418" fill={GOLD} opacity={k2}/>
      <path d="M 1180 520 C 1060 620, 860 620, 740 520" fill="none" stroke={GOLD} strokeWidth={6} strokeDasharray="16 14" strokeDashoffset={s*120} opacity={k2*0.6}/></g>}
    <Orb x={1300} y={470} r={(40+70*ph)*k2} c={GOLD} s={-s} o={o*k2}/></svg>
    <div style={{position:'absolute',left:620,top:640,transform:'translateX(-50%)',opacity:o*k1,fontFamily:SANS,fontWeight:900,fontSize:50,color:CY,whiteSpace:'nowrap'}}>いまのAI</div>
    <div style={{position:'absolute',left:1300,top:640,transform:'translateX(-50%)',opacity:o*k2,fontFamily:SANS,fontWeight:900,fontSize:50,color:GOLD,whiteSpace:'nowrap'}}>次のAI</div>
    <div style={{position:'absolute',left:'50%',top:150,transform:`translateX(-50%) scale(${0.8+0.2*k3})`,opacity:o*k3,fontFamily:SANS,fontWeight:900,fontSize:84,color:'#fff',whiteSpace:'nowrap',textShadow:`0 0 24px ${CY}`}}>AIが、<span style={{color:GOLD}}>AIの研究</span>を手伝う</div></>;};
// ===== 4：作り話ではない（ここで一度、明るい画面にひっくり返る。線で描いた報告書） =====
const Sc4:React.FC<{s:number}>=({s})=>{const a=st('s4')-0.2,b=en('s4')+0.2;const o=fo(s,a,b,0.25,0.25);if(o<=0)return null;const kd=pop((s-a)/0.6);const ks=pop((s-at('s4','METR')+0.1)/0.5);const kt=pop((s-at('s4','11月')+0.1)/0.5);
  return <><div style={{position:'absolute',left:'50%',top:250,transform:`translateX(-50%) scale(${0.85+0.15*kd})`,opacity:o,width:900,height:640,background:'#fff',border:`4px solid ${INK}`,boxShadow:'18px 18px 0 rgba(29,35,48,.15)',padding:'44px 60px',boxSizing:'border-box'}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:60,color:INK,whiteSpace:'nowrap'}}>METR 報告書</div>
      <div style={{height:6,background:INK,width:'100%',margin:'12px 0 28px'}}/>
      {[0.95,0.8,0.9,0.6,0.85,0.7,0.88].map((w,i)=><div key={i} style={{height:16,width:`${w*100*cl((s-a-0.3-i*0.12)/0.3)}%`,background:i===2?RED:'#9aa3b4',borderRadius:8,marginBottom:26}}/>)}</div>
    <div style={{position:'absolute',left:'50%',top:90,transform:`translateX(-50%) scale(${0.8+0.2*ks})`,opacity:o*ks,fontFamily:SANS,fontWeight:900,fontSize:88,color:'#fff',background:RED,padding:'4px 50px',whiteSpace:'nowrap',rotate:'-2deg'}}>作り話ではない</div>
    <div style={{position:'absolute',left:1500,top:330,transform:`scale(${0.7+0.3*kt}) rotate(6deg)`,opacity:o*kt,fontFamily:SANS,fontWeight:900,fontSize:54,color:'#fff',background:'#2f7a4f',padding:'8px 28px',whiteSpace:'nowrap'}}>2026年11月5日</div>
    <div style={{position:'absolute',left:1500,top:430,opacity:o*kt,fontFamily:SANS,fontWeight:800,fontSize:36,color:'#2f7a4f',whiteSpace:'nowrap'}}>実際にあったこと</div></>;};
// ===== 5〜7：あなたの来年＝12枠のカレンダー。春夏秋冬の色、最後の冬は赤 =====
const SEA=[ // 1月〜12月 → 季節 (冬,冬,春,春,春,夏,夏,夏,秋,秋,秋,冬)
  3,3,0,0,0,1,1,1,2,2,2,3];
const SC=['#ff9ec0','#7ee0a0','#ffb347','#7fb4ff'];const SN=['春','夏','秋','冬'];
const Cal:React.FC<{s:number}>=({s})=>{const a=st('s5')-0.15;const o=fo(s,a,en('s7')+1.2,0.3,0.6);if(o<=0)return null;
  const t6=at('s6','春'),tn=[t6,at('s6','夏'),at('s6','秋'),at('s6','冬')];const t7=st('s7');const kRed=ease((s-at('s7','冬')+0.1)/0.4);
  const cw=250,ch=170,gx=36,gy=30,W=4*cw+3*gx,X0=(1920-W)/2,Y0=350;
  return <><div style={{position:'absolute',left:'50%',top:150,transform:'translateX(-50%)',opacity:o*pop((s-a)/0.5)*(1-ease((s-t7+0.05)/0.2)),fontFamily:SANS,fontWeight:900,fontSize:84,color:'#fff',whiteSpace:'nowrap',textShadow:`0 0 24px ${CY}`}}>あなたの<span style={{color:GOLD}}>来年</span>の12か月</div>
    {Array.from({length:12},(_,i)=>{const col=i%4,row=Math.floor(i/4);const x=X0+col*(cw+gx),y=Y0+row*(ch+gy);const k=pop((s-a-0.2-i*0.07)/0.4);
      const si=SEA[i];const lit=s>=tn[si];const winter=si===3;const red=winter&&s>=t7;const c=red?RED:(lit?SC[si]:'#5a6a88');const pulse=red?0.75+0.25*Math.sin((s-t7)*9):1;
      return <div key={i} style={{position:'absolute',left:x,top:y,width:cw,height:ch,opacity:o*k,transform:`scale(${0.6+0.4*k})`,border:`4px solid ${c}`,borderRadius:18,background:lit||red?`${c}33`:'rgba(111,211,255,.06)',boxShadow:lit||red?`0 0 ${30*pulse}px ${c}, inset 0 0 24px ${c}55`:`0 0 14px #6fd3ff44`,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:SANS,fontWeight:900,fontSize:64,color:lit||red?'#fff':'#8fa3c8',whiteSpace:'nowrap'}}>{i+1}月</div>;})}
    {tn.map((tt,i)=>{const k=pop((s-tt)/0.4);if(k<=0)return null;return <div key={i} style={{position:'absolute',left:X0+W+40,top:Y0+i*100,opacity:o*k,transform:`scale(${0.6+0.4*k})`,fontFamily:SANS,fontWeight:900,fontSize:68,color:i===3&&kRed>0.3?RED:SC[i],textShadow:`0 0 20px ${i===3&&kRed>0.3?RED:SC[i]}`,whiteSpace:'nowrap'}}>{SN[i]}</div>;})}
    <div style={{position:'absolute',left:X0,top:262,opacity:o*pop((s-a-0.5)/0.4),display:'flex',gap:0,alignItems:'center',fontFamily:SANS,fontWeight:900,fontSize:30,color:'#fff',background:'#4a6fa5',padding:'5px 22px',whiteSpace:'nowrap'}}>予測　誰がいつ何を予想したかを、このあと順に見ていきます</div></>;};
const S7:React.FC<{s:number}>=({s})=>{const o=fo(s,st('s7')-0.05,en('s7')+1.2,0.2,0.7);const k=pop((s-st('s7')-0.05)/0.5);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:92,transform:`translateX(-50%) scale(${0.8+0.2*k})`,opacity:o,fontFamily:SANS,fontWeight:900,fontSize:68,color:'#fff',background:'rgba(255,90,77,.9)',padding:'4px 50px',whiteSpace:'nowrap',boxShadow:`0 0 40px ${RED}`}}>最後の冬が、一番やっかい</div>;};
// ===== 右上：超知能まであと12か月（出ずっぱりの定点）と、再生速度 =====
const Hud:React.FC<{s:number}>=({s})=>{const on=fo(s,st('s2')-0.1,9999,0.3,1)*(1-lightK(s)*0.0);if(on<=0)return null;const dark=lightK(s)<0.5;const sp=s>=at('s1','あと');
  return <><div style={{position:'absolute',right:60,top:44,opacity:on,textAlign:'center',color:dark?'#fff':INK,background:dark?'rgba(20,28,48,.8)':'rgba(255,255,255,.85)',border:`3px solid ${dark?CY:INK}`,padding:'8px 26px 10px'}}>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:24,letterSpacing:2,whiteSpace:'nowrap'}}>超知能まで</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:50,whiteSpace:'nowrap',lineHeight:1.1}}>あと <span style={{color:RED,fontSize:64}}>12</span> か月</div></div>
    <div style={{position:'absolute',left:60,top:44,opacity:on,display:'flex',alignItems:'center',gap:12,fontFamily:SANS,fontWeight:900,fontSize:48,color:dark?'#fff':INK,whiteSpace:'nowrap'}}><svg width={52} height={52} viewBox="-30 -30 60 60"><circle r={26} fill="none" stroke={sp?RED:CY} strokeWidth={4}/><polygon points="-8,-14 -8,14 15,0" fill={dark?'#fff':INK}/></svg><span style={{textShadow:sp?`0 0 16px ${RED}`:'none',color:sp?RED:undefined}}>{sp?'1.9x':'1.0x'}</span></div></>;};
const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.2){i=k;break;}}if(i<0)return null;const tx=T[i];
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=24)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  const stroke='-3px -3px 0 #000,3px -3px 0 #000,-3px 3px 0 #000,3px 3px 0 #000,0 3px 0 #000,0 -3px 0 #000,3px 0 0 #000,-3px 0 0 #000';
  return <div style={{position:'absolute',left:0,right:0,bottom:70,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#fff',letterSpacing:2,textShadow:stroke}}>{show}</div>;};
export const Cine12s:React.FC=()=>{const [fh]=React.useState(()=>delayRender('fonts12s'));React.useEffect(()=>{zfontsReady().then(()=>continueRender(fh));},[fh]);
  const f=useCurrentFrame();const s=f/FPS;const END=CS_DUR/FPS;const fr=(t:number)=>Math.round(t*FPS);
  const sfx:[string,number,number][]=[['pon',0.2,0.8],['don',at('s1','あと'),0.5],['shu',st('s2')+0.2,0.7],['pon',at('s2','2倍速'),0.7],['pon',st('s3'),0.5],['shu',at('s3','AIの研究'),0.6],['kachi',st('s4')-0.1,0.9],['don',at('s4','METR'),0.7],['pon',st('s5')],['kachi',at('s6','春'),0.9],['kachi',at('s6','夏'),0.9],['kachi',at('s6','秋'),0.9],['kachi',at('s6','冬'),0.9],['don',at('s7','冬'),0.9]].map(a=>[a[0] as string,a[1] as number,(a[2] as number)||0.6]);
  return <AbsoluteFill style={{background:BG}}><Bg s={s}/>
    <TextRoot><Sc1 s={s}/><Sc2 s={s}/><Sc3 s={s}/><Sc4 s={s}/><Cal s={s}/><S7 s={s}/><Hud s={s}/><Sub s={s}/></TextRoot>
    {DUR.map((d,i)=><Sequence key={i} from={fr(ST[i])} layout="none"><Audio src={staticFile(`z12s/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {sfx.map(([n,t,v],i)=><Sequence key={'x'+i} from={fr(t)} layout="none"><Audio src={staticFile(`z12s/${n}.wav`)} volume={v}/></Sequence>)}
    <Audio src={staticFile('z12s/bgm.mp3')} volume={(g:number)=>{const t=g/FPS;const sil=t>en('s7')+0.05?0.3:1;return 0.16*Math.min(1,t/0.5)*sil*Math.min(1,Math.max(0,(END-t)/1.0));}}/>
    <AbsoluteFill style={{background:'#000',opacity:Math.max(cl(1-s/0.2),cl((s-(END-0.5))/0.5))}}/>
  </AbsoluteFill>;};
export const Root12s=()=><Composition id="Cine12s" component={Cine12s} durationInFrames={CS_DUR} fps={30} width={1920} height={1080}/>;
