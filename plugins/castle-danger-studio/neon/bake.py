"""Bakes the neon textures, so Safari has no blend modes or filters to work out while scrolling.
Needs grunge.webp and grit.webp (castle-danger-neon theme) in ../neonimg/src; bake_art.cjs does the raven and the Coach."""
from PIL import Image, ImageChops
S='/home/user/work/neonimg/src/'; O='/home/user/work/neonimg/'
def screen(name,base):
    im=Image.open(S+'grunge.webp').convert('RGBA'); flat=Image.new('RGB',im.size,base)
    out=Image.composite(ImageChops.screen(im.convert('RGB'),flat),flat,im.getchannel('A')); out.save(O+name,quality=82,method=6)
def mult(name,base):
    im=Image.open(S+'grit.webp').convert('RGBA'); flat=Image.new('RGB',im.size,base)
    out=Image.composite(ImageChops.multiply(im.convert('RGB'),flat),flat,im.getchannel('A')); out.save(O+name,quality=88,method=6)
screen('panel.webp','#070b11'); screen('night.webp','#020408'); mult('steel.webp','#b9bcc4'); mult('blue.webp','#0c98ff')
