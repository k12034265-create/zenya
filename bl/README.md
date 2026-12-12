# bl/ 共通3Dアセット置き場（Blender → glTF → Three.js）

流れ
1. Blenderで部品を作る（Python）: `make_assets.py`（建物・木・車）、`lib_assets.py`（アカツキ・人形・地球儀）
   - 窓の模様は `make_tex.py` が `tex/` に作る（昼用と夜の灯り用）
2. `glb/` に書き出し → `video/public/glb/` にコピー（`Blender街_再実行.command` が自動でやる）
3. Remotion側で `useGlb(['ai_orb','doll'])` で読み込み、`<Inst o={a.doll} p={[x,y,z]} tint="#f2a3b3" pose={{arm_r:[-2.4,0,0]}}/>` で置く（`video/src/GlbLib.tsx`）
4. 一覧は `Catalog`（`remotion still src/indexBl.tsx BlCatalog out.png`）で確認

新しい部品を足すとき
- `lib_assets.py` に関数を足して `export(root,'名前')`、`assets.json` に1行追加
- 動かしたい部分は子オブジェクトに分けて名前をつける（Three側で `pose` に名前で回転を渡せる）
- 色を変えたい材質は名前を `paint` にする（`tint` で変わる）
- 発光は控えめに（emission は 0.5 前後まで。眩しすぎるのは不可）
- 文字の入った物は揺らさない。数字やグラフは街の中に置かず、パネルで出す

使っている動画
- 1本目 冒頭の街カット: `video/src/BlCity.tsx` の `BlCityScene`（`Part1.tsx` の case 3、`USE_BL_CITY` で切替）
