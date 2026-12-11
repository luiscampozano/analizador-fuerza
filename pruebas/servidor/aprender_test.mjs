// v2.78.0 aprender de las correcciones de la IA de comida: guardar, validar, tope diario y borrar con la cuenta
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import { createHash } from 'node:crypto';
const require_sha=(t)=>createHash('sha256').update(t).digest('hex');
const W=(await import(new URL('../../_worker.js', import.meta.url).href+'?'+Date.now())).default;
const db=new DatabaseSync(':memory:'); db.exec(fs.readFileSync(new URL('../../sql/esquema.sql', import.meta.url),'utf8'));
class St{constructor(sql){this.sql=sql.replace(/\?(\d+)/g,'?');this.ord=[...sql.matchAll(/\?(\d+)/g)].map(m=>+m[1]);this.a=[];}bind(...a){this.a=a;return this;}args(){return this.ord.map(i=>this.a[i-1]);}
 all(){const s=db.prepare(this.sql);return{results:/^\s*SELECT/is.test(this.sql)?s.all(...this.args()):(s.run(...this.args()),[])};}async first(){return this.all().results[0]||null;}async run(){return this.all();}}
const DB={prepare:s=>new St(s),batch:async l=>{db.exec('BEGIN');try{const r=l.map(x=>x.all());db.exec('COMMIT');return r;}catch(e){db.exec('ROLLBACK');throw e;}}};
const env={DB,GOOGLE_CLIENT_ID:'cid',ADMIN_EMAILS:'luis@x.com'};
const call=async(tok,m,p,body)=>{const r=await W.fetch(new Request('https://x.dev/api/'+p,{method:m,headers:{'content-type':'application/json',...(tok?{authorization:'Bearer '+tok}:{})},body:body?JSON.stringify(body):undefined}),env);return [r.status,await r.json()];};
const ok=(c,m)=>console.log(c?'OK  ':'FAIL',m);
const reg=async(e,n)=>(await call(null,'POST','auth/correo',{modo:'registro',email:e,clave:'fuerza2026',nombre:n}))[1].token;
const A=await reg('ana@x.com','Ana');
let [s,r]=await call(null,'POST','ia/aprender',{ia:[{nombre:'sopa',gramos:300}]}); ok(s===401,'sin sesión: rechazado');
[s,r]=await call(A,'POST','ia/aprender',{ia:[]}); ok(s===400,'sin datos de la IA: rechazado');
[s,r]=await call(A,'POST','ia/aprender',{origen:'foto',ia:[{nombre:'sopa de pescado',gramos:300}],final:[{nombre:'encebollado',gramos:450}],correcciones:['era encebollado']});
ok(s===200&&r.ok,'corrección guardada');
const f=db.prepare('select * from aprendizaje_comida').get();
ok(f&&f.origen==='foto'&&JSON.parse(f.ia)[0].nombre==='sopa de pescado'&&JSON.parse(f.final)[0].gramos===450&&JSON.parse(f.correcciones)[0]==='era encebollado'&&!('imagen' in f),'se guarda IA, final y corrección, sin foto');
[s,r]=await call(A,'POST','ia/aprender',{origen:'raro',ia:[{nombre:'x'.repeat(200),gramos:-5}],final:'no'});
const g=db.prepare('select * from aprendizaje_comida order by id desc').get(); ok(s===200&&g.origen==='foto'&&JSON.parse(g.ia)[0].nombre.length<=50&&JSON.parse(g.final).length===0,'valores raros se limpian');
for(let i=0;i<45;i++) await call(A,'POST','ia/aprender',{ia:[{nombre:'arroz',gramos:100}]});
ok(db.prepare('select count(*) n from aprendizaje_comida').get().n===40,'tope de 40 al día por persona');
[s,r]=await call(A,'DELETE','cuenta'); ok(s===200&&db.prepare('select count(*) n from aprendizaje_comida').get().n===0,'borrar la cuenta borra sus correcciones');
