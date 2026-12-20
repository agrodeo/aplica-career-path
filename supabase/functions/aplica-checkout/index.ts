import {createClient} from "npm:@supabase/supabase-js@2";
const url=Deno.env.get("SUPABASE_URL")!;
const admin=createClient(url,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false}});
const headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization,apikey,x-client-info,content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Cache-Control":"no-store"};
const send=(body:unknown,status=200)=>Response.json(body,{headers,status});
const bases=["https://agrodeo.github.io/aplica-career-path/","https://aplica.lat/","https://www.aplica.lat/"];
async function mp(path:string,body?:unknown){
 const response=await fetch("https://api.mercadopago.com"+path,{method:body?"POST":"GET",headers:{Authorization:"Bearer "+Deno.env.get("MP_ACCESS_TOKEN"),"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw Error("provider");
 return await response.json()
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
   if(String(p.id)!==id||!p.live_mode||p.currency_id!=="ARS"||Number(p.transaction_amount)!==14900||!/^aplica:[a-f0-9-]{36}$/.test(p.external_reference||""))return send({ignored:true});
   const {error}=await admin.rpc("apply_aplica_payment",{order_ref:p.external_reference.slice(7),payment_ref:id,state:p.status,paid_at:p.date_approved??null});
   if(error)throw error;
   return send({ok:true});
 }
 const token=req.headers.get("authorization")?.replace(/^Bearer /i,"");
 if(!token)return send({},401);
 const {data:{user}}=await admin.auth.getUser(token);
 if(!user?.email_confirmed_at)return send({},401);
 const configured=Boolean(Deno.env.get("MP_ACCESS_TOKEN")?.trim());
 const enabled=Deno.env.get("APLICA_SALES_ENABLED")==="true";
 if(data?.action==="status"){
   const {data:ready,error:checkError}=await admin.rpc("aplica_ready");
   return send({available:configured&&enabled&&!checkError&&ready===true});
 }
 const {data:existing,error}=await admin.from("subscriptions").select("status,current_period_end").eq("user_id",user.id).maybeSingle();
 if(error)throw error;
 if(existing?.status==="active"&&(!existing.current_period_end||Date.parse(existing.current_period_end)>Date.now()))return send({active:true});
 const {count,error:jobsError}=await admin.from("jobs").select("id",{count:"exact",head:true}).eq("auto_apply_eligible",true).eq("is_active",true);
 if(jobsError||!count||!configured||!enabled)return send({unavailable:true});
 const {data:order,error:insertError}=await admin.from("aplica_orders").insert({user_id:user.id}).select("id").single();
 if(insertError)throw insertError;
 const base=bases.includes(data.base)?data.base:bases[0];
 const pref=await mp("/checkout/preferences",{external_reference:"aplica:"+order.id,items:[{id:"pase_ar",title:"Aplica · 25 postulaciones en 7 días",quantity:1,currency_id:"ARS",unit_price:14900}],notification_url:url+"/functions/v1/aplica-checkout?notify=1",back_urls:{success:base+"upgrade?estado=revision",pending:base+"upgrade?estado=revision",failure:base+"upgrade?estado=fallo"},auto_return:"approved",expires:true,expiration_date_to:new Date(Date.now()+1800000).toISOString()});
 if(new URL(pref.init_point).protocol!=="https:")throw Error();
 return send({url:pref.init_point})
 }catch{return send({error:"No pudimos verificar el pago."},503)}
})
