import {Composition} from 'remotion';
import scenes from './scenes.json';
import {Pilot, FPS, GAP, frames} from './Pilot';
import {Full, TAIL} from './Main';
import {Thumb} from './Thumb';
import {ThumbV2} from './ThumbV2';
import {Thumb4,Thumb4H} from './Thumb4';
import {Short,shortLen} from './Short';
import {AIDesign} from './AIDesign';
import {Full2,Check2,total2} from './Main2';
import {Full3,Check3,total3} from './Main3';
import {CmpA,CmpB} from './CmpA';
import {CmpC} from './CmpC';
import {DCat,catPages} from './DCat';
import {DDemo} from './DDemo';
import {Full3W,Check3W,total3W} from './Main3W';
import {Full4W,Check4W,total4W,UPTO4,Dbg4} from './Main4W';
import {Thumb3S} from './Thumb3S';
import {Thumb3R} from './Thumb3R';
import {Full4C,Check4C,total4C,L4C} from './Main4C';
import {Full5,Check5,total5,L5,Check5S,SELN} from './Main5';
import {Short5,totalS5,ShortSrc5} from './Short5';
import {FullP,CheckP,totalP} from './MainP';
import {LongestSecond,LongestSecondCheck,LS_DUR} from './LS';
import {LongestSecond3,LongestSecond3Check,LS3_DUR,LS3_CHECK} from './LS3';
import {RankProto,RankCheck,RANK_DUR,RANK_CHECK} from './Rank';
import {Ep6,Ep6Check,CF_DUR as EP_DUR,EP_CHECK} from './Ep6';
import {Mix6,Mix6Check,CF_DUR as MX_DUR,MX_CHECK} from './Mix6';
import {CineF,CineFCheck,CF_DUR,CF_CHECK} from './CineF';
import {Cine6,Cine6Check,C6_DUR,C6_CHECK} from './Cine6';
import {Rank5,Rank5Check,R5_DUR,R5_CHECK} from './Rank5';
import {LongestSecondF,LongestSecondFCheck,LSF_DUR,LSF_CHECK,LSFStill} from './LSF';
import {Full7,One7,dur7} from './Main7';
export const Root=()=>{
  const op=scenes.filter((s:any)=>s.i<=8).reduce((a:number,s:any)=>a+frames(s.dur)+GAP,0)+20;
  const total=scenes.filter((s:any)=>s.i!==7).reduce((a:number,s:any)=>a+frames(s.dur)+GAP,0)+TAIL;
  return <><Composition id="Pilot" component={Pilot} durationInFrames={op} fps={FPS} width={1920} height={1080}/>
  <Composition id="Full7" component={Full7} durationInFrames={dur7()} fps={FPS} width={1920} height={1080}/>
  <Composition id="One7" component={One7 as any} defaultProps={{i:1}} durationInFrames={900} fps={FPS} width={1920} height={1080}/>
  <Composition id="Full" component={Full} durationInFrames={total} fps={FPS} width={1920} height={1080}/>
  <Composition id="Part1" component={Full} defaultProps={{upto:15}} durationInFrames={scenes.filter((s:any)=>s.i<=15&&s.i!==7).reduce((a:number,s:any)=>a+frames(s.dur)+GAP,0)+TAIL} fps={FPS} width={1920} height={1080}/>{[1,2,3].map(v=><Composition key={v} id={`Thumb${v}`} component={Thumb} defaultProps={{v}} durationInFrames={1} fps={FPS} width={1920} height={1080}/>)}{[1,2,3,4,5,6].map(v=><Composition key={'n'+v} id={`ThumbN${v}`} component={ThumbV2} defaultProps={{v}} durationInFrames={1} fps={FPS} width={1920} height={1080}/>)}<Composition id="Short1" component={Short} defaultProps={{ids:[26,27,28,29,30],hook:['テストに気づくAIは','もう現実にいる'],hi:1}} durationInFrames={shortLen([26,27,28,29,30])} fps={FPS} width={1080} height={1920}/><Composition id="Short2" component={Short} defaultProps={{ids:[1,2,3,4,5,6],hook:['超知能が生まれても','ニュース速報は流れない'],hi:1}} durationInFrames={shortLen([1,2,3,4,5,6])} fps={FPS} width={1080} height={1920}/><Composition id="Full2" component={Full2} durationInFrames={total2} fps={FPS} width={1920} height={1080}/><Composition id="Check2" component={Check2} durationInFrames={260} fps={FPS} width={1920} height={1080}/><Composition id="Full3" component={Full3} durationInFrames={total3} fps={FPS} width={1920} height={1080}/><Composition id="Check3" component={Check3} durationInFrames={192} fps={FPS} width={1920} height={1080}/><Composition id="CmpA" component={CmpA} durationInFrames={1} fps={FPS} width={1920} height={1080}/><Composition id="CmpC" component={CmpC} durationInFrames={1} fps={FPS} width={1920} height={1080}/>{Array.from({length:catPages},(_,k)=><Composition key={"cat"+k} id={`Cat${k+1}`} component={DCat} defaultProps={{page:k}} durationInFrames={60} fps={FPS} width={1920} height={1080}/>)}{[1,2,3,4,5,6,7,8,9,10,11,12].map(v=><Composition key={"dm"+v} id={`Demo${v}`} component={DDemo} defaultProps={{v}} durationInFrames={150} fps={FPS} width={1920} height={1080}/>)}<Composition id="Full3W" component={Full3W} durationInFrames={total3W} fps={FPS} width={1920} height={1080}/><Composition id="Check3W" component={Check3W} durationInFrames={192} fps={FPS} width={1920} height={1080}/>
  {[1,2,3].map(v=><Composition key={'t4'+v} id={`Thumb4x${v}`} component={Thumb4} defaultProps={{v}} durationInFrames={1} fps={FPS} width={1920} height={1080}/>)}
  {[1,2,3].map(v=><Composition key={'t4h'+v} id={`Thumb4h${v}`} component={Thumb4H} defaultProps={{v}} durationInFrames={1} fps={FPS} width={1920} height={1080}/>)}
  <Composition id="Full4W" component={Full4W} durationInFrames={total4W} fps={FPS} width={1920} height={1080}/>
  <Composition id="Dbg4" component={Dbg4} durationInFrames={2} fps={FPS} width={1920} height={1080}/>
  <Composition id="Thumb3r1" component={()=><Thumb3R v={1}/>} durationInFrames={1} fps={30} width={1920} height={1080}/><Composition id="Thumb3r2" component={()=><Thumb3R v={2}/>} durationInFrames={1} fps={30} width={1920} height={1080}/><Composition id="Thumb3r3" component={()=><Thumb3R v={3}/>} durationInFrames={1} fps={30} width={1920} height={1080}/><Composition id="Thumb3s1" component={()=><Thumb3S v={1}/>} durationInFrames={1} fps={30} width={1920} height={1080}/><Composition id="Thumb3s2" component={()=><Thumb3S v={2}/>} durationInFrames={1} fps={30} width={1920} height={1080}/><Composition id="Thumb3s3" component={()=><Thumb3S v={3}/>} durationInFrames={1} fps={30} width={1920} height={1080}/><Composition id="Thumb3s4" component={()=><Thumb3S v={4}/>} durationInFrames={1} fps={30} width={1920} height={1080}/><Composition id="Check5S" component={Check5S} durationInFrames={SELN*2} fps={FPS} width={1920} height={1080}/><Composition id="ShortSrc5" component={ShortSrc5} durationInFrames={totalS5} fps={FPS} width={1920} height={1080}/><Composition id="Ep6" component={Ep6} durationInFrames={EP_DUR} fps={FPS} width={1920} height={1080}/><Composition id="Ep6Check" component={Ep6Check} durationInFrames={EP_CHECK} fps={FPS} width={1920} height={1080}/><Composition id="Mix6" component={Mix6} durationInFrames={MX_DUR} fps={FPS} width={1920} height={1080}/><Composition id="Mix6Check" component={Mix6Check} durationInFrames={MX_CHECK} fps={FPS} width={1920} height={1080}/><Composition id="CineF" component={CineF} durationInFrames={CF_DUR} fps={FPS} width={1920} height={1080}/><Composition id="CineFCheck" component={CineFCheck} durationInFrames={CF_CHECK} fps={FPS} width={1920} height={1080}/><Composition id="Cine6" component={Cine6} durationInFrames={C6_DUR} fps={FPS} width={1920} height={1080}/><Composition id="Cine6Check" component={Cine6Check} durationInFrames={C6_CHECK} fps={FPS} width={1920} height={1080}/><Composition id="Rank5" component={Rank5} durationInFrames={R5_DUR} fps={FPS} width={1920} height={1080}/><Composition id="Rank5Check" component={Rank5Check} durationInFrames={R5_CHECK} fps={FPS} width={1920} height={1080}/><Composition id="RankProto" component={RankProto} durationInFrames={RANK_DUR} fps={FPS} width={1920} height={1080}/><Composition id="RankCheck" component={RankCheck} durationInFrames={RANK_CHECK} fps={FPS} width={1920} height={1080}/><Composition id="LSFStill" component={LSFStill} defaultProps={{t:790}} durationInFrames={1} fps={FPS} width={1920} height={1080}/><Composition id="LSF" component={LongestSecondF} durationInFrames={LSF_DUR} fps={FPS} width={1920} height={1080}/><Composition id="LSFCheck" component={LongestSecondFCheck} durationInFrames={LSF_CHECK} fps={FPS} width={1920} height={1080}/><Composition id="LS3" component={LongestSecond3} durationInFrames={LS3_DUR} fps={FPS} width={1920} height={1080}/><Composition id="LS3Check" component={LongestSecond3Check} durationInFrames={LS3_CHECK} fps={FPS} width={1920} height={1080}/><Composition id="LS" component={LongestSecond} durationInFrames={LS_DUR} fps={FPS} width={1920} height={1080}/><Composition id="LSCheck" component={LongestSecondCheck} durationInFrames={16} fps={FPS} width={1920} height={1080}/><Composition id="FullP" component={FullP} durationInFrames={totalP} fps={FPS} width={1920} height={1080}/><Composition id="CheckP" component={CheckP} durationInFrames={9} fps={FPS} width={1920} height={1080}/><Composition id="Short5" component={Short5} durationInFrames={totalS5} fps={FPS} width={1080} height={1920}/><Composition id="Full5" component={Full5} durationInFrames={total5} fps={FPS} width={1920} height={1080}/><Composition id="Check5" component={Check5} durationInFrames={L5.length*3} fps={FPS} width={1920} height={1080}/><Composition id="Full4C" component={Full4C} durationInFrames={total4C} fps={FPS} width={1920} height={1080}/><Composition id="Check4C" component={Check4C} durationInFrames={L4C.length*2} fps={FPS} width={1920} height={1080}/><Composition id="Check4W" component={Check4W} durationInFrames={UPTO4*2} fps={FPS} width={1920} height={1080}/><Composition id="CmpB" component={CmpB} durationInFrames={1} fps={FPS} width={1920} height={1080}/><Composition id="AIDesign" component={AIDesign} durationInFrames={1} fps={FPS} width={1920} height={1080}/></>;
};
