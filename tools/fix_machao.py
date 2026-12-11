"""마초 손질: addsheet.py 로 자른 뒤 한 번 실행. 찌르기(5번)의 잘린 창끝을 채우고 창을 앞으로 뻗어요."""
from PIL import Image
load = lambda i: Image.open(f'art/machao_f{i}.png').convert('RGBA')
P, D = 44, 30
st, ready = load(5), load(4)
W, H = st.size
assert (W, H) == (220, 160), '이미 손질했거나 그림이 바뀌었어요'
out = Image.new('RGBA', (W + 2 * P, H)); out.paste(st, (P, 0))
def clear(box): out.paste((0, 0, 0, 0), (box[0] + P, box[1], box[2] + P, box[3]))
clear((187, 88, W, 112))                                   # 잘린 창끝 지우기
shaft = st.crop((130, 95, 140, 101))                         # 창대
start = 187 + D
for x in range(185, start, 10): out.alpha_composite(shaft.crop((0, 0, min(10, start - x), 6)), (x + P, 95))
head = ready.crop((166, 90, 214, 114))                     # 공격 준비 장면의 온전한 창끝
bb = head.getbbox(); head = head.crop(bb)
cy = (head.height) // 2
out.alpha_composite(head, (start + P, 99 - cy))
for x in range(44, 70):                                    # 뒤로 나온 창대를 줄이고 망토로 메움
    for y in range(93, 105):
        out.putpixel((x + P, y), st.getpixel((x, 92 if y < 99 else 105)))
out.alpha_composite(st.crop((45, 93, 57, 105)), (68 + P, 93))
for i in range(9):
    if i == 5: continue
    c = Image.new('RGBA', (W + 2 * P, H)); c.paste(load(i), (P, 0)); c.save(f'art/machao_f{i}.png')
out.save('art/machao_f5.png'); print('마초 찌르기 손질 끝', head.size)
