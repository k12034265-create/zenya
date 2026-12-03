import {bundle} from '@remotion/bundler';
import {renderStill,selectComposition,openBrowser} from '@remotion/renderer';
import fs from 'fs';
const id=process.argv[2];const secs=process.argv[3].split(',').map(Number);const out=process.argv[4];
const serve=await bundle({entryPoint:'src/indexSk.ts'});
const browser=await openBrowser('chrome',{browserExecutable:'/usr/bin/google-chrome',chromiumOptions:{gl:'swangle'}});
const comp=await selectComposition({serveUrl:serve,id,puppeteerInstance:browser});
console.log('dur',comp.durationInFrames/30);
fs.mkdirSync(out,{recursive:true});
for(const s of secs){const frame=Math.min(comp.durationInFrames-1,Math.round(s*30));
 await renderStill({serveUrl:serve,composition:comp,frame,output:`${out}/${String(Math.round(s)).padStart(4,"0")}_${String(Math.round((s%1)*10))}.jpg`,imageFormat:'jpeg',scale:0.5,puppeteerInstance:browser,muted:true});}
await browser.close({silent:true});
