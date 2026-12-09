import {Composition} from 'remotion';
import {IQOpen,IQ_DUR} from './IQOpen';
export const RootIQ=()=>(<Composition id="IQOpen" component={IQOpen} durationInFrames={IQ_DUR} fps={30} width={1920} height={1080}/>);
