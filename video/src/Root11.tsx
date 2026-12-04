import {Composition} from 'remotion';
import {Cine11,C11_DUR} from './Cine11';
import {Thumb11} from './Thumb11';
export const Root11=()=>(<><Composition id="Cine11" component={Cine11} durationInFrames={C11_DUR} fps={30} width={1920} height={1080}/>{[1,2,3,4,5,6].map(v=><Composition key={v} id={`Thumb11v${v}`} component={()=><Thumb11 v={v}/>} durationInFrames={1} fps={30} width={1920} height={1080}/>)}</>);
