"""마초 투구 술 색 바꾸기: 밝은 회색 덩어리 중 투구 왼쪽 위의 술만 찾아 칠해요"""
from PIL import Image
RAMP = dict(red=((90, 10, 20), (214, 40, 40), (255, 130, 110)), gold=((130, 70, 10), (238, 172, 36), (255, 232, 140)), black=((12, 12, 18), (52, 52, 66), (120, 120, 140)))
def mask(im):
    W, H = im.size; px = im.load()
    def light(x, y):
        r, g, b, a = px[x, y]
        return a and max(r, g, b) - min(r, g, b) < 55 and (r + g + b) / 3 > 100
    seen, parts = set(), []
    for y in range(int(H * .55)):
        for x in range(W):
            if (x, y) in seen or not light(x, y): continue
            seen.add((x, y)); q = [(x, y)]
            for cx, cy in q:
                for n in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                    if 0 <= n[0] < W and 0 <= n[1] < int(H * .55) and n not in seen and light(*n): seen.add(n); q.append(n)
            parts.append(q)
    big = [q for q in sorted(parts, key=len, reverse=True) if len(q) > 250][:2]
    return min(big, key=lambda q: sum(p[0] for p in q) / len(q))
def paint(im, color):
    im = im.copy(); px = im.load(); lo, mid, hi = RAMP[color]
    for x, y in mask(im):
        t = max(0, min(1, (sum(px[x, y][:3]) / 3 - 100) / 150))
        a, b, u = (lo, mid, t / .65) if t < .65 else (mid, hi, (t - .65) / .35)
        px[x, y] = tuple(round(a[i] + (b[i] - a[i]) * u) for i in range(3)) + (255,)
    return im
