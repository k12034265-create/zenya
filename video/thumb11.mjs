// 使い方: node thumb11.mjs 出力フォルダ 1,2,3
import {bundle} from '@remotion/bundler';
import {renderStill,selectComposition} from '@remotion/renderer';
import path from 'path';
const [out,vs]=process.argv.slice(2);
const serveUrl=await bundle({entryPoint:path.resolve('src/index11.ts')});
for(const v of vs.split(',')){const composition=await selectComposition({serveUrl,id:`Thumb11v${v}`});
  await renderStill({serveUrl,composition,frame:0,output:`${out}/thumb11_${v}.png`,imageFormat:'png',scale:Number(process.env.SCALE||1),chromiumOptions:{gl:(process.env.GL||'angle')}});console.log('done',v);}
