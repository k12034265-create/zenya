#!/usr/bin/env python3
"""解説／演出の区間の検査（KOH 2026-12-21「解説と演出を分けて、混ぜない」）。

使い方: python3 tools/check_segs.py <segs.json> <chars.json> <全体の秒>
  segs.json … 合成が frame 0 で出す SEGS の配列（{kind, a, b, id, slide}）
止める条件（終了コード1）:
  1. 札の無い時刻がある・区間が重なる・kind が「解説」「演出」以外
  2. 解説の区間にスライドが無い（＝平らな2D画面になっていない）
  3. 演出の区間で、ナレーションが重要な数字（%・人・年・問・ドル・か国・段階・桁の多い数）を言っている
  4. 演出の区間が30秒を超える（演出は短く）
解説の区間で3Dを描かないこと（回り込み・3Dグラフ・背景の動きが出ないこと）は、合成の側で保証する
（解説の紙が全面を覆う間は ThreeCanvas の中身を描かない）。
"""
import json, re, sys

segs = json.load(open(sys.argv[1]))
chars = json.load(open(sys.argv[2]))
total = float(sys.argv[3])
ng = []
segs = sorted(segs, key=lambda s: s['a'])
if abs(segs[0]['a']) > 0.01: ng.append(f"0秒から {segs[0]['a']:.2f}秒まで札が無い")
for s, n in zip(segs, segs[1:]):
    if abs(s['b'] - n['a']) > 0.01: ng.append(f"{s['b']:.2f}〜{n['a']:.2f}秒 札の切れ目がずれている")
if abs(segs[-1]['b'] - total) > 0.05: ng.append(f"{segs[-1]['b']:.2f}秒から終わりまで札が無い")
for s in segs:
    if s['kind'] not in ('解説', '演出'): ng.append(f"{s['a']:.1f}秒 札が「{s['kind']}」")
    if s['kind'] == '解説' and not s.get('slide'): ng.append(f"{s['a']:.1f}秒 解説なのにスライドが無い（{s['id']}）")
    if s['kind'] == '演出' and s['b'] - s['a'] > 30: ng.append(f"{s['a']:.1f}秒 演出が {s['b']-s['a']:.0f}秒と長い（{s['id']}）")

NUM = re.compile(r'[0-9０-９][0-9０-９,，.]*(?:パーセント|%|人|年|問|ドル|万|か国|段階|億)|[0-9０-９]{3,}')
hits = []
for ln in chars:
    for m in NUM.finditer(ln['text']):
        i = m.start()
        if i >= len(ln['t']): continue
        tt = ln['t'][i]
        s = next((x for x in segs if x['a'] <= tt < x['b']), None)
        where = s['kind'] if s else 'なし'
        hits.append((tt, m.group(), where))
        if where != '解説': ng.append(f"{tt:.1f}秒「{m.group()}」が{where}の区間で読まれる（行{ln['n']}）")

kai = sum(s['b'] - s['a'] for s in segs if s['kind'] == '解説')
en = sum(s['b'] - s['a'] for s in segs if s['kind'] == '演出')
print(f"区間 {len(segs)}（解説 {sum(1 for s in segs if s['kind']=='解説')}・{kai:.0f}秒／演出 {sum(1 for s in segs if s['kind']=='演出')}・{en:.0f}秒）・数字 {len(hits)}か所はすべて解説の中で読む" if not ng else '')
for x in ng: print('×', x)
print('判定:', 'OK' if not ng else '止め')
sys.exit(1 if ng else 0)
