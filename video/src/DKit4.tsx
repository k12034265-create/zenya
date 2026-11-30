// ジオラマ部品キット 第4弾（長尺の解説で毎回使う「進行用の共通部品」と「例えの小道具」）
// 3D部品は {p,rot,s} で置ける。2Dの札（HUD・カード類）は 3D の上に重ねる HTML 部品。発光は控えめ。
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {rnd} from './Pilot';
import {D,B,Cy,Sp,Tor,Pl,Blob,txt,mkTex,woodTex,mottle,Doll} from './DKit';

const SANS='"Noto Sans CJK JP","Hiragino Sans",sans-serif';
const SERIF='"Noto Serif CJK JP","Hiragino Mincho ProN",serif';
const wd=()=>woodTex('#9a6b50','#7a5038',2,5);

// ================= 3D：例えの小道具 =================
// 歯車（噛み合って回る）: items=[{label,c,r}] を左から順に噛み合わせる。spin=回転量（f*0.03 など）
const gearGeo=(r:number,teeth:number)=>{const sh=new THREE.Shape();const ri=r*0.84,ro=r;for(let i=0;i<teeth*2;i++){const a0=i/(teeth*2)*Math.PI*2,a1=(i+1)/(teeth*2)*Math.PI*2;const rr=i%2?ri:ro;const m=(a1-a0)*0.18;if(i===0)sh.moveTo(Math.cos(a0+m)*rr,Math.sin(a0+m)*rr);sh.lineTo(Math.cos(a0+m)*rr,Math.sin(a0+m)*rr);sh.lineTo(Math.cos(a1-m)*rr,Math.sin(a1-m)*rr);}
  const h=new THREE.Path();h.absarc(0,0,r*0.18,0,Math.PI*2,true);sh.holes.push(h);const g=new THREE.ExtrudeGeometry(sh,{depth:0.18,bevelEnabled:true,bevelThickness:0.025,bevelSize:0.02,bevelSegments:2});g.translate(0,0,-0.09);return g;};
export const Gears:React.FC<any>=({p=[0,0,0],rot=0,s=1,items=[{label:'計算機',c:D.blue,r:0.9},{label:'賢さ',c:D.mint,r:0.7},{label:'売上',c:D.yel,r:0.9},{label:'投資',c:D.red,r:0.7}],spin=0,stand=true})=>{
  const L=useMemo(()=>{let x=0;const out:any[]=[];items.forEach((it:any,i:number)=>{if(i>0){const pr=items[i-1].r;x+=(pr+it.r)*0.93;}out.push({...it,x,teeth:Math.round(it.r*14)});});const mid=x/2;return out.map(o=>({...o,x:o.x-mid,g:gearGeo(o.r,o.teeth)}));},[JSON.stringify(items.map((i:any)=>i.r))]);
  const maxR=Math.max(...items.map((i:any)=>i.r));
  return <group position={p} rotation={[0,rot,0]} scale={s}>{stand&&<><Blob s={[L.length*0.9,0.5]}/><B p={[0,0.08,0]} s={[L[L.length-1].x*2+maxR*2+0.4,0.16,0.7]} c={D.woodD} map={wd()}/><B p={[0,maxR+0.75,-0.2]} s={[L[L.length-1].x*2+maxR*2+0.2,maxR*2+1.3,0.1]} c="#efe6d6" map={mottle('#efe6d6',0.05)}/></>}
    {L.map((g:any,i:number)=>{const dir=i%2?-1:1;const ang=spin*dir*(1/g.r)+(i%2?Math.PI/g.teeth:0);return <group key={i} position={[g.x,maxR+1.0,0]}>
      <group rotation={[0,0,ang]}><mesh geometry={g.g} castShadow receiveShadow><meshStandardMaterial color={g.c} map={mottle(g.c,0.06)} roughness={0.7}/></mesh></group>
      <Cy p={[0,0,0.02]} r1={g.r*0.16} h={0.32} c="#e3ddd0" r={[Math.PI/2,0,0]}/>
      {g.label&&<Pl p={[0,-maxR-0.62+(maxR-g.r)*0,0.2]} s={[1.3,0.4]} map={txt(g.label,{w:390,h:120,bg:'#fffdf6',fg:'#3a3028',size:78,border:'#c9b89c'})}/>}</group>;})}</group>;};

// ビーズの紐でS字カーブ: prog=何割まで並んだか(0〜1)、c=色、labels=[[割合,文字]] で途中に札
export const BeadCurve:React.FC<any>=({p=[0,0,0],rot=0,s=1,prog=1,n=46,c=D.blue,w=4,h=2.4,labels=[],mark=-1,board=true,k=9,mid=0.5})=>{
  const pts=useMemo(()=>Array.from({length:n},(_,i)=>{const t=i/(n-1);const y=1/(1+Math.exp(-k*(t-mid)));return [(t-0.5)*w,0.25+y*h];}),[n,w,h,k,mid]);
  const shown=Math.round(n*Math.max(0,Math.min(1,prog)));
  return <group position={p} rotation={[0,rot,0]} scale={s}>{board&&<><Blob s={[w*0.6,0.5]}/>{[-1,1].map(q=><Cy key={q} p={[q*(w/2+0.2),(h+0.7)/2,-0.12]} r1={0.04} h={h+0.7} c="#9aa7b5"/>)}<B p={[0,(h+0.6)/2,-0.1]} s={[w+0.6,h+0.8,0.06]} c="#fdfdfb" map={gridTex()}/></>}
    {pts.slice(0,shown).map((q,i)=><Sp key={i} p={[q[0],q[1],0.02]} r={0.085} c={i===mark?D.yel:c} rough={0.35}/>)}
    {mark>=0&&mark<shown&&<Sp p={[pts[mark][0],pts[mark][1],0.03]} r={0.16} c={D.yel} rough={0.4}/>}
    {labels.map((l:any,i:number)=>{const q=pts[Math.min(n-1,Math.round(l[0]*(n-1)))];return <Pl key={i} p={[q[0]+0.15,q[1]+0.42,0.05]} s={[1.5,0.34]} map={txt(l[1],{w:440,h:100,bg:'#fffdf6',fg:'#22283a',size:60,border:'#22283a'})}/>;})}</group>;};
const gridTex=()=>mkTex('grid',512,320,x=>{x.fillStyle='#fdfdfb';x.fillRect(0,0,512,320);x.strokeStyle='rgba(120,140,170,.25)';x.lineWidth=1;for(let i=0;i<=512;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,320);x.stroke();}for(let j=0;j<=320;j+=32){x.beginPath();x.moveTo(0,j);x.lineTo(512,j);x.stroke();}x.strokeStyle='#2a3350';x.lineWidth=4;x.beginPath();x.moveTo(30,10);x.lineTo(30,292);x.lineTo(505,292);x.stroke();});

// 方眼のグラフ板（イーゼル付き）: pts=[0〜1,0〜1]の点列、prog=線をどこまで描いたか、rider='car'|'ball'|'' 先端に乗る物、fc=予想の点線（同じ形式）
export const GraphBoard:React.FC<any>=({p=[0,0,0],rot=0,s=1,pts=[[0,0.05],[0.3,0.12],[0.55,0.3],[0.75,0.6],[1,0.95]],prog=1,c=D.red,fc,fcProg=1,w=4,h=2.6,title='',rider='ball',xl=[]})=>{
  const toW=(q:number[])=>[(q[0]-0.5)*w*0.9+0.08,0.35+q[1]*(h*0.82)];
  const seg=(arr:number[][],pr:number)=>{const L:number[][]=[];const tot=arr.length-1;const e=pr*tot;for(let i=0;i<tot;i++){if(i>=e)break;const a=arr[i],b=arr[i+1];const t=Math.min(1,e-i);L.push([a[0],a[1],a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}return L;};
  const line=seg(pts,prog);const tip=line.length?[line[line.length-1][2],line[line.length-1][3]]:pts[0];
  const Rod2=({a,b,col,th=0.06,dash=false}:any)=>{const A=toW(a),Bq=toW(b);const dx=Bq[0]-A[0],dy=Bq[1]-A[1];const len=Math.hypot(dx,dy);const ang=Math.atan2(dy,dx);if(dash){const n=Math.max(1,Math.floor(len/0.16));return <>{Array.from({length:n},(_,k)=>{const t=(k+0.3)/n;return <B key={k} p={[A[0]+dx*t,A[1]+dy*t,0.03]} s={[len/n*0.55,th,0.03]} r={[0,0,ang]} c={col} rad={0.01}/>;})}</>;}return <B p={[(A[0]+Bq[0])/2,(A[1]+Bq[1])/2,0.03]} s={[len+th*0.6,th,0.04]} r={[0,0,ang]} c={col} rad={0.015}/>;};
  const T=toW(tip);
  return <group position={p} rotation={[0,rot,0]} scale={s}><Blob s={[w*0.6,0.5]}/>{[-1,1].map(q=><React.Fragment key={q}><Cy p={[q*(w/2+0.15),(h+0.6)/2,-0.15]} r1={0.05} h={h+0.6} c={D.woodD}/><B p={[q*(w/2+0.15),0.04,0]} s={[0.12,0.08,0.9]} c={D.woodD}/></React.Fragment>)}
    <B p={[0,h/2+0.2,-0.08]} s={[w+0.3,h+0.3,0.08]} c="#d9d4cc" rad={0.03}/><Pl p={[0,h/2+0.2,-0.035]} s={[w+0.1,h+0.1]} map={gridTex()}/>
    {title&&<Pl p={[-w/2+1.0,h+0.08,-0.02]} s={[1.8,0.32]} map={txt(title,{w:520,h:92,bg:'none',fg:'#2a3350',size:58})}/>}
    {xl.map((l:string,i:number)=><Pl key={i} p={[(i/(Math.max(1,xl.length-1))-0.5)*w*0.85+0.1,0.16,-0.02]} s={[0.7,0.2]} map={txt(l,{w:240,h:70,bg:'none',fg:'#5a6378',size:48})}/>)}
    {fc&&seg(fc,fcProg).map((L:any,i:number)=><Rod2 key={'f'+i} a={[L[0],L[1]]} b={[L[2],L[3]]} col="#6b8fd6" th={0.05} dash/>)}
    {line.map((L:any,i:number)=><Rod2 key={i} a={[L[0],L[1]]} b={[L[2],L[3]]} col={c}/>)}
    {rider==='ball'&&<Sp p={[T[0],T[1],0.1]} r={0.13} c={D.yel} rough={0.4}/>}
    {rider==='car'&&<group position={[T[0],T[1]+0.08,0.12]} rotation={[0,0,line.length?Math.atan2(toW([line[line.length-1][2],line[line.length-1][3]])[1]-toW([line[line.length-1][0],line[line.length-1][1]])[1],toW([line[line.length-1][2],line[line.length-1][3]])[0]-toW([line[line.length-1][0],line[line.length-1][1]])[0]):0]}><B p={[0,0.05,0]} s={[0.42,0.1,0.2]} c={D.red} rad={0.03}/><B p={[-0.02,0.13,0]} s={[0.14,0.08,0.14]} c="#fffdf6" rad={0.02}/>{[-0.15,0.15].map(x=><Cy key={x} p={[x,0,0.11]} r1={0.055} h={0.05} c="#2b2b30" r={[Math.PI/2,0,0]}/>)}</group>}</group>;};

// ビー玉（碁石）の山: n=個数、grow=0〜1（何割積んだか）、flat=卓の上に並べる数（12個を3×4など）
export const MarbleHeap:React.FC<any>=({p=[0,0,0],s=1,n=220,grow=1,r=0.09,seed=2,felt=true,feltS=[3.2,2.2]})=>{
  const L=useMemo(()=>{const rr=rnd(seed+90);const cs=['#e0453a','#2f86d6','#f1c75b','#4fc97f','#f08f4a','#9a7fd6','#f2a3b3','#fffdf6'];const out:any[]=[];const R=Math.cbrt(n)*r*1.15;for(let i=0;i<n;i++){const a=rr()*Math.PI*2,d=Math.sqrt(rr())*R;const y=Math.max(0,(R-d)*0.9)*rr()+r;out.push([Math.cos(a)*d,y,Math.sin(a)*d,cs[Math.floor(rr()*cs.length)]]);}return out.sort((a,b)=>a[1]-b[1]);},[n,r,seed]);
  const k=Math.round(L.length*Math.max(0,Math.min(1,grow)));
  return <group position={p} scale={s}>{felt&&<><Blob s={[feltS[0]*0.55,feltS[1]*0.55]}/><B p={[0,0.04,0]} s={[feltS[0],0.08,feltS[1]]} c="#3f7d5a" map={mottle('#3f7d5a',0.08)} rad={0.03}/></>}<group position={[0,felt?0.08:0,0]}>{L.slice(0,k).map((m:any,i:number)=><Sp key={i} p={[m[0],m[1],m[2]]} r={r} c={m[3]} rough={0.25}/>)}</group></group>;};

// 数の階段（1→10→100→1000…）: 箱がひと桁ごとに大きくなる。hi=今いる段、who=人形を乗せる段
export const NumStairs:React.FC<any>=({p=[0,0,0],rot=0,s=1,labels=['1','10','100','1000'],hi=-1,who=-1,colors=[D.pink,'#f1e0d6',D.mint,D.blue,D.yel]})=>{
  const L=useMemo(()=>{let x=0;return labels.map((_:any,i:number)=>{const sz=0.55+i*0.45;const o={x:x+sz/2,sz};x+=sz+0.05;return o;});},[labels.length]);const mid=(L[L.length-1].x+L[L.length-1].sz/2)/2;
  return <group position={p} rotation={[0,rot,0]} scale={s}>{L.map((b:any,i:number)=>{const c=i===hi?D.yel:colors[i%colors.length];return <group key={i} position={[b.x-mid,0,0]}><Blob s={[b.sz*0.6,b.sz*0.6]}/><B p={[0,b.sz/2,0]} s={[b.sz,b.sz,b.sz]} c={c} map={mottle(c,0.06)} rad={0.04}/><Pl p={[0,b.sz/2,b.sz/2+0.006]} s={[b.sz*0.86,b.sz*0.42]} map={txt(labels[i],{w:400,h:200,bg:'#fffdf6',fg:'#22283a',size:130,border:'#22283a'})}/>{i===who&&<Doll p={[0,b.sz,0]} s={0.42} kind="m" suit base={false}/>}</group>;})}</group>;};

// 2本の撚りロープ（オレンジ/青）: 2つの要因の掛け算。twist=ねじれの量
export const TwistRope:React.FC<any>=({p=[0,0,0],rot=0,s=1,len=4,twist=4,ca=D.org,cb=D.blue,r=0.07,rad=0.1})=>{
  const mk=(ph:number)=>{const pts=Array.from({length:80},(_,i)=>{const t=i/79;const a=t*twist*Math.PI*2+ph;return new THREE.Vector3((t-0.5)*len,Math.cos(a)*rad,Math.sin(a)*rad);});return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),160,r,10,false);};
  const ga=useMemo(()=>mk(0),[len,twist,r,rad]),gb=useMemo(()=>mk(Math.PI),[len,twist,r,rad]);
  return <group position={p} rotation={[0,rot,0]} scale={s}><mesh geometry={ga} castShadow><meshStandardMaterial color={ca} roughness={0.8} map={fabric2(ca)}/></mesh><mesh geometry={gb} castShadow><meshStandardMaterial color={cb} roughness={0.8} map={fabric2(cb)}/></mesh></group>;};
const fabric2=(c:string)=>mkTex('rope'+c,64,64,x=>{x.fillStyle=c;x.fillRect(0,0,64,64);x.strokeStyle='rgba(0,0,0,.12)';x.lineWidth=3;for(let i=-64;i<64;i+=8){x.beginPath();x.moveTo(i,0);x.lineTo(i+64,64);x.stroke();}},[6,1]);

// 虫眼鏡: 何かを調べる。rz=傾き
export const Magnifier:React.FC<any>=({p=[0,0,0],rot=0,rz=-0.6,s=1,rx=0})=>(<group position={p} rotation={[rx,rot,rz]} scale={s}><Tor r={0.55} t={0.07} c="#3a3a40" metal={0.4} rough={0.4} rot={[0,0,0]}/><mesh><circleGeometry args={[0.52,40]}/><meshPhysicalMaterial color="#eaf6ff" transparent opacity={0.22} roughness={0.05}/></mesh><B p={[0,-0.95,0]} s={[0.14,0.8,0.14]} c={D.woodD} map={wd()} rad={0.05}/><Cy p={[0,-0.55,0]} r1={0.09} h={0.08} c="#3a3a40" metal={0.4}/></group>);

// モザイク壁（色とりどりのタイル）: AIの中身・大量のデータ。cols×rows、lit=一部を明るく
export const MosaicWall:React.FC<any>=({p=[0,0,0],rot=0,s=1,cols=16,rows=10,size=0.22,seed=4,hi=[]})=>{const tex=mkTex('mosaic'+cols+rows+seed,cols*16,rows*16,x=>{const r=rnd(seed+30);const cs=['#e0453a','#f08f4a','#f1c75b','#b6d95a','#4fc97f','#4fb8c9','#2f86d6','#9a7fd6','#f2a3b3'];for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){x.fillStyle=cs[Math.floor(r()*cs.length)];x.fillRect(i*16+1,j*16+1,14,14);}x.fillStyle='#f4efe6';});
  const W=cols*size,H=rows*size;return <group position={p} rotation={[0,rot,0]} scale={s}><Blob s={[W*0.5,0.4]}/><B p={[0,H/2+0.1,-0.06]} s={[W+0.2,H+0.2,0.1]} c="#f4efe6" rad={0.03}/><Pl p={[0,H/2+0.1,0.0]} s={[W,H]} map={tex}/>{hi.map((q:number[],i:number)=><B key={i} p={[(q[0]+0.5-cols/2)*size,(rows-q[1]-0.5)*size+0.1,0.03]} s={[size*0.9,size*0.9,0.04]} c="#fffdf6" rad={0.01}/>)}</group>;};

// ================= 3D：進行用の共通部品 =================
// 付箋ボード（コルク）: n=付箋の数、big=大きく見せる1枚の文字（なしなら空）、title=上の札
export const StickyBoard:React.FC<any>=({p=[0,0,0],rot=0,s=1,w=4,h=2.4,n=40,seed=3,big='',title='',stand=true})=>{
  const L=useMemo(()=>{const r=rnd(seed+50);const cs=['#f7e27a','#f6b6c8','#a8d8f0','#b9e3a4','#f8c58a','#d8c4ea'];return Array.from({length:n},()=>[(r()-0.5)*(w-0.5),(r()-0.5)*(h-0.5),cs[Math.floor(r()*cs.length)],(r()-0.5)*0.25]);},[n,w,h,seed]);
  const cork=mkTex('cork',256,256,x=>{x.fillStyle='#c79a63';x.fillRect(0,0,256,256);const r=rnd(77);for(let i=0;i<2500;i++){x.fillStyle=`rgba(${r()>0.5?'90,55,20':'235,200,150'},${0.15+r()*0.3})`;x.fillRect(r()*256,r()*256,1+r()*2.5,1+r()*2.5);}},[2,1.4]);
  const y0=stand?h/2+0.5:0;
  return <group position={p} rotation={[0,rot,0]} scale={s}>{stand&&<><Blob s={[w*0.55,0.5]}/>{[-1,1].map(q=><Cy key={q} p={[q*(w/2-0.3),y0/2,-0.1]} r1={0.05} h={y0+h/2} c={D.woodD}/>)}</>}
    <B p={[0,y0,-0.06]} s={[w+0.2,h+0.2,0.1]} c={D.woodD} map={wd()} rad={0.03}/><Pl p={[0,y0,-0.005]} s={[w,h]} map={cork}/>
    {L.map((q:any,i:number)=><group key={i} position={[q[0],y0+q[1],0.01+i*0.0008]} rotation={[0,0,q[3]]}><Pl s={[0.36,0.36]} c={q[2]}/><Sp p={[0,0.14,0.02]} r={0.025} c={D.red} rough={0.4}/></group>)}
    {big&&<group position={[0,y0,0.08]} rotation={[0,0,-0.04]}><B s={[1.7,1.3,0.02]} c="#f7e27a" rad={0.01}/><Pl p={[0,0,0.012]} s={[1.6,1.2]} map={txt(big,{w:520,h:390,bg:'#f7e27a',fg:'#2a2418',size:96})}/><Sp p={[0,0.56,0.04]} r={0.05} c={D.red} rough={0.4}/></group>}
    {title&&<group position={[0,y0+h/2+0.28,0]}><B s={[1.9,0.45,0.08]} c="#2b2b30" rad={0.04}/><Pl p={[0,0,0.045]} s={[1.8,0.38]} map={txt(title,{w:520,h:110,bg:'#2b2b30',fg:'#fffdf6',size:68})}/></group>}</group>;};

// 番号タグの掲示（今日集めるもの）: items=['〇〇',...]、shown=いくつ吊るしたか、hi=光らせる番号(0始まり)
export const TagBoard:React.FC<any>=({p=[0,0,0],rot=0,s=1,items=['その1','その2','その3','その4','その5'],shown=99,hi=-1,cols=5,title='今日集めるもの'})=>{
  const rows=Math.ceil(items.length/cols);const W=cols*1.15+0.4,H=rows*1.1+0.9;
  return <group position={p} rotation={[0,rot,0]} scale={s}><Blob s={[W*0.55,0.5]}/>{[-1,1].map(q=><Cy key={q} p={[q*(W/2-0.2),(H+0.6)/2,-0.1]} r1={0.05} h={H+0.6} c={D.woodD}/>)}
    <B p={[0,H/2+0.5,-0.06]} s={[W,H,0.1]} c="#efe6d6" map={mottle('#efe6d6',0.05)} rad={0.03}/><Pl p={[0,H+0.25,0.0]} s={[W-0.4,0.42]} map={txt(title,{w:640,h:100,bg:'none',fg:'#3a3028',size:70})}/>
    {items.map((t:string,i:number)=>{if(i>=shown)return null;const cx=(i%cols-(cols-1)/2)*1.15,cy=H-0.05-(Math.floor(i/cols)+0.5)*1.1;const on=i===hi;return <group key={i} position={[cx,cy,0.02]}><Cy p={[0,0.38,0]} r1={0.03} h={0.04} c="#9aa7b5" r={[Math.PI/2,0,0]}/><B p={[0,0.27,0]} s={[0.01,0.2,0.01]} c="#8a7a64"/><B p={[0,-0.08,0]} s={[1.0,0.62,0.04]} c={on?D.yel:'#fffdf6'} rad={0.04}/><Pl p={[0,-0.08,0.024]} s={[0.96,0.58]} map={txt(String(i+1),{w:300,h:180,bg:'none',fg:on?'#22283a':D.red,size:80,sub:t,subSize:30})}/></group>;})}</group>;};

// 黒い電光表示（角丸の黒箱＋オレンジ数字）: tab=上に付く小札（「料金」など）
export const LedSign:React.FC<any>=({p=[0,0,0],rot=0,s=1,text='1時間 600円',tab='',w=3.2,h=1.1,fg='#ffb347',stand=true})=>(<group position={p} rotation={[0,rot,0]} scale={s}>{stand&&<><Blob s={[w*0.45,0.5]}/><Cy p={[0,0.45,-0.05]} r1={0.08} h={0.9} c="#3a3a40"/><B p={[0,0.04,0]} s={[1.0,0.08,0.6]} c="#3a3a40"/></>}
  <group position={[0,stand?0.9+h/2:0,0]}><B s={[w,h,0.4]} c="#24242a" rad={0.16}/><Pl p={[0,0,0.205]} s={[w-0.3,h-0.25]} map={txt(text,{w:800,h:Math.round(800*(h-0.25)/(w-0.3)),bg:'#24242a',fg,size:200,font:SANS})}/>
  {tab&&<group position={[0,h/2+0.12,0.05]}><B s={[1.0,0.3,0.2]} c={D.yel} rad={0.06}/><Pl p={[0,0,0.105]} s={[0.92,0.24]} map={txt(tab,{w:300,h:80,bg:D.yel,fg:'#2a2418',size:60})}/></group>}</group></group>);

// 大きい立体数字（金・黄）: 衝撃の数字を地面に立てる。text='100倍'
export const BigNum3D:React.FC<any>=({p=[0,0,0],rot=0,s=1,text='100倍',c='#e3b341',w=4,h=1.3,side='#a5771f'})=>{const tex=mkTex('bn'+text+c,1024,Math.round(1024*h/w),x=>{const H=Math.round(1024*h/w);x.clearRect(0,0,1024,H);x.font=`900 ${H*0.82}px ${SANS}`;x.textAlign='center';x.textBaseline='middle';let sz=H*0.82;const mw=x.measureText(text).width;if(mw>980){sz=sz*980/mw;x.font=`900 ${sz}px ${SANS}`;}x.lineJoin='round';x.strokeStyle=side;x.lineWidth=sz*0.12;x.strokeText(text,512,H/2);x.fillStyle=c;x.fillText(text,512,H/2);x.fillStyle='rgba(255,255,255,.35)';x.fillText(text,512,H/2-sz*0.04);x.fillStyle=c;x.fillText(text,512,H/2+sz*0.01);});
  return <group position={p} rotation={[0,rot,0]} scale={s}>{Array.from({length:7},(_,k)=><Pl key={k} p={[0,h/2+0.02,-k*0.018]} s={[w,h]} map={tex} c={k===0?'#ffffff':'#c9a050'}/>)}<Blob s={[w*0.45,0.3]}/></group>;};

// 観客スタンド（2つの立場の対比）: sign=屋根の看板、n=人数、banner=手前の横断幕、c=屋根の色
export const Grandstand:React.FC<any>=({p=[0,0,0],rot=0,s=1,sign='作る側の人',banner='',n=14,c=D.red,seed=1,cheer=0})=>{
  const L=useMemo(()=>{const r=rnd(seed+20);const cs=['#d98c8c','#8cb4d9','#e6c37a','#9cc9a0','#c7a6dc','#f0b08a','#4a5878'];return Array.from({length:n},(_,i)=>({row:i%3,x:(Math.floor(i/3)-(Math.ceil(n/3)-1)/2)*0.55+(i%3)*0.12,c:cs[Math.floor(r()*cs.length)],k:r()>0.5?'m':'w',ph:r()*6}));},[n,seed]);const W=Math.ceil(n/3)*0.55+0.8;
  return <group position={p} rotation={[0,rot,0]} scale={s}><Blob s={[W*0.55,0.9]}/>{[0,1,2].map(r=><B key={r} p={[0,0.18+r*0.3,-r*0.5]} s={[W,0.36+r*0.6,0.5]} c={r%2?'#e9e2d6':'#f4efe6'} map={mottle('#efe8dc',0.05)} rad={0.02}/>)}
    {L.map((d:any,i:number)=><Doll key={i} p={[d.x,0.36+d.row*0.6,-d.row*0.5+0.05]} s={0.34} kind={d.k} body={d.c} base={false} armL={cheer?2.4+Math.sin(cheer+d.ph)*0.4:0} armR={cheer?2.4+Math.cos(cheer+d.ph)*0.4:0}/>)}
    {[-1,1].map(q=><Cy key={q} p={[q*(W/2-0.05),1.4,-1.2]} r1={0.05} h={2.8} c="#8a7a64"/>)}<B p={[0,2.85,-0.7]} s={[W+0.3,0.1,1.5]} r={[0.18,0,0]} c={c} map={mottle(c,0.06)} rad={0.03}/>
    <group position={[0,3.25,-0.75]}><B s={[Math.min(W,3.6),0.55,0.1]} c="#2b2b30" rad={0.05}/><Pl p={[0,0,0.055]} s={[Math.min(W,3.6)-0.1,0.46]} map={txt(sign,{w:760,h:Math.round(760*0.46/(Math.min(W,3.6)-0.1)),bg:'#2b2b30',fg:'#ffd166',size:96})}/></group>
    {banner&&<group position={[0,0.5,0.32]}><B s={[Math.min(W-0.2,3.2),0.5,0.03]} c="#fffdf6" rad={0.01}/><Pl p={[0,0,0.02]} s={[Math.min(W-0.2,3.2)-0.08,0.44]} map={txt(banner,{w:760,h:Math.round(760*0.44/(Math.min(W-0.2,3.2)-0.08)),bg:'#fffdf6',fg:D.red,size:90})}/></group>}</group>;};

// ○×の採点ボード: cols=[{title,marks:['o','x',...]}]、shown=何個まで出したか
export const OXBoard:React.FC<any>=({p=[0,0,0],rot=0,s=1,cols=[{title:'技術の予想',marks:['o','o','o','x']},{title:'社会の予想',marks:['x','o','x','o']}],shown=99})=>{
  const W=cols.length*1.7+0.3,rows=Math.max(...cols.map((c:any)=>c.marks.length)),H=rows*0.55+0.9;
  return <group position={p} rotation={[0,rot,0]} scale={s}><Blob s={[W*0.5,0.5]}/>{[-1,1].map(q=><Cy key={q} p={[q*(W/2-0.15),(H+0.5)/2,-0.1]} r1={0.05} h={H+0.5} c="#9aa7b5"/>)}<B p={[0,H/2+0.4,-0.05]} s={[W,H,0.08]} c="#3a3a40" rad={0.03}/><Pl p={[0,H/2+0.4,-0.005]} s={[W-0.12,H-0.12]} c="#fdfdfb"/>
    {cols.map((c:any,i:number)=>{const x=(i-(cols.length-1)/2)*1.7;let cnt=0;cols.slice(0,i).forEach((cc:any)=>cnt+=cc.marks.length);return <group key={i} position={[x,0,0]}><B p={[0,H+0.05,0.0]} s={[1.6,0.42,0.03]} c={i%2?'#4a78c8':D.red} rad={0.01}/><Pl p={[0,H+0.05,0.02]} s={[1.5,0.36]} map={txt(c.title,{w:440,h:104,bg:i%2?'#4a78c8':D.red,fg:'#fff',size:60})}/>{i>0&&<B p={[-0.85,H/2+0.3,0]} s={[0.02,H-0.4,0.02]} c="#9aa7b5"/>}
      {c.marks.map((m:string,k:number)=>cnt+k<shown&&<group key={k} position={[0,H-0.45-k*0.55,0.03]}>{m==='o'?<Tor r={0.18} t={0.035} c={D.red}/>:<group>{[1,-1].map(q=><B key={q} s={[0.46,0.07,0.03]} r={[0,0,q*Math.PI/4]} c="#2f5fb8" rad={0.01}/>)}</group>}</group>)}</group>;})}</group>;};

// 温度計型の縦ゲージ（3D）: v=0〜1、top=上の札（目標）、label=下の札
export const ThermoGauge:React.FC<any>=({p=[0,0,0],rot=0,s=1,v=0.5,h=3,top='目標',label='',c=D.red})=>(<group position={p} rotation={[0,rot,0]} scale={s}><Blob s={[0.6,0.5]}/><Cy p={[0,0.08,0]} r1={0.45} h={0.16} c={D.woodD} map={wd()}/><Sp p={[0,0.45,0]} r={0.3} c={c} rough={0.5}/><Cy p={[0,0.45+h/2,0]} r1={0.17} h={h} c="#eef2f6" o={0.55} rough={0.1}/><Cy p={[0,0.45+h*Math.max(0.02,Math.min(1,v))/2,0]} r1={0.12} h={h*Math.max(0.02,Math.min(1,v))} c={c} rough={0.5}/>
  {Array.from({length:6},(_,k)=><B key={k} p={[0.2,0.45+h*(k+1)/6,0]} s={[0.12,0.025,0.02]} c="#5a6378"/>)}<group position={[0,0.75+h,0]}><B s={[1.4,0.42,0.08]} c="#2b2b30" rad={0.04}/><Pl p={[0,0,0.045]} s={[1.32,0.36]} map={txt(top,{w:440,h:120,bg:'#2b2b30',fg:'#ffd166',size:78})}/></group>{label&&<Pl p={[0,0.08,0.5]} s={[1.3,0.26]} rot={[-1.2,0,0]} map={txt(label,{w:420,h:84,bg:'none',fg:'#3a3028',size:56})}/>}</group>);

// 計器盤（丸メーター並び）: items=[{label,v}]（v=0〜1）
export const GaugePanel:React.FC<any>=({p=[0,0,0],rot=0,s=1,items=[{label:'予想A',v:0.3},{label:'予想B',v:0.8},{label:'ブレーキ',v:0.55}]})=>{const W=items.length*1.35+0.3;
  return <group position={p} rotation={[0,rot,0]} scale={s}><Blob s={[W*0.5,0.5]}/><B p={[0,0.75,-0.1]} s={[W,1.5,0.3]} c="#7a5a3e" map={wd()} rad={0.08}/>{items.map((it:any,i:number)=>{const x=(i-(items.length-1)/2)*1.35;const face=mkTex('gp'+it.label,256,256,X=>{X.fillStyle='#fffdf6';X.beginPath();X.arc(128,128,126,0,7);X.fill();X.strokeStyle='#3a3028';X.lineWidth=3;for(let k=0;k<=10;k++){const a=Math.PI*0.75+k/10*Math.PI*1.5;X.beginPath();X.moveTo(128+Math.cos(a)*100,128+Math.sin(a)*100);X.lineTo(128+Math.cos(a)*(k%5?90:80),128+Math.sin(a)*(k%5?90:80));X.stroke();}X.strokeStyle=D.red;X.lineWidth=8;X.beginPath();X.arc(128,128,108,Math.PI*0.75+Math.PI*1.2,Math.PI*2.25);X.stroke();X.fillStyle='#3a3028';X.font=`900 26px ${SANS}`;X.textAlign='center';X.fillText(it.label,128,200);});const a=Math.PI*1.25-it.v*Math.PI*1.5;
    return <group key={i} position={[x,0.85,0.08]}><Cy r1={0.6} h={0.12} c="#c9c2b4" r={[Math.PI/2,0,0]} metal={0.4} rough={0.4}/><mesh position={[0,0,0.065]}><circleGeometry args={[0.54,40]}/><meshStandardMaterial map={face} roughness={0.9}/></mesh><group position={[0,0,0.08]} rotation={[0,0,a-Math.PI/2]}><B p={[0,0.2,0]} s={[0.035,0.42,0.015]} c={D.red} rad={0.005}/></group><Cy p={[0,0,0.09]} r1={0.05} h={0.03} c="#2b3342" r={[Math.PI/2,0,0]}/></group>;})}</group>;};
