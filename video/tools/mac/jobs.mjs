// Macの「書き出し係」：~/Movies/_auto/jobs/inbox に置かれたジョブを1つずつ順番に実行する。
// launchd（com.koh.autojobs）から1分ごと＋inboxに置かれた時に起動される。
// 空き状況は ~/Movies/_auto/jobs/status.json に書く（クラウド側はこれを見てMacかクラウドかを決める）。
// ジョブ: {"name":"kodomo_full_v2","cwd":"~/Movies/zenya_kodomo/video","cmd":"node ... render ...",
//          "est_min":90,"light":false,"from":"子どもの回"}
//   light:true は2分以内の小さいジョブ（ほかの書き出し中でも割り込んで実行してよい）
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import {spawn, execSync} from 'node:child_process';
const HOME = os.homedir();
const J = path.join(HOME, 'Movies/_auto/jobs');
const D = (n) => path.join(J, n);
for (const d of ['inbox', 'running', 'done', 'error', 'log']) fs.mkdirSync(D(d), {recursive: true});
const NODE_DIR = path.join(HOME, 'Movies/超知能/tools/node/bin');
const now = () => new Date().toISOString();
const rd = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const exp = (p) => (p || '').replace(/^~(?=\/|$)/, HOME);

function mine() {
  // 今キューで動かしているジョブの子孫プロセス
  const set = new Set(); if (!running) return set;
  try {
    const rows = execSync('ps -axo pid=,ppid=', {encoding: 'utf8'}).trim().split('\n').map((l) => l.trim().split(/\s+/).map(Number));
    set.add(running.pid); let grew = true;
    while (grew) { grew = false; for (const [p, pp] of rows) if (set.has(pp) && !set.has(p)) { set.add(p); grew = true; } }
  } catch {}
  return set;
}
function others() {
  // キューの外で動いている書き出し（スレッドが直接始めたもの）。一時停止(T)も数える
  try {
    const my = mine();
    const out = execSync('ps -axo pid=,stat=,etime=,command=', {encoding: 'utf8'});
    return out.split('\n').filter((l) => /remotion-cli\.js (render|still)|remotion (render|still)|renderStill|renderMedia/.test(l) && !/jobs\.mjs/.test(l))
      .map((l) => { const m = l.trim().match(/^(\d+)\s+(\S+)\s+(\S+)\s+(.*)$/); return m ? {pid: +m[1], stat: m[2], etime: m[3], paused: m[2].includes('T'), cmd: m[4].slice(0, 200)} : null; })
      .filter((x) => x && !my.has(x.pid));
  } catch { return []; }
}
const queue = () => fs.readdirSync(D('inbox')).filter((f) => f.endsWith('.json'))
  .map((f) => ({f, t: fs.statSync(D('inbox/' + f)).mtimeMs})).sort((a, b) => a.t - b.t)
  .map(({f, t}) => ({...(rd(D('inbox/' + f)) || {}), file: f, queued: new Date(t).toISOString()}));

let running = null;
function writeStatus() {
  const q = queue(); const o = others();
  const runLeft = running ? Math.max(1, (running.est_min || 30) - (Date.now() - running.t0) / 60000) : 0;
  const s = {
    updated: now(), host: os.hostname(),
    running: running ? {name: running.name, from: running.from, started: new Date(running.t0).toISOString(), est_min: running.est_min, left_min: Math.round(runLeft), last_log: running.last} : null,
    queue: q.map((x) => ({name: x.name, from: x.from, est_min: x.est_min, light: !!x.light, queued: x.queued})),
    outside_renders: o,
    // Macが空くまでの目安（分）。キュー外の書き出しは残り時間が分からないので unknown_extra に数だけ出す
    free_in_min: Math.round(runLeft + q.filter((x) => !x.light).reduce((a, x) => a + (x.est_min || 30), 0)),
    unknown_extra: o.filter((x) => /render/.test(x.cmd) && !x.paused).length,
    paused_outside: o.filter((x) => x.paused).length,
  };
  fs.writeFileSync(D('status.json.tmp'), JSON.stringify(s, null, 1)); fs.renameSync(D('status.json.tmp'), D('status.json'));
}

// 二重起動を防ぐ（pidが生きていれば終了）
const LOCK = D('.lock');
try { const pid = +fs.readFileSync(LOCK, 'utf8'); if (pid && pid !== process.pid) { try { process.kill(pid, 0); writeStatusSafe(); process.exit(0); } catch {} } } catch {}
fs.writeFileSync(LOCK, String(process.pid));
function writeStatusSafe() { try { writeStatus(); } catch (e) { console.error(e); } }
process.on('exit', () => { try { if (+fs.readFileSync(LOCK, 'utf8') === process.pid) fs.unlinkSync(LOCK); } catch {} });

// 途中で落ちたジョブは inbox に戻す
for (const f of fs.readdirSync(D('running'))) if (f.endsWith('.json')) fs.renameSync(D('running/' + f), D('inbox/' + f));

async function main() {
  for (;;) {
    writeStatusSafe();
    const q = queue(); if (!q.length) return;
    const busyOutside = others().some((x) => !x.paused);
    const job = q.find((x) => x.light) || (busyOutside ? null : q[0]);
    if (!job) return; // キュー外の書き出しが終わるまで待つ（次の1分後にまた見る）
    const name = job.name || job.file.replace(/\.json$/, '');
    const jf = D('running/' + job.file); fs.renameSync(D('inbox/' + job.file), jf);
    const logf = D('log/' + name + '.log');
    const out = fs.openSync(logf, 'w');
    fs.writeSync(out, `${now()} 開始 ${name}\ncwd: ${job.cwd}\ncmd: ${job.cmd}\n`);
    const env = {...process.env, PATH: `${NODE_DIR}:/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin`, ZENYA_JOB: name};
    const ch = spawn('/bin/bash', ['-c', job.cmd], {cwd: exp(job.cwd) || HOME, env, stdio: ['ignore', out, out]});
    running = {name, from: job.from, est_min: job.est_min, t0: Date.now(), pid: ch.pid, last: ''};
    const tick = setInterval(() => {
      try { const t = fs.readFileSync(logf, 'utf8').replace(/\r/g, '\n').trim().split('\n'); running.last = t[t.length - 1].slice(0, 160); } catch {}
      writeStatusSafe();
    }, 30000);
    writeStatusSafe();
    const code = await new Promise((r) => ch.on('close', (c) => r(c)));
    clearInterval(tick);
    const min = ((Date.now() - running.t0) / 60000).toFixed(1);
    fs.appendFileSync(logf, `\n${now()} 終了 code=${code} ${min}分\n`);
    const rec = {...job, finished: now(), code, minutes: +min};
    fs.writeFileSync(jf, JSON.stringify(rec, null, 1));
    fs.renameSync(jf, D((code === 0 ? 'done/' : 'error/') + name + '.' + Date.now() + '.json'));
    fs.appendFileSync(D('history.tsv'), [now(), name, job.from || '', code, min, job.est_min || ''].join('\t') + '\n');
    running = null;
  }
}
main().then(() => { writeStatusSafe(); process.exit(0); }).catch((e) => { console.error(e); process.exit(1); });
