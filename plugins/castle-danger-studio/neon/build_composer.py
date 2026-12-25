import re,json
src=open('build.py').read(); ns={}
exec(src[src.index('def rgb'):src.index('def sub(')],{'re':re,'colorsys':__import__('colorsys')},ns); 
import types
g={'re':re,'colorsys':__import__('colorsys')}; exec(src[src.index('def rgb'):src.index('def sub(')],g); rc=g['rc']
t=open('/home/user/work/studio/composer-theme.js').read()
t='\n'.join(rc(l) for l in t.split('\n'))
for x in ('cdr-grime-lite.webp','cdr-grime-corners.webp','cdr-rust-texture.jpg','cdr-crack-texture-seamless.jpg'):
    t=re.sub(r'url\(/wp-content/uploads/2026/1[12]/'+re.escape(x)+r'\)','none',t)
tail="'@container (max-width:600px){h2{font-size:30px}.hc-step{font-size:15px}}'\n"
assert t.count(tail)==1
css=[l for l in open('neon-composer.css').read().strip().split('\n')]
t=t.replace(tail,tail.rstrip()+',\n    '+',\n    '.join(json.dumps(l,ensure_ascii=False) for l in css)+'\n')
open('/home/user/work/out/horror-composer-theme.js','w').write(t)
c=open('/home/user/work/studio/composer.js').read(); a="el('span', {}, ['CASTLE DANGER STUDIO COMPOSER'])"; assert c.count(a)==1
open('/home/user/work/out/horror-composer.js','w').write(c.replace(a,"el('span', {}, ['CASTLE DANGER STUDIO ', el('b', {}, ['COMPOSER'])])"))
