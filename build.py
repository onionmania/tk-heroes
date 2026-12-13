import io, os, json, base64
src='src/'
import sys; sys.path.insert(0,'tools'); import sizes
css=open(src+'style.css',encoding='utf8').read()
def webp(f):
    from PIL import Image
    b = io.BytesIO(); Image.open(f).save(b, 'WEBP', lossless=True, quality=100, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()

def make_art():
    d='art/'; man=json.load(open(d+'art.json')) if os.path.exists(d+'art.json') else {}
    out={}
    for gid,e in man.items():
        o=dict(e)
        if o.get('frames'): o['sc']=sizes.scale(gid,'f')
        if o.get('hframes'): o['hsc']=sizes.scale(gid,'h')
        for k,suf in (('body','_body.png'),('weap','_weap.png')):
            f=d+gid+suf
            if os.path.exists(f): o[k]='data:image/png;base64,'+base64.b64encode(open(f,'rb').read()).decode()
        if o.get('frames'):
            o['fr']=[webp(d+gid+'_f%d.png'%i) for i in range(o['frames'])]
        if o.get('hframes'):
            o['hr']=[webp(d+gid+'_h%d.png'%i) for i in range(o['hframes'])]
        if 'body' in o or 'fr' in o: out[gid]=o
    return '/* 자동 생성: python3 build.py 가 art/ 폴더에서 만들어요 */\nconst ART = '+json.dumps(out,ensure_ascii=False)+';\n'
def make_bg():
    from PIL import Image
    out={}
    for t in ('plain','desert','mountain','forest','river'):
        f='art/bg_%s.png'%t
        if os.path.exists(f):
            b=io.BytesIO(); Image.open(f).convert('RGB').save(b,'WEBP',quality=92,method=6)
            out[t]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
    pr={}
    for f in sorted(os.listdir('art')):
        if f.startswith('prop_') and f.endswith('.png'): pr[f[5:-4]]=webp('art/'+f)
    fx={}
    for f in sorted(os.listdir('art')):
        if f.startswith('fx_') and f.endswith('.png'): fx[f[3:-4]]=webp('art/'+f)
    return 'const BGART = '+json.dumps(out)+';\nconst PROPART = '+json.dumps(pr)+';\nconst FXART = '+json.dumps(fx)+';\n'
open(src+'art.js','w',encoding='utf8').write(make_art()+make_bg())
js='\n'.join(open(src+f,encoding='utf8').read() for f in ['data.js','art.js','sprites.js','audio.js','game.js','battle.js','ending.js','main.js'])
assert '</script' not in js
t=open(src+'index.tpl.html',encoding='utf8').read()
out=t.replace('/*__CSS__*/',css).replace('/*__JS__*/',js)
open('dist/index.html','w',encoding='utf8').write(out)
print(len(out))
