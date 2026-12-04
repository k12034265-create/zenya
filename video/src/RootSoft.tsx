import {Composition} from 'remotion';
import {SoftDemo,SOFT_DUR} from './SoftDemo';
export const RootSoft=()=>(<Composition id="SoftDemo" component={SoftDemo} durationInFrames={SOFT_DUR} fps={30} width={1920} height={1080}/>);
