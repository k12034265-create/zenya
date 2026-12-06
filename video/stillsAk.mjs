// 使い方: node stillsAk.mjs 出力フォルダ コンポ名 フレーム,フレーム,...  （環境変数 SCALE=1 で等倍）
import {bundle} from '@remotion/bundler';
import {renderStill,selectComposition} from '@remotion/renderer';
import path from 'path';
const [out,comp,frames]=process.argv.slice(2);
const serveUrl=await bundle({entryPoint:path.resolve('src/indexAk.ts')});
const composition=await selectComposition({serveUrl,id:comp,browserExecutable:process.env.CHROME||null});
for(const f of frames.split(',').map(Number)){
  await renderStill({serveUrl,composition,frame:f,output:`${out}/${comp}_${f}.jpeg`,imageFormat:'jpeg',scale:Number(process.env.SCALE||0.5),browserExecutable:process.env.CHROME||null,chromiumOptions:{gl:(process.env.GL||'angle')}});
  console.log('done',f);
}
