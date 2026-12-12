import React from 'react';
import {Composition} from 'remotion';
import {Cine15,Cine15Check,C15F_DUR} from './Cine15F';
export const Root15F:React.FC=()=><>
  <Composition id="Cine15" component={Cine15} durationInFrames={C15F_DUR} fps={30} width={1920} height={1080}/>
  <Composition id="Cine15Check" component={Cine15Check} durationInFrames={12} fps={30} width={1920} height={1080}/>
</>;
