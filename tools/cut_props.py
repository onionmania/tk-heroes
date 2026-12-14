"""분홍 배경 소품 그림표 자르기: python3 tools/cut_props.py raw/obstacles.png 3 2 rock1 rock2 tree1 tree2 bush1 pond1"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
src, cols, rows, names = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
im = np.array(Image.open(src).convert('RGB')).astype(int)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
bgm = (r > 170) & (b > 170) & (g < r - 40) & (g < b - 40) & (g < 135)      # 분홍·자홍(배경과 반짝이 표시)
alpha = ~bgm
alpha = ndimage.binary_opening(alpha, iterations=1)
H, W = alpha.shape
for i, nm in enumerate(names):
    cx, cy = i % cols, i // cols
    x0, x1, y0, y1 = W * cx // cols, W * (cx + 1) // cols, H * cy // rows, H * (cy + 1) // rows
    a = alpha[y0:y1, x0:x1]
    lab, n = ndimage.label(a)
    if n == 0: continue
    sizes = ndimage.sum(a, lab, range(1, n + 1)); big = sizes.max()
    keep = np.isin(lab, [k + 1 for k, s in enumerate(sizes) if s > big * 0.02])
    ys, xs = np.where(keep)
    bx0, bx1, by0, by1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    rgba = np.zeros((by1 - by0, bx1 - bx0, 4), np.uint8)
    rgba[..., :3] = im[y0 + by0:y0 + by1, x0 + bx0:x0 + bx1]
    rgba[..., 3] = keep[by0:by1, bx0:bx1] * 255
    # 테두리의 분홍 번짐 줄이기
    rr, gg, bb = rgba[..., 0].astype(int), rgba[..., 1].astype(int), rgba[..., 2].astype(int)
    pinkish = (rr > 150) & (bb > 150) & (gg < rr - 50) & (gg < 135)
    rgba[pinkish, 3] = 0
    Image.fromarray(rgba).save(f'art/prop_{nm}.png'); print(nm, rgba.shape[1], rgba.shape[0])
