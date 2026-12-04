// 使い方: node stills10.mjs 出力フォルダ フレーム,フレーム,...  （SCALE=0.5）
import {bundle} from '@remotion/bundler';
import {renderStill,selectComposition} from '@remotion/renderer';
import path from 'path';
const [out,frames]=process.argv.slice(2);
const serveUrl=await bundle({entryPoint:path.resolve('src/index10.ts')});
const composition=await selectComposition({serveUrl,id:process.env.COMP||'Cine10'});
console.log('dur',composition.durationInFrames);
for(const f of frames.split(',').map(Number)){
  await renderStill({serveUrl,composition,frame:f,output:`${out}/c10_${String(f).padStart(5,'0')}.jpeg`,imageFormat:'jpeg',scale:Number(process.env.SCALE||0.5),chromiumOptions:{gl:(process.env.GL||'angle')},onBrowserLog:l=>{if(l.type==='error')console.log('ERR',l.text.slice(0,200));}});
}
console.log('ok');
