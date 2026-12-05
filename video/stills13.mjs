// 使い方: node stills13.mjs 出力フォルダ フレーム,フレーム,...
import {renderStill,selectComposition} from '@remotion/renderer';
import {zbundle} from './tools/zbundle.mjs';
const [out,frames]=process.argv.slice(2);
const serveUrl=await zbundle('src/index13.ts');
const composition=await selectComposition({serveUrl,id:'Cine13'});
for(const f of frames.split(',').map(Number)){
  await renderStill({serveUrl,composition,frame:f,output:`${out}/c13_${String(f).padStart(5,'0')}.jpeg`,imageFormat:'jpeg',scale:Number(process.env.SCALE||0.5),chromiumOptions:{gl:(process.env.GL||'swangle')},onBrowserLog:l=>{if(l.type==='error')console.log('ERR',l.text.slice(0,200));}});
}
console.log('ok',composition.durationInFrames);
