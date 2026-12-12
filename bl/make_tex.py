# 窓の模様テクスチャ（8ベイ×8フロアの1枚絵。UVで繰り返す）
import random
from PIL import Image, ImageDraw, ImageFilter
CELL=128; N=8
def mk(name, wall, glass_top, glass_bot, frame, lit_ratio=0.12, seed=1, inset=(14,16)):
    random.seed(seed)
    im=Image.new('RGB',(CELL*N,CELL*N),wall); d=ImageDraw.Draw(im)
    em=Image.new('RGB',(CELL*N,CELL*N),(0,0,0)); de=ImageDraw.Draw(em)
    for fy in range(N):
        for bx in range(N):
            x0=bx*CELL; y0=fy*CELL
            ix,iy=inset
            gx0,gy0,gx1,gy1=x0+ix,y0+iy,x0+CELL-ix,y0+CELL-iy
            k=random.random()
            tt=[int(a+(random.random()-0.5)*14) for a in glass_top]; bb=[int(a+(random.random()-0.5)*14) for a in glass_bot]
            lit = random.random()<lit_ratio
            if lit: tt=[min(255,int(c*0.4+255*0.6*(i==0 or i==1))) if False else min(255,c+int(70*(1.0 if i<2 else 0.3))) for i,c in enumerate(tt)]; bb=[min(255,c+int(60*(1.0 if i<2 else 0.3))) for i,c in enumerate(bb)]
            for yy in range(gy0,gy1):
                t=(yy-gy0)/max(1,gy1-gy0-1)
                col=tuple(int(tt[i]+(bb[i]-tt[i])*t) for i in range(3))
                d.line([(gx0,yy),(gx1-1,yy)],fill=col)
            if random.random()<0.42:
                b=random.uniform(0.55,1.0)
                de.rectangle([gx0,gy0,gx1-1,gy1-1],fill=(int(255*b),int(214*b),int(150*b)))
            # 反射の斜めハイライト
            if random.random()<0.5:
                d.polygon([(gx0,gy0+ (gy1-gy0)*0.55),(gx0+(gx1-gx0)*0.5,gy0),(gx0+(gx1-gx0)*0.78,gy0),(gx0,gy0+(gy1-gy0)*0.9)],fill=tuple(min(255,c+22) for c in tt))
            # 枠・中桟
            d.rectangle([gx0-2,gy0-2,gx1+1,gy1+1],outline=frame,width=3)
            d.line([((gx0+gx1)//2,gy0),((gx0+gx1)//2,gy1)],fill=frame,width=2)
            # 床スラブの影
            d.rectangle([x0,y0+CELL-7,x0+CELL,y0+CELL],fill=tuple(max(0,c-18) for c in wall))
    im=im.filter(ImageFilter.GaussianBlur(0.6))
    im.save(f'tex/{name}.png'); em.save(f'tex/{name}_emit.png')
mk('fac_a',(176,190,206),(44,86,150),(130,176,226),(232,238,246),seed=1)
mk('fac_b',(236,226,206),(70,100,146),(150,186,226),(150,138,122),seed=2,lit_ratio=0.08)
mk('fac_c',(206,212,220),(64,108,160),(150,196,236),(244,246,250),seed=3)
mk('fac_d',(244,246,248),(60,86,126),(130,170,214),(252,252,252),seed=4,lit_ratio=0.1,inset=(10,22))
mk('fac_shop',(120,112,104),(58,80,102),(150,180,200),(60,56,52),seed=5,lit_ratio=0.25,inset=(8,14))
print('ok')
