// 確認用：本編の決まった時刻だけを1コマずつ並べる（inputProps.times＝秒の配列）
import React from 'react';
import {Composition,Sequence,useCurrentFrame,getInputProps} from 'remotion';
import {Ep21Full} from './Ep21Full';
const TIMES:number[]=((getInputProps() as any).times)||[0];
const W:React.FC=()=>{const i=useCurrentFrame();const T=Math.round(TIMES[i]*30);return <Sequence from={i-T} layout="none"><Ep21Full/></Sequence>;};
export const RootSt=()=><Composition id="Ep21St" component={W} durationInFrames={TIMES.length} fps={30} width={1920} height={1080}/>;
