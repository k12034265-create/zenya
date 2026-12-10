// 面の重なり（ちらつき）検査：同じコマを、カメラを 0.004 ずらして2回描き、静止しているはずの場所が大きく変わるブロックを数える
import {bundle} from '@remotion/bundler';import {renderStill,selectComposition} from '@remotion/renderer';import path from 'path';import fs from 'fs';import {execSync} from 'child_process';
const [entry,id,out,tag,...fr]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const b=await bundle({entryPoint:path.resolve(entry)});
const opt={browserExecutable:process.env.CHROME,chromiumOptions:{gl:'swangle'}};
const res=[];
for(const f of fr){
  const one=async(j,n)=>{const comp=await selectComposition({serveUrl:b,id,inputProps:{camJit:j},...opt});await renderStill({serveUrl:b,composition:comp,frame:+f,output:n,imageFormat:'png',scale:0.5,inputProps:{camJit:j},...opt});};
  const a=`${out}/${tag}_${f}_a.png`,c=`${out}/${tag}_${f}_b.png`;await one(0,a);await one(0.004,c);
  const r=execSync(`python3 /tmp/zfdiff.py ${a} ${c}`).toString().trim();res.push(`${f} ${r}`);console.log(f,r);
}
fs.writeFileSync(`${out}/${tag}.txt`,res.join('\n'));
