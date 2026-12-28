# 影・艶パターン3（全部の回の標準）

3Dの場面は、ここの入口を使って描く。影・隅の陰・艶の許可・場面ごとの映り込みが、書かなくても全部入る。回のフォルダに写しを作らない。

| 描き方 | 使う物 |
|---|---|
| Remotion の場面 | `LitCanvas.tsx` の `<LitCanvas path={(k) => ({p, l, fov})} k={k} sky={SKY_IRO.morn}>`（`<ThreeCanvas>` の代わり） |
| 自前の `<ThreeCanvas>` がある回（小さな舞台のキットなど） | 場面の中に `Lux.tsx` の `<Lux …>` |
| Remotion を使わない three.js | `stage.ts` の `initGL` → `stage` → `renderStage` |

- 計算の中身は `core.ts` の1つだけ。直す時はここを直す。
- 光を置き忘れた場面には、標準の日差しが足される。主役の光を選ぶ時は `userData={{key: true}}`。
- 艶を出すのは `gloss()`・`glass()` で作った材質だけ。髪・肌・布・紙は、つや消しに直される。
- 外す時：物ごとは `userData` の `noCast`・`noRecv`・`noAO`。場面ごと外す時は、コードに「影艶なし：理由」と書く。

確かめ方（`video/` で）：`node tools/look_check.mjs <回のコードのフォルダ>`。`src/proto/` の回は bundle の時にも調べ、抜けがあると止まる。完成のゲート（`tools/gate_check.mjs`）の S1 でも見る。

共通にしていない物：公開済みの回、締めの部品（登録ボタン）、場面を自前のシェーダーで描く回。自前で描く回は、`look_check` で影・艶があるかだけを見る。

`Engine.tsx` の `<Lit>` と `Root.tsx`・`Indoor.tsx`・`Outdoor.tsx`・`Props.tsx` は、パターンを選んだ時の見本。
