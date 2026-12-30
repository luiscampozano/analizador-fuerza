from PIL import Image,ImageDraw
import glob,os
from concurrent.futures import ProcessPoolExecutor
def h(f):
    n=os.path.basename(f)[:-4]; im=Image.open(f).convert('RGBA'); im.save(f'data/img/{n}.webp',quality=80,method=3)
    if n.endswith('-2'):
        b=im.getchannel('A').point(lambda a:255 if a>90 else 0).getbbox(); c=im.crop(b); s=122/max(c.size); c=c.resize((max(1,round(c.width*s)),max(1,round(c.height*s))),Image.LANCZOS)
        m=Image.new('RGBA',(132,132)); m.paste(c,((132-c.width)//2,(132-c.height)//2)); m.save(f'data/img/{n[:-2]}-m.webp',quality=82,method=3)
if __name__=='__main__':
    with ProcessPoolExecutor(2) as e: list(e.map(h,sorted(glob.glob('png/*.png')),chunksize=20))
    S=[os.path.getsize(x) for x in glob.glob('data/img/*-[12].webp')]; M=[os.path.getsize(x) for x in glob.glob('data/img/*-m.webp')]
    print(len(S),sum(S)/len(S)/1000,max(S)/1000,'mini',len(M),sum(M)/len(M)/1000,'total MB',(sum(S)+sum(M))/1e6)
    L=sorted({l.split()[1]:l.split()[0] for l in open('mapa.txt')}.items(),key=lambda x:x[1])
    for h0 in range(0,len(L),60):
        c=Image.new('RGB',(12*190,5*145),'#14141f'); d=ImageDraw.Draw(c)
        for i,(b,a) in enumerate(L[h0:h0+60]):
            x=i%12*190;y=i//12*145
            for n in(1,2):
                t=Image.open(f'data/img/{b}-{"female" if i%2 else "male"}-{n}.webp').convert('RGBA').resize((94,115)); c.paste(t,(x+(n-1)*94,y+16),t)
            d.text((x+2,y+2),a[:30],fill='#fff')
        c.save(f'rev{h0//60}.png')
    c=Image.new('RGB',(20*70,9*70),'#1c1c2a')
    for i,(b,a) in enumerate(L):
        t=Image.open(f'data/img/{b}-male-m.webp').convert('RGBA').resize((66,66)); c.paste(t,(i%20*70+2,i//20*70+2),t)
    c.save('revm.png')
