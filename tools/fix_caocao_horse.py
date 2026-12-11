#!/usr/bin/env python3
"""말 탄 조조 공격 순간(h5) 칼자루가 너무 긴 것을 줄여요: 뒤쪽 손+칼자루 끝을 칼 쪽으로 당겨요. 한 번만 실행."""
import numpy as np
from PIL import Image
from scipy import ndimage
p='art/caocao_h5.png'
im=Image.open(p).convert('RGBA'); a=np.array(im)
assert im.size==(200,176), '크기가 달라요'
x0,x1,y0,y1=48,80,60,88; dx,dy=30,16
r,g,b,al=[a[:,:,i].astype(int) for i in range(4)]
cape=(r>g+40)&(g<90)&(al>0)
blue=(b>r+10)&(b>g)
box=np.zeros(al.shape,bool); box[y0:y1,x0:x1]=True
patch=box&(al>0)&~cape&~blue
out=a.copy()
dist,(iy,ix)=ndimage.distance_transform_edt(~(cape&~patch),return_indices=True)
ys,xs=np.where(patch)
for y,x in zip(ys,xs):
    out[y,x]=a[iy[y,x],ix[y,x]] if (dist[y,x]<=5 and y>=72) else (0,0,0,0)
for y,x in zip(ys,xs):
    out[y+dy,x+dx]=a[y,x]
lab,n=ndimage.label(out[:,:,3]>0,structure=np.ones((3,3)))
for i in range(1,n+1):
    m=lab==i
    if m.sum()<40: out[m]=0
Image.fromarray(out).save(p)
bg=Image.new('RGBA',im.size,(90,140,90,255)); bg.alpha_composite(Image.fromarray(out))
bg.resize((im.width*4,im.height*4),Image.NEAREST).save('/tmp/h5b.png')
