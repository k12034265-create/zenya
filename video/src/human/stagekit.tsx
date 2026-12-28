// 見本動画の舞台を組む小さな部品（JobShow.tsx・stages2.tsx で使う）
import React from 'react';
import {SkyC} from '../iro';

export type P3 = [number, number, number];
export type Spot = {p: P3; ry: number; turn?: number; idle?: boolean};
export const TWO: [Spot, Spot] = [{p: [0.02, 0, 0], ry: 0.28}, {p: [1.3, 0, -0.1], ry: -0.22}];
export const Row: React.FC<{n: number; f: (i: number) => React.ReactNode}> = ({n, f}) => <>{Array.from({length: n}, (_, i) => <React.Fragment key={i}>{f(i)}</React.Fragment>)}</>;
export const G: React.FC<{p?: P3; r?: P3; s?: number; children: React.ReactNode}> = ({p, r, s = 1, children}) => <group position={p} rotation={r} scale={s}>{children}</group>;
export const WOOD = '#c98d5a', STEEL = '#aab6c6', DARK = '#46526e', WHITE = '#f7f8fa';

export type Stage = {sky: SkyC; floor: string; at?: [Spot, Spot]; dark?: boolean; set: (t: number) => React.ReactNode}; // dark＝名前を白い字にする
