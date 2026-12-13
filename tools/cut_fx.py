"""효과 그림표(3x3, 자홍 배경) → art/fx_<이름>.png (9칸을 가로로 이은 띠). 사용: python3 tools/cut_fx.py arrow"""
import sys, numpy as np
from PIL import Image
name = sys.argv[1]
GREEN = len(sys.argv) > 2 and sys.argv[2] == 'green'
im = np.array(Image.open(f'raw/fx_{name}.png').convert('RGB')).astype(int)
H, W, _ = im.shape
r, g, b = im[..., 0], im[..., 1], im[..., 2]
if GREEN:
    mag = g - np.maximum(r, b)                   # 초록일수록 큼
    alpha = np.clip((75 - mag) / 55.0, 0, 1)
    sparkle = np.zeros_like(alpha, bool)
    g2 = np.where((alpha > 0) & (mag > 0), np.minimum(g, np.maximum(r, b)), g)
    out = np.dstack([r, g2, b, (alpha * 255).astype(int)]).astype(np.uint8)
else:
    mag = np.minimum(r, b) - g                   # 자홍일수록 큼
    alpha = np.clip((140 - mag) / 80.0, 0, 1)    # 자홍이면 투명
    sparkle = (b >= r - 4) & (r > 205) & (g > 120) & (mag > 20)   # 제미나이 반짝이 마크
    alpha[sparkle & (mag > 30)] = 0
    spill = (alpha > 0) & (mag > 10)
    b2 = np.where(spill, np.minimum(b, np.maximum(g, r - 10) + 10), b)
    out = np.dstack([r, g, b2, (alpha * 255).astype(int)]).astype(np.uint8)
cw, ch = W // 3, H // 3
cells = []
for j in range(3):
    for i in range(3):
        c = out[j * ch + 6:(j + 1) * ch - 6, i * cw + 6:(i + 1) * cw - 6].copy()
        cells.append(c)
# 마지막 칸 오른쪽 아래 반짝이 마크 지우기
c9 = cells[8]; hh, ww = c9.shape[:2]
reg = c9[int(hh * .78):, int(ww * .72):]
bad = ((reg[..., 2] > 150) & (reg[..., 0] > 180) & (reg[..., 2] >= reg[..., 1])) if not GREEN else ((reg[..., 1] > 170) & (reg[..., 0] > 120) & (reg[..., 2] > 120))
reg[..., 3][bad] = 0
# 작은 점 조각(잡티) 지우기는 생략, 전체 칸이 같은 자르기 상자를 쓰게 합쳐서 계산
m = np.zeros(cells[0].shape[:2], bool)
for c in cells: m |= c[..., 3] > 40
ys, xs = np.where(m)
y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
fr = [Image.fromarray(c[y0:y1, x0:x1]) for c in cells]
w, h = fr[0].size
strip = Image.new('RGBA', (w * 9, h), (0, 0, 0, 0))
for k, f in enumerate(fr): strip.paste(f, (k * w, 0))
strip.save(f'art/fx_{name}.png')
print(name, 'frame', w, 'x', h)
