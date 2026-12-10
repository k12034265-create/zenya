// ハイブリッド構成の共通デザイン（色・字・spring・すりガラス）。部品はすべてここから値を取る。
// 決まり：時間はすべて useCurrentFrame() から計算（three の useFrame で時間を足さない）。
import {spring,interpolate,Easing} from 'remotion';
import type React from 'react';

export const FPS=30;
export const DS={
  sans:'"Noto Sans JP","Noto Sans CJK JP","Hiragino Sans",sans-serif',
  serif:'"Noto Serif JP","Noto Serif CJK JP","Hiragino Mincho ProN",serif',
  mono:'"DejaVu Sans Mono",Menlo,monospace',
  // 画像生成の世界（くすんだ青緑＋琥珀）に合わせた色
  ink:'#eef3f6', sub:'#a9b8c4', dim:'#6c7d8a',
  teal:'#4fb3b5', amber:'#f2b35e', red:'#e8685a', green:'#6cc28d', violet:'#9b8cf0',
  deep0:'#0b1419', deep1:'#13232b', line:'rgba(255,255,255,.14)',
  glowA:'rgba(242,179,94,.35)', glowT:'rgba(79,179,181,.35)',
};

// spring の型（出るとき・強調・ゆっくり）
export const SP={
  enter:{damping:16,stiffness:120,mass:0.9},
  pop:{damping:10,stiffness:170,mass:0.7},
  soft:{damping:26,stiffness:60,mass:1.2},
};
export const sp=(frame:number,fps:number,delay=0,cfg=SP.enter)=>spring({frame:frame-delay,fps,config:cfg});
// 決まった曲線
export const EZ=Easing.bezier(0.22,1,0.36,1);
export const ease=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:EZ});
export const clamp01=(x:number)=>Math.min(1,Math.max(0,x));
// スタガー：i番目の遅れ（コマ）
export const stagger=(i:number,step=4)=>i*step;
// 止まらない動き：ゆっくり浮く（文字の札には使わない。図形・粒・背景だけ）
export const drift=(frame:number,amp=4,period=150,phase=0)=>Math.sin((frame/period)*Math.PI*2+phase)*amp;

// すりガラスの暗幕（画像の上に重ねるとき）
export const glass=(extra:React.CSSProperties={}):React.CSSProperties=>({
  background:'linear-gradient(160deg,rgba(14,26,32,.72),rgba(10,18,24,.60))',
  backdropFilter:'blur(14px) saturate(1.1)',WebkitBackdropFilter:'blur(14px) saturate(1.1)',
  border:'1px solid rgba(255,255,255,.16)',borderRadius:18,
  boxShadow:'0 18px 40px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.08)',
  color:DS.ink,fontFamily:DS.sans,...extra,
});
// 控えめな発光（線・点だけ。文字には付けない）
export const glow=(c:string,r=10)=>`drop-shadow(0 0 ${r}px ${c})`;
