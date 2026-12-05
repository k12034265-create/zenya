// どこで動かすか（Mac かクラウドか）を決める。
// 使い方:
//   node tools/where.mjs --kind full --frames 40878 --status status.json
//   node tools/where.mjs --kind preview --frames 3600 --status offline
// kind: voice | thumb | still | preview | full
// status: Mac の ~/Movies/_auto/jobs/status.json の写し（device_bash で cat したもの）。届かなければ offline。
// 結果は1行のJSON: {"where":"mac"|"cloud","reason":"...","mac_min":..,"cloud_min":..}
import fs from 'node:fs';

const MAC_FPS = +(process.env.MAC_FPS || 7.5); // Mac（angle, 並列あり）の実測の目安
const CLOUD_FPS = +(process.env.CLOUD_FPS || 2.2); // クラウド tools/cloud_render.sh 4分割の実測の目安
const CLOUD_SETUP_MIN = 10; // npm ci・素材の受け渡し
const UNKNOWN_RENDER_MIN = 60; // キューの外で動いている書き出し1本の残り時間（分からないので仮置き）
const STALE_MIN = 3; // status がこれより古ければ Mac は切れているとみなす

const a = process.argv.slice(2);
const arg = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
const kind = arg('kind', 'full');
const frames = +arg('frames', 0);
const st = arg('status', 'offline');
const out = (where, reason, extra = {}) => { console.log(JSON.stringify({where, reason, ...extra})); process.exit(0); };

// 1) いつもクラウドでやるもの（Mac の列に並ばせない）
if (['voice', 'thumb', 'still'].includes(kind)) out('cloud', `${kind} はいつもクラウド（同じ声・同じ字で作れる）`);
if (kind === 'preview' && frames > 0 && frames <= 3 * 60 * 30) out('cloud', '3分以内の試作はいつもクラウド');

// 2) Mac が届くか
let s = null;
if (st !== 'offline') { try { s = JSON.parse(fs.readFileSync(st, 'utf8')); } catch { s = null; } }
const age = s ? (Date.now() - Date.parse(s.updated)) / 60000 : Infinity;
const cloudMin = Math.round(frames / CLOUD_FPS / 60 + CLOUD_SETUP_MIN);
if (!s || !(age <= STALE_MIN)) out('cloud', `Mac に届かない（状態が${isFinite(age) ? Math.round(age) + '分前' : '読めない'}）`, {cloud_min: cloudMin});

// 3) 待ち時間＋所要時間で比べる
const wait = (s.free_in_min || 0) + (s.unknown_extra || 0) * UNKNOWN_RENDER_MIN;
const macMin = Math.round(wait + frames / MAC_FPS / 60);
const why = `Mac: 待ち${Math.round(wait)}分＋書き出し${Math.round(frames / MAC_FPS / 60)}分＝${macMin}分 / クラウド: ${cloudMin}分`;
if (macMin <= cloudMin) out('mac', why, {mac_min: macMin, cloud_min: cloudMin});
out('cloud', why, {mac_min: macMin, cloud_min: cloudMin});
