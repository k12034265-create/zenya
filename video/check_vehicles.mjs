// 車の向き検査：全編を一定間隔でサンプルし、車・トラック・バスの「前の向き」と「進む向き」のずれを秒数つきで出す
// 使い方: GL=swangle node check_vehicles.mjs --entry src/index15f.ts --id Cine15f [--step 0.5] [--from 0] [--to 秒] [--out vehicle_report]
// 前提: 3Dの場面で <VehicleLint s={t} tag="3D"/> を inputProps.lint のとき ThreeCanvas の中に置く
// 判定: 進む速さ>0.15のとき、前の向きと進む向きの角度が 25°超なら ×（横滑り・後ろ向き）。止まっている車は調べない（道に平行かどうかは見て確かめる）
// 終了コード: 問題があれば 1（見せない）／なければ 0
import {bundle} from '@remotion/bundler';
import {renderStill,selectComposition,openBrowser} from '@remotion/renderer';
import path from 'path';import fs from 'fs';
const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i>=0?process.argv[i+1]:d;};
const entry=arg('entry'),id=arg('id');if((!entry&&!arg('serve'))||!id){console.error('--entry と --id が要ります');process.exit(2);}
const step=Number(arg('step','0.5')),from=Number(arg('from','0')),out=arg('out','vehicle_report');const DF=4;
const serveUrl=arg('serve')?path.resolve(arg('serve')):await bundle({entryPoint:path.resolve(entry)}); // --serve 書き出し済みの bundle（Macで回すとき）
const browser=await openBrowser('chrome',{browserExecutable:process.env.CHROME||undefined,chromiumOptions:{gl:process.env.GL||'angle'}});
const composition=await selectComposition({serveUrl,id,inputProps:{lint:true},puppeteerInstance:browser,timeoutInMilliseconds:Number(process.env.STILL_TIMEOUT||30000)});
const FPS=composition.fps,to=Math.min(Number(arg('to',1e9)),composition.durationInFrames/FPS-0.2);
<<<<<<< HEAD
const grab=async(f)=>{let r=null;await renderStill({serveUrl,composition,frame:f,output:'/tmp/veh_still.jpeg',imageFormat:'jpeg',scale:0.2,inputProps:{lint:true},puppeteerInstance:browser,timeoutInMilliseconds:Number(process.env.STILL_TIMEOUT||30000),
=======
const grab=async(f)=>{let r=null;await renderStill({serveUrl,composition,frame:f,output:'/tmp/veh_still_'+process.pid+'.jpeg',imageFormat:'jpeg',scale:0.2,inputProps:{lint:true},puppeteerInstance:browser,timeoutInMilliseconds:Number(process.env.STILL_TIMEOUT||30000),
>>>>>>> origin/claude/tools-scene-lint-voice-cache
  onBrowserLog:(l)=>{if(l.text.startsWith('[VEH]'))r=JSON.parse(l.text.slice(5));}});return r;};
const tf=(t)=>`${Math.floor(t/60)}:${(t%60).toFixed(1).padStart(4,'0')}`;
const ev=[];let seen=0;
for(let t=from;t<=to;t+=step){const f=Math.round(t*FPS);const A=await grab(f),B=await grab(f+DF);
  if(A&&B&&A.veh.length===B.veh.length)A.veh.forEach((p,i)=>{seen++;const q=B.veh[i];if(!p.inView)return;
    const dx=q.p[0]-p.p[0],dz=q.p[2]-p.p[2];if(Math.abs(dx)>2||Math.abs(dz)>2)return;
    const sp=Math.hypot(dx,dz)/(DF/FPS);if(sp<=0.15)return;
    const fl=Math.hypot(p.f[0],p.f[1])||1;const cos=(dx*p.f[0]+dz*p.f[1])/(Math.hypot(dx,dz)*fl);const ang=Math.acos(Math.max(-1,Math.min(1,cos)))*180/Math.PI;
    if(ang>25)ev.push({t,scene:A.tag,key:'車'+i,detail:`${p.k}${i} 位置(${p.p[0]},${p.p[2]}) 速さ${sp.toFixed(2)} 前と進む向きの角度${ang.toFixed(0)}°（${ang>150?'後ろ向きに走る':ang>60?'横滑り':'斜め'}）`});});
  process.stderr.write('.');}
await browser.close(true);
const grp=[];for(const e of ev){const g=grp.find(x=>x.key===e.key&&e.t-x.last<=step*1.01);if(g){g.last=e.t;}else grp.push({...e,first:e.t,last:e.t});}
let txt=`車の向き検査 ${id}  サンプル間隔${step}秒  調べた車のサンプル ${seen}  問題(見せない) ${grp.length}件\n`;
for(const r of grp)txt+=`× ${tf(r.first)}〜${tf(r.last+step)}  [${r.scene}] ${r.detail}\n`;
if(!seen)txt+='注意：車がひとつも検出されなかった（VehicleLint を置いたか、車が TownKit の Car/Truck/Bus か確認）\n';
fs.mkdirSync(path.dirname(path.resolve(out)),{recursive:true});fs.writeFileSync(out+'.txt',txt);console.log('\n'+txt);process.exit(grp.length?1:0);
