import {Composition} from 'remotion';
import {MonoDemo,MONO_DUR} from './MonoDemo';
export const RootMono=()=>(<Composition id="MonoDemo" component={MonoDemo} durationInFrames={MONO_DUR} fps={30} width={1920} height={1080}/>);
