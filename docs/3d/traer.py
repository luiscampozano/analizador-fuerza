import json,struct,urllib.request,os,sys
from concurrent.futures import ThreadPoolExecutor
C='8fc05f3'; B=None
import subprocess
C=subprocess.check_output(['git','-C','/home/claude/terceros/t3d','rev-parse','HEAD'],text=True).strip()
B=f'https://raw.githubusercontent.com/cihataykas/talktofit-3d-exercises/{C}/data/'
for d in('clips','rigs','equipment','skins'): os.makedirs('data/'+d,exist_ok=True)
def g(p):
    d='data/'+p
    if not os.path.exists(d):
        for t in range(4):
            try: b=urllib.request.urlopen(B+p,timeout=60).read(); break
            except Exception as e:
                if t==3: raise RuntimeError(p+str(e))
        open(d,'wb').write(b)
cat={x['id'] for x in json.load(open('/tmp/cat.json'))}
ids=sorted({l.split()[1] for l in open('mapa.txt') if l.strip()}); bad=[i for i in ids if i not in cat]; assert not bad,bad
ex=ThreadPoolExecutor(12)
list(ex.map(g,[f'clips/{i}-{s}.bin' for i in ids for s in('male','female')]+['skins/male.jpg','skins/female.jpg','equipment/gym3d-LICENSE.txt']))
need=set()
for i in ids:
  for s in('male','female'):
    b=open(f'data/clips/{i}-{s}.bin','rb').read(); st=struct.unpack('<I',b[4:8])[0]; h=json.loads(b[8:st].rstrip(b'\0 '))
    need.add('rigs/'+h['rig']); need|={'equipment/'+x for x in [h.get('prop'),h.get('stationary')]+[x[0] for x in h.get('pieces',[])]+h.get('rigid',[]) if x}
list(ex.map(g,[n+e for n in need for e in('.bin','.json')]))
print(len(ids),'ejercicios',C)
