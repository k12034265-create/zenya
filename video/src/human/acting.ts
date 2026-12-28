// 仕事の動きを組み立てる小さな部品（jobs.tsx・jobs2.tsx で使う）
import type {Act, Arm} from './acts';
import type {Vec} from './footplan';

export const sm = (u: number) => {const k = Math.min(1, Math.max(0, u)); return k * k * (3 - 2 * k);};
// 周期 per 秒のうち a〜b の間だけ 1 になる（前後 e 秒でなめらかに）
export const on = (t: number, per: number, a: number, b: number, e = 0.35) => {const u = ((t % per) + per) % per; return sm((u - a) / e) * (1 - sm((u - b) / e));};
export const mix = (a: Vec, b: Vec, k: number): Vec => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const mixArm = (a: Arm, b: Arm, k: number): Arm => ({p: mix(a.p, b.p, k), pole: mix(a.pole, b.pole, k), f: mix(a.f, b.f, k), th: mix(a.th, b.th, k), hand: k > 0.5 ? b.hand : a.hand});
export const arm = (p: Vec, f: Vec, th: Vec, hand: Arm['hand'] = 'grip', pole: Vec = [0.7, -1, -0.1]): Arm => ({p, f, th, hand, pole});
export const DOWN = (hand: Arm['hand'] = 'loose'): Arm => arm([0.225, -0.262, 0.03], [-0.02, -1, 0.05], [-0.15, 0.05, 1], hand, [0.6, 0, -1]);
export const HIP: Arm = arm([0.235, -0.15, 0.03], [-0.75, -0.55, 0.35], [-0.3, 0.2, -1], 'loose', [1, 0.1, -0.5]);
export type {Act, Arm, Vec};
