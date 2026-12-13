# Mac の書き出し係（~/Movies/_auto/bin に置いてあるものの控え）
- jobs.mjs : ~/Movies/_auto/jobs/inbox のジョブを1つずつ実行し、jobs/status.json に空き状況を書く。
- install_jobs.sh : launchd（com.koh.autojobs、1分ごと＋inbox変化で起動）に登録する。声の係（worker.sh）から1回だけ呼ばれる。
- 使い方は tools/where.mjs と cloud_render.sh と合わせて、ルールのメモ（非公開）に書いてある。
- gen_thumb.mjs : 自動サムネ。指示のJSON → 背景（APIキーがあれば画像生成、無ければ手元の画像／本編の3Dの1コマ）＋ src/AutoThumb.tsx の字（ヒラギノ角ゴ W9）→ 1920x1080 JPEG（2MB未満）。Mac の ~/Movies/超知能/tools/gen_thumb.mjs に置き、書き出しウォッチャーの THUMB_SPEC= / THUMB_ONLY=1 から呼ぶ。APIキーは ~/.config/zenya/keys.env（リポジトリに置かない）。
