import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { chromium } from '../worker/node_modules/playwright/index.mjs';
const root=resolve('dist/client');
const fallback=process.env.TEST_STATIC_PAGES==='true'?'index.html':'_shell.html';
const types={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.html':'text/html'};
const server=createServer(async(req,res)=>{try{const path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(path!==root&&!path.startsWith(root+'/'))throw Error();let file;try{file=await readFile(path);res.setHeader('Content-Type',types[extname(path)]??'application/octet-stream');}catch{file=await readFile(resolve(root,fallback));res.setHeader('Content-Type','text/html');}res.end(file);}catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({headless:true,executablePath:process.env.TEST_CHROMIUM_PATH,args:['--no-sandbox']});
const user={id:'00000000-0000-0000-0000-000000000011',aud:'authenticated',role:'authenticated',email:'ana@example.com',app_metadata:{provider:'email',providers:['email']},user_metadata:{},created_at:new Date().toISOString()};
const token=Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url')+'.'+Buffer.from(JSON.stringify({sub:user.id,aud:'authenticated',exp:Math.floor(Date.now()/1000)+3600,role:'authenticated'})).toString('base64url')+'.fixture';
const session={access_token:token,refresh_token:'fixture-refresh',token_type:'bearer',expires_in:3600,user};
let onboarding=null,loginRequests=0;
async function setup(page,acceptLogin){await page.route('https://ctdpjiyxcoytshegnpbc.supabase.co/**',async route=>{const req=route.request(); const url=new URL(req.url());let body=null,status=200;
 if(url.pathname.endsWith('/token')){loginRequests++;body=acceptLogin?session:{msg:'Invalid login credentials',code:'invalid_credentials'};status=acceptLogin?200:400;}
 else if(url.pathname.endsWith('/aplica_access'))body={plan:'pase_ar',confirmed:0,code:user.id};
 else if(url.pathname.endsWith('/aplica_ready'))body=true;
 else if(url.pathname.endsWith('/user'))body=user;
 else if(url.pathname.endsWith('/rpc/save_onboarding_profile')){onboarding=req.postDataJSON()._data;}
 else if(req.headers()['accept']?.includes('vnd.pgrst.object'))body=null;
 else body=[];
 await route.fulfill({status,headers:{'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Content-Range':'0-0/0'},body:JSON.stringify(body)});
});}
try {
 let page=await browser.newPage();await setup(page,false);await page.goto(origin+'/login');await page.getByLabel('Email',{exact:true}).fill('ana@example.com');await page.getByLabel('Contraseña',{exact:true}).fill('fixture-password');await page.getByRole('button',{name:'Ingresar',exact:true}).click();await page.getByRole('status').filter({hasText:'Invalid login credentials'}).waitFor();assert.ok(page.url().endsWith('/login'));await page.close();
 page=await browser.newPage();page.setDefaultTimeout(9000);page.on('pageerror',e=>console.error(e.message));await setup(page,true);await page.goto(origin+'/login');await page.getByLabel('Email',{exact:true}).fill('ana@example.com');await page.getByLabel('Contraseña',{exact:true}).fill('fixture-password');await page.getByRole('button',{name:'Ingresar',exact:true}).click();await page.waitForURL('**/jobs');assert.equal(loginRequests,2);
 await page.evaluate(()=>{localStorage.setItem('aplica-user-draft-v1',JSON.stringify({onboardingStep:10,name:'Ana',searchPreferences:{role:'Nurse',location:'Argentina',mode:'Presencial'}}));localStorage.setItem('aplica-profile-draft-v1',JSON.stringify({profile:{firstName:'Ana',lastName:'Perez',email:'ana@example.com',company:'Fixture',role:'Nurse',start:'2020-01-01',end:'2021-01-01'},selected:{roles:['Nurse'],skills:['Nursing'],mode:['Presencial'],employment:['Full-time'],seniority:[],industry:[]},consents:[true,true,false]}));});
 await page.goto(origin+'/onboarding');await page.getByRole('button',{name:'Guardar y seguir'}).click();await page.getByRole('heading',{name:'0 trabajos que encajan con tu perfil'}).waitFor();assert.equal(onboarding.profile.firstName,'Ana');assert.equal(onboarding.autoApplyAuthorized,false);assert.deepEqual(onboarding.roles,['Nurse']);assert.equal(onboarding.profile.isCurrent,false);
 // Complete a controlled application flow without sending applicant data to an employer.
 const fits=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,await page.url());
 await page.setViewportSize({width:390,height:844});
 await page.goto(origin+'/');
 const demo=page.locator('.product-demo-frame:not(.is-exiting)');
 for(const name of [/Subí tu CV/,/Analizando tu perfil/,/Buscando trabajos/,/Trabajos que encajan/,/Adaptando tu CV/,/Aplicando por vos/,/aplicaciones enviadas/,/Subí tu CV/]){
   await demo.getByRole('heading',{name}).waitFor();
   await fits();
   assert.ok(await demo.evaluate(el=>el.scrollWidth<=el.clientWidth+1 && el.scrollHeight<=el.clientHeight+1),String(name));
 }
 console.log('PASS: original animated walkthrough plays all seven stages and loops on mobile.');
 const fixtureJob = { id:'00000000-0000-0000-0000-000000000021', title:'Nurse', description:'Nursing role.', location:'Argentina', country:'ar', remote_type:'onsite', employment_type:'full-time', seniority:null, company_id:'company', is_active:true, auto_apply_eligible:true, application_schema_id:'schema', application_url:'https://example.com/apply', auto_apply_adapter:'greenhouse_public', discovered_at:new Date().toISOString(), published_at:null, companies:{name:'Beta Fixture',logo_url:null,last_scanned_at:new Date().toISOString()} };
 const prefs = { target_roles:['Nurse'], target_locations:['Argentina'], remote_allowed:false, hybrid_allowed:false, onsite_allowed:true, employment_types:['full_time'], seniority_levels:[], minimum_match_score:70 };
 let pilot=[],memory=[],choiceAnswers=[], attemptStatus='queued', enqueued=false, failHistory=false, activePlan=true, sentJobIds=null, writtenMatches=null;
 const application = () => ({id:'attempt-fixture',job_id:fixtureJob.id,status:attemptStatus,queued_at:new Date().toISOString(),verified_at:attemptStatus==='verified'?new Date().toISOString():null,adapter:'greenhouse_public',error_code:null,resume_variant_id:null,submission_reference:attemptStatus==='verified'?'CONFIRMED-FIXTURE':null,jobs:{title:fixtureJob.title,companies:{name:'Beta Fixture'},application_url:fixtureJob.application_url}});
 await page.route('https://ctdpjiyxcoytshegnpbc.supabase.co/rest/v1/**', async route => {
   const req=route.request(),url=new URL(req.url()),table=url.pathname.split('/').pop(); let body=[]; let status=200;
   if(table==='aplica_access') body={plan:activePlan?'pase_ar':null,code:user.id,confirmed:2};
   else if(table==='profiles') body={first_name:'Ana',last_name:'Perez',email:user.email,current_title:'Nurse',country:'Argentina'};
   else if(table==='experiences') body=[{title:'Nurse',company:'Fixture',achievements:[]}];
   else if(table==='skills') body=[{name:'Nursing'}];
   else if(table==='application_answers') { if(req.method()==='POST'){const rows=req.postDataJSON();if(rows[0].canonical_key.startsWith('memory:')) memory=rows;else choiceAnswers=rows;body=null;}else body=[...choiceAnswers,...memory.filter(a=>a.user_confirmed)]; }
   else if(table==='aplica_autopilot') body=pilot;
   else if(table==='aplica_auto_dispatch') body=[{attempt_id:'attempt-fixture'}];
   else if(table==='set_aplica_autopilot') {
     const args=req.postDataJSON();
     pilot=args.p_enabled?[{enabled:true,daily_limit:args.p_limit,prefs:args.p_prefs,valid_until:new Date(Date.now()+86400000).toISOString()}]:[];
     body=null;
   }
   else if(table==='job_preferences') body=prefs;
   else if(table==='jobs') body=[fixtureJob];
   else if(table==='job_matches') { if(req.method()==='POST'){writtenMatches=req.postDataJSON();body=null;}else body=writtenMatches??[]; }
   else if(table==='application_schemas') body=[{id:'schema',job_id:fixtureJob.id,valid:true,fields:[{canonicalKey:null,answerKey:'custom:english-test',label:'English Level*',type:'combobox',required:true,options:[{label:'B2 Upper intermediate',value:'code-b2'},{label:'C1 Advanced',value:'code-c1'}]},{canonicalKey:null,answerKey:'custom:background',label:'Tell us about your experience',type:'textarea',required:true},{canonicalKey:'email',answerKey:'email',type:'email',required:true},{canonicalKey:null,answerKey:'custom:source-fixture',label:'How did you hear about us?',type:'checkbox_group',required:true,options:[{label:'Website',value:'website'},{label:'Referral',value:'referral'}]}]}];
   else if(table==='subscriptions') body=activePlan?{plan_code:'beta',status:'active',plans:{name:'Beta',weekly_application_limit:25}}:null;
   else if(table==='auto_apply_consents') body={authorized:true,revoked_at:null};
   else if(table==='plans') body=[{code:'starter',name:'Starter real',price_amount:6.99,price_currency:'USD',billing_period:'weekly',weekly_application_limit:25,sort_order:0}];
   else if(table==='application_batches') body={id:'batch-fixture',total_selected:1,status:attemptStatus==='verified'?'completed':'open'};
   else if(table==='application_attempts') { if(failHistory && !url.searchParams.has('batch_id')){body={message:'Fixture database unavailable'};status=400;}else body=enqueued?[application()]:[]; }
   await route.fulfill({status,headers:{'Content-Type':'application/json','Content-Range':'0-0/0'},body:JSON.stringify(body)});
 });
 await page.route('https://ctdpjiyxcoytshegnpbc.supabase.co/functions/v1/start-auto-apply-batch', async route => {
   sentJobIds=route.request().postDataJSON().jobIds;enqueued=true;
   await route.fulfill({json:{status:'queued',batchId:'batch-fixture',results:{queued:1}}});
 });
 await page.goto(origin+'/jobs');
 await page.setViewportSize({width:390,height:844});
 await page.getByRole('button',{name:'Responder 3 preguntas',exact:true}).waitFor();
 await page.getByText('25 de 25 envíos disponibles',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Configurar envíos'}).click();
 const activate=page.getByRole('button',{name:'Activar postulaciones'});
 assert.ok(await activate.isDisabled());
 await page.getByLabel(/Autorizo a Aplica a enviar sin revisión/).check();
 await activate.click();
 await page.getByRole('button',{name:'Pausar envíos'}).click();
 await page.getByRole('button',{name:'Configurar envíos'}).waitFor();
 assert.equal(pilot.length,0);assert.equal(enqueued,false);
 await fits();
 await page.getByRole('button',{name:/Faltan respuestas/}).click();
 await page.getByRole('button',{name:'Responder 3 preguntas',exact:true}).waitFor();
 await page.getByRole('button',{name:/^Todas/}).click();
 const memoryToggle=page.getByRole('button',{name:/Respuestas para varias vacantes/});
 for (const level of ['B2','','B2']){
   await memoryToggle.click();
   await page.getByLabel(/Inglés según el MCER/).selectOption(level);
   await page.getByRole('button',{name:'Guardar para próximas vacantes'}).click();
   await page.getByText(/Preferencias guardadas/).waitFor();
   assert.equal(memory[0].user_confirmed,!!level);
   assert.equal(memory[0].text_value,level||null);
   assert.equal(enqueued,false);
   await page.getByRole('button',{name:level?'Responder 2 preguntas':'Responder 3 preguntas',exact:true}).waitFor();
 }
 await page.getByRole('button',{name:'Responder 2 preguntas',exact:true}).click();
 let calls=0;
 await page.route('https://aplica-drafts.faustosicilia123.workers.dev/draft',async route=>{
   const req=route.request();
   assert.equal(req.headers().authorization,'Bearer '+token);
   assert.equal(req.postData().includes(user.email),false);
   calls++;
   await route.fulfill({status:calls===1?429:200,headers:{'Access-Control-Allow-Origin':'*'},json:{value:'Draft from synthetic server response'}});
 });
 await page.setViewportSize({width:390,height:844});
 const aiButton=page.getByRole('button',{name:'Redactar con IA',exact:true});
 assert.equal(calls,0);
 await aiButton.click();
 await page.getByText(/Llegaste al límite/).waitFor();
 await aiButton.click();
 await page.getByText(/Borrador con IA de Aplica/).waitFor();
 assert.equal(await page.getByLabel('Tell us about your experience').inputValue(),'Draft from synthetic server response');
 assert.equal(choiceAnswers.length,0);
 await page.getByLabel('Tell us about your experience').fill('');
 await page.setViewportSize({width:1280,height:850});
 await page.getByRole('button',{name:'Preparar borrador con mi perfil'}).click();
 await page.getByText(/Base armada con tu perfil|Borrador con IA local/).waitFor();
 assert.equal(choiceAnswers.length,0);
 await page.getByLabel('Tell us about your experience').fill('Reviewed answer');
 await page.getByRole('button',{name:'Guardar respuestas',exact:true}).click();
 await page.getByText('Seleccioná al menos una opción para: How did you hear about us?',{exact:true}).waitFor();
 assert.equal(choiceAnswers.length,0);
 await page.getByRole('checkbox',{name:'Website',exact:true}).check();
 await page.getByRole('checkbox',{name:'Referral',exact:true}).check();
 await page.getByRole('button',{name:'Guardar respuestas',exact:true}).click();
 await page.getByText('Lista para Auto Apply',{exact:true}).waitFor();
 assert.equal(choiceAnswers[0].user_confirmed,true);
 assert.equal(choiceAnswers[0].text_value,'Reviewed answer');
 assert.deepEqual(JSON.parse(choiceAnswers[1].text_value),['website','referral']);
 assert.equal(await page.getByRole('button',{name:'Aplicar a 0',exact:true}).isDisabled(),true);
 await page.getByRole('checkbox',{name:'Seleccionar Nurse en Beta Fixture'}).check();
 await page.getByRole('button',{name:'Aplicar a 1',exact:true}).click();
 await page.waitForURL('**/applying?batch=batch-fixture');
 await page.getByText('En cola',{exact:true}).last().waitFor();
 assert.deepEqual(sentJobIds,[fixtureJob.id]);assert.equal(writtenMatches[0].hard_requirements_met,true);
 assert.equal(await page.getByText('Enviada',{exact:true}).count(),0);
 attemptStatus='verified';await page.reload();await page.getByText('Enviada',{exact:true}).waitFor();
 await page.goto(origin+'/applications');await page.getByRole('heading',{name:'Nurse',exact:true}).waitFor();
 await page.getByText('Referencia: CONFIRMED-FIXTURE',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Necesitan atención',exact:true}).click();await page.getByText('No hay postulaciones con este estado.',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Enviadas',exact:true}).click();await page.getByRole('heading',{name:'Nurse',exact:true}).waitFor();
 await page.getByLabel('Buscar postulaciones').fill('Beta Fixture');
 await page.getByLabel('Origen del envío').selectOption('automatic');
 await page.getByRole('heading',{name:'Nurse',exact:true}).waitFor();
 await page.getByText('Ver seguimiento',{exact:true}).click();
 await page.getByText(/Recepción confirmada/).waitFor();
 await fits();
 await page.setViewportSize({width:375,height:812});await fits();
 await page.setViewportSize({width:1280,height:850});
 await page.screenshot({path:'/tmp/aplica-applications-desktop.png',fullPage:true});
 failHistory=true;await page.reload();await page.getByRole('alert').filter({hasText:'No pudimos cargar tus postulaciones'}).waitFor();
 failHistory=false;enqueued=false;await page.reload();await page.getByText('Todavía no enviaste postulaciones con Aplica.',{exact:true}).waitFor();
 await page.goto(origin+'/settings');await page.getByRole('button',{name:'Cerrar sesión'}).waitFor();
 await page.goto(origin+'/profile');await page.getByRole('heading',{name:'Mi perfil'}).waitFor();
 activePlan=false;
 await page.route('https://ctdpjiyxcoytshegnpbc.supabase.co/functions/v1/aplica-checkout',route=>route.fulfill({json:{available:false}}));
 await page.evaluate(()=>localStorage.setItem('aplica-user-draft-v1',JSON.stringify({subscribed:true})));
 await page.goto(origin+'/jobs');await page.waitForURL('**/upgrade');
 await page.getByText('ARS 14.900',{exact:true}).waitFor();
 const pay=page.getByRole('button',{name:'Cobros en pausa'});await pay.waitFor();assert.equal(await pay.isDisabled(),true);
 await page.getByText('2 de 5 invitados',{exact:true}).waitFor();
 assert.ok((await page.getByLabel("Tu enlace").inputValue()).includes(user.id));
 assert.equal(await page.getByText('Simular error de pago',{exact:true}).count(),0);
 const invite=await page.getByLabel("Tu enlace").inputValue();
 assert.ok(decodeURIComponent(await page.getByRole("link",{name:"Compartir por WhatsApp"}).getAttribute("href")).includes(invite));
 let expected;
 await page.route('**/functions/v1/aplica-checkout',async route=>{
   const payload=route.request().postDataJSON();
   if(payload.action==="status")return route.fulfill({json:{available:true,amount:11920,serverTime:new Date().toISOString(),deadline:new Date(Date.now()+3600000).toISOString()}});
   expected=payload.expected;
   return route.fulfill({json:{changed:true}});
 });
 await page.setViewportSize({width:390,height:844});await page.reload();
 await page.getByText('ARS 11.920',{exact:true}).waitFor();
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 const subscribe=page.getByRole('button',{name:'Pagar con Mercado Pago'});
 assert(await subscribe.isDisabled());
 await page.getByRole('checkbox',{name:/Acepto pagar/}).check();
 await page.getByRole('button',{name:'Mensual',exact:true}).click();
 await page.getByText('ARS 31.920',{exact:true}).waitFor();
 assert(await subscribe.isDisabled());
 await page.getByRole('checkbox',{name:/Acepto pagar/}).check();
 await subscribe.click();
 await page.getByText(/La oferta venció/).waitFor();
 assert.equal(expected,31920);
 let stopped=false;
 await page.route('**/functions/v1/aplica-checkout',async route=>{
   const body=route.request().postDataJSON();
   if(body.action==="cancel"){assert.equal(body.agreement,"mine");stopped=true;return route.fulfill({json:{cancelled:true}})}
   return route.fulfill({json:stopped?{available:false}:{state:"authorized",agreement:"mine",plan:"monthly_ar"}});
 });
 await page.reload();
 await page.getByRole("button",{name:"Cancelar suscripción"}).click();
 assert(!stopped);
 await page.getByRole("button",{name:"Confirmar cancelación"}).click();
 await page.getByText(/Cancelación confirmada/).waitFor();
 assert(stopped);
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'/tmp/aplica-plans-mobile.png' ,fullPage:true});
 await page.close();
 page=await browser.newPage({viewport:{width:375,height:812}});page.setDefaultTimeout(10000);
 await setup(page,true);
 let registered=false;
 await page.route('**/functions/v1/aplica-register',async route=>{
   assert.equal(route.request().postDataJSON().email,user.email);registered=true;
   await route.fulfill({status:201,json:{created:true}});
 });
 await page.route('**/rpc/aplica_access',route=>route.fulfill({json:{plan:null,confirmed:0,code:user.id}}));
 await page.goto(origin+'/signup');
 await page.evaluate(()=>localStorage.setItem('aplica-profile-draft-v1',JSON.stringify({
   version:2,step:10,profile:{firstName:'Ana',lastName:'Perez',email:'ana@example.com'},
   selected:{mode:['Remoto'],skills:['SQL'],employment:['Full-time']},searchPreferences:{role:'Analista',location:'Argentina'},consents:[true,true,false]
 })));
 await page.reload();
 await page.locator('input[type=email]').evaluate(el=>el.blur());
 await page.waitForFunction(()=>document.querySelector('input[type=email]')?.value==='ana@example.com');
 await page.getByLabel('Contraseña',{exact:true}).fill('fixture-only-123');
 await page.getByRole('button',{name:'Crear cuenta y seguir'}).click();
 await page.waitForURL('**/upgrade');
 await page.getByText('ARS 14.900').waitFor();
 assert(registered);assert.deepEqual(onboarding.roles,['Analista']);assert.equal(onboarding.autoApplyAuthorized,false);
 assert.equal(await page.evaluate(()=>localStorage.getItem('aplica-profile-draft-v1')),null);
 await page.close();
 console.log('PASS: mobile signup with prefilled profile reached paywall without email challenge.');
 console.log('PASS: controlled matching → enqueue → batch confirmation → real history; verified-only filtering; database errors; empty history; paid pass and referral access and no simulated subscription.');
 console.log('PASS: rejected login stays on login; authenticated login reaches jobs; onboarding saves the confirmed profile and displays the real match count.');
} finally{await browser.close();await new Promise(r=>server.close(r));}

