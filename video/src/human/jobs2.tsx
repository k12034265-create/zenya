// 職業の表 その2（19〜30番）。書き方は jobs.tsx と同じ
import React from 'react';
import {DOWN, Arm, arm, mix, mixArm, on, sm} from './acting';
import type {Job} from './jobs';
import {Briefcase, Chest, Held, Mic, Mid, Plumb} from './gear';
import {Board, Camera, Comb, Driver, Hanger, Puppet, Radio, RolledFlag, Scissors, Wand} from './gear2';
import {Bow} from './hats';

export type JobName2 = 'jsdf' | 'apparel' | 'politician' | 'reporter' | 'factory' | 'guard' | 'station' | 'pilot' | 'cabin' | 'hairdresser' | 'nursery' | 'singer';
const {sin, abs} = Math;
const shot = (t: number) => on(t, 3.0, 0.4, 2.2, 0.3); // 記者：カメラを構えている割合
const flash = (t: number) => {const u = (t % 3.0); return [1.15, 1.75].reduce((m, a) => Math.max(m, u >= a ? 1 - (u - a) / 0.16 : 0), 0);};
const screw = (t: number) => {const n = Math.floor(t / 0.9), u = t / 0.9 - n; return {i: n, u, down: sm((u - 0.3) / 0.12) * (1 - sm((u - 0.8) / 0.12))};};
const CORNER: [number, number][] = [[0.055, 0.035], [-0.055, 0.035], [-0.055, -0.03], [0.055, -0.03]];
// 指さし確認：前を指さす→耳の横へ上げる→もう一度まっすぐ振り下ろす
const POINT: Arm = arm([0.17, 0.13, 0.375], [-0.05, 0.02, 1], [-0.25, 1, 0], 'point', [0.8, -1, 0]), EAR: Arm = arm([0.33, 0.33, 0.06], [-0.05, 1, 0.15], [-0.5, 0.1, -1], 'point', [1, -0.5, 0.1]);

export const JOBS2: Record<JobName2, Job> = {
  jsdf: {ja: '自衛官', en: 'JSDF member', face: 'focus',
    look: [{hairStyle: 'crop', hair: '#2b2320', top: '#7f9463', bottom: 'camo', shoe: '#3a3a34', sleeve: 'long', hat: 'field', build: 1.08}, {hairStyle: 'bob', hair: '#3a2820', skin: '#e8bc96', top: '#7f9463', bottom: 'camo', shoe: '#3a3a34', sleeve: 'long', hat: 'field'}],
    cloth: {coat: {c: 'camo', len: 0.09, v: 0.34, open: 0, sleeve: 'fit', front: '#7f9463'}, collar: '#8fa56c', belt: '#5c6a45', buckle: '#c9b27a', pockets: '#7f9463', badge: '#c9b27a', flag: true, boots: '#4a4a40', gloves: '#6a7355'},
    act: (t) => {const k = on(t, 3.6, 1.0, 2.6); return {arms: [mixArm(arm([0.215, -0.1, 0.16], [-0.35, -0.2, 1], [-0.4, 1, 0.1], 'loose'), arm([0.27, 0.16, 0.33], [0.3, 0.12, 1], [-0.2, 1, 0], 'point', [1, -0.8, 0]), k), arm([0.13, 0.03 + 0.006 * sin(t * 5), 0.27], [-0.75, 0.15, 0.6], [-0.05, 1, 0.12], 'grip', [1, -0.8, 0])], head: 0.02 - 0.05 * k, trunk: 0.02 + 0.03 * k};},
    gear: (r) => <Held r={r} i={1}><Radio /></Held>},
  apparel: {ja: 'ショップ店員', en: 'Fashion clerk', face: 'happy',
    look: [{hairStyle: 'wavy', hair: '#b07a4a', top: '#fbf4e4', bottom: '#d98a7a', shoe: '#8a5a3c', sleeve: 'long', wear: 'skirt', socks: '#f2d3b8'}, {hairStyle: 'mush', hair: '#4a3428', skin: '#e8bc96', top: '#fbf4e4', bottom: '#5b6f86', shoe: '#8a5a3c', sleeve: 'long', build: 0.95}],
    cloth: {coat: {c: '#d9b98a', len: 0.12, v: 0.06, open: 0.3, lapel: '#c9a676', sleeve: 'fit'}, scarf: '#6fb3a8', watch: '#e2b84f', lanyard: '#5a86c8'},
    act: (t) => {const k = on(t, 3.0, 0.4, 1.9), s = sin(t * 1.9); return {arms: [arm(mix([0.12, -0.05, 0.24], [0.1, 0.06, 0.33], k), mix([-0.5, 0.2, 0.9], [-0.95, 0.12, 0.6], k), mix([-0.2, 1, 0], [0.1, 1, -0.35], k), 'open'), arm([0.365 + 0.01 * s, 0.16 + 0.05 * k, 0.285], [-0.3, 0.12, 1], [0, 1, 0], 'grip', [1, -0.7, 0])], head: 0.02, roll: 0.07 * k - 0.03, trunk: 0.02};},
    gear: (r) => <Held r={r} i={1}><Plumb r={r} i={1}>{() => <group position={[0, 0, 0.03]}><Hanger t={r.t} /></group>}</Plumb></Held>, onHead: (v) => (v ? null : <Bow c="#e0705a" />)},
  politician: {ja: '政治家', en: 'Politician', face: 'talk',
    look: [{hairStyle: 'side', hair: '#6e6a68', skin: '#eec39c', top: '#fbfaf6', bottom: '#3d4668', shoe: '#2f2a30', sleeve: 'long', build: 1.08}, {hairStyle: 'bob', hair: '#3a2820', top: '#fbfaf6', bottom: '#3d4668', shoe: '#2f2a30', sleeve: 'long', wear: 'skirt', socks: '#f0c8a4'}],
    cloth: {coat: {c: '#3d4668', len: 0.05, v: 0.14, open: 0.04, lapel: '#343c5a', sleeve: 'fit', buttons: '#2a3150'}, tie: '#c9584a', collar: '#fbfaf6', sash: ['#fdfcf6', '#e0584a']},
    act: (t) => {const k = on(t, 3.0, 0.5, 2.1), b = abs(sin(t * 4.2)) * k; return {arms: [arm([0.24, -0.02 + 0.02 * sin(t * 2.6), 0.24], [0.15, 0.1, 1], [0.25, 1, 0], 'open', [1, -0.8, -0.1]), mixArm(arm([0.24, -0.02 - 0.02 * sin(t * 2.6), 0.24], [0.15, 0.1, 1], [0.25, 1, 0], 'open', [1, -0.8, -0.1]), arm([0.34, 0.27 + 0.05 * b, 0.17], [-0.1, 1, 0.25], [-0.3, 0.2, -1], 'fist', [1, -0.7, 0.1]), k)], head: -0.05 + 0.05 * b, trunk: 0.02 + 0.03 * b, roll: 0.03 * sin(t * 2.1)};}},
  reporter: {ja: '記者', en: 'Press', face: 'focus',
    look: [{hairStyle: 'short', hair: '#4a3024', top: '#8fb4d0', bottom: '#5a5a68', shoe: '#6b4a3a', sleeve: 'long'}, {hairStyle: 'pony', hair: '#2b2320', skin: '#d9a47e', top: '#e9dfcd', bottom: '#5a5a68', shoe: '#6b4a3a', sleeve: 'long', glasses: 'round'}],
    cloth: {coat: {c: '#a08a68', len: 0.05, v: 0.2, open: 0.14, sleeve: 'none'}, collar: '#dbe8f5', pockets: '#8c7858', lanyard: '#e0584a', armband: '#e0584a'},
    act: (t) => {const k = shot(t); const h = (s: number): Arm => arm(mix([0.135, -0.05, 0.26], [0.125, 0.25, 0.29], k), [-0.18, 0.3, 1], [-0.35, 1, 0.1 * s], 'grip', [1, -1, 0]); return {arms: [h(1), h(-1)], head: 0.12 - 0.1 * k, trunk: 0.02 + 0.05 * k};},
    gear: (r) => <Mid r={r} d={[0, 0.05, 0.095]} rot={[-0.06, 0, 0]}><Camera flash={flash(r.t)} /></Mid>},
  factory: {ja: '工場の作業員', en: 'Factory worker', face: 'focus',
    look: [{hairStyle: 'crop', hair: '#2b2320', top: '#dbe8f0', bottom: '#8fb0c4', shoe: '#eef1f3', sleeve: 'long', hat: 'clean'}, {hairStyle: 'bob', hair: '#6b452c', skin: '#f0c8a4', top: '#dbe8f0', bottom: '#8fb0c4', shoe: '#eef1f3', sleeve: 'long', hat: 'clean', glasses: 'square'}],
    cloth: {coat: {c: '#a9cbdc', len: 0.07, open: 0, v: 0.36, sleeve: 'fit', front: '#8fb4c8'}, collar: '#c6dde8', pocket: '#8fb4c8', pen: '#f28a3c', badge: '#fdfbf5', gloves: '#f4f6f8'},
    act: (t) => {const {i, u, down} = screw(t), a = CORNER[((i % 4) + 4) % 4], b = CORNER[(((i - 1) % 4) + 4) % 4], p = sm(u / 0.25), x = b[0] + (a[0] - b[0]) * p, y = b[1] + (a[1] - b[1]) * p;
      return {arms: [arm([0.135, -0.085, 0.29], [-1, 0.0, 0.3], [0.25, 0.15, 1], 'open'), arm([0.072 - x * 0.8, 0.105 + y * 0.45 - 0.026 * down, 0.3 - y * 0.6], [-0.75, 0.05, 0.65], [-0.02, 1, -0.12], 'grip', [1, -0.4, 0])], head: 0.27, trunk: 0.04};},
    gear: (r) => <><Chest r={r} p={[0, -0.052, 0.335]} rot={[-1.0, 0, 0]}><Board t={r.t} /></Chest><Held r={r} i={1}><Driver t={r.t} on={screw(r.t).down > 0.9 ? 1 : 0} /></Held></>},
  guard: {ja: '警備員', en: 'Security guard', face: 'smile',
    look: [{hairStyle: 'short', hair: '#6e6a68', skin: '#eec39c', top: '#a9c4dc', bottom: '#4a5a78', shoe: '#2f3340', sleeve: 'long', hat: 'guard', build: 1.08}, {hairStyle: 'crop', hair: '#2b2320', skin: '#b97f5c', top: '#a9c4dc', bottom: '#4a5a78', shoe: '#2f3340', sleeve: 'long', hat: 'guard'}],
    cloth: {coat: {c: '#5f7f9c', len: 0.05, open: 0, v: 0.32, sleeve: 'fit', front: '#547189', bands: [[0.125, 0.165, '#f2ee9a']], braces: '#f2ee9a'}, tie: '#2c3a4c', collar: '#dbe8f5', belt: '#2c3a4c', buckle: '#dfe5ec', badge: '#dfe5ec', gloves: '#fbfaf6', sleeveBand: '#f2ee9a'},
    act: (t) => {const s = sin(t * 3.4), k = on(t, 4.2, 0.4, 2.6); return {arms: [mixArm(DOWN(), arm([0.24, 0.14, 0.33], [0.05, 1, 0.08], [-1, 0.05, 0], 'open', [1, -0.9, 0]), k), arm([0.355 + 0.04 * s, 0.03, 0.22], [-0.05, 0.12, 1], [0.35 + 0.6 * s, 1, 0.1], 'grip', [1, -0.8, 0])], head: -0.02, roll: 0.03 * s};},
    gear: (r) => <Held r={r} i={1}><Wand t={r.t} /></Held>},
  station: {ja: '駅員', en: 'Station staff', face: 'open',
    look: [{hairStyle: 'side', hair: '#2b2320', top: '#fbfaf6', bottom: '#46607c', shoe: '#2f3340', sleeve: 'long', hat: 'station'}, {hairStyle: 'bob', hair: '#5a3a28', top: '#fbfaf6', bottom: '#46607c', shoe: '#2f3340', sleeve: 'long', hat: 'station'}],
    cloth: {coat: {c: '#46607c', len: 0.06, v: 0.2, open: 0.0, lapel: '#3c5470', sleeve: 'fit', double: true, buttons: '#f0c552'}, tie: '#c9504a', collar: '#fbfaf6', badge: '#f0c552', gloves: '#fbfaf6'},
    act: (t) => {const u = t % 3.2, up = sm((u - 1.1) / 0.3) * (1 - sm((u - 1.75) / 0.16)), dn = 1 - sm((u - 2.75) / 0.25), go = u < 0.4 ? sm(u / 0.3) : dn; return {arms: [DOWN('grip'), mixArm(DOWN(), mixArm(POINT, EAR, up), go)], head: -0.02 + 0.05 * (go * (1 - up)), trunk: 0.03 * go * (1 - up)};},
    gear: (r) => <Held r={r} i={0}><group rotation={[0.95, 0, 0]}><RolledFlag /></group></Held>},
  pilot: {ja: 'パイロット', en: 'Pilot', face: 'smile',
    look: [{hairStyle: 'short', hair: '#4a3024', top: '#fbfaf6', bottom: '#303a5c', shoe: '#23273a', sleeve: 'long', hat: 'pilot'}, {hairStyle: 'bob', hair: '#2b2320', skin: '#d9a47e', top: '#fbfaf6', bottom: '#303a5c', shoe: '#23273a', sleeve: 'long', hat: 'pilot'}],
    cloth: {coat: {c: '#303a5c', len: 0.06, v: 0.15, open: 0.0, lapel: '#28314f', sleeve: 'fit', double: true, buttons: '#f0c552'}, tie: '#23273a', collar: '#fbfaf6', sleeveBand: '#f0c552', badge: '#f0c552'},
    act: (t) => {const k = on(t, 3.4, 0.5, 2.2); return {arms: [arm([0.3, -0.235, 0.05], [0.06, -1, 0.05], [-0.15, 0.05, 1], 'grip', [0.6, 0, -1]), mixArm(DOWN(), arm([0.315, 0.395, 0.2], [-0.72, 0.4, 0.35], [0.1, -0.35, -1], 'loose', [1, -0.4, 0]), k)], head: 0.02 + 0.06 * k, roll: -0.05 * k};},
    gear: (r) => <Held r={r} i={0}><Briefcase c="#3c4356" /></Held>},
  cabin: {ja: '客室乗務員', en: 'Flight attendant', face: 'happy',
    look: [{hairStyle: 'bun', hair: '#3a2820', top: '#fbfaf6', bottom: '#5a5a9c', shoe: '#33345c', sleeve: 'long', wear: 'skirt', socks: '#f0c8a4'}, {hairStyle: 'side', hair: '#6b452c', top: '#fbfaf6', bottom: '#5a5a9c', shoe: '#33345c', sleeve: 'long'}],
    cloth: {coat: {c: '#5a5a9c', len: 0.05, v: 0.24, open: 0.02, lapel: '#4d4d8a', sleeve: 'fit', buttons: '#f0c552'}, scarf: '#f28a7c', badge: '#f0c552'},
    act: (t) => {const k = on(t, 3.0, 1.1, 2.3, 0.45), up = 0.02 * sin(t * 4); const h = (): Arm => arm(mix([0.13, 0.08 + up, 0.37], [0.47, 0.12 + up, 0.13], k), mix([0, 0.12, 1], [1, 0.16, 0.25], k), mix([-0.2, 1, 0], [-0.1, 1, 0.1], k), 'open', [1, -0.9, -0.2]); return {arms: [h(), h()], head: -0.02, roll: 0.04 * sin(t * 2)};}},
  hairdresser: {ja: '美容師', en: 'Hairdresser', face: 'smile',
    look: [{hairStyle: 'manbun', hair: '#8a5a34', top: '#fbf4e4', bottom: '#5b6470', shoe: '#3a3034', sleeve: 'long'}, {hairStyle: 'twin', hair: '#c97a8c', top: '#fbf4e4', bottom: '#5b6470', shoe: '#3a3034', sleeve: 'long'}],
    cloth: {apron: {c: '#4a5064', len: 0.2, pocket: '#5a6178'}, watch: '#e2b84f'},
    act: (t) => {const s = 0.02 * sin(t * 2.2); return {arms: [arm([0.17 + s, 0.16 + 0.03 * sin(t * 1.7), 0.31], [-0.45, 0.02, 1], [-0.25, 1, 0.1], 'grip', [1, -0.6, 0]), arm([0.17 - s, 0.21 - 0.02 * sin(t * 1.7), 0.31], [-0.45, 0.02, 1], [-0.25, 1, 0.1], 'grip', [1, -0.6, 0])], head: 0.1, roll: 0.06 * sin(t * 1.4), trunk: 0.02};},
    gear: (r) => <><Held r={r} i={1}><Scissors t={r.t} cut={on(r.t, 1.8, 0.2, 1.2, 0.1)} /></Held><Held r={r} i={0}><Comb /></Held></>},
  nursery: {ja: '保育士', en: 'Nursery teacher', face: 'open',
    look: [{hairStyle: 'pony', hair: '#5a3a28', top: '#fbf4e4', stripe: '#f2b0a4', bottom: '#5b7fa8', shoe: '#e9b04a', sleeve: 'long'}, {hairStyle: 'curly', hair: '#33241c', skin: '#e8bc96', top: '#fbf4e4', stripe: '#9fcfe0', bottom: '#5b7fa8', shoe: '#e9b04a', sleeve: 'long', build: 1.05}],
    cloth: {apron: {c: '#f2c25c', len: 0.19, pocket: '#f28a7c'}, badge: '#fdfbf5'},
    act: (t) => {const a = 0.5 + 0.5 * sin(t * 3.2), h = (k: number): Arm => arm([0.29, 0.02 + 0.09 * k, 0.24], [0.08 + 0.14 * sin(t * 6.4) * k, 1, 0.12], [-1, 0.05, 0.05], 'fist', [1, -0.9, 0]); return {arms: [h(a), h(1 - a)], head: 0.0, roll: 0.09 * (a - 0.5), bounce: 0.3};},
    gear: (r) => <><Held r={r} i={1} out={0.012}><Puppet kind="bear" face={1} t={r.t} /></Held><Held r={r} i={0} out={0.012}><Puppet kind="rabbit" face={-1} t={r.t + 0.4} /></Held></>},
  singer: {ja: '歌手', en: 'Singer', face: 'open',
    look: [{hairStyle: 'twin', hair: '#d98aa4', top: '#fdf6fa', bottom: '#8a7fe0', shoe: '#f7f4ec', sleeve: 'short', wear: 'skirt', socks: '#fdf6fa'}, {hairStyle: 'spiky', hair: '#c9a24a', top: '#3c4066', bottom: '#4a4f7c', shoe: '#f7f4ec', sleeve: 'long'}],
    cloth: {coat: {c: '#8a7fe0', len: 0.06, v: 0.24, open: 0.12, sleeve: 'none', buttons: '#ffe27a', bands: [[-0.055, -0.03, '#ffe27a']]}, scarf: '#ffd45e', gloves: '#fdf6fa', boots: '#f7f4ec'},
    act: (t) => {const k = on(t, 3.2, 0.7, 2.4, 0.4), w = sin(t * 5.2); return {arms: [arm(mix([0.33, -0.02, 0.2], [0.37, 0.34, 0.1], k), mix([0.5, 0.1, 1], [0.35 + 0.15 * w, 1, 0.1], k), mix([0, 1, 0], [-1, 0.1, 0.1], k), 'open', [1, -0.7, 0]), arm([0.075, 0.03, 0.315], [-0.45, 0.2, 1], [-0.25, 1, -0.5], 'grip', [1, -0.4, 0])], head: -0.05 - 0.05 * k, roll: 0.09 * w, trunk: -0.03, bounce: 0.8};},
    gear: (r) => <Held r={r} i={1}><Mic c="#ffd45e" /></Held>, onHead: (v) => (v ? null : <Bow c="#8a7fe0" a={0.45} />)},
};
