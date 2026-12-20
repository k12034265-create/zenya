// 数字は世界の中の物に（美術方針 8、2026-12-20）：紙のカードがカメラの前に差し出され、読み終えると奥の壁のコルク板へ貼られる。
import React from 'react';
import * as THREE from 'three';
import {ZSANS} from '../../zfonts';
import {canvasTex, rnd, V3} from '../wx/WX';
import {RBox} from '../../SoftKit';

export const CW = 0.5, CH = 0.36; // カードの大きさ（m）
const W = 1000, H = 720;
const SRC23 = '出典：Willett ほか, Nature 2023';
const SRC26 = '出典：Nature Medicine 2026（UC Davis ほか）';
const paper = (g: CanvasRenderingContext2D, tint = '#fbf5e8') => {
  g.fillStyle = tint;
  g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(160,130,90,0.35)';
  g.lineWidth = 6;
  g.strokeRect(14, 14, W - 28, H - 28);
  g.fillStyle = '#c8553d'; // 押しピン
  g.beginPath();
  g.arc(W / 2, 40, 16, 0, Math.PI * 2);
  g.fill();
};
const txt = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col = '#26364a', w = 900) => {
  g.fillStyle = col;
  g.font = `900 ${size}px ${ZSANS}`;
  g.fillText(s, x, y, w);
};
const foot = (g: CanvasRenderingContext2D, s: string) => {
  g.fillStyle = '#6a7482';
  g.font = `700 30px ${ZSANS}`;
  g.fillText(s, 50, H - 40);
};
const foot2 = (g: CanvasRenderingContext2D, s: string) => {
  g.fillStyle = '#6a7482';
  g.font = `700 26px ${ZSANS}`;
  g.fillText(s, 560, 470);
};
const BLUE = '#2f6dff', ORANGE = '#e0742a';
// st: 段階（語に合わせて中身が増える）
export const cardTex = (id: number, st: number) =>
  canvasTex(`vc-${id}-${st}`, W, H, (g) => {
    g.textBaseline = 'alphabetic';
    if (id === 0) {
      paper(g);
      txt(g, '話す動きを命じる脳の場所', 50, 120, 56);
      // 横顔と脳（丸み・しわ）
      g.fillStyle = '#f3d3c6';
      g.strokeStyle = '#b98a7a';
      g.lineWidth = 6;
      g.beginPath();
      g.ellipse(270, 380, 210, 150, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.strokeStyle = '#d9a898';
      g.lineWidth = 7;
      [[110, 360, 200, 320, 260, 380], [140, 450, 230, 420, 320, 460], [280, 290, 340, 330, 420, 300], [320, 430, 380, 400, 440, 440]].forEach(([a, b, c, d, e, f]) => {
        g.beginPath();
        g.moveTo(a, b);
        g.quadraticCurveTo(c, d, e, f);
        g.stroke();
      });
      g.fillStyle = st >= 1 ? 'rgba(47,109,255,0.35)' : 'rgba(150,160,175,0.3)';
      g.beginPath();
      g.ellipse(300, 370, 90, 60, 0, 0, Math.PI * 2);
      g.fill();
      for (let i = 0; i < 4; i++) {
        g.fillStyle = st >= 1 ? BLUE : '#7a8796';
        g.fillRect(250 + (i % 2) * 60, 335 + Math.floor(i / 2) * 45, 38, 30);
      }
      txt(g, '小さな電極（4つ）', 150, 590, 34, '#3a4656');
      if (st >= 2) {
        txt(g, '心（考え）', 560, 300, 44, '#9aa7b6');
        g.strokeStyle = '#9aa7b6';
        g.lineWidth = 6;
        g.beginPath();
        g.moveTo(555, 285);
        g.lineTo(780, 285);
        g.stroke();
      }
      if (st >= 3) {
        txt(g, '口や舌を', 560, 400, 50, BLUE);
        txt(g, '動かそうとする', 560, 465, 50, BLUE);
        txt(g, '信号', 560, 530, 50, BLUE);
      }
      foot(g, SRC23);
    } else if (id === 1) {
      paper(g);
      txt(g, '1分間に伝えられる語の数（英語）', 50, 120, 50);
      const rows: [string, number, string][] = [['それまでの記録', 18, '#9aa7b6'], ['2023年の研究', 62, BLUE], ['ふつうの会話', 160, '#d99a3a']];
      rows.forEach(([l, v, c], i) => {
        if (i > st) return;
        const y = 210 + i * 140;
        txt(g, l, 50, y, 38, '#3a4656');
        g.fillStyle = c;
        g.beginPath();
        g.roundRect(50, y + 18, (v / 160) * 640, 56, 14);
        g.fill();
        txt(g, String(v), 70 + (v / 160) * 640, y + 66, 64, i === 1 ? BLUE : '#26364a');
      });
      foot(g, SRC23);
    } else if (id === 2) {
      paper(g);
      txt(g, '単語の誤り', 50, 130, 48, '#3a4656');
      txt(g, '23.8%', 50, 330, 200, ORANGE);
      txt(g, '12万5千語の中から選ぶとき', 50, 420, 44, '#3a4656');
      for (let i = 0; i < 4; i++) {
        g.fillStyle = i === 1 && st >= 1 ? '#ff9a3c' : '#cfd8e6';
        g.beginPath();
        g.roundRect(50 + i * 130, 470, 110, 70, 14);
        g.fill();
      }
      if (st >= 1) txt(g, '4語に1語は、まだちがう言葉', 50, 610, 52, ORANGE);
      foot2(g, SRC23);
    } else if (id === 3) {
      paper(g, '#f3f7fb');
      txt(g, '2026年', 50, 190, 120, BLUE);
      txt(g, '別の参加者', 50, 290, 70);
      if (st >= 1) txt(g, '家で、ほぼ2年', 50, 400, 56);
      if (st >= 1) txt(g, '（3,800時間以上）', 50, 465, 44, '#3a4656');
      if (st >= 2) txt(g, '研究者の手を借りずに使う', 50, 560, 46);
      foot(g, SRC26);
    } else if (id === 4) {
      paper(g, '#f3f7fb');
      txt(g, '家での平均', 50, 130, 46, '#3a4656');
      txt(g, '1分に56語', 50, 270, 130, BLUE);
      if (st >= 1) {
        txt(g, '決まった文で試したとき', 50, 380, 44, '#3a4656');
        txt(g, '単語の99%以上が正しい', 50, 470, 70, BLUE);
      }
      foot(g, SRC26);
    } else {
      paper(g, '#fdf0e6');
      txt(g, 'まだ残る課題', 50, 130, 64);
      ['どちらの研究も、参加者は1人', '頭の手術が必要', '日本語での結果は、まだない'].forEach((l, i) => {
        if (i >= st) return;
        g.fillStyle = ORANGE;
        g.beginPath();
        g.arc(70, 238 + i * 120, 16, 0, Math.PI * 2);
        g.fill();
        txt(g, l, 110, 255 + i * 120, 56);
      });
    }
  });

// コルク板（奥の壁）
export const BOARD = {x: -1.42, y: 1.8, w: 1.72, h: 0.98};
export const SLOTS: V3[] = [
  [-1.98, 2.03, 0],
  [-1.42, 2.03, 0],
  [-0.86, 2.03, 0],
  [-1.98, 1.57, 0],
  [-1.42, 1.57, 0],
  [-0.86, 1.57, 0],
];
const corkTex = () =>
  canvasTex('vc-cork', 512, 300, (g) => {
    g.fillStyle = '#c99a62';
    g.fillRect(0, 0, 512, 300);
    for (let i = 0; i < 2500; i++) {
      g.fillStyle = rnd(i) < 0.5 ? 'rgba(120,80,40,0.25)' : 'rgba(240,200,150,0.25)';
      g.fillRect(rnd(i * 3.7) * 512, rnd(i * 5.3) * 300, 2, 2);
    }
  });
export const Cork: React.FC<{z: number}> = ({z}) => (
  <group position={[BOARD.x, BOARD.y, z]} userData={{float: true}}>
    <RBox w={BOARD.w + 0.06} h={BOARD.h + 0.06} d={0.03} r={0.01} at={[0, -(BOARD.h + 0.06) / 2, 0.015]} color="#8a5a36" shadow={false} />
    <mesh position={[0, 0, 0.032]} userData={{lintSkip: true}}>
      <planeGeometry args={[BOARD.w, BOARD.h]} />
      <meshStandardMaterial map={corkTex()} roughness={1} />
    </mesh>
  </group>
);

// 差し出し→貼る。cam: pos/look。k: 0=差し出し中 → 1=板の上
export const Card: React.FC<{id: number; st: number; k: number; o: number; camPos: V3; camLook: V3; slot: V3; wallZ: number; aspect: number; fov: number}> = ({id, st, k, o, camPos, camLook, slot, wallZ, aspect, fov}) => {
  if (o <= 0.001) return null;
  const P = new THREE.Vector3(...camPos);
  const F = new THREE.Vector3(...camLook).sub(P).normalize();
  const R = new THREE.Vector3().crossVectors(F, new THREE.Vector3(0, 1, 0)).normalize();
  const U = new THREE.Vector3().crossVectors(R, F).normalize();
  const d = 1.0;
  const vh = 2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * d;
  const vw = vh * aspect;
  // 画面の左上（字幕・右上の札とかぶらない所）
  const pres = P.clone().add(F.clone().multiplyScalar(d)).add(R.clone().multiplyScalar(-vw / 2 + CW / 2 + 0.05)).add(U.clone().multiplyScalar(vh / 2 - CH / 2 - 0.05));
  const qPres = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(R, U, F.clone().negate()));
  const wall = new THREE.Vector3(slot[0], slot[1], wallZ + 0.05);
  const qWall = new THREE.Quaternion();
  const kk = k * k * (3 - 2 * k);
  const p = pres.clone().lerp(wall, kk);
  const q = qPres.clone().slerp(qWall, kk);
  const s = (1 - 0.45 * kk) * (0.85 + 0.15 * o); // 板の上では小さく
  const onWall = kk > 0.98;
  return (
    <group position={p} quaternion={q} scale={s} userData={{float: true}}>
      <mesh userData={{lintSkip: true}} renderOrder={onWall ? 0 : 10}>
        <planeGeometry args={[CW, CH]} />
        {onWall ? (
          <meshStandardMaterial map={cardTex(id, st)} roughness={0.95} />
        ) : (
          <meshBasicMaterial map={cardTex(id, st)} transparent opacity={o} toneMapped={false} depthTest={kk > 0.5} />
        )}
      </mesh>
    </group>
  );
};
