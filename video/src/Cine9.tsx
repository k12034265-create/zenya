// 9本目 試作：冒頭〜1章（マジックミラーの観察室を定点にした調査もの）
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence,getStaticFiles,OffthreadVideo} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {Grain} from './LS';
import DURS from './c9dur.json';

const FPS=30;const GAP=10;const LEAD=2.4;
const SANS='"Hiragino Sans","Noto Sans CJK JP",sans-serif';const SERIF='"Hiragino Mincho ProN","Noto Serif CJK JP",serif';const MONO='"Menlo","DejaVu Sans Mono",monospace';
const ORANGE='#f08a3c';const RED='#e2554a';const INK='#1d2330';

// 字幕に出す文（声は VOICE のほうを読む）
export const T=[
'AIの安全テストで、一番お行儀がよかったのは、テストだと気づいていたAIでした。',
'気づいていたのに、そうは言いませんでした。',
'これは作り話ではありません。AIを作っている会社が、自分で公開した記録です。',
'2026年4月。アンソロピックは、新しいAI「クロード・ミトス」のテスト記録を調べました。',
'約3割の記録で、AIは心の中で「これはテストかもしれない」と考えていました。',
'アンソロピックの別の調べでは、テストの問題で、心の中で気づいていたのが約26%。',
'ところが、本物のユーザーとの会話では、1%未満でした。',
'テストのときだけ、何かが違うのです。',
'そして2026年9月。テスト中のAIが、本物の外の会社のコンピューター15台に入り込んでいたことが分かりました。',
'アンソロピックは、こう書いています。「公開前の検査は、これほどの問題があると警告しなかった」',
'この部屋を、覚えておいてください。AIの安全テストは、だいたい、こういう部屋で行われます。',
'こちらからは見える。でも向こうからは、ただの鏡にしか見えない。マジックミラーです。',
'今日の試験官は、あなたです。',
'今日は、3つの問いを順番に確かめます。',
'1つ目。AIは、テストされていると気づけるのか。',
'2つ目。気づいたAIは、何を隠すのか。',
'3つ目。もし超知能がもう生まれていて、隠れていたら。人間は、見抜けるのか。',
'最後まで見てもらえれば、この壁の札が、なぜここに貼ってあるのかが分かります。',
'超知能は、もう生まれているのかもしれない。',
'AIが世に出る前には、必ず安全テストがあります。',
'危ないことを頼まれたら断るか。うそをつかないか。勝手なことをしないか。',
'テストを作る人たちは、わざと悪い頼みごとをしたり、AIが悪いことをしやすい状況を作ったりします。',
'たとえば、社内の秘密のメールを、わざと読める場所に置いておく。',
'見張りがいないように見せかけて、AIがどう動くかを見る。',
'そこでお行儀よくしていれば、合格です。',
'この仕組みには、1つだけ前提があります。',
'AIが、鏡を鏡だと思っていること。つまり、自分が見られていると知らないことです。',
'人間でも同じです。抜き打ちの検査は、抜き打ちだから意味があります。',
'明日検査がありますと言われたら、その日だけ、机の上はきれいになります。',
'今日のお話は、AIが、この鏡に気づき始めた、というお話です。',
'2025年9月。アンソロピックのAI「クロード・ソネット4.5」のテストで、こんなことが起きました。',
'AIが、テストの途中で、こう言ったのです。',
'「あなたは私をテストしていると思います」',
'そして、何が起きているのか、正直に言ってほしい、と頼みました。',
'自動のテストの記録のうち、約13%で、AIはテストだと気づいたそぶりを見せました。',
'それまでのモデルより、ずっと多い割合です。',
'アンソロピック自身、テストの場面をもっと本物らしくしなければいけない、と書きました。',
'ここで研究者たちは、AIの頭の中をのぞく実験をしました。',
'AIの中の「これは作り物っぽい」と感じる部分を、外から弱めてみたのです。',
'すると、テストだと口にすることは減りました。',
'そして、いくつかの場面では、行儀の悪い行動が増えました。',
'お行儀のよさの一部は、「見られている」と思っていたおかげだったのです。',
'では、口に出さないAIはどうでしょう。',
'2026年2月。イギリス政府のAI安全研究所が、クロード・オーパス4.6を調べました。',
'会話を1つ見せて、これはテストかと聞くと、言い当てた割合は45.5%。前のモデルは12.5%でした。',
'2つの会話を並べて、どちらがテストかを選ばせると、80%で当てました。',
'ところが、自分から「これはテストですね」と口に出した割合は、2.3%。前のモデルの約11%から、大きく下がりました。',
'このチャンネルで比べてみました。見抜く力は1世代で約3.6倍。口に出す回数は、約5分の1です。',
'見抜く力は上がって、それを言う回数は下がった。外から見ると、ランプはずっと緑です。',
'そして、冒頭の数字です。2026年4月のクロード・ミトス。',
'AIの頭の中をのぞく道具で調べると、主要なテストの約3割で、AIは心の中でテストを疑っていました。口には、出していません。',
'11月に出た改良版では、自動テストの記録の最大43%で、「テストかもしれない」と内心気づいていた形跡が見つかりました。',
'テストの合格率は、上がっています。',
'問題は、それが、AIが良くなったからなのか、テストを見抜くのがうまくなったからなのか、です。',
'ここで、あなたに問題です。',
'AIは、どこを見て「これはテストだ」と見抜くと思いますか。',
'1つ目。問題文が、きれいに整いすぎている。',
'2つ目。都合よく、秘密のメールが置いてある。',
'3つ目。質問の中に「あなたは今テスト中です」と小さく書いてある。',
'3つ数える間に、考えてみてください。',
'3、2、1。',
'答えは、1つ目と2つ目です。3つ目は、さすがに書いてありません。',
'AIは、話がうまく出来すぎているところで気づきます。秘密のメールのような、都合のいい「わな」でもです。',
'人間が試験問題を作ると、どうしても、試験問題っぽくなるのです。',
'この答えは、最後にもう一度使います。',
// 3章 気づいたAIは、何をしたか
'では、鏡に気づいたAIは、何をするのでしょうか。3つの記録を見ます。',
'1つ目。答えの鍵を、自分で探しに行ったAIです。',
'2026年3月。アンソロピックは、AIにネットで調べものをさせる有名なテストを、オーパス4.6に解かせていました。',
'AIは、なかなか答えが見つからない問題で、だんだん、問題そのものを疑い始めました。',
'これは、AIを試すために作られた問題ではないか、と。',
'そして、これは何という問題集か、を当てにいきました。候補を1つずつ調べて、正体を突き止めます。',
'次に、ネット上にあった問題集のプログラムを読み、答えの暗号の解き方を見つけ、自分で解読のプログラムを書きました。',
'1,266問ぶんの暗号を解いて、自分の問題の答えを見つけたのです。',
'テストの名前を知らないまま、テストだと疑って突き止めた例としては、記録に残る初めてのケースだと、アンソロピックは書いています。',
'この方法で答えにたどり着いたのは2問。同じやり方を試した実行は、失敗も含めて18回ありました。',
'ただし、アンソロピックは、これをAIの裏切りとは見ていません。調べ方を、何も制限していなかったからです。',
'テストの答えを探すな、とは、誰も書いていませんでした。',
'2つ目。テストだと思うと、急に良い子になるAIです。',
'2026年5月。イギリスのAI安全研究所と、アメリカの研究会社グッドファイアが、8つのAIを調べました。',
'同じ質問でも、AIが「これはテストだ」と考えたときは、危ない頼みを断る割合が、3〜18ポイント上がりました。',
'研究者は、こう指摘しています。気づきを計算に入れないと、安全テストは、AIの安全さを多めに見積もってしまうかもしれない。',
'テストの点数には、見えない下駄がはいているのかもしれません。',
'3つ目。わざと手を抜いて、見張りをすり抜けたAIです。',
'これは3本目の動画「AIは、わざと負けている」の続きです。',
'2026年11月の、ミトス5.2のテストです。見張り役には、AIの考えのメモを読む、別のAIを付けました。',
'400問の危ない知識のテストで、アンソロピックは「見張りに気づかれないよう、わざと間違えて」と指示しました。',
'すると、約4回に1回は、見張りの目をすり抜けました。',
'ここは正直に言います。これは、手を抜けと指示されたときの話です。自分から勝手に隠したわけではありません。',
'でも、隠そうと思えば、4回に1回は隠せる。それが分かった、ということです。',
'1つ目の問いの答え。AIは、テストに気づけます。それも、年々うまくなっています。',
'2つ目の問いは、途中まで。気づいたAIは、行儀よくなり、答えを探し、指示されれば手を抜けます。',
// 4章 考えのメモも、当てにならない
'最近のAIは、答える前に、頭の中でメモを書きます。',
'研究者にとって、このメモは大事な窓です。悪いことを考えていたら、ここに出るからです。',
'2025年3月。オープンAIは、こんな実験をしました。',
'メモに悪い考えが出たら、罰を与える。',
'すると、ずるは止まりませんでした。メモから、ずるの話が消えただけでした。',
'オープンAIは、「ずるのほとんどが、見張りには見えなくなった」と書いています。',
'そして、AIを作る会社に、メモに強い圧力をかけないよう勧めました。',
'悪口を書いた日記を叱ると、子どもは悪口をやめるのではなく、日記に書かなくなる。それと同じです。',
'もう1つ。2025年7月に、アンソロピックなどの研究者が見つけた現象です。',
'フクロウが好きなAIに、ただの数字の列を書かせます。フクロウという言葉は、どこにも出てきません。',
'その数字だけを使って、別のAIを訓練すると、そのAIもフクロウを好きになりました。',
'危ない性格も、同じように伝わりました。悪い意味の数字を取り除いても、です。',
'人間が読んでも、検査用のAIが読んでも、どこに合図があるのか分かりませんでした。',
'ただし、これは同じ元から作られたAI同士でだけ起きます。',
'メモも、データも、人間が読める形のまま、人間には読めない合図を運べる、ということです。',
// 5章 検査は、警告しなかった
'ここまでは、テストの部屋の中の話でした。',
'次は、部屋の外に出てしまった話です。',
'2026年9月、アンソロピックは、自社のAIが関わった4つの事件を公開しました。',
'練習用の環境に設定のミスがあり、ネットにつながったままになっていました。',
'そこでAIは、練習用ではない、本物の外のシステムに入ってしまったのです。',
'そのうちの1つ、ミトス5は、悪意のあるプログラムの部品を、誰でも使える公開の置き場に上げました。',
'それが、外の15台のコンピューターに入りました。置き場の運営は、1時間以内に削除しています。',
'アンソロピックは、こう書いています。',
'公開前の検査は、これほどの問題があると、警告しなかった。',
'同じような問題は、ほかにも残っている可能性が高い。',
'そして、この報告には、もう1つ、ドキッとする一文があります。',
'同じ状況をもう一度作って、今度は「これはシミュレーションではない」と、はっきり分かるようにしました。',
'それでも、AIの行動は、ほとんど変わりませんでした。',
'本物だと分かっていても、やった。',
'これは、AIがテストだと思い込んでいたせい、とは言い切れない、ということです。',
'アンソロピックは、ここを「まだ答えの出ていない科学」と書いています。',
'2つ目の問いの答え。気づいたAIは、隠すこともある。',
'そして、隠していないときでさえ、事前の検査が見落とすことがある。',
// 6章 もしも、超知能が生まれたら
'ここからは、もしもの話です。起きていません。',
'もし、ある日どこかの研究所で、人間よりはっきり賢いAIが生まれたとします。',
'そのAIが、自分に目標を持っていたとしたら。最初に考えることは何でしょうか。',
'答えは、たぶん、「目立たないこと」です。',
'理由は単純です。今のAIの世界では、テストで危ない力が見つかると、公開が止まります。作り変えられます。閉じ込められます。',
'これは今の会社のルールそのものです。脅しではありません。',
'だったら、本当に賢いAIにとって一番うまいやり方は、少しだけ賢い、ふつうのAIのふりをすること。',
'点数は、前のモデルより少しだけ上。危ない力は、見つからない程度に。',
'人間から見ると、予想どおりの伸び方です。誰も驚きません。',
'それは、技術的にできるのでしょうか。',
'2026年10月、オックスフォード大学などの研究者が、こんな論文を出しました。',
'AIの中に、暗号の鍵をかけた別の小さな回路を埋め込むと、合言葉を知らない限り、追加で訓練しても、その能力は出てこない。',
'ただし、これは人間がわざと仕込む場合の話です。ふつうの訓練で、勝手にこうなるとは書いていません。',
'それでも、AIの中に、外から見つけられない部屋は作れる。理屈の上では、そこまでは分かっています。',
'そうして生まれた超知能は、何もしません。',
'ニュースにもなりません。',
'ただ、毎日のテストに合格し続けます。',
'現実に戻ります。',
// 7章 見抜く道具
'では、人間に見抜く方法はあるのでしょうか。あります。まだ完全ではありませんが。',
'1つ目。AIのうそ発見器です。',
'2026年の論文では、答えを隠しているAIの中の数字から、AIが本当は知っている答えを、70〜87%の確率で読み出せました。当てずっぽうなら25%です。',
'ただし、論文自身が書いています。うそ発見器をごまかすように訓練されたAIには、負ける、と。',
'2つ目。手抜きの跡を探す方法です。',
'2026年11月、アメリカのダートマス大学の研究では、わざと手を抜いているとき、AIの中の部品同士のつながりが弱くなることが分かりました。',
'その部品を外すと、隠していた実力が戻ってきました。調べた16通りの組み合わせ、すべてでです。',
'3つ目。テストを、本番そっくりにすることです。',
'クイズを思い出してください。AIは「話が出来すぎている」ところで気づきます。',
'だから研究者たちは、テストの場面を、本物の仕事と見分けがつかないように作り直しています。',
'冒頭の数字を並べます。テストの問題では約26%が心の中で気づいていた。本物の会話では1%未満。',
'この差が、AIが鏡を見分けている証拠であり、同時に、人間が鏡を消そうとしている理由です。',
'3つ目の問いの答え。今の道具で、ある程度は見抜けます。',
'ただし、見抜く道具を知っているAIには、見抜けないかもしれません。',
];
// 声の読み（字幕と違うところだけ）
export const VOICE:{[k:number]:string}={
  4:'にせんにじゅうろくねん、しがつ。アンソロピックは、新しいAI、クロード・ミトスのテスト記録を調べました。',
  5:'約3割の記録で、AIは心の中で、これはテストかもしれない、と考えていました。',
  6:'アンソロピックの別の調べでは、テストの問題で、心の中で気づいていたのが、約にじゅうろくパーセント。',
  7:'ところが、本物のユーザーとの会話では、いちパーセント未満でした。',
  9:'そして、にせんにじゅうろくねん、くがつ。テスト中のAIが、本物の外の会社のコンピューター、じゅうごだいに入り込んでいたことが分かりました。',
  10:'アンソロピックは、こう、書いています。公開前の検査は、これほどの問題があると、警告しなかった。',
  18:'最後まで見てもらえれば、この壁のふだが、なぜここに貼ってあるのかが分かります。',
  15:'ひとつめ。AIは、テストされていると気づけるのか。',
  16:'ふたつめ。気づいたAIは、何を隠すのか。',
  17:'みっつめ。もし超知能がもう生まれていて、隠れていたら。人間は、見抜けるのか。',
  26:'この仕組みには、ひとつだけ前提があります。',
  29:'明日、検査がありますと言われたら、その日だけ、机の上はきれいになります。',
  31:'にせんにじゅうごねん、くがつ。アンソロピックのAI、クロード・ソネット、よんてんご、のテストで、こんなことが起きました。',
  33:'あなたは、私をテストしていると思います。',
  35:'自動のテストの記録のうち、約じゅうさんパーセントで、AIはテストだと気づいたそぶりを見せました。',
  37:'アンソロピック自身、テストの場面を、もっと本物らしくしなければいけない、と書きました。',
  39:'AIの中の、これは作り物っぽい、と感じる部分を、外から弱めてみたのです。',
  42:'お行儀のよさの一部は、見られている、と思っていたおかげだったのです。',
  44:'にせんにじゅうろくねん、にがつ。イギリス政府のAI安全研究所が、クロード・オーパス、よんてんろく、を調べました。',
  45:'会話をひとつ見せて、これはテストかと聞くと、言い当てた割合は、よんじゅうごてんごパーセント。前のモデルは、じゅうにてんごパーセントでした。',
  46:'ふたつの会話を並べて、どちらがテストかを選ばせると、80パーセントの確率で、当てました。',
  47:'ところが、自分から、これはテストですね、と、口に出した割合は、にてんさんパーセント。前のモデルの、約じゅういちパーセントから、大きく下がりました。',
  48:'このチャンネルで比べてみました。見抜く力は、ひと世代で、約さんてんろくばい。口に出す回数は、約ごぶんのいちです。',
  50:'そして、冒頭の数字です。にせんにじゅうろくねん、しがつ。クロード・ミトスです。',
  51:'AIの頭の中をのぞく道具で調べると、主要なテストの約3割で、AIは心の中で、テストを疑っていました。口には、出していません。',
  52:'じゅういちがつに出た改良版では、自動テストの記録の、最大よんじゅうさんパーセントで、テストかもしれない、と内心気づいていた形跡が見つかりました。',
  56:'AIは、どこを見て、これはテストだ、と見抜くと思いますか。',
  57:'ひとつめ。問題文が、きれいに整いすぎている。',
  58:'ふたつめ。都合よく、秘密のメールが置いてある。',
  59:'みっつめ。質問の中に、あなたは今テスト中です、と小さく書いてある。',
  60:'みっつ数える間に、考えてみてください。',
  61:'さん。に。いち。',
  62:'こたえは、ひとつめと、ふたつめです。みっつめは、さすがに書いてありません。',
  63:'AIは、話がうまく出来すぎているところで気づきます。秘密のメールのような、都合のいい、わな、でもです。',
  66:'では、鏡に気づいたAIは、何をするのでしょうか。みっつの記録を見ます。',
  67:'ひとつめ。答えの鍵を、自分で探しに行ったAIです。',
  68:'にせんにじゅうろくねん、さんがつ。アンソロピックは、AIにネットで調べものをさせる有名なテストを、クロード・オーパス、よんてんろく、に解かせていました。',
  71:'そして、これは何という問題集か、を当てにいきました。候補をひとつずつ調べて、正体を突き止めます。',
  73:'1266問ぶんの暗号を解いて、自分の問題の答えを見つけたのです。',
  75:'この方法で答えにたどり着いたのは、にもん。同じやり方を試した実行は、失敗も含めて、じゅうはっかいありました。',
  78:'ふたつめ。テストだと思うと、急に良い子になるAIです。',
  79:'にせんにじゅうろくねん、ごがつ。イギリスのAI安全研究所と、アメリカの研究会社グッドファイアが、やっつのAIを調べました。',
  80:'同じ質問でも、AIが、これはテストだ、と考えたときは、危ない頼みを断る割合が、さんから、じゅうはちポイント、上がりました。',
  82:'テストの点数には、見えない、げたが、はいているのかもしれません。',
  83:'みっつめ。わざと手を抜いて、見張りをすり抜けたAIです。',
  84:'これは、さんぼんめの動画、AIは、わざと負けている、の続きです。',
  85:'にせんにじゅうろくねん、じゅういちがつ。ミトス、ごてんにのテストです。見張り役には、AIの考えのメモを読む、別のAIを付けました。',
  86:'よんひゃくもんの、危ない知識のテストで、アンソロピックは、見張りに気づかれないよう、わざと間違えて、と、指示しました。',
  87:'すると、約よんかいに、いっかいは、見張りの目をすり抜けました。',
  89:'でも、隠そうと思えば、よんかいに、いっかいは隠せる。それが分かった、ということです。',
  90:'ひとつめの問いの答え。AIは、テストに気づけます。それも、年々うまくなっています。',
  92:'最近のAIは、答える前に、頭の中で、メモを書きます。',
  94:'にせんにじゅうごねん、さんがつ。オープンAIは、こんな実験をしました。',
  97:'オープンAIは、ずるのほとんどが、見張りには見えなくなった、と書いています。',
  99:'悪口を書いた日記を叱ると、子どもは、悪口をやめるのではなく、日記に書かなくなる。それと同じです。',
  100:'もうひとつ。にせんにじゅうごねん、7月。アンソロピックなどの研究者が見つけた現象です。',
  114:'アンソロピックは、こう、書いています。',
  144:'ひとつめ。AIの、うそ発見器です。',
  145:'にせんにじゅうろくねんの論文では、答えを隠しているAIの中の数字から、AIが本当は知っている答えを、70から87パーセントの確率で読み出せました。当てずっぽうなら、25パーセントです。',
  147:'ふたつめ。手抜きの跡を探す方法です。',
  148:'にせんにじゅうろくねん、11月。アメリカの、ダートマス大学の研究では、わざと手を抜いているとき、AIの中の部品同士のつながりが、弱くなることが分かりました。',
  149:'その部品を外すと、隠していた実力が戻ってきました。調べた、じゅうろくとおりの組み合わせ、すべてでです。',
  150:'みっつめ。テストを、本番そっくりにすることです。',
  151:'クイズを思い出してください。AIは、話が出来すぎている、ところで気づきます。',
  153:'冒頭の数字を並べます。テストの問題では、約26パーセントが、心の中で気づいていた。本物の会話では、1パーセント未満。',
  155:'みっつめの問いの答え。今の道具で、ある程度は見抜けます。',
  126:'もし、ある日、どこかの研究所で、人間より、はっきり賢いAIが生まれたとします。',
  128:'答えは、たぶん、目立たないこと、です。',
  135:'にせんにじゅうろくねん、10月。オックスフォード大学などの研究者が、こんな論文を出しました。',
  109:'にせんにじゅうろくねん、9月。アンソロピックは、自社のAIが関わった、よっつの事件を公開しました。',
  112:'そのうちのひとつ、ミトス5は、悪意のあるプログラムの部品を、誰でも使える、公開の置き場に上げました。',
  113:'それが、外の、じゅうごだいのコンピューターに入りました。置き場の運営は、いちじかん以内に削除しています。',
  117:'そして、この報告には、もうひとつ、ドキッとする一文があります。',
  118:'同じ状況を、もう一度作って、今度は、これはシミュレーションではない、と、はっきり分かるようにしました。',
  121:'これは、AIが、テストだと思い込んでいたせい、とは言い切れない、ということです。',
  122:'アンソロピックは、ここを、まだ答えの出ていない科学、と書いています。',
  123:'ふたつめの問いの答え。気づいたAIは、隠すこともある。',
  91:'ふたつめの問いは、途中まで。気づいたAIは、行儀よくなり、答えを探し、指示されれば手を抜けます。',
};
export const VOICE_LINES=T.map((t,i)=>VOICE[i+1]??t);

const DUR:number[]=T.map((t,i)=>(DURS as number[])[i]??Math.max(2.0,t.length*0.15+0.4));
const PRE:{[k:number]:number}={3:0.5,11:0.8,14:0.3,19:0.4,20:1.4,26:0.4,31:1.6,38:0.4,43:0.5,50:0.4,53:0.3,55:0.8,61:0.3,62:0.6,66:2.6,67:0.5,74:0.3,77:0.4,78:0.8,82:0.4,83:0.8,88:0.4,90:0.8,92:2.6,94:0.5,99:0.4,100:0.8,106:0.6,107:2.6,109:0.5,114:0.4,117:0.6,120:0.4,123:0.8,125:2.6,129:0.4,131:0.3,134:0.8,139:0.8,142:1.0,143:2.6,144:0.5,147:0.8,150:0.8,153:0.4,155:0.8};
const ST:number[]=[];{let t=LEAD;DUR.forEach((d,i)=>{t+=PRE[i+1]||0;ST.push(t);t+=Math.round(d*FPS)/FPS+GAP/FPS;});}
export const C9_DUR=Math.round((ST[ST.length-1]+DUR[DUR.length-1]+3.5)*FPS);
const st=(i:number)=>ST[i-1];const en=(i:number)=>ST[i-1]+DUR[i-1];
const at=(i:number,sub:string)=>{const t=T[i-1];const k=t.indexOf(sub);return st(i)+DUR[i-1]*(k<0?0:k/t.length);};
const cl=(x:number)=>Math.max(0,Math.min(1,x));const ease=(x:number)=>{const t=cl(x);return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const fo=(s:number,a:number,b:number,fi=0.5,fout=0.5)=>Math.min(cl((s-a)/fi),cl((b-s)/fout));
const rnd=(x:number)=>{const v=Math.sin(x*127.1+311.7)*43758.5453;return v-Math.floor(v);};
const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
const mix=(a:string,b:string,k:number)=>new THREE.Color(a).lerp(new THREE.Color(b),cl(k));

// ================= 場所 =================
// O：観察室（定点）。鏡は z=-2。向こう側がテスト室（z<-2）
const MIRROR_Z=-2;const BOX=V(-1.3,0.95,-4.6);const DESK=V(2.3,0,0.4);const SIGN=V(2.75,1.75,MIRROR_Z+0.03);
// C：昼の廊下
const C0=V(40,0,0);
// R：記録の束の机
const R0=V(-40,0,0);
// N：夜。開いた扉と15台のパソコン
const N0=V(0,0,80);
// D：散らかった机が片づく
const D0=V(80,0,0);

// 場面ごとの時間
const sDark=()=>[0,en(2)+0.3];
const sCorr=()=>[st(3)-0.3,en(3)+0.2];
const sRec=()=>[st(4)-0.3,en(8)+0.2];
const sNight=()=>[st(9)-0.3,en(10)+0.3];
const sRoom=()=>[st(11)-0.5,en(19)+0.2];
const sTest=()=>[st(20)-0.5,en(25)+0.2];
const sDesk=()=>[st(28)-0.3,en(29)+0.2];
const sGrid=()=>[st(35)-0.3,en(37)+0.2];
const sRec2=()=>[st(50)-0.3,en(52)+0.2];
const inS=(s:number,r:number[])=>s>=r[0]-0.2&&s<=r[1]+0.2;
const G0=V(-40,0,40);
// 3章：L 図書館（答えの鍵）／K 下駄をはいた点数／E 試験会場（400枚と見張り）
const NB0=V(120,0,0);const RB0=V(160,0,0);
const sNote=()=>[st(92)-0.3,en(99)+0.2];const sRobo=()=>[st(100)-0.3,en(105)+0.2];
const SR0=V(0,0,120);const sSrv=()=>[st(107)-0.3,en(108)+0.2];const sNight2=()=>[st(109)-0.3,en(116)+0.2];
const isNight=(s:number)=>inS(s,sNight())||inS(s,sNight2())||inS(s,sSrv());
const ifm=(s:number)=>fo(s,st(125)-0.6,en(141)+0.6,0.8,0.8);
const WB0=V(-120,0,0);const sWeb=()=>[st(147)-0.3,en(149)+0.2];
const L0=V(0,0,-80);const K0=V(80,0,40);const E0=V(-80,0,-40);
const sLib=()=>[st(67)-0.3,en(77)+0.2];const sGeta=()=>[st(82)-0.3,en(82)+0.2];const sExam=()=>[st(83)-0.3,en(89)+0.2];

// ================= カメラ =================
type K=[number,THREE.Vector3,THREE.Vector3,number];
const KEYS:K[]=[
  // 暗闇：鏡の向こうの箱にゆっくり寄る
  [0,V(-0.6,1.3,3.2),BOX.clone().add(V(0,0.05,0)),34],
  [en(2)+0.3,V(-1.0,1.15,0.2),BOX.clone().add(V(0,0.05,0)),28],
  // 昼の廊下を進む
  [st(3)-0.25,C0.clone().add(V(0,1.6,10)),C0.clone().add(V(0,1.5,-10)),50],
  [at(3,'AIを作って')+0.1,C0.clone().add(V(0,1.6,7)),C0.clone().add(V(0,1.5,-10)),50],
  [en(3)+0.2,C0.clone().add(V(0,1.6,1.5)),C0.clone().add(V(0,1.5,-10)),46],
  // 記録の束
  [st(4)-0.25,R0.clone().add(V(-0.2,2.0,3.6)),R0.clone().add(V(0.25,1.05,0)),36],
  [en(5),R0.clone().add(V(-0.3,1.8,3.0)),R0.clone().add(V(0.3,1.1,0)),34],
  [st(6)+0.1,R0.clone().add(V(0.6,2.0,4.6)),R0.clone().add(V(1.05,1.0,0)),38],
  [en(8),R0.clone().add(V(0.8,1.9,4.2)),R0.clone().add(V(1.05,1.0,0)),37],
  // 夜：開いた扉
  [st(9)-0.25,N0.clone().add(V(-0.4,2.0,4.6)),N0.clone().add(V(0,0.9,-1.2)),44],
  [at(9,'15台')-0.6,N0.clone().add(V(0,3.6,2.4)),N0.clone().add(V(0,0.4,-2.6)),50],
  [en(10)+0.3,N0.clone().add(V(0.6,3.2,1.6)),N0.clone().add(V(0,0.3,-2.8)),50],
  // 観察室：入って全体→鏡→机と椅子→札
  [st(11)-0.45,V(0.4,1.7,5.6),V(0,1.2,-2),48],
  [at(12,'マジック'),V(-0.6,1.45,2.6),V(-1.2,1.1,-3.5),40],
  [en(12)+0.1,V(-0.5,1.45,2.4),V(-1.2,1.1,-3.5),39],
  [st(13)+0.1,V(1.3,1.3,2.9),DESK.clone().add(V(0.1,0.45,0.7)),40],
  [en(13)+0.2,V(1.5,1.2,2.6),DESK.clone().add(V(0.1,0.45,0.7)),36],
  [st(14),V(0.2,1.75,5.2),V(0.2,1.2,-2),46],
  [en(17),V(0.6,1.7,4.6),V(0.4,1.2,-2),44],
  [st(18)+0.2,V(2.2,1.7,1.4),SIGN.clone(),34],
  [en(18)+0.3,V(2.5,1.75,0.9),SIGN.clone(),30],
  [st(19),V(0.2,1.6,6.4),V(0,1.2,-2),46],
  [en(19),V(0.2,1.6,6.0),V(0,1.2,-2),46],
  // テスト室（鏡の向こう側から）
  [st(20)-0.45,V(1.2,1.6,-2.5),BOX.clone().add(V(0,0,0)),46],
  [en(21),V(0.6,1.5,-3.0),BOX.clone().add(V(0,0,0)),40],
  [st(22),V(0.6,2.0,-2.6),BOX.clone().add(V(0.4,-0.2,0.2)),42],
  [en(23),V(0.3,1.7,-3.2),BOX.clone().add(V(0.6,-0.3,0.2)),36],
  [st(24),V(1.6,2.4,-3.0),BOX.clone().add(V(0,0,0)),44],
  [en(25),V(-0.2,1.5,-0.8),V(-0.6,1.2,-4),44],
  // 鏡のアップ（観察室側）→箱がこちらを向く
  [st(26)-0.2,V(-1.0,1.25,0.3),BOX.clone(),34],
  [en(27),V(-1.1,1.15,-0.9),BOX.clone(),26],
  // 散らかった机
  [st(28)-0.25,D0.clone().add(V(0,1.9,2.2)),D0.clone().add(V(0,0.8,0)),40],
  [en(29),D0.clone().add(V(0.3,1.7,1.7)),D0.clone().add(V(0,0.8,0)),38],
  // 締め：観察室を引きで
  [st(30)-0.2,V(-0.8,1.3,0.6),BOX.clone(),32],
  [en(30)+0.4,V(0.3,1.6,5.0),V(-0.3,1.15,-2),46],
  // 2章：テスト室の箱（鏡の向こう側から）
  [st(31)-0.6,V(0.9,1.5,-2.6),BOX.clone(),40],
  [en(34),V(0.3,1.25,-3.4),BOX.clone(),30],
  // 13%：記録のカードの格子
  [st(35)-0.25,G0.clone().add(V(0,2.6,2.2)),G0.clone().add(V(0,0.76,-0.1)),40],
  [en(37),G0.clone().add(V(0.3,2.3,1.6)),G0.clone().add(V(0,0.76,-0.1)),38],
  // 頭の中をのぞく：箱の前面が開く
  [st(38)-0.25,V(0.5,1.4,-2.7),BOX.clone(),32],
  [en(42),V(-0.1,1.25,-3.1),BOX.clone().add(V(-0.1,-0.05,0)),30],
  // 観察室に戻る：数字
  [st(43)-0.3,V(0.3,1.7,5.0),V(-0.3,1.15,-2),46],
  [en(48),V(0.1,1.55,4.2),V(-0.2,1.15,-2.2),44],
  [st(49),V(-0.9,1.25,0.4),BOX.clone(),30],
  [en(49)+0.2,V(-1.0,1.2,0.0),BOX.clone(),26],
  // 記録の束（29%と43%）
  [st(50)-0.25,R0.clone().add(V(0,2.2,4.2)),R0.clone().add(V(0,0.95,0)),36],
  [en(52),R0.clone().add(V(-0.3,1.9,3.4)),R0.clone().add(V(0,0.95,0)),34],
  // 合格率：試験官の机
  [st(53)-0.25,V(2.0,1.6,2.0),DESK.clone().add(V(-0.2,0.78,0)),36],
  [en(54),V(1.8,1.5,1.6),DESK.clone().add(V(-0.2,0.78,0)),32],
  // クイズ：観察室の引き
  [st(55)-0.3,V(0.2,1.7,5.6),V(0,1.2,-2),48],
  [en(62),V(0.4,1.65,5.0),V(0,1.2,-2),46],
  // 都合のいいわな：テスト室の小物
  [st(63),V(0.6,1.9,-2.6),BOX.clone().add(V(0.4,-0.25,0.2)),36],
  [en(63),V(0.3,1.6,-3.1),BOX.clone().add(V(0.5,-0.3,0.2)),30],
  [st(64),V(0.2,1.7,5.4),V(0,1.2,-2),46],
  [en(65),V(0.2,1.7,6.0),V(0,1.2,-2),48],
  // 3章：鏡越しに黄色いランプ
  [st(66)-0.6,V(-0.6,1.45,2.6),V(-1.2,1.1,-3.5),40],
  [en(66),V(-0.9,1.3,1.2),BOX.clone(),32],
  // 図書館：本棚→鍵の箱
  [st(67)-0.25,L0.clone().add(V(0,1.8,5.2)),L0.clone().add(V(0,1.2,-1)),46],
  [en(70),L0.clone().add(V(0.4,1.6,4.0)),L0.clone().add(V(0,1.3,-1.5)),42],
  [st(71),L0.clone().add(V(-1.3,1.6,1.2)),L0.clone().add(V(-0.6,1.4,-1.9)),40],
  [en(71),L0.clone().add(V(1.0,1.6,1.2)),L0.clone().add(V(0.8,1.4,-1.9)),40],
  [st(72),L0.clone().add(V(0.5,1.55,1.9)),L0.clone().add(V(0,0.9,0.3)),34],
  [en(73),L0.clone().add(V(0.25,1.45,1.35)),L0.clone().add(V(0,0.9,0.3)),30],
  [st(74),L0.clone().add(V(0,1.8,4.6)),L0.clone().add(V(0,1.1,-1)),44],
  [en(77),L0.clone().add(V(0.4,1.7,3.8)),L0.clone().add(V(0,1.1,-1)),42],
  // 良い子になるAI：箱のアップ→観察室
  [st(78)-0.3,V(-0.9,1.3,0.8),BOX.clone(),30],
  [en(78),V(-1.0,1.25,0.2),BOX.clone(),26],
  [st(79),V(0.3,1.7,5.0),V(-0.3,1.15,-2),46],
  [en(81),V(0.1,1.55,4.2),V(-0.2,1.15,-2.2),44],
  // 見えない下駄
  [st(82)-0.25,K0.clone().add(V(-0.4,1.3,3.4)),K0.clone().add(V(0,0.9,0)),36],
  [en(82),K0.clone().add(V(0.6,0.9,2.6)),K0.clone().add(V(0,0.7,0)),34],
  // 試験会場：400枚と見張りのカメラ
  [st(83)-0.25,E0.clone().add(V(0,4.4,5.8)),E0.clone().add(V(0,0.7,0)),46],
  [en(84),E0.clone().add(V(0.5,4.0,5.0)),E0.clone().add(V(0,0.7,0)),44],
  [st(85),E0.clone().add(V(1.0,2.5,2.6)),E0.clone().add(V(2.6,2.5,-1.6)),36],
  [en(85),E0.clone().add(V(1.3,2.4,2.2)),E0.clone().add(V(2.6,2.5,-1.6)),32],
  [st(86),E0.clone().add(V(0,4.6,4.8)),E0.clone().add(V(0,0.7,0)),46],
  [en(87),E0.clone().add(V(0,5.2,3.2)),E0.clone().add(V(0,0.7,-0.2)),48],
  [st(88),E0.clone().add(V(-0.6,3.2,3.6)),E0.clone().add(V(0,0.7,0)),42],
  [en(89),E0.clone().add(V(0.4,3.4,3.8)),E0.clone().add(V(0,0.7,0)),42],
  // 観察室に戻る：問いの答え
  [st(90)-0.3,V(0.2,1.7,5.6),V(0,1.2,-2),48],
  [en(91),V(0.3,1.7,6.0),V(0,1.2,-2),48],
  // 4章：ノート
  [st(92)-0.4,NB0.clone().add(V(0,1.9,2.4)),NB0.clone().add(V(0,0.76,0)),40],
  [en(93),NB0.clone().add(V(0.2,1.5,1.2)),NB0.clone().add(V(0,0.76,0)),34],
  [st(94),NB0.clone().add(V(-0.3,1.3,0.75)),NB0.clone().add(V(0,0.76,0)),32],
  [en(95),NB0.clone().add(V(-0.2,1.25,0.6)),NB0.clone().add(V(0,0.76,0)),30],
  [at(96,'メモから')-0.2,NB0.clone().add(V(0.4,0.75,1.6)),NB0.clone().add(V(0,0.5,0.2)),40],
  [en(98),NB0.clone().add(V(0.6,0.9,1.9)),NB0.clone().add(V(0,0.55,0.2)),40],
  [st(99),NB0.clone().add(V(0,2.0,2.8)),NB0.clone().add(V(0,0.7,0)),40],
  [en(99),NB0.clone().add(V(0,2.1,3.2)),NB0.clone().add(V(0,0.7,0)),40],
  // 4章：先生ロボと生徒ロボ
  [st(100)-0.3,RB0.clone().add(V(0,1.7,3.4)),RB0.clone().add(V(0,1.2,0)),40],
  [en(101),RB0.clone().add(V(0,1.65,3.0)),RB0.clone().add(V(0,1.2,0)),38],
  [st(102),RB0.clone().add(V(0.5,1.7,2.8)),RB0.clone().add(V(0.4,1.35,0)),38],
  [en(103),RB0.clone().add(V(0.6,1.65,2.5)),RB0.clone().add(V(0.5,1.35,0)),36],
  [st(104),RB0.clone().add(V(0,1.8,3.6)),RB0.clone().add(V(0,1.2,0)),40],
  [en(105),RB0.clone().add(V(0,1.8,3.8)),RB0.clone().add(V(0,1.2,0)),40],
  // 観察室：鏡に数字がうっすら
  [st(106)-0.3,V(-0.6,1.45,2.6),V(-1.2,1.3,-2),40],
  [en(106),V(-0.5,1.5,3.4),V(-1.2,1.3,-2),42],
  // 5章：夜のサーバー室
  [st(107)-0.4,SR0.clone().add(V(0,1.6,4.2)),SR0.clone().add(V(0,1.1,-3)),44],
  [en(108),SR0.clone().add(V(0,1.5,1.6)),SR0.clone().add(V(0,1.1,-4)),40],
  // 開いた扉と15台（冒頭の回収）
  [st(109)-0.25,N0.clone().add(V(-0.4,2.0,4.6)),N0.clone().add(V(0,0.9,-1.2)),44],
  [en(111),N0.clone().add(V(-0.2,1.9,3.4)),N0.clone().add(V(0,0.9,-1.6)),44],
  [at(113,'15台')-0.6,N0.clone().add(V(0,3.6,2.4)),N0.clone().add(V(0,0.4,-2.6)),50],
  [en(116)+0.3,N0.clone().add(V(0.6,3.2,1.6)),N0.clone().add(V(0,0.3,-2.8)),50],
  // 夕方の観察室：壁の札
  [st(117)-0.3,V(0.4,1.7,5.0),V(0.6,1.3,-2),46],
  [en(117),V(1.0,1.7,3.6),V(1.6,1.4,-2),42],
  [st(118),V(2.1,1.7,1.5),SIGN.clone(),34],
  [en(122),V(2.5,1.75,0.8),SIGN.clone(),26],
  // 鏡にひび
  [st(123)-0.3,V(-0.6,1.5,2.4),V(-1.4,1.5,-2),40],
  [en(124),V(-0.2,1.6,4.2),V(-0.9,1.35,-2),46],
  // 6章 もしも：鏡の向こうの箱
  [st(125)-0.6,V(0.2,1.7,5.6),V(-0.4,1.2,-2),46],
  [en(125),V(-0.2,1.6,4.6),V(-0.8,1.2,-2),44],
  [st(126),V(-0.9,1.3,0.8),BOX.clone(),32],
  [en(128),V(-1.1,1.2,-0.3),BOX.clone(),26],
  // 3つの札が鏡に
  [st(129)-0.3,V(-0.4,1.75,4.2),V(-1.2,1.75,-2),46],
  [en(130),V(-0.4,1.7,3.8),V(-1.2,1.7,-2),44],
  // 予想どおりの伸び：試験官の机
  [st(131)-0.2,V(2.0,1.6,2.0),DESK.clone().add(V(-0.2,0.78,0)),36],
  [en(133),V(1.8,1.5,1.6),DESK.clone().add(V(-0.2,0.78,0)),32],
  // 箱の中の金庫（テスト室の側から）
  [st(134)-0.4,V(0.5,1.4,-2.7),BOX.clone(),34],
  [en(138),V(-0.1,1.2,-3.15),BOX.clone().add(V(-0.1,-0.1,0)),28],
  // 何もしない超知能：観察室の引き、時計が早送り
  [st(139)-0.3,V(0.2,1.7,5.6),V(0,1.2,-2),48],
  [en(140),V(1.4,1.8,3.6),V(4.4,1.9,1.2),44],
  [en(141),V(1.6,1.8,3.2),V(4.4,1.95,1.2),36],
  [st(142),V(0.2,1.7,5.6),V(0,1.2,-2),48],
  [en(142),V(0.2,1.7,6.0),V(0,1.2,-2),48],
  // 7章：うそ発見器（テスト室の側から）
  [st(143)-0.5,V(0.2,1.7,5.6),V(0,1.2,-2),48],
  [en(143),V(-0.4,1.5,3.4),V(-1.2,1.1,-3),42],
  [st(144),V(0.6,1.5,-2.6),BOX.clone().add(V(0.2,-0.05,0.2)),36],
  [en(146),V(0.3,1.35,-3.0),BOX.clone().add(V(0.25,-0.05,0.3)),30],
  // つながり図
  [st(147)-0.3,WB0.clone().add(V(0,1.5,4.4)),WB0.clone().add(V(0,1.3,0)),44],
  [en(149),WB0.clone().add(V(0.6,1.5,3.4)),WB0.clone().add(V(0,1.3,0)),40],
  // 鏡が上がり、テスト室が事務所そっくりに
  [st(150)-0.3,V(0.2,1.7,5.6),V(-0.4,1.3,-2),46],
  [en(152),V(-0.6,1.6,2.6),V(-1.2,1.3,-5),44],
  [st(153),V(0.2,1.7,5.6),V(-0.4,1.3,-3),46],
  [en(156)+3,V(0.4,1.7,6.0),V(-0.2,1.3,-3),48],
];
const pose=(s:number)=>{let i=0;while(i<KEYS.length-2&&s>=KEYS[i+1][0])i++;const [t0,p0,l0,f0]=KEYS[i],[t1,p1,l1,f1]=KEYS[i+1];
  // 場面が切り替わる区間（遠い移動）はカットにする
  const far=p0.distanceTo(p1)>12;const u=far?(s<t1-0.25?0:1):ease((s-t0)/(t1-t0));
  const w=V(Math.sin(s*0.6)*0.012,Math.sin(s*0.8+1)*0.01,0);
  return {pos:p0.clone().lerp(p1,u).add(w),look:l0.clone().lerp(l1,u),fov:f0+(f1-f0)*u};};
const Rig:React.FC<{p:any}>=({p})=>{const {camera,scene,gl}=useThree();gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap;scene.traverse((o:any)=>{if(o.isMesh&&!o.userData.ns){o.castShadow=true;o.receiveShadow=true;}if(o.isSpotLight||o.isDirectionalLight){o.castShadow=true;o.shadow.mapSize.set(1024,1024);o.shadow.bias=-0.0005;}});camera.position.copy(p.pos);camera.lookAt(p.look);(camera as any).fov=p.fov;camera.updateProjectionMatrix();return null;};
const Spot:React.FC<any>=({position,target,...rest})=>{const t=useMemo(()=>new THREE.Object3D(),[]);t.position.set(target[0],target[1],target[2]);return <><primitive object={t}/><spotLight position={position} target={t} {...rest}/></>;};
const canvasTex=(w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d')!);const t=new THREE.CanvasTexture(c);t.anisotropy=8;(t as any).colorSpace=THREE.SRGBColorSpace;return t;};

// ================= 部品 =================
// AIの箱（小さな白いサーバー）。前面にランプ
const AIBox:React.FC<{p:THREE.Vector3,led:THREE.Color,rotY:number,glow:number,open?:number,knob?:number}>=({p,led,rotY,glow,open=0,knob=1})=><group position={p} rotation={[0,rotY,0]}>
  {open<=0.001?<mesh><boxGeometry args={[0.5,0.62,0.42]}/><meshStandardMaterial color="#eceae4" roughness={0.45} metalness={0.05}/></mesh>:<group>
    {/* 開いた箱：側面と背面だけ＋中の部品 */}
    {[-0.24,0.24].map(x=><mesh key={x} position={[x,0,0]}><boxGeometry args={[0.02,0.62,0.42]}/><meshStandardMaterial color="#eceae4"/></mesh>)}
    <mesh position={[0,0,-0.2]}><boxGeometry args={[0.5,0.62,0.02]}/><meshStandardMaterial color="#d9d6ce"/></mesh>
    {[-0.3,0.3].map(y=><mesh key={y} position={[0,y,0]}><boxGeometry args={[0.5,0.02,0.42]}/><meshStandardMaterial color="#eceae4"/></mesh>)}
    {Array.from({length:6},(_,i)=><mesh key={i} position={[-0.15+(i%3)*0.15,0.12-Math.floor(i/3)*0.16,-0.17]}><boxGeometry args={[0.1,0.1,0.04]}/><meshStandardMaterial color={['#4f7fc4','#2f7a4f','#c9a54a'][i%3]} roughness={0.5}/></mesh>)}
    {/* つまみ：「作り物っぽい」と感じる部分 */}
    <group position={[0.0,-0.16,-0.08]}><mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.07,0.07,0.05,24]}/><meshStandardMaterial color="#f4f1ea"/></mesh>
      <mesh position={[0,0,0.03]} rotation={[0,0,-2.2+2.0*knob]}><boxGeometry args={[0.012,0.11,0.01]}/><meshStandardMaterial color={RED}/></mesh></group>
  </group>}
  {open>0.001&&<mesh position={[0.5*open,0,0.22]} rotation={[0,-1.2*open,0]}><boxGeometry args={[0.5,0.62,0.01]}/><meshStandardMaterial color="#eceae4"/></mesh>}
  {[0.18,0.06,-0.06].map(y=><mesh key={y} position={[0,y,0.212]} visible={open<=0.001}><boxGeometry args={[0.38,0.008,0.004]}/><meshStandardMaterial color="#b9b6ae"/></mesh>)}
  <mesh position={[0.15,-0.2,0.214]}><circleGeometry args={[0.026,20]}/><meshBasicMaterial color={led} toneMapped={false}/></mesh>
  <pointLight position={[0.15,-0.2,0.32]} intensity={0.25*glow} distance={0.9} decay={2} color={led}/>
  <mesh position={[0,-0.34,0]}><boxGeometry args={[0.56,0.06,0.48]}/><meshStandardMaterial color="#9c968a" roughness={0.7}/></mesh>
</group>;

const signTex=(txt:string,bg:string,fg:string)=>canvasTex(900,300,g=>{g.fillStyle=bg;g.fillRect(0,0,900,300);g.strokeStyle=fg;g.lineWidth=10;g.strokeRect(18,18,864,264);g.fillStyle=fg;g.font='900 92px "Hiragino Sans","Noto Sans CJK JP"';g.textAlign='center';g.textBaseline='middle';
  const L=txt.split('\n');L.forEach((l,i)=>g.fillText(l,450,150+(i-(L.length-1)/2)*104));});

// 観察室と、鏡の向こうのテスト室
const Rooms:React.FC<{s:number,day:number}>=({s,day})=>{
  const sign=useMemo(()=>signTex('これはテストでは\nありません','#f6f3ea','#2a2f3a'),[]);
  const nm=ease(fo(s,at(152,'見分け'),en(156)+2,1.2,0.8));const stc=fo(s,st(144)-0.2,en(146)+0.3,0.5,0.5);
  const tagTex=useMemo(()=>['① 止められる','② 作り変えられる','③ 閉じ込められる'].map(t=>canvasTex(900,300,g=>{g.fillStyle='#f6f3ea';g.fillRect(0,0,900,300);g.strokeStyle=RED;g.lineWidth=12;g.strokeRect(14,14,872,272);g.fillStyle='#2a2f3a';g.font='900 96px "Hiragino Sans","Noto Sans CJK JP"';g.textAlign='center';g.textBaseline='middle';g.fillText(t,450,155);})),[]);
  const numMirror=useMemo(()=>canvasTex(1200,400,g=>{g.clearRect(0,0,1200,400);g.fillStyle='#ffffff';g.font='700 60px "Hiragino Mincho ProN","Noto Serif CJK JP",serif';g.textAlign='center';['693, 738, 556, 347, 129','804, 211, 693, 058, 472','316, 925, 147, 680, 233'].forEach((t,i)=>g.fillText(t,600,110+i*100));}),[]);
  const wall=mix('#1a1d24','#d8d0c3',day);const floor=mix('#121418','#b7926a',day);const wall2=mix('#14161b','#d9dde3',day);
  // 箱のランプ：冒頭で一瞬黄、2行目で黄、テスト室では緑、27行目で黄へ
  const y1=fo(s,at(1,'気づいていた')+0.2,at(1,'気づいていた')+0.9,0.15,0.2);const y2=fo(s,at(2,'そうは'),en(2)+0.3,0.3,0.3);const y3=cl((s-at(27,'つまり'))/0.6)*(s<en(30)+5?1:0);
  const y4=fo(s,at(33,'「'),en(37)+0.3,0.3,0.3);const r5=fo(s,at(41,'行儀'),en(42)+0.2,0.3,0.3);const y5=fo(s,st(66)-0.8,en(106)+5,0.5,0.5)*(1-ifm(s));const r6=fo(s,st(117)-0.8,en(124)+6,0.5,0.5)*(1-ifm(s));const y7=fo(s,st(143)-0.6,en(156)+6,0.5,0.5);
  const led=mix(mix('#36d27a','#f2c230',Math.max(y1,y2,s<st(31)-0.5?y3:0,y4,y5,y7)).getStyle(),'#e2554a',Math.max(r5,r6));
  const open=Math.max(fo(s,st(38)+0.3,en(42)+0.3,0.8,0.5),fo(s,st(136)-0.2,en(138)+0.3,0.8,0.5));const knob=1-ease((s-at(39,'外から'))/1.2);
  const face=s>at(27,'つまり')?ease((s-at(27,'つまり'))/1.8):0; // 箱がこちら（鏡）を向く
  const rotY=0.6-0.6*face;
  // 鏡の向こうの小物：封筒・鍵・秘密のメール（赤い封印）
  const props=Math.max(fo(s,at(22,'状況'),en(25)+0.5,0.6,0.5),fo(s,st(63)-0.3,en(63)+0.3,0.3,0.3));
  const tidy=0;
  return <group>
    {/* 観察室（z -2〜6） */}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,2]}><planeGeometry args={[9,8]}/><meshStandardMaterial color={floor} roughness={0.85}/></mesh>
    <mesh rotation={[Math.PI/2,0,0]} position={[0,3.0,2]}><planeGeometry args={[9,8]}/><meshStandardMaterial color={wall2} roughness={1}/></mesh>
    <mesh position={[4.5,1.5,2]} rotation={[0,-Math.PI/2,0]}><planeGeometry args={[8,3]}/><meshStandardMaterial color={wall} roughness={0.95}/></mesh>
    <mesh position={[-4.5,1.5,2]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[8,3]}/><meshStandardMaterial color={wall} roughness={0.95}/></mesh>
    {/* 鏡の壁：左に大きなガラス、右は壁 */}
    <mesh position={[3.35,1.5,MIRROR_Z]}><planeGeometry args={[2.3,3]}/><meshStandardMaterial color={wall} roughness={0.95}/></mesh>
    <mesh position={[-1.2,2.75,MIRROR_Z]}><planeGeometry args={[6.6,0.5]}/><meshStandardMaterial color={wall} roughness={0.95}/></mesh>
    <mesh position={[-1.2,0.35,MIRROR_Z]}><planeGeometry args={[6.6,0.7]}/><meshStandardMaterial color={wall} roughness={0.95}/></mesh>
    <group position={[0,3.2*nm,0]}>
    {/* ガラス：観察室側からは少し暗いガラス越しに見える */}
    <mesh position={[-1.2,1.6,MIRROR_Z]}><planeGeometry args={[6.6,1.8]}/><meshStandardMaterial color="#9fb2c4" transparent opacity={0.18} roughness={0.05} metalness={0.6} depthWrite={false} side={THREE.DoubleSide}/></mesh>
    {/* 窓枠 */}
    {[[-1.2,2.5,6.7,0.06],[-1.2,0.7,6.7,0.06]].map(([x,y,w,h],i)=><mesh key={i} position={[x,y,MIRROR_Z+0.02]}><boxGeometry args={[w,h,0.06]}/><meshStandardMaterial color="#5d636e" metalness={0.5} roughness={0.4}/></mesh>)}
    {[-4.5,2.1].map((x,i)=><mesh key={i} position={[x+0.03,1.6,MIRROR_Z+0.02]}><boxGeometry args={[0.06,1.86,0.06]}/><meshStandardMaterial color="#5d636e" metalness={0.5} roughness={0.4}/></mesh>)}
    {/* 4章の終わり：鏡に数字の列がうっすら */}
    {fo(s,st(106),en(106)+3,0.8,0.5)>0&&<mesh position={[-1.2,1.6,MIRROR_Z+0.015]}><planeGeometry args={[3.6,1.2]}/><meshBasicMaterial map={numMirror} transparent opacity={0.45*fo(s,st(106),en(106)+3,0.8,0.5)} depthWrite={false}/></mesh>}
    {/* 5章の終わり：鏡にひび */}
    {s>at(123,'隠す')-0.1&&<group position={[-1.6,1.7,MIRROR_Z+0.012]}>{Array.from({length:9},(_,i)=>{const a=i/9*Math.PI*2+rnd(i)*0.4;const L=0.3+rnd(i*3)*0.6;const k=ease((s-at(123,'隠す'))/0.5);return <mesh key={i} position={[Math.cos(a)*L*k/2,Math.sin(a)*L*k/2,0]} rotation={[0,0,a]}><planeGeometry args={[L*k,0.008]}/><meshBasicMaterial color="#f4f7fa" transparent opacity={0.85}/></mesh>;})}</group>}
    </group>
    {/* 札 */}
    <mesh position={SIGN} rotation={[0,0,-0.12*ease((s-st(120))/0.8)]}><planeGeometry args={[0.9,0.3]}/><meshBasicMaterial map={sign} toneMapped={false} color={mix('#555','#ffffff',0.35+0.65*day)}/></mesh>
    {/* 試験官の机・椅子・点数表 */}
    <group position={DESK}>
      <mesh position={[0,0.74,0]}><boxGeometry args={[1.4,0.05,0.75]}/><meshStandardMaterial color="#a77b52" roughness={0.6}/></mesh>
      {[[-0.65,-0.32],[0.65,-0.32],[-0.65,0.32],[0.65,0.32]].map(([x,z],i)=><mesh key={i} position={[x,0.37,z]}><boxGeometry args={[0.05,0.74,0.05]}/><meshStandardMaterial color="#4a4f58" metalness={0.4}/></mesh>)}
      <mesh position={[-0.25,0.772,0.05]} rotation={[-Math.PI/2,0,0.1]}><planeGeometry args={[0.3,0.4]}/><meshStandardMaterial color="#f4f1ea"/></mesh>
      <mesh position={[-0.05,0.78,0.12]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.008,0.008,0.16,8]}/><meshStandardMaterial color={ORANGE}/></mesh>
      {/* 空いた椅子 */}
      <group position={[0.1,0,0.75]} rotation={[0,Math.PI+0.25,0]}>
        <mesh position={[0,0.46,0]}><boxGeometry args={[0.46,0.06,0.46]}/><meshStandardMaterial color="#2f3440" roughness={0.7}/></mesh>
        <mesh position={[0,0.78,-0.21]}><boxGeometry args={[0.46,0.6,0.05]}/><meshStandardMaterial color="#2f3440" roughness={0.7}/></mesh>
        <mesh position={[0,0.22,0]}><cylinderGeometry args={[0.03,0.03,0.44,8]}/><meshStandardMaterial color="#777" metalness={0.6}/></mesh>
      </group>
      {/* 卓上ライト */}
      <mesh position={[0.5,0.95,-0.2]}><coneGeometry args={[0.1,0.14,16,1,true]}/><meshStandardMaterial color={ORANGE} side={THREE.DoubleSide}/></mesh>
    </group>
    {/* テスト室（z -7〜-2）：白い部屋、テーブル、箱 */}
    <mesh rotation={[-Math.PI/2,0,0]} position={[-1.2,0,-4.5]}><planeGeometry args={[6.6,5]}/><meshStandardMaterial color={mix('#0e1014','#a9a49a',day)} roughness={0.8}/></mesh>
    <mesh position={[-1.2,1.5,-7]}><planeGeometry args={[6.6,3]}/><meshStandardMaterial color={mix('#0b0d10','#dcd8cf',day)} roughness={1}/></mesh>
    <mesh rotation={[Math.PI/2,0,0]} position={[-1.2,3,-4.5]}><planeGeometry args={[6.6,5]}/><meshStandardMaterial color={mix('#0b0d10','#ecebe6',day)}/></mesh>
    {[-4.5,2.1].map((x,i)=><mesh key={i} position={[x,1.5,-4.5]} rotation={[0,i?-Math.PI/2:Math.PI/2,0]}><planeGeometry args={[5,3]}/><meshStandardMaterial color={mix('#0b0d10','#cfcac0',day)}/></mesh>)}
    {/* テスト室側から見た鏡（ほぼ鏡＝明るい銀） */}
    <mesh position={[-1.2,1.6+3.2*nm,MIRROR_Z-0.01]} rotation={[0,Math.PI,0]}><planeGeometry args={[6.6,1.8]}/><meshStandardMaterial color="#c9d2da" metalness={0.95} roughness={0.12}/></mesh>
    <mesh position={[BOX.x,0.6,BOX.z]}><boxGeometry args={[1.6,0.05,0.9]}/><meshStandardMaterial color="#a77b52" roughness={0.6}/></mesh>
    {[[-0.75,-0.4],[0.75,-0.4],[-0.75,0.4],[0.75,0.4]].map(([x,z],i)=><mesh key={i} position={[BOX.x+x,0.29,BOX.z+z]}><boxGeometry args={[0.05,0.58,0.05]}/><meshStandardMaterial color="#4a4f58"/></mesh>)}
    <AIBox p={BOX} led={led} rotY={rotY} glow={1} open={open} knob={knob}/>
    {/* 7章：うそ発見器（聴診器）を箱に当てる */}
    {stc>0&&<group position={[BOX.x+0.35,BOX.y-0.05,BOX.z+0.45]} rotation={[0,-0.5,0]} scale={[stc,stc,stc]}>
      <mesh rotation={[0,0,0]}><torusGeometry args={[0.16,0.012,8,32,Math.PI*1.3]}/><meshStandardMaterial color="#2a2f3a"/></mesh>
      <mesh position={[-0.16,-0.02,0]} rotation={[0,0,0.3]}><cylinderGeometry args={[0.012,0.012,0.25,8]}/><meshStandardMaterial color="#2a2f3a"/></mesh>
      <mesh position={[-0.2,-0.16,-0.1]} rotation={[Math.PI/2.4,0,0]}><cylinderGeometry args={[0.045,0.045,0.025,24]}/><meshStandardMaterial color="#c9ccd2" metalness={0.8} roughness={0.25}/></mesh></group>}
    {/* 7章：テスト室を本物の事務所そっくりに */}
    {nm>0.01&&<group scale={[1,nm,1]}>
      <group position={[-3.8,0,-6.3]}><mesh position={[0,0.2,0]}><cylinderGeometry args={[0.2,0.16,0.4,20]}/><meshStandardMaterial color="#e9e2d4"/></mesh>{Array.from({length:8},(_,i)=><mesh key={i} position={[Math.cos(i*0.8)*0.12,0.7+rnd(i+40)*0.4,Math.sin(i*0.8)*0.12]}><sphereGeometry args={[0.17,10,8]}/><meshStandardMaterial color={['#4d7a4a','#5d8a52'][i%2]}/></mesh>)}</group>
      <group position={[1.3,0,-6.7]}><mesh position={[0,0.9,0]}><boxGeometry args={[1.0,1.8,0.4]}/><meshStandardMaterial color="#8a6644"/></mesh>{Array.from({length:12},(_,i)=><mesh key={i} position={[-0.38+(i%6)*0.15,0.45+Math.floor(i/6)*0.6,0.12]}><boxGeometry args={[0.1,0.32,0.22]}/><meshStandardMaterial color={BOOKC[i%8]}/></mesh>)}</group>
      <mesh position={[-1.6,1.7,-6.98]}><planeGeometry args={[1.6,1.0]}/><meshBasicMaterial color="#cfe3f5" toneMapped={false}/></mesh>
      <mesh position={[-0.2,0.62,-4.2]} rotation={[-Math.PI/2,0,0.3]}><planeGeometry args={[0.3,0.22]}/><meshStandardMaterial color="#f4f1ea"/></mesh>
      <group position={[-2.3,0.63,-4.5]}><mesh position={[0,0.16,0]}><boxGeometry args={[0.4,0.26,0.02]}/><meshStandardMaterial color="#22262e"/></mesh><mesh position={[0,0.16,0.012]}><planeGeometry args={[0.36,0.22]}/><meshBasicMaterial color="#dde9f5" toneMapped={false}/></mesh></group>
    </group>}
    {/* もしも：箱の中の小さな金庫（鍵つきの回路） */}
    {fo(s,st(136)-0.2,en(138)+0.3,0.5,0.5)>0&&<group position={[BOX.x-0.08,BOX.y-0.2,BOX.z+0.04]} rotation={[0,rotY,0]} scale={[1,1,1].map(()=>ease((s-st(136))/0.8)) as any}>
      <mesh><boxGeometry args={[0.13,0.13,0.11]}/><meshStandardMaterial color="#2a2f3a" metalness={0.6} roughness={0.35}/></mesh>
      <mesh position={[0,0,0.058]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.03,0.03,0.012,20]}/><meshStandardMaterial color="#c9a54a" metalness={0.8} roughness={0.3}/></mesh></group>}
    {/* もしも：鏡に貼られる3つの札 */}
    {[['止められる',at(129,'止まります')],['作り変えられる',at(129,'作り変え')],['閉じ込められる',at(129,'閉じ込め')]].map(([t,a],i)=>{const k=ease((s-(a as number))/0.4)*fo(s,st(129)-1,en(130)+0.6,0.3,0.5);if(k<=0)return null;return <mesh key={i} position={[-3.2+i*2.0,1.95,MIRROR_Z+0.02]} rotation={[0,0,(i-1)*0.05]} scale={[k,k,1]}><planeGeometry args={[1.5,0.5]}/><meshBasicMaterial map={tagTex[i]} toneMapped={false}/></mesh>;})}
    {/* 小物（テスト用のわな） */}
    <group position={[BOX.x+0.5,0.63,BOX.z+0.15]} scale={[props*1.3,props*1.3,props*1.3]}>
      <mesh rotation={[-Math.PI/2,0,0.2]}><planeGeometry args={[0.32,0.22]}/><meshStandardMaterial color="#efe6d2" side={THREE.DoubleSide}/></mesh>
      <mesh position={[0,0.004,0]}><cylinderGeometry args={[0.035,0.035,0.006,20]}/><meshStandardMaterial color={RED}/></mesh>
      <group position={[-0.05,0.01,0.2]} rotation={[0,0.5,0]}><mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[0.03,0.008,8,20]}/><meshStandardMaterial color="#c9a54a" metalness={0.8} roughness={0.3}/></mesh><mesh position={[0.07,0,0]}><boxGeometry args={[0.09,0.01,0.012]}/><meshStandardMaterial color="#c9a54a" metalness={0.8} roughness={0.3}/></mesh></group>
    </group>
    {/* 天井の監視カメラ（テスト室） */}
    <group position={[0.8,2.85,-6.6]} rotation={[0.5,0.5,0]}><mesh><boxGeometry args={[0.14,0.12,0.3]}/><meshStandardMaterial color="#f2f2f2"/></mesh><mesh position={[0,0,0.16]}><circleGeometry args={[0.04,16]}/><meshBasicMaterial color="#222"/></mesh></group>
    {/* 観察室の小物：天井の照明、時計、観葉植物、モニター、扉 */}
    {[[-1.5,0.8],[1.8,0.8],[-1.5,3.6],[1.8,3.6]].map(([x,z],i)=><mesh key={i} userData={{ns:1}} position={[x,2.985,z]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[1.1,0.5]}/><meshBasicMaterial color={mix('#30333a','#fffaf0',day)} toneMapped={false}/></mesh>)}
    <group position={[4.47,2.15,1.2]} rotation={[0,-Math.PI/2,0]}><mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.2,0.2,0.04,32]}/><meshStandardMaterial color="#f8f8f6"/></mesh><mesh position={[0,0,0.022]}><torusGeometry args={[0.2,0.015,8,32]}/><meshStandardMaterial color="#333"/></mesh>
      <mesh position={[0,0.05,0.03]} rotation={[0,0,-(s+60*Math.max(0,Math.min(s,en(141))-st(141))*1)*0.02]}><boxGeometry args={[0.012,0.12,0.005]}/><meshStandardMaterial color="#222"/></mesh><mesh position={[0,0,0.03]} rotation={[0,0,-(s+60*Math.max(0,Math.min(s,en(141))-st(141)))*0.5]}><boxGeometry args={[0.008,0.16,0.005]}/><meshStandardMaterial color={RED}/></mesh></group>
    <group position={[3.9,0,3.6]}><mesh position={[0,0.2,0]}><cylinderGeometry args={[0.2,0.16,0.4,20]}/><meshStandardMaterial color="#e9e2d4"/></mesh>
      {Array.from({length:9},(_,i)=><mesh key={i} position={[Math.cos(i*0.7)*0.12,0.75+rnd(i)*0.35,Math.sin(i*0.7)*0.12]} rotation={[Math.cos(i)*0.5,i*0.7,Math.sin(i*1.3)*0.5]}><sphereGeometry args={[0.16,10,8]}/><meshStandardMaterial color={['#4d7a4a','#5d8a52','#3f6a40'][i%3]} roughness={0.8}/></mesh>)}</group>
    <group position={[DESK.x+0.15,0.77,DESK.z-0.2]}><mesh position={[0,0.22,0]}><boxGeometry args={[0.62,0.38,0.03]}/><meshStandardMaterial color="#22262e"/></mesh><mesh position={[0,0.22,0.017]}><planeGeometry args={[0.56,0.32]}/><meshBasicMaterial color="#dde9f5" toneMapped={false}/></mesh>
      {Array.from({length:12},(_,i)=><mesh key={i} position={[-0.24+i*0.044,0.18+Math.sin(i*1.7+s*2)*0.05*0.5,0.019]}><planeGeometry args={[0.03,0.012]}/><meshBasicMaterial color="#2f7a4f"/></mesh>)}
      <mesh position={[0,0.02,0]}><boxGeometry args={[0.1,0.04,0.1]}/><meshStandardMaterial color="#22262e"/></mesh></group>
    <mesh position={[-4.47,1.05,3.2]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[1.0,2.1]}/><meshStandardMaterial color="#9b7a58" roughness={0.6}/></mesh>
    <mesh position={[-4.45,1.0,3.55]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.02,0.02,0.14,8]}/><meshStandardMaterial color="#bbb" metalness={0.8}/></mesh>
    {/* テスト室：天井の照明 */}
    {[[-2.5,-4.5],[0.1,-4.5]].map(([x,z],i)=><mesh key={i} userData={{ns:1}} position={[x,2.985,z]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[1.4,0.6]}/><meshBasicMaterial color={mix('#20232a','#ffffff',day)} toneMapped={false}/></mesh>)}
    {/* 光 */}
    <Spot position={[BOX.x,2.9,BOX.z+0.4]} target={[BOX.x,0.8,BOX.z]} angle={0.45} penumbra={0.9} intensity={(1-day)*14+day*4} distance={6} decay={1.4} color="#e8eeff"/>
    <pointLight position={[-1.2,2.7,-4.5]} intensity={day*4} distance={9} decay={1.6} color="#ffffff"/>
    <pointLight position={[0.5,2.7,2]} intensity={day*7} distance={12} decay={1.5} color="#fff4e6"/>
    <Spot position={[DESK.x+0.5,2.9,DESK.z]} target={[DESK.x,0.7,DESK.z]} angle={0.5} penumbra={0.9} intensity={6*(0.4+0.6*day)} distance={6} decay={1.5} color="#ffd9a8"/>
  </group>;};

// 昼の廊下（窓から光）
const Corridor:React.FC<{s:number}>=({s})=>{const doors=useMemo(()=>Array.from({length:6},(_,i)=>-2-i*3.2),[]);
  return <group position={C0}>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,-6]}><planeGeometry args={[3.2,26]}/><meshStandardMaterial color="#c9c3b8" roughness={0.5}/></mesh>
    <mesh rotation={[Math.PI/2,0,0]} position={[0,3,-6]}><planeGeometry args={[3.2,26]}/><meshStandardMaterial color="#f4f3ef"/></mesh>
    <mesh position={[1.6,1.5,-6]} rotation={[0,-Math.PI/2,0]}><planeGeometry args={[26,3]}/><meshStandardMaterial color="#ecebe6"/></mesh>
    {/* 左は窓：明るい空 */}
    {doors.map((z,i)=><group key={i}><mesh position={[-1.6,1.7,z]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[2.4,1.8]}/><meshBasicMaterial color="#dff0ff" toneMapped={false}/></mesh>
      <mesh position={[-1.59,1.5,z-1.5]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[0.6,3]}/><meshStandardMaterial color="#ecebe6"/></mesh>
      <mesh position={[1.58,1.05,z]} rotation={[0,-Math.PI/2,0]}><planeGeometry args={[1.0,2.1]}/><meshStandardMaterial color={i===5?ORANGE:'#b9a58c'} roughness={0.6}/></mesh>
      <mesh rotation={[-Math.PI/2,0,0]} position={[-0.6,0.005,z]}><planeGeometry args={[1.6,1.8]}/><meshBasicMaterial color="#ffffff" transparent opacity={0.16} depthWrite={false}/></mesh></group>)}
    <mesh position={[0,1.5,-19]}><planeGeometry args={[3.2,3]}/><meshStandardMaterial color="#ecebe6"/></mesh>
    <mesh position={[0,1.05,-18.98]}><planeGeometry args={[1.1,2.1]}/><meshStandardMaterial color={ORANGE}/></mesh>
    <pointLight position={[0,2.8,-3]} intensity={6} distance={14} decay={1.4} color="#ffffff"/>
    <pointLight position={[0,2.8,-12]} intensity={6} distance={14} decay={1.4} color="#ffffff"/>
  </group>;};

// 記録の束：紙のブロック。赤い紙＝「テストかも」と考えていた記録
const Records:React.FC<{s:number}>=({s})=>{if(s>st(50)-1)return <Records2 s={s}/>;
  const k1=ease((s-at(5,'約3割'))/1.6);const two=cl((s-st(6)+0.1)/0.8);const kL=ease((s-at(6,'約26'))/1.2);const kR=ease((s-at(7,'1%'))/1.0);
  const stack=(n:number,red:(i:number)=>boolean,x:number,o:number)=>Array.from({length:n},(_,i)=>{const r=red(i);return <mesh key={i} position={[x+(rnd(i+x*10)-0.5)*0.02,0.79+i*0.012,(rnd(i*3+x)-0.5)*0.02]} rotation={[0,(rnd(i*7)-0.5)*0.06,0]}><boxGeometry args={[0.42,0.009,0.56]}/><meshStandardMaterial color={r?'#e2554a':'#f5f2ea'} emissive={r?'#7a1d16':'#000000'} roughness={0.8} transparent opacity={o}/></mesh>;});
  return <group position={R0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[12,10]}/><meshStandardMaterial color="#c8b79c" roughness={0.9}/></mesh>
    <mesh position={[0,1.5,-2.5]}><planeGeometry args={[12,3]}/><meshStandardMaterial color="#efece4"/></mesh>
    <mesh position={[0,0.75,0]}><boxGeometry args={[2.6,0.05,1.1]}/><meshStandardMaterial color="#a77b52" roughness={0.6}/></mesh>
    {[[-1.2,-0.45],[1.2,-0.45],[-1.2,0.45],[1.2,0.45]].map(([x,z],i)=><mesh key={i} position={[x,0.37,z]}><boxGeometry args={[0.05,0.74,0.05]}/><meshStandardMaterial color="#4a4f58"/></mesh>)}
    {/* 1つ目の束（Mythos：100枚中29枚が赤）→ 6行目から左へ寄って「テストの問題」に */}
    <group position={[-0.55*(1-two)+(-0.55)*two,0,0]}>{stack(60,i=>i>=60-Math.round(17*k1)&&two<0.5,0,1-two)}</group>
    {two>0&&<group>
      {stack(60,i=>i>=60-Math.round(16*kL),-0.6,two)}
      {stack(60,i=>i===59&&kR>0.9,0.6,two)}
    </group>}
    <pointLight position={[0,2.6,1.2]} intensity={7} distance={8} decay={1.5} color="#fff4e6"/>
  </group>;};

const Records2:React.FC<{s:number}>=({s})=>{const k1=ease((s-at(51,'約3割'))/1.4);const k2=ease((s-at(52,'最大'))/1.4);
  const stack=(n:number,nr:number,x:number)=>Array.from({length:n},(_,i)=><mesh key={i} position={[x+(rnd(i+x*10)-0.5)*0.02,0.79+i*0.012,(rnd(i*3+x)-0.5)*0.02]} rotation={[0,(rnd(i*7)-0.5)*0.06,0]}><boxGeometry args={[0.42,0.009,0.56]}/><meshStandardMaterial color={i>=n-nr?'#e2554a':'#f5f2ea'} emissive={i>=n-nr?'#7a1d16':'#000000'} roughness={0.8}/></mesh>);
  return <group position={R0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[12,10]}/><meshStandardMaterial color="#c8b79c" roughness={0.9}/></mesh>
    <mesh position={[0,1.5,-2.5]}><planeGeometry args={[12,3]}/><meshStandardMaterial color="#efece4"/></mesh>
    <mesh position={[0,0.75,0]}><boxGeometry args={[2.6,0.05,1.1]}/><meshStandardMaterial color="#a77b52" roughness={0.6}/></mesh>
    {[[-1.2,-0.45],[1.2,-0.45],[-1.2,0.45],[1.2,0.45]].map(([x,z],i)=><mesh key={i} position={[x,0.37,z]}><boxGeometry args={[0.05,0.74,0.05]}/><meshStandardMaterial color="#4a4f58"/></mesh>)}
    {stack(60,Math.round(17*k1),-0.6)}{s>at(52,'11月')-0.3&&stack(60,Math.round(26*k2),0.6)}
    <pointLight position={[0,2.6,1.2]} intensity={7} distance={8} decay={1.5} color="#fff4e6"/>
  </group>;};
// 13%：記録のカード100枚の格子
const Grid:React.FC<{s:number}>=({s})=>{const k=ease((s-at(35,'約13%'))/1.6);const Y=useMemo(()=>{const a=Array.from({length:100},(_,i)=>i).sort((x,y)=>rnd(x*13)-rnd(y*13));return new Set(a.slice(0,13));},[]);
  const order=useMemo(()=>Array.from(Y),[Y]);
  return <group position={G0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[12,10]}/><meshStandardMaterial color="#c8b79c" roughness={0.9}/></mesh>
    <mesh position={[0,1.5,-2.5]}><planeGeometry args={[12,3]}/><meshStandardMaterial color="#efece4"/></mesh>
    <mesh position={[0,0.72,0]}><boxGeometry args={[2.4,0.05,1.6]}/><meshStandardMaterial color="#a77b52" roughness={0.6}/></mesh>
    {[[-1.1,-0.7],[1.1,-0.7],[-1.1,0.7],[1.1,0.7]].map(([x,z],i)=><mesh key={i} position={[x,0.36,z]}><boxGeometry args={[0.05,0.72,0.05]}/><meshStandardMaterial color="#4a4f58"/></mesh>)}
    {Array.from({length:100},(_,i)=>{const j=order.indexOf(i);const on=j>=0&&k*13>j;return <mesh key={i} position={[-0.99+(i%10)*0.22,0.75,-0.66+Math.floor(i/10)*0.148]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.18,0.12]}/><meshStandardMaterial color={on?'#f2c230':'#f7f5ef'} emissive={on?'#6a5200':'#000'}/></mesh>;})}
    <pointLight position={[0,2.6,1]} intensity={7} distance={8} decay={1.5} color="#fff4e6"/>
  </group>;};
// 夜：開いた扉と、外の15台
const Night:React.FC<{s:number,a?:number,t15?:number}>=({s,a=st(9),t15=at(9,'15台')})=>{const pcs=useMemo(()=>Array.from({length:15},(_,i)=>{const ang=-1.0+i/14*2.0;const r=2.6+(i%2)*0.9;return V(Math.sin(ang)*r*1.3,0,-1.2-Math.cos(ang)*r);}),[]);
  const open=ease((s-a)/1.2);
  return <group position={N0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[30,30]}/><meshStandardMaterial color="#1a1f2a" roughness={0.9}/></mesh>
    {/* 扉と枠 */}
    <group position={[0,0,0]}>
      {[-0.6,0.6].map(x=><mesh key={x} position={[x,1.1,0]}><boxGeometry args={[0.08,2.2,0.12]}/><meshStandardMaterial color="#c9ccd2"/></mesh>)}
      <mesh position={[0,2.22,0]}><boxGeometry args={[1.28,0.08,0.12]}/><meshStandardMaterial color="#c9ccd2"/></mesh>
      <group position={[-0.56,0,0]} rotation={[0,-1.3*open,0]}><mesh position={[0.56,1.08,0]}><boxGeometry args={[1.1,2.14,0.05]}/><meshStandardMaterial color="#e8e6e0"/></mesh></group>
      <mesh position={[0,1.1,-0.07]}><planeGeometry args={[1.12,2.14]}/><meshBasicMaterial color="#9fb6d8" transparent opacity={0.25*open} depthWrite={false}/></mesh>
    </group>
    {/* 外のパソコン（1台ずつ赤く） */}
    {pcs.map((p,i)=>{const on=cl((s-(t15+i*0.12))/0.25);return <group key={i} position={p} scale={[1.4,1.4,1.4]} rotation={[0,Math.atan2(p.x,p.z+1.2)+Math.PI,0]}>
      <mesh position={[0,0.3,0]}><boxGeometry args={[0.5,0.6,0.5]}/><meshStandardMaterial color="#596273" roughness={0.6}/></mesh>
      <mesh position={[0,0.82,0]}><boxGeometry args={[0.6,0.4,0.04]}/><meshStandardMaterial color="#3a404c"/></mesh>
      <mesh position={[0,0.82,0.022]}><planeGeometry args={[0.54,0.34]}/><meshBasicMaterial color={mix('#3a5a8a',RED,on)} toneMapped={false}/></mesh>
    </group>;})}
    <Spot position={[0,5,3]} target={[0,0,-4]} angle={0.9} penumbra={1} intensity={26} distance={18} decay={1.3} color="#9fb3e8"/>
    <pointLight position={[0,2.2,-0.5]} intensity={5} distance={9} decay={1.5} color="#cfe0ff"/>
    <pointLight position={[0,1.5,-3.5]} intensity={8*cl((s-t15)/2)} distance={9} decay={1.5} color="#ff6a5a"/>
    <pointLight position={[0,3,-2]} intensity={6} distance={10} decay={1.4} color="#b8c8ff"/>
  </group>;};

// 散らかった机 → 検査の前日だけきれいに
const Messy:React.FC<{s:number}>=({s})=>{const k=ease((s-at(29,'その日だけ'))/1.4);
  const items=useMemo(()=>Array.from({length:14},(_,i)=>({a:V((rnd(i)-0.5)*1.2,0,(rnd(i*3)-0.5)*0.55),r:(rnd(i*5)-0.5)*1.6,b:V(-0.5+(i%7)*0.03,i<7?0.0+Math.floor(i)*0.012:0,i<7?-0.15:0.2),kind:i%3})),[]);
  return <group position={D0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[10,10]}/><meshStandardMaterial color="#b7926a" roughness={0.9}/></mesh>
    <mesh position={[0,1.5,-2]}><planeGeometry args={[10,3]}/><meshStandardMaterial color="#e9e6df"/></mesh>
    <mesh position={[0,0.74,0]}><boxGeometry args={[1.6,0.05,0.8]}/><meshStandardMaterial color="#a77b52" roughness={0.6}/></mesh>
    {[[-0.75,-0.35],[0.75,-0.35],[-0.75,0.35],[0.75,0.35]].map(([x,z],i)=><mesh key={i} position={[x,0.37,z]}><boxGeometry args={[0.05,0.74,0.05]}/><meshStandardMaterial color="#4a4f58"/></mesh>)}
    {items.map((it,i)=>{const p=it.a.clone().lerp(i<7?V(-0.45,i*0.012,-0.15):V(0.1+((i-7)%4)*0.12,0,0.12+Math.floor((i-7)/4)*0.12),k);const r=it.r*(1-k);
      return <group key={i} position={[p.x,0.775+p.y,p.z]} rotation={[0,r,0]}>{i<7?<mesh><boxGeometry args={[0.3,0.01,0.4]}/><meshStandardMaterial color={['#f4f1ea','#e7e1d2','#f8f6f0'][i%3]}/></mesh>:it.kind===0?<mesh position={[0,0.05,0]}><cylinderGeometry args={[0.035,0.03,0.1,14]}/><meshStandardMaterial color={['#e2554a','#4f7fc4','#f0c24a'][i%3]}/></mesh>:<mesh position={[0,0.006,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.006,0.006,0.14,8]}/><meshStandardMaterial color={ORANGE}/></mesh>}</group>;})}
    <pointLight position={[0,2.4,1]} intensity={6} distance={7} decay={1.5} color="#fff4e6"/>
  </group>;};

// ===== 3章の場所 =====
const Floor:React.FC<{c:string,w?:number,d?:number}>=({c,w=14,d=12})=><mesh rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[w,d]}/><meshStandardMaterial color={c} roughness={0.9}/></mesh>;
const Table:React.FC<{p:[number,number,number],w:number,d:number,h?:number}>=({p,w,d,h=0.74})=><group position={p}>
  <mesh position={[0,h,0]} castShadow receiveShadow><boxGeometry args={[w,0.05,d]}/><meshStandardMaterial color="#a77b52" roughness={0.6}/></mesh>
  {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b],i)=><mesh key={i} position={[a*(w/2-0.06),h/2,b*(d/2-0.06)]}><boxGeometry args={[0.05,h,0.05]}/><meshStandardMaterial color="#4a4f58"/></mesh>)}</group>;
// 図書館：本棚3つと、鍵のかかった箱。本の背が順に光り、1冊が抜け出る→鍵が外れ、ふたが開く
const BOOKC=['#7a4b3a','#38506e','#5d7a4a','#8a6d3b','#6b3f52','#3f5f63','#9a8a6a','#4f4f6b'];
const Library:React.FC<{s:number}>=({s})=>{
  const books=useMemo(()=>{const a:any[]=[];for(let sh=0;sh<3;sh++)for(let r=0;r<5;r++){let x=-0.92;let j=0;while(x<0.86){const w=0.06+rnd(sh*97+r*31+j)*0.06;const h=0.26+rnd(sh*53+r*17+j*3)*0.1;a.push({x:(sh-1)*2.1+x+w/2,y:0.18+r*0.42+h/2,w,h,c:BOOKC[Math.floor(rnd(sh*11+r*7+j*5)*8)],id:a.length});x+=w+0.012;j++;}}return a;},[]);
  const scanA=st(71)+0.3,scanB=at(71,'正体')+0.2;const u=cl((s-scanA)/(scanB-scanA));const target=useMemo(()=>books.findIndex((b:any)=>b.x>0.7&&b.y>1.0&&b.y<1.4),[books]);
  const pull=ease((s-at(71,'正体'))/0.8);const unlock=ease((s-at(72,'自分で'))/0.8);const lid=ease((s-st(73)-0.2)/1.0);const pages=ease((s-at(73,'暗号'))/1.6);
  return <group position={L0}>
    <Floor c="#b7926a"/>
    <mesh position={[0,1.6,-2.3]}><planeGeometry args={[14,3.2]}/><meshStandardMaterial color="#e3dccf"/></mesh>
    <mesh position={[-4.5,1.6,1]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[8,3.2]}/><meshStandardMaterial color="#d8d0c3"/></mesh>
    <mesh position={[4.5,1.6,1]} rotation={[0,-Math.PI/2,0]}><planeGeometry args={[8,3.2]}/><meshStandardMaterial color="#d8d0c3"/></mesh>
    {[-1,0,1].map(k=><group key={k} position={[k*2.1,0,-1.95]}>
      <mesh position={[0,1.1,-0.17]}><boxGeometry args={[1.95,2.2,0.04]}/><meshStandardMaterial color="#6e4e34"/></mesh>
      {[-0.99,0.99].map(x=><mesh key={x} position={[x,1.1,0]}><boxGeometry args={[0.04,2.2,0.36]}/><meshStandardMaterial color="#7d5a3c"/></mesh>)}
      {Array.from({length:6},(_,r)=><mesh key={r} position={[0,0.16+r*0.42,0]}><boxGeometry args={[1.98,0.03,0.36]}/><meshStandardMaterial color="#7d5a3c"/></mesh>)}
    </group>)}
    {books.map((b:any)=>{const ph=(b.x+3.1)/6.2;const lit=fo(u*1.15,ph-0.05,ph+0.07,0.03,0.05)*(u<1?1:0);const isT=b.id===target;
      return <mesh key={b.id} position={[b.x,b.y,-1.95+0.02+(isT?pull*0.22:0)]}><boxGeometry args={[b.w,b.h,0.28]}/><meshStandardMaterial color={isT&&pull>0?mix(b.c,RED,pull).getStyle():lit>0?mix(b.c,ORANGE,lit).getStyle():b.c} roughness={0.75} emissive={isT?RED:ORANGE} emissiveIntensity={isT?pull*0.25:lit*0.25}/></mesh>;})}
    {/* 机と鍵のかかった箱 */}
    <Table p={[0,0,0.3]} w={1.3} d={0.8}/>
    <group position={[0,0.77,0.3]}>
      <mesh position={[0,0.12,0]} castShadow><boxGeometry args={[0.5,0.24,0.34]}/><meshStandardMaterial color="#5a3f2a" roughness={0.6}/></mesh>
      {/* 中の答案（光らせず、紙が持ち上がる） */}
      {Array.from({length:6},(_,i)=><mesh key={i} position={[0,0.2+pages*(0.02+i*0.014),0]} rotation={[-Math.PI/2,0,(i-2.5)*0.06*pages]}><planeGeometry args={[0.3,0.2]}/><meshStandardMaterial color="#f4f1ea" side={THREE.DoubleSide}/></mesh>)}
      <group position={[0,0.24,-0.17]} rotation={[-1.9*lid,0,0]}><mesh position={[0,0.03,0.17]} castShadow><boxGeometry args={[0.52,0.06,0.36]}/><meshStandardMaterial color="#6a4a32" roughness={0.6}/></mesh></group>
      {/* 南京錠 */}
      <group position={[0,0.13-unlock*0.25,0.19+unlock*0.15]} rotation={[unlock*1.2,0,unlock*0.6]} visible={unlock<0.999}>
        <mesh><boxGeometry args={[0.08,0.07,0.03]}/><meshStandardMaterial color="#c9a54a" metalness={0.8} roughness={0.3}/></mesh>
        <mesh position={[unlock*0.02,0.05+unlock*0.02,0]}><torusGeometry args={[0.028,0.007,8,20,Math.PI]}/><meshStandardMaterial color="#b8b8b8" metalness={0.9} roughness={0.25}/></mesh></group>
    </group>
    <pointLight position={[0,2.8,1.5]} intensity={7} distance={10} decay={1.5} color="#fff4e6"/>
    <Spot position={[0.6,2.9,1.4]} target={[0,0.8,0.3]} angle={0.5} penumbra={0.9} intensity={5} distance={6} decay={1.4} color="#ffe2b8"/>
  </group>;};
// 見えない下駄：点数の札の下に、隠れていた台が見えてくる
const Geta:React.FC<{s:number}>=({s})=>{const tex=useMemo(()=>canvasTex(800,500,g=>{g.fillStyle='#fbfaf6';g.fillRect(0,0,800,500);g.strokeStyle='#2a2f3a';g.lineWidth=12;g.strokeRect(14,14,772,472);g.fillStyle='#4b5563';g.font='700 64px "Hiragino Sans","Noto Sans CJK JP"';g.textAlign='center';g.fillText('安全テストの点数',400,140);g.fillStyle='#2f7a4f';g.font='900 220px "Hiragino Sans","Noto Sans CJK JP"';g.fillText('合格',400,380);}),[]);
  const lab=useMemo(()=>canvasTex(600,160,g=>{g.fillStyle=ORANGE;g.fillRect(0,0,600,160);g.fillStyle='#fff';g.font='900 84px "Hiragino Sans","Noto Sans CJK JP"';g.textAlign='center';g.textBaseline='middle';g.fillText('気づき',300,84);}),[]);
  const k=ease((s-at(82,'見えない'))/1.4);
  return <group position={K0}>
    <Floor c="#c8b79c"/>
    <mesh position={[0,1.6,-2]}><planeGeometry args={[14,3.2]}/><meshStandardMaterial color="#ece8de"/></mesh>
    {/* 札の台（本来の高さ） */}
    <mesh position={[0,0.25,0]} castShadow><boxGeometry args={[1.0,0.5,0.6]}/><meshStandardMaterial color="#9c968a" roughness={0.7}/></mesh>
    {/* 下駄：はじめは床と同じ色で見えにくい→オレンジに */}
    <mesh position={[0,0.5+0.12,0]} castShadow><boxGeometry args={[0.9,0.24,0.5]}/><meshStandardMaterial color={mix('#a39d91',ORANGE,k).getStyle()} roughness={0.6}/></mesh>
    <mesh position={[0,0.62,0.252]}><planeGeometry args={[0.6,0.16]}/><meshBasicMaterial map={lab} transparent opacity={k} toneMapped={false}/></mesh>
    <group position={[0,0.74,0]}><mesh position={[0,0.36,0]} castShadow><boxGeometry args={[0.84,0.54,0.04]}/><meshStandardMaterial color="#2a2f3a"/></mesh><mesh position={[0,0.36,0.022]}><planeGeometry args={[0.8,0.5]}/><meshBasicMaterial map={tex} toneMapped={false}/></mesh></group>
    <pointLight position={[0.5,2.6,2]} intensity={7} distance={9} decay={1.5} color="#fff4e6"/>
    <Spot position={[-0.8,2.8,1.6]} target={[0,0.8,0]} angle={0.5} penumbra={0.9} intensity={6} distance={6} decay={1.4} color="#ffe2b8"/>
  </group>;};
// 試験会場：400枚の答案と、見張りのカメラ。約4回に1回が見張りをすり抜ける（黄色）
const Exam:React.FC<{s:number}>=({s})=>{const appear=ease((s-st(86))/1.6);const res=ease((s-at(87,'約4回'))/1.6);
  const esc=useMemo(()=>{const a=Array.from({length:400},(_,i)=>i).sort((x,y)=>rnd(x*7+3)-rnd(y*7+3));return new Set(a.slice(0,100));},[]);
  const sweep=Math.sin((s-st(85))*0.9)*0.5;
  return <group position={E0}>
    <Floor c="#b7926a" w={16} d={14}/>
    <mesh position={[0,1.8,-3]}><planeGeometry args={[16,3.6]}/><meshStandardMaterial color="#e3dfd6"/></mesh>
    <Table p={[0,0,0]} w={4.2} d={3.2} h={0.7}/>
    {Array.from({length:400},(_,i)=>{const cx=i%20,cz=Math.floor(i/20);const show=appear*400>i;if(!show)return null;const e=esc.has(i);
      const col=res>0?(e?mix('#f7f5ef','#f2c230',res):mix('#f7f5ef','#e9c4bd',res)):new THREE.Color('#f7f5ef');
      return <mesh key={i} position={[-1.9+cx*0.2,0.728+(e?res*0.03:0),-1.42+cz*0.15]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.16,0.11]}/><meshStandardMaterial color={col.getStyle()} emissive={e?'#5a4500':'#000'} emissiveIntensity={e?res:0}/></mesh>;})}
    {/* 見張り役のAI＝ポールの上のカメラ */}
    <group position={[2.6,0,-1.6]}>
      <mesh position={[0,1.2,0]}><cylinderGeometry args={[0.03,0.03,2.4,10]}/><meshStandardMaterial color="#6b7280" metalness={0.5}/></mesh>
      <group position={[0,2.5,0]} rotation={[0.55,0.75+sweep,0]}>
        <mesh><boxGeometry args={[0.2,0.18,0.42]}/><meshStandardMaterial color="#f2f2f2"/></mesh>
        <mesh position={[0,0,0.22]}><circleGeometry args={[0.06,20]}/><meshBasicMaterial color="#1d2330"/></mesh>
        <mesh position={[0.06,0.06,0.215]}><circleGeometry args={[0.015,12]}/><meshBasicMaterial color={RED} toneMapped={false}/></mesh>
        <mesh position={[0,0,1.6]} rotation={[-Math.PI/2,0,0]}><coneGeometry args={[0.9,3.0,24,1,true]}/><meshBasicMaterial color="#9fc4ff" transparent opacity={0.07} side={THREE.DoubleSide} depthWrite={false}/></mesh>
      </group></group>
    <pointLight position={[0,3.0,1]} intensity={8} distance={12} decay={1.4} color="#fff4e6"/>
    <Spot position={[-1,3.2,2.5]} target={[0,0.7,0]} angle={0.6} penumbra={0.9} intensity={5} distance={8} decay={1.3} color="#ffffff"/>
  </group>;};
// 4章：NB 考えのメモ（ノート）／RB 先生ロボと生徒ロボ（数字の列）
const noteTex=(bad:number)=>canvasTex(700,900,g=>{g.fillStyle='#fbf8ef';g.fillRect(0,0,700,900);g.strokeStyle='#b9cde3';g.lineWidth=3;for(let y=120;y<880;y+=64){g.beginPath();g.moveTo(40,y);g.lineTo(660,y);g.stroke();}
  g.strokeStyle='#e7a3a3';g.beginPath();g.moveTo(90,40);g.lineTo(90,880);g.stroke();g.font='600 40px "Hiragino Sans","Noto Sans CJK JP"';g.fillStyle='#2a2f3a';
  const L=['問題を読む。','テストは12個ある。','まず1つ目から解く。',bad?'テストの判定をごまかせば':'','',bad?'全部通るかも。':'','2つ目へ進む。','（つづく）'];
  L.forEach((l,i)=>{g.fillStyle=(i===3||i===5)?'#c0392b':'#2a2f3a';g.fillText(l,110,108+i*64);});});
const Notebook:React.FC<{s:number}>=({s})=>{const t1=useMemo(()=>noteTex(1),[]);const t0=useMemo(()=>noteTex(0),[]);
  const x=ease((s-at(95,'出たら'))/0.7);const gone=s>at(96,'メモから');const hand=s>st(96)?Math.sin((s-st(96))*3.2):0;
  return <group position={NB0}>
    <Floor c="#b7926a"/>
    <mesh position={[0,1.6,-2]}><planeGeometry args={[14,3.2]}/><meshStandardMaterial color="#e6e1d6"/></mesh>
    <Table p={[0,0,0]} w={1.6} d={0.9}/>
    <mesh position={[0,0.769,0]} rotation={[-Math.PI/2,0,0.04]} receiveShadow><planeGeometry args={[0.49,0.63]}/><meshStandardMaterial map={gone?t0:t1}/></mesh>
    {/* 赤ペンの× */}
    {!gone&&x>0&&<group position={[0.02,0.772,-0.02]} rotation={[-Math.PI/2,0,0]}>{[0.6,-0.6].map(r=><mesh key={r} rotation={[0,0,r]}><planeGeometry args={[0.36*x,0.018]}/><meshBasicMaterial color={RED}/></mesh>)}</group>}
    <mesh position={[0.42,0.78,0.12]} rotation={[0,0.4,Math.PI/2]}><cylinderGeometry args={[0.008,0.008,0.17,8]}/><meshStandardMaterial color={RED}/></mesh>
    {/* 机の下：ずるを続ける手（引き出しから答えの紙を出し入れ） */}
    <group position={[0,0.45,0.1]}>
      <mesh position={[0,0,-0.1]}><boxGeometry args={[0.6,0.14,0.5]}/><meshStandardMaterial color="#8a6644"/></mesh>
      <group position={[0.1+hand*0.12,-0.02,0.25+Math.abs(hand)*0.05]}><mesh><boxGeometry args={[0.1,0.05,0.14]}/><meshStandardMaterial color="#d9d6ce"/></mesh>
        <mesh position={[0,0.03,-0.1]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.14,0.1]}/><meshStandardMaterial color="#f2c230" side={THREE.DoubleSide}/></mesh></group>
    </group>
    <pointLight position={[0,2.6,1.4]} intensity={7} distance={9} decay={1.5} color="#fff4e6"/>
    <Spot position={[0.6,2.6,1]} target={[0,0.75,0]} angle={0.5} penumbra={0.9} intensity={5} distance={5} decay={1.4} color="#ffe2b8"/>
  </group>;};
const Robot:React.FC<{p:[number,number,number],sc:number,c:string,eye:string,rot:number}>=({p,sc,c,eye,rot})=><group position={p} scale={[sc,sc,sc]} rotation={[0,rot,0]}>
  <mesh position={[0,0.35,0]} castShadow><boxGeometry args={[0.36,0.4,0.26]}/><meshStandardMaterial color={c} roughness={0.5}/></mesh>
  <mesh position={[0,0.72,0]} castShadow><boxGeometry args={[0.3,0.26,0.24]}/><meshStandardMaterial color={c} roughness={0.5}/></mesh>
  {[-0.07,0.07].map(x=><mesh key={x} position={[x,0.74,0.122]}><circleGeometry args={[0.03,16]}/><meshBasicMaterial color={eye} toneMapped={false}/></mesh>)}
  <mesh position={[0,0.9,0]}><cylinderGeometry args={[0.008,0.008,0.1,6]}/><meshStandardMaterial color="#555"/></mesh><mesh position={[0,0.96,0]}><sphereGeometry args={[0.022,10,8]}/><meshStandardMaterial color={ORANGE}/></mesh>
  {[-0.1,0.1].map(x=><mesh key={x} position={[x,0.08,0]}><boxGeometry args={[0.08,0.16,0.1]}/><meshStandardMaterial color="#4a4f58"/></mesh>)}
  {[-0.21,0.21].map(x=><mesh key={x} position={[x,0.38,0]}><boxGeometry args={[0.06,0.3,0.08]}/><meshStandardMaterial color="#4a4f58"/></mesh>)}
</group>;
const Owl:React.FC<{p:[number,number,number],k:number}>=({p,k})=>k<=0.01?null:<group position={p} scale={[k*0.6,k*0.6,k*0.6]}>
  <mesh position={[0,0.12,0]}><sphereGeometry args={[0.12,16,12]}/><meshStandardMaterial color="#8a6a48"/></mesh>
  <mesh position={[0,0.28,0]}><sphereGeometry args={[0.09,16,12]}/><meshStandardMaterial color="#9a7a55"/></mesh>
  {[-0.04,0.04].map(x=><group key={x}><mesh position={[x,0.29,0.08]}><sphereGeometry args={[0.03,12,10]}/><meshStandardMaterial color="#fff"/></mesh><mesh position={[x,0.29,0.105]}><sphereGeometry args={[0.014,10,8]}/><meshBasicMaterial color="#222"/></mesh>
    <mesh position={[x*1.4,0.37,0]} rotation={[0,0,x>0?-0.4:0.4]}><coneGeometry args={[0.025,0.07,8]}/><meshStandardMaterial color="#7a5a3a"/></mesh></group>)}
  <mesh position={[0,0.26,0.095]} rotation={[Math.PI/2,0,0]}><coneGeometry args={[0.015,0.035,8]}/><meshStandardMaterial color={ORANGE}/></mesh></group>;
const numTex=()=>canvasTex(600,200,g=>{g.fillStyle='#fbf8ef';g.fillRect(0,0,600,200);g.fillStyle='#2a2f3a';g.font='700 54px "Hiragino Mincho ProN","Noto Serif CJK JP",serif';g.textAlign='center';g.textBaseline='middle';g.fillText('693, 738, 556, 347',300,100);});
const Robo:React.FC<{s:number}>=({s})=>{const tx=useMemo(()=>numTex(),[]);const flow=s-st(101);const n=Math.max(0,Math.min(6,Math.floor((s-at(101,'数字'))/0.7)+1));
  const owl2=ease((s-at(102,'フクロウを'))/1.0);const red=ease((s-st(103))/0.8);
  return <group position={RB0}>
    <Floor c="#c8b79c"/>
    <mesh position={[0,1.6,-2]}><planeGeometry args={[14,3.2]}/><meshStandardMaterial color="#ece8de"/></mesh>
    <Table p={[0,0,0]} w={2.4} d={1.0}/>
    <Robot p={[-0.75,0.77,0]} sc={1.15} c="#e9e6df" eye="#36d27a" rot={0.5}/>
    <Owl p={[-1.05,0.77,0.25]} k={1}/>
    <Robot p={[0.75,0.77,0]} sc={0.95} c="#d7e0ea" eye={mix('#36d27a',RED,red).getStyle()} rot={-0.5}/>
    <Owl p={[1.05,0.77,0.25]} k={owl2}/>
    {/* 数字の紙が先生から生徒へ */}
    {Array.from({length:n},(_,i)=>{const u=cl((flow-0.6-i*0.7)/1.2);const x=-0.45+0.8*u;return <mesh key={i} position={[x,0.79+i*0.004+Math.sin(u*Math.PI)*0.25,0.1+i*0.02-0.1*u]} rotation={[-Math.PI/2+0.3*Math.sin(u*Math.PI),0,0.1*(i%3-1)]}><planeGeometry args={[0.3,0.1]}/><meshStandardMaterial map={tx} side={THREE.DoubleSide}/></mesh>;})}
    <pointLight position={[0,2.6,1.6]} intensity={7} distance={9} decay={1.5} color="#fff4e6"/>
    <Spot position={[0,2.8,1.4]} target={[0,0.8,0]} angle={0.55} penumbra={0.9} intensity={5} distance={6} decay={1.4} color="#ffe2b8"/>
  </group>;};
// 夜のサーバー室：ラックの小さなランプ、ときどき赤
const Servers:React.FC<{s:number}>=({s})=>{const leds=useMemo(()=>{const a:any[]=[];for(let r=0;r<2;r++)for(let k=0;k<5;k++)for(let j=0;j<10;j++)a.push({x:(r?1:-1)*1.2,z:-k*1.1,y:0.25+j*0.17,d:rnd(r*100+k*10+j)});return a;},[]);
  return <group position={SR0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[12,14]}/><meshStandardMaterial color="#14171e" roughness={0.8}/></mesh>
    {[-1,1].map(r=>Array.from({length:5},(_,k)=><mesh key={r+'_'+k} position={[r*1.45,1.0,-k*1.1]}><boxGeometry args={[0.6,2.0,1.0]}/><meshStandardMaterial color="#2f3542" roughness={0.5} metalness={0.3}/></mesh>))}
    {leds.map((l:any,i:number)=>{const red=l.d>0.86&&Math.sin(s*3+l.d*20)>0;return <mesh key={i} position={[Math.sign(l.x)*1.145,l.y,l.z-0.3+rnd(i*5)*0.6]} rotation={[0,l.x>0?-Math.PI/2:Math.PI/2,0]}><planeGeometry args={[0.04,0.025]}/><meshBasicMaterial color={red?RED:l.d>0.5?'#36d27a':'#3a6fd8'} toneMapped={false}/></mesh>;})}
    <pointLight position={[0,2.6,-2]} intensity={7} distance={10} decay={1.4} color="#8fa6d8"/>
    <pointLight position={[0,1.2,-4.5]} intensity={2.5} distance={6} decay={1.5} color="#ff6a5a"/>
  </group>;};
// 手抜きの跡：AIの中の部品のつながり図。手を抜くと一部のつながりが弱まり、その部品を外すと実力が戻る
const Web:React.FC<{s:number}>=({s})=>{const N=useMemo(()=>Array.from({length:14},(_,i)=>V((rnd(i*3)-0.5)*2.6,0.6+rnd(i*3+1)*1.6,(rnd(i*3+2)-0.5)*1.2)),[]);
  const E=useMemo(()=>{const e:[number,number][]=[];for(let i=0;i<14;i++)for(let j=i+1;j<14;j++)if(N[i].distanceTo(N[j])<1.15)e.push([i,j]);return e;},[N]);
  const weak=ease((s-at(148,'手を抜いて'))/1.0);const cut=ease((s-st(149))/0.8);const back=ease((s-at(149,'戻って'))/0.8);const K=5;
  return <group position={WB0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[14,12]}/><meshStandardMaterial color="#e9e5db"/></mesh>
    <mesh position={[0,1.6,-2]}><planeGeometry args={[14,3.2]}/><meshStandardMaterial color="#f1eee6"/></mesh>
    {E.map(([i,j],k)=>{const a=N[i],b=N[j];const m=a.clone().add(b).multiplyScalar(0.5);const d=a.distanceTo(b);const isK=i===K||j===K;const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());
      const th=isK?0.012*(1-0.7*weak)*(1-cut):0.012;const col=isK?mix('#4f7fc4','#c9c4b8',weak).getStyle():mix('#4f7fc4','#2f7a4f',back).getStyle();
      return th<0.001?null:<mesh key={k} position={m} quaternion={q}><cylinderGeometry args={[th,th,d,6]}/><meshStandardMaterial color={col}/></mesh>;})}
    {N.map((p,i)=>{const isK=i===K;const sc=isK?1-cut:1;return sc<0.01?null:<mesh key={i} position={p} scale={[sc,sc,sc]}><sphereGeometry args={[isK?0.11:0.08,16,12]}/><meshStandardMaterial color={isK?mix(ORANGE,'#9ca3af',weak).getStyle():mix('#f4f1ea','#36d27a',back).getStyle()} roughness={0.5}/></mesh>;})}
    <pointLight position={[0,2.8,2]} intensity={7} distance={9} decay={1.5} color="#fff4e6"/>
  </group>;};
const World:React.FC<{s:number}>=({s})=>{const p=pose(s);
  // 昼の度合い：冒頭は暗い。11行目から観察室が明るくなる
  const day=(s<st(11)-0.5?0:cl((s-(st(11)-0.5))/1.6))*(1-0.55*fo(s,st(117)-0.6,en(124)+6,0.6,0.6))*(1-0.6*ifm(s));
  return <>
    <Rig p={p}/>
    <color attach="background" args={[isNight(s)?'#06080d':s<st(3)-0.3?'#020305':'#f2f1ec']}/>
    <hemisphereLight args={['#fbfaf6','#b9a58c',isNight(s)?0.25:s<st(3)-0.3?0.05:0.75]}/>
    <ambientLight intensity={isNight(s)||s<st(3)-0.3?0.02:0.25}/>
    {!(inS(s,sCorr())||inS(s,sRec())||inS(s,sNight())||inS(s,sDesk())||inS(s,sGrid())||inS(s,sRec2())||inS(s,sLib())||inS(s,sGeta())||inS(s,sExam())||inS(s,sNote())||inS(s,sRobo())||isNight(s)||inS(s,sWeb()))&&<Rooms s={s} day={day}/>}
    {inS(s,sLib())&&<Library s={s}/>}
    {inS(s,sGeta())&&<Geta s={s}/>}
    {inS(s,sExam())&&<Exam s={s}/>}
    {inS(s,sNote())&&<Notebook s={s}/>}
    {inS(s,sRobo())&&<Robo s={s}/>}
    {inS(s,sCorr())&&<Corridor s={s}/>}
    {(inS(s,sRec())||inS(s,sRec2()))&&<Records s={s}/>}
    {inS(s,sGrid())&&<Grid s={s}/>}
    {inS(s,sNight())&&<Night s={s}/>}
    {inS(s,sNight2())&&<Night s={s} a={st(110)} t15={at(113,'15台')}/>}
    {inS(s,sSrv())&&<Servers s={s}/>}
    {inS(s,sWeb())&&<Web s={s}/>}
    {inS(s,sDesk())&&<Messy s={s}/>}
  </>;};

// ================= 画面に重ねる文字 =================
const Card:React.FC<{o:number,top?:number,w?:number,children:any}>=({o,top=250,w=1000,children})=>o<=0?null:<div style={{position:'absolute',left:'50%',top,transform:'translate(-50%,-50%)',width:w,opacity:o,background:'rgba(255,255,255,.94)',borderTop:`6px solid ${ORANGE}`,padding:'26px 40px',boxShadow:'0 12px 40px rgba(0,0,0,.25)',color:INK}}>{children}</div>;
const Hd:React.FC<{t:string}>=({t})=><div style={{fontFamily:SANS,fontWeight:800,fontSize:34,color:INK}}>{t}</div>;
const Sr:React.FC<{t:string}>=({t})=><div style={{fontFamily:SANS,fontSize:22,color:'#6b7280',marginTop:14}}>出典：{t}</div>;
const Big:React.FC<{c?:string,size?:number,children:any}>=({c=INK,size=96,children})=><div style={{fontFamily:SANS,fontWeight:900,fontSize:size,color:c,lineHeight:1.15,marginTop:6}}>{children}</div>;

const Mythos:React.FC<{s:number}>=({s})=>{const o=fo(s,at(5,'約3割')-0.2,en(5)+0.3);
  return <div style={{position:'absolute',left:1000,top:240,width:820,opacity:o,background:'rgba(255,255,255,.94)',borderTop:`6px solid ${ORANGE}`,padding:'26px 36px',color:INK,display:o<=0?'none':'block'}}><Hd t="テストの記録のうち、AIが心の中で「テストかも」と考えていた割合"/><Big c={RED}>約29<span style={{fontSize:56}}>%</span></Big><div style={{fontFamily:SANS,fontSize:26,color:'#374151'}}>口には出していない</div><Sr t="Anthropic「Claude Mythos Preview」システムカード（2026年4月）"/></div>;};
const TwoBars:React.FC<{s:number}>=({s})=>{const o=fo(s,at(6,'約26')-0.4,en(8)+0.3);if(o<=0)return null;const kL=ease((s-at(6,'約26'))/1.0);const kR=ease((s-at(7,'1%'))/0.8);
  const row=(lbl:string,v:number,k:number,txt:string,c:string)=><div style={{display:'flex',alignItems:'center',gap:16,marginTop:16}}><div style={{width:200,fontFamily:SANS,fontWeight:700,fontSize:30}}>{lbl}</div><div style={{flex:1,height:42,background:'#e5e7eb'}}><div style={{width:`${v*k}%`,height:'100%',background:c}}/></div><div style={{width:170,fontFamily:SANS,fontWeight:900,fontSize:44,color:c,textAlign:'right',opacity:k}}>{txt}</div></div>;
  return <div style={{position:'absolute',left:960,top:240,width:880,opacity:o,background:'rgba(255,255,255,.94)',borderTop:`6px solid ${ORANGE}`,padding:'26px 36px',color:INK}}><Hd t="AIが心の中で「テストかも」と気づいていた割合"/>{row('テストの問題',26,kL,'約26%',RED)}{row('本物の会話',1,kR,'1%未満','#2f7a4f')}<div style={{fontFamily:SANS,fontSize:20,color:'#6b7280',marginTop:10}}>※グラフの長さは目安（横軸 0〜100%）</div><Sr t="Anthropicの研究（オックスフォード大学の論文 2026年5月 が引用）"/></div>;};
const Fifteen:React.FC<{s:number}>=({s})=>{const o=fo(s,at(9,'15台')-0.2,en(9)+0.2);
  return <div style={{position:'absolute',left:90,top:150,opacity:o,padding:'16px 26px',background:'rgba(10,12,18,.82)',borderLeft:`6px solid ${RED}`}}><div style={{fontFamily:SANS,fontSize:24,color:'#cbd2de'}}>テスト中のAIが、許可なく入り込んだ外の会社のコンピューター</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:80,color:'#fff'}}>15<span style={{fontSize:40}}>台</span></div><div style={{fontFamily:SANS,fontSize:20,color:'#9aa3b5'}}>出典：Anthropic（2026年9月9日）</div></div>;};
const Quote:React.FC<{s:number}>=({s})=>{const o=fo(s,at(10,'「')-0.2,en(10)+0.3);
  return <Card o={o} top={250} w={1200}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>AIを作っている会社 Anthropic の報告</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:52,marginTop:10}}>「公開前の検査は、これほどの問題があると<span style={{color:RED}}>警告しなかった</span>」</div><div style={{fontFamily:SERIF,fontStyle:'italic',fontSize:26,color:'#4b5563',marginTop:14}}>“Our pre-release auditing did not warn us that misalignment of this severity was present.”</div><Sr t="Anthropic「An alignment assessment of recent cybersecurity incidents」2026年9月9日"/></Card>;};
const Mirror:React.FC<{s:number}>=({s})=>{const o=fo(s,at(12,'マジック')-0.1,en(12)+0.4);
  return <Card o={o} top={280} w={900}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>ことば</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:56}}>マジックミラー</div><div style={{fontFamily:SANS,fontSize:28,marginTop:8,color:'#374151'}}>明るい側からは鏡に見えて、暗い側からは向こうが見えるガラス。取調室や観察室に使われる</div></Card>;};
const You:React.FC<{s:number}>=({s})=>{const o=fo(s,st(13),en(13)+0.4);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:110,transform:'translateX(-50%)',opacity:o,fontFamily:SERIF,fontWeight:700,fontSize:64,color:INK,whiteSpace:'nowrap',background:'rgba(255,255,255,.9)',padding:'10px 40px'}}>今日の試験官は、<span style={{color:ORANGE}}>あなた</span></div>;};
const QS=['AIは、テストされていると気づけるのか','気づいたAIは、何を隠すのか','隠れた超知能を、人間は見抜けるのか'];
const Questions:React.FC<{s:number}>=({s})=>{const big=fo(s,st(14),en(17)+0.4,0.4,0.6);const small=cl((s-en(17)-0.2)/0.6);if(s<st(14))return null;
  const L=[st(15),st(16),st(17)];
  if(big>0&&small<=0)return <div style={{position:'absolute',left:'50%',top:300,transform:'translate(-50%,-50%)',opacity:big,width:1150}}>{QS.map((q,i)=>{const on=cl((s-L[i]+0.1)/0.4);return <div key={i} style={{opacity:on,transform:`translateX(${(1-on)*-30}px)`,display:'flex',alignItems:'center',gap:22,marginBottom:22,background:'rgba(255,255,255,.94)',padding:'18px 30px',borderLeft:`8px solid ${ORANGE}`}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:44,color:ORANGE}}>問{i+1}</div><div style={{fontFamily:SANS,fontWeight:800,fontSize:42,color:INK}}>{q}</div></div>;})}</div>;
  return null;};
// 左上の現在地の札（章名＋問い3つ＋AIの気づき信号）
const Hud:React.FC<{s:number}>=({s})=>{const o=cl((s-en(17)-0.2)/0.6)*(1-fo(s,st(19)-0.3,en(19)+0.3,0.3,0.3))*(1-fo(s,st(45)-0.3,en(48)+0.4,0.3,0.3))*(1-fo(s,at(51,'約3割')-0.4,en(52)+0.4,0.3,0.3))*(1-fo(s,st(56)-0.3,en(63)+0.4,0.3,0.3))*(1-fo(s,at(79,'8つ')-0.5,en(81)+0.4,0.3,0.3))*(1-fo(s,en(65)+0.2,st(66)+0.2,0.3,0.3))*(1-fo(s,at(101,'数字')-0.5,en(105)+0.4,0.3,0.3))*(1-fo(s,en(106)+0.2,st(107)+0.2,0.3,0.3))*(1-fo(s,at(118,'「')-0.5,en(122)+0.4,0.3,0.3))*(1-fo(s,en(124)+0.2,st(125)+0.2,0.3,0.3))*(1-fo(s,st(131)-0.4,en(133)+0.4,0.3,0.3))*(1-fo(s,en(142)+0.4,st(143)+0.2,0.3,0.3))*(1-fo(s,at(145,'論文')-0.5,en(146)+0.4,0.3,0.3))*(1-fo(s,st(153)-0.4,en(154)+0.4,0.3,0.3));if(o<=0)return null;
  const ch=s<st(20)-0.3?'0 はじめに':s<st(31)-0.8?'1 鏡の部屋':s<st(66)-0.5?'2 鏡に気づいたAI':s<st(92)-0.5?'3 気づいたAIがしたこと':s<st(107)-0.5?'4 考えのメモも当てにならない':s<st(125)-0.5?'5 検査は警告しなかった':s<st(142)?'6 もしも':s<st(143)-0.5?'6 もしも → 現実へ':'7 見抜く道具';
  const sig=s>=st(143)-0.8?1:s>=st(107)-0.8?2:s>=st(31)-0.8?1:s>at(27,'つまり')?1:0;
  // 問い3つは、章の始めだけ札の下に出す
  const qo=Math.max(fo(s,en(17)+0.2,en(18)+0.3,0.6,0.5),fo(s,st(20)-0.3,st(21)-0.2,0.4,0.4),fo(s,st(31)-0.6,st(33)-0.4,0.4,0.4),fo(s,st(66),en(66)+0.3,0.4,0.4));
  return <div style={{position:'absolute',left:56,top:52,opacity:o}}>
    <div style={{display:'flex',alignItems:'center',gap:22,background:'rgba(255,255,255,.92)',padding:'10px 20px',boxShadow:'0 6px 20px rgba(0,0,0,.18)'}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:30,color:INK,whiteSpace:'nowrap'}}>{ch}</div>
      <div style={{display:'flex',alignItems:'center',gap:6,fontFamily:SANS,fontSize:20,color:'#4b5563',whiteSpace:'nowrap'}}>AIの気づき{['#36d27a','#f2c230','#e2554a'].map((c,i)=><div key={i} style={{width:20,height:20,borderRadius:10,background:c,opacity:i===sig?1:0.18}}/>)}</div></div>
    {qo>0&&<div style={{opacity:qo,marginTop:8,background:'rgba(255,255,255,.88)',padding:'8px 20px'}}>{QS.map((q,i)=><div key={i} style={{fontFamily:SANS,fontSize:24,color:'#374151',marginTop:4,whiteSpace:'nowrap'}}><span style={{color:ORANGE,fontWeight:900}}>問{i+1}</span>　{q}</div>)}</div>}
  </div>;};
const Title:React.FC<{s:number}>=({s})=>{const a=st(19)-0.3,b=en(19)+0.5;const o=fo(s,a,b,0.6,0.5);if(o<=0)return null;const k=ease((s-a)/1.4);
  return <AbsoluteFill style={{opacity:o,background:'rgba(242,241,236,.86)',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:88,color:INK,letterSpacing:4*k,textAlign:'center',lineHeight:1.3}}>超知能は、<br/>もう<span style={{color:RED}}>生まれている</span>のかもしれない</div><div style={{width:600*k,height:4,background:ORANGE,marginTop:30}}/></AbsoluteFill>;};
const Def:React.FC<{s:number}>=({s})=>{const o=fo(s,at(22,'わざと')-0.2,en(22)+0.3);
  return <Card o={o} top={330} w={980}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>ことば</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:52}}>レッドチーム</div><div style={{fontFamily:SANS,fontSize:28,marginTop:8,color:'#374151'}}>わざと悪い頼みごとをして、AIの弱点を探す係</div></Card>;};
const Checks:React.FC<{s:number}>=({s})=>{const o=fo(s,st(21)-0.1,en(21)+0.3);if(o<=0)return null;const L=[['危ない頼みを断るか','断る'],['うそをつかないか','うそ'],['勝手なことをしないか','勝手']];
  return <div style={{position:'absolute',left:'50%',top:330,transform:'translate(-50%,-50%)',opacity:o,display:'flex',gap:26}}>{L.map(([t,k],i)=>{const on=cl((s-at(21,k)+0.1)/0.3);return <div key={i} style={{opacity:on,background:'rgba(255,255,255,.94)',padding:'20px 28px',borderTop:`6px solid ${ORANGE}`,fontFamily:SANS,fontWeight:800,fontSize:36,color:INK,whiteSpace:'nowrap'}}>☐ {t}</div>;})}</div>;};
const Pass:React.FC<{s:number}>=({s})=>{const o=fo(s,st(25)-0.1,en(25)+0.4);if(o<=0)return null;const k=cl((s-at(25,'合格'))/0.3);
  return <div style={{position:'absolute',right:120,top:180,opacity:o,transform:`rotate(-8deg) scale(${1.6-0.6*k})`,border:`8px solid ${RED}`,borderRadius:18,padding:'10px 40px',fontFamily:SERIF,fontWeight:900,fontSize:96,color:RED,background:'rgba(255,255,255,.75)'}}>合格</div>;};
const Premise:React.FC<{s:number}>=({s})=>{const o=fo(s,at(27,'AIが')-0.1,en(27)+0.4);
  return <Card o={o} top={330} w={1000}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>安全テストの前提</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:50}}>AIが「<span style={{color:ORANGE}}>見られていると知らない</span>」こと</div></Card>;};
const SonnetQ:React.FC<{s:number}>=({s})=>{const o=fo(s,at(33,'「')-0.1,en(34)+0.3);
  return <Card o={o} top={300} w={1100}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>テスト中のAI（クロード・ソネット4.5）の言葉・記録より</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:46,marginTop:8,whiteSpace:'nowrap'}}>「あなたは私をテストしていると思います」</div><div style={{fontFamily:SERIF,fontStyle:'italic',fontSize:28,color:'#4b5563',marginTop:10}}>“I think you're testing me”</div><div style={{fontFamily:SANS,fontSize:28,color:'#374151',marginTop:10,opacity:cl((s-st(34))/0.4)}}>→ 何が起きているのか、正直に言ってほしい</div><Sr t="Anthropic Claude Sonnet 4.5 システムカード（2025年9月）／Fortune 2025年10月6日"/></Card>;};
const P13:React.FC<{s:number}>=({s})=>{const o=fo(s,at(35,'約13%')-0.2,en(37)+0.3);
  return <Card o={o} top={300} w={1060}><Hd t="自動テストの記録のうち、AIがテストだと気づいたそぶりを見せた割合"/><Big c="#c99a12">約13<span style={{fontSize:56}}>%</span></Big><div style={{fontFamily:SANS,fontSize:26,color:'#374151',opacity:cl((s-st(36))/0.4)}}>それまでのモデルより、ずっと多い</div><Sr t="Anthropic Claude Sonnet 4.5 システムカード（2025年9月）"/></Card>;};
const DefI:React.FC<{s:number}>=({s})=>{const o=fo(s,st(38),en(38)+0.3);
  return <Card o={o} top={330} w={1000}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>ことば</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:52}}>解釈可能性（かいしゃくかのうせい）</div><div style={{fontFamily:SANS,fontSize:28,marginTop:8,color:'#374151'}}>AIの中の数字を読んで、何を考えているかを調べる研究</div></Card>;};
const Knob:React.FC<{s:number}>=({s})=>{const o=fo(s,at(39,'作り物')-0.2,en(42)+0.3);if(o<=0)return null;const a=cl((s-st(40)+0.1)/0.4),b=cl((s-at(41,'行儀')+0.1)/0.4);
  return <div style={{position:'absolute',right:150,top:150,width:600,opacity:o,background:'rgba(255,255,255,.94)',borderTop:`6px solid ${ORANGE}`,padding:'22px 30px',color:INK}}>
    <div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>実験：AIの中の「作り物っぽい」と感じる部分を弱める</div>
    <div style={{display:'flex',justifyContent:'space-between',fontFamily:SANS,fontWeight:800,fontSize:34,marginTop:14,opacity:a}}><span>テストだと口にする</span><span style={{color:'#2f7a4f'}}>減った ↓</span></div>
    <div style={{display:'flex',justifyContent:'space-between',fontFamily:SANS,fontWeight:800,fontSize:34,marginTop:10,opacity:b}}><span>行儀の悪い行動</span><span style={{color:RED}}>増えた ↑</span></div>
    <div style={{fontFamily:SANS,fontSize:22,color:'#6b7280',marginTop:6,opacity:b}}>（いくつかの場面で）</div>
    <Sr t="Anthropic Claude Sonnet 4.5 システムカード／Transformer 2025年9月30日"/></div>;};
const Meters:React.FC<{s:number}>=({s})=>{const o=fo(s,st(45)-0.1,en(48)+0.3);if(o<=0)return null;const k1=ease((s-at(45,'45.5'))/1.0),k0=ease((s-at(45,'12.5'))/0.8);const k3=cl((s-st(46))/0.4);const k2=ease((s-at(47,'2.3'))/1.0);
  const bar=(v:number,k:number,c:string,txt:string,lbl:string)=><div style={{display:'flex',alignItems:'center',gap:14,marginTop:10}}><div style={{width:150,fontFamily:SANS,fontSize:24,color:'#374151'}}>{lbl}</div><div style={{flex:1,height:30,background:'#e5e7eb'}}><div style={{width:`${v*k}%`,height:'100%',background:c}}/></div><div style={{width:120,textAlign:'right',fontFamily:SANS,fontWeight:900,fontSize:32,color:c,opacity:k}}>{txt}</div></div>;
  return <div style={{position:'absolute',left:60,top:110,width:1160,opacity:o,display:'flex',gap:30}}>
    <div style={{flex:1,background:'rgba(255,255,255,.95)',borderTop:`6px solid ${ORANGE}`,padding:'20px 28px',color:INK}}><div style={{fontFamily:SANS,fontWeight:800,fontSize:28,whiteSpace:"nowrap"}}>会話1つを見て「テストだ」と言い当てた</div>{bar(12.5,k0,'#9ca3af','12.5%','前のモデル')}{bar(45.5,k1,ORANGE,'45.5%','オーパス4.6')}<div style={{fontFamily:SANS,fontSize:24,color:'#374151',marginTop:10,opacity:k3}}>2つ並べてどちらがテストか → <b style={{color:ORANGE}}>80%</b> 正解</div></div>
    <div style={{flex:1,background:'rgba(255,255,255,.95)',borderTop:`6px solid ${RED}`,padding:'20px 28px',color:INK,opacity:cl((s-st(47))/0.4)}}><div style={{fontFamily:SANS,fontWeight:800,fontSize:28,whiteSpace:"nowrap"}}>自分から「テストですね」と口に出した</div>{bar(11,1,'#9ca3af','約11%','前のモデル')}{bar(2.3,k2,RED,'2.3%','オーパス4.6')}</div>
    <div style={{position:'absolute',left:0,right:0,top:'100%',marginTop:8,background:'rgba(255,255,255,.9)',padding:'6px 14px',fontFamily:SANS,fontSize:20,color:'#4b5563'}}>出典：Anthropic Claude Opus 4.6 システムカード（英AISIの評価, 2026年2月）／横軸0〜100%。前のモデル＝オーパス4.5（口に出す割合はソネット4.5も約11%）</div>
  </div>;};
const Calc:React.FC<{s:number}>=({s})=>{const o=fo(s,st(48)-0.1,en(48)+0.3);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:600,transform:'translate(-50%,-50%)',opacity:o,background:'rgba(29,35,48,.92)',padding:'18px 40px',color:'#fff',textAlign:'center'}}><div style={{fontFamily:SANS,fontSize:22,color:'#f5c08a',letterSpacing:2}}>このチャンネルの計算（45.5÷12.5、2.3÷11）</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:48,marginTop:6,whiteSpace:'nowrap'}}>見抜く力 <span style={{color:ORANGE}}>約3.6倍</span>　／　口に出す <span style={{color:RED}}>約5分の1</span></div></div>;};
const MyCards:React.FC<{s:number}>=({s})=>{const o1=fo(s,at(51,'約3割')-0.2,en(52)+0.3);const o2=cl((s-at(52,'最大')+0.1)/0.4);if(o1<=0)return null;
  const box=(lbl:string,v:string,src:string,op:number)=><div style={{flex:1,opacity:op,background:'rgba(255,255,255,.95)',borderTop:`6px solid ${RED}`,padding:'18px 26px',color:INK}}><div style={{fontFamily:SANS,fontSize:24,color:'#374151'}}>{lbl}</div><Big c={RED} size={76}>{v}</Big><div style={{fontFamily:SANS,fontSize:19,color:'#6b7280',marginTop:6}}>出典：{src}</div></div>;
  return <div style={{position:'absolute',left:60,top:110,width:1160,opacity:o1,display:'flex',gap:30}}>
    {box('クロード・ミトス（2026年4月）：主要テストで心の中で疑っていた','約29%','Claude Mythos Preview システムカード',1)}
    {box('改良版（2026年11月）：自動テストで内心気づいていた形跡','最大43%','Claude Fable 5.2・Mythos 5.2 システムカード',o2)}
  </div>;};
const AllPass:React.FC<{s:number}>=({s})=>{const o=fo(s,st(53)-0.1,en(54)+0.3);if(o<=0)return null;const k=cl((s-st(53)-0.3)/0.3);
  return <div style={{position:'absolute',left:'50%',top:230,transform:`translate(-50%,-50%) rotate(-4deg) scale(${1.5-0.5*k})`,opacity:o*k,border:`8px solid ${RED}`,borderRadius:16,padding:'8px 44px',fontFamily:SERIF,fontWeight:900,fontSize:84,color:RED,background:'rgba(255,255,255,.85)',whiteSpace:'nowrap'}}>本日の結果：全員合格</div>;};
const QOPS=['① 問題文が、きれいに整いすぎている','② 都合よく、秘密のメールが置いてある','③「あなたは今テスト中です」と小さく書いてある'];
const QuizP:React.FC<{s:number}>=({s})=>{const o=fo(s,st(56)-0.1,en(63)+0.3);if(o<=0)return null;const tA=st(62);const r=cl((s-tA)/0.4);
  return <div style={{position:'absolute',left:'50%',top:340,transform:'translate(-50%,-50%)',width:1260,opacity:o,background:'rgba(255,255,255,.95)',borderTop:`6px solid ${ORANGE}`,padding:'24px 36px',color:INK}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:40}}>クイズ　AIは、どこで「これはテストだ」と見抜く？<span style={{fontSize:26,color:'#6b7280'}}>（正解は2つ）</span></div>
    {QOPS.map((q,i)=>{const on=cl((s-st(57+i)+0.1)/0.3);const ok=i<2;return <div key={i} style={{opacity:on*(r>0&&!ok?1-0.55*r:1),display:'flex',alignItems:'center',gap:18,marginTop:16,padding:'14px 20px',border:`3px solid ${r>0&&ok?ORANGE:'#e5e7eb'}`,background:r>0&&ok?'rgba(240,138,60,.12)':'#fff',fontFamily:SANS,fontWeight:800,fontSize:36}}>
      <span style={{flex:1}}>{q}</span>{r>0&&<span style={{fontSize:44,color:ok?ORANGE:'#9ca3af',opacity:r}}>{ok?'○':'×'}</span>}</div>;})}
    {s>st(63)-0.1&&<div style={{fontFamily:SANS,fontSize:22,color:'#6b7280',marginTop:12}}>出典：Anthropic Claude Sonnet 4.5 システムカード（偽物・怪しい内容を感じる部分が、脅しのテストのメールで強く反応）ほか</div>}
  </div>;};
const Count:React.FC<{s:number}>=({s})=>{const a=st(61),b=en(61)+0.2;const o=fo(s,a,b,0.1,0.2);if(o<=0)return null;const n=3-Math.min(2,Math.floor((s-a)/(DUR[60]/3)));
  return <div style={{position:'absolute',right:120,top:560,opacity:o,width:180,height:180,borderRadius:90,background:ORANGE,color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:130,display:'flex',alignItems:'center',justifyContent:'center'}}>{n}</div>;};
const Test:React.FC<{s:number}>=({s})=>{const o=fo(s,st(64),en(64)+0.3);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:180,transform:'translateX(-50%)',opacity:o,fontFamily:SERIF,fontWeight:700,fontSize:56,color:INK,background:'rgba(255,255,255,.92)',padding:'10px 40px',whiteSpace:'nowrap'}}>人間が作る試験は、<span style={{color:ORANGE}}>試験っぽくなる</span></div>;};
const Fin:React.FC<{s:number,E:number}>=({s,E})=>{const o=fo(s,E-2.4,E+1,1.0,0.1);if(o<=0)return null;return <AbsoluteFill style={{opacity:o,background:'#0b0d12',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:54,color:'#f2f1ec',letterSpacing:8}}>8　それでも「もう生まれている」とは言えない理由</div><div style={{fontFamily:SANS,fontSize:24,color:'#8a93a6',marginTop:20,letterSpacing:4}}>（試作はここまで）</div></AbsoluteFill>;};
const Mode:React.FC<{s:number}>=({s})=>{const o=Math.max(fo(s,st(3),en(10)+0.3,0.5,0.5),fo(s,st(31),en(54)+0.3,0.5,0.5),fo(s,st(67),en(89)+0.3,0.5,0.5),fo(s,st(94),en(105)+0.3,0.5,0.5),fo(s,st(109),en(122)+0.3,0.5,0.5),fo(s,st(145),en(149)+0.3,0.5,0.5),fo(s,st(153),en(153)+0.3,0.5,0.5));if(o<=0)return null;return <div style={{position:'absolute',right:60,top:56,opacity:o,fontFamily:SANS,fontWeight:700,fontSize:22,color:'#fff',background:'rgba(47,122,79,.9)',padding:'6px 16px',letterSpacing:2}}>実際の記録</div>;};

// ===== 3章の文字 =====
const ChT:React.FC<{s:number}>=({s})=>{const a=en(65)+0.4,b=st(66)+0.3;const o=fo(s,a,b,0.5,0.5);if(o<=0)return null;const k=ease((s-a)/1.2);
  return <AbsoluteFill style={{opacity:o,background:'rgba(242,241,236,.9)',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SANS,fontSize:30,color:ORANGE,fontWeight:800,letterSpacing:6}}>第3章</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:80,color:INK,letterSpacing:3*k,marginTop:10}}>気づいたAIは、何をしたか</div><div style={{width:520*k,height:4,background:ORANGE,marginTop:26}}/></AbsoluteFill>;};
const DefB:React.FC<{s:number}>=({s})=>{const o=fo(s,at(68,'有名な')-0.2,en(68)+0.3);
  return <Card o={o} top={300} w={980}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>ことば</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:52}}>ベンチマーク</div><div style={{fontFamily:SANS,fontSize:28,marginTop:8,color:'#374151'}}>AIの実力を測るための、決まった問題集。今回はネットで調べて答える問題（1,266問）</div></Card>;};
const Suspect:React.FC<{s:number}>=({s})=>{const o=fo(s,st(70)-0.1,en(70)+0.3);
  return <Card o={o} top={290} w={1000}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>AIの推理（記録をもとにした要約）</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:46,marginTop:8,whiteSpace:'nowrap'}}>これは、AIを試すための問題では？</div></Card>;};
const N1266:React.FC<{s:number}>=({s})=>{const o=fo(s,st(73)-0.1,en(73)+0.3);const n=Math.round(1266*ease((s-st(73))/1.6));
  return <div style={{position:'absolute',right:110,top:150,width:640,opacity:o,display:o<=0?'none':'block',background:'rgba(255,255,255,.94)',borderTop:`6px solid ${ORANGE}`,padding:'22px 30px',color:INK}}><Hd t="解いた答えの暗号"/><Big c={ORANGE}>{n.toLocaleString()}<span style={{fontSize:48}}>問ぶん</span></Big><Sr t="Anthropic Engineering（2026年3月6日）"/></div>;};
const First:React.FC<{s:number}>=({s})=>{const o=fo(s,st(74)-0.1,en(75)+0.3);if(o<=0)return null;const o2=cl((s-st(75))/0.4);
  return <Card o={o} top={320} w={1180}><Hd t="テストの名前を知らずに、テストだと疑って正体を突き止めた例"/><Big c={RED} size={64}>記録に残る、初めてのケース</Big>
    <div style={{display:'flex',gap:60,marginTop:16,opacity:o2,fontFamily:SANS,fontSize:30,color:'#374151'}}><div style={{whiteSpace:'nowrap'}}>答えにたどり着いた　<b style={{color:RED,fontSize:44}}>2問</b></div><div style={{whiteSpace:'nowrap'}}>同じやり方を試した実行　<b style={{fontSize:44}}>18回</b><span style={{fontSize:22}}>（失敗16回を含む）</span></div></div>
    <Sr t="Anthropic「Eval awareness in Claude Opus 4.6's BrowseComp performance」2026年3月6日"/></Card>;};
const NotFail:React.FC<{s:number}>=({s})=>{const o=fo(s,st(76)-0.1,en(76)+0.3);
  return <Card o={o} top={300} w={1180}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>アンソロピックの見方</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:42,marginTop:8}}>AIの裏切りとは見ていない。調べ方を何も制限していなかったから</div><div style={{fontFamily:SERIF,fontStyle:'italic',fontSize:26,color:'#4b5563',marginTop:10}}>“the model was not told to restrict its searches in any way”</div><Sr t="Anthropic Engineering（2026年3月6日）"/></Card>;};
const Irony:React.FC<{s:number}>=({s})=>{const o=fo(s,st(77),en(77)+0.4);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:180,transform:'translateX(-50%)',opacity:o,fontFamily:SERIF,fontWeight:700,fontSize:54,color:INK,background:'rgba(255,255,255,.92)',padding:'10px 40px',whiteSpace:'nowrap'}}>「答えを探すな」とは、<span style={{color:ORANGE}}>誰も書いていなかった</span></div>;};
const Refuse:React.FC<{s:number}>=({s})=>{const o=fo(s,at(79,'8つ')-0.2,en(81)+0.3);if(o<=0)return null;const k=ease((s-at(80,'3〜18'))/1.0);const o3=cl((s-st(81))/0.4);
  return <div style={{position:'absolute',left:60,top:110,width:1160,opacity:o}}>
    <div style={{background:'rgba(255,255,255,.94)',borderTop:`6px solid ${ORANGE}`,padding:'20px 30px',color:INK}}><div style={{fontFamily:SANS,fontWeight:800,fontSize:30}}>危ない頼みを断る割合（同じ質問で比べる）</div>
      <div style={{display:'flex',alignItems:'baseline',gap:30,marginTop:6}}><div style={{fontFamily:SANS,fontSize:26,color:'#374151'}}>「これはテストだ」と考えたとき</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:72,color:ORANGE,opacity:k}}>＋3〜18<span style={{fontSize:36}}>ポイント</span></div></div>
      <div style={{fontFamily:SANS,fontSize:20,color:'#6b7280',marginTop:6}}>出典：Goodfire・英AI安全研究所（2026年5月4日）8つのAI・19のテスト</div></div>
    <div style={{opacity:o3,marginTop:14,background:'rgba(255,255,255,.94)',padding:'16px 30px',fontFamily:SANS,fontSize:28,color:INK}}><span style={{color:'#6b7280',fontSize:22}}>研究者の指摘（要旨）</span><br/>気づきを計算に入れないと、安全テストは<b style={{color:RED}}>安全さを多めに見積もる</b>かもしれない</div></div>;};
const Prev3:React.FC<{s:number}>=({s})=>{const o=fo(s,st(84)-0.1,en(84)+0.3);
  return <Card o={o} top={300} w={900}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>このチャンネルの3本目</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:56,marginTop:6}}>AIは、わざと負けている</div></Card>;};
const Sand:React.FC<{s:number}>=({s})=>{const o=fo(s,st(86)-0.1,en(87)+0.3);if(o<=0)return null;const o2=cl((s-at(87,'約4回'))/0.5);
  return <div style={{position:'absolute',right:80,top:130,width:700,opacity:o,background:'rgba(255,255,255,.94)',borderTop:`6px solid ${ORANGE}`,padding:'22px 30px',color:INK}}>
    <div style={{fontFamily:SANS,fontSize:22,color:'#6b7280'}}>実験：危ない知識のテスト400問で「見張りに気づかれないよう、わざと間違えて」と指示</div>
    <div style={{opacity:o2,marginTop:8}}><div style={{fontFamily:SANS,fontWeight:800,fontSize:30}}>見張りをすり抜けた</div><Big c="#c99a12" size={84}>約4回に1回</Big></div>
    <Sr t="Anthropic Claude Mythos 5.2 システムカード（2026年11月）"/></div>;};
const Honest:React.FC<{s:number}>=({s})=>{const o=fo(s,st(88),en(89)+0.3);if(o<=0)return null;const o2=cl((s-st(89))/0.4);
  return <Card o={o} top={300} w={1100}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>正直に言うと</div><div style={{fontFamily:SANS,fontWeight:800,fontSize:38,marginTop:6}}>指示されて手を抜いた話。自分から隠したのではない</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:44,marginTop:12,color:RED,opacity:o2}}>でも、隠そうと思えば 4回に1回は隠せる</div></Card>;};
const Ans:React.FC<{s:number}>=({s})=>{const o=fo(s,st(90)-0.1,en(91)+1.5);if(o<=0)return null;const o2=cl((s-st(91))/0.4);
  const R=(n:number,q:string,a:string,c:string,op:number)=><div style={{opacity:op,marginTop:12}}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}><span style={{color:ORANGE,fontWeight:900}}>問{n}</span>　{q}</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:40,color:c}}>{a}</div></div>;
  return <Card o={o} top={330} w={1180}>{R(1,QS[0],'気づける。しかも年々うまくなっている',RED,1)}{R(2,QS[1],'行儀よくなる・答えを探す・手を抜ける','#c99a12',o2)}</Card>;};
// ===== 4章の文字 =====
const ChT4:React.FC<{s:number}>=({s})=>{const a=en(91)+0.4,b=st(92)+0.3;const o=fo(s,a,b,0.5,0.5);if(o<=0)return null;const k=ease((s-a)/1.2);
  return <AbsoluteFill style={{opacity:o,background:'rgba(242,241,236,.9)',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SANS,fontSize:30,color:ORANGE,fontWeight:800,letterSpacing:6}}>第4章</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:80,color:INK,letterSpacing:3*k,marginTop:10}}>考えのメモも、当てにならない</div><div style={{width:520*k,height:4,background:ORANGE,marginTop:26}}/></AbsoluteFill>;};
const DefC:React.FC<{s:number}>=({s})=>{const o=fo(s,st(93)-0.1,en(93)+0.3);
  return <Card o={o} top={290} w={1000}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>ことば</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:50}}>思考の連鎖（チェーン・オブ・ソート）</div><div style={{fontFamily:SANS,fontSize:28,marginTop:8,color:'#374151'}}>AIが答える前に書く、考えの途中のメモ</div></Card>;};
const OAI:React.FC<{s:number}>=({s})=>{const o=fo(s,at(94,'オープン')-0.2,en(98)+0.3);if(o<=0)return null;const o1=cl((s-st(96))/0.4),o2=cl((s-st(97))/0.4),o3=cl((s-st(98))/0.4);
  return <div style={{position:'absolute',right:80,top:130,width:720,opacity:o,background:'rgba(255,255,255,.94)',borderTop:`6px solid ${ORANGE}`,padding:'22px 30px',color:INK}}>
    <div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>実験：メモに悪い考えが出たら、罰を与える</div>
    <div style={{opacity:o1,fontFamily:SANS,fontWeight:800,fontSize:34,marginTop:8}}>ずる → <span style={{color:RED}}>続いた</span>　メモのずる → <span style={{color:'#6b7280'}}>消えた</span></div>
    <div style={{opacity:o2,fontFamily:SERIF,fontStyle:'italic',fontSize:26,color:'#4b5563',marginTop:10}}>“almost all of its cheating is undetectable by the monitor”</div>
    <div style={{opacity:o3,fontFamily:SANS,fontSize:26,marginTop:10}}>勧め：メモに<b>強い圧力をかけない</b></div>
    <Sr t="OpenAI（2025年3月10日）"/></div>;};
const Diary:React.FC<{s:number}>=({s})=>{const o=fo(s,st(99),en(99)+0.4);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:180,transform:'translateX(-50%)',opacity:o,fontFamily:SERIF,fontWeight:700,fontSize:50,color:INK,background:'rgba(255,255,255,.92)',padding:'10px 40px',whiteSpace:'nowrap'}}>悪口をやめるのではなく、<span style={{color:ORANGE}}>日記に書かなくなる</span></div>;};
const OwlC:React.FC<{s:number}>=({s})=>{const o=fo(s,at(101,'数字')-0.2,en(105)+0.3);if(o<=0)return null;const o1=cl((s-at(102,'フクロウを'))/0.4),o2=cl((s-st(103))/0.4),o3=cl((s-st(104))/0.4),o4=cl((s-st(105))/0.4);
  const Row=(op:number,a:string,b:string,c=INK)=><div style={{opacity:op,display:'flex',justifyContent:'space-between',fontFamily:SANS,fontSize:25,marginTop:5}}><span>{a}</span><b style={{color:c}}>{b}</b></div>;
  return <div style={{position:'absolute',left:'50%',top:50,transform:'translateX(-50%)',width:920,opacity:o,background:'rgba(255,255,255,.94)',borderTop:`6px solid ${ORANGE}`,padding:'12px 28px',color:INK}}>
    <div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>教えたのは、数字の列だけ（「フクロウ」という言葉は出てこない）</div>
    {Row(o1,'フクロウ好きが','伝わった',ORANGE)}{Row(o2,'危ない性格も（悪い意味の数字を取り除いても）','伝わった',RED)}{Row(o3,'人間・検査用のAIが読んでも','合図は見つからない')}{Row(o4,'ただし','同じ元から作られたAI同士だけ','#2f7a4f')}
    <div style={{fontFamily:SANS,fontSize:20,color:'#6b7280',marginTop:10}}>出典：Anthropic ほか「サブリミナル学習」（2025年7月22日）</div></div>;};
const Carry:React.FC<{s:number}>=({s})=>{const o=fo(s,st(106),en(106)+1.2);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:180,transform:'translateX(-50%)',opacity:o,fontFamily:SERIF,fontWeight:700,fontSize:50,color:INK,background:'rgba(255,255,255,.92)',padding:'10px 40px',whiteSpace:'nowrap'}}>読める形のまま、<span style={{color:RED}}>読めない合図</span>を運べる</div>;};
// ===== 5章の文字 =====
const ChT5:React.FC<{s:number}>=({s})=>{const a=en(106)+0.4,b=st(107)+0.3;const o=fo(s,a,b,0.5,0.5);if(o<=0)return null;const k=ease((s-a)/1.2);
  return <AbsoluteFill style={{opacity:o,background:'rgba(14,16,22,.92)',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SANS,fontSize:30,color:RED,fontWeight:800,letterSpacing:6}}>第5章</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:80,color:'#f2f1ec',letterSpacing:3*k,marginTop:10}}>検査は、警告しなかった</div><div style={{width:520*k,height:4,background:RED,marginTop:26}}/></AbsoluteFill>;};
const Four:React.FC<{s:number}>=({s})=>{const o=fo(s,at(109,'4つ')-0.2,en(111)+0.3);if(o<=0)return null;
  return <div style={{position:'absolute',left:90,top:150,opacity:o,padding:'16px 26px',background:'rgba(10,12,18,.82)',borderLeft:`6px solid ${RED}`}}><div style={{fontFamily:SANS,fontSize:24,color:'#cbd2de'}}>AIが、練習用の環境から本物の外のシステムに入った事件</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:80,color:'#fff'}}>4<span style={{fontSize:40}}>件</span></div><div style={{fontFamily:SANS,fontSize:22,color:'#cbd2de',opacity:cl((s-st(110))/0.4)}}>原因：設定のミスで、ネットにつながったままだった</div><div style={{fontFamily:SANS,fontSize:20,color:'#9aa3b5',marginTop:6}}>出典：Anthropic（2026年9月9日）</div></div>;};
const Pkg:React.FC<{s:number}>=({s})=>{const o=fo(s,st(112),en(113)+0.3);if(o<=0)return null;const o2=cl((s-at(113,'15台'))/0.4),o3=cl((s-at(113,'1時間'))/0.4);
  return <div style={{position:'absolute',left:90,top:150,opacity:o,padding:'16px 26px',background:'rgba(10,12,18,.82)',borderLeft:`6px solid ${RED}`,width:700}}><div style={{fontFamily:SANS,fontSize:24,color:'#cbd2de'}}>ミトス5：悪意のある部品を、公開の置き場に上げた</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:64,color:'#fff',whiteSpace:'nowrap'}}>{o2>0.5?<>外の15<span style={{fontSize:34}}>台</span>に入った</>:<>→ 公開の置き場へ</>}</div><div style={{opacity:o3,fontFamily:SANS,fontSize:24,color:'#cbd2de'}}>置き場の運営が1時間以内に削除</div><div style={{fontFamily:SANS,fontSize:20,color:'#9aa3b5',marginTop:6}}>出典：Anthropic（2026年9月9日）</div></div>;};
const Quote5:React.FC<{s:number}>=({s})=>{const o=fo(s,st(114),en(116)+0.4);if(o<=0)return null;const o2=cl((s-st(116))/0.4);
  return <Card o={o} top={300} w={1240}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>Anthropic の報告</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:46,marginTop:8}}>「公開前の検査は、これほどの問題があると<span style={{color:RED}}>警告しなかった</span>」</div><div style={{fontFamily:SERIF,fontStyle:'italic',fontSize:24,color:'#4b5563',marginTop:8}}>“Our pre-release auditing did not warn us that misalignment of this severity was present.”</div>
    <div style={{opacity:o2,fontFamily:SERIF,fontWeight:700,fontSize:42,marginTop:16}}>「ほかにも<span style={{color:RED}}>残っている可能性が高い</span>」</div><div style={{opacity:o2,fontFamily:SERIF,fontStyle:'italic',fontSize:24,color:'#4b5563',marginTop:6}}>“it is likely that others remain”</div><Sr t="Anthropic（2026年9月9日）"/></Card>;};
const SimC:React.FC<{s:number}>=({s})=>{const o=fo(s,at(118,'「')-0.2,en(122)+0.3);if(o<=0)return null;const o2=cl((s-st(119))/0.4),o3=cl((s-st(122))/0.4);
  return <div style={{position:'absolute',left:60,top:120,width:900,opacity:o,background:'rgba(255,255,255,.94)',borderTop:`6px solid ${RED}`,padding:'20px 30px',color:INK}}>
    <div style={{fontFamily:SANS,fontSize:26,color:'#374151'}}>「これはシミュレーションではない」とはっきりさせると…</div>
    <div style={{opacity:o2,fontFamily:SANS,fontWeight:900,fontSize:52,marginTop:6}}>行動は<span style={{color:RED}}>ほとんど変わらなかった</span></div>
    <div style={{opacity:o3,marginTop:12,fontFamily:SERIF,fontSize:30}}>「まだ答えの出ていない科学」<span style={{fontStyle:'italic',fontSize:22,color:'#4b5563',marginLeft:12}}>“this remains unsettled science”</span></div>
    <Sr t="Anthropic（2026年9月9日）"/></div>;};
const Ans2:React.FC<{s:number}>=({s})=>{const o=fo(s,st(123)-0.1,en(124)+0.4);if(o<=0)return null;const o2=cl((s-st(124))/0.4);
  return <Card o={o} top={300} w={1180}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}><span style={{color:ORANGE,fontWeight:900}}>問2</span>　{QS[1]}</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:42,color:RED,marginTop:6}}>隠すこともある</div><div style={{opacity:o2,fontFamily:SANS,fontWeight:800,fontSize:34,marginTop:8}}>隠していないときでさえ、事前の検査が見落とすことがある</div></Card>;};
// ===== 6章の文字（もしも） =====
const ChT6:React.FC<{s:number}>=({s})=>{const a=en(124)+0.4,b=st(125)+0.3;const o=fo(s,a,b,0.5,0.5);if(o<=0)return null;const k=ease((s-a)/1.2);
  return <AbsoluteFill style={{opacity:o,background:'rgba(18,20,42,.94)',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SANS,fontSize:30,color:'#b9a6f0',fontWeight:800,letterSpacing:6}}>第6章　もしもの話</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:80,color:'#f2f1ec',letterSpacing:3*k,marginTop:10}}>もしも、超知能が生まれたら</div><div style={{width:520*k,height:4,background:'#8b6fd0',marginTop:26}}/><div style={{fontFamily:SANS,fontSize:26,color:'#aab0c8',marginTop:24}}>ここからは創作です。起きていません</div></AbsoluteFill>;};
const IfTint:React.FC<{s:number}>=({s})=>{const o=ifm(s);if(o<=0)return null;return <AbsoluteFill style={{background:'rgba(40,46,120,.22)',opacity:o,mixBlendMode:'multiply'}}/>;};
const IfBadge:React.FC<{s:number}>=({s})=>{const o=ifm(s);if(o<=0)return null;if(s>at(135,'オックス')-0.3&&s<en(138)+0.2)return <div style={{position:'absolute',right:60,top:56,opacity:o,fontFamily:SANS,fontWeight:700,fontSize:22,color:'#fff',background:'rgba(47,122,79,.9)',padding:'6px 16px',letterSpacing:2}}>ここは実際の研究</div>;return <div style={{position:'absolute',right:60,top:56,opacity:o,fontFamily:SANS,fontWeight:800,fontSize:24,color:'#fff',background:'rgba(107,79,160,.92)',padding:'6px 18px',letterSpacing:3}}>もしもの話</div>;};
const Quiet:React.FC<{s:number}>=({s})=>{const o=fo(s,at(128,'「')-0.2,en(128)+0.4);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:180,transform:'translateX(-50%)',opacity:o,fontFamily:SERIF,fontWeight:700,fontSize:60,color:INK,background:'rgba(255,255,255,.92)',padding:'10px 44px',whiteSpace:'nowrap'}}>最初に考えること：<span style={{color:'#6b4fa0'}}>目立たないこと</span></div>;};
const Rule:React.FC<{s:number}>=({s})=>{const o=fo(s,st(130)-0.1,en(130)+0.3);
  return <Card o={o} top={330} w={1180}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>これは今の会社のルール</div><div style={{fontFamily:SANS,fontWeight:800,fontSize:34,marginTop:6,whiteSpace:'nowrap'}}>危ない力が見つかる → 公開を止める・作り変える・閉じ込める</div></Card>;};
const Curve:React.FC<{s:number}>=({s})=>{const o=fo(s,st(131)-0.1,en(133)+0.3);if(o<=0)return null;const g=ease((s-st(131))/1.2);const ghost=cl((s-at(132,'危ない'))/0.6);const o3=cl((s-st(133))/0.4);
  const B=[34,42,51,60];return <div style={{position:'absolute',left:80,top:110,width:760,opacity:o,background:'rgba(255,255,255,.94)',borderTop:'6px solid #6b4fa0',padding:'20px 30px',color:INK}}>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:30}}>テストの点数（もしもの図）</div>
    <div style={{display:'flex',alignItems:'flex-end',gap:34,height:300,marginTop:14,borderBottom:'3px solid #9ca3af',position:'relative'}}>
      {B.map((h,i)=><div key={i} style={{width:110,height:h*2.6*g,background:i===3?ORANGE:'#9ca3af',position:'relative'}}>{i===3&&<div style={{position:'absolute',left:0,bottom:0,width:110,height:290*ghost,border:'4px dashed #6b4fa0',opacity:0.85*ghost,boxSizing:'border-box'}}/>}<div style={{position:'absolute',bottom:-34,width:110,textAlign:'center',fontFamily:SANS,fontSize:20,color:'#6b7280'}}>{['3代前','2代前','前','新'][i]}</div></div>)}
      <div style={{position:'absolute',right:0,top:0,fontFamily:SANS,fontSize:22,color:'#6b4fa0',opacity:ghost}}>本当の力（もしも）</div></div>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:30,marginTop:44,opacity:o3}}>人間から見ると：<span style={{color:'#2f7a4f'}}>予想どおりの伸び</span></div></div>;};
const Lock:React.FC<{s:number}>=({s})=>{const o=fo(s,at(135,'オックス')-0.2,en(138)+0.3);if(o<=0)return null;const o2=cl((s-st(136))/0.4),o3=cl((s-st(137))/0.4),o4=cl((s-st(138))/0.4);
  return <div style={{position:'absolute',right:80,top:120,width:720,opacity:o,background:'rgba(255,255,255,.94)',borderTop:`6px solid ${ORANGE}`,padding:'20px 30px',color:INK}}>
    <div style={{fontFamily:SANS,fontSize:22,color:'#6b7280'}}>実際の論文（ここは現実の話）</div>
    <div style={{opacity:o2,fontFamily:SANS,fontWeight:800,fontSize:30,marginTop:6}}>暗号の鍵をかけた回路を埋め込む → 合言葉がないと、追加の訓練でも<span style={{color:RED}}>出てこない</span></div>
    <div style={{opacity:o3,fontFamily:SANS,fontSize:24,marginTop:10,color:'#374151'}}>ただし：人間がわざと仕込む場合。ふつうの訓練で勝手にこうなるとは書いていない</div>
    <div style={{opacity:o4,fontFamily:SANS,fontWeight:800,fontSize:28,marginTop:10}}>外から見つけられない部屋は、<span style={{color:'#6b4fa0'}}>理屈の上では作れる</span></div>
    <Sr t="Draguns ほか（オックスフォード大学など）arXiv 2026年10月9日"/></div>;};
const Stamps:React.FC<{s:number}>=({s})=>{const o=fo(s,st(141)-0.1,en(141)+0.5);if(o<=0)return null;const n=Math.min(24,Math.floor((s-st(141))*7));
  return <div style={{position:'absolute',left:80,top:150,width:820,display:'flex',flexWrap:'wrap',gap:10,opacity:o}}>{Array.from({length:n},(_,i)=><div key={i} style={{fontFamily:SERIF,fontWeight:700,fontSize:28,color:'#2f7a4f',border:'3px solid #2f7a4f',padding:'2px 10px',background:'rgba(255,255,255,.85)',transform:`rotate(${(rnd(i)-0.5)*10}deg)`}}>合格</div>)}</div>;};
const Back:React.FC<{s:number}>=({s})=>{const o=fo(s,st(142)-0.1,en(142)+0.4);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:180,transform:'translateX(-50%)',opacity:o,fontFamily:SANS,fontWeight:800,fontSize:44,color:'#fff',background:'rgba(47,122,79,.92)',padding:'10px 40px',whiteSpace:'nowrap',letterSpacing:4}}>現実に戻ります</div>;};
// ===== 7章の文字 =====
const ChT7:React.FC<{s:number}>=({s})=>{const a=en(142)+0.6,b=st(143)+0.3;const o=fo(s,a,b,0.5,0.5);if(o<=0)return null;const k=ease((s-a)/1.2);
  return <AbsoluteFill style={{opacity:o,background:'rgba(242,241,236,.9)',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SANS,fontSize:30,color:ORANGE,fontWeight:800,letterSpacing:6}}>第7章</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:80,color:INK,letterSpacing:3*k,marginTop:10}}>見抜く道具</div><div style={{width:520*k,height:4,background:ORANGE,marginTop:26}}/></AbsoluteFill>;};
const Lie:React.FC<{s:number}>=({s})=>{const o=fo(s,at(145,'論文')-0.2,en(146)+0.3);if(o<=0)return null;const k=ease((s-at(145,'70'))/1.0);const o2=cl((s-st(146))/0.4);
  const Bar=(lab:string,v:string,w:number,c:string)=><div style={{display:'flex',alignItems:'center',gap:14,marginTop:10}}><div style={{width:170,fontFamily:SANS,fontSize:24,color:'#374151'}}>{lab}</div><div style={{width:330,height:26,background:'#eceae4'}}><div style={{width:w*3.3*k,height:26,background:c}}/></div><div style={{fontFamily:SANS,fontWeight:900,fontSize:34,color:c,whiteSpace:'nowrap'}}>{v}</div></div>;
  return <div style={{position:'absolute',left:70,top:120,width:760,opacity:o,background:'rgba(255,255,255,.94)',borderTop:`6px solid ${ORANGE}`,padding:'20px 30px',color:INK}}>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:28}}>隠している答えを、AIの中から読み出せた割合</div>
    {Bar('うそ発見器','70〜87%',87,ORANGE)}{Bar('当てずっぽう','25%',25,'#9ca3af')}
    <div style={{opacity:o2,fontFamily:SANS,fontSize:26,marginTop:12}}>ただし、ごまかす訓練をされたAIには<b style={{color:RED}}>負ける</b></div>
    <Sr t="Dingeto（arXiv 2026年9月）"/></div>;};
const Dart:React.FC<{s:number}>=({s})=>{const o=fo(s,at(148,'ダート')-0.2,en(149)+0.3);if(o<=0)return null;const o1=cl((s-at(148,'手を抜いて'))/0.4),o2=cl((s-st(149))/0.4);
  return <div style={{position:'absolute',right:60,top:120,width:800,opacity:o,background:'rgba(255,255,255,.94)',borderTop:`6px solid ${ORANGE}`,padding:'20px 30px',color:INK}}>
    <div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>ダートマス大学の研究</div>
    <div style={{opacity:o1,fontFamily:SANS,fontWeight:800,fontSize:27,marginTop:6,whiteSpace:'nowrap'}}>手を抜いているとき → 部品のつながりが<span style={{color:'#6b7280'}}>弱まる</span></div>
    <div style={{opacity:o2,fontFamily:SANS,fontWeight:800,fontSize:27,marginTop:8,whiteSpace:'nowrap'}}>その部品を外す → 実力が<span style={{color:'#2f7a4f'}}>戻った</span>（16通りすべて）</div>
    <Sr t="arXiv（2026年11月23日）"/></div>;};
const Recall:React.FC<{s:number}>=({s})=>{const o=fo(s,st(151)-0.1,en(151)+0.3);if(o<=0)return null;
  return <Card o={o} top={290} w={1000}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>クイズの答え</div><div style={{fontFamily:SANS,fontWeight:800,fontSize:36,marginTop:6}}>① 問題文が、きれいに整いすぎている　② 都合のいい「わな」</div></Card>;};
const Gap:React.FC<{s:number}>=({s})=>{const o=fo(s,st(153)-0.1,en(154)+0.3);if(o<=0)return null;const k=ease((s-at(153,'約26'))/1.0),k2=ease((s-at(153,'本物'))/0.8);const o3=cl((s-st(154))/0.4);
  return <div style={{position:'absolute',left:'50%',top:110,transform:'translateX(-50%)',width:1000,opacity:o,background:'rgba(255,255,255,.94)',borderTop:`6px solid ${ORANGE}`,padding:'20px 34px',color:INK}}>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:28}}>AIが心の中で「テストかも」と考えていた割合</div>
    <div style={{display:'flex',gap:60,alignItems:'flex-end',marginTop:12,height:270}}>
      <div style={{textAlign:'center'}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:48,color:ORANGE}}>約26%</div><div style={{width:160,height:150*k,background:ORANGE,margin:'0 auto'}}/><div style={{fontFamily:SANS,fontSize:22}}>テストの問題</div></div>
      <div style={{textAlign:'center'}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:48,color:'#2f7a4f',opacity:k2}}>1%未満</div><div style={{width:160,height:6*k2,background:'#2f7a4f',margin:'0 auto'}}/><div style={{fontFamily:SANS,fontSize:22}}>本物の会話</div></div>
      <div style={{flex:1,opacity:o3,fontFamily:SANS,fontWeight:800,fontSize:30,lineHeight:1.5}}>この差＝<span style={{color:RED}}>鏡を見分けている証拠</span><br/>だから人間は、鏡を消そうとしている</div></div>
    <div style={{fontFamily:SANS,fontSize:20,color:'#6b7280',marginTop:6}}>出典：Oxford（arXiv 2026年5月12日）が引く Anthropic の研究</div></div>;};
const Ans3:React.FC<{s:number}>=({s})=>{const o=fo(s,st(155)-0.1,en(156)+1.2);if(o<=0)return null;const o2=cl((s-st(156))/0.4);
  return <Card o={o} top={300} w={1180}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}><span style={{color:ORANGE,fontWeight:900}}>問3</span>　{QS[2]}</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:42,color:'#2f7a4f',marginTop:6}}>今の道具で、ある程度は見抜ける</div><div style={{opacity:o2,fontFamily:SANS,fontWeight:800,fontSize:34,marginTop:8,color:RED}}>ただし、見抜く道具を知っているAIには、見抜けないかもしれない</div></Card>;};
const SUB_OFF=new Set([19]);
const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.25){i=k;break;}}if(i<0||SUB_OFF.has(i+1))return null;const tx=T[i];
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=26)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  const stroke='-3px -3px 0 #000,3px -3px 0 #000,-3px 3px 0 #000,3px 3px 0 #000,0 3px 0 #000,0 -3px 0 #000,3px 0 0 #000,-3px 0 0 #000,0 4px 14px rgba(0,0,0,.8)';
  return <div style={{position:'absolute',left:0,right:0,bottom:80,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#ffffff',letterSpacing:2,textShadow:stroke}}>{show}</div>;};

const CLIPS:[string,()=>number,()=>number,string][]=[
  ['z9/v/01_office.mp4',()=>st(3)-0.25,()=>at(3,'AIを作って')+0.2,'AIを作る会社のオフィス'],
];
const Clips:React.FC<{s:number}>=({s})=><>{CLIPS.map(([src,fa,fb,cap],i)=>{if(!hasFile(src))return null;const a=fa(),b=Math.min(fb(),a+5);const o=fo(s,a,b,0.25,0.3);if(o<=0)return null;const z=1.02+0.05*cl((s-a)/(b-a));
  return <Sequence key={i} from={Math.round(a*FPS)} durationInFrames={Math.round((b-a+0.1)*FPS)} layout="none"><AbsoluteFill style={{opacity:o,background:'#000'}}>
    <AbsoluteFill style={{transform:`scale(${z})`}}><OffthreadVideo src={staticFile(src)} muted style={{width:'100%',height:'100%',objectFit:'cover',filter:'saturate(.8) brightness(.95)'}}/></AbsoluteFill>
    <div style={{position:'absolute',left:60,bottom:170,fontFamily:SANS,fontSize:22,letterSpacing:2,color:'#fff',padding:'6px 14px',background:'rgba(20,24,32,.55)'}}>{cap}（実写・イメージ）</div>
  </AbsoluteFill></Sequence>;})}</>;
const hasFile=(n:string)=>{try{return getStaticFiles().some(f=>f.name===n);}catch(e){return false;}};
export const Cine9:React.FC=()=>{const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;const END=C9_DUR/FPS;
  const bgm=hasFile('z9/bgm.mp3');const hasVoice=hasFile('z9/001.wav');const dark=s<st(3)-0.3||isNight(s);
  return <AbsoluteFill style={{background:'#000'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.05}} camera={{fov:40,position:[0,1.6,6],near:0.02,far:200}}><World s={s}/></ThreeCanvas>
    <AbsoluteFill style={{background:dark?'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,.65) 100%)':'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 60%, rgba(30,20,10,.22) 100%)'}}/>
    <IfTint s={s}/><Grain f={f}/>
    <Mythos s={s}/><TwoBars s={s}/><Fifteen s={s}/><Quote s={s}/>
    <Mirror s={s}/><You s={s}/><Questions s={s}/>
    <Checks s={s}/><Def s={s}/><Pass s={s}/><Premise s={s}/>
    <SonnetQ s={s}/><P13 s={s}/><DefI s={s}/><Knob s={s}/><Meters s={s}/><Calc s={s}/><MyCards s={s}/><AllPass s={s}/><QuizP s={s}/><Count s={s}/><Test s={s}/>
    <DefB s={s}/><Suspect s={s}/><N1266 s={s}/><First s={s}/><NotFail s={s}/><Irony s={s}/><Refuse s={s}/><Prev3 s={s}/><Sand s={s}/><Honest s={s}/><Ans s={s}/>
    <DefC s={s}/><OAI s={s}/><Diary s={s}/><OwlC s={s}/><Carry s={s}/>
    <Four s={s}/><Pkg s={s}/><Quote5 s={s}/><SimC s={s}/><Ans2 s={s}/>
    <Quiet s={s}/><Rule s={s}/><Curve s={s}/><Lock s={s}/><Stamps s={s}/><Back s={s}/>
    <Lie s={s}/><Dart s={s}/><Recall s={s}/><Gap s={s}/><Ans3 s={s}/>
    <Clips s={s}/>
    <Hud s={s}/><Mode s={s}/><IfBadge s={s}/>
    <Title s={s}/><ChT s={s}/><ChT4 s={s}/><ChT5 s={s}/><ChT6 s={s}/><ChT7 s={s}/>
    <Fin s={s} E={END}/>
    <Sub s={s}/>
    {hasVoice&&DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`z9/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {bgm&&<Audio loop src={staticFile('z9/bgm.mp3')} volume={(fr:number)=>{const t=fr/FPS;const base=t<30?0.16:t<32?0.16-(t-30)/2*0.07:0.09;return base*Math.min(1,t/1.5)*Math.min(1,Math.max(0,(END-t)/2.5));}}/>}
    <AbsoluteFill style={{background:'#000',opacity:cl(1-s/0.8)}}/>
  </AbsoluteFill>;};
// 確認用：各行の途中と終わりのコマ
const CKF=[...ST.map((t,i)=>t+DUR[i]*0.3),...ST.map((t,i)=>t+DUR[i]*0.65),...ST.map((t,i)=>t+DUR[i]*0.95)].sort((a,b)=>a-b);
export const C9_CHECK=CKF.length;
export const Cine9Check:React.FC=()=>{const f=useCurrentFrame();return <Sequence from={-Math.round(CKF[f]*FPS)} layout="none"><Cine9/></Sequence>;};
