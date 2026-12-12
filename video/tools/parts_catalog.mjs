#!/usr/bin/env node
// 3D部品の目録を src のキットから自動で作る / 探す / 重複を調べる
//
//   node tools/parts_catalog.mjs                      目録（markdown）を標準出力へ
//   node tools/parts_catalog.mjs --out 目録.md         目録ファイルの自動部分（AUTO:START〜END）だけ書き換える
//   node tools/parts_catalog.mjs --find 座る 椅子       名前・説明・ファイル名に語を含む部品を探す（語はどれか1つでよい）
//   node tools/parts_catalog.mjs --dup src/NewKit.tsx   新しいファイルの部品が既存と同名・似た名前でないか調べる
//   node tools/parts_catalog.mjs --check 目録.md        目録の自動部分が今のコードと同じか（古ければ終了コード1）
//
// 部品の説明は、コードの `export const 名前` の直前の // コメント、または同じ行の末尾の // コメントから取る。
// 新しい部品には必ず一言コメントを書く（目録に載る説明になる）。
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const SRC=path.resolve(here,'..','src');
const START='<!-- AUTO:START（tools/parts_catalog.mjs が書く。手で直さない） -->';
const END='<!-- AUTO:END -->';

// 部品キットとして数えるファイル（場面・Root・index・デモは除く）
const isKit=f=>/\.tsx$/.test(f)&&(/Kit\d?o?\.tsx$/.test(f)||/^(AIDesign|AiNet2|Person2|Place|Part1|TextFit|CamRigs|DCat)\.tsx$/.test(f));

function parseFile(file){
  const text=fs.readFileSync(path.join(SRC,file),'utf8');
  const lines=text.split('\n');
  const parts=[];
  lines.forEach((ln,i)=>{
    const m=ln.match(/^export\s+(?:const|function|class)\s+([A-Za-z_][A-Za-z0-9_]*)/);
    if(!m)return;
    const name=m[1];
    // 説明：直前に続く // コメント（空行で切る）。なければ同じ行の末尾コメント
    const cm=[];let j=i-1;
    while(j>=0&&/^\s*\/\/(?!\s*[=─-]{3,})/.test(lines[j])){cm.unshift(lines[j].replace(/^\s*\/\/\s?/,'').trim());j--;}
    let desc=cm.join(' ');if(desc.length>130)desc=desc.slice(0,128)+'…';
    const tail=ln.match(/\)\s*;?\s*\/\/\s*(.+)$/)||ln.match(/;\s*\/\/\s*(.+)$/);
    if(!desc&&tail)desc=tail[1].trim();
    // 引数名（型注釈の { a?:..., b?:... } か、分割代入の ({a=1,b}) の名前）
    let props=[];
    const sig=ln.slice(ln.indexOf(name)+name.length);
    const tm=sig.match(/React\.FC<\{([^}]*)\}>/);
    if(tm)props=[...tm[1].matchAll(/([A-Za-z_][A-Za-z0-9_]*)\??\s*:/g)].map(x=>x[1]);
    else{const dm=sig.match(/=\s*\(\{([^}]*)\}/)||sig.match(/\(\{([^}]*)\}/);
      if(dm)props=[...dm[1].matchAll(/(?:^|,)\s*([A-Za-z_][A-Za-z0-9_]*)\s*(?==|,|$|:)/g)].map(x=>x[1]);}
    props=[...new Set(props)];
    const kind=/^export\s+(const|function|class)\s+[A-Z]/.test(ln)?'部品':'値・関数';
    parts.push({name,file,line:i+1,desc,props,kind});
  });
  return parts;
}

export function scan(){
  const files=fs.readdirSync(SRC).filter(isKit).sort();
  // ジオラマの舞台（src/dio）：部品キット StageKit、舞台の入口 Dioramas、舞台の土台 DioStage、舞台表の型 StageScenes
  const dio=fs.existsSync(path.join(SRC,'dio'))?fs.readdirSync(path.join(SRC,'dio')).filter(f=>/^(StageKit|Dioramas|DioStage|StageScenes)\.tsx$/.test(f)).sort().map(f=>'dio/'+f):[];
  // 方針Cの3Dと2Dの図（src/hyb）
  const hyb=fs.existsSync(path.join(SRC,'hyb'))?fs.readdirSync(path.join(SRC,'hyb')).filter(f=>/^(World3D|AmbientStage|BranchingPath|CoreQuotePanel|NetworkNodes|ScaleComparison|StepMechanism|TimelineProgress)\.tsx$/.test(f)).sort().map(f=>'hyb/'+f):[];
  return [...files,...dio,...hyb].flatMap(parseFile);
}

function render(parts){
  const byFile=new Map();
  for(const p of parts){if(!byFile.has(p.file))byFile.set(p.file,[]);byFile.get(p.file).push(p);}
  // 同名の部品（別ファイルに同じ名前がある）
  const cnt=new Map();for(const p of parts)cnt.set(p.name,(cnt.get(p.name)||[]).concat(p.file));
  const dup=[...cnt].filter(([,v])=>new Set(v).size>1);
  const out=[];
  out.push(`部品 ${parts.filter(p=>p.kind==='部品').length} 点・ファイル ${byFile.size} 本（src の *Kit*.tsx と AIDesign・AiNet2・Place・Part1・TextFit・CamRigs など）`);
  out.push('');
  if(dup.length){
    out.push('### 同じ名前が別ファイルにある部品（どちらを使うか決めてから import する）');
    for(const [n,f] of dup)out.push(`- \`${n}\` … ${[...new Set(f)].join(' / ')}`);
    out.push('');
  }
  for(const [file,list] of byFile){
    out.push(`### ${file}`);
    for(const p of list){
      const pr=p.props.length?`（${p.props.slice(0,14).join(', ')}${p.props.length>14?', …':''}）`:'';
      out.push(`- \`${p.name}\`${p.kind==='値・関数'?' [値/関数]':''}${pr}${p.desc?' — '+p.desc:''}`);
    }
    out.push('');
  }
  return out.join('\n');
}

const args=process.argv.slice(2);
const opt=n=>{const i=args.indexOf(n);return i<0?null:args[i+1];};

function writeAuto(file,body){
  const block=`${START}\n${body}\n${END}`;
  let cur=fs.existsSync(file)?fs.readFileSync(file,'utf8'):'';
  const a=cur.indexOf(START),b=cur.indexOf(END);
  if(a>=0&&b>a)cur=cur.slice(0,a)+block+cur.slice(b+END.length);
  else cur=cur+(cur.endsWith('\n')||!cur?'':'\n')+'\n'+block+'\n';
  fs.writeFileSync(file,cur);
}

if(import.meta.url===`file://${process.argv[1]}`){
  const parts=scan();
  if(args.includes('--find')){
    const words=args.slice(args.indexOf('--find')+1).filter(a=>!a.startsWith('--')).map(s=>s.toLowerCase());
    const hit=parts.filter(p=>words.some(w=>`${p.name} ${p.desc} ${p.props.join(' ')} ${p.file}`.toLowerCase().includes(w)));
    for(const p of hit)console.log(`${p.name}\t${p.file}:${p.line}\t${p.desc}`);
    if(!hit.length)console.log('該当なし（新しく作ってよい。作ったら目録に足す）');
  }else if(opt('--dup')){
    const f=path.resolve(opt('--dup'));const rel=path.relative(SRC,f);
    const mine=parseFile(rel);const others=parts.filter(p=>p.file!==rel);
    const tok=s=>s.replace(/[^\p{L}\p{N}]+/gu,' ').toLowerCase();
    let n=0;
    for(const m of mine){
      const same=others.filter(o=>o.name===m.name);
      const near=others.filter(o=>o.name!==m.name&&o.kind==='部品'&&(o.name.toLowerCase().includes(m.name.toLowerCase())||m.name.toLowerCase().includes(o.name.toLowerCase()))&&Math.min(o.name.length,m.name.length)>=4);
      // 説明文の語（2字以上のかたまり）が重なる
      const mw=new Set(tok(m.desc).split(' ').filter(w=>w.length>=2));
      const sim=others.filter(o=>o.kind==='部品'&&o.desc&&mw.size&&[...mw].filter(w=>tok(o.desc).includes(w)).length>=Math.max(2,Math.ceil(mw.size*0.6)));
      for(const [lab,l] of [['同名',same],['名前が似ている',near],['説明が似ている',sim]])
        for(const o of l){n++;console.log(`${m.name}（${rel}:${m.line}）と${lab}: ${o.name}（${o.file}:${o.line}）${o.desc}`);}
    }
    console.log(n?`\n${n} 件。同じ物なら新しく作らず、既存を使うか調整する。違う物と確認できたらそのまま進めてよい。`:'重複の疑いなし');
  }else if(opt('--check')){
    const f=opt('--check');const cur=fs.existsSync(f)?fs.readFileSync(f,'utf8'):'';
    const a=cur.indexOf(START),b=cur.indexOf(END);
    const now=`${START}\n${render(parts)}\n${END}`;
    if(a<0||b<0||cur.slice(a,b+END.length)!==now){console.error('目録が古い。 node tools/parts_catalog.mjs --out '+f+' で作り直す');process.exit(1);}
    console.log('目録は最新');
  }else if(opt('--out')){
    writeAuto(opt('--out'),render(parts));console.log(`書いた: ${opt('--out')}`);
  }else console.log(render(parts));
}
