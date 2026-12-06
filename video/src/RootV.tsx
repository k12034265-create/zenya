import {Composition} from 'remotion';
import {CineV,VS_DUR} from './CineV';
export const RootV=()=>(<Composition id="CineV" component={CineV} durationInFrames={VS_DUR} fps={30} width={1920} height={1080}/>);
