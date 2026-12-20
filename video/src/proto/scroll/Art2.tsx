// 巻物の本編・長い版（2026-12-20）で足した、同じ地下書庫の中の物。
// どれも木・紙・粘土のマットな質感で、数字は物の上（札・黒板・地図のピン）に置く。
import React from 'react';
import * as THREE from 'three';
import {RBox, Shade} from '../../SoftKit';
import {canvasTex, V3} from '../wx/WX';
import {ZSANS} from '../../zfonts';
import {RX} from './Art';

const paperTex = (key: string, w: number, h: number, lines: {t: string; s: number; c?: string; y: number}[], k: number) =>
  canvasTex(key + k.toFixed(2), w, h, (g) => {
    g.fillStyle = '#f1e4c6';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,90,50,0.35)';
    g.lineWidth = 4;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.save();
    g.beginPath();
    g.rect(0, 0, w * Math.min(1, k * 1.05), h);
    g.clip();
    g.textAlign = 'center';
    for (const l of lines) {
      g.font = `900 ${l.s}px ${ZSANS}`;
      g.fillStyle = l.c || '#3a2a1c';
      g.fillText(l.t, w / 2, l.y, w - 24);
    }
    g.restore();
  });

// 小さな脇机（木）。上面の高さ TH
const TH = 0.72;
const SideTable: React.FC<{w: number; d: number}> = ({w, d}) => (
  <group>
    <Shade w={w + 0.1} d={d + 0.1} at={[0, 0, 0]} h={TH} o={0.3} />
    <RBox w={w} h={0.05} d={d} r={0.015} at={[0, TH - 0.05, 0]} color="#9a6a42" shadow={false} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => (
      <RBox key={i} w={0.05} h={TH - 0.05} d={0.05} r={0.012} at={[a * (w / 2 - 0.05), 0, b * (d / 2 - 0.05)]} color="#7d5232" shadow={false} />
    ))}
  </group>
);

// 18世紀の「巻物を開く機械」の模型（絹の糸で少しずつ引き上げる）。turn=回した量、tag=札の書き進み
export const OpenMachine: React.FC<{at: V3; rotY: number; turn: number; tag: number; glow: number}> = ({at, rotY, turn, tag, glow}) => {
  const y0 = TH;
  const W = 0.56;
  const sy = y0 + 0.04 + 0.055; // 巻物の芯の高さ
  const lift = 0.06 + 0.12 * turn; // 開いた紙の高さ
  const nT = 9;
  return (
    <group position={at} rotation={[0, rotY, 0]}>
      <SideTable w={0.8} d={0.5} />
      {/* 台・左右の柱・上の梁 */}
      <RBox w={0.5} h={0.04} d={0.16} r={0.01} at={[0, y0, 0]} color="#7a4c2c" shadow={false} />
      {[-1, 1].map((k) => <RBox key={k} w={0.035} h={0.5} d={0.035} r={0.008} at={[k * (W / 2), y0, -0.02]} color="#6a4428" shadow={false} />)}
      <RBox w={W + 0.06} h={0.035} d={0.05} r={0.008} at={[0, y0 + 0.5, -0.02]} color="#6a4428" shadow={false} />
      {/* 炭の巻物（寝かせて台の上） */}
      <mesh position={[0, sy, 0]} rotation={[0, 0, Math.PI / 2]} userData={{allowSink: true}}>
        <cylinderGeometry args={[0.055, 0.055, 0.4, 20]} />
        <meshStandardMaterial color="#3a2c24" roughness={1} />
      </mesh>
      {/* 開いた紙（上へ少しずつ） */}
      <mesh position={[0, sy + 0.05 + lift / 2, -0.04]} userData={{lintSkip: true}}>
        <planeGeometry args={[0.38, lift]} />
        <meshStandardMaterial color="#4a382c" roughness={1} side={THREE.DoubleSide} emissive="#ffb060" emissiveIntensity={0.12 * glow} />
      </mesh>
      {/* 絹の糸：梁の釘から紙の上の端へ */}
      {Array.from({length: nT}, (_, i) => {
        const x = -0.17 + (0.34 * i) / (nT - 1);
        const yTop = y0 + 0.5;
        const yBot = sy + 0.05 + lift;
        const h = yTop - yBot;
        return (
          <group key={i}>
            <mesh position={[x, yTop - 0.01, -0.012]} userData={{lintSkip: true}}>
              <sphereGeometry args={[0.008, 8, 6]} />
              <meshStandardMaterial color="#c8a060" roughness={0.6} />
            </mesh>
            <mesh position={[x, yBot + h / 2, -0.04]} userData={{lintSkip: true}}>
              <cylinderGeometry args={[0.0018, 0.0018, h, 4]} />
              <meshStandardMaterial color="#fff6e2" emissive="#fff2d0" emissiveIntensity={0.3 + 0.5 * glow} roughness={0.5} />
            </mesh>
          </group>
        );
      })}
      {/* 横のハンドル */}
      <group position={[W / 2 + 0.03, y0 + 0.42, -0.02]} rotation={[turn * Math.PI * 2, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} userData={{lintSkip: true}}>
          <cylinderGeometry args={[0.012, 0.012, 0.05, 10]} />
          <meshStandardMaterial color="#5a3a22" />
        </mesh>
        <mesh position={[0.02, 0.05, 0]} userData={{lintSkip: true}}>
          <boxGeometry args={[0.015, 0.1, 0.015]} />
          <meshStandardMaterial color="#5a3a22" />
        </mesh>
      </group>
      {/* 札（机に立てる）：最初の1巻 4年 */}
      <group position={[0.24, y0, 0.16]} rotation={[-0.2, -0.3, 0]}>
        <mesh position={[0, 0.07, 0]} userData={{lintSkip: true}}>
          <planeGeometry args={[0.22, 0.14]} />
          <meshStandardMaterial map={paperTex('s-tag4y', 352, 224, [{t: '最初の1巻', s: 52, y: 86}, {t: '4年', s: 100, c: '#a0402a', y: 196}], Math.round(tag * 20) / 20)} roughness={1} />
        </mesh>
      </group>
    </group>
  );
};

// 土の断面の模型：上にパピルス荘（海と山）、土の中に「まだ掘られていない部屋」。villa=荘の札、cavity=部屋の灯り
export const VillaModel: React.FC<{at: V3; rotY: number; villa: number; sea: number; cavity: number}> = ({at, rotY, villa, sea, cavity}) => {
  const y0 = TH;
  const W = 0.66, D = 0.4;
  const layers = [
    {h: 0.12, c: '#6e4a30'},
    {h: 0.09, c: '#8a6242'},
    {h: 0.08, c: '#b08a66'},
    {h: 0.03, c: '#8fae6a'},
  ];
  let y = y0;
  const ys = layers.map((l) => {
    const a = y;
    y += l.h;
    return a;
  });
  const top = y;
  return (
    <group position={at} rotation={[0, rotY, 0]}>
      <SideTable w={0.8} d={0.5} />
      {layers.map((l, i) => (
        <RBox key={i} w={i === 3 ? W * 0.62 : W} h={l.h} d={D} r={0.01} at={[i === 3 ? -W * 0.19 : 0, ys[i], 0]} color={l.c} shadow={false} sink />
      ))}
      {/* 海（右側の低い所） */}
      <RBox w={W * 0.38} h={0.02} d={D} r={0.008} at={[W * 0.31, top - 0.03, 0]} color={new THREE.Color('#7fb0c8').lerp(new THREE.Color('#a8d8ec'), sea).getStyle()} shadow={false} sink />
      {/* 山（奥） */}
      <mesh position={[-W * 0.32, top + 0.09, -D * 0.28]}>
        <coneGeometry args={[0.13, 0.18, 24]} />
        <meshStandardMaterial color="#9a7a62" roughness={1} />
      </mesh>
      {/* 荘（白い壁・赤い屋根・柱） */}
      <group position={[-W * 0.05, top, D * 0.05]}>
        <RBox w={0.16} h={0.06} d={0.1} r={0.006} at={[0, 0, 0]} color="#f2e6d0" shadow={false} />
        <mesh position={[0, 0.06 + 0.025, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[0.12, 0.05, 4]} />
          <meshStandardMaterial color="#c0603a" roughness={0.9} />
        </mesh>
        {[-0.06, -0.02, 0.02, 0.06].map((x) => (
          <mesh key={x} position={[x, 0.03, 0.06]}>
            <cylinderGeometry args={[0.006, 0.006, 0.06, 8]} />
            <meshStandardMaterial color="#f8f0e0" />
          </mesh>
        ))}
      </group>
      {/* 荘の札（旗） */}
      {villa > 0.01 && (
        <group position={[0.1, top, D * 0.12]}>
          <mesh position={[0, 0.07, 0]}>
            <cylinderGeometry args={[0.003, 0.003, 0.14, 6]} />
            <meshStandardMaterial color="#6a4428" />
          </mesh>
          <mesh position={[0.065, 0.115, 0.001]} scale={[villa, 1, 1]} userData={{lintSkip: true}}>
            <planeGeometry args={[0.13, 0.05]} />
            <meshStandardMaterial map={paperTex('s-villa', 260, 100, [{t: 'パピルス荘', s: 50, y: 68}], 1)} roughness={1} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
      {/* 断面の手前：まだ掘られていない部屋（下の層の中） */}
      <mesh position={[W * 0.12, y0 + 0.075, D / 2 + 0.008]} userData={{lintSkip: true}}>
        <planeGeometry args={[0.2, 0.09]} />
        <meshStandardMaterial color={new THREE.Color('#2a1c12').lerp(new THREE.Color('#ffc070'), 0.55 * cavity)} emissive="#ffb060" emissiveIntensity={0.9 * cavity} roughness={1} />
      </mesh>
      {cavity > 0.01 &&
        [-0.06, -0.02, 0.02, 0.06].map((x, i) => (
          <mesh key={i} position={[W * 0.12 + x, y0 + 0.05 + (i % 2) * 0.012, D / 2 + 0.014]} rotation={[0, 0, Math.PI / 2]} userData={{lintSkip: true}}>
            <cylinderGeometry args={[0.009, 0.009, 0.03, 10]} />
            <meshStandardMaterial color="#3a2a20" roughness={1} />
          </mesh>
        ))}
      {/* 断面の札「？」 */}
      <mesh position={[W * 0.12, y0 + 0.155, D / 2 + 0.01]} scale={cavity} userData={{lintSkip: true}}>
        <planeGeometry args={[0.2, 0.05]} />
        <meshBasicMaterial map={paperTex('s-cav', 320, 80, [{t: 'まだ掘られていない？', s: 40, y: 54}], 1)} toneMapped={false} />
      </mesh>
    </group>
  );
};

// 左の壁の世界地図（コルク板）。pins=ともったピンの数、
const PINS: [number, number][] = [
  [530, 178], [180, 170], [240, 205], [300, 430], [505, 140], [480, 162], [560, 128], [700, 210], [810, 175], [885, 172], [868, 440], [560, 340], [255, 150], [625, 150], [150, 210], [760, 270],
];
const mapTex = () =>
  canvasTex('s-worldmap', 1024, 640, (g) => {
    g.fillStyle = '#d9c8a2';
    g.fillRect(0, 0, 1024, 640);
    const blob = (pts: number[][]) => {
      g.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        if (i === 0) g.moveTo(mx, my);
        else g.quadraticCurveTo(a[0], a[1], mx, my);
      }
      const a = pts[0], b = pts[1];
      g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      g.closePath();
      g.fill();
    };
    g.fillStyle = '#9fb880';
    blob([[80, 120], [230, 85], [340, 110], [300, 200], [250, 265], [205, 300], [165, 280], [115, 220]]);
    blob([[262, 318], [325, 330], [345, 400], [305, 520], [272, 565], [252, 470], [238, 380]]);
    blob([[468, 118], [560, 98], [592, 140], [545, 192], [490, 192]]);
    blob([[470, 230], [572, 220], [622, 300], [592, 420], [540, 472], [510, 400], [468, 300]]);
    blob([[585, 88], [850, 78], [955, 140], [905, 242], [800, 300], [700, 282], [622, 222], [592, 160]]);
    blob([[820, 400], [902, 388], [932, 452], [862, 482], [810, 452]]);
    g.strokeStyle = 'rgba(90,70,40,0.25)';
    g.lineWidth = 2;
    for (let x = 64; x < 1024; x += 128) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 640);
      g.stroke();
    }
    for (let y = 80; y < 640; y += 120) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(1024, y);
      g.stroke();
    }
  });
export const WorldMap: React.FC<{at: V3; pins: number}> = ({at, pins}) => {
  const MW = 1.3, MH = 0.81;
  const toW = (p: [number, number]): [number, number] => [(p[0] / 1024 - 0.5) * MW, (0.5 - p[1] / 640) * MH];
  const home = toW(PINS[0]);
  return (
    <group position={at} rotation={[0, Math.PI / 2, 0]}>
      <RBox w={MW + 0.08} h={MH + 0.08} d={0.03} r={0.01} at={[0, -(MH + 0.08) / 2, 0.015]} color="#8a5a36" shadow={false} sink />
      <mesh position={[0, 0, 0.034]} userData={{lintSkip: true}}>
        <planeGeometry args={[MW, MH]} />
        <meshStandardMaterial map={mapTex()} roughness={1} />
      </mesh>
      {PINS.map((p, i) => {
        const on = THREE.MathUtils.clamp(pins - i, 0, 1);
        const [x, y] = toW(p);
        const dx = home[0] - x, dy = home[1] - y, len = Math.hypot(dx, dy);
        return (
          <group key={i}>
            <mesh position={[x, y, 0.045]} scale={i === 0 ? 1.5 : 1} userData={{lintSkip: true}}>
              <sphereGeometry args={[0.014, 12, 10]} />
              <meshStandardMaterial color={i === 0 ? '#e8a838' : on > 0 ? '#e0603a' : '#8a7a6a'} emissive={i === 0 ? '#ffb040' : '#ff7a4a'} emissiveIntensity={i === 0 ? 0.6 : 0.9 * on} roughness={0.5} />
            </mesh>
            {i > 0 && on > 0.01 && (
              <mesh position={[x + (dx * on) / 2, y + (dy * on) / 2, 0.04]} rotation={[0, 0, Math.atan2(dy, dx) - Math.PI / 2]} userData={{lintSkip: true}}>
                <cylinderGeometry args={[0.0025, 0.0025, len * on, 4]} />
                <meshBasicMaterial color="#c04a2a" toneMapped={false} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
};

// 階段の柱に下げた木の札「データと道具は公開中／だれでも参加できます」。k=書き進み
export const OpenSign: React.FC<{k: number}> = ({k}) => (
  <group position={[RX - 1.0, 0, 2.5]} rotation={[0, -Math.PI / 2, 0]}>
    <mesh position={[0, 1.42, 0.035]} userData={{lintSkip: true}}>
      <sphereGeometry args={[0.012, 8, 6]} />
      <meshStandardMaterial color="#c8a060" />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.1, 1.35, 0.04]} rotation={[0, 0, s * 0.95]} userData={{lintSkip: true}}>
        <cylinderGeometry args={[0.003, 0.003, 0.16, 4]} />
        <meshStandardMaterial color="#c8b088" />
      </mesh>
    ))}
    <RBox w={0.5} h={0.28} d={0.02} r={0.008} at={[0, 1.02, 0.039]} color="#a87850" shadow={false} sink />
    <mesh position={[0, 1.16, 0.051]} userData={{lintSkip: true}}>
      <planeGeometry args={[0.46, 0.24]} />
      <meshStandardMaterial map={paperTex('s-open', 460, 240, [{t: 'データと道具は公開中', s: 46, y: 96}, {t: 'だれでも参加できます', s: 40, c: '#2f6a4a', y: 176}], Math.round(k * 20) / 20)} roughness={1} />
    </mesh>
  </group>
);

// 2本目の巻物（作業台の左手前）と札。tag=札の書き進み
export const SecondScroll: React.FC<{at: V3; tag: number; glow: number}> = ({at, tag, glow}) => (
  <group position={at}>
    <RBox w={0.3} h={0.02} d={0.16} r={0.006} at={[0, 0, 0]} color="#6a4428" shadow={false} />
    <mesh position={[0, 0.02 + 0.045, 0]} rotation={[0, 0, Math.PI / 2]} userData={{allowSink: true}}>
      <cylinderGeometry args={[0.045, 0.05, 0.24, 18]} />
      <meshStandardMaterial color="#3a2c24" roughness={1} emissive="#ffb060" emissiveIntensity={0.15 * glow} />
    </mesh>
    <group position={[0.0, 0.0, 0.13]} rotation={[-0.35, 0, 0]}>
      <mesh position={[0, 0.06, 0]} userData={{lintSkip: true}}>
        <planeGeometry args={[0.3, 0.12]} />
        <meshStandardMaterial map={paperTex('s-tag139', 480, 192, [{t: '別の巻物 PHerc. 139', s: 36, y: 56}, {t: 'フィロデモス', s: 44, c: '#7a3a1a', y: 112}, {t: '『神々について』第8巻', s: 40, c: '#7a3a1a', y: 168}], Math.round(tag * 20) / 20)} roughness={1} />
      </mesh>
    </group>
  </group>
);
