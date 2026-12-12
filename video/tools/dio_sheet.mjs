// ジオラマの見本を書き出す：node tools/dio_sheet.mjs <出力フォルダ> <id,id..> [view=wide] [frame=45] [scale=0.5] [weathers=0|1]
// 各舞台の 朝・昼・夕・夜（同じカメラ）を2x2に並べた画像と、天気（晴れ・くもり・雨・雪）の2x2を作る
import {bundle} from '@remotion/bundler';import {renderStill,selectComposition,openBrowser} from '@remotion/renderer';
import path from 'path';import fs from 'fs';import {execFileSync} from 'child_process';
const [out,ids,view='wide',frame='45',scale='0.5',wx='1']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const serveUrl=await bundle({entryPoint:path.resolve('src/indexDio.ts')});
const browser=await openBrowser('chrome',{chromiumOptions:{gl:'swangle'}});
const shot=async(p,file)=>{const comp=await selectComposition({serveUrl,id:'DioOne',inputProps:p,puppeteerInstance:browser});
  await renderStill({serveUrl,composition:comp,frame:Number(frame),output:file,imageFormat:'jpeg',jpegQuality:88,scale:Number(scale),inputProps:p,puppeteerInstance:browser});};
for(const id of ids.split(',')){
  const T=['morning','day','evening','night'],W=['clear','cloudy','rain','snow'];const fs1=[],fs2=[];
  for(const t of T){const f=`${out}/${id}_${view}_${t}.jpg`;await shot({id,time:t,weather:'clear',view},f);fs1.push(f);process.stderr.write('.');}
  execFileSync('ffmpeg',['-v','error','-y',...fs1.flatMap(f=>['-i',f]),'-filter_complex','[0][1]hstack[a];[2][3]hstack[b];[a][b]vstack','-q:v','3',`${out}/${id}_${view}_4時間帯.jpg`]);
  if(wx==='1'){for(const w of W){const f=`${out}/${id}_${view}_day_${w}.jpg`;if(w==='clear')fs.copyFileSync(`${out}/${id}_${view}_day.jpg`,f);else await shot({id,time:'day',weather:w,view},f);fs2.push(f);}
    execFileSync('ffmpeg',['-v','error','-y',...fs2.flatMap(f=>['-i',f]),'-filter_complex','[0][1]hstack[a];[2][3]hstack[b];[a][b]vstack','-q:v','3',`${out}/${id}_${view}_天気4種.jpg`]);}
}
await browser.close(true);console.log('ok');
