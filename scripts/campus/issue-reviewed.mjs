// Run only from a trusted checkout. Never load student code or publish review files.
import fs from 'node:fs'
import vm from 'node:vm'
import {randomUUID,createHash} from 'node:crypto'
const [reviewPath,packPath,registry='public/registro.json']=process.argv.slice(2)
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'))
const review=read(reviewPath),pack=read(packPath)
const guard=(ok,msg)=>{if(!ok)throw Error(msg)}
const {name,oral,filesValidated,consent,scores,criticalError,course}=review
guard(typeof name==='string'&&name.trim()&&name.length<=90&&oral===true&&filesValidated===true&&consent===true&&criticalError===false,'Faltan controles de la defensa')
guard(Array.isArray(scores)&&scores.length===4&&scores.every(x=>Number.isInteger(x)&&x>=15&&x<=25)&&scores.reduce((s,x)=>s+x,0)>=80,'Puntaje insuficiente')
guard(pack.version===2&&course===pack.course,'Curso o versión incorrectos')
const source=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8')
const ctx=vm.createContext({pack,numberVal:x=>num(x)})
const api=vm.runInContext(source('catalog.js')+'\n'+source('challenge.js')+'\n'+source('depth.js')+`
function rec(){return {routes:{[courseCodes.indexOf(pack.course)]:pack.work}}}
;({courseCodes,seminars,degrees,artifactError,audited,projectInfo,writtenCheck,freshCase})`,ctx)
const k=api.courseCodes.indexOf(course),w=pack.work,a=w.assessment
guard(k>=0&&Number.isInteger(a.v)&&a.v>=1&&a.v<=18,'Examen incorrecto')
const test=api.freshCase(k,a.v).slice(2)
const num=x=>/^-?\d+([.,]\d+)?$/.test(String(x).trim())?Number(String(x).replace(',','.')):NaN
guard(api.seminars[k].every((s,i)=>{
 const l=w.labs?.[i]
 return l?.passed===true&&Math.abs(num(l.a)-s[7][1])<.005&&Math.abs(num(l.b)-s[8][1])<.005&&l.reason?.trim().split(/\s+/).length>=20&&l.change?.trim().split(/\s+/).length>=15
}),'Faltan talleres o los cálculos no coinciden')
const hits=test.filter((q,i)=>i<2?Math.abs(num(a.answers[i])-q[1])<.005:a.answers[i]===1).length
guard(hits>=4&&a.score===hits,'El examen no coincide con el resultado')
if(k===3){
 const f=pack.finance
 guard(f.score>=8&&f.score<=10&&f.ml?.pass&&f.project?.[9]?.length>=160&&Array.from({length:8},(_,j)=>f.passed[j]>=8&&f.labs[j]?.pass&&(j>=6||f.core[j]?.pass)).every(Boolean),'Falta evidencia financiera')
}else{
 guard(w.done&&api.audited(k)&&api.degrees[k][5].every(i=>w.units[i]===true)&&!api.writtenCheck(k,w.memo)&&Math.abs(num(w.number)-api.projectInfo[k][4])<.005&&!api.artifactError(k,w.artifact),'Entrega incompleta')
 if(k===2)guard(w.runs?.[80]&&w.runs?.[100],'Faltan pruebas de límites')
 if(k===4)guard([4,4,3].every((len,i)=>w.traces?.[i]?.length===len),'Faltan trazas')
}
const db=read(registry),id=randomUUID()
const raw=Buffer.from(JSON.stringify({id,name:name.trim(),date:new Date().toISOString().slice(0,10),course}))
guard(db&&typeof db==='object'&&!Array.isArray(db),'Registro incorrecto')
db[id]=createHash('sha256').update(raw).digest('hex')
fs.writeFileSync(registry,JSON.stringify(db,null,2)+'\n')
console.log('https://agrodeo.github.io/aplica-career-path/academia.html#cred='+raw.toString('base64url'))
