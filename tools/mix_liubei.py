#!/usr/bin/env python3
"""유비 두 시안에서 좋은 장면만 골라 raw/liubei_sheet.png 한 장으로 합치기"""
import numpy as np
from PIL import Image
A = Image.open('raw/old/liubei_9a.png').convert('RGB'); B = Image.open('raw/old/liubei_9b.png').convert('RGB')
XS, YS = [0, 345, 692, 1024], [0, 335, 668, 1024]
box = lambda r, c: (XS[c], YS[r], XS[c + 1], YS[r + 1])
bg = A.getpixel((5, 5))
out = A.copy()
def fg(im):
    a = np.array(im).astype(int); return ~((a[..., 1] > 190) & (a[..., 0] < 120) & (a[..., 2] < 120))
def put(dst, src):   # 다른 칸으로 옮길 때는 가운데를 맞춰요 (세로 위치는 그대로)
    cell = B.crop(box(*src)); xs = np.where(fg(cell).any(axis=0))[0]; part = cell.crop((xs.min(), 0, xs.max() + 1, cell.height))
    d = box(*dst); out.paste(bg, d); out.paste(part, ((d[0] + d[2] - part.width) // 2, d[1]))
put((0, 0), (0, 1))   # 걷기 A: 새 그림의 벌린 발
put((0, 1), (0, 0))   # 걷기 B: 새 그림의 모은 발
put((0, 2), (0, 2))   # 걷기 C: 새 그림의 벌린 발
for rc in ((1, 1), (2, 2)):   # 공격 준비(눈 뜸), 웃는 만세
    out.paste(B.crop(box(*rc)), box(*rc)[:2])
out.save('raw/liubei_sheet.png')
