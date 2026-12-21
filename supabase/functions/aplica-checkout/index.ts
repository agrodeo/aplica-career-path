import {createClient} from "npm:@supabase/supabase-js@2";
const url=Deno.env.get("SUPABASE_URL")!;
const admin=createClient(url,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false}});
const headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization,apikey,x-client-info,content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Cache-Control":"no-store"};
const send=(body:unknown,status=200)=>Response.json(body,{headers,status});
const bases=["https://agrodeo.github.io/aplica-career-path/","https://aplica.lat/","https://www.aplica.lat/"];
async function mp(path:string,body?:unknown,method=body?"POST":"GET"){
 const response=await fetch("https://api.mercadopago.com"+path,{method,headers:{Authorization:"Bearer "+Deno.env.get("MP_ACCESS_TOKEN"),"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw Error("provider-"+response.status);
 return await response.json()
}
const agreements=()=>admin.from("aplica_recurring");
const validId=(s:unknown)=>/^[0-9a-zA-Z_-]{1,90}$/.test(String(s??""));
const price=(plan:string)=>plan==="monthly_ar"?39900:14900;
async function update(id:string,fields:Record<string,unknown>){
 const {error}=await agreements().update(fields).eq("id",id);
 if(error)throw error;
}
async function refresh(row:any,invoice?:any){
 const sub=await mp("/preapproval/"+row.mp_id);
 if(sub.id!==row.mp_id||sub.external_reference!=="aplica:"+row.id||sub.auto_recurring.currency_id!=="ARS")throw Error("mismatch");
 const fields={state:sub.status,next_charge:sub.next_payment_date||null};
 if(row.state!=="cancelled")await update(row.id,fields);
 if(sub.status==="pending")return {...row,...fields};
 const invoices=invoice?[invoice]:(await mp("/authorized_payments/search?preapproval_id="+row.mp_id+"&limit=20")).results||[];
 const latest=invoices.filter((i:any)=>i.preapproval_id===row.mp_id&&(i.payment?.id||i.payment_id))
   .sort((a:any,b:any)=>Date.parse(b.debit_date)-Date.parse(a.debit_date))[0];
 if(latest){
   const id=String(latest.payment?.id||latest.payment_id);
   if(!/^\d+$/.test(id))throw Error("invalid payment");
   const p=await mp("/v1/payments/"+id);
   if(String(p.id)===id&&p.live_mode===true&&p.currency_id==="ARS"&&Number(p.transaction_amount)===Number(latest.transaction_amount)){
     const {error}=await admin.rpc("aplica_recurring_charge",{agreement:row.id,pay_id:id,amount:Number(p.transaction_amount),payment_state:p.status,approved:p.date_approved??null,next_due:fields.next_charge});
     if(error)throw error;
     // Upgrade only after the first approved discounted debit. Retrying sets the same absolute price.
     const standard=price(row.plan);
     if(p.status==="approved"&&sub.status==="authorized"&&Number(p.transaction_amount)===row.initial_price&&row.initial_price<standard&&Number(sub.auto_recurring.transaction_amount)===row.initial_price){
       await mp("/preapproval/"+row.mp_id,{auto_recurring:{transaction_amount:standard,currency_id:"ARS"}},"PUT");
     }
   }
 }
 return {...row,...fields};
}
async function notify(topic:string,id:string){
 if(!validId(id))return send({ignored:true});
 if(topic==="payment"){
   if(!/^\d+$/.test(id))return send({ignored:true});
   const {data:order,error}=await admin.from("aplica_orders").select("agreement_id").eq("payment_id",id).maybeSingle();
   if(error)throw error;
   if(!order?.agreement_id)return send({ignored:true});
   const p=await mp("/v1/payments/"+id);
   if(String(p.id)===id&&p.live_mode===true&&p.currency_id==="ARS"&&["refunded","charged_back"].includes(p.status)){
     const {error}=await admin.rpc("aplica_recurring_charge",{agreement:order.agreement_id,pay_id:id,amount:p.transaction_amount,payment_state:p.status,approved:p.date_approved??null,next_due:null});
     if(error)throw error;
   }
   return send({ok:true});
 }
 if(!["subscription_preapproval","subscription_authorized_payment"].includes(topic))return send({ignored:true});
 const invoice=topic==="subscription_authorized_payment"?await mp("/authorized_payments/"+id):null;
 const {data:row,error}=await agreements().select("*").eq("mp_id",invoice?.preapproval_id??id).maybeSingle();
 if(error)throw error;
 if(row)await refresh(row,invoice);
 return send({ok:true});
}
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers});
 if(req.method!=="POST")return send({},405);
 const u=new URL(req.url);
 try{
 const data=await req.json().catch(()=>({}));
 if(u.searchParams.get("notify")==="1"){
   const id=String(u.searchParams.get("data.id")||data?.data?.id||"");
   if(!/^\d{1,24}$/.test(id)||data.type!=="payment")return send({ignored:true});
   // Re-fetch with the merchant credential. Never trust status, amount or owner from the notification.
   const p=await mp("/v1/payments/"+id);
   if(String(p.id)!==id||!p.live_mode||p.currency_id!=="ARS"||!/^aplica:[a-f0-9-]{36}$/.test(p.external_reference||""))return send({ignored:true});
   const {data:order,error:lookup}=await admin.from("aplica_orders").select("amount_ars").eq("id",p.external_reference.slice(7)).maybeSingle();
   if(lookup)throw lookup;
   if(!order||Number(p.transaction_amount)!==order.amount_ars)return send({ignored:true});
   const {error}=await admin.rpc("apply_aplica_payment",{order_ref:p.external_reference.slice(7),payment_ref:id,state:p.status,paid_at:p.date_approved??null});
   if(error)throw error;
   return send({ok:true});
 }
 if(u.searchParams.get("notify")==="subscriptions")return await notify(data.type||u.searchParams.get("type"),String(u.searchParams.get("data.id")||data?.data?.id||""));
 const token=req.headers.get("authorization")?.replace(/^Bearer /i,"");
 if(!token)return send({},401);
 const {data:{user}}=await admin.auth.getUser(token);
 if(!user?.email_confirmed_at)return send({},401);
 const configured=Boolean(Deno.env.get("MP_ACCESS_TOKEN")?.trim());
 const enabled=Deno.env.get("APLICA_SALES_ENABLED")==="true";
 const {data:current,error:lookup}=await agreements().select("*").eq("user_id",user.id).in("state",["pending","authorized","paused","creating"]).maybeSingle();
 if(lookup)throw lookup;
 if(current){
   if(!current.mp_id){
     if(Date.now()-Date.parse(current.created_at)>120000){
       // No redirect is ever returned before the agreement id is stored.
       await agreements().update({state:"failed"}).eq("id",current.id).eq("state","creating").is("mp_id",null);
     }
     return send({state:"creating",available:false});
   }
   if(data.action==="cancel"&&current.id===data.agreement){
     const canceled=await mp("/preapproval/"+current.mp_id,{status:"cancelled"},"PUT");
     if(canceled.status!=="cancelled")throw Error("cancel");
     await update(current.id,{state:"cancelled",next_charge:null});
     return send({cancelled:true});
   }
   const row=await refresh(current).catch(()=>({...current,syncFailed:true}));
   if(row.state!=="cancelled"){
     const status={syncFailed:!!row.syncFailed,state:row.state,agreement:row.id,plan:row.plan,initial:row.initial_price,next:row.next_charge,available:false};
     if(!row.syncFailed&&row.state==="pending"&&data.action==="resume"&&data.agreement===row.id)return send({url:row.checkout_url});
     return send(status);
   }
 }
 if(!configured||!enabled||Deno.env.get("APLICA_SUBSCRIPTIONS_ENABLED")!=="true")return send({available:false});
 const {data:quote,error}=await admin.rpc("aplica_quote",{p_user:user.id,p_expected:null});
 if(error)throw error;
 if(!quote.available||data.action==="status")return send(quote);
 if(data.action!=="subscribe"||data.consent!==true||!["monthly_ar","weekly_ar"].includes(data.plan))return send({},400);
 const monthly=data.plan==="monthly_ar";
 const amount=quote.deadline?price(data.plan)*0.8:price(data.plan);
 if(data.expected!==amount)return send({changed:true});
 const {data:row,error:createError}=await agreements().insert({user_id:user.id,plan:data.plan,initial_price:amount}).select("id").single();
 if(createError)return send({conflict:true});
 const base=bases.includes(data.base)?data.base:bases[1];
 try{
   const sub=await mp("/preapproval",{
     reason:monthly?"Aplica mensual · 100 envíos":"Aplica semanal · 25 envíos",
     payer_email:user.email,external_reference:"aplica:"+row.id,back_url:base+"upgrade?estado=revision",
     auto_recurring:{frequency:monthly?1:7,frequency_type:monthly?"months":"days",transaction_amount:amount,currency_id:"ARS"},status:"pending"
   });
   const target=new URL(sub.init_point);
   if(!validId(sub.id)||target.protocol!=="https:"||!/(^|\.)mercadopago\.com(\.ar)?$/.test(target.hostname))throw Error("checkout");
   await update(row.id,{mp_id:sub.id,checkout_url:target.href,state:"pending"});
   return send({url:target.href});
 }catch(e){
   if(e instanceof Error&&/^provider-4/.test(e.message))await update(row.id,{state:"failed"});
   throw e;
 }
 }catch{return send({error:"No pudimos verificar la suscripción."},503)}
})
