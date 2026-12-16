import {DatabaseSync} from 'node:sqlite'
import {randomBytes,randomInt,createHash} from 'node:crypto'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
const env=process.env,base=env.ORIGIN||'http://localhost:3000',db=new DatabaseSync(env.DB_PATH||'academy.sqlite'),html=readFileSync('index.html','utf8')
const start=html.indexOf('const practice='),tail=html.indexOf('function credential(')
const client=html.slice(0,start)+'async function loadCourse(){if(typeof study==="undefined"){let s=document.createElement("script");s.textContent=(await api("course")).source;document.body.append(s)}}'+html.slice(tail)
const course=html.slice(start,tail).replace(/if\(demo\)\{if\(a!==.*?else user=/,'user=')
db.exec(`CREATE TABLE IF NOT EXISTS members(id TEXT PRIMARY KEY,email TEXT UNIQUE,name TEXT,ref TEXT,t INTEGER,level INTEGER,goal INTEGER,time INTEGER,done INTEGER DEFAULT 0,cert TEXT UNIQUE,date TEXT,customer TEXT);
CREATE TABLE IF NOT EXISTS preferences(member TEXT PRIMARY KEY,barrier INTEGER,role INTEGER,known INTEGER);CREATE TABLE IF NOT EXISTS route(member TEXT PRIMARY KEY,task INTEGER,answer INTEGER);CREATE TABLE IF NOT EXISTS funnel(day TEXT,event TEXT,n INTEGER,PRIMARY KEY(day,event));CREATE TABLE IF NOT EXISTS codes(email TEXT PRIMARY KEY,hash TEXT,created INTEGER,tries INTEGER);
CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY,id TEXT,until INTEGER);`)
const q=s=>db.prepare(s),token=()=>randomBytes(24).toString('hex'),hash=s=>createHash('sha256').update(s).digest('hex')
function requireThat(ok,message='Solicitud inválida'){if(!ok)throw Error(message)}
async function stripe(path,body){requireThat(env.STRIPE_SECRET,'Los pagos todavía no están habilitados.');let r=await fetch('https://api.stripe.com/v1/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+env.STRIPE_SECRET},body:body?new URLSearchParams(body):undefined});requireThat(r.ok,'No se pudo acceder a Stripe.');return r.json()}
async function access(u){
let count=q('SELECT count(*) AS n FROM members WHERE ref=?').get(u.id).n
let paid=false
if(u.customer){let r=await stripe('subscriptions?customer='+u.customer+'&status=active');paid=r.data.some(s=>s.items.data.some(i=>i.price.currency==='usd'&&i.price.recurring.interval_count===1&&({month:3300,year:24900})[i.price.recurring.interval]===i.price.unit_amount&&i.price.product===env.STRIPE_PRODUCT))}
return {...u,...q('SELECT barrier,role,known FROM preferences WHERE member=?').get(u.id),...q('SELECT task,answer FROM route WHERE member=?').get(u.id),email:undefined,customer:!!u.customer,count,access:paid||count>=5}}
const limits=new Map()
export const server=createServer(async(req,res)=>{
res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Content-Type-Options','nosniff')
if(req.method==='GET'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(client.replace('function dashboard(){','async function dashboard(){if(user?.access)await loadCourse();'))}
res.setHeader('Content-Type','application/json')
const out=x=>res.end(JSON.stringify(x))
try{
requireThat(req.method==='POST'&&req.headers.origin===base&&req.headers['content-type']==='application/json')
let raw='';for await(let b of req){raw+=b;requireThat(raw.length<4096)}
let d=JSON.parse(raw),a=req.url.slice(5),now=Date.now(),email=String(d.email||'').trim().toLowerCase(),key=hash((req.headers.cookie||'').match(/(?:^|; )academy=([a-f0-9]+)/)?.[1]||'')
let u=q('SELECT m.* FROM members m JOIN sessions s ON m.id=s.id WHERE s.hash=? AND s.until>?').get(key,now)
if(a==='event'){
requireThat(['home','step0','step1','step2','step3','step4','step5','step6','step7','route','copy','register','plans','month','year','invite'].includes(d.event))
q("INSERT INTO funnel VALUES(date('now'),?,1) ON CONFLICT(day,event) DO UPDATE SET n=n+1").run(d.event);return out({})}
if(a==='certificate'){let c=q('SELECT name,cert,date,t FROM members WHERE cert=?').get(d.id);requireThat(c,'Certificado no encontrado.');return out(c)}
if(a==='send'){
requireThat(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)&&email.length<200)
requireThat(env.RESEND_KEY&&env.FROM,'El envío de correos aún no está configurado.')
let slot=Math.floor(now/3600000);limits.delete(slot-1);limits.set(slot,(limits.get(slot)||0)+1);requireThat(limits.get(slot)<=200,'Probá más tarde.')
requireThat(!q('SELECT 1 FROM codes WHERE email=? AND created>?').get(email,now-60000),'Esperá un minuto para reenviar.')
let code=String(randomInt(100000,1000000));q('INSERT OR REPLACE INTO codes VALUES (?,?,?,0)').run(email,hash(code),now)
let r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env.RESEND_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:env.FROM,to:[email],subject:'Tu acceso a Aplica',text:'Código de acceso válido por 10 minutos: '+code})});requireThat(r.ok,'No se pudo enviar el código.');return out({})}
if(a==='verify'){
let c=q('SELECT * FROM codes WHERE email=?').get(email);q('UPDATE codes SET tries=tries+1 WHERE email=?').run(email)
requireThat(c&&c.created>now-600000&&c.tries<5&&c.hash===hash(String(d.code)),'Código inválido o vencido.')
q('DELETE FROM codes WHERE email=?').run(email)
u=q('SELECT * FROM members WHERE email=?').get(email)
if(!u){requireThat(typeof d.name==='string'&&d.name.trim().length>=2&&d.name.length<=70,'Creá tu cuenta primero.');requireThat([0,1,2,3].includes(d.t)&&[0,1,2,3,4].includes(d.goal)&&[0,1,2].includes(d.level)&&[10,15,30].includes(d.time))
let ref=q('SELECT id FROM members WHERE id=?').get(d.ref||'')?.id||null
q('INSERT INTO members(id,email,name,ref,t,level,goal,time) VALUES(?,?,?,?,?,?,?,?)').run(token(),email,d.name,ref,d.t,d.level,d.goal,d.time)
u=q('SELECT * FROM members WHERE email=?').get(email)
q('INSERT INTO route VALUES(?,?,?)').run(u.id,[0,1,2].includes(d.task)?d.task:0,[-1,0,1,2].includes(d.answer)?d.answer:-1)
q('INSERT INTO preferences VALUES(?,?,?,?)').run(u.id,[0,1,2].includes(d.barrier)?d.barrier:0,[0,1,2].includes(d.role)?d.role:0,Number.isInteger(d.known)&&d.known>=0&&d.known<=15?d.known:0)}
let sid=token();q('INSERT INTO sessions VALUES(?,?,?)').run(hash(sid),u.id,now+604800000);res.setHeader('Set-Cookie','academy='+sid+'; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800'+(base.startsWith('https')?'; Secure':''))}
if(a==='logout'){q('DELETE FROM sessions WHERE hash=?').run(key);return out({})}
if(a==='me'&&!u)return out(null)
requireThat(u,'Volvé a ingresar.')
let state=await access(u)
if(['me','verify'].includes(a))return out(state)
if(a==='portal'&&u.customer)return out({url:(await stripe('billing_portal/sessions',{customer:u.customer,return_url:base})).url})
if(a==='buy'){
requireThat(!state.access&&['month','year'].includes(d.plan)&&env.STRIPE_PRODUCT,'La suscripción no está disponible.')
if(!u.customer){u.customer=(await stripe('customers',{email:u.email})).id;q('UPDATE members SET customer=? WHERE id=?').run(u.customer,u.id)}
const p='line_items[0][price_data]';let r=await stripe('checkout/sessions',{customer:u.customer,mode:'subscription',success_url:base,cancel_url:base,'line_items[0][quantity]':1,[p+'[currency]']:'usd',[p+'[product]']:env.STRIPE_PRODUCT,[p+'[recurring][interval]']:d.plan,[p+'[unit_amount]']:d.plan==='month'?3300:24900});return out({url:r.url})}
requireThat(state.access,'Acceso bloqueado.')
if(a==='course')return out({source:course})
if(a==='done'){requireThat([0,1,2,3].includes(d.lesson));q('UPDATE members SET done=done | ? WHERE id=?').run(1<<d.lesson,u.id)}
else if(a==='exam'){requireThat(u.done===15&&d.answers==='0110'+(u.t%2),'Repasá las prácticas y volvé a intentarlo.');q('UPDATE members SET cert=?,date=? WHERE id=? AND cert IS NULL').run(token(),new Date().toISOString().slice(0,10),u.id)}
else throw Error('Ruta inválida')
return out(await access(q('SELECT * FROM members WHERE id=?').get(u.id)))
}catch(e){res.statusCode=400;out({error:/^[A-ZÁÉÍÓÚ]/.test(e.message)&&!e.code?e.message:'Revisá los datos e intentá de nuevo.'})}
})
if(env.NODE_ENV!=='test')server.listen(Number(env.PORT||3000))
