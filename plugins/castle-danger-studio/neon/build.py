import re,json,colorsys
SRC='/home/user/work/studio/studio.js'; OUT='/home/user/work/out/studio.js'
s=open(SRC).read()
def rgb(r,g,b):  # port of the site theme's cdn_rc_rgb
    R,G,B=r/255,g/255,b/255; mx=max(R,G,B); mn=min(R,G,B); l=(mx+mn)/2; d=mx-mn
    if d<.012: return r,g,b
    S=d/(2-mx-mn) if l>.5 else d/(mx+mn)
    h=((G-B)/d+6)%6 if mx==R else ((B-R)/d+2 if mx==G else (R-G)/d+4); h*=60
    if 62<h<325: return r,g,b
    if l<.13: h2,S,l=214,min(S,.34),l*.8
    elif l>=.55 and S<.66: h2,S=216,.13
    elif S<.34: h2,S=214,min(S,.2)
    elif l<.28 and S<.75: h2,S,l=212,.42,l*.7
    else: h2,S,l=(201 if 6<=h<60 else 207),1,min(.86,l*1.12 if l<.45 else l)
    c=colorsys.hls_to_rgb(h2/360,l,S); return tuple(round(x*255) for x in c)
def hx(m):
    h=m[2]; n=len(h); a=''
    if n<5: a=h[3]*2 if n==4 else ''; h=''.join(x*2 for x in h[:3])
    elif n==8: a=h[6:]; h=h[:6]
    o=tuple(int(h[i:i+2],16) for i in (0,2,4)); c=rgb(*o)
    return m[0] if c==o else m[1]+'%02x%02x%02x'%c+a
def rc(t):
    t=re.sub(r'(#|%23)([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z_-])',lambda m:hx(m),t)
    return re.sub(r'(rgba?\(\s*)(\d{1,3})(\s*,\s*)(\d{1,3})(\s*,\s*)(\d{1,3})(?=\s*[,)])',lambda m:(lambda c:f'{m[1]}{c[0]}{m[3]}{c[1]}{m[5]}{c[2]}')(rgb(int(m[2]),int(m[4]),int(m[6]))),t)
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
# colours that carry meaning are set by hand
sub("LANE_COL={melody:'#ffb347',harmony:'#e5652e',bass:'#d8382a',pulse:'#dccbb2',drone:'#a0522d',","LANE_COL={melody:'#@5fd0ff',harmony:'#@1f8fff',bass:'#@4a63e0',pulse:'#@d3dae4',drone:'#@4f7fae',")
sub("{name:'War',col:'#c8231b'","{name:'War',col:'#@1f8fff'")
sub("{name:'Kit',col:'#ff8a3c'","{name:'Kit',col:'#@5fd0ff'")
# LED screens: blue dots; glitch blocks (blue before) turn violet so they still stand apart
sub("const blue=d[bi+2]>d[bi];g.fillStyle=blue?'#7cc8ff':((x+y)%2?'#ffb347':'#ff9a1f');g.shadowColor=blue?'#4aa8ff':'#ff8a14'","const gl=d[bi]>130;g.fillStyle=gl?'#@c9a8ff':((x+y)%2?'#@5fd0ff':'#@27aaff');g.shadowColor=gl?'#@8a5cff':'#@0a8cff'")
sub("g.fillStyle=lcd?'#7cc8ff':'#3f86b8'","g.fillStyle=lcd?'#@b48cff':'#@7a5cc8'")
# home note: gold on the keys and rows, and in the hint that names it
sub("g.fillStyle=tonic?'#c8231b':'#ff6a2b'","g.fillStyle=tonic?'#@f0a800':'#ff6a2b'")
sub("c=pc===p.key?'#3d1711'","c=pc===p.key?'#@2e2508'")
sub("Red = home","Gold = home")
s=s.replace("'#ff3b2f'","'#@ffffff'").replace("'#ffb347'","'#@ffc23a'")
lines=s.split('\n'); head,body=lines[:12],lines[12:]
i=[k for k,l in enumerate(lines) if l.startswith('var MARKUP=')][0]
print('markup line',i)
s='\n'.join(rc(l) for l in lines).replace('#@','#')
# dead textures of the old look
for t in ('cdr-grime-lite.webp','cdr-grime-corners.webp','cdr-rust-texture.jpg','cdr-crack-texture-seamless.jpg'):
    s=re.sub(r'url\(https://castledangermusic\.com/wp-content/uploads/2026/1[12]/'+re.escape(t)+r'\)','none',s)
sub('<h1>CASTLE DANGER STUDIO</h1>','<h1>CASTLE DANGER <span>STUDIO</span></h1>')
# canvas text in the site's fonts
for a,b in (("Trebuchet MS'","CDN Text\", \"Arial Narrow\", sans-serif'"),("Courier New'","CDN Text\", \"Arial Narrow\", sans-serif'")):
    s=re.sub(r"(\.font='(?:bold |600 )?)(\d+)px "+re.escape(a),lambda m:m[1]+str(int(m[2])+1)+'px "'+b,s)
s=s.replace('600 11px Oswald, "Arial Narrow"','700 12px "CDN Text", "Arial Narrow"')
s=s.replace('const VF=\'"Trebuchet MS",','const VF=\'"CDN Text","Trebuchet MS",').replace("const IMP='Impact,","const IMP='\"CDN Bebas\", Impact,")
css=open('neon.css').read()
s=s.replace('var MARKUP=','/* 2.1.0: neon look, matching the Castle Danger Neon site theme. Older blocks above are recolored with the theme\'s own rules (inc/recolor.php). */\nCSS+='+json.dumps('\n'+css,ensure_ascii=False)+';\nvar MARKUP=',1)
sub('/* Castle Danger Studio 1.8.12 -','/* Castle Danger Studio 2.1.0 -')
import os; os.makedirs('/home/user/work/out',exist_ok=True); open(OUT,'w').write(s); print(len(s))
