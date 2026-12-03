// 画面に重ねる文字の「そもそも崩れない」作り。動画の一番外側に1回だけ置く。
// 1) 折り返しは文節（日本語の言葉のまとまり）で切る：word-break:auto-phrase（lang="ja" が必要）
// 2) 何行かに分かれるときは行の長さをそろえる：text-wrap:balance（最後の行に1〜2文字だけ残らない）
// 3) 1行で出す文字（white-space:nowrap）は、入りきらないときだけ自動で縮める
//    ・カードの中の行：カードの幅に収まるまで縮める
//    ・画面に直接置いた帯：画面の左右3%の内側に収まるまで縮める
//    縮め方は 2% きざみ（毎コマ値が揺れてピクピクしないように）
import React,{useLayoutEffect,useRef} from 'react';

const SAFE=0.03;
const q=(x:number)=>Math.floor(x*50)/50;

export const TextRoot:React.FC<{children:any}>=({children})=>{const ref=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{const root=ref.current;if(!root)return;const W=root.clientWidth;
    const els=[...root.querySelectorAll('div,span,b')] as HTMLElement[];
    for(const e of els){const cs=getComputedStyle(e);if(cs.whiteSpace!=='nowrap')continue;
      const p=e.parentElement;if(p&&getComputedStyle(p).whiteSpace==='nowrap')continue; // 一番外側の nowrap だけ
      if(!(e.textContent||'').trim())continue;
      const abs=cs.position==='absolute'||cs.position==='fixed';
      if(abs){ // 画面に直接置いた帯：transform に scale を足す
        if(e.style.transform!==e.dataset.tw)e.dataset.t0=e.style.transform; // React が書き換えたら元を取り直す
        const t0=e.dataset.t0||'';e.style.transform=t0;
        const r=e.getBoundingClientRect();const rr=root.getBoundingClientRect();
        const room=Math.min(r.left+r.width/2-rr.left-W*SAFE,rr.right-W*SAFE-(r.left+r.width/2))*2; // 中心はそのまま、左右どちらかの端で詰まる幅
        const z=r.width>room&&room>0?q(room/r.width):1;
        const tw=z<1?`${t0} scale(${z})`:t0;e.style.transform=tw;e.dataset.tw=e.style.transform;e.dataset.fit=String(z);
      }else{ // カードの中の行：zoom で中身ごと縮める
        e.style.zoom='';const need=cs.display==='inline'?1:e.scrollWidth/Math.max(1,e.clientWidth);
        const r=e.getBoundingClientRect();const rr=root.getBoundingClientRect();const over=(r.right-(rr.right-W*SAFE))/Math.max(1,r.width);
        let z=1;if(need>1.005)z=Math.min(z,q(1/need));if(over>0)z=Math.min(z,q(1-over));
        if(z<1)e.style.zoom=String(z);e.dataset.fit=String(z);}
    }});
  return <div ref={ref} lang="ja" style={{position:'absolute',inset:0,wordBreak:'auto-phrase' as any,lineBreak:'strict',textWrap:'balance' as any}}>{children}</div>;};
