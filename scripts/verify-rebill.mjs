import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {stripTypeScriptTypes} from "node:module";
import {createHmac} from "node:crypto";
const code=stripTypeScriptTypes(readFileSync("supabase/functions/aplica-checkout/index.ts","utf8").split("\n").slice(1).join("\n"));
let handler,row,subscription,payment,link;
const receipts=[];
function table(){
 const where=[];
 let change=null;
 const hit=()=>row&&where.every(fn=>fn(row));
 return {
   select(){return this},eq(k,v){where.push(r=>r[k]===v);return this},in(k,v){where.push(r=>v.includes(r[k]));return this},
   maybeSingle(){return {data:hit()?row:null}},insert(v){row={...v,id:"local",state:"creating"};return this},
   single(){return {data:row}},update(fields){change=fields;return this},
   then(resolve){if(hit()&&change)Object.assign(row,change);resolve({data:[row]})}
 };
}
const admin={auth:{getUser:()=>({data:{user:{id:"user"}}})},from:table,rpc(name,args){
 if(name==="aplica_quote")return {data:{available:true,deadline:new Date(Date.now()+3600000).toISOString(),amount:11920}};
 receipts.push(args);return {};
}};
const mock=async(url,opts)=>{
 assert(url.startsWith("https://api.rebill.com/v3/"));
 const body=opts.body&&JSON.parse(opts.body);
 if(url.endsWith("/plans")){assert.equal(body.frequency.period,"month");assert.equal(body.prices[0].amount,31920);return Response.json({id:"pln_one"})}
 if(url.endsWith("/payment-links")){link=body;return Response.json({id:"pl_one",url:"https://pay.rebill.com/test/pl_one"})}
 if(opts.method==="DELETE")return new Response(null,{status:204});
 if(url.includes("/payments/"))return Response.json(payment);
 if(url.endsWith("/subscriptions/sub_one")){if(body)Object.assign(subscription,body);return Response.json(subscription)}
 throw Error(url);
};
const secret="whsec_test";
new Function("Deno","createClient","fetch",code)({env:{get:k=>k==="REBILL_WEBHOOK_SECRET"?secret:"true"},serve:f=>handler=f},()=>admin,mock);
function call(data,hook=false,invalid=false){
 const body=JSON.stringify(data);
 const headers={Authorization:"Bearer fixture","x-rebill-signature":createHmac("sha256",invalid?"bad":secret).update(body).digest("hex")};
 return handler(new Request("https://example.invalid/"+(hook?"?notify=rebill":""),{method:"POST",headers,body}));
}
for(const monthly of [false,true]){
 row=null;receipts.length=0;
 const expected=monthly?31920:11920;
 const request={action:"subscribe",plan:monthly?"monthly_ar":"weekly_ar",expected,consent:true};
 assert.equal((await call({...request,consent:false})).status,400);
 assert((await (await call({...request,expected:1})).json()).changed);
 assert((await (await call(request)).json()).url);
 if(monthly)assert.equal(link.plan.id,"pln_one");else assert.deepEqual(link.prices[0],{amount:11920,currency:"ARS",isDefault:true,isPriceFixed:true});
 subscription={id:"sub_one",plan:{id:"pln_one"},status:"active",amount:31920,currency:"ARS"};
 payment={id:"pay_one",currency:"ARS",status:"rejected",amount:expected,createdAt:new Date().toISOString(),subscriptionId:monthly?"sub_one":null};
 const event={webhook:{event:"payment.created"},data:{payment:{id:payment.id},paymentLinkId:"pl_one"}};
 assert.equal((await call(event,true,true)).status,401);
 await call(event,true);assert.equal(receipts.length,0);
 payment.status="approved";
 assert.equal((await call(event,true)).status,200);
 assert.equal(receipts[0].amount,expected);
 if(monthly){
   assert.equal(subscription.amount,39900);
   payment.id=event.data.payment.id="pay_two";payment.amount=39900;delete event.data.paymentLinkId;
   await call(event,true);assert.equal(receipts[1].amount,39900);
   assert((await (await call({action:"cancel",agreement:"local"})).json()).cancelled);
   assert.equal(subscription.status,"cancelled");
 }
 payment.status="refunded";await call(event,true);
 assert.equal(receipts.at(-1).payment_state,"refunded");
 console.log("PASS",request.plan);
}
