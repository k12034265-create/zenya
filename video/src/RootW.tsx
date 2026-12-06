import {Composition} from 'remotion';
import {CineW,CW_DUR} from './CineW';
export const RootW=()=>(<Composition id="CineW" component={CineW} durationInFrames={CW_DUR} fps={30} width={1920} height={1080}/>);
