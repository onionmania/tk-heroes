#!/usr/bin/env python3
"""장수 그림 추가 도구
사용:  python3 tools/addart.py <id> <몸.png> [<무기.png>] [--wlen 110] [--grip 0.88,0.44] [--rest 50]
 - 초록 배경을 지우고(가장자리에서 이어진 부분만), 반짝이 로고를 지운 뒤 게임 크기로 줄여 art/ 에 저장합니다.
 - 같은 배율(원본 1024칸 기준)로 줄이므로 모든 장수의 크기가 일정하게 맞아요.
 - grip : 몸 그림에서 앞손(무기 쥔 손) 위치를 몸 크기 비율로 (가로,세로)
 - wlen : 게임 안 무기 길이(점). 기본 110
 - rest : 무기가 쉬는 자세에서 가로선 위로 몇 도 들려 있는지. 기본 50
"""
import sys, json, os
from collections import deque
import numpy as np
from PIL import Image
from scipy import ndimage

BODY_H = 144           # 게임 안 몸 높이(점) — 원본 713칸(캐릭터 높이)을 이 크기로
SCALE = BODY_H / 713   # 원본 1024 캔버스 기준 배율
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, 'art')

def keyout(im, zero=(0.80, 0.82)):
    a = np.array(im.convert('RGB')).astype(int); h, w, _ = a.shape
    bg = np.mean([a[5,5], a[5,w-6], a[h-6,5], a[h-6,w-6]], axis=0)
    dist = np.abs(a - bg).sum(axis=2)
    cand = dist < 120
    seen = np.zeros((h, w), bool); q = deque()
    for x in range(w):
        for y in (0, h-1):
            if cand[y,x] and not seen[y,x]: seen[y,x] = True; q.append((y,x))
    for y in range(h):
        for x in (0, w-1):
            if cand[y,x] and not seen[y,x]: seen[y,x] = True; q.append((y,x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
            ny, nx = y+dy, x+dx
            if 0 <= ny < h and 0 <= nx < w and cand[ny,nx] and not seen[ny,nx]:
                seen[ny,nx] = True; q.append((ny,nx))
    al = (~seen).astype(np.uint8) * 255
    al[int(h*zero[1]):, int(w*zero[0]):] = 0                 # 우하단 반짝이 로고
    lab, n = ndimage.label(al > 0)
    if n > 1:
        sz = ndimage.sum(al > 0, lab, range(1, n+1))
        al = np.where(np.isin(lab, [i+1 for i, s in enumerate(sz) if s > sz.max()*0.02]), 255, 0).astype(np.uint8)
    al[(al > 0) & (dist < 45)] = 0                           # 배경색 그대로인 구멍(고리 안쪽 등)
    al[(a[..., 1] >= 225) & (a[..., 0] < 130) & (a[..., 2] < 130)] = 0   # 반짝이 로고 등 밝은 형광 초록
    return Image.fromarray(np.dstack([a.astype(np.uint8), al]), 'RGBA')

def shrink(rgba, size, colors):
    sm = rgba.resize(size, Image.LANCZOS)
    al = (np.array(sm.getchannel('A')) > 128).astype(np.uint8) * 255
    rgb = sm.convert('RGB').quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    return Image.fromarray(np.dstack([np.array(rgb), al]), 'RGBA')

def opt(name, default):
    if name in sys.argv:
        return sys.argv[sys.argv.index(name) + 1]
    return default

def main():
    args = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith('--') and not sys.argv[i-1].startswith('--')]
    if len(args) < 2: print(__doc__); sys.exit(1)
    gid, bodyp = args[0], args[1]
    weapp = args[2] if len(args) > 2 else None
    wlen = int(opt('--wlen', 110)); rest = float(opt('--rest', 50))
    gx, gy = [float(v) for v in opt('--grip', '0.88,0.44').split(',')]

    full = keyout(Image.open(bodyp))
    side = round(full.width * SCALE)
    bs = shrink(full, (side, side), 48)
    bb = bs.getchannel('A').getbbox(); body = bs.crop(bb)
    os.makedirs(ART, exist_ok=True)
    body.save(os.path.join(ART, gid + '_body.png'))
    ent = {'grip': [round(body.width * gx), round(body.height * gy)], 'rest': rest}
    if weapp:
        wf = keyout(Image.open(weapp), zero=(0.88, 0.72)); wf = wf.crop(wf.getchannel('A').getbbox())
        ws = shrink(wf, (wlen, max(1, round(wf.height * wlen / wf.width))), 32)
        ws.save(os.path.join(ART, gid + '_weap.png'))
        a = np.array(ws.getchannel('A')); cx = int(ws.width * 0.26)
        ys = np.where(a[:, cx] > 0)[0]
        ent['wgrip'] = [cx, int(ys.mean()) if len(ys) else ws.height // 2]
    man_p = os.path.join(ART, 'art.json')
    man = json.load(open(man_p)) if os.path.exists(man_p) else {}
    man[gid] = ent
    json.dump(man, open(man_p, 'w'), indent=1, ensure_ascii=False)
    print(gid, 'body', body.size, ent)

main()
