import {readFileSync,writeFileSync} from 'node:fs'
import {randomUUID,createHash} from 'node:crypto'
const [file,registry='public/registro.json']=process.argv.slice(2)
const {name,scores,oral,filesValidated,consent,portfolio}=JSON.parse(readFileSync(file,'utf8'))
if(!name?.trim()||name.length>90||oral!==true||filesValidated!==true||consent!==true||scores.length!==4||!scores.every(x=>Number.isInteger(x)&&x>=15&&x<=25)||scores.reduce((x,y)=>x+y,0)<80)throw Error('Falta validación, consentimiento o puntaje')
const p=JSON.parse(readFileSync(portfolio,'utf8'))
if(!p.ml?.pass||![0,1,2,3,4,5,6,7].every(i=>p.labs[i]?.pass&&(i>=6||p.core[i]?.pass)))throw Error('Faltan prácticas')
const db=JSON.parse(readFileSync(registry,'utf8')),id=randomUUID(),raw=Buffer.from(JSON.stringify({id,name:name.trim(),date:new Date().toISOString().slice(0,10),course:'FIN-IA-1'}))
db[id]=createHash('sha256').update(raw).digest('hex')
writeFileSync(registry,JSON.stringify(db,null,2)+'\n')
console.log('https://agrodeo.github.io/aplica-career-path/academia.html#cred='+raw.toString('base64url'))
