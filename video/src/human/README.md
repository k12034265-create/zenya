# 人間モデルの階段テスト（A／B）

- `footplan.ts` 足運びの計画。どの足がいつどの段に乗るかを決め、乗っている間は足裏の支点を固定し、腰は足から逆算する（A・B共通）
- `HumanA.tsx` A案：Three.js だけで組んだ人。読み込むファイルなし
- `HumanB.tsx` B案：リグ済みモデル `public/human/b.glb` ＋歩行アニメ。脚だけ footplan に合わせる
- `StairTest.tsx` 8段の階段と固定カメラ。`Stair-A-up` `Stair-A-down` `Stair-B-up` `Stair-B-down`
- `probe.ts` 靴の頂点を測る検査（`--props='{"who":"A","dir":"up","probe":true}'` で console に出る）

`b.glb` は大きいので git に入れていない。`video/blender/human_b.py` で作り直せる。
素材：MPFB / MakeHuman system assets（CC0）、Quaternius Universal Animation Library Standard（CC0）。

段の奥行きが歩幅より広い階段（1段に2歩いる階段）は、まだ footplan が対応していない。
