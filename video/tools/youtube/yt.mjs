#!/usr/bin/env node
// YouTube を公式APIで扱う小さな道具（Studio の画面を自動操作しないため）。追加の npm は要らない（Node 18+ の fetch だけ）。
// 鍵と合鍵（client_secret.json・token.json）は Mac の ~/Movies/超知能/youtube/ に置き、git には入れない。
//
//   node yt.mjs auth                 … ブラウザでログインして「許可」（最初の1回と、合鍵が切れた時）
//   node yt.mjs whoami               … いまの合鍵がどのチャンネルか（上げる前に名前とIDを確かめる）
//   node yt.mjs stats                … 全動画の再生・高評価・コメント数と登録者数を取り、前回からの増減を出す（stats/日付.json）
//   node yt.mjs analytics <videoId>  … 1本の視聴時間・平均視聴時間・維持率・登録の増減（公開からの日数つき）
//   node yt.mjs review [videoId]     … 公開から最初の2日・7日の数字を（数字の遅れ3日を待って）同じ日数の最近10本の中央値と比べ、コメントも添える（review/日付.json）
//   node yt.mjs check <meta.json>    … 投稿の準備の検査（タイトル・説明欄のバイト数・チャプター・出典・AIの1行）
//   node yt.mjs upload <mp4> <meta.json> … check を通してから、必ず「非公開」で上げる。公開・予約は KOH のOKのあとに別の操作で
//   node yt.mjs schedule <videoId> <ISO日時> … 非公開の動画を予約公開にする（KOHのOKのあと）
//   node yt.mjs thumb <videoId> <jpg> … サムネを設定する
//   node yt.mjs meta <videoId> <meta.json> … Studioで上げた非公開の動画に、check を通したタイトル・説明欄・タグを入れる
//   ※Googleの監査を通っていないプロジェクトから upload した動画は「非公開（ロック）」になり公開できない。監査が通るまでは、ファイルだけKOHがStudioで上げ、残りを meta・thumb・schedule で行う
// meta.json: {"title":"…","description":"…","tags":["…"],"categoryId":"28","madeForKids":false,"containsSyntheticMedia":false,"short":false}
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import crypto from 'node:crypto';
import {execFile} from 'node:child_process';

const HOME = process.env.YT_HOME || path.join(os.homedir(), 'Movies', '超知能', 'youtube');
const SECRET = path.join(HOME, 'client_secret.json');
const TOKEN = path.join(HOME, 'token.json');
const CHANNEL_ID = 'UCN-rCDW7p2tsoUx8xyU9Nkg'; // 超知能の前夜。別のチャンネルの合鍵なら止める
const SCOPES = ['https://www.googleapis.com/auth/youtube', 'https://www.googleapis.com/auth/yt-analytics.readonly'];

fs.mkdirSync(HOME, {recursive: true});
const die = (m) => { console.error(m); process.exit(1); };

function client() {
  if (!fs.existsSync(SECRET)) {
    // ダウンロードしたばかりの鍵を見つけたら、決まった場所へ移す（Downloads に残さない）
    const dl = path.join(os.homedir(), 'Downloads');
    const f = fs.existsSync(dl) && fs.readdirSync(dl).filter((n) => /^client_secret_.*\.json$/.test(n))
      .map((n) => path.join(dl, n)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
    if (!f) die(`鍵がありません: ${SECRET}（Google Cloud の「JSON をダウンロード」で保存してから、もう一度）`);
    fs.renameSync(f, SECRET); fs.chmodSync(SECRET, 0o600);
    console.log(`鍵を ${SECRET} に移しました`);
  }
  const j = JSON.parse(fs.readFileSync(SECRET, 'utf8'));
  return j.installed || j.web;
}

async function tokenPost(params) {
  const r = await fetch('https://oauth2.googleapis.com/token', {method: 'POST', body: new URLSearchParams(params)});
  const j = await r.json();
  if (!r.ok) die(`合鍵の取得に失敗: ${j.error} ${j.error_description || ''}（node yt.mjs auth をやり直す）`);
  return j;
}

async function auth() {
  const c = client();
  const verifier = crypto.randomBytes(48).toString('base64url');
  const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
  const state = crypto.randomBytes(16).toString('hex');
  const server = http.createServer();
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const redirect = `http://127.0.0.1:${server.address().port}`;
  const url = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
    client_id: c.client_id, redirect_uri: redirect, response_type: 'code', scope: SCOPES.join(' '),
    access_type: 'offline', prompt: 'consent', code_challenge: challenge, code_challenge_method: 'S256', state,
  });
  console.log('ブラウザでログインして「許可」を押してください。開かなければこのURLを開く:\n' + url);
  execFile(process.platform === 'darwin' ? 'open' : 'xdg-open', [url], () => {});
  const code = await new Promise((ok, ng) => server.on('request', (req, res) => {
    const q = new URL(req.url, redirect).searchParams;
    if (!q.get('code') && !q.get('error')) { res.end(); return; }
    res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
    res.end('<p style="font:20px sans-serif">終わりました。このタブは閉じてかまいません。</p>');
    server.close();
    if (q.get('state') !== state) ng(new Error('state が合わない'));
    else if (q.get('error')) ng(new Error(q.get('error')));
    else ok(q.get('code'));
  }));
  const t = await tokenPost({code, client_id: c.client_id, client_secret: c.client_secret, redirect_uri: redirect,
    grant_type: 'authorization_code', code_verifier: verifier});
  t.expires_at = Date.now() + t.expires_in * 1000;
  fs.writeFileSync(TOKEN, JSON.stringify(t, null, 1), {mode: 0o600});
  console.log('合鍵を保存しました。');
  await whoami();
}

async function access() {
  if (!fs.existsSync(TOKEN)) die('合鍵がありません。先に node yt.mjs auth');
  const t = JSON.parse(fs.readFileSync(TOKEN, 'utf8'));
  if (t.expires_at && Date.now() < t.expires_at - 60e3) return t.access_token;
  const c = client();
  const n = await tokenPost({refresh_token: t.refresh_token, client_id: c.client_id, client_secret: c.client_secret, grant_type: 'refresh_token'});
  Object.assign(t, n, {expires_at: Date.now() + n.expires_in * 1000});
  fs.writeFileSync(TOKEN, JSON.stringify(t, null, 1), {mode: 0o600});
  return t.access_token;
}

async function api(url, opt = {}) {
  const r = await fetch(url, {...opt, headers: {Authorization: `Bearer ${await access()}`, ...(opt.headers || {})}});
  const txt = await r.text();
  if (!r.ok) die(`API エラー ${r.status}: ${txt.slice(0, 400)}`);
  return txt ? JSON.parse(txt) : {};
}
const YT = 'https://www.googleapis.com/youtube/v3';
// 取得した数字は30日より古いものを消す（プライバシーポリシーの約束）
function prune(dir, pre = '') {
  if (!fs.existsSync(dir)) return;
  const lim = Date.now() - 30 * 864e5;
  for (const f of fs.readdirSync(dir)) { const q = path.join(dir, f); if (f.endsWith('.json') && f.startsWith(pre) && fs.statSync(q).mtimeMs < lim) fs.unlinkSync(q); }
}


async function myChannel() {
  const j = await api(`${YT}/channels?part=snippet,statistics,contentDetails&mine=true`);
  const ch = j.items?.[0];
  if (!ch) die('この合鍵にチャンネルがありません');
  return ch;
}
async function whoami() {
  const ch = await myChannel();
  console.log(`チャンネル: ${ch.snippet.title}（${ch.id}）登録者 ${ch.statistics.subscriberCount}`);
  if (ch.id !== CHANNEL_ID) die(`× 超知能の前夜（${CHANNEL_ID}）ではありません。auth をやり直して正しいチャンネルを選ぶ`);
  return ch;
}

async function stats() {
  const ch = await whoami();
  const uploads = ch.contentDetails.relatedPlaylists.uploads;
  const ids = []; let page = '';
  do {
    const j = await api(`${YT}/playlistItems?part=contentDetails&maxResults=50&playlistId=${uploads}${page ? '&pageToken=' + page : ''}`);
    ids.push(...j.items.map((i) => i.contentDetails.videoId)); page = j.nextPageToken;
  } while (page);
  const vids = [];
  for (let i = 0; i < ids.length; i += 50) {
    const j = await api(`${YT}/videos?part=snippet,statistics,contentDetails,status&id=${ids.slice(i, i + 50).join(',')}`);
    vids.push(...j.items.map((v) => ({id: v.id, title: v.snippet.title, published: v.snippet.publishedAt, privacy: v.status.privacyStatus,
      duration: v.contentDetails.duration, views: +v.statistics.viewCount || 0, likes: +v.statistics.likeCount || 0, comments: +v.statistics.commentCount || 0})));
  }
  const dir = path.join(HOME, 'stats'); fs.mkdirSync(dir, {recursive: true});
  const prevF = fs.readdirSync(dir).filter((n) => n.endsWith('.json')).sort().pop();
  const prev = prevF ? JSON.parse(fs.readFileSync(path.join(dir, prevF), 'utf8')) : null;
  const now = {at: new Date().toISOString(), subscribers: +ch.statistics.subscriberCount, videos: vids};
  fs.writeFileSync(path.join(dir, now.at.replace(/[:.]/g, '-') + '.json'), JSON.stringify(now, null, 1)); prune(dir);
  const pv = new Map((prev?.videos || []).map((v) => [v.id, v]));
  const d = (a, b) => (b == null ? '' : ` (${a - b >= 0 ? '+' : ''}${a - b})`);
  console.log(`登録者 ${now.subscribers}${d(now.subscribers, prev?.subscribers)}${prev ? `  前回 ${prev.at}` : ''}`);
  for (const v of vids.sort((a, b) => b.published.localeCompare(a.published)))
    console.log(`${v.published.slice(0, 10)} ${v.privacy.padEnd(8)} 再生${v.views}${d(v.views, pv.get(v.id)?.views)} 高評価${v.likes} コメント${v.comments}  ${v.title}  ${v.id}`);
}

async function analytics(id) {
  if (!id) die('使い方: node yt.mjs analytics <videoId>');
  const v = (await api(`${YT}/videos?part=snippet,contentDetails&id=${id}`)).items?.[0];
  if (!v) die('動画が見つからない');
  const start = v.snippet.publishedAt.slice(0, 10), end = new Date().toISOString().slice(0, 10);
  const q = new URLSearchParams({ids: 'channel==MINE', startDate: start, endDate: end, filters: `video==${id}`,
    metrics: 'views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,subscribersGained,subscribersLost,likes,comments,shares'});
  const j = await api(`https://youtubeanalytics.googleapis.com/v2/reports?${q}`);
  const h = (j.columnHeaders || []).map((c) => c.name); const row = (j.rows || [])[0] || [];
  const hours = ((Date.now() - Date.parse(v.snippet.publishedAt)) / 36e5).toFixed(0);
  console.log(`${v.snippet.title}（公開から${hours}時間）`);
  h.forEach((k, i) => console.log(`  ${k}: ${row[i] ?? '-'}`));
  // 維持率の曲線（見られている割合が急に落ちる所を探す用）
  const rq = new URLSearchParams({ids: 'channel==MINE', startDate: start, endDate: end, filters: `video==${id}`,
    dimensions: 'elapsedVideoTimeRatio', metrics: 'audienceWatchRatio'});
  const rr = await api(`https://youtubeanalytics.googleapis.com/v2/reports?${rq}`);
  const curve = (rr.rows || []).map(([t, w]) => [+t, +w]);
  if (curve.length) {
    const at30 = curve.find(([t]) => t * parseDur(v.contentDetails.duration) >= 30);
    console.log(`  最初の30秒で残っている割合: ${at30 ? Math.round(at30[1] * 100) + '%' : '-'}`);
    fs.writeFileSync(path.join(HOME, `retention_${id}.json`), JSON.stringify(curve));
  }
}

// 公開後の振り返り（記事の付録C-8）：公開から48時間・7日の動画について、同じ日数の時点の数字を
// 最近10本（同じ種類＝本編/ショート）の中央値と比べ、最新のコメントも添えて review/日付.json に残す。
//   node yt.mjs review            … 今日が「公開から2日目・7日目」に当たる動画だけ
//   node yt.mjs review <videoId>  … その動画を、いまの経過日数で
async function report(id, start, end, metrics) {
  const q = new URLSearchParams({ids: 'channel==MINE', startDate: start, endDate: end, filters: `video==${id}`, metrics});
  const j = await api(`https://youtubeanalytics.googleapis.com/v2/reports?${q}`);
  const h = (j.columnHeaders || []).map((c) => c.name); const row = (j.rows || [])[0] || [];
  return Object.fromEntries(h.map((k, i) => [k, +row[i] || 0]));
}
const dayAdd = (iso, n) => new Date(Date.parse(iso.slice(0, 10)) + n * 864e5).toISOString().slice(0, 10);
const median = (a) => { const b = a.filter((x) => Number.isFinite(x)).sort((x, y) => x - y); if (!b.length) return null; const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
async function publicVideos() {
  const ch = await whoami();
  const uploads = ch.contentDetails.relatedPlaylists.uploads; const ids = []; let page = '';
  do {
    const j = await api(`${YT}/playlistItems?part=contentDetails&maxResults=50&playlistId=${uploads}${page ? '&pageToken=' + page : ''}`);
    ids.push(...j.items.map((i) => i.contentDetails.videoId)); page = j.nextPageToken;
  } while (page);
  const vids = [];
  for (let i = 0; i < ids.length; i += 50) {
    const j = await api(`${YT}/videos?part=snippet,contentDetails,status&id=${ids.slice(i, i + 50).join(',')}`);
    for (const v of j.items) {
      if (v.status.privacyStatus !== 'public') continue;
      const sec = parseDur(v.contentDetails.duration);
      vids.push({id: v.id, title: v.snippet.title, published: v.snippet.publishedAt, sec, short: sec <= 180});
    }
  }
  return vids.sort((a, b) => b.published.localeCompare(a.published));
}
async function review(only) {
  const vids = await publicVideos();
  const today = new Date().toISOString().slice(0, 10);
  const ageDays = (v) => Math.round((Date.parse(today) - Date.parse(v.published.slice(0, 10))) / 864e5);
  // Analytics の数字は2〜3日遅れて入るので、公開5日目に「最初の2日」、10日目に「最初の7日」を見る
  const LAG = 3, win = (v) => ageDays(v) - LAG;
  const targets = only ? vids.filter((v) => v.id === only) : vids.filter((v) => [2, 7].includes(win(v)));
  if (!targets.length) { console.log('今日は振り返る動画なし（最初の2日・7日の数字がそろった動画が無い）'); return; }
  const M = 'views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,subscribersGained,likes,comments,shares';
  const out = [];
  for (const v of targets) {
    const n = only ? Math.max(1, ageDays(v) - LAG) : win(v);
    const me = await report(v.id, v.published.slice(0, 10), dayAdd(v.published, n), M);
    const peers = vids.filter((p) => p.short === v.short && p.published < v.published && ageDays(p) >= n + LAG).slice(0, 10);
    const pr = [];
    for (const p of peers) pr.push(await report(p.id, p.published.slice(0, 10), dayAdd(p.published, n), M));
    const med = Object.fromEntries(M.split(',').map((k) => [k, ((m) => m == null ? null : +m.toFixed(1))(median(pr.map((r) => r[k])))]));
    const ratio = Object.fromEntries(M.split(',').map((k) => [k, med[k] ? +(me[k] / med[k]).toFixed(2) : null]));
    const cr = await fetch(`${YT}/commentThreads?part=snippet&order=time&maxResults=20&videoId=${v.id}`, {headers: {Authorization: `Bearer ${await access()}`}});
    const cj = cr.ok ? await cr.json() : {items: []}; // コメントを切っている動画は空で続ける
    const comments = (cj.items || []).map((c) => c.snippet.topLevelComment.snippet.textOriginal.slice(0, 200));
    const r = {id: v.id, title: v.title, short: v.short, days: n, me, median10: med, ratio, peers: peers.length, comments};
    out.push(r);
    console.log(`\n${v.short ? '［ショート］' : '［本編］'}${v.title}（最初の${n}日・比べた本数${peers.length}）`);
    for (const k of ['views', 'averageViewPercentage', 'averageViewDuration', 'subscribersGained', 'comments'])
      console.log(`  ${k}: ${me[k]}  中央値 ${med[k] ?? '-'}  比 ${ratio[k] ?? '-'}`);
    if (comments.length) console.log(`  最新コメント ${comments.length}件:\n    - ` + comments.slice(0, 5).join('\n    - '));
  }
  const dir = path.join(HOME, 'review'); fs.mkdirSync(dir, {recursive: true});
  const f = path.join(dir, `${today}.json`); fs.writeFileSync(f, JSON.stringify(out, null, 1)); prune(dir); prune(HOME, 'retention_');
  console.log(`\n保存: ${f}`);
}
const parseDur = (iso) => { const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/) || []; return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0); };

// 投稿の準備の検査：タイトル100字・説明欄5,000バイト・チャプター（0:00から3つ以上、各10秒以上）・出典URL・AIで作った1行
function checkMeta(meta) {
  const ng = []; const d = meta.description || ''; const t = meta.title || '';
  if (!t) ng.push('タイトルが空'); if (t.length > 100) ng.push(`タイトルが${t.length}字（100字まで）`);
  const b = Buffer.byteLength(d); if (b > 5000) ng.push(`説明欄が${b}バイト（5,000バイトまで。日本語はおよそ1,600字）`);
  if (/[<>]/.test(d + t)) ng.push('タイトルか説明欄に < > がある（YouTubeが受け付けない）');
  const ch = [...d.matchAll(/^\s*((?:\d+:)?\d{1,2}:\d{2})\s+\S/gm)].map((m) => m[1].split(':').reduce((a, x) => a * 60 + +x, 0));
  if (!meta.short) {
    if (ch.length < 3) ng.push(`チャプターが${ch.length}個（0:00から3つ以上）`);
    else if (ch[0] !== 0) ng.push('チャプターの最初が0:00でない');
    else if (ch.some((x, i) => i && x - ch[i - 1] < 10)) ng.push('10秒未満のチャプターがある');
  }
  if (!/https?:\/\//.test(d) && !meta.short) ng.push('出典のURLが1つも無い');
  if (!/AI/.test(d.split('\n').slice(-3).join('\n'))) ng.push('説明欄の最後の3行に「AIを使って制作」の1行が無い');
  return ng;
}
async function check(metaF) {
  const ng = checkMeta(JSON.parse(fs.readFileSync(metaF, 'utf8')));
  if (ng.length) { console.log('投稿の準備NG:'); ng.forEach((m) => console.log('  × ' + m)); process.exit(1); }
  console.log('投稿の準備OK');
}

async function upload(mp4, metaF) {
  if (!mp4 || !metaF) die('使い方: node yt.mjs upload <mp4> <meta.json>');
  const meta = JSON.parse(fs.readFileSync(metaF, 'utf8'));
  const ng = checkMeta(meta); if (ng.length) die('投稿の準備NG: ' + ng.join(' / '));
  await whoami();
  const body = {
    snippet: {title: meta.title, description: meta.description || '', tags: meta.tags || [], categoryId: meta.categoryId || '28', defaultLanguage: 'ja', defaultAudioLanguage: 'ja'},
    status: {privacyStatus: 'private', selfDeclaredMadeForKids: !!meta.madeForKids, containsSyntheticMedia: !!meta.containsSyntheticMedia},
  };
  const size = fs.statSync(mp4).size;
  const init = await fetch(`https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status`, {
    method: 'POST', headers: {Authorization: `Bearer ${await access()}`, 'Content-Type': 'application/json; charset=UTF-8',
      'X-Upload-Content-Length': String(size), 'X-Upload-Content-Type': 'video/mp4'}, body: JSON.stringify(body)});
  if (!init.ok) die(`アップロード開始に失敗 ${init.status}: ${(await init.text()).slice(0, 400)}`);
  const loc = init.headers.get('location');
  const r = await fetch(loc, {method: 'PUT', headers: {Authorization: `Bearer ${await access()}`, 'Content-Type': 'video/mp4', 'Content-Length': String(size)},
    body: fs.createReadStream(mp4), duplex: 'half'});
  const j = await r.json();
  if (!r.ok) die(`アップロード失敗 ${r.status}: ${JSON.stringify(j).slice(0, 400)}`);
  console.log(`非公開で上げました: https://youtu.be/${j.id}  （公開・予約は KOH のOKのあと schedule で）`);
}

async function schedule(id, when) {
  if (!id || !when || Number.isNaN(Date.parse(when))) die('使い方: node yt.mjs schedule <videoId> <ISO日時 例 2026-12-16T17:00:00+09:00>');
  await whoami();
  const v = (await api(`${YT}/videos?part=status&id=${id}`)).items?.[0];
  if (!v) die('動画が見つからない');
  const status = {...v.status, privacyStatus: 'private', publishAt: new Date(when).toISOString()};
  await api(`${YT}/videos?part=status`, {method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({id, status})});
  console.log(`予約しました: ${id} → ${when}`);
}

async function thumb(id, jpg) {
  if (!id || !jpg) die('使い方: node yt.mjs thumb <videoId> <jpg>');
  await whoami();
  const r = await fetch(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${id}`, {method: 'POST',
    headers: {Authorization: `Bearer ${await access()}`, 'Content-Type': jpg.endsWith('.png') ? 'image/png' : 'image/jpeg'}, body: fs.readFileSync(jpg)});
  if (!r.ok) die(`サムネ設定に失敗 ${r.status}: ${(await r.text()).slice(0, 300)}`);
  console.log('サムネを設定しました');
}

async function meta(id, metaF) {
  if (!id || !metaF) die('使い方: node yt.mjs meta <videoId> <meta.json>');
  const m = JSON.parse(fs.readFileSync(metaF, 'utf8'));
  const ng = checkMeta(m); if (ng.length) die('投稿の準備NG: ' + ng.join(' / '));
  await whoami();
  const v = (await api(`${YT}/videos?part=snippet,status&id=${id}`)).items?.[0];
  if (!v) die('動画が見つからない（このチャンネルの動画か確かめる）');
  if (v.status.privacyStatus === 'public') die('公開中の動画は書きかえない（KOHのOKがあれば Studio で）');
  const snippet = {title: m.title, description: m.description || '', tags: m.tags || [], categoryId: m.categoryId || v.snippet.categoryId || '28', defaultLanguage: 'ja', defaultAudioLanguage: 'ja'};
  const status = {...v.status, selfDeclaredMadeForKids: !!m.madeForKids, containsSyntheticMedia: !!m.containsSyntheticMedia};
  await api(`${YT}/videos?part=snippet,status`, {method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({id, snippet, status})});
  console.log(`タイトル・説明欄を入れました: ${id}（まだ非公開）`);
}

const [cmd, ...a] = process.argv.slice(2);
const cmds = {auth, whoami, stats, analytics, review, check, upload, schedule, thumb, meta};
if (!cmds[cmd]) die('使い方: node yt.mjs auth|whoami|stats|analytics|upload|meta|schedule|thumb|review（先頭のコメントを見る）');
await cmds[cmd](...a);
