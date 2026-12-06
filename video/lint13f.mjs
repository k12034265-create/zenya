import {bundle} from '@remotion/bundler';
import {renderStill,selectComposition} from '@remotion/renderer';
import path from 'path';
const serveUrl=await bundle({entryPoint:path.resolve('src/index13f.ts')});
const composition=await selectComposition({serveUrl,id:'Cine13f',inputProps:{lint:true}});
const seen=new Map();
for(const f of (process.env.FR?process.env.FR.split(',').map(Number):[5,120,240])){await renderStill({serveUrl,composition,frame:f,output:'/tmp/lint_r.jpeg',imageFormat:'jpeg',scale:0.25,inputProps:{lint:true},chromiumOptions:{gl:'swangle'},
 onBrowserLog:(l)=>{if(l.text.startsWith('[LINT]')){const j=JSON.parse(l.text.slice(6));for(const it of j.items){const k=it.k+'|'+it.d;if(!seen.has(k))seen.set(k,f);}}}});}
console.log('問題',seen.size);for(const [k,f] of seen)console.log(f,k);
