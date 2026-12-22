#!/bin/bash
# クラウドで bundle を作り、Mac で書き出す（＋物の当たり・車の向きの検査）ための荷物とジョブを作る。
# 使い方: tools/mac/push_bundle.sh <entry> <Composition id> <名前> <public-dir> [版] [--lint]
#   例: tools/mac/push_bundle.sh src/proto/wx2/indexF.ts WXF wxf /tmp/wxpub v11 --lint
#   public-dir は「その回で使う物だけ」を集めた public（声・bgm・画像・フォント・使うモデル）。丸ごとは重い。
# できる物: /mnt/project-files/_xfer_<名前>/ に <名前>.tgz.part_*（20MBずつ）と <名前>_<版>.json
# このあと（クラウドのセッションから）:
#   1) device_commit_files で part_* を ~/Movies/_auto/<名前>/ へ（force）
#   2) 同じく check_geom.mjs・check_vehicles.mjs を ~/Movies/_auto/<名前>/ へ（--lint のとき、初回だけ）
#   3) 最後に json を ~/Movies/_auto/jobs/inbox/ へ → jobs.mjs が1分以内に拾う
#   4) ~/Movies/_auto/jobs/log/<名前>_<版>.log に「終了」が出たら out/<名前>_<版>.mp4 を device_stage_files で受け取る
#   検査の結果は ~/Movies/_auto/<名前>/lint_<版>/{g1,g2,g3,v1,v2,v3}.txt（0〜21・21〜42・42〜62秒…を6並列）
# 注意（2026-12-19 天気の回で踏んだ）:
#   - bundle の .map を空にすると Mac で JSON エラーになる → ジョブ側で最小の sourcemap を書き戻している
#   - 検査を並べて回すと最初のコマで 30 秒の待ちを越えて落ちる → STILL_TIMEOUT=300000 を必ず付ける
#   - ジョブは1本ずつ。est_min の目安を大きく外すと止められることがあるので、検査つきは 60 にする
set -e
ENTRY=$1; ID=$2; NAME=$3; PUB=$4; V=${5:-v1}; LINT=$6
[ -z "$PUB" ] && { echo "使い方: push_bundle.sh <entry> <id> <名前> <public-dir> [版] [--lint]"; exit 2; }
cd "$(dirname "$0")/../.."
B=/tmp/macpush_$NAME; rm -rf $B; mkdir -p $B
npx remotion bundle "$ENTRY" --public-dir "$PUB" --out-dir $B/bundle >/dev/null 2>&1
find $B/bundle -name "*.map" -exec sh -c ': > "$1"' _ {} \;
(cd $B && tar czf $NAME.tgz bundle && split -b 20m $NAME.tgz $NAME.tgz.part_)
X=/mnt/project-files/_xfer_$NAME; mkdir -p $X; rm -f $X/$NAME.tgz.part_*; cp $B/$NAME.tgz.part_* $X/
[ "$LINT" = "--lint" ] && cp check_geom.mjs check_vehicles.mjs $X/
python3 - "$NAME" "$ID" "$V" "$LINT" "$X" <<'PY'
import json,sys
name,cid,v,lint,X=sys.argv[1:6]
A="$HOME/Movies/_auto/"+name
cmd=("set -e; cd "+A+" && rm -rf bundle && cat "+name+".tgz.part_* | tar xzf - && find bundle -name '*.map' -exec sh -c 'printf %s \"{\\\"version\\\":3,\\\"sources\\\":[],\\\"names\\\":[],\\\"mappings\\\":\\\"\\\"}\" > \"$1\"' _ {} \\; && mkdir -p out"
 " && cd $HOME/Movies/超知能/video && node node_modules/@remotion/cli/remotion-cli.js render "+A+"/bundle "+cid+" "+A+"/out/"+name+"_"+v+".mp4 --concurrency=3 --gl=angle --codec=h264 --crf=18 --audio-codec=aac")
if lint=='--lint':
  L=A+"/lint_"+v; S="--serve "+A+"/bundle --id "+cid+" --step 0.5"; parts=[]
  for sc,p in [('check_geom.mjs','g'),('check_vehicles.mjs','v')]:
    for i,(a,b) in enumerate([(0,21),(21,42),(42,9999)]):
      parts.append(f"node _lint_tmp/{sc} {S} --from {a} --to {b} --out {L}/{p}{i+1} > {L}/{p}{i+1}.log 2>&1 &")
  cmd+=(" && export STILL_TIMEOUT=300000 && rm -rf _lint_tmp "+L+" && mkdir -p _lint_tmp "+L+" && cp "+A+"/check_geom.mjs "+A+"/check_vehicles.mjs _lint_tmp/ && ("+" sleep 20; ".join(parts)+" wait; rm -rf _lint_tmp; echo LINT_DONE)")
j={"from":name+" "+v+("（書き出し＋検査）" if lint=='--lint' else "（書き出し）"),"cwd":"~/Movies/超知能/video","name":name+"_"+v,"light":False,"est_min":60 if lint=='--lint' else 15,"cmd":cmd}
json.dump(j,open(X+"/"+name+"_"+v+".json","w"),ensure_ascii=False,indent=1)
PY
ls -la $X
