// お店の店主3体。用意してある小型マスコット（しおり・ほしみ・よあけ）を、ShopS の Robot と同じ引数で動かせるようにした物。
// 足の裏が y=0、正面は +z。色は店の色に寄せる（しおり＝だいだいのマフラー、ほしみ＝ミント、よあけ＝すみれの手足）。
import React from 'react';
import {M, Robot as BaseRobot} from './ShopS';
import {Shade} from '../../SoftKit';

type Kind = 'shiori' | 'hoshimi' | 'yoake';
type P = React.ComponentProps<typeof BaseRobot> & {sit?: boolean};
const KIND: Record<string, Kind> = {'#e98a5a': 'shiori', '#8fc7b8': 'hoshimi', '#c18bd6': 'yoake'};
// k＝見本の大きさ→店の大きさ、foot＝見本の足の裏の高さ
const DIM: Record<Kind, {k: number; foot: number; sh: [number, number]; arm: string; hand: string; eye: string; eyeY: number; gap: number; eyeZ: number}> = {
  shiori: {k: 0.45, foot: 1.46, sh: [0.9, -0.22], arm: '#e0b98a', hand: '#d2a878', eye: '#33302e', eyeY: 0.3, gap: 0.32, eyeZ: 0.985},
  hoshimi: {k: 0.42, foot: 1.63, sh: [1.1, -0.3], arm: '#7fa88a', hand: '#6f9a7b', eye: '#aef0d8', eyeY: 0.02, gap: 0.28, eyeZ: 1.0},
  yoake: {k: 0.5, foot: 1.22, sh: [0.96, -0.2], arm: '#b07cc6', hand: '#9c68b4', eye: '#ffc46b', eyeY: 0.16, gap: 0.27, eyeZ: 1.03},
};

const Eyes: React.FC<{kind: Kind; ek: string; o?: number}> = ({kind, ek, o}) => {
  const d = DIM[kind];
  const lit = kind !== 'shiori';
  const c = ek === 'x' ? (lit ? '#ff8a7a' : '#c8463c') : d.eye;
  const mt = <M c={c} e={lit ? c : undefined} ei={lit ? 1.1 : 0} r={0.5} o={o} />;
  return (
    <>
      {[-1, 1].map((q) =>
        ek === 'x' ? (
          [0.75, -0.75].map((r) => (
            <mesh key={q + '' + r} position={[q * d.gap, d.eyeY, d.eyeZ + 0.03]} rotation={[0, 0, r]}><boxGeometry args={[0.22, 0.05, 0.03]} />{mt}</mesh>
          ))
        ) : ek === 'line' ? (
          <mesh key={q} position={[q * d.gap, d.eyeY, d.eyeZ + 0.03]}><boxGeometry args={[0.2, 0.05, 0.03]} />{mt}</mesh>
        ) : (
          <mesh key={q} position={[q * d.gap, d.eyeY, d.eyeZ]} scale={[1, ek === 'tall' ? 1.7 : 1.35, 0.45]}><sphereGeometry args={[0.08, 18, 14]} />{mt}</mesh>
        ),
      )}
    </>
  );
};
const Smile: React.FC<{y: number; z: number; r: number; c: string; lit: boolean; o?: number}> = ({y, z, r, c, lit, o}) => (
  <mesh position={[0, y, z]} rotation={[0, 0, Math.PI]}><torusGeometry args={[r, 0.028, 8, 24, Math.PI]} /><M c={c} e={lit ? c : undefined} ei={lit ? 1 : 0} o={o} /></mesh>
);

export const Robot: React.FC<P> = (p) => {
  const {at, color, rotY = 0, s = 1, mood = 'sell', ghost = false, arm = 0, aL, aR, tilt, eyeK, bob = 0, ant = 0.5, yaw = 0, o: oo, holdL, holdR, sit = false} = p;
  const kind = KIND[color];
  if (!kind) return <BaseRobot {...p} />;
  const d = DIM[kind];
  const o = oo !== undefined ? oo : ghost ? 0.62 : undefined;
  const headTilt = tilt ?? (mood === 'idle' ? 0.32 : mood === 'promise' ? -0.12 : 0);
  const armL = aL ?? (mood === 'promise' ? -2.3 : mood === 'sell' ? -0.9 : mood === 'proud' ? -2.6 : 0.15);
  const armR = aR ?? (mood === 'sell' ? -1.2 + arm : mood === 'proud' ? -0.5 : 0.2);
  const ek = eyeK ?? (mood === 'idle' ? 'line' : mood === 'promise' ? 'tall' : 'round');
  const foot = sit ? 1.16 : d.foot;
  const lamp = 0.6 + ant * 1.3;
  return (
    <group position={at as any} rotation={[0, rotY, 0]} scale={s} userData={{unit: true}}>
      {!ghost && oo === undefined && !sit && <Shade w={0.85} d={0.7} at={[0, 0, 0]} h={1.2} round o={0.42} />}
      <group scale={d.k} position={[0, foot * d.k, 0]}>
        {/* 足・台座（床に残る） */}
        {kind === 'hoshimi' ? (
          <>
            <mesh position={[0, -1.06, 0]}><cylinderGeometry args={[0.78, 0.88, 0.2, 40]} /><M c="#a97c50" o={o} /></mesh>
            {!sit && [0, 1, 2].map((i) => {
              const a = Math.PI / 2 + (i * Math.PI * 2) / 3;
              return <mesh key={i} position={[Math.cos(a) * 0.55, -1.38, Math.sin(a) * 0.55]}><cylinderGeometry args={[0.075, 0.06, 0.5, 14]} /><M c="#8a6238" o={o} /></mesh>;
            })}
          </>
        ) : (
          [-1, 1].map((q) => (
            <mesh key={q} position={[q * 0.42, kind === 'yoake' ? -1.08 : -1.3, 0.2]} scale={[1, 0.68, 1.3]}><sphereGeometry args={[kind === 'yoake' ? 0.21 : 0.24, 24, 18]} /><M c={kind === 'yoake' ? '#5a4384' : '#8a5a3b'} o={o} /></mesh>
          ))
        )}
        {/* 体：足もとを支点に、首をかしげる分だけ全体が傾く */}
        <group position={[0, -1 + bob / d.k, 0]} rotation={[0, yaw, headTilt * 0.55]}>
          <group position={[0, 1, 0]}>
            {kind === 'shiori' && (
              <>
                <mesh position={[0, -0.12, 0]} scale={[1, 1, 0.92]}><capsuleGeometry args={[0.92, 1.0, 16, 44]} /><M c="#f3e2c7" o={o} /></mesh>
                <mesh position={[0, 0.12, 0.58]} scale={[1, 0.88, 0.5]}><sphereGeometry args={[0.7, 36, 26]} /><M c="#fffaf0" r={0.75} o={o} /></mesh>
                {[-1, 1].map((q) => <mesh key={q} position={[q * 0.52, 0.02, 0.88]} scale={[1, 0.7, 0.35]}><sphereGeometry args={[0.13, 18, 14]} /><M c="#f2a49a" r={0.9} o={o} /></mesh>)}
                <Smile y={0.1} z={0.955} r={0.15} c="#33302e" lit={false} o={o} />
                <mesh position={[0, -0.58, 0.05]} rotation={[Math.PI / 2.15, 0, 0]} scale={[1, 1, 0.9]}><torusGeometry args={[0.76, 0.2, 18, 48]} /><M c="#e07b45" r={0.92} o={o} /></mesh>
                <mesh position={[0.48, -1.0, 0.74]} rotation={[-0.12, 0, 0.14]}><boxGeometry args={[0.3, 0.6, 0.09]} /><M c="#e07b45" r={0.92} o={o} /></mesh>
                <mesh position={[0, 1.28, 0]}><cylinderGeometry args={[0.03, 0.04, 0.3, 10]} /><M c="#6d9a5f" o={o} /></mesh>
                {[-1, 1].map((q) => <mesh key={q} position={[q * 0.2, 1.5, 0]} rotation={[0, 0, q * (0.35 + 0.3 * ant)]} scale={[1.25, 0.55, 0.5]}><sphereGeometry args={[0.24, 20, 14]} /><M c="#84b96e" o={o} /></mesh>)}
              </>
            )}
            {kind === 'hoshimi' && (
              <>
                <mesh position={[0, -0.08, 0]} scale={[1.18, 0.98, 1.02]}><sphereGeometry args={[1, 44, 32]} /><M c="#bfe0d2" o={o} /></mesh>
                <mesh position={[0, -0.1, 0.5]} scale={[0.8, 0.6, 0.55]}><sphereGeometry args={[1, 40, 28]} /><M c="#173a3d" r={0.35} o={o} /></mesh>
                {ek === 'line' ? <mesh position={[0, -0.33, 1.02]}><boxGeometry args={[0.18, 0.04, 0.03]} /><M c="#aef0d8" e="#aef0d8" ei={0.9} o={o} /></mesh> : <Smile y={-0.26} z={1.03} r={0.13} c="#aef0d8" lit o={o} />}
                <mesh position={[0, 0.78, 0]}><sphereGeometry args={[0.66, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c="#bfe6f2" r={0.2} o={0.34 * (o ?? 1)} /></mesh>
                <mesh position={[0, 0.78, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.68, 0.05, 12, 48]} /><M c="#b08a4f" r={0.6} o={o} /></mesh>
                <mesh position={[0, 1.06, 0]} scale={[1, 1.5, 1]}><octahedronGeometry args={[0.2]} /><M c="#ffd166" e="#ffc44d" ei={lamp * 0.7} o={o} /></mesh>
                <mesh position={[0, 1.06, 0]} rotation={[Math.PI / 2.4, 0.4, 0]}><torusGeometry args={[0.4, 0.018, 8, 48]} /><M c="#8fd8e8" e="#8fd8e8" ei={0.7} o={o} /></mesh>
                <mesh position={[0.38, 1.14, 0.12]}><sphereGeometry args={[0.07, 16, 12]} /><M c="#ff9d8a" e="#ff9d8a" ei={0.7} o={o} /></mesh>
                {[-1, 1].map((q) => <mesh key={q} position={[q * 1.16, -0.02, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.13, 0.13, 0.16, 24]} /><M c="#b08a4f" r={0.6} o={o} /></mesh>)}
              </>
            )}
            {kind === 'yoake' && (
              <>
                <mesh scale={[1.0, 1.14, 0.98]}><sphereGeometry args={[1, 44, 32]} /><M c="#f6ebf3" o={o} /></mesh>
                <mesh position={[0, -0.02, 0.5]} scale={[0.74, 0.6, 0.55]}><sphereGeometry args={[1, 40, 28]} /><M c="#2a2350" r={0.35} o={o} /></mesh>
                <Smile y={-0.14} z={1.05} r={0.17} c="#ffc46b" lit o={o} />
                <mesh position={[0, -0.8, 0.735]} rotation={[0.72, 0, 0]}><circleGeometry args={[0.2, 28, 0, Math.PI]} /><M c="#ffb84d" e="#ffb84d" ei={0.7} o={o} /></mesh>
                <mesh position={[0, -0.8, 0.73]} rotation={[0.72, 0, 0]}><boxGeometry args={[0.52, 0.045, 0.03]} /><M c="#ffb84d" e="#ffb84d" ei={0.7} o={o} /></mesh>
                <mesh position={[0.03, 1.28, 0]} rotation={[0, 0, -0.18]}><cylinderGeometry args={[0.035, 0.035, 0.42, 12]} /><M c="#8a6a48" o={o} /></mesh>
                <mesh position={[0.08, 1.58, 0]}><sphereGeometry args={[0.21, 26, 18]} /><M c="#ffcf7d" e="#ffb84a" ei={lamp} o={o} /></mesh>
                <mesh position={[0.08, 1.58, -0.06]} rotation={[0, 0, Math.PI * 0.87]}><torusGeometry args={[0.3, 0.045, 12, 40, Math.PI * 1.25]} /><M c="#5a4384" r={0.7} o={o} /></mesh>
              </>
            )}
            <Eyes kind={kind} ek={ek} o={o} />
            {/* 腕：肩を支点に前へ振る。体が丸いので、下ろすときも上げるときも外へ開く */}
            {([[-1, armL], [1, armR]] as const).map(([sd, a]) => (
              <group key={sd} position={[sd * d.sh[0], d.sh[1], 0.12]} rotation={[0, 0, sd * 0.5 * Math.cos(a)]}>
                <group rotation={[a, 0, 0]}>
                  <mesh position={[0, -0.28, 0]}><capsuleGeometry args={[0.14, 0.46, 8, 18]} /><M c={d.arm} r={0.9} o={o} /></mesh>
                  <mesh position={[0, -0.64, 0]}><sphereGeometry args={[0.165, 18, 14]} /><M c={d.hand} r={0.9} o={o} /></mesh>
                  {(sd < 0 ? holdL : holdR) ? <group position={[0, -0.72, 0]} scale={1 / d.k}>{sd < 0 ? holdL : holdR}</group> : null}
                </group>
              </group>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
};
