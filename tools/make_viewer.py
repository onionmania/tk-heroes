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
t = open('tools/viewer.tpl.html', encoding='utf8').read()
out = t.replace('/*__DATA__*/', 'const DATA = ' + json.dumps(rows, ensure_ascii=False) + ';')
open('tools/viewer.html', 'w', encoding='utf8').write(out)
print(len(rows), '명,', len(out), 'bytes')
