"""말 탄 마초 손질: addsheet.py --horse 로 자른 뒤 한 번 실행.
① 걷기 B(2번)의 찡그린 얼굴을 걷기 A 얼굴로  ② 공격 준비(4번)와 찌르기(5번)의 말 다리를 서로 바꿈
   (준비할 때 앞발을 들고, 찌를 때는 네 발이 땅에)"""
from PIL import Image, ImageChops, ImageStat, ImageDraw
load = lambda i: Image.open(f'art/machao_h{i}.png').convert('RGBA')

def match(a, b, box, rx, ry):
    """a 의 box 부분과 같은 곳을 b 에서 찾아 (dx, dy)"""
    ref = a.crop(box).convert('RGB')
    def diff(o):
        c = b.crop((box[0] + o[0], box[1] + o[1], box[2] + o[0], box[3] + o[1])).convert('RGB')
        return sum(ImageStat.Stat(ImageChops.difference(ref, c)).sum)
    return min(((x, y) for x in rx for y in ry), key=diff)

a, b = load(1), load(2)
dx, dy = match(a, b, (118, 20, 158, 42), range(-15, 16), range(-10, 11))   # 사자 투구
face = a.crop((132, 46, 156, 70))
b.paste(face, (132 + dx, 46 + dy), face); b.save('art/machao_h2.png'); print('얼굴', dx, dy)

ready, strike = load(4), load(5)
W, H = ready.size
ox, oy = match(ready, strike, (80, 112, 130, 138), range(20, 52), range(-5, 6))  # 안장과 장화
print('말 위치 차이', ox, oy)
def legs_mask(shift_x, shift_y):
    m = Image.new('L', (W, H)); d = ImageDraw.Draw(m)
    d.rectangle((0, 141 + shift_y, W, H), fill=255)
    d.rectangle((132 + shift_x, 130 + shift_y, W, H), fill=255)
    return m
def swap(dst, src, mx, my):
    """src 의 다리를 (mx,my) 만큼 옮겨 dst 의 다리 자리에 넣어요"""
    moved = Image.new('RGBA', (W, H)); moved.paste(src, (mx, my))
    return moved
S = max(0, ox) + 4
def compose(dst, src, mx, my, shift):
    moved = Image.new('RGBA', (W + 2 * S, H)); moved.paste(src, (S + mx, my))
    base = Image.new('RGBA', (W + 2 * S, H)); base.paste(dst, (S, 0))
    mask = Image.new('L', (W + 2 * S, H)); mask.paste(legs_mask(*shift), (S, 0))
    base.paste(moved, (0, 0), mask)
    return base
new_strike = compose(strike, ready, ox, oy, (ox, oy))
new_ready = compose(ready, strike, -ox, -oy, (0, 0))
for i in range(9):
    if i in (4, 5): continue
    c = Image.new('RGBA', (W + 2 * S, H)); c.paste(load(i), (S, 0)); c.save(f'art/machao_h{i}.png')
new_ready.save('art/machao_h4.png'); new_strike.save('art/machao_h5.png')
def tidy(i, least=60):                         # 떨어져 나온 작은 부스러기 지우기
    im = Image.open(f'art/machao_h{i}.png').convert('RGBA'); w, h = im.size; px = im.load(); seen = set()
    for y in range(h):
        for x in range(w):
            if (x, y) in seen or not px[x, y][3]: continue
            seen.add((x, y)); q = [(x, y)]
            for cx, cy in q:
                for nx in (cx - 1, cx, cx + 1):
                    for ny in (cy - 1, cy, cy + 1):
                        if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in seen and px[nx, ny][3]: seen.add((nx, ny)); q.append((nx, ny))
            if len(q) < least:
                for p in q: px[p] = (0, 0, 0, 0)
    im.save(f'art/machao_h{i}.png')
tidy(4, 150); tidy(5, 150)
