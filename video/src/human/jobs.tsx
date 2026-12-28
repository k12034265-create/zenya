// 職業18種。HumanA（可愛い3頭身）に、仕事着・帽子・道具・仕事の動きを着せる。体と顔は HumanA のまま。
// 使い方：<Worker job="researcher" pose={standAt(BODY_A)(t)} t={t} />   見た目を変える時は look={{hairStyle: 'bob'}}、v={1} で2人目の見本
import React from 'react';
import * as THREE from 'three';
import type {Act, Arm} from './acts';
import {HumanA, HumanProps, Rig} from './HumanA';
import {FaceName, Look} from './looks';
import type {Vec} from './footplan';
import type {Cloth} from './wear';
import {Goggles, Headphones} from './hats';
import {Bar, Brush, Briefcase, Cards, Carton, Chest, ChestPanel, Clipboard, ClosedBook, Drawing, DripStand, Flask, Gear, Held, Hoe, Hose, Drip, Laptop, LifePack, Mic, Mid, Nozzle, Palette, Pan, Parcel, Pen, Pointer, Scanner, TestTube, Verdict, Water, Wrench} from './gear';

export type JobName = 'researcher' | 'engineer' | 'doctor' | 'nurse' | 'office' | 'teacher' | 'judge' | 'police' | 'firefighter' | 'builder' | 'mechanic' | 'courier' | 'chef' | 'clerk' | 'farmer' | 'announcer' | 'painter' | 'astronaut';
export type Job = {
  ja: string; en: string;
  look: [Partial<Look>, Partial<Look>]; // 見本2人分。服の色は同じで、髪・肌・めがねが違う
  cloth: Cloth;
  act: (t: number) => Act; face: FaceName;
  gear?: (r: Rig) => React.ReactNode; onHead?: (v: number) => React.ReactNode;
};
const {sin, cos, PI} = Math;
const sm = (u: number) => {const k = Math.min(1, Math.max(0, u)); return k * k * (3 - 2 * k);};
// 周期 per 秒のうち a〜b の間だけ 1 になる（前後 e 秒でなめらかに）
const on = (t: number, per: number, a: number, b: number, e = 0.35) => {const u = ((t % per) + per) % per; return sm((u - a) / e) * (1 - sm((u - b) / e));};
const mix = (a: Vec, b: Vec, k: number): Vec => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const mixArm = (a: Arm, b: Arm, k: number): Arm => ({p: mix(a.p, b.p, k), pole: mix(a.pole, b.pole, k), f: mix(a.f, b.f, k), th: mix(a.th, b.th, k), hand: k > 0.5 ? b.hand : a.hand});
const arm = (p: Vec, f: Vec, th: Vec, hand: Arm['hand'] = 'grip', pole: Vec = [0.7, -1, -0.1]): Arm => ({p, f, th, hand, pole});
const DOWN = (hand: Arm['hand'] = 'loose'): Arm => arm([0.225, -0.262, 0.03], [-0.02, -1, 0.05], [-0.15, 0.05, 1], hand, [0.6, 0, -1]);
const HIP: Arm = arm([0.235, -0.15, 0.03], [-0.75, -0.55, 0.35], [-0.3, 0.2, -1], 'loose', [1, 0.1, -0.5]);

// 整備士：歯車の面を前へ傾け、両手も歯車のまん中を軸に同じだけ回す（1＝場所、0＝向き）
const TILT = ([x, y, z]: Vec, at: 0 | 1 = 0): Vec => {const b = y + 0.028 * at, c = z - 0.335 * at; return [x, b * cos(0.75) - c * sin(0.75) - 0.028 * at, b * sin(0.75) + c * cos(0.75) + 0.335 * at];};
// レンチを手前から前へ回し、もどす。at＝レンチの角度、turn＝歯車の角度（もどす間は止まる）
const crank = (t: number) => {const c = t * 0.95, n = Math.floor(c), u = c - n, f = sm(u / 0.58), D = 0.8; return {at: -0.22 + D * (u < 0.58 ? f : 1 - sm((u - 0.58) / 0.42)), turn: (n + f) * D};};
// 右手。レンチの口がいつも歯車のまん中のナットに来る手首の場所（歯車から見た角度 a）
const wrenchArm = (a: number): Arm => {
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), u = V(-cos(a), 0, sin(a)), f = V(sin(a) * 0.75, -0.6, cos(a) * 0.75).normalize(), th = u.clone().negate(), side = f.clone().negate().cross(th);
  const w = V(0, -0.016, 0.335).addScaledVector(u, 0.176).addScaledVector(f, -0.07).addScaledVector(side, -0.03), m = (v: THREE.Vector3): Vec => [-v.x, v.y, v.z];
  return arm(TILT(m(w), 1), TILT(m(f)), TILT(m(th)), 'grip', [1, -0.3, -0.2]);
};
const pourAt = (t: number) => on(t, 3.6, 0.7, 2.3);

export const JOBS: Record<JobName, Job> = {
  researcher: {ja: '研究者', en: 'Researcher', face: 'smile',
    look: [{hairStyle: 'side', hair: '#4a3024', top: '#8fb8d8', bottom: '#4a5a80', shoe: '#6b4a3a', sleeve: 'long'}, {hairStyle: 'bob', hair: '#2b2320', skin: '#f0c8a4', top: '#e9a78f', bottom: '#4a5a80', shoe: '#6b4a3a', sleeve: 'long'}],
    cloth: {coat: {c: '#f8f8f5', len: 0.27, v: 0.2, open: 0.1, lapel: '#eceef0', sleeve: 'fit', buttons: '#c3cad4'}, collar: '#d9e8f3', pocket: '#eceef0', pen: '#3f6fb5', gloves: '#8fcfe0'},
    act: (t) => {const k = pourAt(t), s = 0.012; return {arms: [arm(mix([0.12, 0.06, 0.27], [0.062, 0.15, 0.285], k), [-0.35, -0.05, 1], mix([0, 1, 0.1], [-1, -0.12, 0.12], k)), arm([0.085 + s * sin(t * 7) * (1 - k), -0.02 + 0.004 * sin(t * 7), 0.3 + s * cos(t * 7) * (1 - k)], [-0.3, 0.05, 1], [0.06 * sin(t * 7) * (1 - k), 1, 0.06 * cos(t * 7)])], head: 0.17, roll: 0.03 * k, trunk: 0.03};},
    gear: (r) => <><Held r={r} i={1}><Flask t={r.t} /></Held><Held r={r} i={0}><TestTube pour={pourAt(r.t)} /></Held>{pourAt(r.t) > 0.97 && <Drip r={r} i={0} up={0.075} h={0.26} c="#f0708a" />}</>, onHead: () => <Goggles />},
  engineer: {ja: 'AI開発者', en: 'AI engineer', face: 'focus',
    look: [{hairStyle: 'mush', hair: '#2f2622', top: '#5b7fc4', bottom: '#3f4a63', shoe: '#e9e3d6', sleeve: 'long', hood: true, glasses: 'square'}, {hairStyle: 'long', hair: '#3a2820', top: '#7a68b8', bottom: '#3f4a63', shoe: '#e9e3d6', sleeve: 'long', hood: true}],
    cloth: {lanyard: '#e87f5a'},
    act: (t) => {const k = on(t, 3.8, 1.9, 3.0); return {arms: [arm([0.02, -0.075, 0.25], [-0.45, 0.02, 0.9], [1, 0.1, 0.4], 'open'), arm([0.055 + 0.02 * sin(t * 2.6), 0.03 + 0.007 * Math.abs(sin(t * 11)), 0.262], [-0.3, -0.42, 1], [-1, 0.1, 0.1], 'loose', [1, -0.5, 0])], head: 0.3 - 0.3 * k, roll: 0.07 * k + 0.03 * sin(t * 2.1), trunk: 0.05 - 0.06 * k};}, // 時々、顔を上げて考える
    gear: (r) => <Chest r={r} p={[0, -0.046, 0.345]} rot={[-0.05, 0, 0]}><Laptop t={r.t} /></Chest>, onHead: () => <Headphones />},
  doctor: {ja: '医師', en: 'Doctor', face: 'smile',
    look: [{hairStyle: 'short', hair: '#5a5250', top: '#7fb6d6', bottom: '#46506a', shoe: '#5b4034', sleeve: 'long', glasses: 'round'}, {hairStyle: 'pony', hair: '#4a3024', skin: '#e8bc96', top: '#7fb6d6', bottom: '#46506a', shoe: '#5b4034', sleeve: 'long'}],
    cloth: {coat: {c: '#fbfbf8', len: 0.29, v: 0.13, open: 0.16, lapel: '#eef0f1', sleeve: 'fit'}, tie: '#c9584a', collar: '#eaf3f8', stetho: '#3f4a5e', pocket: '#eef0f1', pen: '#d9604f'},
    act: (t) => {const k = on(t, 4, 0.2, 2.7); return {arms: [arm([0.05, -0.075, 0.245], [-0.5, 0.1, 0.85], [1, 0.25, 0.3], 'open'), arm(mix([0.12, 0.12, 0.26], [0.045 + 0.028 * sin(t * 5.2), 0.035 + 0.006 * sin(t * 13), 0.285], k), mix([-0.3, 0.35, 1], [-0.55, -0.25, 0.9], k), mix([-0.35, 1, 0.1], [-0.3, 0.75, -0.75], k))], head: 0.04 + 0.26 * k};},
    gear: (r) => <><Chest r={r} p={[0.0, -0.028, 0.325]} rot={[-1.05, 0, 0.08]}><Clipboard /></Chest><Held r={r} i={1}><Pen /></Held></>},
  nurse: {ja: '看護師', en: 'Nurse', face: 'happy',
    look: [{hairStyle: 'bun', hair: '#5a3a28', top: '#ee9fb0', bottom: '#ee9fb0', shoe: '#f7f4ec', sleeve: 'short'}, {hairStyle: 'crop', hair: '#2b2320', skin: '#d9a47e', top: '#6fbfb4', bottom: '#6fbfb4', shoe: '#f7f4ec', sleeve: 'short', build: 1.05}],
    cloth: {vneck: '#fdf6ee', pocket: '#fbe3e6', pen: '#4a8fd0', badge: '#fdfbf5', watch: '#f7f4ec'},
    act: (t) => ({arms: [arm([0.37, 0.3 + 0.012 * sin(t * 7), 0.1], [0.12 + 0.35 * sin(t * 7), 1, 0.1], [-1, 0.1, 0], 'open', [1, -0.7, 0]), arm([0.345, 0.0, 0.17], [0.25, 0.0, 1], [0, 1, 0])], head: -0.03, roll: 0.05}),
    gear: (r) => <Held r={r} i={1}><Plumb r={r} i={1}>{(floor) => <DripStand floor={floor} t={r.t} />}</Plumb></Held>},
  office: {ja: '会社員', en: 'Office worker', face: 'smile',
    look: [{hairStyle: 'side', hair: '#2b2320', top: '#fbfaf6', bottom: '#46548c', shoe: '#3a3034', sleeve: 'long'}, {hairStyle: 'bob', hair: '#6b452c', top: '#fbfaf6', bottom: '#46548c', shoe: '#3a3034', sleeve: 'long', wear: 'skirt', socks: '#f0c8a4'}],
    cloth: {coat: {c: '#46548c', len: 0.045, v: 0.14, open: 0.05, lapel: '#3d4a7e', sleeve: 'fit', buttons: '#2f3a66'}, tie: '#d9604f', collar: '#fbfaf6', watch: '#e2b84f'},
    act: (t) => {const k = on(t, 3.4, 0.4, 2.2); return {arms: [mixArm(DOWN(), arm([0.04, 0.07, 0.3], [-1, 0.12, 0.15], [0.1, 0.4, -0.92], 'fist', [1, -0.6, 0.2]), k), arm([0.3, -0.235, 0.05], [0.06, -1, 0.05], [-0.15, 0.05, 1], 'grip', [0.6, 0, -1])], head: 0.02 + 0.26 * k, trunk: 0.02 * k};},
    gear: (r) => <Held r={r} i={1}><Briefcase /></Held>},
  teacher: {ja: '先生', en: 'Teacher', face: 'talk',
    look: [{hairStyle: 'bob', hair: '#5a3a28', top: '#fbf4e4', bottom: '#5b6f86', shoe: '#6b4a3a', sleeve: 'long', glasses: 'round', wear: 'skirt'}, {hairStyle: 'short', hair: '#6e6a68', skin: '#eec39c', top: '#fbf4e4', bottom: '#5b6f86', shoe: '#6b4a3a', sleeve: 'long', glasses: 'square'}],
    cloth: {coat: {c: '#e5a94f', len: 0.04, v: 0.12, open: 0.14, sleeve: 'fit', buttons: '#8a5a34'}, collar: '#fdfaf0'},
    act: (t) => {const u = on(t, 2.6, 0.3, 1.5, 0.45), a = 0.12 * sin(t * 9) * u + 0.45 * (1 - u), k = 1 - 0.9 * (1 - u); return {arms: [arm([0.02, -0.06, 0.225], [-1, 0.05, 0.12], [0.1, 1, 0.1], 'loose', [1, -0.6, 0.1]), arm([0.345, 0.12 + 0.12 * k, 0.21], [-0.35, 0.25, 1], [0.75 + a, 0.8, -0.15], 'grip', [1, -0.8, 0])], head: -0.03 - 0.03 * k, roll: 0.05 - 0.09 * k, trunk: 0.03 * sin(t * 2.4)};},
    gear: (r) => <><Held r={r} i={1}><Pointer /></Held><Chest r={r} p={[0.03, -0.045, 0.19]} rot={[0.0, 0, 0.12]}><ClosedBook /></Chest></>},
  judge: {ja: '裁判官', en: 'Judge', face: 'flat',
    look: [{hairStyle: 'side', hair: '#8a8684', skin: '#eec39c', top: '#fbfaf6', bottom: '#3a3f52', shoe: '#2f2a30', sleeve: 'long'}, {hairStyle: 'bob', hair: '#3a2820', top: '#fbfaf6', bottom: '#3a3f52', shoe: '#2f2a30', sleeve: 'long'}],
    cloth: {coat: {c: '#373a4c', len: 0.37, v: 0.33, open: 0, sleeve: 'wide', flare: 1.25, front: '#2c2f40'}, collar: '#fdfcf8'},
    act: (t) => {const k = on(t, 3.6, 0.2, 2.0); return {arms: [arm([0.115, -0.03, 0.262], [-0.3, 0.2, 0.9], [1, 0.3, 0], 'loose'), arm([0.115, -0.03, 0.262], [-0.3, 0.2, 0.9], [1, 0.3, 0], 'loose')], head: -0.04 + 0.32 * k, trunk: 0.02};},
    gear: (r) => <Mid r={r} d={[0, 0.05, 0.09]} rot={[0.5, 0, 0]}><Verdict /></Mid>},
  police: {ja: '警察官', en: 'Police officer', face: 'smile',
    look: [{hairStyle: 'crop', hair: '#2b2320', top: '#8fb6dc', bottom: '#34406b', shoe: '#23273a', sleeve: 'long', hat: 'police'}, {hairStyle: 'bob', hair: '#4a3024', top: '#8fb6dc', bottom: '#34406b', shoe: '#23273a', sleeve: 'long', hat: 'police'}],
    cloth: {coat: {c: '#3b4a7d', len: 0.06, v: 0.3, open: 0, sleeve: 'fit', front: '#34406f', buttons: '#f0c552'}, tie: '#23273a', collar: '#dbe8f5', belt: '#23273a', buckle: '#f0c552', badge: '#f0c552', pocket: '#34406f', gloves: '#fbfaf6'},
    act: (t) => {const k = on(t, 3.2, 0.25, 2.3, 0.3); return {arms: [DOWN(), mixArm(DOWN(), arm([0.345, 0.385, 0.13], [-0.62, 0.62, 0.1], [0.05, -0.2, -1], 'open', [1, -0.25, -0.1]), k)], head: -0.03, trunk: -0.03};}},
  firefighter: {ja: '消防士', en: 'Firefighter', face: 'shout',
    look: [{hairStyle: 'crop', hair: '#2b2320', skin: '#e2b48e', top: '#3f4a63', bottom: '#c98a3c', shoe: '#3a3a44', sleeve: 'long', hat: 'fire', build: 1.06}, {hairStyle: 'short', hair: '#6b452c', top: '#3f4a63', bottom: '#c98a3c', shoe: '#3a3a44', sleeve: 'long', hat: 'fire'}],
    cloth: {coat: {c: '#d9953f', len: 0.13, open: 0, sleeve: 'fit', front: '#c07f2f', bands: [[0.13, 0.175, '#f4f0c8'], [-0.1, -0.06, '#f4f0c8']]}, sleeveBand: '#f4f0c8', legBand: '#f4f0c8', belt: '#5a4a3a', buckle: '#d5dbe2', gloves: '#5b5f6e', boots: '#3f4250'},
    act: (t) => {const y = 0.012 * sin(t * 17), s = 0.03 * sin(t * 1.7); return {arms: [arm([0.03 + s, 0.0 + y, 0.33], [-0.75, 0.15, 0.4], [-0.1, 0.15, 1], 'grip', [1, -0.7, 0]), arm([0.13, -0.055 + y * 0.6, 0.2], [-0.9, 0.1, 0.35], [-0.2, 0.15, 1], 'grip', [1, -0.4, -0.6])], head: -0.1, trunk: -0.04};},
    gear: (r) => <><Bar r={r}><Nozzle /></Bar><Hose r={r} /><Water r={r} /></>},
  builder: {ja: '建設作業員', en: 'Construction worker', face: 'smile',
    look: [{hairStyle: 'short', hair: '#2b2320', skin: '#d9a47e', top: '#7f94b8', bottom: '#4a5a78', shoe: '#8a5333', sleeve: 'long', hat: 'helmet', build: 1.1}, {hairStyle: 'pony', hair: '#5a3a28', top: '#7f94b8', bottom: '#4a5a78', shoe: '#8a5333', sleeve: 'long', hat: 'helmet', hatColor: '#fbfaf5'}],
    cloth: {coat: {c: '#f2803c', len: 0.0, v: 0.26, open: 0.03, sleeve: 'none', bands: [[0.13, 0.175, '#f7f2a8']], braces: '#f7f2a8'}, belt: '#7a5236', buckle: '#d5dbe2', gloves: '#f1ece0', boots: '#a86a3c'},
    act: (t) => {const k = on(t, 3.6, 0.3, 1.9), y = 0.006 * sin(t * 3); const h = (): Arm => arm([0.165, 0.0 + y, 0.285], [-0.12, 0.25, 1], [-0.15, 1, -0.2], 'grip'); return {arms: [h(), h()], head: -0.3 + 0.55 * k, trunk: -0.02};},
    gear: (r) => <Mid r={r} d={[0, 0.035, 0.07]} rot={[-0.3, 0, 0]}><Drawing w={0.31} /></Mid>},
  mechanic: {ja: '整備士', en: 'Mechanic', face: 'focus',
    look: [{hairStyle: 'spiky', hair: '#4a3024', top: '#4f86a8', bottom: '#4f86a8', shoe: '#4a3a34', sleeve: 'long', hat: 'cap', hatColor: '#d9604f'}, {hairStyle: 'pony', hair: '#c98a4a', top: '#4f86a8', bottom: '#4f86a8', shoe: '#4a3a34', sleeve: 'long', hat: 'cap', hatColor: '#d9604f', freckles: true}],
    cloth: {collar: '#457794', belt: '#3f6f8c', pocket: '#457794', pen: '#d9604f', badge: '#fdf6e0', gloves: '#e8ddc4'},
    act: (t) => ({arms: [arm(TILT([0.02, -0.08, 0.25], 1), TILT([-0.6, 0.02, 0.8]), TILT([1, 0.1, 0.5]), 'open'), wrenchArm(crank(t).at)], head: 0.3, trunk: 0.05, roll: 0.05 * (crank(t).at + 0.22)}),
    gear: (r) => <><Chest r={r} p={[0.0, -0.028, 0.335]} rot={[0.75, 0, 0]}><Gear a={crank(r.t).turn} /></Chest><Held r={r} i={1}><Wrench /></Held></>},
  courier: {ja: '配達員', en: 'Courier', face: 'happy',
    look: [{hairStyle: 'short', hair: '#3a2820', top: '#5fae8e', bottom: '#4a5a4e', shoe: '#5b4034', sleeve: 'short', hat: 'cap', hatColor: '#3f8a6c'}, {hairStyle: 'curly', hair: '#33241c', skin: '#b97f5c', top: '#5fae8e', bottom: '#4a5a4e', shoe: '#5b4034', sleeve: 'short', hat: 'cap', hatColor: '#3f8a6c'}],
    cloth: {collar: '#f2d06a', belt: '#5b4034', badge: '#fdfbf5'},
    act: (t) => {const k = on(t, 2.6, 0.7, 1.6, 0.4), y = 0.01 * Math.abs(sin(t * 4)); const h = (): Arm => arm([0.166, -0.03 + 0.03 * k + y, 0.2 + 0.105 * k], [-0.02, 0.1, 1], [0, 1, -0.1], 'open', [1, -0.7, -0.2]); return {arms: [h(), h()], trunk: -0.02 + 0.16 * k, head: -0.04 + 0.12 * k, bounce: 0.3};},
    gear: (r) => <Mid r={r} d={[0, 0.035, 0.09]}><Parcel /></Mid>},
  chef: {ja: '料理人', en: 'Chef', face: 'happy',
    look: [{hairStyle: 'crop', hair: '#2b2320', top: '#fbfaf5', bottom: '#4a5068', shoe: '#3a3034', sleeve: 'long', hat: 'toque', build: 1.1}, {hairStyle: 'bob', hair: '#a8603c', skin: '#f0c8a4', top: '#fbfaf5', bottom: '#4a5068', shoe: '#3a3034', sleeve: 'long', hat: 'toque'}],
    cloth: {coat: {c: '#fbfaf5', len: 0.05, open: 0, sleeve: 'fit', double: true, buttons: '#d9604f'}, scarf: '#e0584a'},
    act: (t) => {const u = (t / 1.1) % 1, d = u < 0.32 ? -0.05 * sin((u / 0.32) * PI * 1.5) : -0.03 * sin(((u - 0.88) / 0.12) * PI) * (u > 0.88 ? 1 : 0) + 0.05 * (1 - sm((u - 0.32) / 0.3)), tip = u < 0.32 ? 0.25 * sin((u / 0.32) * PI) : 0; return {arms: [HIP, arm([0.13, -0.045 + d, 0.255], [-1, 0.0, 0.1], [-0.12, 0.06 + tip, 1], 'grip', [1, -0.6, -0.4])], head: 0.1 - 1.6 * d, trunk: -0.02};},
    gear: (r) => <Held r={r} i={1}><Pan t={r.t} /></Held>},
  clerk: {ja: '店員', en: 'Shop clerk', face: 'open',
    look: [{hairStyle: 'pony', hair: '#8a5a34', top: '#fbf4e4', bottom: '#4a5a78', shoe: '#6b4a3a', sleeve: 'long'}, {hairStyle: 'mush', hair: '#3a2820', top: '#fbf4e4', bottom: '#4a5a78', shoe: '#6b4a3a', sleeve: 'long', glasses: 'round'}],
    cloth: {apron: {c: '#4fa884', len: 0.2, pocket: '#46987a'}, collar: '#fdfaf0', badge: '#fdfbf5'},
    act: (t) => {const k = on(t, 2.4, 0.5, 1.4, 0.3); return {arms: [arm([0.1, 0.0, 0.29], [-0.35, 0.05, 1], [-0.1, 1, 0], 'grip'), arm(mix([0.23, -0.03, 0.17], [0.17, 0.02, 0.25], k), mix([-0.35, 0.0, 1], [-0.95, 0.02, 0.75], k), [0, 1, 0], 'grip', [1, -0.6, -0.4])], head: 0.06 + 0.12 * k, roll: 0.03 * k};},
    gear: (r) => <><Held r={r} i={0} out={0.045}><Carton /></Held><Held r={r} i={1}><Scanner on={on(r.t, 2.4, 0.7, 1.3, 0.05) > 0.5} /></Held></>},
  farmer: {ja: '農家', en: 'Farmer', face: 'smile',
    look: [{hairStyle: 'short', hair: '#6e6a68', skin: '#dba983', top: '#f1ece0', stripe: '#c9604f', bottom: '#4d6f9c', overalls: '#4d6f9c', shoe: '#5b6a4a', sleeve: 'long', hat: 'straw'}, {hairStyle: 'bob', hair: '#5a3a28', skin: '#e8bc96', top: '#f1ece0', stripe: '#5f93a8', bottom: '#4d6f9c', overalls: '#4d6f9c', shoe: '#5b6a4a', sleeve: 'long', hat: 'straw'}],
    cloth: {scarf: '#f6f2e6', gloves: '#e8ddc4', boots: '#6a7f56'},
    act: (t) => {const u = (t / 1.7) % 1, k = u < 0.5 ? sm(u / 0.5) : 1 - sm((u - 0.5) / 0.16), dir = mix([0, -0.58, 0.82], [0, 0.3, 0.95], k), R = mix([0.07, -0.1, 0.17], [0.09, -0.06, 0.18], k), n = 0.12; // 右手が手前、左手が先。k＝振り上げた割合
      return {arms: [arm([0.055, R[1] + dir[1] * n, R[2] + dir[2] * n], [-0.95, 0.05, 0.2], [-0.05, dir[1], dir[2]], 'grip', [1, -0.4, -0.3]), arm(R, [-0.95, 0.05, 0.2], [-0.05, dir[1], dir[2]], 'grip', [1, -0.3, -0.5])], trunk: 0.42 - 0.44 * k, head: 0.12 - 0.1 * k};},
    gear: (r) => <Bar r={r}><Hoe /></Bar>},
  announcer: {ja: 'アナウンサー', en: 'News anchor', face: 'talk',
    look: [{hairStyle: 'long', hair: '#4a3024', top: '#fbfaf6', bottom: '#f3efe6', shoe: '#c9604f', sleeve: 'long', wear: 'skirt', socks: '#f2d3b8'}, {hairStyle: 'side', hair: '#2b2320', top: '#fbfaf6', bottom: '#4a4f68', shoe: '#3a3034', sleeve: 'long'}],
    cloth: {coat: {c: '#e07a6a', len: 0.05, v: 0.13, open: 0.06, lapel: '#d26a5b', sleeve: 'fit', buttons: '#f4e2c0'}, collar: '#fdfcf8', badge: '#f0c552'},
    act: (t) => {const k = on(t, 3, 0.4, 1.9); return {arms: [arm(mix([0.1, -0.03, 0.27], [0.27, 0.06, 0.28], k), mix([-0.35, 0.3, 1], [0.35, 0.3, 1], k), mix([-0.2, 1, -0.2], [0.3, 1, 0], k), 'grip'), arm([0.06, 0.045, 0.32], [-0.4, 0.15, 1], [-0.25, 1, -0.35], 'grip')], head: 0.03 + 0.03 * sin(t * 6), roll: 0.03 * sin(t * 2)};},
    gear: (r) => <><Held r={r} i={1}><Mic /></Held><Held r={r} i={0} out={0.02}><group position={[0, 0.045, 0.02]} rotation={[-0.1, 0.5, 0]}><Cards /></group></Held></>},
  painter: {ja: '画家', en: 'Painter', face: 'smile',
    look: [{hairStyle: 'curly', hair: '#6b452c', top: '#f1ece0', stripe: '#46548c', bottom: '#7a5a4a', shoe: '#4a3a34', sleeve: 'long', hat: 'beret'}, {hairStyle: 'bob', hair: '#2b2320', top: '#f1ece0', stripe: '#46548c', bottom: '#7a5a4a', shoe: '#4a3a34', sleeve: 'long', hat: 'beret', hatColor: '#5a8f7a'}],
    cloth: {apron: {c: '#d8c39c', len: 0.21, pocket: '#c9b28a'}},
    act: (t) => ({arms: [arm([0.09, -0.07, 0.25], [-0.2, 0.1, 1], [1, 0.12, 0.1], 'open'), arm([0.17 + 0.075 * sin(t * 3.1), 0.12 + 0.055 * sin(t * 4.3 + 1), 0.33], [-1, 0.2, 0.1], [0.12 * cos(t * 3.1), 0.3 + 0.1 * cos(t * 4.3), 1], 'grip', [1, -0.7, 0])], head: 0.02, roll: 0.05 * sin(t * 1.5), trunk: 0.02}),
    gear: (r) => <><Chest r={r} p={[0.075, -0.035, 0.34]} rot={[0.08, 0.3, 0]}><Palette /></Chest><Held r={r} i={1}><Brush /></Held></>},
  astronaut: {ja: '宇宙飛行士', en: 'Astronaut', face: 'happy',
    look: [{hairStyle: 'short', hair: '#3a2820', top: '#f4f3ef', bottom: '#f4f3ef', shoe: '#c9ced8', sleeve: 'long', hat: 'space'}, {hairStyle: 'crop', hair: '#2b2320', skin: '#b97f5c', top: '#f4f3ef', bottom: '#f4f3ef', shoe: '#c9ced8', sleeve: 'long', hat: 'space'}],
    cloth: {coat: {c: '#f4f3ef', len: 0.03, open: 0, sleeve: 'puff', bands: [[0.02, 0.055, '#e98a45']]}, puffLegs: true, gloves: '#c9ced8', boots: '#dfe3e9', sleeveBand: '#e98a45'},
    act: (t) => ({arms: [arm([0.3, -0.1 + 0.02 * sin(t * 1.3), 0.12], [0.2, -0.8, 0.6], [-0.6, 0.2, 1], 'loose', [1, -0.2, -0.3]), arm([0.5, 0.2 + 0.015 * sin(t * 3.4), 0.14], [0.25 + 0.3 * sin(t * 3.4), 1, 0.1], [-1, 0.1, 0], 'open', [1, -0.8, 0])], head: -0.05, roll: 0.05 * sin(t * 1.7), trunk: -0.02}),
    gear: (r) => <><Chest r={r} p={[0, 0.03, -0.235]}><LifePack /></Chest><Chest r={r} p={[0, -0.035, 0.195]} rot={[-0.04, 0, 0]}><ChestPanel t={r.t} /></Chest></>},
};
export const JOB_NAMES = Object.keys(JOBS) as JobName[];

// 手で持っていても、まっすぐ立つ物（点滴のスタンドなど）。floor＝手から床まで
const Plumb: React.FC<{r: Rig; i: 0 | 1; children: (floor: number) => React.ReactNode}> = ({r, i, children}) => {
  const q = r.hand[i].q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, 0, 0))), y = new THREE.Vector3((i ? 1 : -1) * 0.03, -0.07, 0).applyQuaternion(r.hand[i].q).add(r.hand[i].p).y;
  return <group quaternion={q.invert()}>{children(r.floor - y)}</group>;
};

export type WorkerProps = Omit<HumanProps, 'cloth' | 'gear' | 'act'> & {
  job: JobName; v?: 0 | 1; // 見本の1人目・2人目
  act?: HumanProps['act'] | null; // null＝仕事の動きをしない（腕は歩き・立ちのまま）。ほかの姿勢も渡せる
  tools?: boolean; // 道具。書かなければ、仕事の動きの時だけ持つ
  start?: number; // 仕事の動きの始まりをずらす秒数
};
export const Worker: React.FC<WorkerProps> = ({job, v = 0, act, tools, start = 0, look, face, t, onHead, ...p}) => {
  const J = JOBS[job], own = act === undefined, k = p.k ?? 1, show = tools ?? (own && k > 0.6);
  return <HumanA {...p} t={t} look={{...J.look[v], ...look}} face={face ?? J.face} cloth={J.cloth} act={own ? J.act(t + start) : act ?? undefined} gear={show && J.gear ? (r) => J.gear!({...r, t: t + start}) : undefined} onHead={<>{J.onHead?.(v)}{onHead}</>} />;
};
