# 人間モデル HumanA（採用）と階段テスト（A／B）

新しい場面の人は `HumanA` を使う。3頭身ほどのデフォルメで、顔は `Person2` と同じ部品。`HumanB` は比べるために残してあるだけ。

- `footplan.ts` 足運びの計画。どの足がいつどの段に乗るかを決め、乗っている間は足裏の支点を固定し、腰は足から逆算する（A・B共通）
- `HumanA.tsx` A案：Three.js だけで組んだ人。読み込むファイルなし
- `looks.tsx` 髪型（short bob long pony curly は専用の形、ほかは Person2 の髪型）・服と肌の色・表情（Person2 の全部）・手・本・スマホ
- `skirt.ts` スカート。足の位置を決めたあとで布をかけるので、足は突き抜けない
- `acts.ts` 決まった姿勢9種（think headHold celebrate lookUp hips readBook phone point cane）
- `Gallery.tsx` 見本帳。`Human-looks` `Human-acts` `Human-faces` `Human-sit` `Human-slide` `Human-lite` `Human-stones` `Human-flat`
- `jobs.tsx`・`jobs2.tsx` 職業30種 `Worker`（下の「職業の人」）。`acting.ts` 動きの小道具、`wear.ts` 仕事着、`camo.ts` 迷彩の布、`hats.tsx` 帽子、`gear.tsx`・`gear2.tsx` 道具、`JobGallery.tsx` 見本帳、`JobShow.tsx` 舞台つきの見本動画（舞台は `stages2.tsx`、組む部品は `stagekit.tsx`）
- `HumanB.tsx` B案：リグ済みモデル `public/human/b.glb` ＋歩行アニメ。脚だけ footplan に合わせる
- `StairTest.tsx` 8段の階段と固定カメラ。`Stair-A-up` `Stair-A-down` `Stair-B-up` `Stair-B-down`
- `probe.ts` 靴の頂点を測る検査（`--props='{"who":"A","dir":"up","probe":true}'` で console に出る）

`b.glb` は大きいので git に入れていない。`video/blender/human_b.py` で作り直せる。
素材：MPFB / MakeHuman system assets（CC0）、Quaternius Universal Animation Library Standard（CC0）。

## 使い方

人の中の座標は x＝本人の左、y＝上、z＝前。足もとの高さは場面の床と同じ。右（+x）へ歩かせるなら `rotation={[0, Math.PI / 2, 0]}`、左なら `-Math.PI / 2`。

```tsx
const k = 場面での身長 / HEIGHT_A;                       // 人の大きさ
const st = scaleStair({rise: 0.21, run: 0.475, n: 24, dir: 1}, k); // 段は場面の寸法で書いて k で割る
const plan = makePlan(st, BODY_A, {from: 2, to: 4, step: 0.7});    // 部品の外で1回だけ作る（毎コマ作らない）
<group position={[階段の最初の角の x, 床の y, 人の z]} rotation={[0, Math.PI / 2, 0]} scale={k}>
  <HumanA pose={plan.at(t - 始める時刻)} t={t} look={{hairStyle: 'bob'}} face="focus" seed={3} />
</group>
```

- 段の番号は 0＝手前の床、1＝最初の段。`dir: -1`（下り）は、上の床が 0 で、原点はいちばん上の段の角。
- 不ぞろいの段は `steps: [{rise, run}, …]` に下の段から並べる（`rise` `run` `n` は 0 でよい）。
- `from`/`to` の歩きは、両足をそろえて立って始まり、同じ姿で終わる。`plan.total` が全体の秒数で、過ぎた後はその姿で立ち続ける。次の `makePlan` を前の `to` から始めれば、止まって考える→また登る、がつながる。
- 奥行きの深い段で止まる場所を変えるなら `fromZ`/`toZ`（足の位置。書かなければ `restZ`）。
- 平地は `{walk: 距離, stride: 歩幅, step: 1歩の秒数}`（k で割った寸法）。歩幅は 0.35〜0.5 が自然。0.55 を越えると脚が届かなくなる。
- 立つ `standAt(BODY_A, y, z)(t)`、座る `sitAt(BODY_A, 座面から床まで)(t)`（床を書かなければ足をぶら下げる）、ずり落ちる `slideDown(下りの段, BODY_A, from, to, 秒)(t)`。
- 姿勢は `act`、前の姿勢からは `actFrom` と `k`（0→1）でつなぐ。`actFrom` を書かなければ歩き・立ちの腕から移る。表情も `face` `faceFrom` `faceK`。
- スカートは `look={{wear: 'skirt', bottom: '#3f4a63', socks: '#f4f1ea'}}`（`bottom` がスカートの色、`socks` がくつ下の色）。見本の色は `SKIRTS`、見本帳は `Human-skirt` `Human-skirtSit` `Human-skirtStairs` `Human-skirtFlat` `Human-skirtSlide`。
- 男の子の見本は `BOYS`（6人）。髪型 `spiky` `side` `mush` `crop`、`wear: 'shorts'`、`stripe`（しま模様の色）、`overalls`（色。`bottom` とそろえる）、`glasses: 'round' | 'square'`、`hat: 'cap'` と `hatColor`、`freckles`、`bandaid`、`build`（体の幅 0.9〜1.14）を組み合わせる。女の子にも使える。見本帳は `Human-boys` `Human-boysBack` `Human-boysSit` `Human-boysFlat`。
- 大勢の時は `lite`。`seed` を変えるとまばたきがずれる。

## 職業の人

```tsx
<Worker job="researcher" pose={standAt(BODY_A)(t)} t={t} />                  // 仕事着を着て、仕事の動きをする
<Worker job="doctor" v={1} look={{hair: '#8a8684'}} pose={…} t={t} start={1.2} /> // 2人目の見本。髪・肌・めがねは look で変える
<Worker job="chef" act={null} pose={plan.at(t)} t={t} />                     // 歩く時。腕は歩きの振り、道具は持たない
<Worker job="police" act="think" face="focus" pose={…} t={t} />               // ほかの姿勢もそのまま使える
```

- `job`：`researcher` 研究者、`engineer` AI開発者、`doctor` 医師、`nurse` 看護師、`office` 会社員、`teacher` 先生、`judge` 裁判官、`police` 警察官、`firefighter` 消防士、`builder` 建設作業員、`mechanic` 整備士、`courier` 配達員、`chef` 料理人、`clerk` 店員、`farmer` 農家、`announcer` アナウンサー、`painter` 画家、`astronaut` 宇宙飛行士、`jsdf` 自衛官、`apparel` ショップ店員（服）、`politician` 政治家、`reporter` 記者、`factory` 工場の作業員、`guard` 警備員、`station` 駅員、`pilot` パイロット、`cabin` 客室乗務員、`hairdresser` 美容師、`nursery` 保育士、`singer` 歌手。
- `HumanA` の引数は全部そのまま使える（`k` `face` `turn` `eyes` `lite` `seed` など）。`start` は仕事の動きの始まりをずらす秒数。同じ職業を並べる時に変える。
- 服の色や形は `JOBS[job].cloth`（型は `wear.ts` の `Cloth`）。新しい職業は `jobs2.tsx` の `JOBS2` に1つ足せば、見本帳にも出る（舞台は `STAGE2` に足す）。`sash` たすき、`armband` 腕章、`pockets` 下のポケットも使える。布の色に `'camo'` と書くと迷彩になる。
- 道具は、仕事の動きの時だけ持つ。`tools={false}` で消し、`tools` でいつも持つ。持つ・消えるの切り替わりは一瞬なので、カットの間か、体で隠れる時に行う。
- 道具の先が届く所：農家のくわは前へ約1.0（床の高さ）、消防士の水は前へ約2.0で床の近くまで落ち、ホースは後ろへ約4.5のびる（後ろに物や人を置かない）。画家の筆の先は前へ約0.6、高さ約0.95。美容師のはさみは前へ約0.5、高さ約0.9（お客さんは横に座らせる）。政治家の手は演台の上の面（高さ約0.65）より上。物を置く時の見本は `JobShow.tsx` の `STAGE` と `stages2.tsx`。
- 見本帳は `Jobs-0`〜`Jobs-4`（6人ずつ。後ろに `v` `back` `side` `walk` `sit` を付けると、2人目・後ろ・横・歩き・座り）、`Job-名前` `JobZ-名前`（大きく）。舞台つきの動画は `JobShow`（30種全部）と `JobShow-19`（19番から）。
- 座らせる時は、会社員のかばん・看護師の点滴・農家のくわ・パイロットのかばん・駅員の旗がいすやひざに当たるので、`tools={false}` と別の `act` にする。

## 限界

- 走る・振り向いて歩く・歩きながら向きを変える、は未対応。
- ずり落ちる間、手は段に固定されない。大きく寄る画には向かない。
- 段の高さは身長の 0.2 倍（0.32）までが自然。0.36 を越えるとすねが角に当たりはじめる。高い石は、間に低い踏み段を足す。
- 脚が短いので、大きな段を1段ずつ登る画は作れない。足もとの丸い影は入っていない。
