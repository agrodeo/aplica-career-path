import test from 'node:test'
import assert from 'node:assert/strict'
process.env.NODE_ENV='test';process.env.DB_PATH=':memory:';process.env.RESEND_KEY='mock';process.env.FROM='test';process.env.ORIGIN='http://localhost:3000'
const {server}=await import('./server.mjs')
const real=fetch;let code
global.fetch=async(url,o)=>{assert.equal(url,'https://api.resend.com/emails');code=JSON.parse(o.body).text.slice(-6);return {ok:true}}
test('registro, enlaces, verificación, sesiones, referidos y credenciales',async ctx=>{
server.listen(0);ctx.after(()=>server.close());let base='http://localhost:'+server.address().port
let page=await(await real(base)).text();assert(!page.includes("0110"));new Function(page.split('<script>')[1].split('</script>')[0])
function browser(){
 const jar=new Map()
 async function call(path,d){
 let r=await real(base+path,{redirect:'manual',method:d?'POST':'GET',headers:{'Content-Type':'application/json',origin:'http://localhost:3000',cookie:[...jar].map(x=>x.join('=')).join('; ')},body:JSON.stringify(d)})
 for(let c of r.headers.getSetCookie()){let [k,v]=c.split(';')[0].split('=');jar.set(k,v)}
 return d?r.json():r.headers.get('location')
 }
 const post=(a,d={})=>call('/api/'+a,d)
 async function signup(email){let {nonce}=await post('send',{email});assert(nonce);let data={nonce,code,email,name:'Test',t:1,goal:4,level:1,time:10,task:2,answer:1,barrier:1,role:2,known:5}
 assert((await post('verify',{...data,code:'000000'})).error)
 let u=await post('verify',data);assert(!u.error,u.error);assert((await post('verify',data)).error);return u}
 return {post,signup,call}
}
let {post,signup}=browser(),u=await signup('fausto.test@gmail.com'),link=new URL(u.inviteUrl).pathname
assert.equal(u.known,5);assert.equal(u.role,2);assert.equal(u.barrier,1);assert.equal(u.goal,4);assert.equal(u.task,2)
assert.deepEqual(await post('event',{event:'step4'}),{});assert((await post('event',{event:'other'})).error);assert((await post('course')).error)
assert.equal(await browser().call('/i/invalid'),'/?invite=invalid')
for(let i=0;i<=5;i++){
 let b=browser();assert.equal(await b.call(link),'/?invite=ok');await b.call('/');assert((await b.post('context')).invited)
 await b.signup(i?i+'@example.com':'faustotest+alias@gmail.com')
 assert.equal((await post('me')).count,i);assert.equal((await post('me')).access,i===5)
}
assert.equal((await post('me')).count,5);new Function((await post('course')).source)
assert((await post('exam',{answers:'01101'})).error)
assert((await post('done',{lesson:0,choice:0})).error)
await post('draft',{draft:'Informe'});assert.equal((await post('me')).draft,'Informe');assert((await post('draft',{draft:'a'.repeat(2201)})).error)
for(let lesson=0;lesson<4;lesson++)await post('done',{lesson,choice:[1,0,0,1][lesson]})
assert((await post('exam',{answers:'1111'})).error)
let cert=(await post('exam',{answers:'01101'})).cert;assert(cert);await post('logout');assert.equal(await post('me'),null);assert.equal((await post('certificate',{id:cert})).name,'Test')
})
