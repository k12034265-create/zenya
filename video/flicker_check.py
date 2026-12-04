#!/usr/bin/env python3
"""チカチカのチェック：1画素ずつ「行って戻る」明るさの変化（影のちらつき・面の重なり・ノイズ）を測る。
使い方: python3 flicker_check.py 動画.mp4 開始秒 出力.png
平均（mean）が 0.05 を超える区間はチカチカの疑い。出力の右半分の白い所がチカチカしている場所。
"""
import subprocess,numpy as np,sys
from PIL import Image
V,ss,out=sys.argv[1],sys.argv[2],sys.argv[3]
W,H=640,360
p=subprocess.run(['ffmpeg','-loglevel','error','-ss',ss,'-t','1.5','-i',V,'-vf',f'scale={W}:{H}:flags=area,setsar=1,format=gray','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout
F=np.frombuffer(p,np.uint8).reshape(-1,H,W).astype(np.float32)
# flicker: |f[t]-f[t-1]| + |f[t+1]-f[t]| - |f[t+1]-f[t-1]|  (go-and-back)
a,b,c=F[:-2],F[1:-1],F[2:]
fl=np.clip(np.abs(b-a)+np.abs(c-b)-np.abs(c-a),0,None).mean(0)
img=np.clip(fl*25,0,255).astype(np.uint8)
base=F[len(F)//2].astype(np.uint8)
Image.fromarray(np.concatenate([base,img],1)).save(out)
print(ss,'flicker mean',fl.mean().round(3),'p99',np.percentile(fl,99).round(2))
