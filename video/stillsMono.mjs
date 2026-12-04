// 使い方: node stillsMono.mjs 出力フォルダ フレーム,フレーム,...   （2色の図解キットの見本の静止画）
import {bundle} from '@remotion/bundler';
import {renderStill,selectComposition} from '@remotion/renderer';
import path from 'path';
const [out,frames]=process.argv.slice(2);
const serveUrl=await bundle({entryPoint:path.resolve('src/indexMono.ts')});
const composition=await selectComposition({serveUrl,id:'MonoDemo'});
for(const f of frames.split(',').map(Number)){
  await renderStill({serveUrl,composition,frame:f,output:`${out}/mono_${f}.jpeg`,imageFormat:'jpeg',scale:Number(process.env.SCALE||0.5),chromiumOptions:{gl:(process.env.GL||'angle')}});
  console.log('done',f);
}
