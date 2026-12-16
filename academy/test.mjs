import test from 'node:test'
import assert from 'node:assert/strict'
process.env.NODE_ENV='test';process.env.DB_PATH=':memory:';process.env.RESEND_KEY='mock';process.env.FROM='test'
const {server}=await import('./server.mjs')
const real=fetch;let code
global.fetch=async(url,o)=>{assert.equal(url,'https://api.resend.com/emails');code=JSON.parse(o.body).text.slice(-6);return {ok:true}}
test('verified referrals, access, exam and public certificate',async ctx=>{
server.listen(0);ctx.after(()=>server.close());let base='http://localhost:'+server.address().port
let page=await(await real(base)).text();assert(!page.includes("0110"));new Function(page.split('<script>')[1].split('</script>')[0])
let cookie=''
async function post(a,d={}){let r=await real(base+'/api/'+a,{method:'POST',headers:{'Content-Type':'application/json',origin:'http://localhost:3000',cookie},body:JSON.stringify(d)});if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return r.json()}
async function signup(i,ref){let email=i+'@example.com';await post('send',{email});return post('verify',{email,ref,code,name:'Test',t:1,goal:4,level:1,time:10,task:2,answer:1,barrier:1,role:2,known:5})}
let u=await signup(0),first=cookie;assert(u.id);assert.equal(u.known,5);assert.equal(u.role,2);assert.equal(u.barrier,1);assert.equal(u.goal,4);assert.equal(u.task,2);assert.equal(u.answer,1);assert.deepEqual(await post('event',{event:'step4'}),{});assert((await post('event',{event:'other'})).error);assert((await post('course')).error)
for(let i=1;i<=5;i++)await signup(i,u.id)
await signup(1,u.id);cookie=first;assert.equal((await post('me')).count,5);new Function((await post('course')).source)
assert((await post('exam',{answers:'01101'})).error)
for(let lesson=0;lesson<4;lesson++)await post('done',{lesson})
assert((await post('exam',{answers:'1111'})).error)
let cert=(await post('exam',{answers:'01101'})).cert;assert(cert);cookie='';assert.equal((await post('certificate',{id:cert})).name,'Test')
})
