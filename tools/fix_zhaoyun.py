"""조운 손질: addsheet.py 로 자른 뒤 한 번 실행. 찌르기(5번) 장면의 창을 앞으로 밀어 넣어요."""
from PIL import Image
load = lambda i: Image.open(f'art/zhaoyun_f{i}.png').convert('RGBA')
P, D = 36, 45                      # 좌우 여백, 창을 앞으로 미는 거리
src = load(5); W, H = src.size
assert (W, H) == (218, 173), '이미 손질했거나 그림이 바뀌었어요'
def skin(p): r, g, b, a = p; return a and r > 150 and r - b > 45 and g - b > 15
out = Image.new('RGBA', (W + 2 * P, H))
out.paste(src, (P, 0))
clear = lambda box: out.paste((0, 0, 0, 0), (box[0] + P, box[1], box[2] + P, box[3]))
head = src.crop((167, 78, 218, 99))
for y in range(head.height):                       # 창날에서 손 색은 빼기
    for x in range(head.width):
        if skin(head.getpixel((x, y))) or (y >= 17 and x < 30): head.putpixel((x, y), (0, 0, 0, 0))
clear((172, 78, 218, 96)); clear((180, 96, 218, 106))   # 옛 창날과 옛 앞손 지우기
shaft = src.crop((44, 86, 54, 96))                 # 창대 한 토막 (배경 위의 깨끗한 부분)
for x in range(150, 167 + D, 10): out.alpha_composite(shaft.crop((0, 0, min(10, 167 + D - x), 10)), (x + P, 86))
out.alpha_composite(head, (167 + D + P, 78))
hand = src.crop((88, 83, 106, 98))                 # 앞손: 뒷손 모양을 창대 위에
out.alpha_composite(hand, (170 + P, 83))
butt = src.crop((26, 85, 42, 97))                  # 뒤로 삐져나온 창대 줄이기
clear((20, 85, 72, 97))
out.alpha_composite(butt, (70 + P, 85))
for i in range(9):
    if i == 5: continue
    c = Image.new('RGBA', (W + 2 * P, H)); c.paste(load(i), (P, 0)); c.save(f'art/zhaoyun_f{i}.png')
out.save('art/zhaoyun_f5.png'); print('조운 찌르기 손질 끝')
# 승리 장면 배에 남은 Gemini 로고 자국: 서 있는 장면의 같은 자리(배·허리띠)를 덧붙여요
v, st = load(8), load(0)
patch = st.crop((131 + P, 103, 163 + P, 118))
v.alpha_composite(patch, (129 + P, 108)); v.save('art/zhaoyun_f8.png')
