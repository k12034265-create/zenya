# 連続フレームのちらつき検査：毎コマ、n→n+1 は大きく変わるのに n→n+2 はほぼ戻る（A,B,A,B…の交互）ブロックを探す。カメラの移動は n→n+2 も大きく変わるので除く
import sys,subprocess,numpy as np
mp4=sys.argv[1];ss=sys.argv[2] if len(sys.argv)>2 else '0';t=sys.argv[3] if len(sys.argv)>3 else '9999'
W,H=480,270;B=15
p=subprocess.Popen(['ffmpeg','-v','error','-ss',ss,'-t',t,'-i',mp4,'-vf',f'fps=30,scale={W}:{H},format=gray','-f','rawvideo','-'],stdout=subprocess.PIPE)
prev=[];n=0;hits=[]
def blocks(m):return m.reshape(H//B,B,W//B,B).mean(axis=(1,3))
while True:
  buf=p.stdout.read(W*H)
  if len(buf)<W*H:break
  f=np.frombuffer(buf,dtype=np.uint8).reshape(H,W).astype(np.int16);prev.append(f);n+=1
  if len(prev)>3:prev.pop(0)
  if len(prev)==3:
    a,b,c=prev
    d1=np.abs(a-b);d2=np.abs(a-c)
    # 画素ごとに「1コマで大きく変わり、2コマ後は元に近い」
    fl=(d1>40)&(d2<d1*0.4)
    bl=blocks(fl.astype(np.float32))
    k=int((bl>0.55).sum())
    if k>=3:hits.append((n-3,k))
# 連続する検出をまとめる
out=[];cur=None
for f,k in hits:
  if cur and f-cur[1]<=6:cur[1]=f;cur[2]=max(cur[2],k);cur[3]+=1
  else:
    if cur:out.append(cur)
    cur=[f,f,k,1]
if cur:out.append(cur)
base=float(ss)
for a,b,k,c in out:print(f'{base+a/30:.2f}〜{base+b/30:.2f}秒 最大{k}ブロック 検出{c}コマ')
print('合計',len(out),'か所')
