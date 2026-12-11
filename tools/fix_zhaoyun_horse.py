"""말 탄 조운 손질: addsheet.py --horse 로 자른 뒤 한 번 실행.
① 방어(6번)에 말이 빠져 있어서, 서 있는 말에 방어 상체를 올려요  ② 찌르기(5번) 창을 앞으로 밀어요"""
from PIL import Image, ImageDraw
load = lambda i: Image.open(f'art/zhaoyun_h{i}.png').convert('RGBA')
P, D = 40, 38
stand, guard, st = load(0), load(6), load(5)
W, H = st.size
assert (W, H) == (244, 187), '이미 손질했거나 그림이 바뀌었어요'

# ── 방어 ──
base = stand.copy()
def erase_spear(box):
    for y in range(box[1], box[3]):
        for x in range(box[0], box[2]):
            r, g, b, a = base.getpixel((x, y))
            if a and (max(r, g, b) < 150 or y < 66): base.putpixel((x, y), (0, 0, 0, 0))
erase_spear((152, 0, 180, 68))
erase_spear((158, 118, 175, 187))
mask = Image.new('L', (W, H)); m = ImageDraw.Draw(mask)
m.rectangle((0, 0, W, 129), fill=255)                                 # 윗몸
m.polygon([(40, 128), (104, 128), (84, 146), (52, 158)], fill=255)      # 망토 자락
m.line([(58, 170), (112, 128)], fill=255, width=12)                   # 아래로 내려온 창대
m.ellipse((88, 122, 118, 142), fill=255)                              # 뒷손
upper = Image.composite(guard, Image.new('RGBA', (W, H)), mask)
base.alpha_composite(upper.crop((13, 15, W, H)), (0, 0))
def biggest(im):                              # 떨어져 나온 부스러기 지우기
    seen, parts = set(), []
    for y in range(H):
        for x in range(W):
            if (x, y) in seen or not im.getpixel((x, y))[3]: continue
            seen.add((x, y)); q = [(x, y)]
            for cx, cy in q:
                for n in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                    if 0 <= n[0] < W and 0 <= n[1] < H and n not in seen and im.getpixel(n)[3]: seen.add(n); q.append(n)
            parts.append(q)
    for q in sorted(parts, key=len)[:-1]:
        for p in q: im.putpixel(p, (0, 0, 0, 0))
for y in range(120, H):                       # 서 있는 장면의 세운 창 찌꺼기
    for x in range(164, 176):
        r, g, b, a = base.getpixel((x, y))
        if a and not base.getpixel((x - 5, y))[3]: base.putpixel((x, y), (0, 0, 0, 0))
biggest(base)

# ── 찌르기 ──
out = Image.new('RGBA', (W + 2 * P, H)); out.paste(st, (P, 0))
def heal(x0, x1, y0, y1):                      # 위아래 이웃 색으로 메움
    mid = (y0 + y1) // 2
    for x in range(x0, x1):
        for y in range(y0, y1): out.putpixel((x + P, y), st.getpixel((x, y0 - 1 if y < mid else y1)))
head = Image.new('L', (W, H)); h = ImageDraw.Draw(head)
h.polygon([(198, 92), (212, 92), (212, 89), (224, 89), (244, 95), (244, 97), (224, 102), (212, 102), (212, 100), (198, 100)], fill=255)
headim = Image.composite(st, Image.new('RGBA', (W, H)), head)
heal(198, 244, 89, 104)
shaft = st.crop((150, 93, 160, 100))
for x in range(188, 199 + D, 10): out.alpha_composite(shaft.crop((0, 0, min(10, 199 + D - x), 7)), (x + P, 93))
out.alpha_composite(headim, (P + D, 0))
out.alpha_composite(st.crop((117, 89, 133, 104)), (188 + P, 89))      # 앞손
for x in range(54, 104):                      # 창대가 지나던 자리: 망토 윗선을 비스듬히 다시 그림
    top = max(90, 101 - (x - 66) * 11 // 34) if x >= 66 else 102
    fill = st.getpixel((x, 103))
    for y in range(89, 102):
        out.putpixel((x + P, y), (0, 0, 0, 0) if y < top or not fill[3] else (18, 62, 40, 255) if y == top else fill)
out.alpha_composite(st.crop((54, 92, 68, 101)), (102 + P, 92))        # 짧아진 창 끝

for i in range(9):
    if i == 5: continue
    c = Image.new('RGBA', (W + 2 * P, H)); c.paste(base if i == 6 else load(i), (P, 0)); c.save(f'art/zhaoyun_h{i}.png')
out.save('art/zhaoyun_h5.png'); print('말 탄 조운 손질 끝')
