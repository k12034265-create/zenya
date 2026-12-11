// ジオラマの見本：1枚（id・time・weather・view を props で）と、全舞台×4時間帯を2秒ずつ流す確認用の動画
import React from 'react';
import {Composition,Sequence,AbsoluteFill} from 'remotion';
import {Diorama,DIORAMAS,VIEW_JA} from './Dioramas';
import {StageScenes,StageRow,stageScenesFrames} from './StageScenes';
import {BgmTrack} from '../Bgm';
import {TIMES,TIME_JA,WEATHER_JA} from './DioStage';
const One:React.FC<any>=({id,era,time,weather,view})=><Diorama id={id} era={era} time={time} weather={weather} view={view}/>;
const Tag:React.FC<{t:string}>=({t})=><AbsoluteFill style={{justifyContent:'flex-start',alignItems:'flex-start',padding:28}}>
  <div style={{background:'rgba(20,24,34,.62)',color:'#fff',font:'800 34px "Noto Sans JP",sans-serif',padding:'8px 18px',borderRadius:10}}>{t}</div></AbsoluteFill>;
// 全舞台×4時間帯（＋最後に天気4種）を SEG コマずつ
const SEG=60;
const items=()=>{const a:any[]=[];DIORAMAS.forEach(d=>{TIMES.forEach(t=>a.push({id:d.id,time:t,weather:'clear',view:'wide',ja:d.ja}));(['cloudy','rain','snow'] as const).forEach(w=>a.push({id:d.id,time:'day',weather:w,view:Object.keys(d.views)[1],ja:d.ja}));});return a;};
const Reel:React.FC=()=>{const I=items();return <AbsoluteFill>{I.map((it,i)=><Sequence key={i} from={i*SEG} durationInFrames={SEG}>
  <Diorama id={it.id} time={it.time} weather={it.weather} view={it.view}/><Tag t={`${it.ja}　${TIME_JA[it.time as 'day']}・${WEATHER_JA[it.weather as 'clear']}`}/></Sequence>)}</AbsoluteFill>;};
// 舞台表の見本（ある回の章立てを想定）：朝の駅前→昼のオフィス街→夕方の港→夜の住宅街→雨の商店街→雪山→月面→夜の未来都市
export const SAMPLE_ROWS:StageRow[]=[
  {stage:'station',time:'morning',view:'move',sec:6},{stage:'office',time:'day',view:'street',sec:5},{stage:'port',time:'evening',view:'move',sec:6},
  {stage:'residential',time:'night',view:'park',sec:5},{stage:'shopstreet',time:'evening',weather:'rain',view:'street',sec:5},{stage:'snow',time:'day',weather:'snow',view:'village',sec:5},
  {stage:'moon',time:'day',view:'move',sec:6},{stage:'future',time:'night',view:'move',sec:7}];
const FUTURE_ROWS:StageRow[]=[{stage:'future',time:'evening',view:'move',sec:7},{stage:'future',time:'evening',view:'plaza',sec:5},{stage:'future',time:'night',view:'sky',sec:5},{stage:'future',time:'night',view:'move',sec:6},{stage:'future',time:'day',view:'plaza',sec:5}];
const FutureScenes:React.FC=()=><AbsoluteFill><StageScenes rows={FUTURE_ROWS} label={(r)=><Tag t={`未来都市　${TIME_JA[(r.time||'day') as 'day']}・${VIEW_JA[r.view||'wide']||r.view}`}/>}/>
  <BgmTrack totalFrames={stageScenesFrames(FUTURE_ROWS)}/></AbsoluteFill>;
const Scenes:React.FC=()=><AbsoluteFill><StageScenes rows={SAMPLE_ROWS} label={(r)=>{const d=DIORAMAS.find(x=>x.id===r.stage)!;return <Tag t={`${d.ja}　${TIME_JA[(r.time||'day') as 'day']}・${WEATHER_JA[(r.weather||'clear') as 'clear']}・${VIEW_JA[r.view||'wide']||r.view}`}/>;}}/>
  <BgmTrack totalFrames={stageScenesFrames(SAMPLE_ROWS)}/></AbsoluteFill>;
// 1つの舞台の全カメラ（各 SEG2 コマ）
const SEG2=75;
const Views:React.FC<{id:string,time:any}>=({id,time})=>{const d=DIORAMAS.find(x=>x.id===id)!;const V=Object.keys(d.views);return <AbsoluteFill>{V.map((v,i)=><Sequence key={v} from={i*SEG2} durationInFrames={SEG2}><Diorama id={id} time={time} view={v}/><Tag t={`${d.ja}　${VIEW_JA[v]||v}`}/></Sequence>)}</AbsoluteFill>;};
// 検査用：全舞台を昼・遠景で3秒ずつ（幾何検査 check_geom.mjs --id DioCheck --step 1.5 で各舞台2回ずつ見る）
const CHK=90;
const Check:React.FC=()=><AbsoluteFill>{DIORAMAS.map((d,i)=><Sequence key={d.id} from={i*CHK} durationInFrames={CHK}><Diorama id={d.id} time="day" view="wide"/></Sequence>)}</AbsoluteFill>;
export const RootDio=()=><>
  <Composition id="DioCheck" component={Check} durationInFrames={DIORAMAS.length*CHK} fps={30} width={1280} height={720}/>
  <Composition id="DioFuture" component={FutureScenes} durationInFrames={stageScenesFrames(FUTURE_ROWS)} fps={30} width={1920} height={1080}/>
  <Composition id="DioScenes" component={Scenes} durationInFrames={stageScenesFrames(SAMPLE_ROWS)} fps={30} width={1920} height={1080}/>
  <Composition id="DioViews" component={Views as any} durationInFrames={SEG2*4} fps={30} width={1920} height={1080} defaultProps={{id:'residential',time:'day'}}/>
  <Composition id="DioOneLong" component={One} durationInFrames={900} fps={30} width={1280} height={720} defaultProps={{id:'future',time:'day',weather:'clear',view:'wide'}}/>
  <Composition id="DioOne" component={One} durationInFrames={90} fps={30} width={1920} height={1080} defaultProps={{id:'residential',time:'day',weather:'clear',view:'wide'}}/>
  <Composition id="DioReel" component={Reel} durationInFrames={items().length*SEG} fps={30} width={1920} height={1080}/>
</>;
