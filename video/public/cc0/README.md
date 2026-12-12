# 無料（CC0）の3Dモデル

- 出どころ: Quaternius の CC0 パック（OpenGameArt で配布）。CC0 なので自由に使える（クレジット不要）。
  - Ultimate Textured Building Pack / Ultimate Animated Character Pack / Street Pack / Nature pack vol.3 / Car Pack
- FBX・blend を Blender（bpy 5.3）で glb に変換した。人は動き付き（Idle, Walk, Victory, PickUp, SitDown など11種）。
- 色: 建物は材質名（Main, Bricks, Dark, RoofBricks …）ごとに色を差し替えて使う（CC0Plaza.tsx の PAL）。木は幹と葉の材質に色を付ける。車は tex/CarTexture.png を貼る。
- 使い方: src/CC0Kit.tsx の Model（置く物）・Char（動く人）・CharWalker（道を歩く人）。
- 向き: 人の前は +z、車（SimpleCar・Truck）の前は +x。

## 人の候補（2026-12-10 追加）
- mini/: Kenney Mini Characters 2.0（CC0）。丸みのある人。動きは各 glb に32種（idle, walk, sit, pick-up, emote-yes, drive, wheelchair-sit など）。テクスチャは mini/Textures/colormap.png。
- hero/: Kenney Animated Characters Protagonists 1.2（CC0）。体4種（small/medium/large/feminine）＋服と顔の絵5枚（*.png）。動きは別ファイル hero/anim-*.glb（Char の animFrom で指定）。

## 追加（2026-12-11 ジオラマの舞台パターン集）
- kenney/ … Kenney「Car Kit 3.1」（CC0 1.0、opengameart.org/content/car-kit）。ambulance・taxi・firetruck・police・tractor・garbage-truck・delivery・van・truck・sedan・suv・hatchback-sports。色は Textures/colormap.png
- pg/ … leonkin「Playground」（CC0、opengameart.org/content/playground）。swing・slide・bench（比べただけ。自作の SwingSet・KidSlide の方が細かいので舞台では使わない）
- space/ … Quaternius「Ultimate Space Kit」（CC0、opengameart.org/content/ultimate-space-kit-by-quaternius）。Geodesic_Dome・Base_Large・House_*・Connector・Rover・Round_Rover・Solar_Panel_Ground・Roof_*・Rock*・Spaceship・Building_L・Metal_Support・Stairs
