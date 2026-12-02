import {Composition} from 'remotion';
import {Sk1,durSk1} from './Sk1';
import {Sk2,durSk2} from './Sk2';
export const RootSk=()=>(<><Composition id="Sk1" component={Sk1} durationInFrames={durSk1()} fps={30} width={1920} height={1080}/>
<Composition id="Sk2" component={Sk2} durationInFrames={durSk2()} fps={30} width={1920} height={1080}/></>);
