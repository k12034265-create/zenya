// 回のコンポジションから、指定した秒（またはコマ）の静止画をまとめて書き出す。
// 使い方: node tools/ep_stills.mjs <entry> <コンポジションID> <出力先> <コマ,コマ,…> [scale]
import {renderStill,selectComposition,openBrowser} from '@remotion/renderer';
import {zbundle} from './zbundle.mjs';
import fs from 'node:fs';
const [entry,id,out,list,scale='0.5']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const serveUrl=await zbundle(entry);
const browser=await openBrowser('chrome',{browserExecutable:process.env.CHROME||null,chromiumOptions:{gl:process.env.GL||(process.platform==='darwin'?'angle':'swangle')}});
const composition=await selectComposition({serveUrl,id,puppeteerInstance:browser,inputProps:{}});
for(const f of list.split(',').map(Number)){await renderStill({serveUrl,composition,frame:f,output:`${out}/f${String(f).padStart(6,'0')}.jpg`,imageFormat:'jpeg',jpegQuality:80,scale:Number(scale),puppeteerInstance:browser});process.stderr.write(f+' ');}
await browser.close({silent:true});
