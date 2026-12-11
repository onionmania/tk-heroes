"""원본 그림표(1024)의 마초 투구 술 9개를 금색으로 칠해요.  python3 tools/gold_plume_raw.py 입력 출력"""
import sys; sys.path.insert(0, 'tools'); import plume
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA')
for r in range(3):
    for c in range(3):
        box = (c * 1024 // 3, r * 1024 // 3, (c + 1) * 1024 // 3, (r + 1) * 1024 // 3)
        im.paste(plume.paint(im.crop(box), 'gold'), box[:2])
im.convert('RGB').save(sys.argv[2])
