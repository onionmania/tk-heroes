#!/usr/bin/env python3
"""동작 그림표 추가 도구 (한 장에 자세가 가로로 나란히 있는 그림)
사용:  python3 tools/addsheet.py <id> <그림표.png> [--horse] [--cells 3x2]
 그림표 칸 순서(9장면, 3x3): 걷기A·걷기B·걷기C / 서기·공격 준비·공격 순간 / 방어·맞음·승리
 저장 순서: 0 서기 · 1~3 걷기 A~C · 4 공격 준비 · 5 공격 순간 · 6 방어 · 7 맞음 · 8 승리
 옛 6장면 그림은 --cells 3x2
 --cells 가로x세로 : 그림을 같은 크기 칸으로 똑같이 나눠서 자를 때(칸이 붙어 있을 때). 기본은 떨어진 덩어리를 자동으로 찾아요.
 - 초록 배경을 지우고, 이어진 덩어리끼리 한 칸으로 나눠 같은 크기 틀(발 위치 맞춤)로 art/ 에 저장해요.
"""
import sys, os, json
import numpy as np
from PIL import Image
from scipy import ndimage
sys.argv_backup = sys.argv
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'addart.py')).read().split("def opt(")[0])

def opt(name, default):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default

SRC_BODY = 360   # Gemini 그림표(1264x848)에서 서 있는 장수 키(px). 모든 장수를 같은 배율로 줄여요.

def unlogo(im):
    """정사각형(1024) 그림 오른쪽 아래의 반투명 반짝이 로고를 걷어 내요 (캐릭터 위에 겹쳐도 원래 색을 되살려요)"""
    if im.size != (1024, 1024): return im
    a = np.array(im.convert('RGB')).astype(float)
    cx, cy, r, n = 904.0, 904.0, 24.5, 8
    y0, x0 = int(cy - r) - 2, int(cx - r) - 2; size = int(2 * r) + 5
    t = (np.arange(size * n) + .5) / n
    xx, yy = np.meshgrid(t + x0 - cx, t + y0 - cy)
    star = (np.abs(xx / r) ** 0.65 + np.abs(yy / r) ** 0.65) <= 1
    cov = star.reshape(size, n, size, n).mean(axis=(1, 3))
    al = (cov * 0.33)[..., None]
    box = a[y0:y0 + size, x0:x0 + size]
    a[y0:y0 + size, x0:x0 + size] = np.clip((box - al * 255) / (1 - al), 0, 255)
    return Image.fromarray(a.round().astype(np.uint8))

def beads(im, cx, cy):
    """--beads: 면류관 구슬 줄이 초록빛이라 지워지는 것을 막으려고, 각 장면 윗부분의 구슬을 금색으로 칠하고 살짝 굵게 해요"""
    a = np.array(im.convert('RGB')).astype(int); R, G, B = a[..., 0], a[..., 1], a[..., 2]
    bg = (G > 190) & (R < 120) & (B < 120)
    fg = ~bg; H, W = fg.shape; region = np.zeros_like(fg)
    lab, n = ndimage.label(fg)
    for k, o in enumerate(ndimage.find_objects(lab)):
        if (lab[o] == k + 1).sum() < 3000: continue
        region[max(0, o[0].start - 4):o[0].start + 108, o[1].start:o[1].stop] = True
    m = region & (G > 85) & (G <= 205) & (G > R * 1.35) & (G > B * 1.35)
    fat = ndimage.binary_dilation(m) & region & (bg | m)
    a[fat] = (150, 122, 58); a[m] = (214, 180, 92)
    return Image.fromarray(a.astype(np.uint8))

def main():
    args = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith('--') and not sys.argv[i-1].startswith('--')]
    if len(args) < 2: print(__doc__); sys.exit(1)
    gid, path = args[0], args[1]; horse = '--horse' in sys.argv
    cx, cy = [int(v) for v in opt('--cells', '3x3').lower().split('x')]
    im0 = unlogo(Image.open(path))
    if '--beads' in sys.argv: im0 = beads(im0, cx, cy)
    r = keyout(im0, zero=(2, 2))
    al = np.array(r.getchannel('A')) > 0
    rgb = np.array(r.convert('RGB')); H0, W0 = al.shape
    # 장식 틈에 남은 배경 초록 테두리 지우기 (투명한 곳 가까이 있는 밝은 형광 초록만)
    R_, G_, B_ = [rgb[..., i].astype(int) for i in range(3)]
    spill = (G_ > 150) & (G_ > R_ * 1.6) & (G_ > B_ * 1.6)
    for _ in range(3):
        near = ndimage.binary_dilation(~al, iterations=3)
        kill = al & spill & near
        if not kill.any(): break
        al &= ~kill
    print('초록 테두리 지움', int((~al).sum() - (np.array(r.getchannel('A')) == 0).sum()), 'px')
    lab, cnt = ndimage.label(al)
    sz = ndimage.sum(al, lab, range(1, cnt + 1)); objs = ndimage.find_objects(lab)
    # 위아래·옆 장면이 살짝 붙어 한 덩어리가 된 경우: 가늘게 깎아 둘로 떼어 낸 뒤 다시 살찌워 나눠요
    for k in range(cnt):
        o = objs[k]; m = lab[o] == k + 1
        if (o[0].stop - o[0].start) < H0 / cy * 1.3 and (o[1].stop - o[1].start) < W0 / cx * 1.3: continue
        for it in range(1, 30):
            core, n = ndimage.label(ndimage.binary_erosion(m, iterations=it))
            if n < 2: continue
            cs = ndimage.sum(core > 0, core, range(1, n + 1)); keep = [i + 1 for i in range(n) if cs[i] > m.sum() * 0.15]
            if len(keep) < 2: continue
            part = np.where(np.isin(core, keep), core, 0)
            while True:
                grown = np.where((part == 0) & m, ndimage.grey_dilation(part, size=(3, 3)), part)
                if (grown == part).all(): break
                part = grown
            for extra in keep[1:]:
                cnt_new = lab.max() + 1; lab[o][part == extra] = cnt_new
            print('붙은 장면', len(keep), '개를 나눠 잘랐어요')
            break
    cnt = int(lab.max()); sz = ndimage.sum(al, lab, range(1, cnt + 1)); objs = ndimage.find_objects(lab)
    big = sz.max()
    cells = [[] for _ in range(cx * cy)]; small = []
    for k in range(cnt):
        o = objs[k]; ccy = (o[0].start + o[0].stop) / 2; ccx = (o[1].start + o[1].stop) / 2
        if sz[k] > big * 0.10:
            cells[min(cy - 1, int(ccy * cy / H0)) * cx + min(cx - 1, int(ccx * cx / W0))].append(k + 1)
        elif sz[k] > big * 0.006: small.append((k + 1, ccx, ccy))
    def bdist(k, x, y):
        o = objs[k - 1]; dx = max(o[1].start - x, 0, x - o[1].stop); dy = max(o[0].start - y, 0, y - o[0].stop); return dx * dx + dy * dy
    for k, x, y in small:   # 무기 끝·휘두르는 선 같은 작은 조각은 가장 가까운 장수에 붙여요
        best = min(((bdist(b, x, y), c) for c, bs in enumerate(cells) for b in bs), default=None)
        if best and best[0] < (W0 / cx * 0.35) ** 2: cells[best[1]].append(k)
    frames = []
    for c, ks in enumerate(cells):
        if not ks: print(f'경고: {c+1}번째 칸이 비어 있어요'); continue
        m = np.isin(lab, ks); ys, xs = np.where(m); bb = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
        a = np.dstack([rgb, (m * al * 255).astype(np.uint8)])
        im = Image.fromarray(a, 'RGBA').crop(bb); mm = m[bb[1]:bb[3], bb[0]:bb[2]]
        ys, xs = np.where(mm); bot = ys.max(); sel = xs[ys > bot - max(4, int(mm.shape[0] * 0.08))]
        frames.append((im, int(sel.mean())))
    if len(frames) != cx * cy: sys.exit(f'중단: {cx*cy}칸이어야 하는데 {len(frames)}칸만 찾았어요. 아무것도 바꾸지 않았어요.')
    if len(frames) == 9: frames = [frames[i] for i in (3, 0, 1, 2, 4, 5, 6, 7, 8)]   # 서기를 맨 앞으로
    # 서 있는 장면의 키를 기준으로 크기를 맞춰요 (예전 그림이 있으면 그 키 그대로)
    old = os.path.join(ART, f'{gid}_{"h" if horse else "f"}0.png')
    if os.path.exists(old):
        bb = Image.open(old).convert('RGBA').getbbox(); target = bb[3] - bb[1]
    else: target = 156 if horse else 148
    S = target / frames[0][0].height
    if (W0, H0) == (1024, 1024): S = 0.58   # 정사각형 그림표는 모든 장수를 같은 배율로
    scaled = [(im.resize((max(1, round(im.width * S)), max(1, round(im.height * S))), Image.LANCZOS), round(ax * S)) for im, ax in frames]
    L = max(ax for _, ax in scaled); R = max(im.width - ax for im, ax in scaled); H = max(im.height for im, _ in scaled)
    W = max(L, R) * 2
    canv = []
    for im, ax in scaled:
        c = Image.new('RGBA', (W, H), (0, 0, 0, 0)); c.paste(im, (W // 2 - ax, H - im.height), im); canv.append(c)
    mos = Image.new('RGBA', (W * len(canv), H))
    for i, c in enumerate(canv): mos.paste(c, (i * W, 0))
    pal = mos.convert('RGB').quantize(colors=64, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    tag = 'h' if horse else 'f'
    for f in os.listdir(ART):
        if f.startswith(f'{gid}_{tag}') and f[len(gid) + 2:-4].isdigit(): os.remove(os.path.join(ART, f))
    for i, c in enumerate(canv):
        a8 = (np.array(c.getchannel('A')) > 128).astype(np.uint8) * 255
        q = c.convert('RGB').quantize(palette=pal, dither=Image.Dither.NONE).convert('RGB')
        Image.fromarray(np.dstack([np.array(q), a8]), 'RGBA').save(os.path.join(ART, f'{gid}_{tag}{i}.png'))
    if '--copy' in sys.argv:   # 예: --copy 8=4  → 4번 장면(공격 준비)을 8번(승리)에도 써요
        dst, src = opt('--copy', '').split('=')
        Image.open(os.path.join(ART, f'{gid}_{tag}{src}.png')).save(os.path.join(ART, f'{gid}_{tag}{dst}.png'))
    if '--swap' in sys.argv:   # 예: --swap 5=6  → 5번과 6번 장면을 맞바꿔요
        a_, b_ = [os.path.join(ART, f'{gid}_{tag}{i}.png') for i in opt('--swap', '').split('=')]
        ia, ib = Image.open(a_).copy(), Image.open(b_).copy(); ib.save(a_); ia.save(b_)
    man_p = os.path.join(ART, 'art.json'); man = json.load(open(man_p)) if os.path.exists(man_p) else {}
    ent = man.get(gid, {})
    if not horse: ent = {k: v for k, v in ent.items() if k in ('hframes',)}; ent['frames'] = len(canv)
    else: ent['hframes'] = len(canv)
    man[gid] = ent
    json.dump(man, open(man_p, 'w'), indent=1, ensure_ascii=False)
    print(gid, '말' if horse else '걷기', len(canv), '칸', (W, H))
main()
