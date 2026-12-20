// 「声を失った人の言葉」の美術（本編と静止画で共有）。生活感のある温かい部屋・窓から一方向の光。
// 光の時刻 ph は連続（0=夕方 1=暮れ・タブレットの光 2=夜・灯り）。台本の文はコードに書かない。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {ZSANS} from '../../zfonts';
import {RBox, Shade} from '../../SoftKit';
import {Plant, Mug, Bookshelf, WallClock} from '../../RoomKit';
import {canvasTex, rnd, V3} from '../wx/WX';
import {fbm} from '../wx2/Art';

export const PS = 2.2;
export type Ph = 0 | 1 | 2; // 0=夕方 1=暮れ・タブレットの光 2=夜・灯り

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
// 窓の外：夕方の空と町の屋根（夜は窓に灯り）
export const outsideTex = (ph: Ph) =>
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
export const Frame: React.FC<{at: V3; w: number; h: number; seed: number; rotY?: number; standing?: boolean}> = ({at, w, h, seed, rotY = 0, standing}) => (
  <group position={at} rotation={[standing ? -0.18 : 0, rotY, 0]}>
    <RBox w={w + 0.05} h={h + 0.05} d={0.025} r={0.008} at={[0, -0.025 - h / 2, 0]} color="#7a5232" shadow={false} />
    <mesh position={[0, 0, 0.014]} userData={{lintSkip: true}}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={photoTex(seed)} roughness={0.5} />
    </mesh>
  </group>
);

// ---- 季節（7行目の早送り）：窓の外にかぶせる雨・雪・桜、昼の空 ----
export const seasonTex = (kind: 'rain' | 'snow' | 'sakura' | 'day') =>
  canvasTex('v-season-' + kind, 768, 512, (g) => {
    g.clearRect(0, 0, 768, 512);
    if (kind === 'day') {
      const sky = g.createLinearGradient(0, 0, 0, 512);
      sky.addColorStop(0, '#8fc3ec');
      sky.addColorStop(1, '#e3f2f8');
      g.fillStyle = sky;
      g.fillRect(0, 0, 768, 512);
      for (let i = 0; i < 4; i++) {
        g.fillStyle = 'rgba(255,255,255,0.9)';
        g.beginPath();
        g.ellipse(120 + i * 190, 70 + (i % 2) * 40, 60, 18, 0, 0, Math.PI * 2);
        g.fill();
      }
      [[0.7, '#c9b49a', 330], [1, '#a88a6e', 380]].forEach(([, col, base], L) => {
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
          g.fillStyle = '#e8eef2';
          for (let j = 0; j < 3; j++) g.fillRect(x + 12 + j * 20, y0 + 16, 10, 12);
          x += w + 4;
          k += 3;
        }
      });
    }
    if (kind === 'rain') {
      g.fillStyle = 'rgba(70,80,100,0.45)';
      g.fillRect(0, 0, 768, 512);
      g.strokeStyle = 'rgba(220,230,245,0.75)';
      g.lineWidth = 2;
      for (let i = 0; i < 160; i++) {
        const x = rnd(i * 3.1) * 800, y = rnd(i * 5.7) * 512;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - 8, y + 34);
        g.stroke();
      }
    }
    if (kind === 'snow') {
      g.fillStyle = 'rgba(225,232,245,0.35)';
      g.fillRect(0, 0, 768, 512);
      g.fillStyle = '#ffffff';
      for (let i = 0; i < 120; i++) {
        g.beginPath();
        g.arc(rnd(i * 2.3) * 768, rnd(i * 4.1) * 512, 3 + rnd(i) * 4, 0, Math.PI * 2);
        g.fill();
      }
      g.fillRect(0, 470, 768, 42);
    }
    if (kind === 'sakura') {
      // 左上から伸びる桜の枝と、舞う花びら（家並みは隠さない）
      g.strokeStyle = '#6a4a3a';
      g.lineWidth = 8;
      g.beginPath();
      g.moveTo(0, 40);
      g.quadraticCurveTo(160, 60, 300, 20);
      g.stroke();
      for (let i = 0; i < 26; i++) {
        g.fillStyle = 'rgba(248,190,210,0.95)';
        g.beginPath();
        g.arc(20 + rnd(i * 2.9) * 290, 25 + rnd(i * 4.3) * 55, 10 + rnd(i) * 8, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = '#f7a9c2';
      for (let i = 0; i < 40; i++) {
        g.beginPath();
        g.ellipse(rnd(i * 1.7) * 768, 80 + rnd(i * 3.3) * 400, 5, 3, rnd(i) * 3, 0, Math.PI * 2);
        g.fill();
      }
    }
  });
// 壁のカレンダー（月の数字だけ）
export const calTex = (m: number) =>
  canvasTex('v-cal' + m, 256, 320, (g) => {
    g.fillStyle = '#fbf6ec';
    g.fillRect(0, 0, 256, 320);
    g.fillStyle = '#c8553d';
    g.fillRect(0, 0, 256, 70);
    g.fillStyle = '#fff';
    g.font = `900 52px ${ZSANS}`;
    g.textAlign = 'center';
    g.fillText(`${m}月`, 128, 54);
    g.fillStyle = '#9a8f80';
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 7; c++) {
        g.fillRect(18 + c * 33, 96 + r * 42, 22, 22);
      }
  });
// カーテン：ひだを持つ布（平面の頂点を波打たせ、すそを少し広げる）。棒の上から床近くまで。
const curtainGeo = (() => {
  let geo: THREE.BufferGeometry | null = null;
  return () => {
    if (geo) return geo;
    const W = 0.62, H = 2.55;
    const g = new THREE.PlaneGeometry(W, H, 48, 12);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      const v = (H / 2 - y) / H; // 0=上 1=下
      const spread = 1 + 0.18 * v;
      p.setX(i, x * spread);
      p.setZ(i, 0.045 * Math.sin((x / W) * Math.PI * 9) * (1 + 0.4 * v));
    }
    g.computeVertexNormals();
    geo = g;
    return g;
  };
})();
const Curtain: React.FC<{at: V3}> = ({at}) => (
  <group position={at}>
    <mesh geometry={curtainGeo()} userData={{lintSkip: true}}>
      <meshStandardMaterial color="#e7cfa2" roughness={0.95} side={THREE.DoubleSide} emissive="#4a3520" emissiveIntensity={0.25} />
    </mesh>
  </group>
);

// ---- 部屋 ----
export const WIN = {x: 1.35, y: 1.55, w: 2.3, h: 1.45, z: -2.6};
export const WALL_H = 3.0;
const smooth = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
export type RoomState = {
  ph: number; // 0..2 連続
  lamp: number; // つり下げの灯り 0..1
  hour: number; // 時計
  season?: {day: number; rain: number; snow: number; sakura: number};
  month?: number;
};
export const Room: React.FC<RoomState> = ({ph, lamp, hour, season, month = 11}) => {
  const fl = floorTex();
  const wl = wallTexW();
  const a = Math.min(1, Math.floor(ph)) as 0 | 1;
  const fr = Math.min(1, ph - a);
  const sunPatch = 0.28 * (1 - smooth(0, 1.3, ph));
  const wallTop = WIN.y + WIN.h / 2;
  return (
    <group>
      {/* 床（木）と、窓から差す光のだまり */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
        <planeGeometry args={[9, 7]} />
        <meshStandardMaterial map={fl} roughness={0.7} />
      </mesh>
      {sunPatch > 0.01 && (
        <mesh rotation={[-Math.PI / 2, 0, -0.5]} position={[-0.2, 0.004, 0.2]} userData={{lintSkip: true}}>
          <planeGeometry args={[2.2, 3.4]} />
          <meshBasicMaterial color="#ffd28a" transparent opacity={sunPatch} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
      {/* 壁に付けた物（額・時計・棚・灯り）は壁から浮かせない：まとめて取り付け扱い */}
      <group userData={{float: true}}>
      {/* 天井と、壁の上の回り縁 */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, WALL_H, 0.8]} userData={{lintSkip: true}}>
        <planeGeometry args={[9, 7]} />
        <meshStandardMaterial color="#f2e2c8" roughness={1} />
      </mesh>
      <RBox w={9} h={0.08} d={0.08} r={0.01} at={[0, WALL_H - 0.08, WIN.z + 0.04]} color="#c49a6c" shadow={false} />
      {/* 奥の壁（窓の穴を残して4枚）と左右の壁 */}
      {[
        [-2.14, WALL_H / 2, 4.75, WALL_H],
        [3.52, WALL_H / 2, 2.08, WALL_H],
        [WIN.x, (WIN.y - WIN.h / 2) / 2, WIN.w, WIN.y - WIN.h / 2],
        [WIN.x, (wallTop + WALL_H) / 2, WIN.w, WALL_H - wallTop],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, WIN.z]} userData={{lintSkip: true}}>
          <planeGeometry args={[w, h]} />
          <meshStandardMaterial map={wl} roughness={0.95} />
        </mesh>
      ))}
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 4.5, WALL_H / 2, 0.8]} rotation={[0, -sd * Math.PI / 2, 0]} userData={{lintSkip: true}}>
          <planeGeometry args={[7, WALL_H]} />
          <meshStandardMaterial color="#e6bf92" roughness={0.95} />
        </mesh>
      ))}
      {/* 腰板 */}
      <RBox w={9} h={0.7} d={0.04} r={0.01} at={[0, 0, WIN.z + 0.02]} color="#b98a5e" shadow={false} />
      <RBox w={9} h={0.05} d={0.07} r={0.01} at={[0, 0.7, WIN.z + 0.03]} color="#8f6440" shadow={false} />
      {/* 窓の外の景色（時刻を重ねて移す）・季節・窓枠・窓台 */}
      <mesh position={[WIN.x, WIN.y + 0.1, WIN.z - 1.2]} userData={{lintSkip: true}}>
        <planeGeometry args={[WIN.w * 2.0, WIN.h * 1.9]} />
        <meshBasicMaterial map={outsideTex(a)} toneMapped={false} />
      </mesh>
      {fr > 0.001 && (
        <mesh position={[WIN.x, WIN.y + 0.1, WIN.z - 1.19]} userData={{lintSkip: true}}>
          <planeGeometry args={[WIN.w * 2.0, WIN.h * 1.9]} />
          <meshBasicMaterial map={outsideTex((a + 1) as Ph)} transparent opacity={fr} toneMapped={false} depthWrite={false} />
        </mesh>
      )}
      {season &&
        (['day', 'rain', 'snow', 'sakura'] as const).map((k, i) =>
          season[k] > 0.001 ? (
            <mesh key={k} position={[WIN.x, WIN.y + 0.1, WIN.z - 1.18 + i * 0.01]} userData={{lintSkip: true}}>
              <planeGeometry args={[WIN.w * 2.0, WIN.h * 1.9]} />
              <meshBasicMaterial map={seasonTex(k)} transparent opacity={season[k]} toneMapped={false} depthWrite={false} />
            </mesh>
          ) : null,
        )}
      {[-1, 0, 1].map((k) => (
        <RBox key={k} w={0.06} h={WIN.h} d={0.1} r={0.01} at={[WIN.x + (k * WIN.w) / 2, WIN.y - WIN.h / 2, WIN.z]} color="#f2e8d8" shadow={false} />
      ))}
      <RBox w={WIN.w + 0.06} h={0.06} d={0.1} r={0.01} at={[WIN.x, WIN.y + WIN.h / 2 - 0.03, WIN.z]} color="#f2e8d8" shadow={false} />
      <RBox w={WIN.w + 0.3} h={0.06} d={0.26} r={0.015} at={[WIN.x, WIN.y - WIN.h / 2 - 0.06, WIN.z + 0.1]} color="#e8dcc6" shadow={false} />
      <Plant at={[WIN.x + 0.75, WIN.y - WIN.h / 2, WIN.z + 0.12]} s={0.9} seed={3} />
      <Mug at={[WIN.x - 0.8, WIN.y - WIN.h / 2, WIN.z + 0.12]} color="#d98a6a" />
      {/* カーテン（ひだのある布）と棒 */}
      {[-1, 1].map((s) => (
        <Curtain key={s} at={[WIN.x + s * (WIN.w / 2 + 0.36), 2.72 - 2.55 / 2, WIN.z + 0.12]} />
      ))}
      <mesh position={[WIN.x, 2.74, WIN.z + 0.14]} rotation={[0, 0, Math.PI / 2]} userData={{lintSkip: true}}>
        <cylinderGeometry args={[0.02, 0.02, WIN.w + 1.4, 12]} />
        <meshStandardMaterial color="#7a5232" />
      </mesh>
      {/* 窓の右：壁の棚（本・小さな鉢・写真）と額 */}
      <RBox w={0.9} h={0.04} d={0.2} r={0.01} at={[3.35, 1.62, WIN.z + 0.1]} color="#9a6a42" shadow={false} />
      {Array.from({length: 7}, (_, i) => (
        <RBox key={'bk' + i} w={0.05} h={0.2 + 0.05 * rnd(i + 40)} d={0.15} r={0.006} at={[3.0 + i * 0.055, 1.66, WIN.z + 0.1]} color={['#b5543e', '#3f5d6e', '#d9a441', '#6a8a5a', '#8a5a7a'][i % 5]} shadow={false} />
      ))}
      <Plant at={[3.6, 1.66, WIN.z + 0.1]} s={0.6} seed={5} />
      <Frame at={[3.35, 2.45, WIN.z + 0.03]} w={0.62} h={0.46} seed={2} />
      {/* 左：本棚・飾り棚（家族写真・花瓶）・壁の写真・時計・カレンダー */}
      <Shade w={1.3} d={0.5} at={[-3.3, 0, -2.2]} h={1.9} o={0.35} />
      <Shade w={1.7} d={0.55} at={[-1.6, 0, -2.25]} h={0.8} o={0.35} />
      <Shade w={0.8} d={0.8} at={[3.3, 0, -1.9]} h={0.6} o={0.3} round />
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
      <Frame at={[-1.85, 2.62, WIN.z + 0.03]} w={0.42} h={0.3} seed={1} />
      <Frame at={[-1.15, 2.6, WIN.z + 0.03]} w={0.28} h={0.34} seed={0} />
      <Frame at={[-3.3, 2.55, WIN.z + 0.03]} w={0.7} h={0.42} seed={1} />
      <WallClock at={[-0.35, 2.4, WIN.z + 0.03]} hour={hour} r={0.19} />
      {/* カレンダー（時計の下） */}
      <mesh position={[-0.35, 1.72, WIN.z + 0.03]} userData={{lintSkip: true}}>
        <planeGeometry args={[0.3, 0.38]} />
        <meshStandardMaterial map={calTex(month)} roughness={0.9} />
      </mesh>
      {/* 左の壁：戸・額・壁の灯り・帽子かけ（空いた壁を残さない） */}
      <group position={[-4.47, 0, 0.8]} rotation={[0, Math.PI / 2, 0]}>
        <RBox w={1.0} h={2.15} d={0.04} r={0.01} at={[-0.6, 0, 0.01]} color="#8a5a36" shadow={false} />
        <RBox w={0.86} h={0.9} d={0.03} r={0.01} at={[-0.6, 0.15, 0.03]} color="#9c6a42" shadow={false} />
        <RBox w={0.86} h={0.9} d={0.03} r={0.01} at={[-0.6, 1.15, 0.03]} color="#9c6a42" shadow={false} />
        <mesh position={[-0.25, 1.0, 0.07]} userData={{lintSkip: true}}>
          <sphereGeometry args={[0.035, 12, 10]} />
          <meshStandardMaterial color="#d9b25a" metalness={0.6} roughness={0.3} />
        </mesh>
        <Frame at={[1.0, 2.55, 0.02]} w={0.6} h={0.42} seed={2} />
        <Frame at={[1.75, 2.6, 0.02]} w={0.4} h={0.5} seed={1} />
        <Frame at={[2.55, 2.55, 0.02]} w={0.5} h={0.4} seed={0} />
        <Frame at={[1.4, 1.45, 0.02]} w={0.55} h={0.4} seed={1} />
        <RBox w={1.6} h={0.04} d={0.2} r={0.01} at={[1.75, 1.78, 0.1]} color="#9a6a42" shadow={false} />
        {Array.from({length: 9}, (_, i) => (
          <RBox key={'lb' + i} w={0.05} h={0.2 + 0.06 * rnd(i + 70)} d={0.15} r={0.006} at={[1.05 + i * 0.056, 1.82, 0.1]} color={['#3f5d6e', '#b5543e', '#d9a441', '#6a8a5a'][i % 4]} shadow={false} />
        ))}
        <Plant at={[2.3, 1.82, 0.1]} s={0.5} seed={4} />
        <group position={[-1.6, 1.9, 0.06]}>
          <RBox w={0.12} h={0.16} d={0.05} r={0.02} at={[0, 0, 0]} color="#c9a26a" shadow={false} />
          <mesh position={[0, 0.2, 0.08]} userData={{lintSkip: true}}>
            <sphereGeometry args={[0.1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#f2dcb0" emissive="#ffcf86" emissiveIntensity={0.4} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>
      {/* 右の壁：上着かけと小さな絵 */}
      <group position={[4.47, 0, 0.2]} rotation={[0, -Math.PI / 2, 0]}>
        <Frame at={[0, 1.95, 0.02]} w={0.6} h={0.45} seed={0} />
        <RBox w={0.7} h={0.06} d={0.05} r={0.01} at={[1.3, 1.55, 0.03]} color="#8f6440" shadow={false} />
        <RBox w={0.34} h={0.5} d={0.08} r={0.05} at={[1.2, 1.08, 0.07]} color="#6a7f9a" shadow={false} />
      </group>
      {/* 右：大きな鉢植え */}
      <Plant at={[3.3, 0, -1.9]} s={2.4} seed={7} />
      </group>
      {/* ラグ */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0.25]} userData={{lintSkip: true}}>
        <planeGeometry args={[3.4, 2.4]} />
        <meshStandardMaterial map={rugTex()} roughness={1} />
      </mesh>
      {/* つり下げの灯り */}
      <mesh position={[0, 2.35, 0.25]} userData={{lintSkip: true}}>
        <sphereGeometry args={[0.26, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#e3b06a" emissive="#ffcf86" emissiveIntensity={0.05 + 1.15 * lamp} side={THREE.DoubleSide} roughness={0.6} />
      </mesh>
      {lamp > 0.02 && (
        <mesh position={[0, 2.3, 0.25]} userData={{lintSkip: true}}>
          <sphereGeometry args={[0.09, 16, 12]} />
          <meshBasicMaterial color="#fff2c8" transparent opacity={lamp} toneMapped={false} />
        </mesh>
      )}
      <mesh position={[0, 2.35 + (WALL_H - 2.35) / 2, 0.25]} userData={{lintSkip: true}}>
        <cylinderGeometry args={[0.008, 0.008, WALL_H - 2.35, 6]} />
        <meshStandardMaterial color="#333" />
      </mesh>
    </group>
  );
};

// ---- 食卓 ----
export const TOP = 0.66;
export const Table: React.FC<{tab: number; screen?: THREE.Texture | null}> = ({tab, screen}) => (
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
      <group position={[0, 0.031, 0]} rotation={[-0.3, 0, 0]}>
        <RBox w={0.36} h={0.25} d={0.015} r={0.015} at={[0, 0, 0]} color="#262a31" shadow={false} />
        <mesh position={[0, 0.125, 0.009]} userData={{lintSkip: true}}>
          <planeGeometry args={[0.33, 0.22]} />
          <meshBasicMaterial color={new THREE.Color('#3b414c').lerp(new THREE.Color('#ffffff'), tab)} map={tab > 0.05 && screen ? screen : null} toneMapped={false} />
        </mesh>
      </group>
    </group>
  </group>
);
export const Chair: React.FC<{at: V3; rotY: number; w?: number}> = ({at, rotY, w = 1}) => (
  <group position={at} rotation={[0, rotY, 0]} scale={[w, 1, 1]}>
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
export const sentenceTex = (text: string, form: number) =>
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
export const speedTex = () =>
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
