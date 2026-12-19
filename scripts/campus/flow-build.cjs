const fs=require('fs'),vm=require('vm'),assert=require('assert')
let src=fs.readFileSync('catalog.js','utf8')
let ctx=vm.createContext({})
const {sortRequests,batchDemo}=vm.runInContext(src.slice(src.indexOf('const batchDemo'),src.indexOf('function automationPanel'))+';({sortRequests,batchDemo})',ctx)
let names=['Iniciar prueba','Campos simulados','Validar y clasificar']
let raw='return '+JSON.stringify(batchDemo,null,2)+'.map(json=>({json}));'
let logic='const limite=100;\n'+sortRequests.toString()+'\nreturn sortRequests($input.all().map(item=>item.json),limite).map(json=>({json}));'
let flow={name:'Aplica - Compras simuladas',active:false,settings:{executionOrder:'v1'},nodes:names.map((name,k)=>({id:'c78fda89-13ae-4599-8d97-23cb0000000'+k,name,type:k?'n8n-nodes-base.code':'n8n-nodes-base.manualTrigger',typeVersion:k?2:1,position:[k*290,0],parameters:k?{mode:'runOnceForAllItems',jsCode:k===1?raw:logic}:{}})),connections:{}}
for(let k=0;k<2;k++)flow.connections[names[k]]={main:[[{node:names[k+1],type:'main',index:0}]]}
let result=new Function('$input',logic)({all:new Function(raw)})
assert.equal(result.length,8)
assert.equal(result.filter(x=>x.json.ruta==='Revisar').length,5)
assert.equal(sortRequests(batchDemo,80).filter(x=>x.ruta==='Revisar').length,6)
fs.writeFileSync('aplica-compras.json',JSON.stringify(flow,null,2))
