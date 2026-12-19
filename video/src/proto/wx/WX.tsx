// 新しい制作方式の検証（2026-12-19）「AIが天気を当てる」。舞台は気象観測室という1つのミニチュア世界。
// いま作るのは見せ場（3行目：6時間ずつ未来へ→雲・渦・台風→51本の進路）だけ。ほかの行は台本のみ。
// 数字と言葉は隅の札ではなく、地球の模型のそばに立つ大きな光の板として世界の中に置く。
// 陸地の形は Natural Earth（パブリックドメイン）を正距円筒の画像にして球に貼る（public/wx/earth.png、git外）。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, delayRender, continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {SceneLint} from '../../SceneLint';
import {BgmTrack} from '../../Bgm';
import {ZSANS} from '../../zfonts';
import {RBox, Shade} from '../../SoftKit';
import {AiNet2} from '../../AiNet2';
import {Person2} from '../../Person2';
import {Desk, Plant, Bookshelf, PaperStack, Mug, DeskLamp} from '../../RoomKit';
import {DesktopPC} from '../../InfraKit';
import {CharLine, Line, cueOf} from '../cue';

export const FPS = 30;
const cl = (v: number) => THREE.MathUtils.clamp(v, 0, 1);
const ip = (t: number, a: number[], b: number[]) => interpolate(t, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const sm = (x: number) => Easing.inOut(Easing.cubic)(cl(x));
const eo = (x: number) => Easing.out(Easing.cubic)(cl(x));
export type V3 = [number, number, number];
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// 地球の模型
export const GC: V3 = [0, 2.05, 0]; // 中心
export const GR = 1.45; // 半径
export const FACE = 2.356; // 西太平洋（経度135度）を正面(+z)へ向ける回転
// 緯度・経度 → 球の上の点（three の SphereGeometry の貼り方に合わせる）
export const ll = (lat: number, lon: number, r = GR): V3 => {
  const phi = ((lon + 180) / 360) * Math.PI * 2, th = ((90 - lat) / 180) * Math.PI;
  return [-r * Math.cos(phi) * Math.sin(th), r * Math.cos(th), r * Math.sin(phi) * Math.sin(th)];
};

const texCache: Record<string, THREE.Texture> = {};
export const useImgTex = (file: string) =>
  useMemo(() => {
    if (texCache[file]) return texCache[file];
    const h = delayRender('tex ' + file);
    const t = new THREE.TextureLoader().load(staticFile(file), () => continueRender(h));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    texCache[file] = t;
    return t;
  }, [file]);
export const canvasTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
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
// 雲の帯（白いぼかしの粒を緯度の帯に並べる。左右はつながるように両端に描く）
const cloudTex = () =>
  canvasTex('wx-cloud', 2048, 1024, (g) => {
    g.clearRect(0, 0, 2048, 1024);
    const bands = [[-55, 0.9], [-40, 0.7], [-8, 0.5], [8, 0.6], [42, 0.9], [55, 0.8]];
    let k = 0;
    for (const [lat, dens] of bands) {
      for (let i = 0; i < 70 * dens; i++, k++) {
        const x = rnd(k) * 2048, y = ((90 - lat) / 180) * 1024 + (rnd(k + 500) - 0.5) * 90;
        const r = 18 + rnd(k + 900) * 46;
        for (const dx of [-2048, 0, 2048]) {
          const gr = g.createRadialGradient(x + dx, y, 0, x + dx, y, r);
          gr.addColorStop(0, 'rgba(255,255,255,0.85)');
          gr.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = gr;
          g.beginPath();
          g.ellipse(x + dx, y, r * 1.8, r, 0, 0, Math.PI * 2);
          g.fill();
        }
      }
    }
  });
// 渦（低気圧の渦巻き）
const swirlTex = (key: string, col: string) =>
  canvasTex(key, 512, 512, (g) => {
    g.clearRect(0, 0, 512, 512);
    g.translate(256, 256);
    for (let arm = 0; arm < 3; arm++) {
      g.beginPath();
      for (let i = 0; i <= 120; i++) {
        const a = (i / 120) * Math.PI * 3.2 + (arm * Math.PI * 2) / 3, r = 14 + i * 1.95;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.strokeStyle = col;
      g.lineWidth = 22;
      g.lineCap = 'round';
      g.globalAlpha = 0.9;
      g.stroke();
    }
    g.globalAlpha = 1;
    g.fillStyle = 'rgba(30,50,90,0.9)';
    g.beginPath();
    g.arc(0, 0, 14, 0, Math.PI * 2);
    g.fill();
  });
// 壁の画面：天気図・雨雲レーダー・衛星・風・気温（説明の板ではなく、観測室の計器として置く）
export const wallTex = (kind: number) =>
  canvasTex('wx-wall' + kind, 768, 432, (g) => {
    const W = 768, H = 432;
    g.fillStyle = kind === 2 ? '#0d1b2e' : '#eef3f8';
    g.fillRect(0, 0, W, H);
    // 陸地の形（ざっくりした島と大陸のかたまり）
    const land = (c: string) => {
      g.fillStyle = c;
      for (let i = 0; i < 7; i++) {
        g.beginPath();
        g.ellipse(80 + rnd(i * 5 + kind) * 600, 60 + rnd(i * 9 + kind) * 300, 40 + rnd(i * 3) * 90, 20 + rnd(i * 7) * 50, rnd(i) * 3, 0, Math.PI * 2);
        g.fill();
      }
    };
    if (kind === 0) {
      land('#cfe3c4');
      g.strokeStyle = '#4a6a90';
      g.lineWidth = 3;
      for (const [cx, cy, n] of [[230, 200, 6], [560, 150, 5]]) for (let r = 1; r <= n; r++) { g.beginPath(); g.ellipse(cx, cy, r * 30, r * 22, 0.3, 0, Math.PI * 2); g.stroke(); }
      g.font = `900 64px ${ZSANS}`; g.fillStyle = '#d64545'; g.fillText('低', 205, 222); g.fillStyle = '#2f6fd6'; g.fillText('高', 535, 172);
      g.strokeStyle = '#2f6fd6'; g.lineWidth = 6; g.beginPath(); g.moveTo(260, 230); g.quadraticCurveTo(360, 330, 470, 400); g.stroke();
      for (let k = 0; k < 6; k++) { const x = 280 + k * 32, y = 250 + k * 25; g.fillStyle = '#2f6fd6'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 16, y - 18); g.lineTo(x + 22, y + 4); g.fill(); }
    } else if (kind === 1) {
      land('#d8e2d0');
      for (let i = 0; i < 60; i++) { const x = 300 + (rnd(i) - 0.5) * 380, y = 220 + (rnd(i + 40) - 0.5) * 220; const c = ['#7ed0ff', '#4aa8ff', '#ffd23f', '#ff8a3c'][Math.floor(rnd(i + 90) * 4)]; g.fillStyle = c; g.globalAlpha = 0.75; g.beginPath(); g.arc(x, y, 8 + rnd(i + 7) * 26, 0, Math.PI * 2); g.fill(); }
      g.globalAlpha = 1;
    } else if (kind === 2) {
      land('#3c5a44');
      for (let i = 0; i < 90; i++) { const x = rnd(i * 3) * W, y = rnd(i * 5) * H, r = 12 + rnd(i * 7) * 40; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
    } else if (kind === 3) {
      land('#d9e6d2');
      g.strokeStyle = '#3d6fb0'; g.lineWidth = 3;
      for (let y = 40; y < H; y += 56) for (let x = 40; x < W; x += 64) { const a = Math.sin(x * 0.01 + y * 0.02) * 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 34, y + Math.sin(a) * 34); g.stroke(); g.beginPath(); g.arc(x + Math.cos(a) * 34, y + Math.sin(a) * 34, 4, 0, Math.PI * 2); g.fillStyle = '#3d6fb0'; g.fill(); }
    } else {
      g.strokeStyle = '#c9d4e0'; g.lineWidth = 2;
      for (let y = 60; y < H; y += 60) { g.beginPath(); g.moveTo(40, y); g.lineTo(W - 30, y); g.stroke(); }
      for (const [c, o] of [['#ff7a59', 0], ['#3d8bfd', 2]] as const) { g.strokeStyle = c; g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= 30; i++) { const x = 40 + i * 23, y = 230 - Math.sin(i * 0.35 + o) * 70 - (rnd(i + o * 50) - 0.5) * 30; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); }
    }
    g.strokeStyle = '#3b4a5c'; g.lineWidth = 14; g.strokeRect(0, 0, W, H);
  });
// 計器：丸い気圧計
export const gaugeTex = () =>
  canvasTex('wx-gauge', 256, 256, (g) => {
    g.fillStyle = '#f7f4ec'; g.beginPath(); g.arc(128, 128, 120, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#3a3f48'; g.lineWidth = 4;
    for (let i = 0; i <= 20; i++) { const a = Math.PI * 0.75 + (i / 20) * Math.PI * 1.5; g.beginPath(); g.moveTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); g.lineTo(128 + Math.cos(a) * (i % 5 ? 90 : 80), 128 + Math.sin(a) * (i % 5 ? 90 : 80)); g.stroke(); }
    g.strokeStyle = '#c0392b'; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(-0.6) * 85, 128 + Math.sin(-0.6) * 85); g.stroke();
    g.fillStyle = '#3a3f48'; g.beginPath(); g.arc(128, 128, 9, 0, Math.PI * 2); g.fill();
  });

// 板の地（角丸の紺）
const plate = (g: CanvasRenderingContext2D, accent: string) => {
  g.clearRect(0, 0, 1024, 512);
  g.fillStyle = 'rgba(14,32,64,0.96)';
  g.beginPath();
  g.roundRect(8, 8, 1008, 496, 48);
  g.fill();
  g.strokeStyle = accent;
  g.lineWidth = 10;
  g.stroke();
};
// 10日分の計算：従来（スパコンで数時間）と比べる（state 0: 従来だけ / 1: グラフキャスト 1分足らず）
const timeTex = (state: number) =>
  canvasTex('wx-time2-' + state, 1024, 512, (g) => {
    plate(g, '#9be7a0');
    g.textAlign = 'left';
    g.fillStyle = '#ffffff';
    g.font = `900 84px ${ZSANS}`;
    g.fillText('10日分の計算', 56, 110);
    g.font = `800 50px ${ZSANS}`;
    g.fillStyle = '#c9d4e0';
    g.fillText('従来：スパコンで数時間', 56, 200);
    g.fillStyle = '#7f8fa3';
    g.beginPath(); g.roundRect(56, 222, 900, 56, 28); g.fill();
    if (state >= 1) {
      g.fillStyle = '#ffd166';
      g.font = `900 64px ${ZSANS}`;
      g.fillText('AI：1分足らず', 56, 380);
      g.beginPath(); g.roundRect(56, 402, 40, 56, 20); g.fill();
      g.font = `700 34px ${ZSANS}`;
      g.fillStyle = '#c9d4e0';
      g.fillText('（TPU 1台）', 112, 444);
    }
  });
// 比べた項目の9割以上（n: 色がついたマスの数 0〜10、state 1 で文字）
const waffleTex = (n: number, state: number) =>
  canvasTex('wx-waf' + n + '-' + state, 1024, 512, (g) => {
    plate(g, '#7fc4ff');
    g.textAlign = 'left';
    g.fillStyle = '#ffffff';
    g.font = `800 64px ${ZSANS}`;
    g.fillText('比べた項目（1,380）', 60, 110);
    for (let i = 0; i < 10; i++) {
      const x = 60 + (i % 5) * 104, y = 150 + Math.floor(i / 5) * 104;
      g.fillStyle = i < n ? (i < 9 ? '#4aa8ff' : '#2b6fc0') : '#3a4a60';
      g.beginPath(); g.roundRect(x, y, 90, 90, 14); g.fill();
    }
    if (state >= 1) {
      g.fillStyle = '#ffd166';
      g.font = `900 120px ${ZSANS}`;
      g.fillText('9割以上', 600, 270);
      g.fillStyle = '#ffffff';
      g.font = `800 56px ${ZSANS}`;
      g.fillText('従来の予報より', 600, 350);
      g.fillText('よかった', 600, 420);
    }
  });
// 台風の強さ（state 0: AIの予想だけ / 1: 実際とのずれ）。数値は出さない（目安の図）
const strengthTex = (state: number) =>
  canvasTex('wx-str2-' + state, 1024, 512, (g) => {
    plate(g, '#ff8a3c');
    g.textAlign = 'left';
    g.fillStyle = '#ffffff';
    g.font = `900 92px ${ZSANS}`;
    g.fillText('台風の強さ', 56, 120);
    g.font = `800 48px ${ZSANS}`;
    g.fillStyle = '#c9d4e0';
    g.fillText('AIの予想', 56, 200);
    g.setLineDash([26, 14]);
    g.strokeStyle = '#ff8a3c'; g.lineWidth = 8;
    g.beginPath(); g.roundRect(300, 160, 420, 52, 24); g.stroke();
    g.setLineDash([]);
    if (state >= 1) {
      g.fillStyle = '#c9d4e0';
      g.fillText('実際', 56, 290);
      g.fillStyle = '#ff8a3c';
      g.beginPath(); g.roundRect(300, 250, 640, 52, 24); g.fill();
      g.fillStyle = '#ffd166';
      g.font = `900 80px ${ZSANS}`;
      g.fillText('読み違えることも', 56, 430);
    }
  });
// 毎日の予報（n: 印のついた日の数）
const calTex = (n: number) =>
  canvasTex('wx-cal' + n, 1024, 512, (g) => {
    plate(g, '#9be7a0');
    g.textAlign = 'center';
    g.fillStyle = '#ffffff';
    g.font = `900 84px ${ZSANS}`;
    g.fillText('AIの予報を毎日', 512, 120);
    const days = ['月', '火', '水', '木', '金', '土', '日'];
    for (let i = 0; i < 7; i++) {
      const x = 70 + i * 128, y = 190;
      g.fillStyle = i < n ? '#2f6fd6' : '#3a4a60';
      g.beginPath(); g.roundRect(x, y, 112, 230, 18); g.fill();
      g.fillStyle = '#ffffff';
      g.font = `800 56px ${ZSANS}`;
      g.fillText(days[i], x + 56, y + 70);
      if (i < n) {
        g.strokeStyle = '#9be7a0'; g.lineWidth = 14; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x + 26, y + 150); g.lineTo(x + 50, y + 178); g.lineTo(x + 90, y + 118); g.stroke();
      }
    }
  });

// 世界の中に立つ光の板（文字は大きく）
const panelTex = (text: string, sub: string, accent: string) =>
  canvasTex('wx-p-' + text + sub + accent, 1024, 512, (g) => {
    g.clearRect(0, 0, 1024, 512);
    g.fillStyle = 'rgba(14,32,64,0.78)';
    g.beginPath();
    g.roundRect(8, 8, 1008, 496, 48);
    g.fill();
    g.strokeStyle = accent;
    g.lineWidth = 10;
    g.stroke();
    g.textAlign = 'center';
    g.fillStyle = '#ffffff';
    let fs = sub ? 210 : 230;
    g.font = `900 ${fs}px ${ZSANS}`;
    const mw = g.measureText(text).width;
    if (mw > 920) { fs = Math.floor((fs * 920) / mw); g.font = `900 ${fs}px ${ZSANS}`; }
    g.fillText(text, 512, sub ? 200 + fs * 0.36 : 256 + fs * 0.36);
    if (sub) {
      let ss = 84;
      g.font = `800 ${ss}px ${ZSANS}`;
      const sw = g.measureText(sub).width;
      if (sw > 900) { ss = Math.floor((ss * 900) / sw); g.font = `800 ${ss}px ${ZSANS}`; }
      g.fillStyle = accent;
      g.fillText(sub, 512, 420);
    }
  });

export const Cam: React.FC<{pos: V3; look: V3; fov: number}> = ({pos, look, fov}) => {
  const {camera} = useThree();
  camera.position.set(...pos);
  camera.lookAt(new THREE.Vector3(...look));
  const pc = camera as THREE.PerspectiveCamera;
  pc.fov = fov;
  pc.near = 0.02;
  pc.far = 300;
  pc.updateProjectionMatrix();
  return null;
};
// カメラに向く板
const Board: React.FC<{at: V3; w: number; tex: THREE.Texture; o: number; cam: V3; bump?: number}> = ({at, w, tex, o, cam, bump = 0}) => {
  if (o <= 0.01) return null;
  const yaw = Math.atan2(cam[0] - at[0], cam[2] - at[2]);
  return (
    <mesh position={at} rotation={[0, yaw, 0]} scale={(0.85 + 0.15 * eo(o)) * (1 + 0.18 * bump)} userData={{lintSkip: true}}>
      <planeGeometry args={[w, w / 2]} />
      <meshBasicMaterial map={tex} transparent opacity={o} toneMapped={false} depthWrite={false} />
    </mesh>
  );
};

// 人と机の大きさ（人が人として読める大きさにする。机も同じ倍率）
const PS = 1.5;
// 観測室（丸い部屋・窓の帯・壁の画面・机）
const Room: React.FC<{scr: number; ped: number}> = ({scr, ped}) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} userData={{lintSkip: true}}>
      <circleGeometry args={[11, 64]} />
      <meshStandardMaterial color="#dfe6ee" roughness={0.9} />
    </mesh>
    {/* 床の同心円の線（観測室らしさ） */}
    {[2.4, 4.2].map((r) => (
      <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} userData={{lintSkip: true}}>
        <ringGeometry args={[r, r + 0.05, 96]} />
        <meshBasicMaterial color="#9fb6cc" />
      </mesh>
    ))}
    {/* 奥の丸い壁 */}
    <mesh position={[0, 2.4, 0]} userData={{lintSkip: true}}>
      <cylinderGeometry args={[9, 9, 4.8, 64, 1, true, Math.PI * 0.55, Math.PI * 0.9]} />
      <meshStandardMaterial color="#cbd8e6" roughness={0.95} side={THREE.BackSide} />
    </mesh>
    {/* 窓の帯（外は明るい空） */}
    {Array.from({length: 9}, (_, i) => {
      const a = Math.PI * 0.6 + i * 0.1 * Math.PI;
      return (
        <mesh key={i} position={[Math.sin(a) * 8.95, 3.3, Math.cos(a) * 8.95]} rotation={[0, a + Math.PI, 0]} userData={{lintSkip: true}}>
          <planeGeometry args={[2.2, 1.5]} />
          <meshBasicMaterial color="#bfe0ff" toneMapped={false} />
        </mesh>
      );
    })}
    {/* 壁の画面：天気図・雨雲レーダー・衛星・風・気温 */}
    {[-0.44, -0.22, 0, 0.22, 0.44].map((d, i) => {
      const a = Math.PI + d;
      return (
        <group key={i} position={[Math.sin(a) * 8.88, 1.75, Math.cos(a) * 8.88]} rotation={[0, a + Math.PI, 0]}>
          <mesh userData={{lintSkip: true}}>
            <planeGeometry args={[1.85, 1.04]} />
            <meshBasicMaterial map={wallTex([4, 1, 0, 2, 3][i])} color={new THREE.Color('#2a3442').lerp(new THREE.Color('#ffffff'), scr)} toneMapped={false} />
          </mesh>
        </group>
      );
    })}
    {/* 壁ぎわの長い観測卓（モニター・書類・マグ・灯り） */}
    {[-0.36, -0.12, 0.12, 0.36].map((d, i) => {
      const a = Math.PI + d;
      const x = Math.sin(a) * 7.7, z = Math.cos(a) * 7.7, ry = a + Math.PI;
      const fx = (u: number, v: number): [number, number, number] => [x + Math.cos(ry) * u + Math.sin(ry) * v, 0.795, z - Math.sin(ry) * u + Math.cos(ry) * v];
      return (
        <group key={i}>
          <Desk at={[x, 0, z]} rotY={ry} w={1.6} d={0.7} />
          <DesktopPC at={fx(-0.35, -0.12)} rotY={ry} on={1} accent={['#7fd1ff', '#ffd166', '#9be7a0', '#ff9f80'][i]} />
          <PaperStack at={fx(0.35, 0.05)} rotY={ry + 0.2} n={8} seed={i} />
          {i % 2 === 0 ? <Mug at={fx(0.62, -0.1)} rotY={ry} /> : <DeskLamp at={fx(0.6, -0.18)} rotY={ry + 2.6} />}
        </group>
      );
    })}
    {/* 左右の壁：本棚・資料の棚・計器・時計・大きな鉢植え（床に置く） */}
    {[[-1, Math.PI * 0.62], [1, Math.PI * 1.38]].map(([sd, a], i) => (
      <group key={i}>
        <Bookshelf at={[Math.sin(a) * 8.5, 0, Math.cos(a) * 8.5]} rotY={a + Math.PI} w={1.4} h={2.1} n={5} seed={i + 3} />
        <Bookshelf at={[Math.sin(a + sd * 0.17) * 8.5, 0, Math.cos(a + sd * 0.17) * 8.5]} rotY={a + sd * 0.17 + Math.PI} w={1.4} h={2.1} n={5} seed={i + 7} />
        <Plant at={[Math.sin(a - sd * 0.13) * 8.0, 0, Math.cos(a - sd * 0.13) * 8.0]} s={2.6} seed={i * 4 + 1} />
      </group>
    ))}
    {/* 気圧計と時計（壁に掛ける） */}
    {[Math.PI - 0.66, Math.PI + 0.66].map((a, i) => (
      <group key={i} position={[Math.sin(a) * 8.9, 2.0, Math.cos(a) * 8.9]} rotation={[0, a + Math.PI, 0]}>
        <mesh position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
          <cylinderGeometry args={[0.36, 0.36, 0.05, 40]} />
          <meshStandardMaterial color="#b08a4a" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.05]} userData={{lintSkip: true}}>
          <circleGeometry args={[0.31, 40]} />
          <meshBasicMaterial map={gaugeTex()} toneMapped={false} />
        </mesh>
      </group>
    ))}
    {/* 台座 */}
    <mesh position={[0, 0.2, 0]}>
      <cylinderGeometry args={[0.95, 1.1, 0.4, 48]} />
      <meshStandardMaterial color="#e9eef4" roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.405, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
      <ringGeometry args={[0.55, 0.9, 48]} />
      <meshBasicMaterial color={new THREE.Color('#aab6c4').lerp(new THREE.Color('#7fc4ff'), ped)} toneMapped={false} />
    </mesh>
    <mesh position={[0, 0.5, 0]}>
      <cylinderGeometry args={[0.08, 0.12, 0.2, 16]} />
      <meshStandardMaterial color="#b8c4d2" metalness={0.4} roughness={0.4} />
    </mesh>
    <Shade w={2.6} d={2.6} at={[0, 0, 0]} round o={0.2} />
    {/* 研究者の机と、奥の同僚の机 */}
    <group position={[-3.55, 0, -0.35]} rotation={[0, 0.9, 0]} scale={PS}>
      <Desk at={[0, 0, 0]} rotY={0} w={1.4} d={0.7} />
      <DesktopPC at={[-0.3, 0.795, -0.12]} rotY={0} on={1} />
      <PaperStack at={[0.4, 0.795, 0.05]} rotY={0.15} n={6} seed={2} />
    </group>
    <group position={[3.5, 0, -1.3]} rotation={[0, -0.9, 0]} scale={PS}>
      <Desk at={[0, 0, 0]} rotY={0} w={1.6} d={0.75} />
      <DesktopPC at={[0, 0.795, -0.15]} rotY={0} on={1} accent="#ffd166" />
      <PaperStack at={[0.55, 0.795, 0.05]} rotY={0.3} n={10} seed={4} />
    </group>
  </group>
);

export const TRACKS = 51;
// 台風の進路（北西へ進んでから北東へ曲がる。先へ行くほど少しずつ広がる）
export const trackPts = (i: number, force?: number): V3[] => {
  const v1 = force !== undefined ? force : (rnd(i * 3 + 1) - 0.5) * 2, v2 = force !== undefined ? -force : (rnd(i * 7 + 2) - 0.5) * 2;
  const pts: V3[] = [];
  for (let k = 0; k <= 40; k++) {
    const s = k / 40;
    const lat = 15 + s * 26 + v2 * 7 * s * s;
    const lon = 138 - 16 * s + 26 * s * s + v1 * 14 * s * s;
    pts.push(ll(lat, lon, GR + (force !== undefined ? 0.036 : 0.018)));
  }
  return pts;
};

export const WX: React.FC<{lines: Line[]; chars: CharLine[]; total: number; lint?: boolean}> = ({lines, chars, total, lint}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = f / FPS;
  const C = cueOf(chars);
  const L3 = lines[2] ?? {start: 999, dur: 1, text: ''};
  // 各行の語の時刻（声に合わせる）
  const kObs = C(1, '観測'), kRoom = C(1, '気象観測室'), kMid = C(1, '真ん中'), kEarth = C(1, '地球');
  const kRes = C(2, '研究者'), kAsk = C(2, 'AI'), kTano = C(2, '頼み'), k10 = C(2, '10日先'), kShow = C(2, '見せて');
  const kGC = C(4, 'グラフキャスト'), k10d = C(4, '10日分'), k1m = C(4, '1分'), kCmp = C(4, '比べた'), k9 = C(4, '9割'), kBeat = C(4, '上回り');
  const kTada = C(5, 'ただ'), kWide = C(5, '広がる'), kUnc = C(5, '不確か'), kStr = C(5, '台風の強さ'), kMis = C(5, '読み違え');
  const kEu = C(6, 'ヨーロッパ'), k2025 = C(6, '2025年'), kAif = C(6, 'AIの予報'), kDaily = C(6, '毎日');
  const kRes2 = C(7, '研究者'), kGather = C(7, '線が集まる'), kTown = C(7, '海岸の町'), kPrep = C(7, '備え'), kCall = C(7, '呼びかけ'), kDec = C(7, '決める');
  const scr = ip(t, [kRoom, kRoom + 0.3], [0, 1]);
  const ped = ip(t, [kMid, kMid + 0.3], [0, 1]);
  const globeLit = ip(t, [kEarth, kEarth + 0.35], [0, 1]);
  const k6 = C(3, '6時間'), kFut = C(3, '未来'), kCloud = C(3, '雲'), kVort = C(3, '渦'), kTy = C(3, '台風'), k51 = C(3, '51本'), kExt = C(3, '伸び');
  const earth = useImgTex('wx/earth.png');
  const clouds = cloudTex();
  const swirlW = swirlTex('wx-sw', 'rgba(255,255,255,1)');
  const swirlT = swirlTex('wx-ty', 'rgba(255,236,214,1)');
  const tubes = useMemo(
    () =>
      Array.from({length: TRACKS}, (_, i) => {
        const curve = new THREE.CatmullRomCurve3(trackPts(i).map((p) => new THREE.Vector3(...p)));
        return new THREE.TubeGeometry(curve, 60, i === 25 ? 0.014 : 0.008, 6, false);
      }),
    [],
  );

  // 地球の回り（「未来」から回り始め、「雲」の前に止める）
  const rotY = FACE - 0.55 + 0.55 * eo(ip(t, [kFut, kCloud - 0.6], [0, 1]));
  const cloudOn = ip(t, [kCloud, kCloud + 0.5], [0.15, 0.9]);
  // 「渦」の前後は雲の流れを止める（語の直前に画を動かさない）
  const cloudDrift = Math.max(0, Math.min(t, kVort - 0.6) - kCloud) * 0.06;
  const vort = eo(ip(t, [kVort, kVort + 0.6], [0, 1]));
  const ty = eo(ip(t, [kTy, kTy + 0.8], [0, 1]));
  const grow = eo(ip(t, [k51, k51 + 0.6], [0, 1])) * 0.62 + eo(ip(t, [kExt, kExt + 0.7], [0, 1])) * 0.38;
  // 時間の板：+6時間 から +10日 まで（「未来」から「台風」の少し後まで数える）
  // 「渦」「台風」の前は数えるのを止め、台風が出たあとに +10日 まで進める
  const steps = Math.floor(1 + ip(t, [kFut, kFut + 1.0], [0, 3.99]) + ip(t, [kFut + 1.0, kCloud - 0.6], [0, 16]) + ip(t, [kTy + 0.3, kTy + 1.1], [0, 20]));
  const hrs = steps * 6;
  const clock = hrs < 24 ? `+${hrs}時間` : `+${Math.floor(hrs / 24)}日`;

  // アカツキ：研究者の机から模型の真上へ（頼まれて動く。6時間の語の前に着く）
  const aiP0 = lerp3([-3.1, 2.55, 1.15], [0.0, 4.32, 0.2], sm(ip(t, [L3.start - 1.2, k6 - 0.8], [0, 1])));
  const aiP: V3 = [aiP0[0], aiP0[1] + 0.35 * eo(ip(t, [kDec, kDec + 0.8], [0, 1])), aiP0[2]];
  const aiWake = ip(t, [kAsk, kAsk + 0.3], [0, 1]);
  // カメラ：全景（研究者・模型・アカツキ）→「台風」の0.8秒後から台風へ寄る（51本の0.5秒前に止める）
  const push = sm(ip(t, [kTy + 0.8, k51 - 0.8], [0, 1]));
  const tyW = ((): V3 => {
    const p = ll(15, 138, GR);
    const c = Math.cos(rotY), s = Math.sin(rotY);
    return [GC[0] + p[0] * c + p[2] * s, GC[1] + p[1], GC[2] - p[0] * s + p[2] * c];
  })();
  const posL3 = lerp3([-0.6, 3.1, 8.4], [0.9, 3.15, 4.4], push);
  const lookL3 = lerp3([-0.5, 2.1, 0], [tyW[0] * 0.6, tyW[1] + 0.62, tyW[2] * 0.5], push);
  // 1. 部屋の全景（高め） 2. 研究者とアカツキ 3. 見せ場 4. 板と模型 5. 進路の先 6. 同僚の観測卓 7. 研究者の肩ごしに海岸の町
  const shot = t < kRes ? 1 : t < L3.start - 1.25 ? 2 : t < kGC ? 3 : t < kTada ? 4 : t < kEu ? 5 : t < kRes2 ? 6 : 7;
  const endPull = sm(ip(t, [kDec + 0.8, kDec + 2.2], [0, 1]));
  const [pos, look]: [V3, V3] =
    shot === 1 ? [[0, 5.4, 11.6], [0, 1.9, 0]]
    : shot === 2 ? [[-0.7, 1.75, 4.5], [-2.45, 1.45, 0.6]]
    : shot === 3 ? [posL3, lookL3]
    : shot === 4 ? [[3.2, 2.6, 7.6], [0.9, 2.55, 0.6]]
    : shot === 5 ? [[1.5, 3.4, 4.4], [0.35, 3.0, 0.9]]
    : shot === 6 ? [[6.6, 2.5, 3.6], [3.6, 1.85, -1.8]]
    : [lerp3([-1.3, 2.1, 6.6], [-1.5, 2.5, 7.8], endPull), lerp3([-1.1, 1.85, 0.8], [-1.1, 1.9, 0.6], endPull)];
  const fov = 40;

  const wpt = (lat: number, lon: number, r = GR): V3 => {
    const p = ll(lat, lon, r);
    const c = Math.cos(rotY), sn = Math.sin(rotY);
    return [GC[0] + p[0] * c + p[2] * sn, GC[1] + p[1], GC[2] - p[0] * sn + p[2] * c];
  };
  const TOWN: [number, number] = [35.2, 140.2];
  const townW = wpt(TOWN[0], TOWN[1], GR + 0.05);
  const endW = wpt(43, 158, GR);
  // 不確かさの帯（いちばん外側の2本のあいだ）
  const fan = useMemo(() => {
    const L = trackPts(-1, -1.4), Rr = trackPts(-1, 1.4);
    const pos: number[] = [];
    for (let k = 0; k < L.length - 1; k++) {
      const a = L[k], b = Rr[k], c = L[k + 1], d = Rr[k + 1];
      pos.push(...a, ...b, ...c, ...b, ...d, ...c);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    return g;
  }, []);
  const nearTown = useMemo(() => {
    const tw = new THREE.Vector3(...ll(TOWN[0], TOWN[1], GR + 0.018));
    return Array.from({length: TRACKS}, (_, i) => trackPts(i).some((p) => new THREE.Vector3(...p).distanceTo(tw) < 0.16));
  }, []);
  const pressure: [number, number, number][] = [[32, -172, 0.32], [52, -35, 0.3], [-48, 70, 0.34], [-50, -120, 0.3], [-12, 165, 0.22]];

  return (
    <AbsoluteFill style={{background: '#cbd8e6'}}>
      <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} camera={{fov: 40, near: 0.02, far: 300, position: [0, 3, 8]}}>
        <Cam pos={pos} look={look} fov={fov} />
        <color attach="background" args={['#cbd8e6']} />
        <hemisphereLight args={['#f4f8ff', '#b9a998', 1.0]} />
        <directionalLight position={[-5, 9, 7]} intensity={1.2} color="#fff4e6" />
        <ambientLight intensity={0.25} />
        <pointLight position={[0, 2.2, 2.6]} intensity={3} distance={6} color="#bfe0ff" />
        <Room scr={scr} ped={ped} />
        {/* 同僚：机の横に立ち、毎日の予報をタブレットで確かめる */}
        <Person2 at={shot === 6 ? [5.3, 0, -2.1] : [4.75, 0, -0.35]} rotY={shot === 6 ? 0.22 : 0.35} s={PS} pose={shot === 6 && t > kAif ? 'present' : 'tablet'} outfit="labcoat" hairStyle="bun" hair="#3a2a20" face="focus" t={t} />
        {/* 研究者：頼んだあと、模型を見上げる → 進路が伸びると指さす */}
        <Person2 at={[-2.55, 0, 0.75]} rotY={0.75} s={PS} pose={t > kDec ? 'point' : t > kRes2 ? 'phone' : t > kExt ? 'point' : t > L3.start - 1.25 ? 'none' : t > kTano ? 'present' : t > kRes ? 'talk' : 'tablet'} outfit="labcoat" hairStyle="bob" hair="#2e2622" face={t > kRes2 ? 'determined' : t > k51 && t < kGC ? 'awe' : t > kRes && t < L3.start ? 'smile' : 'focus'} t={t} />
        {/* 地球の模型 */}
        <group position={GC} rotation={[0, rotY, 0]}>
          <mesh>
            <sphereGeometry args={[GR, 96, 64]} />
            <meshStandardMaterial map={earth} roughness={0.75} color={new THREE.Color('#6f7f90').lerp(new THREE.Color('#ffffff'), globeLit)} />
          </mesh>
          <mesh rotation={[0, -cloudDrift, 0]} userData={{lintSkip: true}}>
            <sphereGeometry args={[GR + 0.03, 96, 64]} />
            <meshStandardMaterial map={clouds} transparent opacity={cloudOn} depthWrite={false} />
          </mesh>
          {/* 低気圧の渦 */}
          {pressure.map(([la, lo, s], i) => {
            const p = ll(la, lo, GR + 0.045);
            const n = new THREE.Vector3(...p).normalize();
            const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
            const e = new THREE.Euler().setFromQuaternion(q);
            return vort > 0.01 ? (
              <group key={i} position={p} rotation={e}>
                <mesh rotation={[0, 0, -(2.2 * eo(ip(t, [kVort, kVort + 1.0], [0, 1])) + 0.12 * Math.max(0, t - kVort)) * (la > 0 ? 1 : -1)]} scale={s * 2.2 * (vort + 0.25 * Math.sin(Math.PI * ip(t, [kVort, kVort + 0.5], [0, 1])))} userData={{lintSkip: true}}>
                  <planeGeometry args={[1, 1]} />
                  <meshBasicMaterial map={swirlW} transparent opacity={vort} depthWrite={false} toneMapped={false} />
                </mesh>
                {t > kVort && t < kVort + 0.8 && (
                  <mesh position={[0, 0, 0.005]} scale={s * (0.6 + 2.6 * eo(ip(t, [kVort, kVort + 0.8], [0, 1])))} userData={{lintSkip: true}}>
                    <ringGeometry args={[0.42, 0.5, 40]} />
                    <meshBasicMaterial color="#ffffff" transparent opacity={0.9 * (1 - ip(t, [kVort, kVort + 0.8], [0, 1]))} depthWrite={false} toneMapped={false} />
                  </mesh>
                )}
              </group>
            ) : null;
          })}
          {/* 台風 */}
          {ty > 0.01 &&
            (() => {
              const p = ll(15, 138, GR + 0.05);
              const n = new THREE.Vector3(...p).normalize();
              const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n));
              return (
                <group position={p} rotation={e}>
                  <mesh rotation={[0, 0, -(3.0 * eo(ip(t, [kTy, kTy + 1.2], [0, 1])) + 0.15 * Math.max(0, t - kTy))]} scale={0.42 * ty * (1 + 0.5 * Math.sin(Math.PI * ip(t, [kTy, kTy + 0.6], [0, 1])))} userData={{lintSkip: true}}>
                    <planeGeometry args={[1, 1]} />
                    <meshBasicMaterial map={swirlT} transparent opacity={0.95} depthWrite={false} toneMapped={false} />
                  </mesh>
                  <mesh position={[0, 0, 0.01]} scale={ty * (1 + 0.3 * Math.sin(Math.PI * ip(t, [kTy, kTy + 0.6], [0, 1])))} userData={{lintSkip: true}}>
                    <ringGeometry args={[0.25, 0.27, 48]} />
                    <meshBasicMaterial color="#ff8a3c" transparent opacity={0.9} toneMapped={false} />
                  </mesh>
                  {t > kTy && t < kTy + 0.9 && (
                    <mesh position={[0, 0, 0.012]} scale={0.6 + 3.4 * eo(ip(t, [kTy, kTy + 0.9], [0, 1]))} userData={{lintSkip: true}}>
                      <ringGeometry args={[0.2, 0.26, 48]} />
                      <meshBasicMaterial color="#ff8a3c" transparent opacity={0.95 * (1 - ip(t, [kTy, kTy + 0.9], [0, 1]))} depthWrite={false} toneMapped={false} />
                    </mesh>
                  )}
                </group>
              );
            })()}
          {/* 不確かさの帯：「広がる」で先へ向かって開く */}
          {t > kWide && (
            <mesh geometry={fan} userData={{lintSkip: true}}>
              <meshBasicMaterial color="#ffb347" transparent opacity={0.45 * ip(t, [kWide, kWide + 0.4], [0, 1])} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
            </mesh>
          )}
          {/* 海岸の町（線が集まる所）：家の小さなかたまり。「備え」で明かりがつく */}
          {t > kGather && t < kGather + 0.55 &&
            (() => {
              const p = ll(TOWN[0], TOWN[1], GR + 0.03);
              const n = new THREE.Vector3(...p).normalize();
              const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n));
              const k = ip(t, [kGather, kGather + 0.55], [0, 1]);
              return (
                <mesh position={p} rotation={e} scale={0.4 + 2.6 * eo(k)} userData={{lintSkip: true}}>
                  <ringGeometry args={[0.16, 0.22, 48]} />
                  <meshBasicMaterial color="#ffd166" transparent opacity={0.95 * (1 - k)} depthWrite={false} toneMapped={false} />
                </mesh>
              );
            })()}
          {t > kTown &&
            (() => {
              const p = ll(TOWN[0], TOWN[1], GR);
              const n = new THREE.Vector3(...p).normalize();
              const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n));
              const pop = eo(ip(t, [kTown, kTown + 0.4], [0, 1])) + 0.45 * Math.sin(Math.PI * ip(t, [kTown, kTown + 0.5], [0, 1]));
              const lit = ip(t, [kPrep, kPrep + 0.3], [0, 1]);
              return (
                <group position={p} rotation={e} scale={0.75 * pop}>
                  {Array.from({length: 9}, (_, k) => {
                    const x = ((k % 3) - 1) * 0.12, z = (Math.floor(k / 3) - 1) * 0.12;
                    const h = 0.04 + rnd(k) * 0.03;
                    return (
                      <group key={k} position={[x, 0, z]}>
                        <mesh position={[0, h / 2, 0]}>
                          <boxGeometry args={[0.04, h, 0.04]} />
                          <meshStandardMaterial color={new THREE.Color('#f3efe6').lerp(new THREE.Color('#ffc861'), lit)} emissive={new THREE.Color('#ff9a2e')} emissiveIntensity={0.9 * lit} />
                        </mesh>
                        <mesh position={[0, h + 0.012, 0]} rotation={[0, Math.PI / 4, 0]}>
                          <coneGeometry args={[0.032, 0.024, 4]} />
                          <meshStandardMaterial color={['#c8554a', '#4a6fa5', '#6b8f5a'][k % 3]} />
                        </mesh>
                      </group>
                    );
                  })}
                  {t < kTown + 0.8 && (
                    <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={(0.5 + 4.5 * eo(ip(t, [kTown, kTown + 0.8], [0, 1]))) / Math.max(0.3, pop)} userData={{lintSkip: true}}>
                      <ringGeometry args={[0.16, 0.24, 48]} />
                      <meshBasicMaterial color="#ffd166" transparent opacity={0.95 * (1 - ip(t, [kTown, kTown + 0.8], [0, 1]))} toneMapped={false} depthWrite={false} />
                    </mesh>
                  )}
                  <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={1 + 0.6 * Math.sin(Math.PI * ip(t, [kCall, kCall + 0.9], [0, 1])) + 1.2 * Math.sin(Math.PI * ip(t, [kDec, kDec + 0.7], [0, 1]))} userData={{lintSkip: true}}>
                    <ringGeometry args={[0.16, 0.19, 40]} />
                    <meshBasicMaterial color="#ff8a3c" transparent opacity={0.9} toneMapped={false} depthWrite={false} />
                  </mesh>
                </group>
              );
            })()}
          {/* 51本の進路 */}
          {grow > 0.001 &&
            tubes.map((g, i) => {
              const cnt = g.index ? g.index.count : 0;
              const lead = Math.min(1, grow * (0.9 + 0.2 * rnd(i + 70)));
              g.setDrawRange(0, Math.floor((cnt * lead) / 6) * 6);
              return (
                <mesh key={i} geometry={g} userData={{lintSkip: true}}>
                  <meshBasicMaterial color={i === 25 || (t > kGather && nearTown[i]) ? '#ff8a3c' : '#ffffff'} transparent opacity={i === 25 ? 1 : 0.55 + 0.45 * Math.sin(Math.PI * ip(t, [kExt, kExt + 0.7], [0, 1])) + 0.45 * Math.sin(Math.PI * ip(t, [kGather, kGather + 0.7], [0, 1]))} toneMapped={false} />
                </mesh>
              );
            })}
        </group>
        {/* アカツキ（地球規模の計算をするAI）。計算中は光が強まる */}
        <group position={aiP} userData={{float: true}}>
          <AiNet2 f={f} s={0.5 * (1 + 0.3 * Math.sin(Math.PI * ip(t, [kAsk, kAsk + 0.5], [0, 1])))} col="#2f6dff" power={0.35 + 0.65 * aiWake} />
          {t > kShow && t < kShow + 0.8 && (
            <mesh rotation={[0, Math.atan2(pos[0] - aiP[0], pos[2] - aiP[2]), 0]} scale={0.6 + 1.6 * eo(ip(t, [kShow, kShow + 0.8], [0, 1]))} userData={{lintSkip: true}}>
              <ringGeometry args={[0.55, 0.66, 48]} />
              <meshBasicMaterial color="#9cc2ff" transparent opacity={0.9 * (1 - ip(t, [kShow, kShow + 0.8], [0, 1]))} depthWrite={false} toneMapped={false} />
            </mesh>
          )}
          <mesh userData={{lintSkip: true}}>
            <sphereGeometry args={[0.6, 32, 24]} />
            <meshBasicMaterial color="#6fa0ff" transparent opacity={t > k6 ? 0.22 : 0.06 + 0.16 * aiWake + 0.25 * Math.sin(Math.PI * ip(t, [kShow, kShow + 0.5], [0, 1])) + (t > k6 ? 0.25 * Math.sin(Math.PI * ip(t, [k1m, k1m + 0.5], [0, 1])) : 0)} depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
        {/* 計算の光：アカツキから模型へ降りる筋（6時間の語で現れる） */}
        {t > k6 && (
          <mesh position={[0, 3.66, 0.2]} userData={{lintSkip: true}}>
            <cylinderGeometry args={[0.15, 0.6, 0.42, 24, 1, true]} />
            <meshBasicMaterial color="#7fb8ff" transparent opacity={0.28 * ip(t, [k6, k6 + 0.3], [0, 1]) * (1 - ip(t, [kDec, kDec + 0.6], [0, 1]))} toneMapped={false} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        )}
        {/* 世界の中の大きな板：時間 → 51本 */}
        <Board at={[1.9, 3.6, 1.0]} w={2.3} tex={panelTex(t < k6 ? '+0時間' : clock, '先の空', '#7fc4ff')} o={ip(t, [k6, k6 + 0.3], [0, 1]) * (1 - ip(t, [kTy + 1.3, kTy + 1.6], [0, 1]))} cam={pos} />
        <Board at={[tyW[0] - 0.95, tyW[1] + 0.85, tyW[2] + 0.3]} w={1.25} tex={panelTex('51本', '少しずつ違う進路', '#ffb347')} o={ip(t, [k51, k51 + 0.3], [0, 1]) * (1 - ip(t, [L3.start + L3.dur, L3.start + L3.dur + 0.25], [0, 1])) * (shot === 3 ? 1 : 0)} cam={pos} />
        {/* 冒頭：世界中の観測が光の粒になって模型へ集まる */}
        {t > kObs && t < kObs + 1.3 &&
          Array.from({length: 48}, (_, i) => {
            const a = Math.PI + (rnd(i + 11) - 0.5) * 2.2;
            const from: V3 = [Math.sin(a) * 8.6, 1.4 + rnd(i + 5) * 2.4, Math.cos(a) * 8.6];
            const k = eo(ip(t, [kObs + i * 0.012, kObs + 0.6 + i * 0.012], [0, 1]));
            if (k <= 0 || k >= 1) return null;
            const mid: V3 = [(from[0] + GC[0]) / 2, Math.max(from[1], GC[1]) + 1.2, (from[2] + GC[2]) / 2];
            const q = (u: number, v: number, w: number) => (1 - k) * (1 - k) * u + 2 * (1 - k) * k * v + k * k * w;
            return (
              <mesh key={i} position={[q(from[0], mid[0], GC[0]), q(from[1], mid[1], GC[1]), q(from[2], mid[2], GC[2])]} userData={{lintSkip: true}}>
                <sphereGeometry args={[0.07, 12, 10]} />
                <meshBasicMaterial color={['#7fd1ff', '#ffd166', '#9be7a0'][i % 3]} toneMapped={false} />
              </mesh>
            );
          })}
        {/* 「真ん中に」：台座から光の輪が広がる */}
        {t > kMid && t < kMid + 0.8 && (
          <mesh position={[0, 0.42, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={1 + 2.2 * eo(ip(t, [kMid, kMid + 0.8], [0, 1]))} userData={{lintSkip: true}}>
            <ringGeometry args={[0.9, 1.0, 64]} />
            <meshBasicMaterial color="#7fc4ff" transparent opacity={0.9 * (1 - ip(t, [kMid, kMid + 0.8], [0, 1]))} toneMapped={false} depthWrite={false} />
          </mesh>
        )}
        {/* 「地球」：模型が目覚める光 */}
        {t > kEarth && t < kEarth + 0.8 && (
          <mesh position={GC} scale={1 + 0.12 * eo(ip(t, [kEarth, kEarth + 0.8], [0, 1]))} userData={{lintSkip: true}}>
            <sphereGeometry args={[GR + 0.06, 48, 32]} />
            <meshBasicMaterial color="#bfe0ff" transparent opacity={0.5 * (1 - ip(t, [kEarth, kEarth + 0.8], [0, 1]))} toneMapped={false} depthWrite={false} />
          </mesh>
        )}
        {/* 2行目：頼み */}
        <Board at={[-1.25, 2.05, 2.0]} w={1.1} tex={panelTex('10日先の空', '見せてほしい', '#7fc4ff')} o={ip(t, [k10, k10 + 0.3], [0, 1]) * (t < L3.start - 1.25 ? 1 : 0)} cam={pos} />
        {/* 4行目：GraphCast */}
        {shot === 4 && (
          <>
            <Board at={[-2.1, 3.35, 1.2]} w={1.7} tex={panelTex('グラフキャスト', 'Google DeepMind・2023年', '#9be7a0')} o={ip(t, [kGC, kGC + 0.3], [0, 1])} cam={pos} />
            <Board at={[2.5, 3.2, 1.7]} w={2.1} tex={timeTex(t > k1m ? 1 : 0)} o={ip(t, [k10d, k10d + 0.3], [0, 1])} cam={pos} />
            <Board at={[2.5, 1.95, 1.7]} w={2.1} tex={waffleTex(Math.floor(ip(t, [k9, k9 + 0.4], [0, 9])), t > k9 ? 1 : 0)} o={ip(t, [kCmp, kCmp + 0.3], [0, 1])} cam={pos} />
          </>
        )}
        {/* 5行目：不確かさ・台風の強さ */}
        {shot === 5 && (
          <>
            <Board at={[endW[0] + 0.55, endW[1] + 0.55, endW[2] + 0.4]} w={1.3} tex={panelTex('先は不確か', '線が広がるほど', '#ffb347')} o={ip(t, [kUnc, kUnc + 0.3], [0, 1])} cam={pos} />
            <Board at={[tyW[0] - 0.7, tyW[1] + 0.2, tyW[2] + 0.6]} w={1.0} tex={strengthTex(t > kMis ? 1 : 0)} o={ip(t, [kStr, kStr + 0.3], [0, 1])} cam={pos} />
          </>
        )}
        {/* 6行目：ヨーロッパの気象機関の毎日の予報 */}
        {shot === 6 && (
          <>
            <Board at={[2.4, 3.3, -2.9]} w={1.7} tex={panelTex('ヨーロッパの気象機関', 'ECMWF', '#7fc4ff')} o={ip(t, [kEu, kEu + 0.3], [0, 1])} cam={pos} />
            <Board at={[4.6, 3.3, -2.5]} w={1.5} tex={panelTex('2025年から', '毎日の業務に', '#9be7a0')} o={ip(t, [k2025, k2025 + 0.3], [0, 1])} cam={pos} />
            <Board at={[3.1, 2.35, -2.35]} w={1.7} tex={calTex(Math.floor(ip(t, [kDaily, kDaily + 0.5], [0, 7])))} o={ip(t, [kAif, kAif + 0.3], [0, 1])} cam={pos} bump={Math.sin(Math.PI * ip(t, [kDaily, kDaily + 0.5], [0, 1]))} />
          </>
        )}
        {/* 7行目：海岸の町へ早めの備え。決めるのは人 */}
        {shot === 7 && (
          <>
            <Board at={[townW[0] + 1.05, townW[1] + 0.15, townW[2] + 0.35]} w={1.15} tex={panelTex('早めの備え', '線が集まる海岸の町へ', '#ffb347')} o={ip(t, [kPrep, kPrep + 0.3], [0, 1])} cam={pos} />
            <Board at={[-2.65, 3.0, 1.35]} w={1.15} tex={panelTex('決めるのは人', '', '#ffffff')} o={ip(t, [kDec, kDec + 0.3], [0, 1])} cam={pos} />
          </>
        )}
        {lint ? <SceneLint s={f} tag={'3D 観測室'} /> : null}
      </ThreeCanvas>
      {lines.map((ln, li) =>
        t >= ln.start - 0.2 && t < ln.start + ln.dur + 0.3 ? (
          <div key={li} style={{position: 'absolute', left: 0, right: 0, bottom: 56, textAlign: 'center'}}>
            <span style={{display: 'inline-block', maxWidth: 1840, fontFamily: ZSANS, fontWeight: 900, fontSize: 50, color: '#fff', WebkitTextStroke: '10px #15151c', paintOrder: 'stroke fill', lineHeight: 1.35, whiteSpace: 'pre-wrap'}}>
              {(() => {
                const sents = ln.text.split(/(?<=。)/).filter((x) => x.trim());
                const ch = chars[li];
                let p2 = 0, cur = sents[0];
                for (const sn of sents) {
                  if (ch && t >= ch.t[p2] - 0.1) cur = sn;
                  p2 += sn.length;
                }
                return cur;
              })()}
            </span>
          </div>
        ) : null,
      )}
      {lines.map((ln, i) => (
        <Sequence key={i} from={Math.round(ln.start * FPS)} layout="none">
          <Audio src={staticFile(`wx/${String(i + 1).padStart(3, '0')}.wav`)} />
        </Sequence>
      ))}
      <BgmTrack totalFrames={total} src="wx/bgm.m4a" />
    </AbsoluteFill>
  );
};
