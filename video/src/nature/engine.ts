// 大自然の映像：WebGL2 で1コマを描く土台（Remotion からも確認用の道具からも同じ物を使う）
import {VERT, SCENE, DOWN, UP, FINAL} from './shaders';

export type V3 = [number, number, number];
export type Look = {
  t: number; cam: V3; tgt: V3; roll: number; focal: number;
  sun: V3; sunCol: V3; sunDisk: number; zen: V3; hor: V3; horSun: V3; glow: V3;
  stars: number; aur: number; cl: [number, number, number, number]; clOff: V3; clScale: number; clSteps: number;
  fog: V3; god: number; mist: number; wl: number; amb: V3; snow: number; cirrus: number; clStep: number; birds: number; shutter: number; csh: number;
};
export type Post = {exp: number; fade: number; bloom: number; tint: V3; sat: number};

const halton = (i: number, b: number) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

export function createEngine(canvas: HTMLCanvasElement, W: number, H: number) {
  canvas.width = W; canvas.height = H;
  const gl = canvas.getContext('webgl2', {antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'}) as WebGL2RenderingContext;
  if (!gl) throw new Error('WebGL2 が使えません');
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('浮動小数の描画先が使えません');
  gl.getExtension('EXT_float_blend');

  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(s));
    return s;
  };
  const vs = sh(gl.VERTEX_SHADER, VERT);
  const prog = (fs: string) => {
    const p = gl.createProgram()!; gl.attachShader(p, vs); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, 'aPos'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(p));
    const cache: Record<string, WebGLUniformLocation | null> = {};
    return {p, u: (n: string) => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(p, n)))};
  };
  const pScene = prog(SCENE), pDown = prog(DOWN), pUp = prog(UP), pFinal = prog(FINAL);

  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  // 雲用の3Dノイズ（決まった種から作るので毎回同じ）
  const N = 64; const data = new Uint8Array(N * N * N); let s = 0x9e3779b9;
  for (let i = 0; i < data.length; i++) { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; data[i] = ((t ^ (t >>> 14)) >>> 0) & 255; }
  const n3 = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, n3);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, N, N, N, 0, gl.RED, gl.UNSIGNED_BYTE, data);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, k, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const target = (w: number, h: number) => {
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('描画先を作れません');
    return {tex, fb, w, h};
  };
  const scene = target(W, H);
  const levels: ReturnType<typeof target>[] = [];
  { let w = W, h = H; for (let i = 0; i < 6; i++) { w = Math.max(2, Math.floor(w / 2)); h = Math.max(2, Math.floor(h / 2)); levels.push(target(w, h)); } }

  const tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3);

  function render(looks: Look[], post: Post, frame: number) {
    // 1) 景色：少しずつ時刻と位置をずらした絵を重ねて、ふちのギザギザを消し動きをなめらかにする
    gl.bindFramebuffer(gl.FRAMEBUFFER, scene.fb); gl.viewport(0, 0, W, H);
    gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(pScene.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_3D, n3); gl.uniform1i(pScene.u('uN3'), 0);
    const u = pScene.u; const S = looks.length;
    looks.forEach((L, si) => {
      gl.uniform2f(u('uRes'), W, H);
      gl.uniform2f(u('uJit'), S > 1 ? halton(si + 1, 2) - 0.5 : 0, S > 1 ? halton(si + 1, 3) - 0.5 : 0);
      gl.uniform1f(u('uT'), L.t); gl.uniform1f(u('uSeed'), (frame * 16 + si) % 4096); gl.uniform1f(u('uW'), 1 / S);
      gl.uniform3fv(u('uCam'), L.cam); gl.uniform3fv(u('uTgt'), L.tgt); gl.uniform1f(u('uRoll'), L.roll); gl.uniform1f(u('uFocal'), L.focal);
      gl.uniform3fv(u('uSun'), L.sun); gl.uniform3fv(u('uSunCol'), L.sunCol); gl.uniform1f(u('uSunDisk'), L.sunDisk);
      gl.uniform3fv(u('uZen'), L.zen); gl.uniform3fv(u('uHor'), L.hor); gl.uniform3fv(u('uHorSun'), L.horSun); gl.uniform3fv(u('uGlow'), L.glow);
      gl.uniform1f(u('uStars'), L.stars); gl.uniform1f(u('uAur'), L.aur);
      gl.uniform4fv(u('uCl'), L.cl); gl.uniform3fv(u('uClOff'), L.clOff); gl.uniform1f(u('uClScale'), L.clScale); gl.uniform1f(u('uClSteps'), L.clSteps);
      gl.uniform3fv(u('uFog'), L.fog); gl.uniform1f(u('uGod'), L.god); gl.uniform1f(u('uMist'), L.mist);
      gl.uniform1f(u('uWL'), L.wl); gl.uniform3fv(u('uAmb'), L.amb); gl.uniform1f(u('uSnow'), L.snow); gl.uniform1f(u('uCirrus'), L.cirrus); gl.uniform1f(u('uClStep'), L.clStep); gl.uniform1f(u('uBirds'), L.birds); gl.uniform1f(u('uCsh'), L.csh);
      // 重い1枚を小分けにして描く（GPUが固まったと見なされないように）
      const TX = 4, TY = 3; gl.enable(gl.SCISSOR_TEST);
      for (let ty = 0; ty < TY; ty++) for (let tx = 0; tx < TX; tx++) {
        const x0 = Math.floor((W * tx) / TX), x1 = Math.floor((W * (tx + 1)) / TX), y0 = Math.floor((H * ty) / TY), y1 = Math.floor((H * (ty + 1)) / TY);
        gl.scissor(x0, y0, x1 - x0, y1 - y0); tri(); gl.flush();
      }
      gl.disable(gl.SCISSOR_TEST);
    });
    gl.disable(gl.BLEND);
    // 2) 明るい所のにじみ
    gl.useProgram(pDown.p); gl.uniform1i(pDown.u('uTex'), 0); gl.activeTexture(gl.TEXTURE0);
    let src = scene;
    levels.forEach((lv, i) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, lv.fb); gl.viewport(0, 0, lv.w, lv.h);
      gl.bindTexture(gl.TEXTURE_2D, src.tex); gl.uniform2f(pDown.u('uPx'), 1 / src.w, 1 / src.h); gl.uniform1f(pDown.u('uThr'), i === 0 ? 1.0 : 0);
      tri(); src = lv;
    });
    gl.useProgram(pUp.p); gl.uniform1i(pUp.u('uTex'), 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = levels.length - 2; i >= 0; i--) {
      const dst = levels[i], s2 = levels[i + 1];
      gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb); gl.viewport(0, 0, dst.w, dst.h);
      gl.bindTexture(gl.TEXTURE_2D, s2.tex); gl.uniform2f(pUp.u('uPx'), 1 / s2.w, 1 / s2.h); tri();
    }
    gl.disable(gl.BLEND);
    // 3) 仕上げ
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(pFinal.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, scene.tex); gl.uniform1i(pFinal.u('uScene'), 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, levels[0].tex); gl.uniform1i(pFinal.u('uB0'), 1);
    gl.uniform2f(pFinal.u('uRes'), W, H); gl.uniform1f(pFinal.u('uExp'), post.exp); gl.uniform1f(pFinal.u('uFade'), post.fade);
    gl.uniform1f(pFinal.u('uFrame'), frame % 4096); gl.uniform1f(pFinal.u('uBloom'), post.bloom); gl.uniform3fv(pFinal.u('uTint'), post.tint); gl.uniform1f(pFinal.u('uSat'), post.sat);
    tri();
    gl.activeTexture(gl.TEXTURE0);
    const px = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); // 描き終わるまで待つ
  }
  return {render, gl};
}
