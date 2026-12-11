#!/usr/bin/env python3
"""조조 공격 순간(5번) 칼자루가 너무 길게 나온 것을 줄여요: 뒤쪽 손+칼자루 끝을 칼 쪽으로 밀어요. 한 번만 실행."""
import numpy as np
from PIL import Image
p='art/caocao_f5.png'
im=Image.open(p).convert('RGBA'); a=np.array(im)
assert im.size==(188,159), '이미 고쳤거나 크기가 달라요'
from scipy import ndimage
x0,x1,y0,y1=42,73,62,85; dx,dy=32,18
r,g,b,al=[a[:,:,i].astype(int) for i in range(4)]
cape=(r>g+40)&(g<90)&(al>0)
blue=(b>r+10)&(b>g)
box=np.zeros(al.shape,bool); box[y0:y1,x0:x1]=True
patch=box&(al>0)&~cape&~blue
out=a.copy()
src_cape=cape&~patch
dist,(iy,ix)=ndimage.distance_transform_edt(~src_cape,return_indices=True)
ys,xs=np.where(patch)
for y,x in zip(ys,xs):
    out[y,x]=a[iy[y,x],ix[y,x]] if (dist[y,x]<=5 and y>=79) else (0,0,0,0)
for y,x in zip(ys,xs):
    out[y+dy,x+dx]=a[y,x]
Image.fromarray(out).save(p)
bg=Image.new('RGBA',im.size,(90,140,90,255)); bg.alpha_composite(Image.fromarray(out))
bg.resize((im.width*4,im.height*4),Image.NEAREST).save('/tmp/f5b.png')
