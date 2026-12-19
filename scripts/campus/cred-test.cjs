const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert'),{spawnSync}=require('node:child_process'),path=require('node:path')
const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'academy-'))
const child=(f,...args)=>spawnSync(process.execPath,[path.join(__dirname,f),...args],{env:{...process.env,QA_TMP:tmp},encoding:'utf8'})
async function main(){
 const run=child('route.cjs');assert.equal(run.status,0,run.stderr)
 const reg=tmp+'/registro.json',review=tmp+'/review.json'
 fs.writeFileSync(reg,'{}')
 const src=fs.readFileSync(fs.existsSync(__dirname+'/academia.html')?__dirname+'/academia.html':__dirname+'/../../public/academia.html','utf8').split('<script>')[1].split('</script>')[0]
 for(let k=0;k<5;k++){
 const file=tmp+'/'+k+'.json',course=JSON.parse(fs.readFileSync(file)).course
 const r={name:'Ejemplo privado',course,scores:[20,20,20,20],consent:true,oral:true,filesValidated:true,criticalError:false}
 fs.writeFileSync(review,JSON.stringify({...r,consent:false}));assert.notEqual(child('issue-reviewed.mjs',review,file,reg).status,0)
 fs.writeFileSync(review,JSON.stringify(r))
 const result=child('issue-reviewed.mjs',review,file,reg);assert.equal(result.status,0,result.stderr)
 const href=result.stdout.trim(),nodes={},node=id=>nodes[id]??={scrollIntoView(){}}
 const env={document:{getElementById:node,querySelector:node},window:{addEventListener(){}},fetch:async()=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(reg))}),localStorage:{getItem(){},setItem(){}},sessionStorage:{getItem(){},removeItem(){}},crypto,URL,URLSearchParams,location:new URL(href.split('#')[0]),structuredClone,TextDecoder,atob,setTimeout,clearTimeout,scrollTo(){}}
 vm.createContext(env);vm.runInContext(src,env)
 const verify=()=>vm.runInContext('verifyCert('+JSON.stringify(href.split('#cred=')[1])+')',env)
 await verify()
 assert(node('app').innerHTML.includes('Ejemplo privado'))
 const link=new URL(node('app').innerHTML.match(/href="(https:\/\/www.linkedin.com[^"]+)"/)[1].replaceAll('&amp;','&'))
 assert.equal(link.searchParams.get('certUrl'),href);assert(link.searchParams.get('name'))
 fs.writeFileSync(reg,'{}');await verify();assert(node('feedback').textContent.includes('no figura activa'))
 }
 console.log('Five private fixtures passed consent, review, verification, LinkedIn and revocation')
}
main().finally(()=>fs.rmSync(tmp,{recursive:true,force:true}))
