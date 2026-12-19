// 「声を失った人の言葉」代表の静止画3枚（コマ0=夕方・話せない／1=タブレットから文字が立ち上がる／2=夜・灯りの団らん）。映像はまだ作らない。
// 部屋は生活感のある温かい基調（木の床と家具・窓の自然光・カーテン・ラグ・植物・家族写真・食器や本）。光は窓から一方向。
// 字幕と宙の文は台本なので、コードに書かず inputProps（git外の json）で渡す。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {ZSANS} from '../../zfonts';
import {AiNet2} from '../../AiNet2';
import {Person2} from '../../Person2';
import {RBox, Shade} from '../../SoftKit';
import {Plant, Mug, Bookshelf, WallClock} from '../../RoomKit';
import {Cam, canvasTex, rnd, V3} from '../wx/WX';
import {fbm} from '../wx2/Art';

const PS = 2.2;
type Ph = 0 | 1 | 2; // 0=夕方 1=暮れ・タブレットの光 2=夜・灯り

const pix = (key: string, w: number, h: number, px: (x: number, y: number) => [number, number, number, number]) =>
  canvasTex(key, w, h, (g) => {
    const im = g.createImageData(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const [r, gg, b, a] = px(x, y);
        const i = (y * w + x) * 4;
        im.data[i] = r;
        im.data[i + 1] = gg;
        im.data[i + 2] = b;
        im.data[i + 3] = a;
      }
    g.putImageData(im, 0, 0);
  });

// ---- 質感 ----
const floorTex = () => {
  const t = pix('v-floor', 512, 512, (x, y) => {
    const row = Math.floor(y / 48), off = (row * 197) % 512;
    const seam = y % 48 < 2 || (x + off) % 320 < 2 ? 0.78 : 1;
    const grain = 0.9 + 0.1 * fbm(x * 0.006 + row * 3, y * 0.15, 7, 3);
    const tone = 0.9 + 0.12 * rnd(row * 11 + Math.floor((x + off) / 320));
    const k = seam * grain * tone;
    return [Math.round(176 * k), Math.round(122 * k), Math.round(78 * k), 255];
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 4);
  return t;
};
const wallTexW = () => {
  const t = pix('v-wall', 256, 256, (x, y) => {
    const n = 0.96 + 0.04 * fbm(x * 0.03, y * 0.03, 3, 3);
    return [Math.round(236 * n), Math.round(204 * n), Math.round(164 * n), 255];
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 2);
  return t;
};
const rugTex = () =>
  canvasTex('v-rug', 512, 384, (g) => {
    g.fillStyle = '#b5543e';
    g.fillRect(0, 0, 512, 384);
    g.strokeStyle = '#e8c48a';
    g.lineWidth = 14;
    g.strokeRect(22, 22, 468, 340);
    g.strokeStyle = '#3f5d6e';
    g.lineWidth = 6;
    g.strokeRect(46, 46, 420, 292);
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i % 2 ? '#e8c48a' : '#3f5d6e';
      g.beginPath();
      const cx = 106 + i * 60;
      g.moveTo(cx, 150);
      g.lineTo(cx + 22, 192);
      g.lineTo(cx, 234);
      g.lineTo(cx - 22, 192);
      g.closePath();
      g.fill();
    }
  });
const curtainTex = () => {
  const t = pix('v-curt', 128, 256, (x, y) => {
    const fold = 0.82 + 0.18 * Math.cos((x / 128) * Math.PI * 6);
    const n = 0.95 + 0.05 * fbm(x * 0.05, y * 0.05, 5, 2);
    const k = fold * n;
    return [Math.round(232 * k), Math.round(214 * k), Math.round(178 * k), 255];
  });
  return t;
};
// 窓の外：夕方の空と町の屋根（夜は窓に灯り）
const outsideTex = (ph: Ph) =>
  canvasTex('v-out' + ph, 768, 512, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 512);
    if (ph === 0) {
      sky.addColorStop(0, '#f6b26b');
      sky.addColorStop(0.55, '#f9d29a');
      sky.addColorStop(1, '#fbe3b8');
    } else if (ph === 1) {
      sky.addColorStop(0, '#5a5f8f');
      sky.addColorStop(0.6, '#c98a86');
      sky.addColorStop(1, '#eab38a');
    } else {
      sky.addColorStop(0, '#1d2a4a');
      sky.addColorStop(1, '#3b4a72');
    }
    g.fillStyle = sky;
    g.fillRect(0, 0, 768, 512);
    if (ph === 0) {
      g.fillStyle = 'rgba(255,240,200,0.9)';
      g.beginPath();
      g.arc(560, 300, 46, 0, Math.PI * 2);
      g.fill();
    }
    if (ph === 2)
      for (let i = 0; i < 40; i++) {
        g.fillStyle = 'rgba(255,255,240,0.8)';
        g.fillRect(rnd(i * 3) * 768, rnd(i * 7) * 220, 2, 2);
      }
    // 町の屋根（2列）
    [[0.7, ph === 2 ? '#2c3550' : ph === 1 ? '#6b5a6e' : '#b9876a', 330], [1, ph === 2 ? '#1c2238' : ph === 1 ? '#4c3f52' : '#8e6650', 380]].forEach(([dk, col, base], L) => {
      let x = -20;
      let k = L * 50;
      while (x < 790) {
        const w = 70 + rnd(k) * 70, h = 40 + rnd(k + 1) * 60;
        const y0 = (base as number) - h;
        g.fillStyle = col as string;
        g.fillRect(x, y0, w, 512 - y0);
        g.beginPath();
        g.moveTo(x - 6, y0);
        g.lineTo(x + w / 2, y0 - 26 - rnd(k + 2) * 14);
        g.lineTo(x + w + 6, y0);
        g.closePath();
        g.fill();
        if (ph !== 0)
          for (let j = 0; j < 3; j++) {
            if (rnd(k * 5 + j) < (ph === 2 ? 0.7 : 0.35)) {
              g.fillStyle = '#ffd88a';
              g.fillRect(x + 12 + j * 20, y0 + 16, 10, 12);
            }
          }
        x += w + 4;
        k += 3;
      }
    });
  });
// 家族写真（父・母・娘が並ぶ、簡単な絵）
const photoTex = (seed: number) =>
  canvasTex('v-photo' + seed, 256, 200, (g) => {
    const bg = ['#bcd6e6', '#cfe3c4', '#f1d7b0'][seed % 3];
    g.fillStyle = bg;
    g.fillRect(0, 0, 256, 200);
    g.fillStyle = '#9ab98a';
    g.fillRect(0, 140, 256, 60);
    const ppl = seed === 0 ? [[80, 1, '#5f7d9a'], [128, 0.95, '#d98a7a'], [176, 0.65, '#e88a6a']] : seed === 1 ? [[100, 1, '#5f7d9a'], [156, 0.6, '#e88a6a']] : [[128, 0.7, '#e88a6a']];
    ppl.forEach(([x, s, c]) => {
      const X = x as number, S = s as number;
      g.fillStyle = c as string;
      g.beginPath();
      g.roundRect(X - 22 * S, 190 - 100 * S, 44 * S, 90 * S, 14 * S);
      g.fill();
      g.fillStyle = '#f2d2b6';
      g.beginPath();
      g.arc(X, 190 - 116 * S, 20 * S, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#3a2a22';
      g.beginPath();
      g.arc(X, 190 - 122 * S, 20 * S, Math.PI, 0);
      g.fill();
    });
  });
const Frame: React.FC<{at: V3; w: number; h: number; seed: number; rotY?: number; standing?: boolean}> = ({at, w, h, seed, rotY = 0, standing}) => (
  <group position={at} rotation={[standing ? -0.18 : 0, rotY, 0]}>
    <RBox w={w + 0.05} h={h + 0.05} d={0.025} r={0.008} at={[0, -0.025 - h / 2, 0]} color="#7a5232" shadow={false} />
    <mesh position={[0, 0, 0.014]} userData={{lintSkip: true}}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={photoTex(seed)} roughness={0.5} />
    </mesh>
  </group>
);

// ---- 部屋 ----
const WIN = {x: 1.35, y: 1.55, w: 2.3, h: 1.45, z: -2.6};
const Room: React.FC<{ph: Ph}> = ({ph}) => {
  const fl = floorTex();
  const wl = wallTexW();
  const ct = curtainTex();
  return (
    <group>
      {/* 床（木）と、窓から差す光のだまり */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
        <planeGeometry args={[9, 7]} />
        <meshStandardMaterial map={fl} roughness={0.7} />
      </mesh>
      {ph !== 2 && (
        <mesh rotation={[-Math.PI / 2, 0, -0.5]} position={[-0.2, 0.004, 0.2]} userData={{lintSkip: true}}>
          <planeGeometry args={[2.2, 3.4]} />
          <meshBasicMaterial color={ph === 0 ? '#ffd28a' : '#e8a888'} transparent opacity={ph === 0 ? 0.28 : 0.1} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
      {/* 奥の壁（窓の穴を残して4枚）と左の壁 */}
      {[
        [-2.14, 2.2, 4.75, 4.4],
        [3.52, 2.2, 2.08, 4.4],
        [WIN.x, (WIN.y - WIN.h / 2) / 2, WIN.w, WIN.y - WIN.h / 2],
        [WIN.x, (WIN.y + WIN.h / 2 + 4.4) / 2, WIN.w, 4.4 - (WIN.y + WIN.h / 2)],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, WIN.z]} userData={{lintSkip: true}}>
          <planeGeometry args={[w, h]} />
          <meshStandardMaterial map={wl} roughness={0.95} />
        </mesh>
      ))}
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 4.5, 2.2, 0.8]} rotation={[0, -sd * Math.PI / 2, 0]} userData={{lintSkip: true}}>
          <planeGeometry args={[7, 4.4]} />
          <meshStandardMaterial color="#e6bf92" roughness={0.95} />
        </mesh>
      ))}
      {/* 腰板 */}
      <RBox w={9} h={0.9} d={0.04} r={0.01} at={[0, 0, WIN.z + 0.02]} color="#b98a5e" shadow={false} />
      <RBox w={9} h={0.05} d={0.07} r={0.01} at={[0, 0.9, WIN.z + 0.03]} color="#8f6440" shadow={false} />
      {/* 窓の外の景色・窓枠・窓台 */}
      <mesh position={[WIN.x, WIN.y + 0.1, WIN.z - 1.2]} userData={{lintSkip: true}}>
        <planeGeometry args={[WIN.w * 2.0, WIN.h * 1.9]} />
        <meshBasicMaterial map={outsideTex(ph)} toneMapped={false} />
      </mesh>
      {[-1, 0, 1].map((k) => (
        <RBox key={k} w={0.06} h={WIN.h} d={0.1} r={0.01} at={[WIN.x + (k * WIN.w) / 2, WIN.y - WIN.h / 2, WIN.z]} color="#f2e8d8" shadow={false} />
      ))}
      <RBox w={WIN.w + 0.06} h={0.06} d={0.1} r={0.01} at={[WIN.x, WIN.y + WIN.h / 2 - 0.03, WIN.z]} color="#f2e8d8" shadow={false} />
      <RBox w={WIN.w + 0.3} h={0.06} d={0.26} r={0.015} at={[WIN.x, WIN.y - WIN.h / 2 - 0.06, WIN.z + 0.1]} color="#e8dcc6" shadow={false} />
      <Plant at={[WIN.x + 0.75, WIN.y - WIN.h / 2, WIN.z + 0.12]} s={0.9} seed={3} />
      <Mug at={[WIN.x - 0.8, WIN.y - WIN.h / 2, WIN.z + 0.12]} color="#d98a6a" />
      {/* カーテン（ひだ）と棒 */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[WIN.x + s * (WIN.w / 2 + 0.28), 1.45, WIN.z + 0.1]} scale={[1, 1, 0.35]} userData={{lintSkip: true}}>
          <cylinderGeometry args={[0.24, 0.3, 2.75, 24, 1]} />
          <meshStandardMaterial map={ct} roughness={0.95} emissive="#5a4630" emissiveIntensity={0.35} />
        </mesh>
      ))}
      <mesh position={[WIN.x, 2.85, WIN.z + 0.14]} rotation={[0, 0, Math.PI / 2]} userData={{lintSkip: true}}>
        <cylinderGeometry args={[0.02, 0.02, WIN.w + 1.1, 12]} />
        <meshStandardMaterial color="#7a5232" />
      </mesh>
      {/* 左：本棚・飾り棚（家族写真・花瓶）・壁の写真・時計・カレンダー */}
      <Bookshelf at={[-3.3, 0, -2.3]} w={1.1} h={1.95} seed={9} />
      <group>
        <RBox w={1.5} h={0.78} d={0.42} r={0.03} at={[-1.6, 0, -2.35]} color="#a8754a" />
        {[-0.38, 0.38].map((x) => (
          <RBox key={x} w={0.68} h={0.6} d={0.02} r={0.01} at={[-1.6 + x, 0.09, -2.13]} color="#946238" shadow={false} />
        ))}
        <Frame at={[-1.95, 1.06, -2.3]} w={0.3} h={0.24} seed={0} rotY={0.15} standing />
        <Frame at={[-1.55, 1.02, -2.32]} w={0.22} h={0.18} seed={2} rotY={-0.05} standing />
        <group position={[-1.15, 0.78, -2.32]}>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.06, 0.08, 0.24, 24]} />
            <meshStandardMaterial color="#5e8fa8" roughness={0.3} />
          </mesh>
          {[0, 1, 2, 3, 4].map((k) => (
            <mesh key={k} position={[Math.sin(k * 1.3) * 0.06, 0.34 + (k % 2) * 0.05, Math.cos(k * 1.3) * 0.05]}>
              <sphereGeometry args={[0.045, 12, 10]} />
              <meshStandardMaterial color={k % 2 ? '#f2c14e' : '#f08a7a'} />
            </mesh>
          ))}
        </group>
      </group>
      <Frame at={[-1.9, 2.15, WIN.z + 0.03]} w={0.55} h={0.42} seed={1} />
      <Frame at={[-1.15, 2.05, WIN.z + 0.03]} w={0.34} h={0.44} seed={0} />
      <WallClock at={[-0.35, 2.4, WIN.z + 0.03]} hour={ph === 0 ? 17.6 : ph === 1 ? 18.3 : 19.5} r={0.19} />
      {/* 右：大きな鉢植え */}
      <Plant at={[3.3, 0, -1.9]} s={2.4} seed={7} />
      {/* ラグ */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0.25]} userData={{lintSkip: true}}>
        <planeGeometry args={[3.4, 2.4]} />
        <meshStandardMaterial map={rugTex()} roughness={1} />
      </mesh>
      {/* つり下げの灯り（夜だけ点く） */}
      <mesh position={[0, 2.55, 0.25]} userData={{lintSkip: true}}>
        <sphereGeometry args={[0.26, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#e3b06a" emissive="#ffcf86" emissiveIntensity={ph === 2 ? 1.2 : 0.05} side={THREE.DoubleSide} roughness={0.6} />
      </mesh>
      {ph === 2 && (
        <mesh position={[0, 2.5, 0.25]} userData={{lintSkip: true}}>
          <sphereGeometry args={[0.09, 16, 12]} />
          <meshBasicMaterial color="#fff2c8" toneMapped={false} />
        </mesh>
      )}
      <mesh position={[0, 3.3, 0.25]} userData={{lintSkip: true}}>
        <cylinderGeometry args={[0.008, 0.008, 1.5, 6]} />
        <meshStandardMaterial color="#333" />
      </mesh>
    </group>
  );
};

// ---- 食卓 ----
const TOP = 0.66;
const Table: React.FC<{ph: Ph}> = ({ph}) => (
  <group>
    <Shade w={1.75} d={1.0} at={[0, 0, 0.25]} h={TOP} o={0.3} />
    <RBox w={1.6} h={0.05} d={0.9} r={0.02} at={[0, TOP - 0.05, 0.25]} color="#9a6a42" shadow={false} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => (
      <RBox key={i} w={0.06} h={TOP - 0.05} d={0.06} r={0.015} at={[a * 0.7, 0, 0.25 + b * 0.36]} color="#7d5232" shadow={false} />
    ))}
    {/* ランチョンマット・皿・お椀・はし・湯のみ・果物かご */}
    {[-0.48, 0.48].map((x, i) => (
      <group key={i}>
        <mesh position={[x, TOP + 0.002, 0.25]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
          <planeGeometry args={[0.42, 0.3]} />
          <meshStandardMaterial color={i ? '#e8d6b0' : '#c9dbc0'} roughness={1} />
        </mesh>
        <mesh position={[x, TOP + 0.012, 0.3]} userData={{lintSkip: true}}>
          <cylinderGeometry args={[0.11, 0.085, 0.018, 32]} />
          <meshStandardMaterial color="#f6f2ea" roughness={0.35} />
        </mesh>
        <mesh position={[x - 0.05 * (i ? -1 : 1), TOP + 0.045, 0.16]} userData={{lintSkip: true}}>
          <sphereGeometry args={[0.06, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
          <meshStandardMaterial color="#7a3a2a" roughness={0.4} side={THREE.DoubleSide} />
        </mesh>
        {[-0.012, 0.012].map((d) => (
          <mesh key={d} position={[x + (i ? -0.15 : 0.15), TOP + 0.008, 0.3 + d]} rotation={[0, 0, Math.PI / 2]} userData={{lintSkip: true}}>
            <cylinderGeometry args={[0.005, 0.004, 0.22, 6]} />
            <meshStandardMaterial color="#5a3a24" />
          </mesh>
        ))}
      </group>
    ))}
    <Mug at={[0.55, TOP, 0.55]} color="#7fa8c9" />
    <group position={[0.1, TOP, 0.05]}>
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.13, 0.09, 0.08, 24, 1, true]} />
        <meshStandardMaterial color="#c9a26a" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {[[0, '#e8503a'], [1, '#f2b23a'], [2, '#e8503a'], [3, '#9cc25a']].map(([k, c]) => (
        <mesh key={k as number} position={[Math.sin((k as number) * 1.6) * 0.05, 0.09, Math.cos((k as number) * 1.6) * 0.05]}>
          <sphereGeometry args={[0.045, 16, 12]} />
          <meshStandardMaterial color={c as string} roughness={0.5} />
        </mesh>
      ))}
    </group>
    {/* 父の前のタブレット（立てて置く） */}
    <group position={[-0.5, TOP, 0.58]} rotation={[0, Math.PI / 2 + 0.25, 0]}>
      <RBox w={0.06} h={0.03} d={0.12} r={0.01} at={[0, 0, -0.05]} color="#3a3f48" shadow={false} />
      <group position={[0, 0.02, 0]} rotation={[-0.3, 0, 0]}>
        <RBox w={0.36} h={0.25} d={0.015} r={0.015} at={[0, 0, 0]} color="#262a31" shadow={false} />
        <mesh position={[0, 0.125, 0.009]} userData={{lintSkip: true}}>
          <planeGeometry args={[0.33, 0.22]} />
          <meshBasicMaterial color={ph === 0 ? '#5b6270' : '#d6e8ff'} toneMapped={false} />
        </mesh>
      </group>
    </group>
  </group>
);
const Chair: React.FC<{at: V3; rotY: number}> = ({at, rotY}) => (
  <group position={at} rotation={[0, rotY, 0]}>
    <Shade w={0.55} d={0.55} at={[0, 0, 0]} h={0.45} o={0.28} />
    <RBox w={0.48} h={0.05} d={0.46} r={0.02} at={[0, 0.4, 0]} color="#8f5e38" shadow={false} />
    <RBox w={0.44} h={0.04} d={0.4} r={0.02} at={[0, 0.45, 0.01]} color="#d9b27a" shadow={false} />
    {[0.62, 0.78].map((y) => (
      <RBox key={y} w={0.46} h={0.06} d={0.03} r={0.01} at={[0, y, -0.22]} color="#8f5e38" shadow={false} />
    ))}
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], j) => (
      <RBox key={j} w={0.04} h={a && b < 0 ? 0.9 : 0.4} d={0.04} r={0.01} at={[a * 0.2, 0, b * 0.2]} color="#6f4526" shadow={false} />
    ))}
  </group>
);

// ---- 宙の文と、速さの板 ----
const sentenceTex = (text: string, form: number) =>
  canvasTex('v-sent' + text + form, 2048, 256, (g) => {
    g.clearRect(0, 0, 2048, 256);
    g.font = `900 124px ${ZSANS}`;
    g.textBaseline = 'middle';
    const chars = [...text];
    const full = g.measureText(text).width;
    let x = 1024 - full / 2;
    chars.forEach((c, i) => {
      const w = g.measureText(c).width;
      const rest = chars.length - i;
      g.globalAlpha = rest <= form ? 0.18 + (form - rest) * 0.25 : 1;
      g.lineWidth = 18;
      g.strokeStyle = '#1b2a3d';
      g.strokeText(c, x, 128);
      g.fillStyle = '#ffffff';
      g.fillText(c, x, 128);
      x += w;
    });
    g.globalAlpha = 1;
  });
const speedTex = () =>
  canvasTex('v-speed', 1024, 600, (g) => {
    g.fillStyle = 'rgba(252,248,240,0.95)';
    g.beginPath();
    g.roundRect(6, 6, 1012, 588, 36);
    g.fill();
    g.fillStyle = '#26364a';
    g.font = `900 54px ${ZSANS}`;
    g.fillText('1分間に伝えられる語の数（英語）', 48, 90);
    const rows: [string, number, string][] = [
      ['それまでの記録（手書きを読む方式）', 18, '#9aa7b6'],
      ['2023年の研究', 62, '#2f6dff'],
      ['ふつうの会話', 160, '#d99a3a'],
    ];
    rows.forEach(([l, v, c], i) => {
      const y = 170 + i * 128;
      g.fillStyle = '#3a4656';
      g.font = `800 38px ${ZSANS}`;
      g.fillText(l, 48, y);
      g.fillStyle = c;
      g.beginPath();
      g.roundRect(48, y + 20, (v / 160) * 780, 54, 16);
      g.fill();
      g.fillStyle = '#26364a';
      g.font = `900 50px ${ZSANS}`;
      g.fillText(String(v), 48 + (v / 160) * 780 + 18, y + 66);
    });
    g.fillStyle = '#6a7482';
    g.font = `700 30px ${ZSANS}`;
    g.fillText('出典：Willett ほか, Nature 2023', 48, 566);
  });

export type VoiceProps = {subs: string[]; sent: string};
export const VoiceS: React.FC<VoiceProps> = ({subs, sent}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const ph = Math.min(2, f) as Ph;
  const cams: {pos: V3; look: V3; fov: number}[] = [
    {pos: [-0.4, 1.55, 3.6], look: [0.15, 1.05, -0.4], fov: 50},
    {pos: [0.55, 1.5, 2.6], look: [-0.15, 1.12, 0.2], fov: 50},
    {pos: [1.6, 1.85, 3.8], look: [-0.1, 1.05, -0.2], fov: 50},
  ];
  const {pos, look, fov} = cams[ph];
  // 光：窓（奥右）からの一方向の光＋部屋の弱い返し。夜は灯りが主。
  const L = [
    {hemi: ['#ffe6c4', '#7a5030', 0.45], sun: ['#ffc27a', 1.7], amb: 0.12, lamp: 0, tab: 0},
    {hemi: ['#c7b0c8', '#5a4030', 0.32], sun: ['#e89a7a', 0.55], amb: 0.1, lamp: 0, tab: 2.6},
    {hemi: ['#ffe2b8', '#4a3424', 0.3], sun: ['#6a7aa8', 0.25], amb: 0.08, lamp: 4.2, tab: 0.6},
  ][ph];
  const bg = ['#f4cf9c', '#8a7690', '#2a3350'][ph];
  return (
    <AbsoluteFill style={{background: bg}}>
      <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} camera={{fov: 45, near: 0.03, far: 100, position: [0, 2, 4]}}>
        <Cam pos={pos} look={look} fov={fov} />
        <color attach="background" args={[bg]} />
        <hemisphereLight args={L.hemi as [string, string, number]} />
        <directionalLight position={[WIN.x + 1.2, 2.6, -6]} intensity={L.sun[1] as number} color={L.sun[0] as string} />
        <ambientLight intensity={L.amb} />
        {L.lamp > 0 && <pointLight position={[0, 2.35, 0.25]} intensity={L.lamp} distance={5.5} decay={1.4} color="#ffc878" />}
        {L.tab > 0 && <pointLight position={[-0.35, 0.95, 0.6]} intensity={L.tab} distance={2.2} color="#9cc4ff" />}
        <Room ph={ph} />
        <Table ph={ph} />
        <Chair at={[-1.02, 0, 0.25]} rotY={Math.PI / 2} />
        <Chair at={[1.02, 0, 0.25]} rotY={-Math.PI / 2} />
        {/* 父と娘（架空の家族） */}
        <Person2 at={[-1.0, 0, 0.25]} rotY={Math.PI / 2} s={PS} sit={0.47} pose="sitIdle" outfit="cardigan" top="#5f7d9a" hairStyle="curly" hair="#5a463a" glasses
          face={ph === 0 ? 'worried' : ph === 1 ? 'talk' : 'happy'} look={ph === 1 ? [0.4, -0.3, 0] : [0, 0, 0]} t={2.2} />
        <Person2 at={[1.0, 0, 0.25]} rotY={-Math.PI / 2} s={1.75} sit={0.47} kid pose={ph === 2 ? 'talk' : 'sitIdle'} outfit="tee" top="#e88a6a" hairStyle="bob" hair="#4a3426"
          face={ph === 0 ? 'focus' : ph === 1 ? 'surprised' : 'laugh'} look={ph === 1 ? [-0.5, 0.4, 0] : [0, 0, 0]} t={2.4} />
        {/* アカツキ（タブレットの上の小さな光）と、立ち上がる文 */}
        {ph >= 1 && (
          <group position={[-0.25, 1.2, 0.78]}>
            <AiNet2 f={40} s={ph === 1 ? 0.1 : 0.07} col="#2f6dff" power={ph === 1 ? 1 : 0.5} />
          </group>
        )}
        {ph === 1 && (
          <mesh position={[0.05, 1.5, 0.35]} rotation={[0, Math.atan2(pos[0] - 0.05, pos[2] - 0.35), 0]} userData={{lintSkip: true}}>
            <planeGeometry args={[1.9, 0.24]} />
            <meshBasicMaterial map={sentenceTex(sent, 3)} transparent toneMapped={false} depthWrite={false} />
          </mesh>
        )}
        {ph === 1 &&
          [0, 1, 2, 3, 4, 5].map((k) => (
            <mesh key={k} position={[-0.3 + k * 0.07, 1.0 + k * 0.08, 0.55 - k * 0.03]} userData={{lintSkip: true}}>
              <sphereGeometry args={[0.012, 8, 6]} />
              <meshBasicMaterial color="#cfe4ff" transparent opacity={0.8 - k * 0.1} toneMapped={false} />
            </mesh>
          ))}
      </ThreeCanvas>
      {ph === 1 && (
        <div style={{position: 'absolute', left: 40, top: 36, width: 540}}>
          <img src={(speedTex() as THREE.CanvasTexture).image.toDataURL()} style={{width: '100%', borderRadius: 24, boxShadow: '0 8px 30px rgba(0,0,0,0.25)'}} />
        </div>
      )}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 56, textAlign: 'center'}}>
        <span style={{display: 'inline-block', maxWidth: 1840, fontFamily: ZSANS, fontWeight: 900, fontSize: 50, color: '#fff', WebkitTextStroke: '10px #15151c', paintOrder: 'stroke fill', lineHeight: 1.35}}>{subs?.[ph] ?? ''}</span>
      </div>
    </AbsoluteFill>
  );
};
