import {cases,grade} from './finance.mjs'
import {DatabaseSync} from 'node:sqlite'
import {randomBytes,randomInt,createHash} from 'node:crypto'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
const env=process.env,base=env.ORIGIN||'http://localhost:3000',db=new DatabaseSync(env.DB_PATH||'academy.sqlite'),html=readFileSync('index.html','utf8')
if(env.NODE_ENV==='production'&&(!env.ORIGIN||!env.ORIGIN.startsWith('https://')||!env.RESEND_KEY||!env.FROM))throw Error('Configurar ORIGIN HTTPS, RESEND_KEY y FROM antes de publicar.')
const start=html.indexOf('function sequence('),tail=html.indexOf('function credential(')
const client=html.slice(0,start)+'async function loadCourse(){if(typeof study==="undefined"){let s=document.createElement("script");s.textContent=(await api("course")).source;document.body.append(s)}}'+html.slice(tail)
const course=html.slice(start,tail).replace(/if\(demo\)\{if\(a!==.*?else user=/,'user=')
db.exec(`CREATE TABLE IF NOT EXISTS labs(owner TEXT,i INTEGER,w TEXT,PRIMARY KEY(owner,i));CREATE TABLE IF NOT EXISTS reviews(owner TEXT PRIMARY KEY,status TEXT,feedback TEXT);CREATE TABLE IF NOT EXISTS projects(member TEXT PRIMARY KEY, draft TEXT);CREATE TABLE IF NOT EXISTS members(id TEXT PRIMARY KEY,email TEXT UNIQUE,name TEXT,ref TEXT,t INTEGER,level INTEGER,goal INTEGER,time INTEGER,done INTEGER DEFAULT 0,cert TEXT UNIQUE,date TEXT,customer TEXT);
CREATE TABLE IF NOT EXISTS preferences(member TEXT PRIMARY KEY,barrier INTEGER,role INTEGER,known INTEGER);CREATE TABLE IF NOT EXISTS route(member TEXT PRIMARY KEY,task INTEGER,answer INTEGER);CREATE TABLE IF NOT EXISTS funnel(day TEXT,event TEXT,n INTEGER,PRIMARY KEY(day,event));CREATE TABLE IF NOT EXISTS codes(email TEXT PRIMARY KEY,hash TEXT,created INTEGER,tries INTEGER);
CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY,id TEXT,until INTEGER);`)
const q=s=>db.prepare(s),token=()=>randomBytes(24).toString('hex'),hash=s=>createHash('sha256').update(s).digest('hex')
class InputError extends Error{}
function requireThat(ok,message='Solicitud inválida'){if(!ok)throw new InputError(message)}
async function stripe(path,body){requireThat(env.STRIPE_SECRET,'Los pagos todavía no están habilitados.');let r=await fetch('https://api.stripe.com/v1/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+env.STRIPE_SECRET},body:body?new URLSearchParams(body):undefined});requireThat(r.ok,'No se pudo acceder a Stripe.');return r.json()}
async function access(u){
let count=q('SELECT count(*) AS n FROM members WHERE ref=?').get(u.id).n
let paid=false
if(u.customer&&count<5){let r=await stripe('subscriptions?customer='+u.customer+'&status=active');paid=r.data.some(s=>s.items.data.some(i=>i.price.currency==='usd'&&i.price.recurring.interval_count===1&&({month:3300,year:24900})[i.price.recurring.interval]===i.price.unit_amount&&i.price.product===env.STRIPE_PRODUCT))}
return {...u,...q('SELECT draft FROM projects WHERE member=?').get(u.id),...q('SELECT barrier,role,known FROM preferences WHERE member=?').get(u.id),...q('SELECT task,answer FROM route WHERE member=?').get(u.id),id:undefined,ref:undefined,email:undefined,inviteUrl:base+'/i/'+slug(u.id),customer:!!u.customer,count,access:paid||count>=5}}
const local=env.LOCAL_MAIL==='1'&&env.NODE_ENV!=='production'&&/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(base)
if(env.LOCAL_MAIL==='1'&&!local)throw Error('LOCAL_MAIL requiere localhost y modo de desarrollo.')
if(new URL(base).origin!==base||(!base.startsWith('https://')&&!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(base)))throw Error('ORIGIN debe ser HTTPS, sin ruta.')
db.exec(`PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS links(owner TEXT PRIMARY KEY,slug TEXT NOT NULL UNIQUE);
CREATE INDEX IF NOT EXISTS invited_by ON members(ref);
CREATE INDEX IF NOT EXISTS session_expiry ON sessions(until);
CREATE TABLE IF NOT EXISTS pending(email TEXT PRIMARY KEY,nonce TEXT,inviter TEXT);
CREATE TABLE IF NOT EXISTS identities(addr TEXT PRIMARY KEY,member TEXT UNIQUE);
CREATE TABLE IF NOT EXISTS throttles(k TEXT PRIMARY KEY,n INTEGER,expires INTEGER);`)
function canonical(mail){
 let [name,domain]=mail.split('@')
 if(domain==='googlemail.com')domain='gmail.com'
 if(domain==='gmail.com')name=name.split('+')[0].replaceAll('.','')
 return name+'@'+domain
}
for(const u of q('SELECT id,email FROM members WHERE id NOT IN (SELECT member FROM identities)').all())q('INSERT OR IGNORE INTO identities VALUES(?,?)').run(canonical(u.email),u.id)
function slug(id){
 q('INSERT OR IGNORE INTO links VALUES(?,?)').run(id,randomBytes(12).toString('base64url'))
 return q('SELECT slug FROM links WHERE owner=?').get(id).slug
}
const lookup=code=>typeof code==='string'&&/^[a-zA-Z0-9_-]{16}$/.test(code)?q('SELECT owner FROM links WHERE slug=?').get(code)?.owner:null
const cookie=(name,v,seconds)=>name+'='+v+'; HttpOnly; SameSite=Lax; Path=/; Max-Age='+seconds+(base.startsWith('https')?'; Secure':'')
const cookieValue=(req,k)=>(req.headers.cookie||'').split(/; */).find(x=>x.startsWith(k+'='))?.slice(k.length+1)||''
function limit(k,n,ms){
 let now=Date.now()
 q('DELETE FROM throttles WHERE expires<=?').run(now)
 const row=q('INSERT INTO throttles VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=n+1 RETURNING n').get(hash(k),now+ms)
 requireThat(row.n<=n,'Demasiados intentos. Probá más tarde.')
}
function atomic(fn){
 db.exec('BEGIN IMMEDIATE')
 try{let result=fn();db.exec('COMMIT');return result}catch(e){db.exec('ROLLBACK');throw e}
}
function landing(req,res){
 const url=new URL(req.url,base),old=url.searchParams.get('ref')
 const redirect=to=>{res.writeHead(303,{Location:to});res.end()}
 if(url.pathname.startsWith('/i/')||old!==null){
  const code=old??url.pathname.slice(3)
  let owner=lookup(code)
  if(!owner&&old&&/^[a-f0-9]{48}$/.test(old))owner=q('SELECT id FROM members WHERE id=?').get(old)?.id
  if(!owner)return redirect('/?invite=invalid')
  const previous=lookup(cookieValue(req,'referral'))
  if(!previous)res.setHeader('Set-Cookie',cookie('referral',slug(owner),604800))
  return redirect('/?invite=ok')
 }
 if(url.pathname!=='/'){res.writeHead(404);return res.end('Página no encontrada')}
 res.setHeader('Content-Type','text/html; charset=utf-8')
 return res.end(client.replace('<html ', '<html data-backend '))
}

export const server=createServer(async(req,res)=>{
res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Content-Type-Options','nosniff')
res.setHeader('X-Frame-Options','DENY')
if(req.method==='GET')return landing(req,res)
res.setHeader('Content-Type','application/json')
const out=x=>res.end(JSON.stringify(x))
try{
requireThat(req.url.startsWith('/api/')&&req.method==='POST'&&req.headers.origin===base&&req.headers['content-type']==='application/json')
req.setEncoding('utf8');let raw='';for await(let b of req){raw+=b;requireThat(raw.length<160000)}
let d=JSON.parse(raw),a=req.url.slice(5),now=Date.now(),email=String(d.email||'').trim().toLowerCase(),key=hash((req.headers.cookie||'').match(/(?:^|; )academy=([a-f0-9]+)/)?.[1]||'')
let u=q('SELECT m.* FROM members m JOIN sessions s ON m.id=s.id WHERE s.hash=? AND s.until>?').get(key,now)
if(a==='event'){
requireThat(['home','step0','step1','step2','step3','step4','step5','step6','step7','route','copy','register','plans','month','year','invite'].includes(d.event))
q("INSERT INTO funnel VALUES(date('now'),?,1) ON CONFLICT(day,event) DO UPDATE SET n=n+1").run(d.event);return out({})}
if(a==='certificate'){let c=q('SELECT name,cert,date,t FROM members WHERE cert=?').get(d.id);requireThat(c,'Certificado no encontrado.');return out(c)}
if(a==='context')return out({invited:!!lookup(cookieValue(req,'referral')),local,checkout:!!(env.STRIPE_PRODUCT&&env.STRIPE_SECRET)})
if(a==='send'){
requireThat(/^[a-z0-9_+.'-]+@[a-z0-9.-]+\.[a-z]{2,63}$/.test(email)&&email.length<=200&&!email.includes('..')&&!canonical(email).startsWith('@'),'Revisá tu dirección de correo.')
requireThat(local||(env.RESEND_KEY&&env.FROM),'El envío de correos aún no está configurado.')
limit('mail:'+canonical(email),6,3600000);limit('total',200,3600000)
q('DELETE FROM pending WHERE email IN (SELECT email FROM codes WHERE created<?)').run(now-600000)
q('DELETE FROM codes WHERE created<?').run(now-600000)
q('DELETE FROM sessions WHERE until<?').run(now)
requireThat(!q('SELECT 1 FROM codes WHERE email=? AND created>?').get(email,now-60000),'Esperá un minuto para reenviar.')
const code=String(randomInt(100000,1000000)),nonce=token()
const inviter=lookup(cookieValue(req,'referral'))||null
atomic(()=>{
 q('INSERT OR REPLACE INTO codes VALUES (?,?,?,0)').run(email,hash(nonce+code),now)
 q('INSERT OR REPLACE INTO pending VALUES(?,?,?)').run(email,hash(nonce),inviter)
})
try{
 if(local)console.log('Correo local',email,code)
 else{
 const r=await fetch('https://api.resend.com/emails',{method:'POST',signal:AbortSignal.timeout(10000),headers:{Authorization:'Bearer '+env.RESEND_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:env.FROM,to:[email],subject:'Tu código de acceso a Aplica',text:'Este código vence en 10 minutos. No lo compartas. Si no lo solicitaste, ignorá este correo. Código: '+code})})
 if(!r.ok)throw Error()
 }
}catch{q('DELETE FROM codes WHERE email=? AND created=?').run(email,now);throw new InputError('No pudimos enviar el código. Intentá de nuevo.')}
return out({nonce})
}
if(a==='verify'){
let c=q('SELECT * FROM codes JOIN pending USING(email) WHERE email=?').get(email)
requireThat(c&&typeof d.nonce==='string'&&hash(d.nonce)===c.nonce,'Pedí un nuevo código desde este navegador.')
q('UPDATE codes SET tries=tries+1 WHERE email=?').run(email)
requireThat(c.created>now-600000&&c.tries<5&&c.hash===hash(d.nonce+String(d.code)),'Código incorrecto o vencido. Revisalo o pedí otro.')
const sid=token()
u=atomic(()=>{
 let member=q('SELECT m.* FROM members m JOIN identities i ON m.id=i.member WHERE i.addr=?').get(canonical(email))
 if(!member){
 requireThat(typeof d.name==='string'&&d.name.trim().length>=2&&d.name.length<=70,'No encontramos tu cuenta. Completá el diagnóstico para crearla.')
 requireThat([0,1,2,3].includes(d.t)&&[0,1,2,3,4].includes(d.goal)&&[0,1,2].includes(d.level)&&[10,15,30].includes(d.time))
 const id=token(),ref=c.inviter||null
 q('INSERT INTO members(id,email,name,ref,t,level,goal,time) VALUES(?,?,?,?,?,?,?,?)').run(id,email,d.name.trim(),ref,d.t,d.level,d.goal,d.time)
 q('INSERT INTO identities VALUES(?,?)').run(canonical(email),id)
 q('INSERT INTO route VALUES(?,?,?)').run(id,[0,1,2].includes(d.task)?d.task:0,-1)
 q('INSERT INTO preferences VALUES(?,?,?,?)').run(id,[0,1,2].includes(d.barrier)?d.barrier:0,[0,1,2].includes(d.role)?d.role:0,Number.isInteger(d.known)&&d.known>=0&&d.known<=15?d.known:0)
 member=q('SELECT * FROM members WHERE id=?').get(id)
 }
 q('DELETE FROM codes WHERE email=?').run(email)
 q('DELETE FROM pending WHERE email=?').run(email)
 q('DELETE FROM sessions WHERE hash=?').run(key)
 q('INSERT INTO sessions VALUES(?,?,?)').run(hash(sid),member.id,now+604800000)
 return member
})
res.setHeader('Set-Cookie',[cookie('academy',sid,604800),cookie('referral','',0)])
}
if(a==='logout'){res.setHeader('Set-Cookie',[cookie('academy','',0),cookie('referral','',0)]);q('DELETE FROM sessions WHERE hash=?').run(key);return out({})}
if(a==='me'&&!u)return out(null)
requireThat(u,'Volvé a ingresar.')
let state=await access(u)
if(['me','verify'].includes(a))return out(state)
if(a==='portal'&&u.customer)return out({url:(await stripe('billing_portal/sessions',{customer:u.customer,return_url:base})).url})
if(a==='buy'){limit('buy:'+u.id,1,15000);
requireThat(!state.access&&['month','year'].includes(d.plan)&&env.STRIPE_PRODUCT,'La suscripción no está disponible.')
if(!u.customer){u.customer=(await stripe('customers',{email:u.email})).id;q('UPDATE members SET customer=? WHERE id=?').run(u.customer,u.id)}
const p='line_items[0][price_data]';let r=await stripe('checkout/sessions',{customer:u.customer,mode:'subscription',success_url:base,cancel_url:base,'line_items[0][quantity]':1,[p+'[currency]']:'usd',[p+'[product]']:env.STRIPE_PRODUCT,[p+'[recurring][interval]']:d.plan,[p+'[unit_amount]']:d.plan==='month'?3300:24900});return out({url:r.url})}
requireThat(state.access,'Acceso bloqueado.')
if(['journal','lab','review'].includes(a)){
 requireThat(u.t===1)
 const seed=parseInt(u.id.slice(0,6),16)%17
 const portfolio=()=>Object.fromEntries(q('SELECT i,w FROM labs WHERE owner=?').all(u.id).map(row=>[row.i,JSON.parse(row.w)]))
 const rev=q('SELECT * FROM reviews WHERE owner=?').get(u.id)
 if(a==='journal')return out({...portfolio(),seed,review:rev?.feedback||null})
 requireThat(!u.cert&&rev?.status!=='pending','La carpeta está cerrada durante la revisión.')
 const all=portfolio()
 if(a==='review'){
 requireThat(Array.from({length:8},(_,i)=>all[i]?.pass&&!grade(seed,i,all[i]).length).every(Boolean),'Revisá los ocho casos.')
 q('INSERT OR REPLACE INTO reviews VALUES(?,?,?)').run(u.id,'pending','Entrega recibida. Queda pendiente la revisión y la defensa.')
 return out({})
 }
 const {i,w,send}=d
 requireThat(Number.isInteger(i)&&i>=0&&i<8&&w&&typeof send==='boolean')
 requireThat(i!==7||Array.from({length:7},(_,j)=>all[j]?.pass).every(Boolean),'Completá los primeros siete casos.')
 const work={}
 for(const f of ['ask','reply','audit','retry','change','memo']){requireThat(typeof w[f]==='string'&&w[f].length<=3500);work[f]=w[f]}
 requireThat(Array.isArray(w.nums)&&w.nums.length===cases(seed)[i][7].length&&w.nums.every(v=>typeof v==='string'&&v.length<=30))
 requireThat(Array.isArray(w.forecasts)&&w.forecasts.length<=3&&w.forecasts.every(x=>typeof x==='string'&&x.trim()&&x.length<=150))
 Object.assign(work,{nums:w.nums,forecasts:w.forecasts,round:w.forecasts.length})
 const errors=send?grade(seed,i,work):[]
 work.pass=send?!errors.length:!!all[i]?.pass&&JSON.stringify({...work,pass:true})===JSON.stringify(all[i])
 q('INSERT OR REPLACE INTO labs VALUES(?,?,?)').run(u.id,i,JSON.stringify(work))
 return out({work,errors})
}
requireThat(u.t!==1||!['exam','done'].includes(a),'Finanzas requiere entrega y defensa.')
if(a==='draft'){requireThat(typeof d.draft==='string'&&d.draft.length<=2200);q('INSERT OR REPLACE INTO projects VALUES(?,?)').run(u.id,d.draft);return out({})}
if(a==='course')return out({source:course})
if(a==='done'){requireThat([0,1,2,3].includes(d.lesson)&&[1,0,0,1][d.lesson]===d.choice,'Revisá la práctica antes de avanzar.');q('UPDATE members SET done=done | ? WHERE id=?').run(1<<d.lesson,u.id)}
else if(a==='exam'){requireThat(u.done===15&&d.answers==='0110'+(u.t%2),'Repasá las prácticas y volvé a intentarlo.');q('UPDATE members SET cert=?,date=? WHERE id=? AND cert IS NULL').run(token(),new Date().toISOString().slice(0,10),u.id)}
else throw Error('Ruta inválida')
return out(await access(q('SELECT * FROM members WHERE id=?').get(u.id)))
}catch(e){res.statusCode=400;out({error:e instanceof InputError?e.message:'Revisá los datos e intentá de nuevo.'})}
})
if(env.NODE_ENV!=='test')server.listen(Number(env.PORT||3000),local?'127.0.0.1':'0.0.0.0')
