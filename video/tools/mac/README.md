# Mac の書き出し係（~/Movies/_auto/bin に置いてあるものの控え）
- jobs.mjs : ~/Movies/_auto/jobs/inbox のジョブを1つずつ実行し、jobs/status.json に空き状況を書く。
- install_jobs.sh : launchd（com.koh.autojobs、1分ごと＋inbox変化で起動）に登録する。声の係（worker.sh）から1回だけ呼ばれる。
- 使い方は tools/where.mjs と cloud_render.sh と合わせて、ルールのメモ（非公開）に書いてある。
