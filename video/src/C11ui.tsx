// 11本目：画面に重ねる文字の共通の部品
import React from 'react';
import {staticFile,getStaticFiles,Img} from 'remotion';
import {SANS,SERIF,ORANGE,RED,INK,GREEN,BLUE} from './C11world';
export const PURPLE='#6b4fa0';
export const MONO='"Menlo","DejaVu Sans Mono",monospace';export const TIMES='"Times New Roman","Liberation Serif",serif';
export const Tag:React.FC<{k:'予測'|'試算'|'実際'|'もしも',t?:string,style?:any}>=({k,t,style})=>{const c=k==='予測'?BLUE:k==='試算'?ORANGE:k==='もしも'?PURPLE:GREEN;const lab=k==='予測'?'予測':k==='試算'?'このチャンネルの試算':k==='もしも'?'もしも':'実際にあったこと';
  return <div style={{display:'inline-flex',alignItems:'center',fontFamily:SANS,whiteSpace:'nowrap',boxShadow:'0 6px 18px rgba(0,0,0,.2)',...style}}>
    <div style={{background:c,color:'#fff',fontWeight:900,fontSize:34,padding:'6px 20px',letterSpacing:3}}>{lab}</div>
    {t&&<div style={{background:'rgba(255,255,255,.95)',color:INK,fontWeight:700,fontSize:32,padding:'7px 20px'}}>{t}</div>}</div>;};
export const Band:React.FC<{o:number,top?:number,a:any,b?:any,kb?:number,serif?:boolean,size?:number}>=({o,top=120,a,b,kb=1,serif,size=64})=>o<=0?null:<div style={{position:'absolute',left:'50%',top,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
  <div style={{fontFamily:serif?SERIF:SANS,fontWeight:serif?700:900,fontSize:size,color:'#fff',background:'rgba(20,24,32,.84)',padding:'10px 44px',whiteSpace:'nowrap'}}>{a}</div>
  {b&&<div style={{opacity:kb,transform:`scale(${0.9+0.1*kb})`,marginTop:12,fontFamily:SANS,fontWeight:900,fontSize:size*0.8,color:'#fff',background:RED,display:'inline-block',padding:'6px 34px',whiteSpace:'nowrap'}}>{b}</div>}</div>;
export const Lbl:React.FC<{xy:number[],o:number,children:any,c?:string,size?:number,dy?:number}>=({xy,o,children,c=INK,size=34,dy=0})=>o<=0?null:<div style={{position:'absolute',left:xy[0],top:xy[1]+dy,transform:'translate(-50%,-50%)',opacity:o,fontFamily:SANS,fontWeight:800,fontSize:size,color:c,background:'rgba(255,255,255,.94)',padding:'4px 18px',borderRadius:10,boxShadow:'0 6px 16px rgba(0,0,0,.22)',whiteSpace:'nowrap'}}>{children}</div>;
export const hasFile=(n:string)=>{try{return getStaticFiles().some(f=>f.name===n);}catch(e){return false;}};
export const Face:React.FC<{who:string,size?:number,credit?:string,style?:any}>=({who,size=150,credit,style})=>hasFile(`z11/p/${who}.jpg`)?<div style={{width:size,textAlign:'center',...style}}><Img src={staticFile(`z11/p/${who}.jpg`)} style={{width:size,height:size,borderRadius:'50%',objectFit:'cover',border:'5px solid #fff',boxShadow:'0 6px 18px rgba(0,0,0,.25)',display:'block'}}/>{credit&&<div style={{fontFamily:SANS,fontSize:13,color:'#8a8f98',marginTop:4,whiteSpace:'nowrap'}}>{credit}</div>}</div>:null;
