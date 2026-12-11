"""황충 손질: addsheet.py 로 자른 뒤에 한 번 실행. ① 방어 = 서 있는 자세를 낮춘 것  ② 걷기 B의 감은 눈 뜨게"""
from PIL import Image, ImageChops, ImageStat
load = lambda i: Image.open(f'art/huangzhong_f{i}.png').convert('RGBA')
st = load(0); W, H = st.size
g = Image.new('RGBA', (W, H)); cut, d = H - 9, 6        # 활이 끊기지 않게 발목 아래에서 6px 줄이고 윗몸을 내림
g.paste(st.crop((0, 0, W, cut - d)), (0, d)); g.paste(st.crop((0, cut, W, H)), (0, cut))
g.save('art/huangzhong_f6.png')
a, b = load(1), load(2)
box = (88, 34, 112, 47)                                  # 걷기 A의 투구 보석: B에서 같은 자리를 찾음
ref = a.crop(box).convert('RGB')
def diff(o):
    c = b.crop((box[0] + o[0], box[1] + o[1], box[2] + o[0], box[3] + o[1])).convert('RGB')
    return sum(ImageStat.Stat(ImageChops.difference(ref, c)).sum)
dx, dy = min(((x, y) for x in range(-25, 26) for y in range(-15, 16)), key=diff)
eye = (84, 49, 117, 60)
patch = a.crop(eye)
b.paste(patch, (eye[0] + dx, eye[1] + dy), patch)
b.save('art/huangzhong_f2.png'); print('offset', dx, dy)
