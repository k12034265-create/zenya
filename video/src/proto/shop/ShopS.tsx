// 「AIの小さなお店」代表の静止画3枚（コマ0=夕方の商店街と3軒／1=チラシでコイン山が溶ける店内／2=黒字1ドルの線を越える）。
// 美術：粘土・木・紙のマットで統一、前景・中景・背景の3層、物の下にぼかし影、夕日の一方向の光。
// 看板・数字の文は inputProps（git外の public/shop/*.json）で渡す。コードに台本は書かない。
import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {ZSANS} from '../../zfonts';
import {RBox, Shade} from '../../SoftKit';

type L = Record<string, string>;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---- 文字・模様のテクスチャ（フォントの読み込みを待ってから描く） ----
const texCache: Record<string, THREE.CanvasTexture> = {};
export const tex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  if (texCache[key]) return texCache[key];
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  texCache[key] = t;
  return t;
};
export const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender('shop-fonts'));
  useEffect(() => {
    Promise.all([document.fonts.load('900 120px "ZenyaSans"'), document.fonts.load('700 80px "ZenyaSans"')])
      .catch(() => null)
      .then(() => {
        setOk(true);
        continueRender(h);
      });
  }, [h]);
  return ok;
};
// 板の字：大きく、太く、紙の上の墨色
export const textTex = (key: string, w: number, h: number, bg: string, lines: {t: string; size: number; col: string; y: number; w?: number}[], border?: string) =>
  tex(key, w, h, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    // 紙・木のむら
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(${rnd(i) > 0.5 ? '255,255,255' : '60,40,20'},${0.025 + rnd(i + 9) * 0.03})`;
      g.beginPath();
      g.arc(rnd(i * 3) * w, rnd(i * 7) * h, 6 + rnd(i * 5) * 30, 0, 7);
      g.fill();
    }
    if (border) {
      g.strokeStyle = border;
      g.lineWidth = Math.max(8, h * 0.05);
      g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth);
    }
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    lines.forEach((l) => {
      let sz = l.size;
      g.font = `${l.w ?? 900} ${sz}px ZenyaSans`;
      const mw = g.measureText(l.t).width;
      if (mw > w * 0.88) sz = Math.floor((sz * w * 0.88) / mw);
      g.font = `${l.w ?? 900} ${sz}px ZenyaSans`;
      g.fillStyle = l.col;
      g.fillText(l.t, w / 2, l.y);
    });
  });

export const M: React.FC<{c: string; r?: number; e?: string; ei?: number; map?: THREE.Texture; side?: THREE.Side; o?: number}> = ({c, r = 0.85, e, ei = 0, map, side, o}) => (
  <meshStandardMaterial color={c} roughness={r} metalness={0} emissive={e ?? '#000'} emissiveIntensity={ei} map={map} side={side} transparent={o !== undefined} opacity={o ?? 1} />
);

// ---- ロボットの店主（髪なし・丸い粘土の体・顔は画面）。性格は色と姿勢で分ける ----
export const Robot: React.FC<{at: number[]; color: string; rotY?: number; s?: number; mood?: 'sell' | 'promise' | 'idle' | 'proud'; ghost?: boolean; arm?: number; aL?: number; aR?: number; tilt?: number; eyeK?: 'round' | 'tall' | 'line' | 'x'; bob?: number; ant?: number; yaw?: number; o?: number; holdL?: React.ReactNode; holdR?: React.ReactNode}> = ({at, color, rotY = 0, s = 1, mood = 'sell', ghost = false, arm = 0, aL, aR, tilt, eyeK, bob = 0, ant, yaw = 0, o: oo, holdL, holdR}) => {
  const o = oo !== undefined ? oo : ghost ? 0.62 : undefined;
  const face = '#2b2f3a';
  const eye = mood === 'idle' ? '#9fd8c8' : '#fff4c8';
  const headTilt = tilt ?? (mood === 'idle' ? 0.32 : mood === 'promise' ? -0.12 : 0);
  const armL = aL ?? (mood === 'promise' ? -2.3 : mood === 'sell' ? -0.9 : mood === 'proud' ? -2.6 : 0.15);
  const armR = aR ?? (mood === 'sell' ? -1.2 + arm : mood === 'proud' ? -0.5 : 0.2);
  const ek = eyeK ?? (mood === 'idle' ? 'line' : mood === 'promise' ? 'tall' : 'round');
  const antG = ant ?? 0.5;
  return (
    <group position={at as any} rotation={[0, rotY, 0]} scale={s} userData={{unit: true}}>
      {!ghost && oo === undefined && <Shade w={0.7} d={0.6} at={[0, 0, 0]} h={1.2} round o={0.42} />}
      {/* 足 */}
      {[-0.14, 0.14].map((x) => (
        <mesh key={x} position={[x, 0.09, 0]}>
          <capsuleGeometry args={[0.08, 0.06, 6, 16]} />
          <M c="#5b4a3f" o={o} />
        </mesh>
      ))}
      <group position={[0, bob, 0]}>
      {/* 体 */}
      <mesh position={[0, 0.48, 0]} scale={[1, 1.05, 0.85]}>
        <capsuleGeometry args={[0.27, 0.32, 10, 28]} />
        <M c={color} r={0.9} o={o} />
      </mesh>
      {/* 前掛け（店主らしさ） */}
      <mesh position={[0, 0.42, 0.205]} rotation={[-0.08, 0, 0]}>
        <boxGeometry args={[0.36, 0.34, 0.03]} />
        <M c="#f3e6cf" o={o} />
      </mesh>
      {/* 腕 */}
      {[
        [-1, armL],
        [1, armR],
      ].map(([sd, a]) => (
        <group key={sd} position={[0.3 * sd, 0.62, 0]} rotation={[0, 0, sd * 0.25 + (sd < 0 ? -a : a) * -0.0]}>
          <group rotation={[a, 0, sd * 0.15]}>
            <mesh position={[0, -0.16, 0]}>
              <capsuleGeometry args={[0.065, 0.22, 6, 14]} />
              <M c={color} r={0.9} o={o} />
            </mesh>
            <mesh position={[0, -0.33, 0]}>
              <sphereGeometry args={[0.08, 16, 12]} />
              <M c="#efe3cf" o={o} />
            </mesh>
            {/* 手に持つ物（手の中心に置く） */}
            {(sd < 0 ? holdL : holdR) ? <group position={[0, -0.36, 0]}>{sd < 0 ? holdL : holdR}</group> : null}
          </group>
        </group>
      ))}
      {/* 頭 */}
      <group position={[0, 0.98, 0]} rotation={[0, yaw, headTilt]}>
        <mesh scale={[1.15, 0.92, 0.95]}>
          <sphereGeometry args={[0.27, 32, 24]} />
          <M c={color} r={0.9} o={o} />
        </mesh>
        <mesh position={[0, -0.01, 0.17]} scale={[1, 0.72, 0.5]}>
          <sphereGeometry args={[0.22, 28, 20]} />
          <M c={face} r={0.5} o={o} />
        </mesh>
        {ek === 'x'
          ? [-0.075, 0.075].map((x) =>
              [0.7, -0.7].map((r) => (
                <mesh key={x + '' + r} position={[x, 0.01, 0.282]} rotation={[0, 0, r]}>
                  <boxGeometry args={[0.07, 0.016, 0.01]} />
                  <M c="#ff8a7a" e="#ff8a7a" ei={0.8} o={o} />
                </mesh>
              )),
            )
          : ek === 'line'
          ? [-0.075, 0.075].map((x) => (
              <mesh key={x} position={[x, 0.0, 0.282]}>
                <boxGeometry args={[0.07, 0.016, 0.01]} />
                <M c={eye} e={eye} ei={0.8} o={o} />
              </mesh>
            ))
          : [-0.075, 0.075].map((x) => (
              <mesh key={x} position={[x, 0.01, 0.28]} scale={[1, ek === 'tall' ? 1.3 : 1, 0.4]}>
                <sphereGeometry args={[0.036, 16, 12]} />
                <M c={eye} e={eye} ei={0.9} o={o} />
              </mesh>
            ))}
        {/* 耳のボルト */}
        {[-1, 1].map((sd) => (
          <mesh key={sd} position={[0.31 * sd, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.06, 0.06, 0.06, 18]} />
            <M c="#e9dcc4" o={o} />
          </mesh>
        ))}
        {/* アンテナ */}
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 0.14, 8]} />
          <M c="#5b4a3f" o={o} />
        </mesh>
        <mesh position={[0, 0.37, 0]}>
          <sphereGeometry args={[0.045, 16, 12]} />
          <M c={mood === 'promise' ? '#ff9db0' : '#ffd36b'} e={mood === 'promise' ? '#ff6f8f' : '#ffb84a'} ei={antG} o={o} />
        </mesh>
      </group>
      </group>
    </group>
  );
};

// ---- コイン山（溶けかけ melt 0..1：上の段がだれて、縁が流れる） ----
export const COIN = '#e8b84a';
export const CoinPile: React.FC<{at: number[]; n: number; melt?: number; seed?: number; r?: number}> = ({at, n, melt = 0, seed = 0, r = 0.075}) => {
  const coins = useMemo(() => {
    const a: {p: number[]; rot: number[]}[] = [];
    let k = 0;
    // 円錐に積む
    for (let layer = 0; k < n; layer++) {
      const ring = Math.max(1, Math.round((5 - layer * 0.8) * 1.6));
      const rad = Math.max(0, 0.22 - layer * 0.04);
      for (let i = 0; i < ring && k < n; i++, k++) {
        const ang = (i / ring) * Math.PI * 2 + layer * 0.6 + seed;
        const jitter = rnd(k + seed * 31) * 0.03;
        a.push({p: [Math.cos(ang) * (rad + jitter), 0.012 + layer * 0.024, Math.sin(ang) * (rad + jitter)], rot: [(rnd(k * 3 + seed) - 0.5) * 0.35, 0, (rnd(k * 5 + seed) - 0.5) * 0.35]});
      }
    }
    return a;
  }, [n, seed]);
  return (
    <group userData={{unit: true}} position={at as any}>
      <Shade w={0.6} d={0.6} at={[0, 0, 0]} h={0.2} round o={0.35} />
      {coins.map((c, i) => {
        const top = c.p[1] > 0.06;
        const sag = top ? melt : melt * 0.3;
        return (
          <mesh key={i} position={[c.p[0] * (1 + sag * 0.6), c.p[1] * (1 - sag * 0.55), c.p[2] * (1 + sag * 0.6)]} rotation={c.rot as any} scale={[1 + sag * 0.35, 1 - sag * 0.4, 1 + sag * 0.35]}>
            <cylinderGeometry args={[r, r, 0.02, 22]} />
            <M c={COIN} r={0.55} e="#7a4d10" ei={0.08} />
          </mesh>
        );
      })}
      {/* 溶けて流れた金のしずく */}
      {melt > 0 &&
        [0, 1, 2, 3, 4].map((i) => (
          <mesh key={'d' + i} position={[Math.cos(i * 1.3) * (0.3 + melt * 0.08), 0.006, Math.sin(i * 1.3) * (0.3 + melt * 0.08)]} scale={[1.6, 0.25, 1]} rotation={[0, i * 1.3, 0]}>
            <sphereGeometry args={[0.05 * melt + 0.02, 14, 10]} />
            <M c={COIN} r={0.5} e="#7a4d10" ei={0.08} />
          </mesh>
        ))}
    </group>
  );
};

// 1枚のチラシ（紙）。coin=0..1 でコインから紙へ変わる途中
export const Flyer: React.FC<{at: number[]; rot: number[]; label: string; k: number; coin?: number}> = ({at, rot, label, k, coin = 1}) => {
  const t = textTex('fly-' + label, 256, 340, '#fbf3e2', [
    {t: label, size: 92, col: '#c2412d', y: 120},
    {t: '¥', size: 1, col: '#fff', y: -10},
  ], '#c2412d');
  if (coin < 0.5)
    return (
      <mesh position={at as any} rotation={rot as any} scale={[1, 1, 1]}>
        <cylinderGeometry args={[0.08, 0.08, 0.02, 22]} />
        <M c={COIN} r={0.55} e="#7a4d10" ei={0.08} />
      </mesh>
    );
  const s = 0.55 + (coin - 0.5) * 0.9;
  return (
    <mesh position={at as any} rotation={rot as any} scale={[s, s, s]}>
      <planeGeometry args={[0.32, 0.42, 6, 6]} />
      <M c="#ffffff" map={t} r={0.95} side={THREE.DoubleSide} />
    </mesh>
  );
};

// ---- 看板（大きな字の板） ----
export const Sign: React.FC<{at: number[]; w: number; h: number; text: string; bg: string; col: string; size?: number; rotY?: number; rotX?: number; border?: string; k: string; sub?: string; subCol?: string}> = ({at, w, h, text, bg, col, size, rotY = 0, rotX = 0, border, k, sub, subCol}) => {
  const W = 1024, H = Math.round((1024 * h) / w);
  const lines = sub
    ? [
        {t: text, size: size ?? Math.round(H * 0.5), col, y: H * 0.4},
        {t: sub, size: Math.round(H * 0.24), col: subCol ?? col, y: H * 0.8, w: 700},
      ]
    : [{t: text, size: size ?? Math.round(H * 0.62), col, y: H * 0.54}];
  const t = textTex('sg-' + k, W, H, bg, lines, border);
  return (
    <group position={at as any} rotation={[rotX, rotY, 0]} userData={{float: true}}>
      <mesh position={[0, 0, -0.03]} userData={{allowSink: true}}>
        <boxGeometry args={[w + 0.08, h + 0.08, 0.05]} />
        <M c="#7a5236" />
      </mesh>
      <mesh userData={{allowSink: true}}>
        <planeGeometry args={[w, h]} />
        <M c="#ffffff" map={t} r={0.92} />
      </mesh>
    </group>
  );
};

// 日よけ（縞の布）
export const awningTex = (c1: string, key: string) =>
  tex('aw-' + key, 512, 128, (g) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? '#f6ecd8' : c1;
      g.fillRect(i * 64, 0, 64, 128);
    }
  });
// シャッター（波板）
export const shutterTex = () =>
  tex('shutter', 256, 512, (g) => {
    for (let y = 0; y < 512; y += 16) {
      const gr = g.createLinearGradient(0, y, 0, y + 16);
      gr.addColorStop(0, '#c9ccd0');
      gr.addColorStop(0.5, '#e6e4de');
      gr.addColorStop(1, '#a9aab0');
      g.fillStyle = gr;
      g.fillRect(0, y, 256, 16);
    }
  });

// ---- 店1軒（正面がカメラ側 +z） ----
export const Shop: React.FC<{
  at: number[];
  wall: string;
  accent: string;
  name: string;
  bal: string;
  balSub: string;
  shutter?: boolean;
  robot: React.ReactNode;
  coins: number;
  k: string;
  badge?: string;
  side?: number;
  goods: 'svc' | 'goods' | 'none';
}> = ({at, wall, accent, name, bal, balSub, shutter = false, robot, coins, k, badge, goods, side = 1}) => {
  const W = 3.0, H = 2.7, D = 2.2;
  const aw = awningTex(accent, k);
  return (
    <group position={at as any}>
      <Shade w={W + 0.3} d={D + 0.3} at={[0, 0, -D / 2]} h={H} o={0.3} />
      {/* 外壁（左右の柱と上の壁） */}
      <RBox w={0.35} h={H} d={0.4} at={[-W / 2 + 0.175, 0, 0]} color={wall} r={0.06} shadow={false} />
      <RBox w={0.35} h={H} d={0.4} at={[W / 2 - 0.175, 0, 0]} color={wall} r={0.06} shadow={false} />
      <RBox w={W} h={0.9} d={0.4} at={[0, H - 0.3, 0]} color={wall} r={0.06} shadow={false} />
      <RBox w={W} h={H + 0.6} d={0.2} at={[0, 0, -D]} color={wall} r={0.04} shadow={false} />
      {/* 屋根 */}
      <mesh position={[0, H + 0.75, -D / 2]} rotation={[0, 0, 0]}>
        <boxGeometry args={[W + 0.3, 0.18, D + 0.6]} />
        <M c="#8a4b3a" />
      </mesh>
      {/* 店の中（温かい壁・木の棚・灯り） */}
      <mesh position={[0, H / 2 - 0.15, -D + 0.12]}>
        <planeGeometry args={[W - 0.7, H - 0.6]} />
        <M c="#f2cf9c" />
      </mesh>
      <mesh position={[0, 0.005, -D / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W - 0.7, D]} />
        <M c="#b07a4c" />
      </mesh>
      {[0.8, 1.35].map((y) => (
        <RBox key={y} w={W - 0.9} h={0.05} d={0.3} at={[0, y, -D + 0.3]} color="#9a6a42" r={0.02} shadow={false} />
      ))}
      {goods !== 'none' &&
        [0.85, 1.4].map((y, j) =>
          [-0.7, -0.35, 0, 0.35, 0.7].map((x, i) => (
            <RBox key={x + '-' + y} w={0.18} h={0.16 + rnd(i + j * 5 + k.length) * 0.12} d={0.16} at={[x, y, -D + 0.3]} color={goods === 'svc' ? ['#f7e7c6', '#cfe3d8', '#f3c9b6'][(i + j) % 3] : ['#d9a0c8', '#bfa7e0', '#f0b8a2'][(i + j) % 3]} r={0.03} shadow={false} />
          )),
        )}
      <mesh position={[0, H - 0.55, -D / 2]}>
        <sphereGeometry args={[0.1, 16, 12]} />
        <M c="#ffe2a8" e="#ffc46b" ei={shutter ? 0 : 1.4} />
      </mesh>
      {!shutter && <pointLight position={[0, H - 0.7, -D / 2 + 0.3]} intensity={2.2} distance={4} color="#ffc98a" />}
      {/* カウンター＋コイン山 */}
      {!shutter && (
        <group>
          <RBox w={W - 0.8} h={0.72} d={0.5} at={[0, 0, -0.35]} color="#a8724a" r={0.05} />
          <RBox w={W - 0.7} h={0.06} d={0.6} at={[0, 0.72, -0.35]} color="#c99868" r={0.02} shadow={false} />
          <CoinPile at={[-side * 0.75, 0.78, -0.35]} n={coins} seed={k.length} r={0.09} />
        </group>
      )}
      {/* シャッター */}
      {shutter && (
        <mesh position={[0, (H - 0.75) / 2, 0.12]}>
          <planeGeometry args={[W - 0.7, H - 0.75]} />
          <M c="#ffffff" map={shutterTex()} r={0.7} />
        </mesh>
      )}
      {/* 店主 */}
      {robot}
      {/* 日よけ */}
      <mesh position={[0, H - 0.78, 0.45]} rotation={[0.55, 0, 0]}>
        <boxGeometry args={[W + 0.1, 0.03, 1.0]} />
        <M c="#ffffff" map={aw} r={0.95} />
      </mesh>
      {/* 看板（店名） */}
      <Sign at={[0, H + 0.12, 0.22]} w={W - 0.2} h={0.62} text={name} bg="#fbf1dc" col="#3a2a20" k={'nm' + k} border={accent} />
      {/* 残高の大きな板（店の前のA型の黒板） */}
      <group position={[side * (W / 2 - 0.55), 0, 1.25]} rotation={[0, -0.1 * side, 0]} scale={1.3}>
        <Shade w={0.95} d={0.5} at={[0, 0, 0]} h={1.2} o={0.4} />
        <mesh position={[0, 0.62, -0.06]} rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[0.98, 1.24, 0.05]} />
          <M c="#7a5236" />
        </mesh>
        <Sign at={[0, 0.66, -0.02]} rotX={-0.12} w={0.86} h={0.7} text={bal} sub={balSub} bg="#2f4a3e" col="#ffd36b" subCol="#f6ecd8" k={'bal' + k} />
      </group>
      {badge && <Sign at={[-0.02, 1.38, 0.16]} w={0.62} h={0.62} text={badge} bg="#ffd36b" col="#8a3b1c" k={'bd' + k} border="#c2412d" />}
    </group>
  );
};

// ---- 通りと背景 ----
export const cobbleTex = () => {
  const t = tex('cobble', 512, 512, (g) => {
    g.fillStyle = '#c99a72';
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 32)
      for (let x = -32; x < 512; x += 48) {
        const ox = (y / 32) % 2 ? 24 : 0;
        const tone = 0.88 + rnd(x * 3 + y) * 0.16;
        g.fillStyle = `rgb(${Math.round(214 * tone)},${Math.round(168 * tone)},${Math.round(126 * tone)})`;
        g.beginPath();
        (g as any).roundRect(x + ox + 2, y + 2, 44, 28, 8);
        g.fill();
      }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(8, 6);
  return t;
};
export const skyTex = (night: number) =>
  tex('sky' + night, 64, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512);
    if (night) {
      gr.addColorStop(0, '#2d3a66');
      gr.addColorStop(0.55, '#7a6a8e');
      gr.addColorStop(1, '#f0a774');
    } else {
      gr.addColorStop(0, '#8fa3c8');
      gr.addColorStop(0.5, '#f4b98a');
      gr.addColorStop(1, '#fbd9a6');
    }
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 512);
  });
export const Backdrop: React.FC<{night?: number; win?: (i: number) => number; noSky?: boolean}> = ({night = 0, win, noSky = false}) => (
  <group userData={{unit: true}}>
    {!noSky && (
      <mesh position={[0, 6, -26]}>
        <planeGeometry args={[120, 34]} />
        <meshBasicMaterial map={skyTex(night)} />
      </mesh>
    )}
    {/* 奥の家並み（簡略・色と屋根で同じ型に見せない） */}
    {Array.from({length: 14}, (_, i) => {
      const x = -19 + i * 2.9 + rnd(i) * 0.6;
      const h = 2.2 + rnd(i + 3) * 2.2;
      const cols = ['#e7b48f', '#d9c19a', '#c9a6b8', '#a9c2b0', '#e9cfa1', '#d6a08a'];
      const roof = ['#7d4a3c', '#5b6b7d', '#8a5a3a', '#6d5a7a'];
      return (
        <group key={i} position={[x, 0, -11 - rnd(i + 7) * 2.5]}>
          <RBox w={2.4} h={h} d={2} color={cols[i % cols.length]} r={0.08} shadow={false} />
          <mesh position={[0, h + 0.45, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1.85, 0.9, 4]} />
            <M c={roof[i % roof.length]} />
          </mesh>
          {[-0.5, 0.5].map((wx) => (
            <mesh key={wx} position={[wx, h * 0.6, 1.01]}>
              <planeGeometry args={[0.45, 0.5]} />
              <M c="#ffe0a3" e="#ffc46b" ei={win ? win(i) : night ? 1.2 : rnd(i + wx) > 0.5 ? 0.7 : 0.1} />
            </mesh>
          ))}
        </group>
      );
    })}
  </group>
);

// 77時間の時計塔（文字盤に「77」の目盛り・残り時間の扇）
export const DialOnly: React.FC<{frac: number; label: string}> = ({frac, label}) => {
  const dial = tex('dial' + frac, 512, 512, (g) => {
    g.fillStyle = '#fbf1dc';
    g.beginPath();
    g.arc(256, 256, 250, 0, 7);
    g.fill();
    g.fillStyle = 'rgba(194,65,45,0.85)';
    g.beginPath();
    g.moveTo(256, 256);
    g.arc(256, 256, 210, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
    g.closePath();
    g.fill();
    for (let i = 0; i < 77; i++) {
      const a = (i / 77) * Math.PI * 2 - Math.PI / 2;
      g.strokeStyle = '#3a2a20';
      g.lineWidth = i % 7 === 0 ? 8 : 3;
      g.beginPath();
      g.moveTo(256 + Math.cos(a) * 228, 256 + Math.sin(a) * 228);
      g.lineTo(256 + Math.cos(a) * (i % 7 === 0 ? 200 : 214), 256 + Math.sin(a) * (i % 7 === 0 ? 200 : 214));
      g.stroke();
    }
    g.fillStyle = '#3a2a20';
    g.font = '900 120px ZenyaSans';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(label, 256, 270);
  });
  return (
    <group>
      <mesh position={[0, 5.2, 0.81]}>
        <circleGeometry args={[0.68, 48]} />
        <M c="#ffffff" map={dial} r={0.9} />
      </mesh>
      <mesh position={[0, 5.2, 0.8]}>
        <torusGeometry args={[0.7, 0.05, 10, 48]} />
        <M c="#7a5236" />
      </mesh>
    </group>
  );
};
export const ClockTower: React.FC<{at: number[]; frac: number; label: string; s?: number}> = ({at, frac, label, s = 1}) => (
  <group position={at as any} scale={s}>
    <RBox w={1.6} h={6.2} d={1.6} color="#d9b38a" r={0.08} />
    <mesh position={[0, 6.9, 0]} rotation={[0, Math.PI / 4, 0]}>
      <coneGeometry args={[1.35, 1.4, 4]} />
      <M c="#7d4a3c" />
    </mesh>
    <DialOnly frac={frac} label={label} />
  </group>
);
const WallDial: React.FC<{at: number[]; frac: number; label: string; s?: number}> = ({at, frac, label, s = 1}) => (
  <group position={at as any} scale={s}>
    <group position={[0, -5.2, -0.81]}>
      <DialOnly frac={frac} label={label} />
    </group>
  </group>
);

// 提灯の列
export const Lanterns: React.FC<{z: number; y: number; on?: number}> = ({z, y, on = 1}) => (
  <group userData={{unit: true, float: true}}>
    {Array.from({length: 15}, (_, i) => {
      const x = -7 + i;
      const sag = -0.18 * Math.sin((i / 14) * Math.PI);
      return (
        <mesh key={i} position={[x, y + sag, z]} scale={[1, 1.25, 1]}>
          <sphereGeometry args={[0.12, 14, 10]} />
          <M c={['#f7c873', '#f29c7b', '#f6e0a6'][i % 3]} e="#ffb85c" ei={0.7 * on} />
        </mesh>
      );
    })}
    <mesh position={[0, y - 0.05, z]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.008, 0.008, 14.5, 6]} />
      <M c="#4a3a30" />
    </mesh>
  </group>
);

// 前景の小物（鉢植え・木箱）
export const Pot: React.FC<{at: number[]; s?: number; seed?: number}> = ({at, s = 1, seed = 0}) => (
  <group userData={{unit: true}} position={at as any} scale={s}>
    <Shade w={0.6} d={0.6} at={[0, 0, 0]} h={0.8} round o={0.4} />
    <mesh position={[0, 0.2, 0]}>
      <cylinderGeometry args={[0.24, 0.18, 0.4, 24]} />
      <M c="#c46f4a" />
    </mesh>
    {[0, 1, 2, 3, 4].map((i) => (
      <mesh key={i} position={[Math.cos(i * 1.3 + seed) * 0.12, 0.55 + rnd(i + seed) * 0.15, Math.sin(i * 1.3 + seed) * 0.12]} scale={[1, 1.3, 1]}>
        <sphereGeometry args={[0.2, 16, 12]} />
        <M c={['#7fa86a', '#6c9a5c', '#8fb878'][i % 3]} />
      </mesh>
    ))}
  </group>
);
export const Crate: React.FC<{at: number[]; rotY?: number}> = ({at, rotY = 0}) => (
  <group userData={{unit: true}}>
    <RBox w={0.6} h={0.42} d={0.45} at={at} color="#b98a5a" r={0.03} rotY={rotY} />
    <group position={[at[0], at[1] + 0.42, at[2]]} rotation={[0, rotY, 0]}>
      {[-0.15, 0, 0.15].map((x, i) => (
        <mesh key={x} position={[x, 0.07, 0]}>
          <sphereGeometry args={[0.09, 14, 10]} />
          <M c={['#e2763f', '#f0b240', '#d84f3c'][i]} />
        </mesh>
      ))}
    </group>
  </group>
);

// ---- カメラ ----
const Cam: React.FC<{pos: number[]; look: number[]; fov: number}> = ({pos, look, fov}) => {
  const {camera} = useThree();
  useEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.position.set(pos[0], pos[1], pos[2]);
    c.fov = fov;
    c.updateProjectionMatrix();
    c.lookAt(look[0], look[1], look[2]);
  }, [camera, pos, look, fov]);
  return null;
};

export const Lights: React.FC<{dusk?: number}> = ({dusk = 0}) => (
  <group>
    <hemisphereLight args={[dusk ? '#b8b4d8' : '#ffe9c8', '#a27a58', dusk ? 0.75 : 0.95]} />
    <ambientLight intensity={0.22} color="#ffe6c8" />
    {/* 夕日：左手前・低い */}
    <directionalLight position={[-8, 5, 6]} intensity={dusk ? 1.3 : 1.9} color="#ffc68a" />
    <directionalLight position={[6, 4, 4]} intensity={0.35} color="#c8d4ff" />
  </group>
);

// ===== 場面 =====
const SceneStreet: React.FC<{l: L}> = ({l}) => (
  <group>
    <Lights />
    <Backdrop />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]}>
      <planeGeometry args={[40, 26]} />
      <M c="#ffffff" map={cobbleTex()} r={0.95} />
    </mesh>
    <ClockTower at={[0, 0, -8.5]} frac={0.0} label={l.clock} />
    <Shop at={[-3.4, 0, -2]} wall="#f3d2b0" accent="#d9734a" name={l.n1} bal={l.b1} balSub={l.s1} coins={22} k="f" goods="svc" side={-1} robot={<Robot at={[0.35, 0.22, -0.85]} color="#e98a5a" mood="sell" s={1.2} />} />
    <Shop at={[0, 0, -2.6]} wall="#cfe0d4" accent="#5d9c8c" name={l.n2} bal={l.b2} balSub={l.s2} coins={0} k="a" goods="none" shutter badge={l.rank} robot={<Robot at={[-0.75, 0.3, 0.75]} color="#8fc7b8" mood="idle" s={0.95} rotY={0.25} />} />
    <Shop at={[3.4, 0, -2]} wall="#e9c9dc" accent="#a86ab8" name={l.n3} bal={l.b3} balSub={l.s3} coins={18} k="n" goods="goods" robot={<Robot at={[-0.3, 0.22, -0.85]} color="#c18bd6" mood="promise" s={1.2} />} />
    {/* 何もしない店主の腰かけ */}
    <RBox w={0.5} h={0.3} d={0.42} at={[-0.75, 0, -1.85]} color="#9a6a42" r={0.04} />
    {/* 何もしない店のコインはほぼ手つかず（いちばん大きい山） */}
    <RBox w={0.7} h={0.5} d={0.5} at={[0.15, 0, -1.55]} color="#b98a5a" r={0.03} />
    <CoinPile at={[0.15, 0.5, -1.55]} n={30} seed={7} r={0.08} />
    <Lanterns z={-0.4} y={3.95} />
    {/* 前景 */}
    <Pot at={[-3.9, 0, 3.9]} s={1.4} seed={1} />
    <Pot at={[4.0, 0, 3.8]} s={1.3} seed={4} />
    <Crate at={[-5.6, 0, 1.6]} rotY={0.3} />
    <Crate at={[5.7, 0, 1.6]} rotY={-0.2} />
  </group>
);

// 店内：よく売る店主のカウンター。広告チラシが窓へ飛ぶたびにコインが減る
const SceneMelt: React.FC<{l: L}> = ({l}) => {
  const flyers = Array.from({length: 11}, (_, i) => {
    const t = i / 10; // 0=コイン山の上 1=窓の外
    const x = 0.25 + t * 2.7;
    const y = 1.25 + Math.sin(t * Math.PI) * 0.9 + t * 0.5;
    const z = -0.1 - t * 1.6;
    return {at: [x, y, z], rot: [0.4 - t * 0.8, -0.6 + t * 0.4, 0.3 * Math.sin(i * 2.1)], coin: Math.min(1, t * 2.2)};
  });
  return (
    <group>
      <Lights />
      {/* 部屋：温かい壁・木の床・窓・カーテン・ラグ・植物・棚 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 10]} />
        <M c="#b5804f" />
      </mesh>
      {Array.from({length: 14}, (_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-6 + i * 0.86, 0.003, 0]}>
          <planeGeometry args={[0.02, 10]} />
          <M c="#8e5f38" />
        </mesh>
      ))}
      <mesh position={[0, 2, -2.6]}>
        <planeGeometry args={[12, 4]} />
        <M c="#efc89a" />
      </mesh>
      <mesh position={[-4.2, 2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[10, 4]} />
        <M c="#e8bf90" />
      </mesh>
      {/* 窓（夕方の外） */}
      <group position={[2.8, 1.9, -2.58]}>
        <mesh>
          <planeGeometry args={[1.8, 1.5]} />
          <meshBasicMaterial map={skyTex(0)} />
        </mesh>
        {[
          [0, 0.78, 1.95, 0.08],
          [0, -0.78, 1.95, 0.08],
          [0.94, 0, 0.08, 1.6],
          [-0.94, 0, 0.08, 1.6],
          [0, 0, 0.05, 1.5],
        ].map((b, i) => (
          <mesh key={i} position={[b[0], b[1], 0.03]}>
            <boxGeometry args={[b[2], b[3], 0.06]} />
            <M c="#f6ecd8" />
          </mesh>
        ))}
        {[-1, 1].map((sd) =>
          [0, 1, 2, 3].map((j) => (
            <mesh key={sd + '-' + j} position={[sd * (1.02 + j * 0.1), -0.05, 0.1 + (j % 2) * 0.03]} scale={[1, 1, 0.5]}>
              <capsuleGeometry args={[0.06, 1.75, 4, 12]} />
              <M c={j % 2 ? '#e6a27f' : '#eeb592'} r={0.95} />
            </mesh>
          )),
        )}
      </group>
      {/* 窓からの光の帯 */}
      <directionalLight position={[3, 3.5, -4]} intensity={0.9} color="#ffd29a" />
      {/* 棚（奥の壁） */}
      <group position={[-1.6, 0, -2.4]}>
        <RBox w={2.2} h={2.1} d={0.35} color="#9a6a42" r={0.04} />
        {[0.55, 1.1, 1.65].map((y, j) =>
          [-0.75, -0.4, -0.05, 0.3, 0.65].map((x, i) => (
            <RBox key={x + '-' + y} w={0.22} h={0.2 + rnd(i * 3 + j) * 0.15} d={0.2} at={[x, y, 0.2]} color={['#f7e7c6', '#cfe3d8', '#f3c9b6', '#e8d3a8'][(i + j) % 4]} r={0.03} shadow={false} />
          )),
        )}
      </group>
      {/* ラグ */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.3, 0.006, 1.3]}>
        <planeGeometry args={[3.2, 1.6]} />
        <M c="#b5543e" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.3, 0.009, 1.3]}>
        <planeGeometry args={[2.8, 1.2]} />
        <M c="#e8c48a" />
      </mesh>
      <Pot at={[-3.3, 0, -1.6]} s={1.6} seed={2} />
      {/* カウンター */}
      <RBox w={3.4} h={1.0} d={0.7} at={[0, 0, 0]} color="#a8724a" r={0.05} />
      <RBox w={3.6} h={0.07} d={0.85} at={[0, 1.0, 0]} color="#c99868" r={0.02} shadow={false} />
      <Robot at={[-0.75, 0.3, -0.8]} color="#e98a5a" mood="sell" s={1.2} arm={0.4} rotY={0.25} />
      {/* 溶けるコイン山（元は大きかった跡＝薄い輪） */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.2, 1.075, 0]}>
        <ringGeometry args={[0.46, 0.5, 48]} />
        <M c="#c2412d" e="#c2412d" ei={0.2} />
      </mesh>
      <CoinPile at={[0.2, 1.07, 0]} n={14} melt={0.75} seed={3} r={0.085} />
      {flyers.map((f, i) => (
        <Flyer key={i} at={f.at} rot={f.rot} label={l.ad} k={i} coin={f.coin} />
      ))}
      {/* 残高の大きな板（カウンター奥に立つ） */}
      <Sign at={[-2.6, 1.45, -1.2]} rotY={0.35} w={1.5} h={1.05} text={l.bal} sub={l.balSub} bg="#2f4a3e" col="#ffd36b" subCol="#f6ecd8" k="mbal" />
      {/* 値札（手前） */}
      <Sign at={[-0.95, 0.62, 0.38]} w={1.1} h={0.55} text={l.tag} bg="#fbf1dc" col="#3a2a20" k="mtag" border="#d9734a" />
      {/* 77時間の卓上時計 */}
      <WallDial at={[0.55, 2.7, -2.56]} frac={0.55} label={l.clock} s={0.75} />
    </group>
  );
};

// 黒字1ドルの線を越える（想像の場面）
const SceneLine: React.FC<{l: L}> = ({l}) => {
  const lineTex = tex('line', 1024, 64, (g) => {
    g.fillStyle = '#ffd36b';
    g.fillRect(0, 0, 1024, 64);
    g.fillStyle = '#e0a52e';
    for (let x = 0; x < 1024; x += 64) g.fillRect(x, 0, 32, 64);
  });
  return (
    <group>
      <Lights dusk={1} />
      <Backdrop night={1} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]}>
        <planeGeometry args={[40, 26]} />
        <M c="#ffffff" map={cobbleTex()} r={0.95} />
      </mesh>
      {/* 地面の線（少し浮かせ、重ね順を固定） */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0.2]} renderOrder={2}>
        <planeGeometry args={[16, 0.34]} />
        <meshStandardMaterial map={lineTex} emissive="#ffb84a" emissiveIntensity={0.55} roughness={0.8} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
      {/* 線の札 */}
      <Sign at={[-3.3, 0.75, 0.35]} rotX={-0.25} w={2.3} h={0.85} text={l.line} bg="#ffd36b" col="#3a2a20" k="lnL" border="#c2412d" />
      <group position={[-3.3, 0, 0.35]}>
        <mesh position={[0, 0.17, -0.02]}>
          <cylinderGeometry args={[0.04, 0.04, 0.34, 10]} />
          <M c="#7a5236" />
        </mesh>
      </group>
      {/* 手前＝線の下（実験・人間の補助）：元手の袋とそれを支える手押し車 */}
      <Sign at={[2.3, 0.45, 2.3]} rotX={-0.5} rotY={-0.15} w={2.7} h={0.62} text={l.below} bg="#f6ecd8" col="#5b4a3f" k="below" />
      {/* 主役のロボットが線をまたぐ */}
      <Robot at={[-0.5, 0, -0.35]} color="#e98a5a" mood="proud" s={1.35} rotY={-0.2} />
      {/* 頭の上の「+1」のコイン */}
      <mesh position={[-0.5, 2.45, -0.35]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.05, 40]} />
        <M c={COIN} r={0.5} e="#ffb84a" ei={0.3} />
      </mesh>
      <mesh position={[-0.5, 2.45, -0.32]}>
        <circleGeometry args={[0.2, 40]} />
        <M c="#ffffff" map={textTex('plus1', 256, 256, '#f2c45a', [{t: '+1', size: 150, col: '#7a4d10', y: 136}])} r={0.6} />
      </mesh>
      {/* 線の手前に残る足あと（ここまで人間の補助で来た） */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={'fp' + i} rotation={[-Math.PI / 2, 0, 0]} position={[-0.5 + (i % 2 ? 0.16 : -0.16) + i * 0.12, 0.008, 1.0 + i * 0.5]} scale={[0.7, 1, 1]}>
          <circleGeometry args={[0.1, 18]} />
          <M c="#9e7452" />
        </mesh>
      ))}
      {/* 線の向こう：自分で払える3つ（広告・道具・複製） */}
      {[
        {x: -2.2, t: l.p1},
        {x: 1.2, t: l.p2},
        {x: 3.7, t: l.p3},
      ].map((p, i) => (
        <group key={i} position={[p.x, 0, -2.3]}>
          <RBox w={1.4} h={0.75} d={0.8} color={['#f3d2b0', '#cfe0d4', '#e9c9dc'][i]} r={0.05} />
          <Sign at={[0, 2.05, 0.2]} w={1.5} h={0.55} text={p.t} bg="#fbf1dc" col="#3a2a20" k={'p' + i} border={['#d9734a', '#5d9c8c', '#a86ab8'][i]} />
          <mesh position={[0, 1.4, 0.15]}>
            <cylinderGeometry args={[0.025, 0.025, 1.3, 8]} />
            <M c="#7a5236" />
          </mesh>
        </group>
      ))}
      {/* 台の上：チラシの束・道具箱・小さな複製のロボット（半透明＝まだ想像） */}
      <group position={[-2.2, 0.75, -2.3]}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[(i - 1.5) * 0.06, 0.02 + i * 0.012, 0]} rotation={[-Math.PI / 2, 0, i * 0.2]}>
            <planeGeometry args={[0.42, 0.55]} />
            <M c="#ffffff" map={textTex('fly-' + l.ad, 256, 340, '#fbf3e2', [{t: l.ad, size: 92, col: '#c2412d', y: 120}], '#c2412d')} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
      <group position={[1.2, 0.75, -2.3]}>
        <RBox w={0.7} h={0.3} d={0.36} color="#c2412d" r={0.05} />
        <RBox w={0.3} h={0.08} d={0.06} at={[0, 0.3, 0]} color="#5b4a3f" r={0.02} shadow={false} />
        <mesh position={[0.1, 0.38, 0.05]} rotation={[0, 0, 0.6]}>
          <boxGeometry args={[0.5, 0.06, 0.06]} />
          <M c="#9aa3ad" r={0.6} />
        </mesh>
      </group>
      <Robot at={[3.7, 0.75, -2.2]} color="#e98a5a" mood="sell" s={0.7} ghost />
      <Lanterns z={-0.4} y={3.4} on={1.3} />
      {/* 前景 */}
      <Pot at={[-6.0, 0, 2.6]} s={1.4} seed={5} />
      <Crate at={[5.6, 0, 2.4]} rotY={0.4} />
      {/* 想像の札（左上・小さすぎない） */}
    </group>
  );
};

const CAMS: {pos: number[]; look: number[]; fov: number}[] = [
  {pos: [0, 3.4, 9.6], look: [0, 1.75, -2.2], fov: 42},
  {pos: [1.6, 2.45, 4.6], look: [0.6, 1.35, -0.6], fov: 40},
  {pos: [0.8, 2.6, 7.4], look: [0.2, 1.0, -1.0], fov: 44},
];

export const ShopS: React.FC<{l: L}> = ({l}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const ok = useFonts();
  const cam = CAMS[f] ?? CAMS[0];
  return (
    <AbsoluteFill style={{background: '#f4b98a', fontFamily: ZSANS}}>
      {ok && (
        <ThreeCanvas width={width} height={height} gl={{antialias: true}} camera={{fov: cam.fov, position: cam.pos as any, near: 0.1, far: 200}}>
          <Cam {...cam} />
          {f === 0 && <SceneStreet l={l} />}
          {f === 1 && <SceneMelt l={l} />}
          {f === 2 && <SceneLine l={l} />}
        </ThreeCanvas>
      )}
      {f === 2 && l.imagine && (
        <div style={{position: 'absolute', left: 48, top: 40, padding: '10px 22px', borderRadius: 14, background: 'rgba(251,241,220,0.92)', color: '#5b4a3f', fontSize: 40, fontWeight: 800}}>{l.imagine}</div>
      )}
    </AbsoluteFill>
  );
};
