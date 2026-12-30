# Deportes (v2.81.0): une los cuadros de deportes.cjs en webp animados y hace las miniaturas transparentes.
import numpy as np,glob,os,sys
from PIL import Image
M=dict(futbol='torschuss',basquet='basketball',voley='volleyball',tenis='vorhand',boxeo='r101bf_gerade',patinaje='in_gleiten',kayak='ka_kajak',bicicleta='rad_sitzen',baile='ta_salsa')
O=sys.argv[1];S=Image.new('RGB',(1500,9*300));Z=Image.new('RGB',(9*140,140),'#16161f')
for r,(k,d) in enumerate(M.items()):
    f=[Image.open(x).convert('RGB').resize((400,400),Image.LANCZOS) for x in sorted(glob.glob(f'/tmp/r/{d}/*.png'))]
    if k=='boxeo': # se tapa el soporte del saco, que salía cortado
        for x in f: g=x.getpixel((390,5)); x.paste(g,(0,305,110,400)); x.paste(g,(0,0,110,28)); x.paste(g,(0,28,44,52))
    f[0].save(f'{O}/dep-{k}.webp',save_all=True,append_images=f[1:],duration=83,loop=0,quality=66,method=4)
    b,w=[np.asarray(Image.open(f'/tmp/mi/{d}_{c}.png').convert('RGB')).astype(float) for c in 'bw']
    al=np.clip(1-(w-b).mean(2)/(w[2,2]-b[2,2]).mean(),0,1);al[al<.04]=0
    rgb=np.where(al[...,None]>0,np.clip((b-b[2,2]*(1-al[...,None]))/np.maximum(al[...,None],.05),0,255),0)
    im=Image.fromarray(np.dstack([rgb,al*255]).astype('uint8'));q=im.getchannel('A').point(lambda a:255 if a>90 else 0).getbbox();c=im.crop(q)
    if k=='boxeo':c=im.crop((35,45,290,418))
    if k=='kayak':c=im.crop((120,120,400,400))
    s=122/max(c.size);c=c.resize((round(c.width*s),round(c.height*s)),Image.LANCZOS);m=Image.new('RGBA',(132,132));m.paste(c,((132-c.width)//2,(132-c.height)//2));m.save(f'{O}/dep-{k}-m.webp',quality=82,method=3)
    print(k,len(f),os.path.getsize(f'{O}/dep-{k}.webp')//1024,'KB mini',q,os.path.getsize(f'{O}/dep-{k}-m.webp'))
    for c in range(5):S.paste(f[c*len(f)//5+(3 if k=='boxeo' else 0)].resize((300,300)),(c*300,r*300))
    Z.paste(m,(r*140+4,4),m)
print('fondo',f[0].getpixel((3,3)));S.save('/tmp/r.png');S.crop((0,1200,1500,1500)).save('/tmp/box.png');Z.save('/tmp/z.png')
