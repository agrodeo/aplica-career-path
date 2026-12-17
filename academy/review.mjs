import {DatabaseSync} from 'node:sqlite'
import {randomBytes} from 'node:crypto'
import {cases,grade} from './finance.mjs'
const db=new DatabaseSync(process.env.DB_PATH||'academy.sqlite')
const [action,id,notes,...values]=process.argv.slice(2)
const sql=s=>db.prepare(s)
if(action==='list'){console.table(sql("SELECT owner,name FROM reviews JOIN members ON owner=id WHERE status='pending'").all());process.exit()}
db.exec('BEGIN IMMEDIATE')
try{
 const review=sql("SELECT * FROM reviews WHERE owner=? AND status='pending'").get(id)
 if(!review)throw Error('No hay revisión pendiente')
 const seed=parseInt(id.slice(0,6),16)%17
 const rows=sql('SELECT i,w FROM labs WHERE owner=? ORDER BY i').all(id)
 if(rows.length!==8)throw Error('Faltan casos')
 for(const {i,w} of rows){
 const work=JSON.parse(w)
 if(!work.pass||grade(seed,i,work).length)throw Error('Caso incompleto')
 if(action==='show')console.log(JSON.stringify({case:cases(seed)[i],work},null,2))
 }
 if(action!=='show'){
 if(!['return','approve'].includes(action)||!notes||notes.length<30)throw Error('Usá return o approve con una devolución detallada')
 const scores=values.map(Number)
 if(action==='approve'){
 if(scores.length!==4||!scores.every(v=>Number.isInteger(v)&&v>=15&&v<=25)||scores.reduce((a,b)=>a+b,0)<80)throw Error('No alcanza el umbral')
 sql("UPDATE members SET cert=?,date=? WHERE id=? AND cert IS NULL AND t=1").run(randomBytes(24).toString('hex'),new Date().toISOString().slice(0,10),id)
 }
 const message=notes+(scores.length?' · Puntaje por criterio '+scores.join(' / '):'')
 sql('UPDATE reviews SET status=?,feedback=? WHERE owner=?').run(action,message,id)
 console.log('Revisión guardada')
 }
 db.exec('COMMIT')
}catch(e){db.exec('ROLLBACK');throw e}
