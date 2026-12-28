// 職業18種の見本動画。職業ごとに空の色と舞台を変え、2人が仕事をする。最初と最後は全員
import React from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {ZSANS} from '../zfonts';
import {LIGHT, SKY_IRO, SkyC} from '../iro';
import {makePlan, standAt} from './footplan';
import {BODY_A} from './HumanA';
import {Bx, Carton, Cy, Lat, Parcel, Pill, Rb, Sp} from './gear';
import {JOB_NAMES, JOBS, JobName, Worker} from './jobs';

type P3 = [number, number, number];
type Spot = {p: P3; ry: number; turn?: number; idle?: boolean};
const {PI, sin, cos} = Math;
const TWO: [Spot, Spot] = [{p: [0.02, 0, 0], ry: 0.28}, {p: [1.3, 0, -0.1], ry: -0.22}];
const Row: React.FC<{n: number; f: (i: number) => React.ReactNode}> = ({n, f}) => <>{Array.from({length: n}, (_, i) => <React.Fragment key={i}>{f(i)}</React.Fragment>)}</>;
const G: React.FC<{p?: P3; r?: P3; s?: number; children: React.ReactNode}> = ({p, r, s = 1, children}) => <group position={p} rotation={r} scale={s}>{children}</group>;
const WOOD = '#c98d5a', STEEL = '#aab6c6', DARK = '#46526e', WHITE = '#f7f8fa';

const Flame: React.FC<{t: number}> = ({t}) => <>{[[0, 0.3, 0.17, '#f2703c'], [-0.13, 0.21, 0.11, '#f59a3c'], [0.14, 0.2, 0.11, '#f59a3c'], [0.02, 0.2, 0.1, '#ffd45e']].map(([x, h, r, c], i) => {
  const k = 1 + 0.12 * sin(t * 13 + i * 2); return <Lat key={i} c={new THREE.MeshBasicMaterial({color: c as string})} p={[x as number, 0.2, i === 3 ? 0.09 : 0]} rot={[0, 0, 0.06 * sin(t * 9 + i)]} pts={[[0, 0], [(r as number) * 0.8, 0.02], [r as number, (h as number) * 0.3 * k], [(r as number) * 0.55, (h as number) * 0.8 * k], [0, (h as number) * 1.45 * k]]} sh={false} />;})}</>;
const Easel: React.FC<{seed: number}> = ({seed}) => ( // 描く面が -z。原点は床
  <G>{[1, -1].map((s) => <Cy key={s} a={0.016} h={1.36} p={[s * 0.2, 0.67, 0.08]} rot={[0.12, 0, s * 0.12]} c={WOOD} />)}<Cy a={0.016} h={1.3} p={[0, 0.63, 0.3]} rot={[-0.3, 0, 0]} c={WOOD} /><Rb s={[0.56, 0.03, 0.07]} p={[0, 0.68, 0.0]} c={WOOD} />
    <Bx s={[0.52, 0.6, 0.025]} p={[0, 0.995, 0]} c="#fbf6ea" /><Bx s={[0.48, 0.24, 0.002]} p={[0, 1.15, -0.0136]} c={seed ? '#f4b48a' : '#8ccbee'} sh={false} /><Bx s={[0.48, 0.2, 0.002]} p={[0, 0.93, -0.0136]} c={seed ? '#7f8fd8' : '#8fcf8a'} sh={false} /><Cy a={0.06} h={0.002} p={[-0.12, 1.17, -0.0155]} rot={[PI / 2, 0, 0]} c={seed ? '#fbe08a' : '#f7c34f'} sh={false} /></G>);
const EARTH: [number, number, number][] = [[0.2, 0.3, 0.5], [-0.5, 0.1, 0.42], [0.35, -0.45, 0.36], [-0.15, 0.62, 0.3]];

type Stage = {sky: SkyC; floor: string; at?: [Spot, Spot]; set: (t: number) => React.ReactNode};
const S = SKY_IRO;
const STAGE: Record<JobName, Stage> = {
  researcher: {sky: S.mint, floor: '#9fd8c8', set: (t) => <G p={[0.6, 0, -1.25]}><Rb s={[3.4, 0.07, 0.6]} p={[0, 0.72, 0]} c="#eef3f6" /><Bx s={[3.2, 0.7, 0.5]} p={[0, 0.35, 0]} c="#6fb0b8" />
    <Row n={5} f={(i) => <G p={[-1.35 + i * 0.68, 0.76, 0.05]}><Lat c={['#f0708a', '#f6cf52', '#4c8fd0', '#9b6fc4', '#f28a3c'][i]} r={0.3} pts={[[0, 0], [0.13, 0], [0.135, 0.03], [0.06, 0.2 + 0.01 * sin(t * 3 + i)], [0, 0.2]]} /><Cy a={0.035} b={0.05} h={0.16} p={[0, 0.27, 0]} c="#e4f1f6" r={0.2} /></G>} /></G>},
  engineer: {sky: S.asaPastel, floor: '#8fb4e6', set: (t) => <Row n={4} f={(i) => <G p={[-0.55 + i * 0.86, 0, -1.5]}><Rb s={[0.74, 1.75, 0.5]} p={[0, 0.88, 0]} c="#4b5c8c" e={0.04} /><Row n={6} f={(k) => <G p={[0, 0.3 + k * 0.24, 0.255]}><Rb s={[0.6, 0.17, 0.02]} c="#6377ab" /><Row n={4} f={(q) => <Sp s={0.018} p={[-0.22 + q * 0.07, 0, 0.015]} c={sin(t * 5 + i * 2.1 + k * 1.3 + q * 2.7) > 0 ? '#7ff0c8' : '#3f6f86'} sh={false} />} /></G>} /></G>} />},
  doctor: {sky: S.morn, floor: '#a8dcd6', set: () => <><G p={[0.65, 0, -1.4]}><Rb s={[0.72, 1.0, 0.04]} p={[0, 1.3, 0]} c={WHITE} />{[1, -1].map((s) => <Cy key={'l' + s} a={0.022} h={1.0} p={[s * 0.28, 0.5, -0.03]} c="#aab6c6" />)}<Row n={5} f={(k) => <Row n={k + 1} f={(q) => <mesh position={[(q - k / 2) * (0.2 - k * 0.022), 1.68 - k * 0.18, 0.026]} rotation={[0, 0, (q * 2 + k) * PI / 2]}><torusGeometry args={[0.05 - k * 0.007, 0.014 - k * 0.002, 8, 20, PI * 1.6]} /><meshStandardMaterial color="#3a4766" /></mesh>} />} /></G>
    <G p={[2.0, 0, -1.4]}><Rb s={[0.8, 1.5, 0.4]} p={[0, 0.76, 0]} c="#8cc4d8" e={0.03} /><Row n={3} f={(k) => <><Bx s={[0.7, 0.4, 0.02]} p={[0, 0.3 + k * 0.45, 0.2]} c="#dff0f5" /><Row n={4} f={(q) => <Cy a={0.05} h={0.17} p={[-0.25 + q * 0.165, 0.24 + k * 0.45, 0.24]} c={['#e2736a', '#f2c25c', '#6fae8c', '#7f8fd8'][(q + k) % 4]} />} /></>} /></G></>},
  nurse: {sky: S.pink, floor: '#f0b4b4', at: [{p: [0.02, 0, 0.15], ry: 0.2}, {p: [1.38, 0, 0.1], ry: -0.1}], set: () => <G p={[0.75, 0, -1.25]}><Rb s={[2.1, 0.2, 0.85]} p={[0, 0.52, 0]} c="#fdfaf4" e={0.06} /><Rb s={[1.5, 0.12, 0.9]} p={[0.32, 0.6, 0]} c="#8fcbe0" e={0.05} /><Rb s={[0.42, 0.16, 0.6]} p={[-0.78, 0.68, 0]} c={WHITE} e={0.07} />{[1, -1].map((s) => <Rb key={s} s={[0.06, s > 0 ? 0.75 : 1.05, 0.9]} p={[s * 1.08, s > 0 ? 0.42 : 0.57, 0]} c="#c3ccd8" e={0.02} />)}</G>},
  office: {sky: S.dawn, floor: '#c8b8dc', set: () => <Row n={6} f={(i) => {const h = [1.5, 2.3, 1.8, 2.7, 1.6, 2.2][i], c = ['#7f9ad8', '#9d8fd6', '#6fb3d0', '#8a9fe0', '#a99be0', '#79a8d8'][i]; return <G p={[-0.95 + i * 0.85, 0, -2.6 - (i % 2) * 0.4]}><Bx s={[0.7, h, 0.6]} p={[0, h / 2, 0]} c={c} /><Row n={Math.floor(h / 0.3)} f={(k) => <Row n={3} f={(q) => <Bx s={[0.12, 0.14, 0.01]} p={[(q - 1) * 0.2, 0.2 + k * 0.29, 0.303]} c={(i + k * 2 + q) % 4 ? '#e8f1fb' : '#ffe08a'} sh={false} />} />} /></G>;}} />},
  teacher: {sky: S.sun, floor: '#e8cf9a', set: () => <G p={[0.75, 1.15, -1.3]}>{[1, -1].map((s) => <Cy key={'l' + s} a={0.022} h={1.2} p={[s * 1.2, -0.55, -0.03]} c="#b98552" />)}<Rb s={[3.0, 1.35, 0.05]} c="#b98552" e={0.02} /><Rb s={[2.84, 1.19, 0.05]} p={[0, 0, 0.01]} c="#4c8a72" e={0.01} /><Bx s={[2.9, 0.04, 0.12]} p={[0, -0.7, 0.07]} c="#b98552" />
    <Row n={3} f={(i) => <mesh position={[-1.0 + i * 1.0, 0.18, 0.04]} rotation={[0, 0, i === 1 ? PI / 6 : 0]}>{i === 0 ? <torusGeometry args={[0.22, 0.014, 8, 40]} /> : <torusGeometry args={[i === 1 ? 0.27 : 0.25, 0.014, 8, i === 1 ? 3 : 4]} />}<meshStandardMaterial color={['#fdf6e0', '#ffd98a', '#ffb7b0'][i]} /></mesh>} /></G>},
  judge: {sky: S.yuPastel, floor: '#c79a86', set: (t) => {const a = 0.1 * sin(t * 1.6); return <><Rb s={[3.4, 0.62, 0.5]} p={[0.7, 0.31, -1.5]} c="#a86f4a" e={0.03} /><Rb s={[3.5, 0.06, 0.62]} p={[0.7, 0.65, -1.5]} c="#8a573a" e={0.02} /><G p={[0.67, 0.68, -1.5]}><Cy a={0.16} h={0.05} p={[0, 0.03, 0]} c="#e0b04c" r={0.4} /><Cy a={0.024} h={1.1} p={[0, 0.58, 0]} c="#e0b04c" r={0.4} /><Sp s={0.05} p={[0, 1.16, 0]} c="#e0b04c" r={0.4} /><G p={[0, 1.08, 0]} r={[0, 0, a]}><Pill a={0.018} h={1.0} rot={[0, 0, PI / 2]} c="#e0b04c" r={0.4} />{[1, -1].map((s) => <G key={s} p={[s * 0.5, 0, 0]} r={[0, 0, -a]}>{[1, -1].map((q) => <Cy key={q} a={0.005} h={0.42} p={[q * 0.075, -0.2, 0]} rot={[0, 0, q * 0.37]} c="#c99a3c" />)}<Lat c="#e0b04c" r={0.4} p={[0, -0.47, 0]} pts={[[0, 0], [0.1, 0.02], [0.16, 0.07], [0.15, 0.07], [0, 0.03]]} /></G>)}</G></G></>;}},
  police: {sky: S.noon, floor: '#9aa8bd', set: (t) => <><Row n={7} f={(i) => <Bx s={[0.26, 0.006, 1.1]} p={[-0.9 + i * 0.52, 0.003, 0.95]} c="#f4f6f8" sh={false} />} /><G p={[0.67, 0, -0.9]}><Cy a={0.035} h={2.0} p={[0, 1.0, 0]} c={STEEL} /><Rb s={[0.78, 0.29, 0.16]} p={[0, 1.93, 0.05]} c={DARK} e={0.1} />{['#4fc48a', '#f2bf3f', '#e0574a'].map((c, i) => <Cy key={c} a={0.095} h={0.04} p={[-0.24 + i * 0.24, 1.93, 0.13]} rot={[PI / 2, 0, 0]} c={(Math.floor(t * 0.9) % 2 ? 2 : 0) === i ? c : '#5e6a84'} r={0.3} />)}</G></>},
  firefighter: {sky: S.canyon, floor: '#d8b48c', at: [{p: [-0.2, 0, 0.1], ry: 1.12}, {p: [-1.12, 0, -1.5], ry: 0.8, idle: true}], set: (t) => <G p={[1.63, 0, 1.0]} s={0.86}><Row n={3} f={(i) => <Pill a={0.055} h={0.5} p={[0, 0.07 + i * 0.045, 0]} rot={[0, i * 1.1, PI / 2]} c="#8a5a3c" />} /><Flame t={t} /></G>},
  builder: {sky: S.sun, floor: '#dcc08c', set: () => <><G p={[0.75, 0, -1.4]}><Row n={6} f={(k) => <Row n={k > 3 ? 4 : 7} f={(q) => <Rb s={[0.4, 0.19, 0.2]} p={[-1.05 + q * 0.42 + (k % 2) * 0.1, 0.1 + k * 0.205, 0]} c={(k + q) % 3 ? '#d98a62' : '#e6a27a'} e={0.015} />} />} /></G><Row n={2} f={(i) => <G p={[0.66 + i * 1.32, 0, -0.55]}><Cy a={0.02} b={0.12} h={0.42} p={[0, 0.23, 0]} c="#f2703c" /><Cy a={0.066} b={0.09} h={0.1} p={[0, 0.24, 0]} c={WHITE} /><Rb s={[0.32, 0.03, 0.32]} p={[0, 0.015, 0]} c="#f2703c" /></G>} /></>},
  mechanic: {sky: S.morn, floor: '#9db4c8', set: () => <G p={[1.62, 0, -1.35]}>{/* 前が左。ボンネットを開けてある */}
    <Rb s={[1.75, 0.42, 0.95]} p={[0.23, 0.5, 0]} c="#f2c25c" e={0.14} /><Rb s={[0.75, 0.2, 0.95]} p={[-0.85, 0.39, 0]} c="#f2c25c" e={0.08} /><Rb s={[1.25, 0.42, 0.85]} p={[0.25, 0.86, 0]} c="#f2c25c" e={0.16} /><Rb s={[1.1, 0.27, 0.87]} p={[0.25, 0.87, 0]} c="#a9dcf0" r={0.25} e={0.09} /><Bx s={[0.06, 0.32, 0.88]} p={[0.25, 0.87, 0]} c="#f2c25c" />
    <Rb s={[0.42, 0.2, 0.6]} p={[-0.85, 0.56, 0]} c="#6b7890" e={0.03} />{[-1, 0, 1].map((k) => <Cy key={k} a={0.045} h={0.08} p={[-0.85 + k * 0.12, 0.69, 0.18]} c="#e0705a" r={0.4} />)}<Cy a={0.07} h={0.06} p={[-0.85, 0.69, -0.1]} c="#c3ccd8" r={0.35} />
    <G p={[-0.56, 0.72, 0]} r={[0, 0, -1.0]}><Rb s={[0.62, 0.05, 0.9]} p={[-0.31, 0, 0]} c="#f2c25c" e={0.02} /></G><Cy a={0.012} h={0.5} p={[-0.86, 0.86, 0.36]} rot={[0, 0, -0.1]} c="#7a8698" r={0.4} /><Sp s={[0.03, 0.06, 0.1]} p={[-1.23, 0.42, 0.3]} c="#fff4cf" />
    {[-0.72, 0.85].map((x) => <G key={x} p={[x, 0.25, 0.42]} r={[PI / 2, 0, 0]}><Cy a={0.25} h={0.16} c="#3f4658" /><Cy a={0.13} h={0.18} c="#d3dbe4" r={0.35} /></G>)}</G>},
  courier: {sky: S.asaPastel, floor: '#a9d8a0', set: () => <><G p={[1.0, 0, -1.6]}><Rb s={[1.9, 1.3, 1.0]} p={[-0.25, 0.92, 0]} c="#fbfaf4" e={0.06} /><Bx s={[1.91, 0.18, 1.01]} p={[-0.25, 0.7, 0]} c="#3f8a6c" /><Rb s={[0.62, 0.95, 0.96]} p={[1.05, 0.74, 0]} c="#5fae8e" e={0.1} /><Rb s={[0.36, 0.36, 0.98]} p={[1.17, 0.95, 0]} c="#a9dcf0" r={0.25} e={0.05} />{[-0.75, 1.0].map((x) => <G key={x} p={[x, 0.24, 0.42]} r={[PI / 2, 0, 0]}><Cy a={0.24} h={0.18} c="#3f4658" /><Cy a={0.12} h={0.2} c="#d3dbe4" r={0.35} /></G>)}</G><G p={[0.66, 0, -0.55]}><G p={[0, 0.17, 0]} s={1.7}><Parcel /></G><G p={[0.02, 0.47, 0]} r={[0, 0.3, 0]} s={1.25}><Parcel /></G></G></>},
  chef: {sky: S.dawn, floor: '#f0bf94', set: (t) => <G p={[0.7, 0, -1.2]}><Rb s={[3.3, 0.8, 0.6]} p={[0, 0.4, 0]} c="#6fb7ae" e={0.03} /><Rb s={[3.4, 0.05, 0.68]} p={[0, 0.82, 0]} c="#eef1f3" e={0.02} />{[-1.0, 0, 1.0].map((x, i) => <G key={x} p={[x, 0.85, 0]}><Cy a={0.2} h={0.24} p={[0, 0.13, 0]} c={['#e0705a', '#5a86c8', '#e8b04a'][i]} r={0.4} /><Cy a={0.21} h={0.025} p={[0, 0.26 + 0.008 * Math.abs(sin(t * 9 + i * 2)), 0]} c="#dfe5ea" r={0.35} /><Sp s={0.03} p={[0, 0.295, 0]} c="#3f4658" /><Row n={3} f={(k) => {const u = (t * 0.6 + k / 3 + i * 0.2) % 1; return <Sp s={0.05 * sin(u * PI)} p={[0.05 * sin(k * 3 + t * 2), 0.33 + u * 0.45, 0]} c="#ffffff" sh={false} />;}} /></G>)}</G>},
  clerk: {sky: S.mint, floor: '#f0d49a', set: () => <G p={[0.7, 0, -1.3]}><Bx s={[3.3, 1.9, 0.06]} p={[0, 0.95, -0.24]} c="#e8a878" /><Row n={4} f={(k) => <><Rb s={[3.3, 0.04, 0.46]} p={[0, 0.12 + k * 0.5, 0]} c="#c98d5a" />{k < 3 && <Row n={11} f={(q) => <G p={[-1.5 + q * 0.3, 0.14 + k * 0.5, 0.05]}>{(q + k) % 3 === 0 ? <G p={[0, 0.16, 0]} s={2.6}><Carton /></G> : (q + k) % 3 === 1 ? <><Cy a={0.09} h={0.26} p={[0, 0.13, 0]} c="#e0705a" r={0.4} /><Cy a={0.091} h={0.12} p={[0, 0.13, 0]} c="#fdf6e0" /></> : <Rb s={[0.2, 0.3, 0.12]} p={[0, 0.15, 0]} c="#f2c25c" e={0.03} />}</G>} />}</>} /></G>},
  farmer: {sky: S.noon, floor: '#8fca7c', at: [{p: [0.0, 0, 0], ry: 0.62}, {p: [1.22, 0, -0.1], ry: 0.5}], set: () => <><mesh rotation={[-PI / 2, 0, 0]} position={[0.7, 0.004, 0.6]} receiveShadow><planeGeometry args={[4.4, 1.0]} /><meshStandardMaterial color="#a8744e" roughness={1} /></mesh><Row n={5} f={(i) => <G p={[-1.1 + i * 0.95, 0, -1.6]}><Row n={2} f={(k) => <G p={[k * 0.4, 0, -k * 0.7]}><Row n={7} f={(q) => <Sp s={[0.13, 0.05, 0.2]} p={[cos(q * 0.9) * 0.12, 0.12, sin(q * 0.9) * 0.12]} rot={[0.5, -q * 0.9 + PI / 2, 0]} c={q % 2 ? '#5fae4e' : '#7cc45e'} />} /><Sp s={0.14} p={[0, 0.17, 0]} c="#b5df7c" /></G>} /></G>} /></>},
  announcer: {sky: S.yuPastel, floor: '#9a94d8', set: (t) => <G p={[0.7, 1.15, -1.35]}>{[1, -1].map((s) => <Cy key={'l' + s} a={0.022} h={1.2} p={[s * 1.2, -0.55, -0.03]} c="#46526e" />)}<Rb s={[3.1, 1.3, 0.08]} c="#4a5aa0" e={0.06} /><Rb s={[2.96, 1.16, 0.08]} p={[0, 0, 0.01]} c="#6f8fe0" e={0.04} /><Sp s={[0.42, 0.42, 0.03]} p={[0, 0.03, 0.055]} c="#8fdcff" /><Row n={4} f={(i) => <Sp s={[EARTH[i][2] * 0.4, EARTH[i][2] * 0.3, 0.02]} p={[EARTH[i][0] * 0.55, 0.03 + EARTH[i][1] * 0.45, 0.078]} c="#7ccf8a" sh={false} />} /><Row n={3} f={(i) => <Bx s={[0.5 + 0.2 * sin(i * 2 + 1), 0.06, 0.01]} p={[-1.0 - 0.06 * (i % 2), 0.3 - i * 0.14, 0.055]} c="#f4f7ff" sh={false} />} /><Bx s={[2.96, 0.12, 0.01]} p={[0, -0.47, 0.055]} c="#e0705a" sh={false} /><Row n={6} f={(i) => {const x = 1.3 - ((t * 0.35 + i * 0.45) % 2.7); return <Bx s={[0.24, 0.035, 0.01]} p={[x, -0.47, 0.063]} c="#ffe9c8" sh={false} />;}} /></G>},
  painter: {sky: S.pink, floor: '#e0b48a', at: [{p: [-0.22, 0, 0], ry: 1.86, turn: -0.18}, {p: [1.12, 0, -0.15], ry: 1.86, turn: -0.18}], set: () => <Row n={2} f={(i) => {const q = [{x: -0.22, z: 0}, {x: 1.12, z: -0.15}][i], r = 1.86, d = 0.635; return <G p={[q.x + sin(r) * d - cos(r) * -0.08, 0, q.z + cos(r) * d]} r={[0, r, 0]}><Easel seed={i} /></G>;}} />},
  astronaut: {sky: S.night, floor: '#b9bfd6', set: (t) => <><Sp s={0.75} p={[-2.3, 2.25, -5]} c="#5fa8e8" sh={false} /><Row n={4} f={(i) => <Sp s={[EARTH[i][2] * 0.6, EARTH[i][2] * 0.4, 0.12]} p={[-2.3 + EARTH[i][0] * 0.75, 2.25 + EARTH[i][1] * 0.75, -4.4]} c="#7ccf8a" sh={false} />} /><Row n={26} f={(i) => <Sp s={0.012 + 0.012 * ((i * 0.37) % 1) * (1 + 0.5 * sin(t * 4 + i))} p={[-3.4 + ((i * 1.618) % 1) * 8, 0.9 + ((i * 0.731) % 1) * 2.2, -6]} c="#fff6d8" sh={false} />} /><Row n={5} f={(i) => <mesh position={[-0.9 + i * 0.9, 0.005, -1.3 + (i % 2) * 2.1]} rotation={[-PI / 2, 0, 0]} receiveShadow castShadow><torusGeometry args={[0.2 + (i % 3) * 0.06, 0.035, 8, 32]} /><meshStandardMaterial color="#a4abc6" roughness={1} /></mesh>} /><G p={[0.67, 0, -0.9]}><Cy a={0.015} h={2.1} p={[0, 1.05, 0]} c="#e4e9f0" r={0.35} /><Bx s={[0.5, 0.32, 0.012]} p={[0.26, 1.92, 0]} c="#f28a5c" /><Sp s={[0.09, 0.09, 0.012]} p={[0.26, 1.92, 0.005]} c="#fff4cf" sh={false} /></G></>},
};

const Cam: React.FC<{p: P3; to: P3; fov: number; shift?: number}> = ({p, to, fov}) => {const c = useThree((s) => s.camera) as THREE.PerspectiveCamera; c.position.set(...p); c.fov = fov; c.lookAt(...to); c.updateProjectionMatrix(); c.updateMatrixWorld(); return null;};
const World: React.FC<{sky: SkyC; floor: string; p: P3; to: P3; fov?: number; span?: number; hz?: number; fog?: [number, number]; children: React.ReactNode}> = ({sky, floor, p, to, fov = 20, span = 4.5, hz = 45, fog = [16, 34], children}) => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${sky.top} 0%, ${sky.mid} ${hz * 0.6}%, ${sky.low} ${hz}%)`}}>
      <ThreeCanvas width={width} height={height} shadows camera={{fov, near: 0.1, far: 80}} gl={{antialias: true, alpha: true}}>
        <Cam p={p} to={to} fov={fov} />
        <fog attach="fog" args={[sky.low, ...fog]} />
        <hemisphereLight args={['#ffffff', '#d8b8c8', 1.5 * LIGHT.fill]} />
        <directionalLight position={[to[0] + 4, 7, 6]} target-position={[to[0], 0, 0]} intensity={2.3 * LIGHT.key} color="#fff3e0" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.012} shadow-camera-left={-span} shadow-camera-right={span} shadow-camera-top={span} shadow-camera-bottom={-span} shadow-camera-far={24} />
        <mesh rotation={[-PI / 2, 0, 0]} receiveShadow><planeGeometry args={[160, 160]} /><meshStandardMaterial color={floor} roughness={1} /></mesh>
        {children}
      </ThreeCanvas>
    </AbsoluteFill>);
};
const ink = '#1b2442';
const Label: React.FC<{ja: string; en: string; no: number; f: number; dark?: boolean}> = ({ja, en, no, f, dark}) => {
  const k = interpolate(f, [2, 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => 1 - (1 - x) ** 3}), c = dark ? '#ffffff' : ink;
  return <div style={{position: 'absolute', left: 110, top: 390, opacity: k, transform: `translateX(${(1 - k) * -40}px)`, fontFamily: ZSANS, color: c}}><div style={{fontSize: 40, fontWeight: 700, opacity: 0.75}}>{no}</div><div style={{fontSize: ja.length > 5 ? 84 : ja.length > 4 ? 96 : 116, fontWeight: 900, lineHeight: 1.2, whiteSpace: 'nowrap'}}>{ja}</div><div style={{fontSize: 38, fontWeight: 700, opacity: 0.75, marginTop: 6}}>{en}</div></div>;
};
export const SCENE = 78, HEAD = 90, TAIL = 190;
const Solo: React.FC<{job: JobName; no: number}> = ({job, no}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps, s = STAGE[job], z = 7.5 - 0.35 * (f / SCENE);
  return (
    <AbsoluteFill><World sky={s.sky} floor={s.floor} p={[-0.05, 1.3, z]} to={[-0.05, 0.86, 0]}>
      {s.set(t)}
      {(s.at ?? TWO).map((q, i) => <group key={i} position={q.p} rotation={[0, q.ry, 0]}><Worker job={job} v={i as 0 | 1} t={t} start={0.35 + i * 0.9} seed={i} pose={standAt(BODY_A)(t)} turn={q.turn} act={q.idle ? null : undefined} /></group>)}
    </World><Label ja={JOBS[job].ja} en={JOBS[job].en} no={no} f={f} dark={job === 'astronaut'} /></AbsoluteFill>);
};
const All: React.FC = () => { // 最初：18人が並んで仕事をする
  const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps, k = interpolate(f, [0, 12], [0, 1], {extrapolateRight: 'clamp'});
  return <AbsoluteFill><World sky={S.asaPastel} floor="#8fd8b0" p={[0, 6.2, 18.9 - f * 0.008]} to={[0, 1.3, -0.6]} span={7.5} fov={18} hz={33} fog={[40, 90]}>
    {JOB_NAMES.map((j, i) => {const row = Math.floor(i / 9), x0 = (i % 9 - 4) * 1.04 - 0.26, x = row ? x0 * 1.136 + 0.59 : x0; /* 後ろの列は、写った時に前の人の間に来る所 */ return <group key={j} position={[x, 0, 0.9 - row * 2.6]} rotation={[0, -x * 0.05, 0]}><Worker job={j} t={t} seed={i} start={i * 0.21} pose={standAt(BODY_A)(t)} tools={j === 'farmer' || j === 'firefighter' ? false : undefined} act={j === 'farmer' || j === 'firefighter' ? null : undefined} /></group>;})}
  </World><div style={{position: 'absolute', top: 56, width: '100%', textAlign: 'center', fontFamily: ZSANS, fontWeight: 900, fontSize: 92, color: ink, opacity: k}}>職業の人　18種</div></AbsoluteFill>;
};
const parade = makePlan({rise: 0, run: 1, n: 1, dir: 1} as any, BODY_A, {walk: 16, stride: 0.42, step: 0.5});
const Parade: React.FC = () => { // 最後：道具を置いて歩く。前の列は右へ、後ろの列は左へ
  const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps;
  return <World sky={S.dawn} floor="#a9d8b8" p={[0, 1.7, 10.2]} to={[0, 0.95, -0.2]} hz={35} span={7}>
    {JOB_NAMES.map((j, i) => {const back = i >= 9, k = i % 9, d = back ? -1 : 1; return <group key={j} position={[d * (0.6 - k * 1.12), 0, back ? -1.9 : 0]} rotation={[0, d * PI / 2, 0]}><Worker job={j} v={back ? 1 : 0} t={t} seed={i} act={null} pose={parade.at(t + 0.7 + (i % 3) * 0.12)} turn={back ? 0.35 : -0.35} /></group>;})}
  </World>;
};
export const SHOW_LEN = HEAD + JOB_NAMES.length * SCENE + TAIL;
export const JobShow: React.FC = () => (
  <AbsoluteFill><Sequence durationInFrames={HEAD}><All /></Sequence>
    {JOB_NAMES.map((j, i) => <Sequence key={j} from={HEAD + i * SCENE} durationInFrames={SCENE}><Solo job={j} no={i + 1} /></Sequence>)}
    <Sequence from={HEAD + JOB_NAMES.length * SCENE} durationInFrames={TAIL}><Parade /></Sequence></AbsoluteFill>);
