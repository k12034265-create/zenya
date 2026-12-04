import {Composition} from 'remotion';
import {CineH,CH_DUR} from './CineH';
export const RootH=()=>(<><Composition id="CineH" component={CineH} durationInFrames={CH_DUR} fps={30} width={1920} height={1080}/></>);
