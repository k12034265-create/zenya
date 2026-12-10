# 無料（CC0）の3Dモデル

- 出どころ: Quaternius の CC0 パック（OpenGameArt で配布）。CC0 なので自由に使える（クレジット不要）。
  - Ultimate Textured Building Pack / Ultimate Animated Character Pack / Street Pack / Nature pack vol.3 / Car Pack
- FBX・blend を Blender（bpy 5.3）で glb に変換した。人は動き付き（Idle, Walk, Victory, PickUp, SitDown など11種）。
- 色: 建物は材質名（Main, Bricks, Dark, RoofBricks …）ごとに色を差し替えて使う（CC0Plaza.tsx の PAL）。木は幹と葉の材質に色を付ける。車は tex/CarTexture.png を貼る。
- 使い方: src/CC0Kit.tsx の Model（置く物）・Char（動く人）・CharWalker（道を歩く人）。
- 向き: 人の前は +z、車（SimpleCar・Truck）の前は +x。
