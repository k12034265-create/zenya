// ゲートの道具（gate_check・bgm_level・check_bgm）が main より古い写しでないかを確かめる。
// 2026-12-12：回のブランチに昔の gate_check を写したまま使い、BGMを「声入りの平均」で測って
// 正しい動画（声の切れ目で -31.7dB→-34.8dB）を「差0.2dB」と止めた。main はすでに声の切れ目で測る形に直っていた。
// 判定: 各ファイルが origin/main と同じ中身、または origin/main でそのファイルを最後に変えたコミットを取り込み済みなら合格。
// どちらでもなければ止めて、揃えるコマンドを出す。git が使えない・origin/main が無いときは注意だけ出して続ける。
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const FILES = ['gate_check.mjs', 'bgm_level.mjs', 'check_bgm.sh', 'tools_fresh.mjs'];

const git = (cwd, args, timeout = 20000) => {
  const r = spawnSync('git', args, {cwd, encoding: 'utf8', timeout, env: {...process.env, GIT_TERMINAL_PROMPT: '0'}});
  return {ok: r.status === 0, out: String(r.stdout || '').trim()};
};

export function toolsFresh() {
  const toolsDir = path.dirname(fileURLToPath(import.meta.url));
  const top = git(toolsDir, ['rev-parse', '--show-toplevel']);
  if (!top.ok) return {ok: true, warn: 'git が使えないので、ゲートの道具が main と同じかは確かめていない'};
  const root = top.out;
  git(root, ['fetch', '-q', 'origin', 'main:refs/remotes/origin/main']);   // 失敗しても手元の origin/main で比べる
  if (!git(root, ['rev-parse', '--verify', '-q', 'origin/main']).ok) return {ok: true, warn: 'origin/main が無いので、ゲートの道具が main と同じかは確かめていない'};
  const rel = path.relative(root, toolsDir);
  const stale = [];
  for (const f of FILES) {
    const p = path.posix.join(rel.split(path.sep).join('/'), f);
    const onMain = git(root, ['cat-file', '-e', `origin/main:${p}`]).ok;
    if (!onMain) continue;                                           // main にまだ無い物は比べない
    if (git(root, ['diff', '--quiet', 'origin/main', '--', p]).ok) continue;   // 手元の中身が main と同じ
    const last = git(root, ['log', '-1', '--format=%H', 'origin/main', '--', p]).out;
    if (last && git(root, ['merge-base', '--is-ancestor', last, 'HEAD']).ok) continue; // main の直しを取り込んだ上での変更
    stale.push(p);
  }
  if (!stale.length) return {ok: true};
  return {ok: false, msg: `ゲートの道具が main より古い写し: ${stale.join(', ')}\n` +
    `  揃えるには（リポジトリの一番上で）: git fetch origin main && git checkout origin/main -- ${stale.join(' ')}\n` +
    '  ファイルの日時を書き換える・古い写しのまま回す、はしない。'};
}
