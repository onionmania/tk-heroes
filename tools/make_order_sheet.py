#!/usr/bin/env python3
"""스프라이트 주문서·진행표 페이지 만들기 → tools/order_sheet.html  (먼저: node tools/dump.js)"""
import json, os
D = json.load(open('tools/generals.json')); G = D['G']; F = D['F']

EN = dict(liubei='Liu Bei',guanyu='Guan Yu',zhangfei='Zhang Fei',zhaoyun='Zhao Yun',zhugeliang='Zhuge Liang',machao='Ma Chao',huangzhong='Huang Zhong',pangtong='Pang Tong',weiyan='Wei Yan',jiangwei='Jiang Wei',fazheng='Fa Zheng',yanyan='Yan Yan',caocao='Cao Cao',xiahoudun='Xiahou Dun',xiahouyuan='Xiahou Yuan',xuchu='Xu Chu',dianwei='Dian Wei',zhangliao='Zhang Liao',xuhuang='Xu Huang',zhanghe='Zhang He',simayi='Sima Yi',xunyu='Xun Yu',guojia='Guo Jia',caoren='Cao Ren',sunquan='Sun Quan',sunce='Sun Ce',sunjian='Sun Jian',zhouyu='Zhou Yu',luxun='Lu Xun',lvmeng='Lu Meng',ganning='Gan Ning',taishici='Taishi Ci',huanggai='Huang Gai',zhoutai='Zhou Tai',lusu='Lu Su',sunshangxiang='Sun Shangxiang',lvbu='Lu Bu',gaoshun='Gao Shun',chengong='Chen Gong',diaochan='Diao Chan',dongzhuo='Dong Zhuo',huaxiong='Hua Xiong',liru='Li Ru',lijue='Li Jue',guosi='Guo Si',jiaxu='Jia Xu',yuanshao='Yuan Shao',yanliang='Yan Liang',wenchou='Wen Chou',tianfeng='Tian Feng',gongsunzan='Gongsun Zan',liubiao='Liu Biao',caimao='Cai Mao',wenpin='Wen Pin',huangzu='Huang Zu',mateng='Ma Teng',pangde='Pang De',madai='Ma Dai',menghuo='Meng Huo',zhurong='Zhu Rong',wutugu='Wutugu',zhangjiao='Zhang Jiao',zhangbao='Zhang Bao',zhangliang='Zhang Liang')

PAL = {'white':(244,244,244),'silver':(207,216,227),'light gray':(180,190,200),'gray':(130,130,145),'dark gray':(70,70,85),'black':(35,30,40),
 'red':(205,55,50),'dark red':(140,40,35),'orange':(224,123,40),'brown':(140,95,55),'tan':(232,210,160),'gold':(242,193,78),'yellow':(232,207,58),
 'green':(47,158,82),'dark green':(40,100,65),'teal':(42,165,160),'light blue':(143,184,232),'blue':(47,95,196),'navy blue':(39,53,122),
 'purple':(110,75,184),'dark purple':(60,45,95),'pink':(242,154,192),'rose':(232,80,106),'sky blue':(90,167,216)}
def cname(h):
    h = h.lstrip('#'); c = (int(h[0:2],16), int(h[2:4],16), int(h[4:6],16))
    return min(PAL, key=lambda k: sum((a-b)**2 for a, b in zip(PAL[k], c)))

HAT = dict(lord="an ornate lord's crown with hanging beads", turban="a cloth turban headband", topknot="hair tied in a topknot with a headband",
 helm="a metal helmet", helmHorn="a horned metal helmet", hat="a tall official's cap", scholar="a soft scholar's cap with trailing ribbons",
 hood="a hooded cap", lady="an elegant hairstyle with hair ornaments", pheasant="a helmet with two very long pheasant tail feathers",
 fur="a fur hat", cloth="a cloth head wrap", bandana="a bandana", tribal="a tribal feather headdress")
HATOVR = dict(liubei='a simple bold GOLDEN hair crown: a small gold crown on his topknot with one green jade gem in front and two short green ribbons hanging behind, drawn big and clear with a thick dark outline (absolutely NOT a flat board crown with hanging bead strings)', yuanshao='a tall golden-yellow metal helmet with a large flowing red plume on top (a proud warlord helmet; absolutely NOT a flat crown with hanging beads)')
BEARD = dict(long="a long black beard down to the chest", short="a short trimmed beard", goatee="a thin goatee", mustache="a long mustache", bushy="a thick bushy beard")
WEAP = dict(glaive="a long glaive (long pole with a broad curved blade)", halberd="a long halberd (pole with a crescent side blade)", spear="a long spear",
 axe="a big battle axe", bow="a bow", fan="a white feather fan", scroll="a bamboo scroll", staff="a wooden staff", sword="a straight sword",
 rod="an iron rod", club="a huge spiked club", dagger="a pair of short daggers", mace="a giant spiked mace",
 snake="a serpent spear (long spear with a wavy snake-like blade)", twin="a pair of double swords", twinhalberd="a pair of short halberds")
SPECIAL = dict(
 guanyu=("the Green Dragon Crescent Blade", "the Green Dragon Crescent Blade: a very long pole weapon with a broad curved blade engraved with a dragon on a long wooden shaft, total length about 1.3 times the character's height"),
 lvbu=("the Fangtian Huaji halberd", "the Fangtian Huaji (Sky Piercer) halberd, drawn in its famous classic shape: a long straight pole topped with a single long straight spear blade pointing forward, and TWO crescent-moon blades, one on EACH side of that central spear blade, curving outward and back like a pair of crescent moons, so the head looks like a spear with two crescent-shaped wings (a symmetrical trident-like halberd head). The wings are crescent MOON shaped, not a single curved cleaver. Optionally a small red tassel under the head"),
 zhangfei=("the Serpent Spear", "the Serpent Spear: a long spear with a wavy snake-like blade"))


# 얼굴 차별점: 장수마다 다르게 (나이·얼굴형·머리·표정·눈에 띄는 물건)
FACE = dict(
 liubei='a kind, gentle, trustworthy face of a man in his mid-30s, calm warm smile (NOT angry, not frowning), soft friendly eyes, big earlobes, a short neat black mustache and a small chin beard',
 guanyu='a reddish face, long narrow eyes, dignified calm look',
 zhangfei='a round face, huge round glaring eyes, wide shouting mouth, bristling tiger whiskers',
 zhaoyun='a young handsome clean-shaven face, bright friendly confident smile, with a long flowing PURE WHITE helmet plume (the plume is white, NOT black, NOT blue; no black ponytail, black hair stays hidden inside the helmet)',
 machao='a young proud fierce face with thick dark eyebrows and slightly tanned skin, wearing a silver LION-HEAD helmet (a lion face on the forehead with a GOLDEN YELLOW mane-like plume, NOT white)',
 huangzhong='a very old man: wrinkles, bushy white eyebrows, long white beard, but a fierce grin',
 pangtong='a funny ugly face: big round nose, thick bushy eyebrows, scruffy short beard, small squinting eyes, cheerful crooked grin',
 weiyan='a dark rugged face, wild glaring eyes, thick black eyebrows, square jaw, menacing grin',
 jiangwei='a young serious thoughtful face, sharp narrow eyes, thin neat mustache, NO helmet: black hair in a topknot with a long teal headband',
 fazheng='a thin sharp face with high cheekbones, narrow sly eyes, thin long drooping mustache',
 yanyan='an old stern face, gray hair and gray beard, deep frown',
 caocao='a lean, clever, mature face of a man in his mid-40s, looking a little OLDER than Liu Bei: sharp narrow eyes with faint age lines, a thin mustache and a short pointed goatee, confident smirk. IMPORTANT proportions: the head must NOT be oversized or baby-like; keep a normal chibi head, the same head size as Liu Bei and the other generals, and keep the flat ceremonial hat with hanging beads SMALL and low so the head plus hat is not taller than a normal helmet would be',
 xiahoudun='a black eye patch over his left eye, angry fierce face',
 xiahouyuan='a lean face, narrow eagle-like eyes, short beard, quick alert look',
 xuchu='a huge chubby man with a round bald head and a tiny topknot, sleepy happy face',
 dianwei='a huge man with a square jaw, thick bushy beard, furious face',
 zhangliao='a stern disciplined face, strong jaw, neat short beard, brave calm eyes',
 xuhuang='a square serious face, short beard, heavy eyebrows',
 zhanghe='an elegant handsome clean-shaven face, graceful slightly vain smile',
 simayi='a long narrow pale face, crafty thin eyes, sly smile, thin mustache and goatee',
 xunyu='a gentle refined face, calm soft eyes, clean-shaven, slight polite smile',
 guojia='a young pale face, playful smirk, messy hair, slightly sleepy eyes',
 caoren='a sturdy round face, short beard, determined tight mouth',
 sunquan='a square jaw, a reddish-purple beard and blue-green eyes',
 sunce='a young energetic face, big confident grin, sharp eyebrows, tanned skin',
 sunjian='a strong middle-aged face, short beard, bold look, red head cloth',
 zhouyu='a very handsome young face, long flowing hair, elegant calm smile',
 luxun='a very young boyish face, big bright eyes, clean-shaven',
 lvmeng='a rough tough face, thick mustache, determined eyes',
 ganning='a cheeky tanned pirate face, wild spiky hair under a bandana, mischievous grin',
 taishici='an honest strong face, short beard, steady eyes',
 huanggai='an old tough face, gray bushy beard, gruff look',
 zhoutai='a stoic face covered with many small scars',
 lusu='a kind chubby round face, mustache, gentle smile',
 sunshangxiang='a young woman, bright energetic smile, long ponytail',
 lvbu='a handsome fierce face, sharp arrogant eyes, cocky smirk',
 gaoshun='a grim silent face, mouth closed tight, cold eyes',
 chengong='a thin worried face, goatee, furrowed brow',
 diaochan='a beautiful young woman, gentle eyes',
 dongzhuo='a very fat face with double chin, greedy grin, huge belly',
 huaxiong='a huge brutal man with a wide nasty grin',
 liru='a sly face with narrow scheming eyes and mustache',
 lijue='a rough scarred face with a bushy black beard and a snarling grin',
 guosi='a hot-tempered sharp-eyed face with a short stubble beard and a scowl',
 jiaxu='an old calm face with half-closed eyes and goatee',
 yuanshao='a broad, round, dignified and arrogant noble face of a rich aristocrat in his 40s, chin raised, a long flowing black beard that reaches the chest (NOT a short goatee), thick eyebrows, haughty half-lidded eyes. IMPORTANT: he must look clearly DIFFERENT from Cao Cao and Liu Bei: no hanging-bead crown, a broad heavy build, wide rounded shoulders',
 yanliang='a fierce reddish face, short beard, scowl',
 wenchou='a beast-like ugly face, wild bushy beard, roaring mouth',
 tianfeng='a stern old advisor face, goatee, frown',
 gongsunzan='a proud middle-aged face, mustache, chin up',
 liubiao='an old gentle lord face, white-streaked goatee',
 caimao='a shifty face, mustache, sideways glance',
 wenpin='a calm reliable clean-shaven face',
 huangzu='a grumpy face, short beard, frown',
 mateng='a tough middle-aged face, beard, weathered skin',
 pangde='a brave stern face, short beard, determined',
 madai='a young cheerful face, clean-shaven',
 menghuo='a big wild face, messy hair, tribal face paint, loud laugh',
 zhurong='a tribal woman warrior, fierce smile',
 wutugu='a giant with strange scaly skin-like rattan armor and a blank stare',
 zhangjiao='an old mystic, long beard, glowing eerie eyes',
 zhangbao='a middle-aged mystic, goatee, sneaky eyes',
 zhangliang='a stocky man, short beard, angry eyes',
)
NOHAT = {'machao', 'jiangwei'}


# 책사 옷차림 차별점: 모자·옷·소품을 장수마다 다르게 (이 글이 원래 옷 설명을 대신해요)
COSTUME = dict(
 zhugeliang='a white robe with light blue trim and wide sleeves, a tall white scholar cap (guan) with a blue band and trailing ribbons',
 pangtong='NO tall cap: messy black hair tied up with a plain brown cloth strip, a shabby patched dark purple robe with a rope belt, a small wine gourd hanging at the waist',
 fazheng='a black official cap with two stiff flat wings sticking out to the left and right, a dark green high-collared court robe with a black sash',
 simayi='a tall black lacquered cap with a pointed top, a black-and-dark-purple robe with silver cloud patterns and a high stiff collar, a black feather fan',
 xunyu='a small jade hair crown on a neat topknot (no tall cap), an elegant light blue robe with long white inner sleeves, an orchid flower pinned at the chest',
 guojia='NO hat: long hair loosely tied with a few loose strands, a loose sky-blue robe worn a little open, a red wine gourd on a cord',
 zhouyu='NO hat: long black hair with a red ribbon, a white robe with red and gold trim, a red cape',
 luxun='a small red cap with a golden pin, a short red-orange robe with gold trim, a white scarf, a sword at the belt',
 lusu='a round soft black cap, a wide orange-brown robe with a big belly sash, a wooden abacus at the waist',
 chengong='a plain gray square cap, a simple gray-brown robe with a dark belt',
 liru='a dark purple hood pulled low, a black cloak over a purple robe',
 jiaxu='a gray hood, a plain gray robe with a long knotted rope belt, a bent wooden walking stick',
 tianfeng='a beige official cap with a flat board on top, a cream robe with brown trim',
 zhangjiao='a yellow turban, a long yellow Taoist robe covered with red paper talismans',
 zhangbao='a yellow headband, a black robe with yellow trim and a hanging bell',
)

def describe(gid, g):
    if gid in COSTUME:
        L = g['look']; extra = []
        if L.get('beard') and gid not in ('pangtong',): extra.append(BEARD[L['beard']] + (' (white)' if L.get('beardC') == '#eeeeee' else ''))
        return COSTUME[gid] + (', ' + ', '.join(extra) if extra else '') + '. Outfit, hat and colors must be clearly different from other strategists (especially not Zhuge Liang\'s tall white scholar cap)' * (gid != 'zhugeliang')
    L = g['look']; p = []
    if gid == 'zhaoyun': L = dict(L, plume='#ffffff')   # 조운의 투구 술은 흰색
    if L.get('body') == 'big': p.append('a very big, burly body')
    if L.get('body') == 'robe': p.append('wearing a long flowing robe')
    p.append(f"{cname(L['main'])} main clothes/armor with {cname(L['sub'])} trim")
    if L.get('cape'): p.append(f"a {cname(L['cape'])} cape")
    if L.get('hat') in HAT and gid not in NOHAT:
        hc = f" in {cname(L['hatC'])}" if L.get('hatC') else ''
        pl = f", with a {cname(L['plume'])} plume" if L.get('plume') else ''
        hat_txt = HATOVR.get(gid) or HAT[L['hat']]
        p.append(f"wearing {hat_txt}{hc}{pl}")
    if gid == 'yuanshao': L = dict(L, beard='long')
    if L.get('beard'): p.append(BEARD[L['beard']] + (' (white)' if L.get('beardC') == '#eeeeee' else ''))
    if L.get('hair') in ('#e8e8e8', '#b8b8b8'): p.append('gray-white hair')
    if L.get('patch'): p.append('an eye patch over one eye')
    if L.get('scar'): p.append('a scar on the face')
    if L.get('paint'): p.append('tribal face paint')
    if L.get('bells'): p.append('small bells hanging on the belt')
    if L.get('bigEar'): p.append('big earlobes')
    if L.get('brow') == 'angry': p.append('fierce angry eyebrows')
    if gid in ('sunshangxiang', 'zhurong'): p.append('a young woman warrior')
    if gid == 'diaochan': p.append('a beautiful young woman')
    return ', '.join(p)

import sys; sys.path.insert(0, 'tools'); import sizes
def build_text(gid):   # 덩치를 그림에도 반영 (tools/sizes.py)
    c = sizes.CLASS.get(gid, 1.0)
    if c >= 1.15: return ' Body type: a HUGE giant of a man, very wide shoulders, thick arms, massive burly torso.'
    if c > 1: return ' Body type: tall and powerfully built, broad shoulders.'
    if c < 1: return ' Body type: noticeably small and slender.'
    return ''

HORSE_CAP = ['guanyu','lvbu','zhaoyun','machao','liubei','caocao','sunce','gongsunzan','zhangliao','pangde','mateng','madai','dongzhuo','wenchou','yanliang','huaxiong']
HORSE = dict(guanyu='a big red horse (the Red Hare)', lvbu='a big red horse (the Red Hare)', zhaoyun='a white horse', liubei='a white horse with a white blaze on its forehead', caocao='a dark brown horse')

TEST = None   # 몇 명만 시험할 때는 ['guanyu'] 처럼 적어요
REDO = {'liubei', 'zhaoyun', 'machao', 'jiangwei', 'pangtong', 'fazheng', 'caocao', 'yuanshao', 'xunyu', 'chengong', 'sunce', 'zhouyu', 'luxun', 'ganning', 'lusu', 'caimao', 'huangzu', 'madai'}   # 얼굴을 새로 잡을 장수 (자기 옛 그림을 기준으로 쓰지 않음)

def style_of(g):
    wk = g['look'].get('weapon', 'none')
    if g['type'] == 'M' or wk in ('fan', 'staff', 'scroll', 'none'): return 'cast'
    return {'bow': 'bow', 'dagger': 'throw', 'twin': 'twin', 'twinhalberd': 'twin', 'spear': 'thrust', 'snake': 'thrust', 'halberd': 'thrust'}.get(wk, 'slash')
STYLE_KO = dict(slash='베기', thrust='찌르기', twin='쌍무기', bow='활', throw='던지기', cast='책략')

def moves(g, w):
    """(공격 준비, 공격 순간, 방어)"""
    return {
     'slash': (f"ATTACK WIND-UP for a CHOP: gripping {w} with BOTH hands, both hands clearly visible on the shaft, arms raised in front of the face. The shaft passes IN FRONT of the face and partly covers it (weapon in the foreground layer, NEVER behind the head or back), the blade or head of the weapon pointing backward, weight on the back leg",
               f"ATTACK STRIKE: a powerful downward diagonal CHOP, body lunged forward, front knee bent, {w} swung down in front with the blade low and forward",
               f"DEFENDING: {w} held diagonally across the front of the body as a shield, knees bent, head slightly lowered"),
     'thrust': (f"ATTACK WIND-UP for a STAB (coiled back): {w} perfectly HORIZONTAL at waist height, both hands LOW at the WAIST (not at chest height) and pulled far BACK behind the hip, most of the shaft sticking out BEHIND the body and the tip only a little in front of the chest, torso leaning BACK, weight on the bent back leg. Do NOT raise it overhead",
                f"ATTACK STRIKE (the longest, fully extended STAB): THRUST {w} STRAIGHT FORWARD as far as it can go, perfectly HORIZONTAL. The front arm is stretched completely straight with the elbow locked, reaching far ahead of the face. The weapon has SLID FORWARD: its butt end is now right at the character's body, NOTHING of the shaft sticks out behind the back, and the whole length of the weapon is IN FRONT of the character, the tip far to the right. Torso leaning far FORWARD, front leg deeply bent, back leg stretched straight. This is a stab, NOT a swing and NOT holding the spear across the chest. Cell (6) must look completely different from cell (5): in (5) the weapon is mostly BEHIND the body, in (6) it is entirely IN FRONT",
                f"DEFENDING: {w} held diagonally, pointing UP across the front of the body with both hands, knees bent, head slightly lowered"),
     'twin': ("ATTACK WIND-UP: both arms opened wide, one weapon raised in each hand",
              "ATTACK STRIKE: body lunged forward, both weapons slashing forward so that they cross in an X shape",
              "DEFENDING: both weapons crossed in front of the face and chest, knees bent"),
     'bow': ("ATTACK WIND-UP: bow arm extended forward, bowstring drawn back to the cheek with an arrow, aiming forward",
             "ATTACK STRIKE: the arrow has just left the bow (no arrow drawn), string hand opened behind the ear, bow arm still extended",
             "DEFENDING, NOT shooting: NO arrow, bowstring NOT touched, the bow held VERTICAL close against the front of the body like a shield, the empty hand raised as a fist beside the face, both knees deeply bent in a low crouch, head lowered. Must look completely different from cells (5) and (6)"),
     'throw': (f"ATTACK WIND-UP: throwing arm pulled far back behind the head holding one of {w}, other arm pointing forward",
               "ATTACK STRIKE: arm whipped forward after throwing, hand open and empty, body leaning forward",
               f"DEFENDING: {w} crossed in front of the body, crouching"),
     'cast': (f"SPELL CHARGING: standing firmly, {w} held upright close in front of the chest, the other hand raised with two fingers extended, eyes focused. NOT raising it like a weapon",
              f"SPELL RELEASE: one arm stretched straight forward at shoulder height {'holding ' + w + ' pointed forward' if w != 'bare hands' else 'with an open palm'}, sleeve flowing back, mouth open. NOT hitting or swinging",
              f"DEFENDING: {w} held in front of the face as a guard, body leaning slightly back"),
    }[style_of(g)]

def prompts(gid, g, mounted=False):
    L = g['look']; en = EN[gid]; role = {'S':'infantry general','C':'cavalry general','A':'archer general','M':'strategist'}[g['type']]
    wk = L.get('weapon', 'none'); wname = SPECIAL.get(gid, (WEAP.get(wk, ''),))[0]
    w = wname or 'bare hands'
    hname = HORSE.get(gid) or (f"a {cname(L['horse'])} horse" if L.get('horse') else 'a brown horse')
    own = gid not in REDO and os.path.exists(f"raw/{gid}_{'horse' if mounted else 'sheet'}.png")
    if mounted:   # 말 탄 그림은 늘 '완성한 걷는 그림표'를 이어받아요
        ref = ("The attached image is the finished ON-FOOT sprite sheet of this exact character, and it is already approved. Continue it as faithfully as possible: "
               "copy EXACTLY the same face, facial hair, hat or helmet, armor, cape, colors, weapon design and length, chibi proportions, head size, outline thickness, shading and pixel size. "
               "It must look like the same artist drew both sheets. The ONLY change is that the character is now riding a horse. "
               "For attack wind-up, attack strike, defending, getting hit and victory, keep the same upper-body gesture, weapon angle and facial expression "
               "as the matching cell of the attached sheet, adapted to sitting in the saddle. Do not copy its leg poses or any sparkle logo.")
    elif own:
        ref = ("The attached image shows the SAME character. Keep the face, hair, hat, outfit, colors, weapon" + (", horse" if mounted else "") + " and pixel art style exactly the same. "
               "Do NOT copy its poses, its layout or any swoosh effects or sparkle logo: draw the new 9 poses described below.")
    else:
        ref = ("Use the attached reference image ONLY for the pixel art style and body proportions: do NOT copy its face, beard, hairstyle, helmet, armor, weapon, colors or poses. "
               f"This character's face must be clearly recognizable and different from other generals: {FACE.get(gid, '')}.")
    if gid == 'lvbu' and not mounted:
        ref += (" A SECOND attached image shows the exact weapon: copy the Fangtian Huaji from that second image faithfully, in pixel art form: a long dark-red pole, a straight silver spear blade at the tip, "
                "just behind the blade a silver collar with a red tassel tuft, and TWO silver crescent moons, one above and one below the shaft (mirror images, joined to the collar by short bars), as in the picture. "
                "Draw the two crescents LARGE and clearly visible in EVERY pose; never replace them with a single curved glaive blade.")
    ride = f"The character is riding {hname}; horse and rider are drawn together as one sprite in every pose." if mounted else "The character is on foot (no horse)."
    ready, strike, guard = moves(g, w)
    twin = style_of(g) == 'twin'
    if mounted:
        walk = ["HORSE WALK A: the horse stepping, the front leg NEARER to the viewer lifted and bent forward, rider calm",
                "HORSE WALK B: all four legs close to straight under the body, horse and rider very slightly higher",
                "HORSE WALK C: the OTHER front leg (FARTHER from the viewer) lifted and bent forward, rider calm"]
        stand = f"STANDING: the horse standing still with four hooves on the ground, rider holding {w}"
        ready += "; the horse gathering to charge with BOTH FRONT LEGS LIFTED off the ground"
        strike += "; the horse braced with ALL FOUR HOOVES firmly planted ON THE GROUND (no lifted legs)"
        hurt = "GETTING HIT: rider flinching backwards with eyes shut, the horse tossing its head back"
        cheer = f"VICTORY: the horse rearing up on its hind legs, rider holding {w} low at the side and pumping one fist, eyes OPEN, a big happy laughing smile; the horse rears only slightly"
    else:
        walk = ["WALK A: the leg NEARER to the viewer stepped far FORWARD, the other leg stretched back, both feet near the ground",
                "WALK B (passing pose): body upright and very slightly higher, standing on one straight leg, the other knee bent and lifted, feet close together",
                "WALK C: the legs SWAPPED compared with WALK A. The leg that was in front in (1) is now behind. The front leg is now the far leg: draw it darker and partly hidden behind the other leg. (3) must NOT look the same as (1)"]
        stand = f"STANDING: relaxed ready stance, holding {w}"
        hurt = f"GETTING HIT: flinching backwards, eyes shut, teeth clenched, {w} lowered"
        cheer = f"VICTORY: both feet on the ground (NOT jumping), {'holding ' + w + ' upright at the side and ' if wname else ''}pumping one fist at face height, eyes OPEN, a big happy laughing smile"
    walk = [x + (f', carrying {w}' if wname else '') for x in walk]
    if mounted:   # 말 위에서는 다리 동작 대신 몸 기울이기
        for old, new in ((', weight on the back leg', ', leaning back in the saddle'), ('body lunged forward, front knee bent, ', 'rider leaning far forward, '),
                         ('deep forward lunge', 'rider leaning far forward'), ('weight on the bent back leg', 'sitting back in the saddle'),\
                         ('front leg deeply bent, back leg stretched straight', 'rising forward from the saddle'), ('knees bent, ', '')):
            ready, strike, guard = (x.replace(old, new) for x in (ready, strike, guard))
    if not wname:
        stand = "STANDING: relaxed ready stance with empty hands"
        ready = "SPELL CHARGING: standing firmly, both hands held together close in front of the chest, eyes focused"
        guard = "DEFENDING: both arms crossed in front of the face, body leaning slightly back"
        hurt = "GETTING HIT: flinching backwards, eyes shut, teeth clenched"
    if mounted and style_of(g) in ('slash', 'thrust'):
        both = '. The rider lets go of the reins: BOTH hands hold the weapon, drawn in front of the rider and horse, never one-handed'
        ready, strike = ready + both, strike + both
    if twin:
        cheer = ("VICTORY HURRAY: BOTH arms raised high above the head in a joyful hurray (banzai) pose, holding exactly ONE weapon in EACH hand (never two weapons in one hand, no empty fist), "
                 "eyes OPEN, a big happy laughing smile (NOT angry, NOT shouting, eyes NOT closed). Draw the weapons short enough to stay inside the cell" + ("; the horse rears only slightly" if mounted else ", both feet on the ground"))
    # 공격할 때는 힘주는 표정
    if style_of(g) == 'cast':
        ready += '. Face: intense concentration, eyebrows frowning, mouth closed tight, eyes OPEN, NOT smiling'
        strike += '. Face: fierce frown, shouting with effort, eyes OPEN, NOT smiling'
    else:
        ready += '. Face: straining with effort, eyebrows deeply frowned, teeth clenched, eyes OPEN, NOT smiling'
        strike += '. Face: fierce grimace of effort, deep frown, teeth gritted in a battle shout, eyes OPEN, NOT smiling'
    if style_of(g) == 'slash' and any(k in w.lower() for k in ('sword', 'saber', 'sabre')):   # 칼은 '자루'를 잡아요
        ready = ready.replace('on the shaft', 'on the sword handle (hilt)').replace('The shaft passes', 'The sword passes').replace('the blade or head of the weapon', 'the blade')
    guard += '. Face: bracing hard, teeth clenched, eyebrows deeply frowned, eyes OPEN, NOT smiling'   # 방어할 때 이 악문 표정
    p = walk + [stand, ready, strike, guard, hurt, cheer]
    rows_ = ''.join(f"\nRow {r + 1}:\n" + ''.join(f"({r * 3 + i + 1}) {p[r * 3 + i]}.\n" for i in range(3)) for r in range(3))
    return ("Create a retro 16-bit pixel art sprite sheet showing ONE character in 9 different poses.\n"
        "MOST IMPORTANT RULE: the 9 sprites must NEVER, EVER overlap or touch each other. Leave very generous empty space between all of them. "
        "Draw the sprites SMALL: it is much better to be too small with big gaps than large and crowded.\n"
        "Style: chibi, about 3.5 heads tall, side view facing RIGHT, strong dark outline, flat colors with 2-3 shading tones, crisp pixel edges, limited palette, no anti-aliasing, no gradients, no blur.\n"
        f"Character: {en} ({g['name']}), Three Kingdoms {role}. {describe(gid, g)}.{build_text(gid)} {ride} " + (f"Weapon: {wname}." if wname else "No weapon.") + "\n"
        + ref + "\n"
        "LAYOUT: a SQUARE 1:1 image with a GRID of exactly 3 columns and 3 rows (9 equal cells, invisible grid lines). Exactly one pose per cell, centered. "
        "Each sprite INCLUDING its weapon, cape and horse fits inside the middle 70% of its cell, both in width and height. "
        "Between neighboring sprites there is a clear band of pure green at least as wide as the character's head, horizontally AND vertically. "
        "If a weapon is too long to fit, draw the weapon SHORTER.\n"
        "Keep the BOTTOM-RIGHT corner of the image completely empty green (about the last 15% of width and height): draw sprite (9) shifted up and to the left inside its cell. Do not add any logo or watermark.\n"
        "CONSISTENCY: the same character in all 9 cells with the same face, outfit, size and head size; always facing right; feet on the same baseline within each row. Eyes OPEN in every pose except GETTING HIT. Hands drawn simply and naturally, gripping the handle.\n"
        "NO TEXT: do NOT write any words, letters, numbers or labels anywhere in the image (no captions under the poses).\n"
        "NO EFFECTS: no fire, no magic glow, no sparkles, no slash trails, no swoosh lines, no motion lines, no dust, no shadows on the ground.\n"
        "Background: solid pure green (#00FF00). No text, no numbers, no labels, no borders.\n"
        + rows_)

order = ['shu','wei','wu','lvbu','dong','yuan','gong','biao','ma','meng','huang']
rows = []
A = json.load(open('art/art.json', encoding='utf8'))
for gid, g in G.items():
    if TEST and gid not in TEST: continue
    e = A.get(gid, {}); w9, h9 = e.get('frames') == 9, e.get('hframes') == 9   # 새 9장면 그림만 완료로 쳐요
    items = [dict(k='b', label='걷는 그림표' if gid in HORSE_CAP else '그림표', file=gid + '_sheet.png', prompt=prompts(gid, g), done=w9)]
    if gid in HORSE_CAP:
        items.append(dict(k='h', label='말 탄 그림표', file=gid + '_horse.png', prompt=prompts(gid, g, True), done=h9))
    for it in items:
        it['ref'] = gid + '_sheet.png' if it['k'] == 'h' else it['file'] if gid not in REDO and os.path.exists('raw/' + it['file']) else ''
    style_note = '' if any(it['ref'] for it in items if it['k'] == 'b') else '걷는 그림표에는 guanyu_sheet.png (그림체만 참고) · '
    note = '첨부할 기준 그림: ' + style_note + ', '.join(f"{it['label']}에는 {'마음에 든 걷는 그림 ' if it['k'] == 'h' else '예전 '}{it['ref']}" for it in items if it['ref'])
    if gid == 'lvbu': note += ' · 걷는 그림표에는 방천화극 그림도 같이 첨부(2장)'
    if gid == 'liubei': note = '★ 다시 만들기: 새 금관·순한 얼굴로 걷는 그림표부터 새로 만들고, 그 그림을 첨부해 말 탄 그림표도 다시 · ' + note
    if e.get('frames') and not w9: note += ' · 게임에는 아직 옛 6장 그림이 들어 있어요'
    note = note.replace(' · ·', ' ·').rstrip(' ·')
    rows.append(dict(id=gid, name=g['name'], en=EN[gid], f=g['f'], type={'S':'보병','C':'기병','A':'궁병','M':'책사'}[g['type']] + ' · ' + STYLE_KO[style_of(g)], desc=g['desc'], items=items, note=note, horse=gid in HORSE_CAP, ingame=w9 or h9))

# ── 전장 꾸미기 (배경·장애물·성) ──
STYLE = ("in the same retro 16-bit pixel art style as the attached reference image: strong dark outlines, flat colors with 2-3 shading tones, "
         "crisp pixel edges, limited palette, no anti-aliasing, no gradients, no blur. Bright, cheerful colors for a children's game.")
def bgp(desc):
    return ("Create a retro 16-bit pixel art BATTLE BACKGROUND for a Three Kingdoms (ancient China) strategy game, " + STYLE + "\n"
            "Wide 16:9 landscape image. Camera: side view looking slightly down at a flat battlefield.\n"
            "Top 18% of the image: sky with a few pixel clouds and " + desc[0] + " on the horizon.\n"
            "Bottom 82%: one wide, flat, open " + desc[1] + " field, evenly lit, with only tiny subtle texture (small grass tufts, little pebbles). "
            "The field must stay EMPTY: no trees, rocks, buildings, castles, tents, people, horses, animals, roads crossing it, text or UI in the field, "
            "because game pieces will be placed on top of it. No border, no frame.")
SCN = [
 ('bg_plain', '들판 배경', 'Plains', '넓은 초록 들판. 가장 많이 나와요.', bgp(('distant blue mountains', 'green grassland'))),
 ('bg_desert', '사막 배경', 'Desert', '모래 땅. 서쪽 성들에서 나와요.', bgp(('distant orange rocky mesas', 'dry sandy yellow ground'))),
 ('bg_mountain', '산 배경', 'Mountain', '높은 산 아래 바위 많은 풀밭.', bgp(('tall gray rocky mountains with snowy tops', 'rocky green grass plateau'))),
 ('bg_forest', '숲 배경', 'Forest', '진한 초록 숲 앞의 풀밭.', bgp(('a dense dark green forest line (trees only on the horizon)', 'deep green grass'))),
 ('bg_river', '강 배경', 'River', '뒤쪽에 강이 흐르는 풀밭.', bgp(('a calm blue river running left to right just behind the field, with far hills', 'fresh green grass'))),
 ('bg_castle', '성 전투 배경', 'Castle assault', '적 성의 성벽이 뒤쪽에 쭉 이어지고 오른쪽 가장자리를 따라 내려와요. 왼쪽에는 우리 쪽 나무 울타리. 성을 지킬 때는 게임이 좌우를 뒤집어 써요.',
  "Create a retro 16-bit pixel art BATTLE BACKGROUND for a Three Kingdoms (ancient China) strategy game, " + STYLE + "\n"
  "Wide 16:9 landscape image, the SAME camera, sky, horizon height and grass field as the attached reference background (use the attached image as the layout reference).\n"
  "Top 18%: sky with a few pixel clouds. Right on the horizon, a long ancient Chinese gray-brick city wall with battlements and small flags runs across the WHOLE width of the picture; at the RIGHT end stands a two-story gate tower with red pillars and a dark curved tile roof and a big red gate facing the field. "
  "At the right corner the wall turns and continues toward the viewer along the RIGHT edge of the picture as a narrow strip seen from above. "
  "Along the LEFT edge of the picture, a pointed wooden log palisade fence runs from the horizon down to the bottom as a narrow strip. "
  "The big middle area (the bottom 80%) is one wide, flat, open green grass field, evenly lit, only tiny texture. The field must stay EMPTY: no trees, rocks, tents, people, horses, animals, text or UI, because game pieces are placed on top of it. No border, no frame."),
 ('obstacles', '장애물 그림표', 'Obstacles', '바위·나무·풀숲·물웅덩이 6가지. 배경이 분홍색이에요!',
  "Create a retro 16-bit pixel art sprite sheet of 6 battlefield obstacles for a Three Kingdoms strategy game, " + STYLE + "\n"
  "Arrange them in a GRID of 3 columns and 2 rows (6 equal cells, invisible grid lines). Each object stays completely inside its own cell with plenty of empty margin. "
  "Solid pure MAGENTA (#FF00FF) background (not green), no text, no numbers, no shadows on the background. Side view looking slightly down, same scale for all, each object about the size of a small hexagon game tile.\n"
  "Row 1:\n(1) one big gray boulder.\n(2) a small cluster of 2-3 brown-gray rocks.\n(3) a round leafy green tree with a brown trunk.\n"
  "Row 2:\n(4) a tall dark green pine tree.\n(5) a low wide green bush.\n(6) a small flat oval pond of blue water seen from slightly above, with a few pebbles and grass at its edge."),
 ('castle', '성·진지 그림표', 'Castle and camp', '성문이 있는 성벽과 막사 진지. 깃발은 하얀색으로 (게임이 나라 색으로 칠해요).',
  "Create a retro 16-bit pixel art sprite sheet of 2 buildings for a Three Kingdoms (ancient China) strategy game, " + STYLE + "\n"
  "Arrange them side by side in 2 equal columns (invisible grid line). Each stays completely inside its own half with plenty of margin. "
  "Solid pure MAGENTA (#FF00FF) background, no text, no numbers.\n"
  "(1) left: a short section of an ancient Chinese city wall made of beige stone with battlements, a big wooden gate in the middle and a small tower with a curved tile roof on top; one tall flag pole with a plain WHITE flag.\n"
  "(2) right: an army camp of two beige canvas tents with wooden stakes and a wooden fence in front; one tall flag pole with a plain WHITE flag.\n"
  "Side view looking slightly down, both buildings drawn at the same scale."),
 ('obstacles2', '장애물 그림표 2', 'Obstacles 2', '더 여러 가지 바위·나무·연못 6가지. 게임이 섞어서 무작위로 놓아요. 배경이 분홍색이에요!',
  "Create a retro 16-bit pixel art sprite sheet of 6 battlefield obstacles for a Three Kingdoms (ancient China) strategy game, " + STYLE + "\n"
  "Arrange them in a GRID of 3 columns and 2 rows (6 equal cells, invisible grid lines). Each object stays completely inside its own cell with plenty of empty margin. "
  "Solid pure MAGENTA (#FF00FF) background (not green), no text, no numbers, no shadows on the background. Do NOT use magenta or purple inside the objects. Side view looking slightly down, same scale for all, each object about the size of a small hexagon game tile.\n"
  "Row 1:\n(1) a tall gray rock pillar with a few cracks and a little green moss.\n(2) a low pile of flat round gray stones with small grass tufts and one little yellow flower.\n(3) a round peach blossom tree with a brown trunk, covered in LIGHT PINK flowers.\n"
  "Row 2:\n(4) a cluster of 4-5 tall green bamboo stalks with leaves.\n(5) an old cut tree stump with a fallen log lying next to it.\n(6) a small round pond of blue water with 2-3 green lily pads and tall reeds at one side."),
 ('castle2', '성·진지 그림표 2', 'Castle and camp 2', '다른 모양의 성문과 진지. 게임이 섞어서 써요. 깃발은 하얀색으로!',
  "Create a retro 16-bit pixel art sprite sheet of 2 buildings for a Three Kingdoms (ancient China) strategy game, " + STYLE + "\n"
  "Arrange them side by side in 2 equal columns (invisible grid line). Each stays completely inside its own half with plenty of margin. "
  "Solid pure MAGENTA (#FF00FF) background, no text, no numbers. Do NOT use magenta or purple inside the buildings.\n"
  "(1) left: a grand ancient Chinese capital city gate: thick gray-brick wall with battlements, a big red wooden gate with gold studs, and a two-story gate tower with red pillars and a dark curved tile roof; one tall flag pole with a plain WHITE flag.\n"
  "(2) right: a wooden army fort: a pointed log palisade fence in a short curve, a tall wooden watchtower with a small roof and a ladder, and one round beige tent behind it; one tall flag pole with a plain WHITE flag.\n"
  "Side view looking slightly down, both buildings drawn at the same scale, drawn in the same angle as the attached reference."),
]
for sid, name, en, desc, pr in SCN:
    rows.append(dict(id=sid, name=name, en=en, f='scene', type='전장', desc=desc, items=[dict(k='b', label='그림', file=sid + '.png', prompt=pr, done=os.path.exists('raw/' + sid + '.png'))], note='', horse=False, ingame=os.path.exists('art/' + sid + '.png') or os.path.exists('raw/' + sid + '.png')))
order = order + ['scene']

# ── 효과 그림표 (각 효과 = 3칸 × 3줄, 9장면 애니메이션) ──
def fxp(name, frames, bg='magenta', extra=''):
    bgtxt = ("Solid pure MAGENTA (#FF00FF) background (not green). Do NOT use magenta or pink inside the effect." if bg == 'magenta'
             else "Solid pure bright GREEN (#00FF00) background. Do NOT use green inside the effect.")
    return ("Create a retro 16-bit pixel art VISUAL EFFECT animation sprite sheet for a Three Kingdoms strategy game for kids, " + STYLE + "\n"
            "The effect: " + name + "\n"
            "Square 1:1 image. Arrange exactly 9 animation frames in a GRID of 3 columns and 3 rows (9 equal square cells, invisible grid lines). "
            "Read the frames left to right, top row first: frame 1 is the very start, frame 9 is the very end. "
            "Each frame stays completely inside its own cell with clear empty margin, centered at the SAME spot in every cell and drawn at the SAME scale, so the frames play back smoothly. "
            + bgtxt + " No characters, no people, no hands, no weapons held by anyone, no text, no numbers, no borders, no shadows on the background. "
            "Bold dark pixel outline around the bright shapes so they stand out on any battlefield.\n"
            "Frames:\n" + frames + ("\n" + extra if extra else ""))
FX = [
 ('fx_arrow', '화살', 'Arrows', '궁병이 쏘는 화살. 날아가는 화살·꽂히는 화살·불화살.',
  fxp("single arrows (projectiles) seen from the side, pointing to the RIGHT.",
      "Row 1 (frames 1-3): one wooden arrow with a steel tip and white feathers flying right, feathers fluttering slightly in each frame, with 2-3 short white speed lines behind it.\n"
      "Row 2 (frames 4-6): the same arrow hitting: tip stuck into nothing, small burst of wood splinters and white sparks, then splinters fading.\n"
      "Row 3 (frames 7-9): a FIRE arrow flying right: same arrow with orange-yellow flames wrapping the tip and a short flame trail, flames flickering.")),
 ('fx_arrowrain', '화살비', 'Arrow rain', '궁병 필살기. 하늘에서 화살이 우수수 쏟아져요.',
  fxp("a rain of many arrows falling diagonally from the upper left down to the ground (a volley of 8-12 arrows).",
      "Frames 1-3: the first arrows appear at the top-left, more and more arrows streaking down diagonally with white speed lines.\n"
      "Frames 4-6: the arrows reach the ground in the lower middle, small dust puffs and white sparks where they land.\n"
      "Frames 7-9: arrows stuck in the ground at an angle, dust puffs fading, last frame only a few arrows and faint dust.")),
 ('fx_fireball', '불덩이', 'Fireball', '책사가 쏘는 불덩이. 날아가며 빙글빙글 돌아요(반복).',
  fxp("a round magic fireball flying to the RIGHT, with a fire trail behind it (a LOOPING animation).",
      "All 9 frames: the same size fireball (bright yellow-white core, orange body, red outer flames) with a short tail of flames and sparks trailing to the left; "
      "the flames swirl and flicker a little differently in each frame so it looks like it is burning and spinning. Frame 9 should flow back into frame 1.")),
 ('fx_fire', '불길', 'Fire burst', '제갈량 같은 책사의 불 공격. 땅에서 불길이 확 솟았다 꺼져요.',
  fxp("a fire attack: flames burst up out of the ground on one spot, roar high, then die down.",
      "Frames 1-2: small sparks and a few small flames appear on the ground.\n"
      "Frames 3-5: big tall flames shoot up (about as tall as a person), bright yellow core, orange and red tongues of fire, sparks flying up.\n"
      "Frames 6-7: the flames still big but starting to shrink, dark gray smoke curling on top.\n"
      "Frames 8-9: small flames and embers on the ground, gray smoke drifting away and fading.")),
 ('fx_firesea', '불바다', 'Sea of fire', '적 전체를 태우는 큰 불(화계·적벽대전). 옆으로 넓은 불벽.',
  fxp("a huge WIDE wall of fire sweeping across the battlefield (much wider than tall), used for a big fire attack on all enemies.",
      "Frames 1-2: a line of flames starts on the left side of the cell and races to the right along the ground.\n"
      "Frames 3-6: the whole width is a roaring wall of fire, tall orange-red flames with yellow cores, sparks and embers flying up, flames dancing differently in each frame.\n"
      "Frames 7-9: flames sink down, thick dark smoke rises and drifts, last frame only glowing embers and thin smoke.",
      extra="Make each frame use the full WIDTH of its cell.")),
 ('fx_thunder', '벼락', 'Lightning', '책사 필살기. 하늘에서 번개가 꽝!',
  fxp("a lightning bolt strikes down from the sky onto one spot on the ground.",
      "Frames 1-2: a few small sparks and a thin zigzag crackle at the top of the cell.\n"
      "Frames 3-5: a thick bright zigzag lightning bolt from the top of the cell to the bottom, white-yellow core with a light blue outer glow, a bright star flash where it hits the ground.\n"
      "Frames 6-7: the bolt flickers thinner, small electric sparks jump around the impact point, scorch ring on the ground.\n"
      "Frames 8-9: only a few blue sparks and a little gray smoke, fading away.")),
 ('fx_slash', '칼 베기', 'Sword slash', '칼로 벨 때 생기는 하얀 반달 궤적.',
  fxp("a sword slash trail: a curved crescent arc of light that sweeps from top-left to bottom-right, facing RIGHT.",
      "Frames 1-3: a thin white-blue crescent arc grows quickly from the upper left, sweeping down.\n"
      "Frames 4-5: the full big crescent (white core, light blue edge), with a few small sparkles at its tip.\n"
      "Frames 6-9: the crescent thins and breaks into small fading light pieces and sparkles, then disappears.")),
 ('fx_smash', '내려찍기', 'Ground smash', '큰 무기로 땅을 쾅! 땅이 갈라지고 흙먼지가 퍼져요.',
  fxp("a heavy weapon smashing the ground: a bright impact, cracks in the earth and a ring of dust and rocks.",
      "Frames 1-2: a bright white-yellow impact flash on the ground.\n"
      "Frames 3-5: the ground cracks open in a star shape, small rocks and dirt chunks fly up, a wide flat ring of tan dust spreads out left and right.\n"
      "Frames 6-9: rocks fall back down, the dust ring grows wider and fades, only cracks remain, last frame almost empty.")),
 ('fx_thrust', '창 찌르기', 'Spear thrust', '창으로 찌를 때 생기는 일자 빛줄기.',
  fxp("a spear thrust streak: a straight horizontal beam of light shooting to the RIGHT, ending in a sharp point.",
      "Frames 1-2: a short white-blue streak appears on the left.\n"
      "Frames 3-5: the streak shoots across to the right in a long straight line with a sharp pointed tip and a small star sparkle at the tip, thin speed lines above and below.\n"
      "Frames 6-9: the beam thins out from the left and fades, leaving a few small sparkles.")),
 ('fx_hit', '맞는 순간', 'Hit spark', '공격이 맞을 때 터지는 별 모양 번쩍임.',
  fxp("a hit spark: the bright burst when an attack lands, like a comic-book impact star.",
      "Frames 1-2: a small white dot growing into a spiky star.\n"
      "Frames 3-4: a big spiky yellow-and-white impact star with a white ring around it and small sparks flying outward.\n"
      "Frames 5-9: the star shrinks and breaks into small sparks flying out in all directions, the ring expands and fades, last frame only 2-3 tiny sparks.")),
 ('fx_roar', '함성', 'War cry', '장비 같은 장수의 함성. 쩌렁쩌렁 퍼지는 기운.',
  fxp("a mighty war cry: shockwave rings and energy bursting outward from a center point.",
      "Frames 1-3: a yellow-white energy flash in the center with the first shockwave ring.\n"
      "Frames 4-6: 2-3 big yellow and white shockwave rings expanding outward, short straight 'loud' burst lines shooting out all around like a comic shout.\n"
      "Frames 7-9: the rings grow very wide and fade, small sparkles drifting away.")),
 ('fx_chain', '묶기(기절)', 'Bind / stun', '적을 묶어 못 움직이게 하는 보라색 사슬. 배경이 초록색이에요!',
  fxp("magic purple chains binding an enemy in place (the enemy itself is NOT drawn — only the chains around an empty center).",
      "Frames 1-3: glowing purple-and-silver chains fly in from both sides and start wrapping around an empty oval in the center.\n"
      "Frames 4-6: the chains wrap tightly in a ring around the empty center, a purple glow and small sparkles, a small lock shape clicks shut.\n"
      "Frames 7-9: 3 small yellow stars spinning in a circle above the chains (dizzy), the chains glow softly.",
      bg='green')),
 ('fx_charm', '매혹', 'Charm', '초선의 매혹. 하트가 둥실둥실. 배경이 초록색이에요!',
  fxp("a charm spell: pink hearts and sparkles floating up.",
      "Frames 1-3: small pink and red pixel hearts pop up from the bottom with white sparkles.\n"
      "Frames 4-6: 5-6 hearts of different sizes float upward, wobbling side to side, a soft pink glow.\n"
      "Frames 7-9: the hearts rise higher and fade, one big heart in the middle pops into sparkles.",
      bg='green')),
 ('fx_heal', '회복', 'Heal', '병사가 회복될 때 반짝이는 빛.',
  fxp("a healing light: soft warm golden light rising like a column, with sparkles and small white plus-shaped crosses floating up.",
      "Frames 1-2: a few golden sparkles appear at the bottom.\n"
      "Frames 3-6: a soft pale-gold light column rises up, small white and gold plus-shaped crosses and sparkles float upward.\n"
      "Frames 7-9: the light fades from the bottom up, last sparkles twinkle and disappear.",
      extra="Colors: gold, warm yellow, white and very light sky blue only.")),
 ('fx_buff', '기운 UP', 'Power up', '공격력이 오를 때 붉은 기운이 활활.',
  fxp("a power-up aura: a red-orange energy aura flaring up around an empty center, with upward arrows.",
      "Frames 1-2: a ring of red-orange energy appears on the ground.\n"
      "Frames 3-6: tall red and orange aura flames rise up around an empty oval center (the character is NOT drawn), 2-3 bright yellow up-pointing arrows fly upward.\n"
      "Frames 7-9: the aura settles and fades, the arrows rise out of the top, last few sparkles.")),
 ('fx_guard', '방어', 'Guard shield', '방어 태세 때 나타나는 파란 방패 빛.',
  fxp("a magic guard shield: a round glowing blue shield of light appearing in front of an empty center.",
      "Frames 1-2: small blue sparkles gather in the center.\n"
      "Frames 3-5: a big round translucent light-blue shield with a white bright rim and a simple hexagon pattern pops out, shining.\n"
      "Frames 6-7: a white shine glints across the shield.\n"
      "Frames 8-9: the shield gently fades into small blue sparkles.")),
 ('fx_dust', '흙먼지', 'Dust', '말이 달리거나 장수가 움직일 때 나는 흙먼지.',
  fxp("dust puffs kicked up on the ground by running feet or galloping horses.",
      "Frames 1-3: small round tan-brown dust puffs pop up from the ground, growing.\n"
      "Frames 4-6: a row of 3-4 bigger round dust clouds, light tan with a darker brown underside, little pebbles.\n"
      "Frames 7-9: the dust clouds spread, get lighter and fade away.")),
 ('fx_smoke', '퇴각 연기', 'Retreat poof', '장수가 져서 물러날 때 뻥! 하는 연기.',
  fxp("a cartoon 'poof' cloud: a puff of white-gray smoke that bursts and fades, used when a defeated unit disappears.",
      "Frames 1-2: a small white burst with a few star sparkles.\n"
      "Frames 3-5: a big round puffy white-and-light-gray cartoon smoke cloud made of several round bubbles, small sparkles around it.\n"
      "Frames 6-9: the cloud breaks into smaller round puffs drifting up and outward, fading, last frame only 2-3 tiny puffs.")),
 ('fx_splash', '물보라', 'Water splash', '강·물웅덩이·적벽 배 싸움에서 튀는 물.',
  fxp("a water splash: blue water bursting up and falling back down.",
      "Frames 1-2: a ripple ring appears on a small patch of water.\n"
      "Frames 3-5: a tall crown-shaped splash of blue and white water shoots up with round water drops flying.\n"
      "Frames 6-9: drops fall back down, ripple rings spread outward and fade.",
      extra="Colors: deep blue, light blue, white.")),
 ('fx_wind', '동남풍', 'Wind gust', '제갈량이 부르는 동남풍. 적벽대전에서 써요.',
  fxp("a strong magic wind: swirling white and pale-blue wind streaks blowing to the RIGHT, with a few tumbling leaves.",
      "Frames 1-3: thin curly wind lines start on the left and swirl to the right, 1-2 small leaves appear.\n"
      "Frames 4-6: big swirling gusts with spiral curls fill the whole cell, leaves and small sparkles tumbling to the right.\n"
      "Frames 7-9: the gusts move off to the right side and thin out, the last leaf flies away.",
      extra="Use white, pale blue and a few small yellow-brown leaves. Make each frame use the full WIDTH of its cell.")),
 ('fx_victory', '승리 폭죽', 'Victory fireworks', '이겼을 때 하늘에서 팡팡 터지는 폭죽과 꽃가루.',
  fxp("celebration fireworks: a firework rocket bursting into a colorful star shower with confetti.",
      "Frames 1-2: a small bright rocket with a sparkly tail shooting up from the bottom center.\n"
      "Frames 3-5: it bursts into a big round firework of red, yellow, orange, white and blue star-shaped sparks.\n"
      "Frames 6-9: the sparks fall and twinkle, colorful confetti pieces (red, yellow, blue, white) flutter down, fading.")),
]
for sid, name, en, desc, pr in FX:
    bgk = '초록' if 'GREEN (#00FF00) background' in pr else '분홍'
    rows.append(dict(id=sid, name=name, en=en, f='fx', type='효과', desc=desc,
                     items=[dict(k='b', label='효과 그림표', file=sid + '.png', prompt=pr, done=os.path.exists('raw/' + sid + '.png'))],
                     note=('✅ 게임에 들어갔어요 · ' if os.path.exists('art/' + sid + '.png') else '') + '첨부할 기준 그림: guanyu_sheet.png (그림체만 참고) · 배경이 ' + bgk + '색이에요 · 9장면이 시작→끝 순서', horse=False,
                     ingame=os.path.exists('art/' + sid + '.png')))
order = order + ['fx']

TROOP = [('cap_S','보병 부장','Infantry captain','칼과 방패를 든 부장 (보병).','an infantry officer holding a sabre in one hand and a round shield in the other, plumed helmet with a tall feather, shoulder armor and a short cape.'),
 ('cap_A','궁병 부장','Archer captain','활을 든 부장 (궁병).','an archer officer holding a bow with a quiver on the back, plumed light helmet, light armor and a short cape.'),
 ('cap_C','기병 부장','Cavalry captain','말을 탄 부장 (기병).','a cavalry officer riding a brown horse and holding a long spear, plumed helmet, shoulder armor and a short cape. Horse and rider both visible, facing RIGHT.')]
for sid, name, en, desc, who in TROOP:
    pr = ("Create a retro 16-bit pixel art character sprite sheet for a Three Kingdoms strategy game for kids, " + STYLE + "\n"
          "The character: " + who + " It is an unnamed officer (captain) who leads soldiers: a bit plainer than a hero general, but clearly an officer. Chibi 3.5-heads-tall, adult face with SMALL narrow eyes and a short moustache. "
          "IMPORTANT: the cloth parts (tunic, cape, plume) are plain LIGHT GRAY-WHITE so the game can recolor them for each kingdom; skin, wood, steel and leather are normal colors. Facing RIGHT. "
          "Square 1:1 image, 9 poses in a GRID of 3 columns x 3 rows, same size, same scale, same foot line in every cell, solid pure MAGENTA (#FF00FF) background, no magenta on the character, no text.\n"
          "Row 1: walking cycle frames A, B, C (legs and arms in different steps).\n"
          "Row 2: standing ready / weapon raised ready to attack / attack strike (weapon thrust, swung or arrow released).\n"
          "Row 3: guarding / getting hurt (flinching back) / cheering with arms up.")
    rows.append(dict(id=sid, name=name, en=en, f='troop', type='부장', desc=desc,
                     items=[dict(k='b', label='부장 그림표', file=sid + '.png', prompt=pr, done=os.path.exists('raw/' + sid + '.png'))],
                     note='첨부할 기준 그림: guanyu_sheet.png (그림체만 참고) · 옷·망토·깃털은 흰회색으로! 게임에서 나라 색으로 물들여요 · 나라별 이름(위 병장, 오 부장 …)은 게임이 붙여요', horse=False))
order = order + ['troop']

# ── 다시 만들기 목록 (퀄리티 점검 결과, 2026-12-14) ──
EYES = ("EYES: draw SMALL, narrow, slightly almond-shaped eyes (just short dark pixel lines with a tiny highlight), the SAME small eye size as Guan Yu and Zhang Fei in the reference sheet. NOT big, NOT round, NOT wide-open anime eyes. Keep the face rugged and mature, nose and mouth drawn simply.")
REDO_LIST = [
 ('liubei', '① 가장 먼저', '관이 얇은 판+구슬줄이라 흐리고 얼굴이 작아 보여요. 색도 칙칙해요.', ''),
 ('chengong', '② 머리가 엄청 커요 (진궁)', '머리가 몸의 절반쯤이라 아이처럼 보여요. 어른 비율로 다시 만들어요.',
  "The head must be only about ONE THIRD of the total body height (3.5 heads tall, like Guan Yu's sheet), NOT a big round oversized head. A mature, sharp, calm adult strategist about 40 years old with a lean face; keep his current outfit colors, hat and props. " + EYES),
 ('xunyu', '②-2 순욱도 머리가 커요', '머리가 키의 절반쯤이라 어린아이처럼 보여요. 어른 비율로 다시 만들어요.',
  "The head must be only about ONE THIRD of the total body height (3.5 heads tall, like Guan Yu's sheet), NOT a big round child-like head. A mature, calm, neat adult man about 35 years old with a refined face; keep the light blue robe, teal sash and small teal hat ornament. " + EYES),
 ('pangtong', '③ 옷이 칙칙해요', '보라 옷이 한 덩어리라 밋밋하고, 걷는 3번째 동작의 다리가 회색이에요.',
  "Make the outfit richer: deep purple robe with a lighter lavender collar and a gold-trimmed belt with clear outlines. Legs and shoes are dark brown and look EXACTLY the same in every frame (no gray legs). Keep the clever smirking face, the topknot, the gourd and the wooden staff."),
 ('fazheng', '④ 특징이 약해요', '초록 옷 한 가지뿐이라 눈에 띄지 않아요.',
  "Give a richer outfit: dark green official robe with bright gold-yellow trim, a red sash, and the tall black official hat with a gold emblem. Keep the scroll."),
 ('caimao', '⑤ 문빙·황조와 똑같아 보여요', '은색 투구+초록 갑옷이 셋이 비슷해서 아이가 헷갈려요. 채모는 붉은색으로.',
  "To look different from Huang Zu and Wen Pin: SILVER helmet with a tall RED plume, dark red and gold armor, a moustache and thin goatee. NOT green or teal. Keep the bow."),
 ('huangzu', '⑥ 황조도 다르게', '채모·문빙과 구분되게 갈색+주황으로.',
  "To look different from Cai Mao and Wen Pin: dark brown leather armor with ORANGE-gold trim, a plain dark iron helmet with a small horn-like crest, a rough scarred face. NOT green or teal. Keep the bow."),
 ('madai', '⑦ 마등·방덕과 비슷해요', '털모자가 마등과 똑같아요. 철투구로 바꿔요.',
  "Replace the fur hat with an iron helmet with a short black plume; dark green-brown armor; a clean-shaven youthful face. Keep the spear. " + EYES),
 ('sunce', '⑧ 눈이 너무 동그래요', '눈을 작고 가늘게, 어른스럽게.', "Keep his current red-and-gold armor, hair and weapon exactly. " + EYES),
 ('zhouyu', '⑨ 눈이 너무 동그래요', '눈을 작고 가늘게, 어른스럽게.', "Keep his current outfit, hair and instrument/weapon exactly. " + EYES),
 ('luxun', '⑩ 눈이 너무 동그래요', '눈을 작고 가늘게, 어른스럽게.', "Keep his current outfit, hat and weapon exactly. " + EYES),
 ('ganning', '⑪ 눈이 너무 동그래요', '눈을 작고 가늘게, 어른스럽게.', "Keep his current outfit, bells/accessories and weapon exactly. " + EYES),
 ('lusu', '⑫ 눈이 너무 동그래요', '눈을 작고 가늘게, 어른스럽게.', "Keep his current outfit and props exactly. " + EYES),
]
_by = {r['id']: r for r in rows}
for gid, title, why, extra in REDO_LIST:
    src = _by.get(gid)
    if not src: continue
    its = []
    for it in src['items']:
        pr = it['prompt'] + (("\n\nIMPORTANT CHANGES FROM THE OLD VERSION (apply these): " + extra) if extra else '')
        its.append(dict(k=it['k'], label=it['label'], file=it['file'], prompt=pr, done=False, ref=it.get('ref', '')))
    rows.append(dict(id='redo_' + gid, name=src['name'] + '  ' + title, en=src['en'], f='redo', type='다시 만들기', desc=why, items=its,
                     note='만드는 순서: 걷는 그림표 → 마음에 들면 그 그림을 첨부해서 말 탄 그림표 (말 탄 그림표가 있는 장수만) · 눈이 작고 가늘게 나왔는지 꼭 확인 · 기준 그림은 guanyu_sheet.png (그림체만 참고)', horse=False, ingame=False))
order = ['redo'] + order
rows.sort(key=lambda r: order.index(r['f']))
order = [f for f in order if any(r['f'] == f for r in rows)]
facs = [dict(id=f, name=F[f]['full'] if f in F else ('다시 만들기' if f == 'redo' else '전장 꾸미기' if f == 'scene' else '부장' if f == 'troop' else '효과'), n=sum(1 for r in rows if r['f'] == f)) for f in order]
data = json.dumps(dict(rows=rows, facs=facs), ensure_ascii=False).replace('</', '<\\/')
tpl = open('tools/order_sheet.tpl.html', encoding='utf8').read()
open('tools/order_sheet.html', 'w', encoding='utf8').write(tpl.replace('/*__DATA__*/', 'const DATA = ' + data + ';'))
print(len(rows), 'generals')
