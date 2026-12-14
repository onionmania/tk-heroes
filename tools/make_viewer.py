#!/usr/bin/env python3
"""장수 움직임 확인 페이지 만들기 → tools/viewer.html  (art/ 에 있는 장수가 모두 들어가요)"""
import io, json, os, base64
G = json.load(open('tools/generals.json', encoding='utf8'))['G']
import sys; sys.path.insert(0, 'tools'); import sizes
A = json.load(open('art/art.json', encoding='utf8'))
def url(f):
    from PIL import Image
    b = io.BytesIO(); Image.open(f).save(b, 'WEBP', lossless=True, quality=100, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
T = {'S': '보병', 'C': '기병', 'A': '궁병', 'M': '책사'}
rows = []
for gid in G:   # data.js 순서(나라별)대로
    e = A.get(gid)
    if not e or not e.get('frames'): continue
    g = G[gid]
    r = dict(id=gid, name=g['name'], type=g['type'], typeName=T[g['type']], thrust=g['look'].get('weapon') in ('spear', 'snake', 'halberd'), fr=[url(f'art/{gid}_f{i}.png') for i in range(e['frames'])])
    if e.get('hframes'): r['hr'] = [url(f'art/{gid}_h{i}.png') for i in range(e['hframes'])]
    r['sc'] = sizes.scale(gid, 'f'); r['hsc'] = sizes.scale(gid, 'h') if r.get('hr') else 1
    rows.append(r)
# 병사 그림(꼬마 보병 등)도 같이 보여요
for tid, nm, tp in [('troop_S', '꼬마 보병', 'S'), ('troop_A', '꼬마 궁병', 'A'), ('troop_C', '꼬마 기병', 'C'), ('troop_M', '꼬마 깃발병', 'M')]:
    if os.path.exists(f'art/{tid}_f0.png'):
        n = len([f for f in os.listdir('art') if f.startswith(tid + '_f') and f[len(tid) + 2:-4].isdigit()])
        try: sc = sizes.scale(tid, 'f')
        except Exception: sc = 1
        rows.append(dict(id=tid, name=nm, type=tp, typeName='병사', thrust=(tp == 'S'), fr=[url(f'art/{tid}_f{i}.png') for i in range(n)], sc=sc, hsc=1))
t = open('tools/viewer.tpl.html', encoding='utf8').read()
out = t.replace('/*__DATA__*/', 'const DATA = ' + json.dumps(rows, ensure_ascii=False) + ';')
open('tools/viewer.html', 'w', encoding='utf8').write(out)
print(len(rows), '명,', len(out), 'bytes')
