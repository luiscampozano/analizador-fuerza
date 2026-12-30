# Genera js/datos3d.js a partir de mapa.txt (ejercicio de FuerzaPro -> ejercicio 3D), etiquetas.txt y catalog.json
# de cihataykas/talktofit-3d-exercises. Uso: python3 docs/3d/generar.py ruta/catalog.json
import json,sys,os
D=os.path.dirname(os.path.abspath(__file__))
cat={x['id']:x for x in json.load(open(sys.argv[1]))}
et=dict(l.rstrip('\n').split('|') for l in open(D+'/etiquetas.txt') if l.strip()); en=list(et)
MU=['Quads','Glutes','Adductors','Abductors','Hamstrings','Calves','Tibialis','Hip Flexors','Chest','Front Delts','Side Delts','Rear Delts','Triceps','Biceps','Forearms','Lats','Upper Back','Traps','Lower Back','Core','Obliques','Neck']
ES=['Cuádriceps','Glúteos','Aductores','Abductores','Femoral','Pantorrilla','Tibial','Flexores de cadera','Pecho','Hombro frontal','Hombro lateral','Hombro posterior','Tríceps','Bíceps','Antebrazo','Dorsales','Espalda alta','Trapecio','Lumbar','Abdomen','Oblicuos','Cuello']
o=["// v2.79.0 GENERADO con docs/3d/generar.py (no editar a mano). Ejercicios que tienen 3D (js/ejercicios3d.js).",
"// id de FuerzaPro: [archivo 3D, [[músculo, fuerza 0-1]...], [[error, zona del cuerpo, texto]...]]",
"export const MUSC3D_ES = "+json.dumps(ES,ensure_ascii=False)+";","export const MUSC3D_EN = "+json.dumps(MU)+";",
"export const ERR3D_ES = "+json.dumps([et[k] for k in en],ensure_ascii=False)+";","export const ERR3D_EN = "+json.dumps(en)+";","export const EJ3D = {"]
for l in open(D+'/mapa.txt'):
    a,b=l.split(); x=cat[b]
    o.append(f"  {a}: "+json.dumps([b,[[MU.index(m['name']),m['share']] for m in x['muscles']],[[m['id'],m['region'],en.index(m['label'])] for m in x['mistakes']]],separators=(',',':'))+',')
o.append('};\n'); open(D+'/../../js/datos3d.js','w').write('\n'.join(o)); print(len(o)-8,'ejercicios')
