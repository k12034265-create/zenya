// 指定コマの静止画をまとめて書き出す（1回だけ bundle）：node tools/stills_frames.mjs <entry> <compId> <出力フォルダ> <frame,frame,..> [scale=0.5]
import {bundle} from '@remotion/bundler';import {renderStill,selectComposition,openBrowser} from '@remotion/renderer';
import path from 'path';import fs from 'fs';
const [entry,id,out,frames,scale='0.5']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const serveUrl=await bundle({entryPoint:path.resolve(entry)});
const browser=await openBrowser('chrome',{browserExecutable:process.env.CHROME||null,chromiumOptions:{gl:'swangle'}});
const comp=await selectComposition({serveUrl,id,puppeteerInstance:browser});
for(const fr of frames.split(',').map(Number)){await renderStill({serveUrl,composition:comp,frame:fr,output:`${out}/f${String(fr).padStart(5,'0')}.jpg`,imageFormat:'jpeg',jpegQuality:85,scale:Number(scale),puppeteerInstance:browser});process.stderr.write('.');}
await browser.close(true);console.log('ok');
