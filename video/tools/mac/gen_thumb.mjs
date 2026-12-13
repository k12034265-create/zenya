#!/usr/bin/env node
// 自動サムネ（Macで動かす）: 指示のJSON 1つ → 1920x1080 JPEG（2MB未満）
//   1. 背景の1枚を用意する（上から順に、できた物を使う）
//      a. bg.prompt があり、APIキーがあれば画像生成（Gemini → だめなら OpenAI）
//      b. bg.image（手元の画像ファイル）
//      c. bg.still（本編の3Dを Remotion で1コマ書き出す: entry / comp / frame）
//   2. src/indexAutoThumb.ts の AutoThumb で字を重ねる（ヒラギノ角ゴ W9＝zheavy()、Macでしか書き出せない）
//   3. 書き出しログで W9 が使われたか確かめ、JPEG 1920x1080・2MB未満にして out に置く
// 使い方: node gen_thumb.mjs thumb.json
// 結果は標準出力に THUMB_OUT= / THUMB_BG_SOURCE= / THUMB_BYTES= / THUMB_FONT=OK
// APIキーは ~/.config/zenya/keys.env（GEMINI_API_KEY= / OPENAI_API_KEY=、chmod 600）か環境変数。リポジトリには置かない。
//
// 指示のJSON（例）:
// {
//   "name": "ep28",
//   "main_ok": "KOH「本編OK」2026-12-14 10:05",   ← 本編へのKOHのOK（言葉と日時）。無いと止める
//   "out": "/Users/haruki/Movies/超知能/ep28_サムネ.jpg",
//   "lines": ["2028年まで", "AGI確率[70%]"],      ← [ ] の所が赤。最後の行が一番大きい
//   "band": "Google最高科学者 × 5つの前兆",
//   "side": "left", "effect": "none",               ← effect は none / crack
//   "bg": { "prompt": "…", "image": "/path/bg.png", "still": {"entry": "src/index28.ts", "comp": "Ep28Thumb", "frame": 0} },
//   "provider": "auto"                              ← auto / gemini / openai / none（none＝画像生成しない）
// }
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

const HOME = os.homedir();
const VIDEO_DIR = process.env.ZENYA_VIDEO_DIR || path.join(HOME, 'Movies/超知能/video');
const COMP_DIR = path.join(VIDEO_DIR, 'node_modules/@remotion/compositor-darwin-arm64');
const REMOTION = path.join(VIDEO_DIR, 'node_modules/@remotion/cli/remotion-cli.js');
const KEYS_FILE = process.env.ZENYA_KEYS || path.join(HOME, '.config/zenya/keys.env');
const MAX_BYTES = 2 * 1024 * 1024 - 32 * 1024; // 2MB に少し余裕
const STYLE =
  ' Cinematic film still, 16:9, dark moody scene lit by a single spotlight, subtle film grain, photorealistic, restrained glow.' +
  ' The main subject sits on the RIGHT half; the LEFT 45% is dark and empty for a headline.' +
  ' Absolutely no text, letters, numbers, logos or watermarks anywhere in the image.';

const die = (m, code = 1) => {
  console.error('ERROR: ' + m);
  process.exit(code);
};
const log = (m) => console.error('>>> ' + m);

// ---------- 指示を読む ----------
const specPath = process.argv[2];
if (!specPath) die('使い方: node gen_thumb.mjs thumb.json');
let spec;
try {
  spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
} catch (e) {
  die(`指示のJSONが読めません: ${e.message}`);
}
if (!String(spec.main_ok || '').match(/\d{4}-\d{2}-\d{2}/))
  die('main_ok に本編へのKOHのOK（言葉と日時 YYYY-MM-DD）がありません。サムネは本編のOKの後に作る決まりです', 5);
if (!Array.isArray(spec.lines) || !spec.lines.length) die('lines（サムネの字）がありません');
if (!spec.out) die('out（書き出し先）がありません');
const name = String(spec.name || 'thumb').replace(/[^\w\-ぁ-んァ-ヶ一-龠]/g, '_');
const outPath = path.resolve(spec.out);
const outDir = path.dirname(outPath);
fs.mkdirSync(outDir, {recursive: true});
const bgSpec = spec.bg || {};
const provider = spec.provider || 'auto';

// ---------- APIキー（環境変数 → keys.env） ----------
const keys = {GEMINI_API_KEY: process.env.GEMINI_API_KEY || '', OPENAI_API_KEY: process.env.OPENAI_API_KEY || ''};
if (fs.existsSync(KEYS_FILE)) {
  for (const line of fs.readFileSync(KEYS_FILE, 'utf8').split('\n')) {
    const m = line.match(/^\s*(GEMINI_API_KEY|OPENAI_API_KEY)\s*=\s*"?([^"\s]+)"?\s*$/);
    if (m && !keys[m[1]]) keys[m[1]] = m[2];
  }
}

// ---------- 背景: 画像生成 ----------
async function genGemini(prompt) {
  const models = (process.env.GEMINI_IMAGE_MODEL || 'gemini-2.5-flash-image,gemini-3.1-flash-image-preview').split(',');
  for (const model of models) {
    log(`Gemini ${model} で背景を生成…`);
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: {'content-type': 'application/json', 'x-goog-api-key': keys.GEMINI_API_KEY},
      body: JSON.stringify({
        contents: [{parts: [{text: prompt}]}],
        generationConfig: {responseModalities: ['IMAGE'], imageConfig: {aspectRatio: '16:9'}},
      }),
    }).catch((e) => ({ok: false, status: 0, text: async () => e.message}));
    if (!r.ok) {
      const t = (await r.text()).slice(0, 300).replace(/\s+/g, ' ');
      log(`Gemini ${model} 失敗 (${r.status}): ${t}`);
      continue;
    }
    const j = await r.json();
    const part = (j.candidates?.[0]?.content?.parts || []).find((p) => p.inlineData?.data);
    if (part) return Buffer.from(part.inlineData.data, 'base64');
    log(`Gemini ${model}: 画像が返ってきませんでした`);
  }
  return null;
}
async function genOpenAI(prompt) {
  const model = process.env.OPENAI_IMAGE_MODEL || 'gpt-image-1';
  log(`OpenAI ${model} で背景を生成…`);
  const r = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: {'content-type': 'application/json', authorization: `Bearer ${keys.OPENAI_API_KEY}`},
    body: JSON.stringify({model, prompt, size: '1536x1024', n: 1}),
  }).catch((e) => ({ok: false, status: 0, text: async () => e.message}));
  if (!r.ok) {
    log(`OpenAI 失敗 (${r.status}): ${(await r.text()).slice(0, 300).replace(/\s+/g, ' ')}`);
    return null;
  }
  const j = await r.json();
  return j.data?.[0]?.b64_json ? Buffer.from(j.data[0].b64_json, 'base64') : null;
}

function run(cmd, args, opts = {}) {
  const env = {
    ...process.env,
    PATH: `${path.dirname(process.execPath)}:${COMP_DIR}:/usr/bin:/bin:/usr/sbin:/sbin:${process.env.PATH || ''}`,
    DYLD_LIBRARY_PATH: `${COMP_DIR}:${process.env.DYLD_LIBRARY_PATH || ''}`,
  };
  return spawnSync(cmd, args, {cwd: VIDEO_DIR, env, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, ...opts});
}

async function makeBackground() {
  const bgOut = path.join(outDir, `${name}_サムネ元画像`);
  if (bgSpec.prompt && provider !== 'none') {
    const prompt = bgSpec.prompt + STYLE;
    let buf = null;
    let src = '';
    if ((provider === 'auto' || provider === 'gemini') && keys.GEMINI_API_KEY) {
      buf = await genGemini(prompt);
      src = 'gemini';
    }
    if (!buf && (provider === 'auto' || provider === 'openai') && keys.OPENAI_API_KEY) {
      buf = await genOpenAI(prompt);
      src = 'openai';
    }
    if (buf) {
      const f = bgOut + '.png';
      fs.writeFileSync(f, buf);
      fs.writeFileSync(bgOut + '_プロンプト.txt', prompt + '\n');
      return {file: f, src};
    }
    if (!keys.GEMINI_API_KEY && !keys.OPENAI_API_KEY) log(`APIキーが無いので画像生成は飛ばします（${KEYS_FILE}）`);
    else log('画像生成ができなかったので、次の背景にします');
  }
  if (bgSpec.image) {
    if (!fs.existsSync(bgSpec.image)) die(`bg.image がありません: ${bgSpec.image}`);
    return {file: path.resolve(bgSpec.image), src: 'image'};
  }
  if (bgSpec.still) {
    const {entry, comp, frame = 0} = bgSpec.still;
    const f = bgOut + '_3D.png';
    log(`本編の3Dから背景を1コマ書き出し: ${entry} ${comp} frame=${frame}`);
    const r = run(process.execPath, [REMOTION, 'still', entry, comp, f, `--frame=${frame}`], {stdio: ['ignore', 'inherit', 'inherit']});
    if (r.status !== 0 || !fs.existsSync(f)) die('背景の3Dの書き出しに失敗しました');
    return {file: f, src: 'still'};
  }
  die('背景がありません（bg.prompt＋APIキー / bg.image / bg.still のどれかが要ります）', 2);
}

// ---------- 字を重ねて書き出す ----------
async function main() {
  if (process.platform !== 'darwin') die('サムネの字（ヒラギノ角ゴ W9）は Mac でしか書き出せません');
  if (!fs.existsSync(REMOTION)) die(`Remotion がありません: ${REMOTION}`);
  if (!fs.existsSync(path.join(VIDEO_DIR, 'src/indexAutoThumb.ts'))) die(`${VIDEO_DIR}/src/indexAutoThumb.ts がありません`);
  const bg = await makeBackground();
  log(`背景: ${bg.src} ${bg.file}`);

  const tmpPub = path.join(VIDEO_DIR, 'public/_autothumb');
  fs.mkdirSync(tmpPub, {recursive: true});
  const bgName = `bg_${Date.now()}${path.extname(bg.file) || '.png'}`;
  fs.copyFileSync(bg.file, path.join(tmpPub, bgName));
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'autothumb-'));
  const props = {bg: `_autothumb/${bgName}`, lines: spec.lines, band: spec.band, side: spec.side, effect: spec.effect, shade: spec.shade};
  const propsFile = path.join(work, 'props.json');
  fs.writeFileSync(propsFile, JSON.stringify(props));
  const png = path.join(work, 'thumb.png');
  const logFile = path.join(outDir, `${name}_サムネ書き出し.log`);
  try {
    log('字を重ねて書き出し（AutoThumb）…');
    const r = run(process.execPath, [REMOTION, 'still', 'src/indexAutoThumb.ts', 'AutoThumb', png, `--props=${propsFile}`, '--log=verbose']);
    fs.writeFileSync(logFile, (r.stdout || '') + '\n' + (r.stderr || ''));
    if (r.status !== 0 || !fs.existsSync(png)) die(`AutoThumb の書き出しに失敗（ログ: ${logFile}）`);
    const lg = fs.readFileSync(logFile, 'utf8');
    if (lg.includes('ZENYA_FONT_MISSING') || !lg.includes('ZENYA_FONT_OK HiraginoSans-W9'))
      die(`ヒラギノ角ゴ W9 で書き出せたか確認できません（ログ: ${logFile}）`);

    // JPEG 1920x1080・2MB未満
    const ffmpeg = path.join(COMP_DIR, 'ffmpeg');
    let ok = false;
    for (const q of [2, 3, 4, 5, 7, 9, 12]) {
      const r2 = run(ffmpeg, ['-v', 'error', '-y', '-i', png, '-vf', 'scale=1920:1080:flags=lanczos', '-q:v', String(q), outPath]);
      if (r2.status === 0 && fs.existsSync(outPath) && fs.statSync(outPath).size < MAX_BYTES) {
        ok = true;
        break;
      }
    }
    if (!ok) {
      for (const q of [92, 85, 75, 65]) {
        spawnSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', String(q), '-z', '1080', '1920', png, '--out', outPath], {stdio: 'ignore'});
        if (fs.existsSync(outPath) && fs.statSync(outPath).size < MAX_BYTES) {
          ok = true;
          break;
        }
      }
    }
    if (!ok) die('2MB 未満の JPEG にできませんでした');
  } finally {
    fs.rmSync(path.join(tmpPub, bgName), {force: true});
    try { fs.rmdirSync(tmpPub); } catch {}
    fs.rmSync(work, {recursive: true, force: true});
  }
  const bytes = fs.statSync(outPath).size;
  console.log(`THUMB_OUT=${outPath}`);
  console.log(`THUMB_BG_SOURCE=${bg.src}`);
  console.log(`THUMB_BG=${bg.file}`);
  console.log(`THUMB_BYTES=${bytes}`);
  console.log('THUMB_FONT=OK');
}
main().catch((e) => die(e.stack || e.message));
