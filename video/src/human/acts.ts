// HumanA の決まった姿勢。手首の場所 p・ひじの向き pole・指先の向き f・親指の向き th を胸の座標で決める。
// x は体の外側が +（左右とも同じ書き方）、y が上、z が前。胸の原点はみぞおち、あごは y=0.18、頭の中心は y=0.43（半径 0.255、髪まで入れると横に 0.3）。
import type {Vec} from './footplan';
export type ActName = 'think' | 'headHold' | 'celebrate' | 'lookUp' | 'hips' | 'readBook' | 'phone' | 'point' | 'cane';
export type Arm = {p: Vec; pole: Vec; f: Vec; th: Vec; hand?: 'loose' | 'fist' | 'point' | 'open' | 'grip'}; // grip＝棒や取っ手を握る（gear.tsx の Held に物を置く）
// 場面側で毎コマ計算した姿勢を渡すときもこの形
export type Act = {arms: [Arm | null, Arm | null]; trunk?: number; head?: number; roll?: number; bounce?: number; move?: (t: number, i: number) => Vec};
const both = (a: Arm): [Arm, Arm] => [a, a];
export const ACTS: Record<ActName, Act> = {
  think: {arms: [{p: [-0.03, -0.05, 0.2], pole: [1, -0.7, 0.1], f: [-1, 0.05, 0.1], th: [0, 1, 0.2]}, {p: [0.03, 0.1, 0.21], pole: [0.5, -1, 0.2], f: [-0.25, 1, -0.05], th: [-0.6, 0.1, -0.7], hand: 'fist'}], trunk: 0.04, head: 0.12, roll: 0.03},
  headHold: {arms: both({p: [0.325, 0.3, 0.06], pole: [1, -0.5, 0.3], f: [-0.35, 1, 0], th: [0, 0, -1], hand: 'open'}), trunk: 0.2, head: 0.3},
  celebrate: {arms: both({p: [0.4, 0.34, 0.05], pole: [1, -0.6, -0.1], f: [0.25, 1, 0], th: [0, 0, -1], hand: 'open'}), trunk: -0.06, head: -0.16, bounce: 1, move: (t, i) => [0.02 * Math.sin(t * 9 + i), 0.025 * Math.sin(t * 9), 0]},
  lookUp: {arms: [null, null], trunk: -0.07, head: -0.5},
  hips: {arms: both({p: [0.225, -0.16, 0.03], pole: [1, 0.1, -0.5], f: [-0.75, -0.55, 0.35], th: [-0.3, 0.2, -1]}), trunk: -0.04, head: -0.04},
  readBook: {arms: both({p: [0.115, -0.05, 0.26], pole: [0.7, -1, -0.2], f: [-0.3, 0.2, 0.9], th: [1, 0.3, 0]}), trunk: 0.05, head: 0.34},
  phone: {arms: [null, {p: [0.05, -0.02, 0.29], pole: [0.6, -1, 0], f: [-0.1, 0.85, 0.45], th: [1, 0, 0]}], trunk: 0.05, head: 0.3},
  point: {arms: [null, {p: [0.13, 0.1, 0.4], pole: [0.5, -1, 0], f: [-0.05, 0.12, 1], th: [-0.2, 1, 0], hand: 'point'}], head: -0.06},
  cane: {arms: [null, {p: [0.19, -0.13, 0.22], pole: [0.5, -0.3, -1], f: [-0.05, -0.35, 1], th: [-1, 0.2, 0], hand: 'fist'}], trunk: 0.16, head: -0.02},
};
