// 仕事の道具 その2（jobs2.tsx で使う）。置き方の決まりは gear.tsx と同じ
import React from 'react';
import * as THREE from 'three';
import {Bx, Cy, Lat, Pill, Rb, Sp} from './gear';
import {tint} from './wear';

type P = [number, number, number];
const F = Math.PI / 2, ms = new Map<string, THREE.Material>();
const flat = (c: string, o = 1) => {const k = c + o; if (!ms.has(k)) ms.set(k, new THREE.MeshBasicMaterial({color: c, transparent: o < 1, opacity: o, depthWrite: o === 1})); return ms.get(k)!;};
const shape = (pts: [number, number][], k = 1) => {const s = new THREE.Shape(); pts.forEach(([x, y], i) => {if (i) s.lineTo(x * k, y * k); else s.moveTo(x * k, y * k);}); s.closePath(); return s;};
const Ex: React.FC<{s: THREE.Shape; d: number; c: string; p?: P; rot?: P; b?: number}> = ({s, d, c, p, rot, b = 0.004}) => <mesh position={p} rotation={rot} castShadow receiveShadow><extrudeGeometry args={[s, {depth: d, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 2}]} /><meshStandardMaterial color={c} roughness={0.9} /></mesh>;

export const Radio: React.FC = () => ( // 無線機。Held の中、+y が上。話す面は +x・-x のどちらでもよい形
  <group><Rb s={[0.062, 0.15, 0.045]} p={[0, 0.03, 0]} c="#5c6a45" e={0.012} /><Cy a={0.008} b={0.011} h={0.2} p={[-0.012, 0.2, 0]} c="#3f4a34" /><Sp s={0.011} p={[-0.012, 0.3, 0]} c="#3f4a34" /><Cy a={0.011} h={0.024} p={[0.018, 0.116, 0]} c="#c9b27a" />
    {[1, -1].map((s) => <group key={s} position={[0, 0.055, s * 0.0235]}>{[0, 1, 2].map((i) => <Bx key={i} s={[0.04, 0.005, 0.002]} p={[0, i * 0.012, 0]} c="#38422e" sh={false} />)}</group>)}</group>);

// ハンガーにかけた服。原点は手、-y へ下がる。t でゆっくりゆれる
const DRESS: [number, number][] = [[0.05, 0], [0.115, -0.02], [0.175, -0.09], [0.135, -0.125], [0.105, -0.1], [0.1, -0.2], [0.185, -0.42], [-0.185, -0.42], [-0.1, -0.2], [-0.105, -0.1], [-0.135, -0.125], [-0.175, -0.09], [-0.115, -0.02], [-0.05, 0], [0, -0.035]];
const SHIRT: [number, number][] = [[0.05, 0], [0.125, -0.02], [0.215, -0.13], [0.16, -0.175], [0.122, -0.13], [0.122, -0.35], [-0.122, -0.35], [-0.122, -0.13], [-0.16, -0.175], [-0.215, -0.13], [-0.125, -0.02], [-0.05, 0], [0, -0.04]];
export const Hanger: React.FC<{t?: number; kind?: 'dress' | 'shirt'; c?: string; dot?: string}> = ({t = 0, kind = 'dress', c = '#f28a7c', dot = '#fff4dc'}) => (
  <group rotation={[0, 0, 0.05 * Math.sin(t * 2.6)]}>
    <mesh position={[0, 0.012, 0]} rotation={[0, 0, -0.9]}><torusGeometry args={[0.024, 0.0045, 8, 20, 4.4]} /><meshStandardMaterial color="#aab6c6" roughness={0.35} /></mesh>
    <Cy a={0.0045} h={0.05} p={[0, -0.035, 0]} c="#aab6c6" r={0.35} />{[1, -1].map((s) => <Pill key={s} a={0.009} h={0.12} p={[s * 0.058, -0.075, 0]} rot={[0, 0, s * (F - 0.38)]} c="#c98d5a" />)}
    <Ex s={shape(kind === 'dress' ? DRESS : SHIRT)} d={0.03} p={[0, -0.075, -0.015]} c={c} b={0.008} />
    {kind === 'dress' ? <><Bx s={[0.2, 0.022, 0.05]} p={[0, -0.275, 0]} c={tint(c, 0.75)} />{[[0.07, -0.36], [-0.06, -0.34], [0.01, -0.42], [-0.11, -0.43], [0.12, -0.44], [0.045, -0.17], [-0.045, -0.2]].map(([x, y], i) => <Cy key={i} a={0.014} h={0.0485} p={[x, y, 0]} rot={[F, 0, 0]} c={dot} sh={false} />)}</>
      : [0, 1, 2].map((i) => <Bx key={i} s={[0.246, 0.024, 0.048]} p={[0, -0.235 - i * 0.06, 0]} c={dot} sh={false} />)}
  </group>);

export const Camera: React.FC<{flash: number}> = ({flash}) => ( // Mid の中。レンズが +z
  <group><Rb s={[0.19, 0.115, 0.075]} c="#3c4356" e={0.02} r={0.55} /><Bx s={[0.192, 0.045, 0.077]} p={[0, -0.006, 0]} c="#565f78" /><Rb s={[0.08, 0.04, 0.06]} p={[0, 0.07, 0]} c="#3c4356" e={0.012} /><Cy a={0.05} h={0.05} p={[0, -0.004, 0.06]} rot={[F, 0, 0]} c="#2c3242" r={0.4} /><Cy a={0.057} h={0.05} p={[0, -0.004, 0.105]} rot={[F, 0, 0]} c="#3c4356" r={0.4} /><Cy a={0.058} h={0.01} p={[0, -0.004, 0.092]} rot={[F, 0, 0]} c="#e8b04a" r={0.4} /><Sp s={[0.046, 0.046, 0.016]} p={[0, -0.004, 0.128]} c="#7fb8e8" r={0.08} /><Sp s={[0.012, 0.012, 0.004]} p={[-0.016, 0.014, 0.143]} c={flat('#ffffff')} sh={false} />
    <Rb s={[0.075, 0.05, 0.035]} p={[0, 0.115, 0.01]} c="#4a5268" e={0.01} /><Bx s={[0.06, 0.034, 0.004]} p={[0, 0.115, 0.029]} c={flash > 0.05 ? flat('#ffffff') : '#e9edf3'} sh={false} />
    {flash > 0.05 && <group position={[0, 0.115, 0.04]}>{[0, 1, 2, 3].map((i) => <mesh key={i} rotation={[0, 0, (i * Math.PI) / 4]} scale={[0.3 * flash * (i % 2 ? 0.6 : 1), 0.014, 1]} material={flat('#fffbe0', 0.9)}><circleGeometry args={[1, 24]} /></mesh>)}<mesh scale={0.07 * flash} material={flat('#ffffff', 0.95)}><circleGeometry args={[1, 24]} /></mesh></group>}</group>);

export const Board: React.FC<{t: number}> = ({t}) => ( // 組み立て中の基板。面が +z
  <group><Rb s={[0.23, 0.17, 0.014]} c="#4fa884" e={0.012} />{[[-0.05, 0.02, 0.06, 0.06, '#38445e'], [0.06, 0.035, 0.05, 0.03, '#e8b04a'], [0.055, -0.03, 0.036, 0.036, '#38445e'], [-0.06, -0.05, 0.05, 0.02, '#dfe5ec']].map(([x, y, w, h, c], i) => <Rb key={i} s={[w as number, h as number, 0.014]} p={[x as number, y as number, 0.012]} c={c as string} e={0.004} />)}
    {[[0.1, 0.07], [-0.1, 0.07], [0.1, -0.07], [-0.1, -0.07]].map(([x, y], i) => <Cy key={i} a={0.009} h={0.01} p={[x, y, 0.01]} rot={[F, 0, 0]} c="#e4e9f0" r={0.3} />)}<Sp s={0.008} p={[0.0, 0.065, 0.012]} c={flat(Math.sin(t * 7) > 0 ? '#ffe27a' : '#b98a3c')} sh={false} /></group>);
export const Driver: React.FC<{t: number; on: number}> = ({t, on}) => ( // 電動ドライバー。先が -y
  <group><Cy a={0.021} b={0.018} h={0.15} p={[0, 0.03, 0]} c="#f28a3c" r={0.5} /><Cy a={0.0215} h={0.03} p={[0, 0.05, 0]} c="#46526e" /><Cy a={0.018} b={0.011} h={0.03} p={[0, -0.06, 0]} c="#46526e" /><group rotation={[0, t * 30 * on, 0]}><Cy a={0.0055} h={0.07} n={6} p={[0, -0.105, 0]} c="#c3ccd8" r={0.3} /></group></group>);

export const Wand: React.FC<{t: number}> = ({t}) => {const k = Math.sin(t * 9) > -0.4; return <group><Cy a={0.017} h={0.13} p={[0, -0.01, 0]} c="#3c4356" /><Cy a={0.021} b={0.024} h={0.3} p={[0, 0.2, 0]} c={k ? flat('#ff5a48') : '#d9503f'} /><Sp s={[0.021, 0.018, 0.021]} p={[0, 0.35, 0]} c={k ? flat('#ff7a66') : '#d9503f'} /><Cy a={0.0265} h={0.02} p={[0, 0.06, 0]} c="#f4f6f8" /></group>;}; // 誘導棒。+y の先が光る
export const RolledFlag: React.FC<{c?: string}> = ({c = '#e0584a'}) => <group><Cy a={0.008} h={0.36} p={[0, 0.09, 0]} c="#c98d5a" /><Pill a={0.021} h={0.16} p={[0, 0.17, 0]} c={c} /><Cy a={0.0225} h={0.012} p={[0, 0.17, 0]} c={tint(c, 0.75)} /></group>;

export const Scissors: React.FC<{t: number; cut: number}> = ({t, cut}) => {const a = 0.05 + 0.2 * cut * (0.5 + 0.5 * Math.sin(t * 16)); return ( // 刃が +z
  <group position={[0, 0.015, 0.02]}>{[1, -1].map((s) => <group key={s} rotation={[-s * a, 0, 0]}><Bx s={[0.007, 0.02, 0.13]} p={[0, 0, 0.09]} c="#cfd8e2" r={0.25} /><mesh position={[0, -s * 0.026, -0.035]} rotation={[0, F, 0]} castShadow><torusGeometry args={[0.021, 0.006, 8, 20]} /><meshStandardMaterial color="#46526e" roughness={0.5} /></mesh><Pill a={0.0055} h={0.035} p={[0, -s * 0.007, -0.002]} rot={[F + s * 0.3, 0, 0]} c="#cfd8e2" r={0.3} /></group>)}<Sp s={0.009} p={[0, 0, 0.022]} c="#e8b04a" r={0.35} /></group>);};
export const Comb: React.FC<{c?: string}> = ({c = '#f2a03c'}) => <group position={[0, 0, 0.09]}><Rb s={[0.008, 0.02, 0.19]} c={c} e={0.004} />{Array.from({length: 13}, (_, i) => <Bx key={i} s={[0.005, 0.034, 0.006]} p={[0, -0.022, -0.084 + i * 0.014]} c={c} sh={false} />)}</group>; // 歯が -y、のびる向きが +z

// 手にはめる人形。hand の向きは指先が上。face＝手のひらの側（右手は 1、左手は -1）。顔は手のひらの側を向く
export const Puppet: React.FC<{kind: 'bear' | 'rabbit'; face: 1 | -1; t: number}> = ({kind, face, t}) => {
  const c = kind === 'bear' ? '#c98d5a' : '#f6e3e6', d = kind === 'bear' ? '#f4e2c0' : '#ffffff', wear = kind === 'bear' ? '#5a9fd4' : '#f2b33c';
  return (
    <group rotation={[F, 0, 0]}>
      <group rotation={[0, -face * 1.2, 0]}>
        <Lat c={wear} pts={[[0.04, 0.075], [0.056, 0.03], [0.066, -0.03], [0.074, -0.095], [0.07, -0.1], [0.03, 0.07]]} />
        <Sp s={[0.085, 0.08, 0.078]} p={[0, 0.135, 0]} c={c} r={0.95} />
        {[1, -1].map((s) => <React.Fragment key={s}>{kind === 'bear' ? <><Sp s={[0.032, 0.032, 0.018]} p={[s * 0.06, 0.205, 0]} c={c} r={0.95} /><Sp s={[0.018, 0.018, 0.01]} p={[s * 0.06, 0.205, -0.013]} c={d} r={0.95} /></> : <><Sp s={[0.022, 0.07, 0.016]} p={[s * 0.034, 0.26, 0]} rot={[0, 0, -s * 0.16 + 0.08 * Math.sin(t * 5 + s)]} c={c} r={0.95} /><Sp s={[0.011, 0.048, 0.006]} p={[s * 0.034, 0.26, -0.013]} rot={[0, 0, -s * 0.16 + 0.08 * Math.sin(t * 5 + s)]} c="#f2a0ac" r={0.95} /></>}
          <Sp s={0.0105} p={[s * 0.03, 0.15, -0.071]} c="#2f2a30" r={0.3} /><Sp s={[0.014, 0.009, 0.004]} p={[s * 0.052, 0.126, -0.063]} c="#f2a08c" sh={false} /><Sp s={[0.024, 0.036, 0.024]} p={[s * 0.076, 0.045 + 0.012 * Math.sin(t * 8 + s), -0.02]} rot={[0, 0, s * 0.9]} c={c} r={0.95} /></React.Fragment>)}
        <Sp s={[0.03, 0.024, 0.02]} p={[0, 0.118, -0.068]} c={d} r={0.95} /><Sp s={[0.01, 0.008, 0.007]} p={[0, 0.127, -0.088]} c="#2f2a30" r={0.3} />
      </group></group>);
};
