// 幾何検査：動画の全編を一定間隔でサンプルし、(1)作りの検査(浮き・めり込み・ちらつき…) (2)人が物・他の人に食い込む (3)人の向きと進行方向のずれ（後ろ向き歩き）を秒数つきで出す
// 使い方: GL=swangle node check_geom.mjs --entry src/index16f.ts --id Cine16F [--step 0.5] [--from 0] [--to 秒] [--out geom_report]
// 前提: 3Dの場面で <SceneLint s={s} tag={'3D '+場面名}/> を inputProps.lint のとき出している（人は TownKit の Person＝userData.person）
// 終了コード: 問題があれば 1（見せない）／なければ 0
import {bundle} from '@remotion/bundler';
import {renderStill,selectComposition,openBrowser} from '@remotion/renderer';
import path from 'path';import fs from 'fs';
const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i>=0?process.argv[i+1]:d;};
const entry=arg('entry'),id=arg('id');if((!entry&&!arg('serve'))||!id){console.error('--entry と --id が要ります');process.exit(2);}
const step=Number(arg('step','0.5')),from=Number(arg('from','0')),out=arg('out','geom_report');
const DF=4; // 速度を測る2コマ目までの間隔（コマ）
const serveUrl=arg('serve')?path.resolve(arg('serve')):await bundle({entryPoint:path.resolve(entry)}); // --serve 書き出し済みの bundle（Macで回すとき）
const browser=await openBrowser('chrome',{browserExecutable:process.env.CHROME||undefined,chromiumOptions:{gl:process.env.GL||'angle'}});
const composition=await selectComposition({serveUrl,id,inputProps:{lint:true},puppeteerInstance:browser,timeoutInMilliseconds:Number(process.env.STILL_TIMEOUT||30000)});
const FPS=composition.fps,to=Math.min(Number(arg('to',1e9)),composition.durationInFrames/FPS-0.2);
<<<<<<< HEAD
const grab=async(f)=>{const logs=[];await renderStill({serveUrl,composition,frame:f,output:'/tmp/geom_still.jpeg',imageFormat:'jpeg',scale:0.25,inputProps:{lint:true},puppeteerInstance:browser,timeoutInMilliseconds:Number(process.env.STILL_TIMEOUT||30000),
=======
const grab=async(f)=>{const logs=[];await renderStill({serveUrl,composition,frame:f,output:'/tmp/geom_still_'+process.pid+'.jpeg',imageFormat:'jpeg',scale:0.25,inputProps:{lint:true},puppeteerInstance:browser,timeoutInMilliseconds:Number(process.env.STILL_TIMEOUT||30000),
>>>>>>> origin/claude/tools-scene-lint-voice-cache
  onBrowserLog:(l)=>{if(l.text.startsWith('[MOT]'))logs.push(['M',JSON.parse(l.text.slice(5))]);else if(l.text.startsWith('[LINT]'))logs.push(['L',JSON.parse(l.text.slice(6))]);else if(l.text.startsWith('[SCN]'))logs.push(['S',JSON.parse(l.text.slice(5))]);else if(l.text.startsWith('[CARD]'))logs.push(['C',JSON.parse(l.text.slice(6))]);}});return logs;};
const ev=[]; // {t,kind,key,detail,fail}
const scn=[]; // {t,tag} 場面の名前の並び
const SAME_STAGE=Number(arg('same','60')); // 同じ舞台がこれ以上続いたら知らせる（秒）
// 見せない（×）にする作りの問題。2026-12-16 見本集で 壁と同じ面・車輪・座り・字の明るさの差 を足した
const FAIL=new Set(['浮き','めり込み','ちらつき','壁と同じ面','車輪が寝ている','座りの浮き','座りの食い込み','字が地に溶ける']);
const tf=(t)=>`${Math.floor(t/60)}:${(t%60).toFixed(1).padStart(4,'0')}`;
for(let t=from;t<=to;t+=step){const f=Math.round(t*FPS);
  const A=await grab(f),B=await grab(f+DF);
  const ma=A.find(x=>x[0]==='M')?.[1],mb=B.find(x=>x[0]==='M')?.[1];
  for(const [k,j] of A){if(k!=='L')continue;for(const it of j.items)ev.push({t,scene:j.tag,kind:'作り:'+it.k,key:it.k+'|'+(it.k==='半透明の重なり'?j.tag:it.d.replace(/中心\([^)]*\)/g,'')),detail:it.d.slice(0,160),fail:FAIL.has(it.k)});}
  // 同じ舞台の長さと、札が主役にかぶるか（知らせるだけ）
  {const sc=A.filter(x=>x[0]==='S').map(x=>x[1]);const cards=A.filter(x=>x[0]==='C').flatMap(x=>x[1].cards);
    if(sc.length)scn.push({t,tag:[...new Set(sc.map(x=>x.tag))].join('+')});
    for(const h of sc.length?sc[sc.length-1].hero:[])for(const c of cards){const ix=Math.min(h.r[2],c.r[2])-Math.max(h.r[0],c.r[0]),iy=Math.min(h.r[3],c.r[3])-Math.max(h.r[1],c.r[1]);const ha=(h.r[2]-h.r[0])*(h.r[3]-h.r[1]);
      if(ix>0&&iy>0&&ha>0&&ix*iy/ha>0.2)ev.push({t,scene:sc[0].tag,kind:'札が主役にかぶる',key:'かぶる|'+h.n+'|'+c.t,detail:`「${c.t}」の札が${h.n}の${Math.round(ix*iy/ha*100)}%を隠す（カメラか札をずらす）`,fail:false});}}
  if(ma){for(const p of ma.pen)ev.push({t,scene:ma.tag,kind:'貫通',key:'貫通|'+p.who+'|'+p.with.replace(/中心\([^)]*\)/g,''),detail:`${p.who} が ${p.with} に食い込む(幅${p.depth[0]} 高${p.depth[1]} 奥${p.depth[2]})`,fail:true});
    if(mb&&ma.mot.length===mb.mot.length)ma.mot.forEach((p,i)=>{const q=mb.mot[i];if(!p.inView)return;
      const dt=DF/FPS;const vx=(q.p[0]-p.p[0])/dt,vz=(q.p[2]-p.p[2])/dt,sp=Math.hypot(vx,vz);
      if(Math.abs(q.p[0]-p.p[0])>2||Math.abs(q.p[2]-p.p[2])>2)return; // 場面が切り替わった（別の人に入れ替わった）
      const walking=Math.abs(q.walk-p.walk)>0.01;
      if(sp>0.15){const fl=Math.hypot(p.f[0],p.f[1])||1;const cos=(vx*p.f[0]+vz*p.f[1])/(sp*fl);const ang=Math.acos(Math.max(-1,Math.min(1,cos)))*180/Math.PI;
        if(ang>110)ev.push({t,scene:ma.tag,kind:'向き:後ろ向き',key:'後ろ向き|人'+i,detail:`人${i} 位置(${p.p[0]},${p.p[2]}) 速さ${sp.toFixed(2)} 正面と進行方向の角度${ang.toFixed(0)}°${walking?'（歩き動作つき）':''}`,fail:true});
        else if(ang>70)ev.push({t,scene:ma.tag,kind:'向き:横向き',key:'横向き|人'+i,detail:`人${i} 位置(${p.p[0]},${p.p[2]}) 角度${ang.toFixed(0)}°`,fail:walking});}
      else if(walking&&sp<0.02)ev.push({t,scene:ma.tag,kind:'歩き動作で進まない',key:'足踏み|人'+i,detail:`人${i} 足は動くが位置が動かない（動く床・カメラ追従なら意図）`,fail:false});});}
  process.stderr.write('.');}
await browser.close(true);
// 同じ舞台が長く続く所（使い回し・ジオラマ一覧になりやすい）。場面の名前が変わらない区間を数える
{let st=null;const push=(a,b,tag)=>{if(b-a>=SAME_STAGE)ev.push({t:a,scene:tag,kind:'同じ舞台が長い',key:'同じ舞台|'+tag+'@'+a,detail:`${tag} が ${Math.round(b-a)}秒 続く（${SAME_STAGE}秒以上。全画面の板・別の舞台・寄りを挟む）`,fail:false,len:b-a});};
  for(const x of scn){if(!st||st.tag!==x.tag){if(st)push(st.t,st.last+step,st.tag);st={t:x.t,last:x.t,tag:x.tag};}else st.last=x.t;}if(st)push(st.t,st.last+step,st.tag);}
// 連続する同じ指摘を区間にまとめる
const grp=new Map();for(const e of ev){const g=grp.get(e.key);if(g&&e.t-g.last<=step*1.01){g.last=e.t;g.n++;}else{const ng={...e,first:e.t,last:e.t,n:1};grp.set(e.key+'@'+e.t,ng);grp.set(e.key,ng);}}
const rows=[...new Set(grp.values())].sort((a,b)=>a.first-b.first);
const fails=rows.filter(r=>r.fail);
let txt=`幾何検査 ${id}  サンプル間隔${step}秒  問題(見せない) ${fails.length}件／注意 ${rows.length-fails.length}件\n`;
for(const r of rows)txt+=`${r.fail?'×':'△'} ${tf(r.first)}〜${tf(r.len!==undefined?r.first+r.len:r.last+step)}  [${r.scene}] ${r.kind}  ${r.detail}\n`;
fs.mkdirSync(path.dirname(path.resolve(out)),{recursive:true});fs.writeFileSync(out+'.txt',txt);fs.writeFileSync(out+'.json',JSON.stringify(rows,null,1));
console.log('\n'+txt);process.exit(fails.length?1:0);
