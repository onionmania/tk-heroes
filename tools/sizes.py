"""장수 크기 설정. 새 그림을 넣거나 바꾸면 EYE(눈높이)를 다시 재서 적어요.
  CLASS: 게임에서 보일 덩치. 적지 않은 장수는 보통(1.0)
  EYE: art/ 그림(서 있는 장면)에서 발바닥부터 눈까지의 픽셀. f=걷는 그림, h=말 탄 그림"""
CLASS = {}
for ids, v in (('xuchu dianwei lvbu wutugu', 1.18),                                              # 아주 큼
               ('guanyu zhangfei menghuo dongzhuo huaxiong yanliang wenchou pangde', 1.09),     # 큼
               ('caocao pangtong zhurong sunshangxiang diaochan', 0.92)):                       # 작음
    for i in ids.split(): CLASS[i] = v
BASE = dict(f=104, h=114)   # 보통 덩치의 눈높이
EYE = dict(
    guanyu=dict(f=109, h=120), liubei=dict(f=129, h=131), zhangfei=dict(f=113), zhugeliang=dict(f=103),
    zhaoyun=dict(f=117, h=125), machao=dict(f=107, h=127), fazheng=dict(f=106), jiangwei=dict(f=107),
    weiyan=dict(f=105), yanyan=dict(f=105), xuchu=dict(f=105), dianwei=dict(f=104), pangtong=dict(f=105), huangzhong=dict(f=121), lvbu=dict(f=106, h=137), caocao=dict(f=107, h=125), xiahoudun=dict(f=110), xiahouyuan=dict(f=106), zhangliao=dict(f=103, h=121), xuhuang=dict(f=109), wenchou=dict(f=118, h=139), yanliang=dict(f=106, h=123), yuanshao=dict(f=104), tianfeng=dict(f=106), gongsunzan=dict(f=107, h=119), gaoshun=dict(f=108), chengong=dict(f=112), diaochan=dict(f=112), dongzhuo=dict(f=108, h=118), huaxiong=dict(f=104, h=118), liru=dict(f=104), jiaxu=dict(f=104), lijue=dict(f=106), guosi=dict(f=106), menghuo=dict(f=112), zhurong=dict(f=104), wutugu=dict(f=108), zhangjiao=dict(f=100), zhangbao=dict(f=100), zhangliang=dict(f=102), zhanghe=dict(f=106), simayi=dict(f=104), xunyu=dict(f=104), guojia=dict(f=104), caoren=dict(f=106), liubiao=dict(f=104), wenpin=dict(f=106), caimao=dict(f=106), mateng=dict(f=106, h=118), huangzu=dict(f=106), pangde=dict(f=106, h=120), madai=dict(f=106, h=118), sunquan=dict(f=106), sunce=dict(f=106, h=118), sunjian=dict(f=106), zhouyu=dict(f=104), luxun=dict(f=104), lvmeng=dict(f=106), ganning=dict(f=104), taishici=dict(f=106), huanggai=dict(f=106), zhoutai=dict(f=106), lusu=dict(f=102), sunshangxiang=dict(f=106))

def scale(gid, t):
    e = EYE.get(gid, {}).get(t)
    if not e: print('주의: 눈높이를 아직 안 잰 그림', gid, t)
    return round(CLASS.get(gid, 1.0) * (BASE[t] / e if e else 1.0), 3)
