import {createClient} from "npm:@supabase/supabase-js@2";
const url=Deno.env.get("SUPABASE_URL")!;
const admin=createClient(url,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false}});
const headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization,apikey,x-client-info,content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Cache-Control":"no-store"};
const send=(body:unknown,status=200)=>Response.json(body,{headers,status});
const env=(k:string)=>Deno.env.get(k)?.trim()||"";
const key=env("REBILL_API_KEY");
const secrets=env("REBILL_WEBHOOK_SECRET").split(",").map(s=>s.trim()).filter(Boolean);
const agreements=()=>admin.from("aplica_recurring");
const valid=(v:unknown,prefix:string)=>typeof v==="string"&&v.startsWith(prefix+"_")&&/^[a-z0-9_-]{5,110}$/i.test(v);
async function api(path:string,method="GET",body?:unknown){
 const response=await fetch("https://api.rebill.com/v3/"+path,{
   method,headers:{"x-api-key":key,"content-type":"application/json","accept":"application/json"},
   body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(10000),redirect:"error"
 });
 if(!response.ok){
   if(method==="DELETE"&&response.status===404)return null;
   throw Error("rebill "+response.status);
 }
 const raw=await response.text();
 return raw?JSON.parse(raw):null;
}
async function authentic(raw:Uint8Array,signature:string){
 if(!/^[a-f0-9]{64}$/i.test(signature))return false;
 const bytes=Uint8Array.from(signature.match(/../g)!,x=>parseInt(x,16));
 for(const secret of secrets){
   const hmac=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["verify"]);
   if(await crypto.subtle.verify("HMAC",hmac,bytes,raw))return true;
 }
 return false;
}
async function find(column:string,id:string){
 const {data,error}=await agreements().select("*").eq(column,id).maybeSingle();
 if(error)throw error;
 return data;
}
async function save(id:string,values:Record<string,unknown>,expected?:string){
 let query=agreements().update(values).eq("id",id);
 if(expected)query=query.eq("state",expected);
 const {data,error}=await query.select("id");
 if(error)throw error;
 return data?.length===1;
}
function state(status:string){
 return ["cancelled","finished"].includes(status)?"cancelled":status==="active"?"authorized":"paused";
}
async function syncSubscription(row:any){
 const sub=await api("subscriptions/"+row.rebill_subscription);
 if(sub.id!==row.rebill_subscription||sub.plan?.id!==row.rebill_plan)throw Error("wrong subscription");
 const fields={state:state(sub.status),next_charge:sub.nextChargeDate||null};
 if(row.state!=="cancelled")await save(row.id,fields,row.state);
 return {...row,...fields};
}
async function receive(event:any){
 const type=event.webhook?.event,d=event.data;
 if(["subscription.created","subscription.updated"].includes(type)&&valid(d?.subscription?.id,"sub")){
   const row=await find("rebill_subscription",d.subscription.id);
   if(row)await syncSubscription(row);
   return;
 }
 if(!["payment.created","payment.updated"].includes(type)||!valid(d?.payment?.id,"pay"))return;
 const p=await api("payments/"+d.payment.id);
 if(p.id!==d.payment.id||p.currency!=="ARS")return;
 const status=p.status==="chargeback"?"charged_back":p.status;
 if(!["approved","charged_back","refunded"].includes(status))return;
 const sid=p.subscriptionId||d.subscriptionId;
 const lid=p.metadata?.paymentLinkId||d.paymentLinkId||d.payment.metadata?.paymentLinkId;
 let row=valid(sid,"sub")?await find("rebill_subscription",sid):null;
 if(!row&&valid(lid,"pl"))row=await find("rebill_link",lid);
 if(!row){
   const {data,error}=await admin.from("aplica_orders").select("agreement_id").eq("payment_id",p.id).maybeSingle();
   if(error)throw error;
   if(data?.agreement_id)row=await find("id",data.agreement_id);
 }
 if(!row)return;
 const monthly=row.plan==="monthly_ar";
 let sub;
 if(monthly&&status==="approved"){
   if(!valid(sid,"sub")||(row.rebill_subscription&&sid!==row.rebill_subscription))throw Error("subscription mismatch");
   sub=await api("subscriptions/"+sid);
   if(sub.id!==sid||sub.plan?.id!==row.rebill_plan||sub.currency!=="ARS")throw Error("plan mismatch");
   if(!row.rebill_subscription){
     const bound=await save(row.id,{rebill_subscription:sid,state:state(sub.status),next_charge:sub.nextChargeDate||null},row.state);
     if(!bound)throw Error("concurrent event");
   }
 }else if(!monthly&&sid)return;
 const amount=Number(p.amount);
 if(![row.initial_price,monthly?39900:row.initial_price].includes(amount))throw Error("amount mismatch");
 const {error}=await admin.rpc("aplica_recurring_charge",{agreement:row.id,pay_id:p.id,amount,payment_state:status,approved:p.createdAt,next_due:sub?.nextChargeDate||null});
 if(error)throw error;
 if(!monthly){
   if(row.state==="pending")await save(row.id,{state:"cancelled"},"pending");
   return;
 }
 if(!sub)return;
 // The introductory plan charges the discounted amount once. PATCH changes future cycles only.
 if(sub.status==="active"&&row.initial_price===31920&&Number(sub.amount)===31920){
   await api("subscriptions/"+sid,"PATCH",{amount:39900});
 }
 if(row.state!=="cancelled")await save(row.id,{next_charge:sub.nextChargeDate||null},state(sub.status));
 if(lid===row.rebill_link&&Date.parse(row.link_expires)>Date.now())await api("payment-links/"+lid,"DELETE");
}
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers});
 if(req.method!=="POST")return send({},405);
 try{
   if(new URL(req.url).searchParams.get("notify")==="rebill"){
     const raw=new Uint8Array(await req.arrayBuffer());
     if(!key||!await authentic(raw,req.headers.get("x-rebill-signature")||""))return send({},401);
     await receive(JSON.parse(new TextDecoder().decode(raw)));
     return send({ok:true});
   }
   const token=req.headers.get("authorization")?.replace(/^Bearer /i,"");
   if(!token)return send({},401);
   const {data:{user}}=await admin.auth.getUser(token);
   if(!user)return send({},401);
   const data=await req.json();
   const {data:current,error}=await agreements().select("*").eq("user_id",user.id).in("state",["creating","pending","authorized","paused"]).maybeSingle();
   if(error)throw error;
   if(current){
     const cancel=data.action==="cancel"&&current.id===data.agreement;
     if(current.state==="creating"){
       if(Date.now()-Date.parse(current.created_at)>120000)await save(current.id,{state:"failed"},"creating");
       return send({state:"creating",available:false});
     }
     if(cancel&&current.rebill_subscription){
       const sub=await api("subscriptions/"+current.rebill_subscription,"PATCH",{status:"cancelled"});
       if(sub?.status!=="cancelled"&&(await api("subscriptions/"+current.rebill_subscription)).status!=="cancelled")throw Error("cancel");
       await save(current.id,{state:"cancelled",next_charge:null});
       return send({cancelled:true});
     }
     if(current.state==="pending"&&(cancel||Date.parse(current.link_expires)<=Date.now())){
       if(cancel&&Date.parse(current.link_expires)>Date.now())await api("payment-links/"+current.rebill_link,"DELETE");
       const stopped=await save(current.id,{state:"cancelled"},"pending");
       if(cancel)return send({cancelled:stopped});
       return send({available:false});
     }
     if(data.action==="resume"&&current.id===data.agreement&&current.state==="pending")return send({url:current.checkout_url});
     const row=current.rebill_subscription?await syncSubscription(current).catch(()=>({...current,syncFailed:true})):current;
     return send({available:false,state:row.state,agreement:row.id,plan:row.plan,initial:row.initial_price,next:row.next_charge,syncFailed:row.syncFailed});
   }
   if(!key||!secrets.length||env("REBILL_SALES_ENABLED")!=="true")return send({available:false});
   const {data:q,error:err}=await admin.rpc("aplica_quote",{p_user:user.id,p_expected:null});
   if(err)throw err;
   if(!q.available||data.action==="status")return send(q);
   if(data.action!=="subscribe"||data.consent!==true||!["weekly_ar","monthly_ar"].includes(data.plan))return send({},400);
   const monthly=data.plan==="monthly_ar";
   const amount=monthly?(q.deadline?31920:39900):q.amount;
   if(data.expected!==amount)return send({changed:true});
   const expires=new Date(Math.min(Date.now()+1800000,q.deadline?Date.parse(q.deadline):Infinity)).toISOString();
   const {data:row,error:insert}=await agreements().insert({user_id:user.id,plan:data.plan,initial_price:amount,link_expires:expires}).select("id").single();
   if(insert)return send({conflict:true});
   try{
     const title=[{language:"es",text:monthly?"Aplica mensual · 100 envíos":"Aplica · 25 envíos en 7 días"}];
     const description=[{language:"es",text:monthly?"Primer mes ARS "+amount+". Luego ARS 39.900 al mes hasta que canceles.":"Pago único. Sin renovación automática."}];
     const prices=[{currency:"ARS",amount,isDefault:true}];
     const plan=monthly?await api("plans","POST",{name:title,description,frequency:{period:"month",count:1},prices,metadata:{agreement:row.id}}):null;
     if(monthly&&!valid(plan?.id,"pln"))throw Error("invalid plan");
     const link=await api("payment-links","POST",{title,description,...(monthly?{plan:{id:plan.id}}:{prices:[{...prices[0],isPriceFixed:true}]}),
       status:"active",isSingleUse:true,expirationDate:expires,showCoupon:false,metadata:{agreement:row.id},
       paymentMethods:[{currency:"ARS",methods:["card"]}],redirectUrls:{approved:"https://aplica.lat/upgrade?estado=revision"}});
     if(!valid(link.id,"pl")||new URL(link.url).origin!=="https://pay.rebill.com")throw Error("invalid link");
     if(!await save(row.id,{rebill_link:link.id,rebill_plan:plan?.id||null,checkout_url:link.url,state:"pending"},"creating"))throw Error("expired");
     return send({url:link.url});
   }catch(e){await save(row.id,{state:"failed"},"creating");throw e}
 }catch{return send({error:"No pudimos completar la operación con Rebill."},503)}
});
