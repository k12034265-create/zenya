// 使い方: node thumb13f.mjs 出力フォルダ 1,2,3
import {renderStill,selectComposition} from '@remotion/renderer';
import {bundle} from '@remotion/bundler';
import path from 'path';
const [out,vs]=process.argv.slice(2);
const serveUrl=await bundle({entryPoint:path.resolve('src/Thumb13f.tsx')});
for(const v of vs.split(',')){const composition=await selectComposition({serveUrl,id:`Thumb13v${v}`});
  await renderStill({serveUrl,composition,frame:0,output:`${out}/thumb13_${v}.png`,imageFormat:'png',scale:Number(process.env.SCALE||1),chromiumOptions:{gl:(process.env.GL||'swangle')}});console.log('done',v);}
