// 使い方: node stillsMono.mjs 出力フォルダ フレーム,...（ENTRY=indexSoft.ts COMP=SoftDemo でやわらかいキット）
import {bundle} from '@remotion/bundler';
import {renderStill,selectComposition} from '@remotion/renderer';
import path from 'path';
const [out,frames]=process.argv.slice(2);
const serveUrl=await bundle({entryPoint:path.resolve('src/'+(process.env.ENTRY||'indexMono.ts'))});
const composition=await selectComposition({serveUrl,id:(process.env.COMP||'MonoDemo')});
for(const f of frames.split(',').map(Number)){
  await renderStill({serveUrl,composition,frame:f,output:`${out}/${(process.env.COMP||'MonoDemo')}_${f}.jpeg`,imageFormat:'jpeg',scale:Number(process.env.SCALE||0.5),chromiumOptions:{gl:(process.env.GL||'angle')}});
  console.log('done',f);
}
