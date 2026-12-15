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
for tid, nm, tp in [('cap_S', '보병 부장', 'S'), ('cap_A', '궁병 부장', 'A'), ('cap_C', '기병 부장', 'C')]:
    if os.path.exists(f'art/{tid}_f0.png'):
        n = len([f for f in os.listdir('art') if f.startswith(tid + '_f') and f[len(tid) + 2:-4].isdigit()])
        try: sc = sizes.scale(tid, 'f')
        except Exception: sc = 1
        rows.append(dict(id=tid, name=nm, type=tp, typeName='병사', thrust=(tp == 'S'), fr=[url(f'art/{tid}_f{i}.png') for i in range(n)], sc=sc, hsc=1))
t = open('tools/viewer.tpl.html', encoding='utf8').read()
def lossy(f, q=90):
    from PIL import Image
    b = io.BytesIO(); Image.open(f).convert('RGBA').save(b, 'WEBP', quality=q, alpha_quality=100, method=4)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
FXN = [('arrow', '화살'), ('arrowrain', '화살비'), ('fireball', '불덩이'), ('fire', '불'), ('firesea', '불바다'), ('thunder', '벼락'), ('slash', '베기'), ('smash', '내려치기'), ('thrust', '찌르기'), ('hit', '맞는 충격'), ('roar', '함성'), ('chain', '사슬'), ('charm', '유혹'), ('heal', '치료'), ('buff', '힘 나는 빛'), ('guard', '방어막'), ('dust', '먼지'), ('smoke', '연기'), ('splash', '물방울'), ('wind', '바람'), ('victory', '승리 폭죽')]
PN = {'cloud': '구름', 'bush': '풀숲', 'camp': '진지', 'castle': '성', 'pond': '연못', 'rock': '바위', 'tree': '나무'}
BN = {'castle': '성 전투', 'plain': '평지', 'desert': '사막', 'mountain': '산', 'forest': '숲', 'river': '강'}
D2 = dict(fx=[dict(name=n, url=lossy(f'art/fx_{k}.png') if os.path.exists(f'art/fx_{k}.png') else '') for k, n in FXN],
          props=[], bgs=[])
import re as _re
for f in sorted(os.listdir('art')):
    m = _re.match(r'prop_([a-z]+)(\d+)\.png$', f)
    if m: D2['props'].append(dict(name=f"{PN.get(m.group(1), m.group(1))} {m.group(2)}", url=lossy('art/' + f, 92)))
    m = _re.match(r'bg_([a-z]+)\.png$', f)
    if m: D2['bgs'].append(dict(name=BN.get(m.group(1), m.group(1)), url=lossy('art/' + f, 82)))
out = t.replace('/*__DATA__*/', 'const DATA = ' + json.dumps(rows, ensure_ascii=False) + ';').replace('/*__DATA2__*/', 'const DATA2 = ' + json.dumps(D2, ensure_ascii=False) + ';')
open('tools/viewer.html', 'w', encoding='utf8').write(out)
print(len(rows), '명,', len(out), 'bytes')
