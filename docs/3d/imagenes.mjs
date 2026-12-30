// Genera las imágenes de «Cómo se hace» (inicio, final y miniatura) con el visor 3D. Se corre junto a data/, visor3d.js e imagenes.html
import {chromium} from '/home/claude/prueba3d/node_modules/playwright-core/index.mjs'; import http from 'http'; import fs from 'fs';
const srv=http.createServer((q,r)=>{const f='.'+q.url.split('?')[0];if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('js')?'text/javascript':f.endsWith('html')?'text/html':f.endsWith('jpg')?'image/jpeg':f.endsWith('json')?'application/json':'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(8127);
const cat=Object.fromEntries(JSON.parse(fs.readFileSync('/tmp/cat.json')).map(x=>[x.id,x])); fs.mkdirSync('png',{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ids=[...new Set(fs.readFileSync('mapa.txt','utf8').trim().split('\n').map(l=>l.split(' ')[1]))], T=ids.flatMap(i=>['male','female'].map(s=>[i,s])), Q={};
await Promise.all([0,1].map(async k=>{const p=await b.newPage({viewport:{width:440,height:538},reducedMotion:'reduce'});p.on('pageerror',e=>console.log('PE',e.message));await p.goto('http://localhost:8127/imagenes.html');await p.waitForFunction(()=>window.listo);
 for(const [id,s] of T.filter((_,i)=>i%2===k)){const f=await p.evaluate(([i,s,o])=>cargar(i,s,o),[id,s,cat[id].muscles.map(m=>m.share)]);Q[id+'-'+s]=f;
  for(const [n,x] of [[1,0],[2,f]]){await p.evaluate(x=>ver(x),x);await p.screenshot({path:`png/${id}-${s}-${n}.png`,omitBackground:true})}}}));
fs.writeFileSync('cuadros.json',JSON.stringify(Q));await b.close();srv.close();
