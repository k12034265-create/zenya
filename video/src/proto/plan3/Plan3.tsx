// 次の回の企画3案の代表の静止画（コマ0=巻物の書庫／1=夕方の食卓／2=幾何の広場）。映像はまだ作らない。
// 字幕と、宙に浮かぶ文は台本の案なので、コードに書かず inputProps（git外の json）で渡す。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {ZSANS} from '../../zfonts';
import {AiNet2} from '../../AiNet2';
import {Person2} from '../../Person2';
import {RBox, Shade} from '../../SoftKit';
import {Desk, Plant, Mug, PaperStack, Bookshelf} from '../../RoomKit';
import {Cam, canvasTex, rnd, V3} from '../wx/WX';
import {fbm} from '../wx2/Art';
import {bigTex, Board} from '../wx2/Stills';

const PS = 2.2; // 人の倍率（約1.5の高さ）
const FS = 0.85; // 机の倍率

// ---------- 共通 ----------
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
const Orb: React.FC<{at: V3; s: number; col?: string}> = ({at, s, col = '#2f6dff'}) => (
  <group position={at}>
    <AiNet2 f={40} s={s} col={col} power={1} />
    <mesh userData={{lintSkip: true}}>
      <sphereGeometry args={[s * 1.2, 32, 24]} />
      <meshBasicMaterial color="#6fa0ff" transparent opacity={0.18} depthWrite={false} toneMapped={false} />
    </mesh>
  </group>
);

// ---------- 0：巻物の書庫 ----------
const charTex = () => {
  const t = pix('p3-char', 512, 256, (x, y) => {
    const n = fbm(x * 0.03, y * 0.06, 3, 5);
    const crack = Math.abs(Math.sin(x * 0.05 + fbm(x * 0.01, y * 0.02, 9, 3) * 9)) < 0.05 ? 0.55 : 1;
    const k = (0.55 + 0.6 * n) * crack;
    return [Math.round(46 * k), Math.round(36 * k), Math.round(30 * k), 255];
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
// ほどいた帯：下の部分だけ残った紙。上の縁は焦げて欠け、各段に黒い文字
const GREEK = 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ';
const stripTex = () =>
  canvasTex('p3-strip', 3072, 512, (g) => {
    const W = 3072, H = 512;
    g.clearRect(0, 0, W, H);
    // 紙（上の縁はぎざぎざ）
    g.fillStyle = '#c9ad84';
    g.beginPath();
    g.moveTo(0, H);
    for (let x = 0; x <= W; x += 12) g.lineTo(x, 150 + 60 * fbm(x * 0.01, 0.5, 21, 4) + (rnd(x) - 0.5) * 14);
    g.lineTo(W, H);
    g.closePath();
    g.fill();
    // 焦げの色むら
    for (let i = 0; i < 900; i++) {
      const x = rnd(i * 3) * W, y = 160 + rnd(i * 7) * 340;
      g.fillStyle = `rgba(70,48,30,${0.05 + rnd(i * 11) * 0.12})`;
      g.beginPath();
      g.ellipse(x, y, 10 + rnd(i) * 40, 6 + rnd(i * 5) * 16, 0, 0, Math.PI * 2);
      g.fill();
    }
    // 段（column）ごとの文字
    g.fillStyle = '#1d1610';
    g.font = `700 30px ${ZSANS}`;
    const cols = 11;
    for (let c = 0; c < cols; c++) {
      const x0 = 70 + c * 272;
      for (let row = 0; row < 8; row++) {
        const y = 250 + row * 34;
        let s = '';
        for (let k = 0; k < 11; k++) s += rnd(c * 97 + row * 13 + k) < 0.1 ? ' ' : GREEK[Math.floor(rnd(c * 31 + row * 7 + k * 3) * GREEK.length)];
        // 穴（読めない所）
        if (rnd(c * 5 + row) < 0.12) continue;
        g.globalAlpha = 0.85;
        g.fillText(s, x0, y);
      }
    }
    g.globalAlpha = 1;
    // 穴
    for (let i = 0; i < 40; i++) {
      const x = rnd(i * 17 + 3) * W, y = 200 + rnd(i * 29) * 280;
      g.clearRect(x, y, 14 + rnd(i) * 30, 10 + rnd(i * 2) * 20);
    }
  });
const Strip: React.FC = () => {
  // 巻物の右の口から、部屋を横切るゆるい弧
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1, 120, 1);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5; // 0..1
      const v = p.getY(i) + 0.5; // 0..1
      const a = u * 1.05; // 巻物の口から右へ、手前へゆるく曲がる
      const R = 3.6;
      p.setXYZ(i, 0.5 + Math.sin(a) * R, 1.08 + v * 0.9 + 0.12 * Math.sin(u * 3.0), R - Math.cos(a) * R);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geo} userData={{lintSkip: true}}>
      <meshStandardMaterial map={stripTex()} transparent alphaTest={0.3} side={THREE.DoubleSide} roughness={0.9} emissive="#4a3418" emissiveIntensity={0.25} />
    </mesh>
  );
};
const ScrollWall: React.FC = () => {
  // 奥の壁の棚：黒い炭の巻物がぎっしり（約400巻の「まだ開けていない」棚）
  const items = useMemo(() => {
    const out: {p: V3; r: number; l: number; ry: number}[] = [];
    for (let k = 0; k < 7; k++)
      for (let j = 0; j < 30; j++) {
        const a = -1.05 + j * 0.072;
        const R = 7.6;
        for (let m = 0; m < 3; m++)
          out.push({p: [Math.sin(a) * R, 0.35 + k * 0.62 + m * 0.13 - (m === 2 ? 0.1 : 0), -Math.cos(a) * R + (m - 1) * 0.12], r: 0.08 + rnd(k * 90 + j * 3 + m) * 0.04, l: 0.32 + rnd(j * 7 + m) * 0.1, ry: a});
      }
    return out;
  }, []);
  return (
    <group>
      <mesh position={[0, 4, 0]} userData={{lintSkip: true}}>
        <cylinderGeometry args={[8.1, 8.1, 8, 72, 1, true, Math.PI * 0.45, Math.PI * 1.1]} />
        <meshStandardMaterial color="#d9c3a2" roughness={0.95} side={THREE.BackSide} />
      </mesh>
      {Array.from({length: 8}).map((_, k) => (
        <mesh key={k} position={[0, 0.2 + k * 0.62, 0]} rotation={[Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
          <ringGeometry args={[7.35, 8.05, 72, 1, -Math.PI * 0.84, Math.PI * 0.68]} />
          <meshStandardMaterial color="#8a6a4a" roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {items.map((it, i) => (
        <mesh key={i} position={it.p} rotation={[0, it.ry, Math.PI / 2]} userData={{lintSkip: true}}>
          <cylinderGeometry args={[it.r, it.r * 1.05, it.l, 10]} />
          <meshStandardMaterial color={i % 5 === 0 ? '#3a2c22' : '#2a221c'} roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
};
const Vault: React.FC<{cam: V3}> = ({cam}) => {
  const ch = charTex();
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
        <circleGeometry args={[8.2, 72]} />
        <meshStandardMaterial color="#cdb593" roughness={0.9} />
      </mesh>
      <ScrollWall />
      {/* 台と、大きな炭の巻物 */}
      <RBox w={1.1} h={0.95} d={1.1} r={0.08} at={[0, 0, 0]} color="#7d6a58" />
      <group position={[0, 1.55, 0]}>
        <mesh>
          <cylinderGeometry args={[0.46, 0.5, 1.15, 48, 1]} />
          <meshStandardMaterial map={ch} roughness={0.95} />
        </mesh>
        {/* X線の輪（スキャンの光） */}
        {[-0.35, 0.05, 0.45].map((y, k) => (
          <mesh key={k} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
            <torusGeometry args={[0.78, 0.018, 12, 96]} />
            <meshBasicMaterial color="#8fd2ff" transparent opacity={0.85 - k * 0.2} toneMapped={false} />
          </mesh>
        ))}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]} userData={{lintSkip: true}}>
          <ringGeometry args={[0.52, 0.76, 64]} />
          <meshBasicMaterial color="#8fd2ff" transparent opacity={0.16} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
      <Strip />
      <Orb at={[2.3, 2.75, 0.75]} s={0.3} />
      {/* アカツキが読んでいる段に当たる光 */}
      <mesh position={[2.3, 2.15, 0.75]} userData={{lintSkip: true}}>
        <coneGeometry args={[0.55, 1.0, 32, 1, true]} />
        <meshBasicMaterial color="#9cc4ff" transparent opacity={0.13} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
      </mesh>
      <Board at={[-2.0, 3.0, -0.6]} w={1.8} tex={bigTex('1.4 m', '巻物の中の紙の長さ', '#ffcf7a')} cam={cam} />
      <Person2 at={[-1.25, 0, 2.0]} rotY={0.75} s={PS} pose="lookUp" outfit="labcoat" hairStyle="bun" hair="#3a2a22" face="awe" look={[0.5, 0.4, 0]} t={2} glasses />
    </group>
  );
};

// ---------- 1：夕方の食卓 ----------
const sentenceTex = (text: string) =>
  canvasTex('p3-sent' + text, 2048, 256, (g) => {
    g.clearRect(0, 0, 2048, 256);
    g.font = `900 120px ${ZSANS}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    // 最後の数文字は粒からできかけ
    const chars = [...text];
    const full = g.measureText(text).width;
    let x = 1024 - full / 2;
    chars.forEach((c, i) => {
      const w = g.measureText(c).width;
      const tail = i >= chars.length - 3;
      g.globalAlpha = tail ? 0.35 + (chars.length - 1 - i) * 0.2 : 1;
      g.lineWidth = 16;
      g.strokeStyle = '#1b2a3d';
      g.strokeText(c, x + w / 2, 128);
      g.fillStyle = '#ffffff';
      g.fillText(c, x + w / 2, 128);
      x += w;
    });
    g.globalAlpha = 1;
  });
const speedTex = () =>
  canvasTex('p3-speed', 1024, 560, (g) => {
    g.fillStyle = 'rgba(250,247,240,0.94)';
    g.beginPath();
    g.roundRect(6, 6, 1012, 548, 36);
    g.fill();
    g.fillStyle = '#26364a';
    g.font = `900 56px ${ZSANS}`;
    g.fillText('1分間に伝えられる語の数（英語）', 48, 92);
    const rows: [string, number, string][] = [
      ['手書きを読む方式（それまでの記録）', 18, '#9aa7b6'],
      ['この研究（2023年）', 62, '#2f6dff'],
      ['ふつうの会話', 160, '#e0a040'],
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
  });
const windowTex = () =>
  pix('p3-sunset', 512, 256, (x, y) => {
    const v = y / 256;
    const r = 255 - v * 30, gg = 196 - v * 50 + (1 - v) * 10, b = 140 + v * 60;
    const roof = y > 196 + 30 * Math.sin(x * 0.03) + 12 * fbm(x * 0.05, 1, 4, 3) ? 0.45 : 1;
    return [Math.round(r * roof), Math.round(gg * roof), Math.round(b * roof * 0.95), 255];
  });
const Dining: React.FC<{cam: V3; sent: string}> = ({cam, sent}) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
      <planeGeometry args={[16, 12]} />
      <meshStandardMaterial color="#c29a72" roughness={0.85} />
    </mesh>
    {/* 奥の壁と窓 */}
    <mesh position={[0, 2.2, -2.6]} userData={{lintSkip: true}}>
      <planeGeometry args={[16, 4.4]} />
      <meshStandardMaterial color="#f0dcc4" roughness={0.95} />
    </mesh>
    <mesh position={[1.4, 1.75, -2.58]} userData={{lintSkip: true}}>
      <planeGeometry args={[2.6, 1.5]} />
      <meshBasicMaterial map={windowTex()} toneMapped={false} />
    </mesh>
    {[-1, 0, 1].map((k) => (
      <RBox key={k} w={0.05} h={1.55} d={0.06} r={0.01} at={[1.4 + k * 1.3, 1.0, -2.56]} color="#8a6a50" shadow={false} />
    ))}
    <RBox w={2.72} h={0.06} d={0.14} r={0.02} at={[1.4, 0.97, -2.52]} color="#8a6a50" shadow={false} />
    <Bookshelf at={[-2.4, 0, -2.3]} w={1.2} h={1.9} seed={4} />
    <Plant at={[3.4, 0, -2.0]} s={1.3} seed={7} />
    {/* つり下げの灯り */}
    <mesh position={[0, 2.6, 0.2]} userData={{lintSkip: true}}>
      <sphereGeometry args={[0.22, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#e9b96a" emissive="#ffcf86" emissiveIntensity={0.8} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 3.2, 0.2]} userData={{lintSkip: true}}>
      <cylinderGeometry args={[0.008, 0.008, 1.2, 6]} />
      <meshStandardMaterial color="#333" />
    </mesh>
    {/* 食卓 */}
    <group scale={FS}>
      <Desk at={[0, 0, 0.2]} w={1.9} d={1.0} top="#a8764c" leg="#7a5636" />
    </group>
    {/* 椅子（座面と背） */}
    {[
      [-1.05, 0.2, Math.PI / 2],
      [1.05, 0.2, -Math.PI / 2],
    ].map(([x, z, ry], i) => (
      <group key={i} position={[x, 0, z]} rotation={[0, ry, 0]}>
        <RBox w={0.5} h={0.06} d={0.5} r={0.02} at={[0, 0.42, 0]} color="#8a6040" shadow={false} />
        <RBox w={0.5} h={0.6} d={0.05} r={0.02} at={[0, 0.45, -0.24]} color="#8a6040" shadow={false} />
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], j) => (
          <RBox key={j} w={0.04} h={0.42} d={0.04} r={0.01} at={[a * 0.21, 0, b * 0.21]} color="#6f4c30" shadow={false} />
        ))}
        <Shade w={0.6} d={0.6} at={[0, 0, 0]} h={0.5} o={0.25} />
      </group>
    ))}
    {/* 卓の上：タブレット・マグ・皿 */}
    {(() => {
      const top = 0.72 * FS + 0.035;
      return (
        <group>
          <group position={[-0.45, top, 0.2]} rotation={[0, Math.PI / 2, 0]}>
            <RBox w={0.42} h={0.02} d={0.3} r={0.02} at={[0, 0.0, 0]} color="#2a2f38" shadow={false} />
            <group position={[0, 0.1, -0.12]} rotation={[-0.35, 0, 0]}>
              <RBox w={0.4} h={0.27} d={0.02} r={0.015} at={[0, 0, 0]} color="#22262e" shadow={false} />
              <mesh position={[0, 0.135, 0.012]} userData={{lintSkip: true}}>
                <planeGeometry args={[0.36, 0.23]} />
                <meshBasicMaterial color="#cfe4ff" toneMapped={false} />
              </mesh>
            </group>
          </group>
          <Mug at={[0.55, top, 0.45]} />
          <Mug at={[-0.5, top, -0.15]} color="#b8d4e8" />
          {[0.25, -0.2].map((x, k) => (
            <mesh key={k} position={[x, top + 0.008, 0.2 + (k ? -0.15 : 0.15)]} userData={{lintSkip: true}}>
              <cylinderGeometry args={[0.13, 0.1, 0.016, 32]} />
              <meshStandardMaterial color="#f6f2ea" roughness={0.4} />
            </mesh>
          ))}
        </group>
      );
    })()}
    {/* 人：左に父、右に娘 */}
    <Person2 at={[-1.05, 0, 0.2]} rotY={Math.PI / 2} s={PS} sit={0.45} pose="sitIdle" outfit="cardigan" top="#5f7d9a" hairStyle="buzz" hair="#4a4440" glasses face="smile" t={2} />
    <Person2 at={[1.05, 0, 0.2]} rotY={-Math.PI / 2} s={1.75} sit={0.45} kid pose="sitIdle" outfit="tee" top="#e88a6a" hairStyle="twin" hair="#3e2c22" face="smile" look={[-0.3, 0.3, 0]} t={2} />
    {/* タブレットから浮かぶ文と、アカツキ */}
    <Orb at={[-0.42, 1.32, 0.2]} s={0.12} />
    <mesh position={[0.15, 1.72, 0.35]} rotation={[0, Math.atan2(cam[0] - 0.15, cam[2] - 0.35), 0]} userData={{lintSkip: true}}>
      <planeGeometry args={[2.4, 0.3]} />
      <meshBasicMaterial map={sentenceTex(sent)} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  </group>
);

// ---------- 2：幾何の広場 ----------
const chalkGround = () =>
  pix('p3-chalk', 512, 512, (x, y) => {
    const n = 0.9 + 0.1 * fbm(x * 0.02, y * 0.02, 41, 4);
    return [Math.round(40 * n), Math.round(84 * n), Math.round(70 * n), 255];
  });
const Line: React.FC<{a: V3; b: V3; w?: number; col: string; glow?: boolean}> = ({a, b, w = 0.05, col, glow}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const mid = A.clone().add(B).multiplyScalar(0.5);
  const len = A.distanceTo(B);
  const ang = Math.atan2(B.z - A.z, B.x - A.x);
  return (
    <mesh position={[mid.x, 0.012 + (glow ? 0.004 : 0), mid.z]} rotation={[-Math.PI / 2, 0, -ang]} userData={{lintSkip: true}}>
      <planeGeometry args={[len, w]} />
      <meshBasicMaterial color={col} toneMapped={false} transparent opacity={0.95} />
    </mesh>
  );
};
const Geo: React.FC<{cam: V3}> = ({cam}) => {
  const A: V3 = [-0.6, 0, -2.6], B: V3 = [-3.4, 0, 1.6], C: V3 = [3.0, 0, 1.6];
  // 外接円
  const circle = useMemo(() => {
    const ax = A[0], az = A[2], bx = B[0], bz = B[2], cx = C[0], cz = C[2];
    const d = 2 * (ax * (bz - cz) + bx * (cz - az) + cx * (az - bz));
    const ux = ((ax * ax + az * az) * (bz - cz) + (bx * bx + bz * bz) * (cz - az) + (cx * cx + cz * cz) * (az - bz)) / d;
    const uz = ((ax * ax + az * az) * (cx - bx) + (bx * bx + bz * bz) * (ax - cx) + (cx * cx + cz * cz) * (bx - ax)) / d;
    return {c: [ux, 0, uz] as V3, r: Math.hypot(ax - ux, az - uz)};
  }, []);
  // 補助線：A から BC の中点 M を通って円の反対側 D へ
  const M: V3 = [(B[0] + C[0]) / 2, 0, (B[2] + C[2]) / 2];
  const dir = new THREE.Vector3(M[0] - A[0], 0, M[2] - A[2]).normalize();
  // A + t*dir が円に再び当たる t
  const fx = A[0] - circle.c[0], fz = A[2] - circle.c[2];
  const tt = -2 * (fx * dir.x + fz * dir.z);
  const D: V3 = [A[0] + dir.x * tt, 0, A[2] + dir.z * tt];
  const H: V3 = [A[0], 0, B[2]];
  const g = chalkGround();
  g.wrapS = g.wrapT = THREE.RepeatWrapping;
  g.repeat.set(4, 4);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
        <circleGeometry args={[7.5, 96]} />
        <meshStandardMaterial map={g} roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} userData={{lintSkip: true}}>
        <circleGeometry args={[40, 64]} />
        <meshStandardMaterial color="#d8e2d0" roughness={1} />
      </mesh>
      {/* 白い線：三角形・外接円・垂線 */}
      <Line a={A} b={B} col="#f4f4ee" />
      <Line a={B} b={C} col="#f4f4ee" />
      <Line a={C} b={A} col="#f4f4ee" />
      <Line a={A} b={H} col="#f4f4ee" w={0.03} />
      <mesh position={[circle.c[0], 0.011, circle.c[2]]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
        <ringGeometry args={[circle.r - 0.025, circle.r + 0.025, 160]} />
        <meshBasicMaterial color="#f4f4ee" toneMapped={false} />
      </mesh>
      {/* 金の補助線（AIが引いた1本） */}
      <Line a={A} b={D} col="#ffc845" w={0.09} glow />
      <Line a={B} b={D} col="#ffc845" w={0.04} glow />
      {[A, B, C, M, D].map((p, i) => (
        <mesh key={i} position={[p[0], 0.06, p[2]]} userData={{lintSkip: true}}>
          <sphereGeometry args={[i >= 3 ? 0.12 : 0.1, 24, 16]} />
          <meshStandardMaterial color={i >= 3 ? '#ffc845' : '#ffffff'} emissive={i >= 3 ? '#ffb020' : '#000'} emissiveIntensity={i >= 3 ? 0.6 : 0} />
        </mesh>
      ))}
      <Orb at={[D[0] + 0.1, 0.75, D[2] + 0.1]} s={0.3} />
      {/* 奥：AIが自分で作った問題の山（紙の塔） */}
      {Array.from({length: 26}).map((_, i) => {
        const a = -1.2 + i * 0.095;
        const R = 9.5 + rnd(i * 3) * 2.5;
        const h = 1.5 + rnd(i * 7) * 4.5;
        return (
          <group key={i} position={[Math.sin(a) * R, 0, -Math.cos(a) * R]} rotation={[0, -a + (rnd(i) - 0.5) * 0.3, 0]}>
            <RBox w={0.9} h={h} d={1.2} r={0.05} at={[0, 0, 0]} color={i % 3 ? '#f4f1e8' : '#e9e3d2'} rough={0.9} />
            {Array.from({length: Math.floor(h / 0.18)}).map((__, k) => (
              <mesh key={k} position={[0, k * 0.18 + 0.09, 0.602]} userData={{lintSkip: true}}>
                <planeGeometry args={[0.88, 0.012]} />
                <meshBasicMaterial color="#c9c2ad" />
              </mesh>
            ))}
          </group>
        );
      })}
      {/* 手前：考える出場者と机 */}
      <group scale={FS}>
        <Desk at={[5.6, 0, -0.6]} rotY={-1.0} w={1.1} d={0.6} top="#c79a6a" />
      </group>
      <PaperStack at={[4.75, 0.72 * FS + 0.035, -0.5]} rotY={-1.0} n={3} seed={2} />
      <Person2 at={[4.2, 0, 0.6]} rotY={-1.25} s={PS} pose="think" outfit="hoodie" top="#4a6a9a" hairStyle="short" hair="#2e2520" face="focus" look={[-0.4, -0.3, 0]} t={2} />
      <Board at={[-2.4, 2.3, -1.6]} w={2.4} tex={bigTex('25問', '30問中（前のAIは10問）', '#ffc845')} cam={cam} />
    </group>
  );
};

export type Plan3Props = {subs: string[]; sent: string};
export const Plan3S: React.FC<Plan3Props> = ({subs, sent}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const shot = Math.min(2, f);
  const cams: {pos: V3; look: V3; fov: number}[] = [
    {pos: [-0.6, 2.3, 6.4], look: [0.9, 1.6, 0.4], fov: 50},
    {pos: [0.35, 1.75, 3.5], look: [0.05, 1.22, 0.1], fov: 46},
    {pos: [5.6, 4.4, 7.4], look: [0.2, 0.6, -0.6], fov: 52},
  ];
  const {pos, look, fov} = cams[shot];
  const bg = ['#3a2f28', '#e8c8a0', '#cfe0ea'][shot];
  return (
    <AbsoluteFill style={{background: bg}}>
      <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} camera={{fov: 45, near: 0.05, far: 300, position: [0, 3, 8]}}>
        <Cam pos={pos} look={look} fov={fov} />
        {shot === 0 && (
          <>
            <color attach="background" args={['#3a2f28']} />
            <hemisphereLight args={['#ffe9c8', '#5a4636', 0.75]} />
            <directionalLight position={[-6, 9, 4]} intensity={1.2} color="#ffdca0" />
            <ambientLight intensity={0.25} />
            <pointLight position={[0, 1.6, 1.2]} intensity={2.4} distance={4} color="#8fd2ff" />
            <pointLight position={[2.3, 2.6, 0.8]} intensity={2.0} distance={4} color="#a8c8ff" />
            <Vault cam={pos} />
          </>
        )}
        {shot === 1 && (
          <>
            <color attach="background" args={['#e8c8a0']} />
            <hemisphereLight args={['#fff0dc', '#7a5a40', 0.8]} />
            <directionalLight position={[3, 4, -6]} intensity={0.9} color="#ffb070" />
            <directionalLight position={[-3, 6, 5]} intensity={0.55} color="#ffe6c8" />
            <ambientLight intensity={0.25} />
            <pointLight position={[0, 2.45, 0.2]} intensity={3.2} distance={5} color="#ffcf86" />
            <Dining cam={pos} sent={sent} />
          </>
        )}
        {shot === 2 && (
          <>
            <color attach="background" args={['#cfe0ea']} />
            <fog attach="fog" args={['#cfe0ea', 14, 34]} />
            <hemisphereLight args={['#f4f8ff', '#8a9a80', 0.95]} />
            <directionalLight position={[8, 12, 6]} intensity={1.3} color="#fff1dc" />
            <ambientLight intensity={0.2} />
            <Geo cam={pos} />
          </>
        )}
      </ThreeCanvas>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 56, textAlign: 'center'}}>
        <span style={{display: 'inline-block', maxWidth: 1840, fontFamily: ZSANS, fontWeight: 900, fontSize: 50, color: '#fff', WebkitTextStroke: '10px #15151c', paintOrder: 'stroke fill', lineHeight: 1.35}}>{subs?.[shot] ?? ''}</span>
      </div>
      {shot === 1 && (
        <div style={{position: 'absolute', left: 40, top: 36, width: 520}}>
          <img src={(speedTex() as THREE.CanvasTexture).image.toDataURL()} style={{width: '100%', borderRadius: 24, boxShadow: '0 8px 30px rgba(0,0,0,0.18)'}} />
        </div>
      )}
    </AbsoluteFill>
  );
};
