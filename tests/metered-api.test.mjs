import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID, randomBytes } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { createAIHandler } from '../server/ai/handler.mjs';
import { createAccountStore } from '../server/accounts/store.mjs';
import { createStore } from '../server/payments/store.mjs';
import { billingPlans } from '../services/billingPlans.mjs';

const env={NODE_ENV:'development',DATABASE_URL:'test-only',BILLING_ENABLE_CHECKOUT:'false'};
const user=()=>({id:randomUUID(),name:'Test'});
const hex=()=>randomBytes(32).toString('hex');
const input={kind:'cover-letter',name:'Alex',recipient:'',description:'Write a cover letter using my verified project experience.',resumeText:'',skills:'',experience:'',language:'English',url:'',tone:'Professional',length:'short'};
const report={url:'https://example.edu/programme',programme:'Computing',questions:'Check entry requirements.',language:'English'};
const output={text:'A finished draft.',sources:[]};
let db,store,billing,invoice=1000;
before(async()=>{
 db=new PGlite();
 for(const migration of (await readdir('prisma/migrations',{withFileTypes:true})).filter(x=>x.isDirectory()).map(x=>x.name).sort()) await db.exec(await readFile(`prisma/migrations/${migration}/migration.sql`,'utf8'));
 const query=async(sql,args)=>(await db.query(sql,args)).rows;
 store=createAccountStore(env,query);billing=createStore(env,query);
});
after(async()=>db.close());
const request=(body=input,id=randomUUID())=>new Request('https://app.example/api/generate',{method:'POST',headers:{origin:'https://app.example','content-type':'application/json','x-generation-id':id},body:JSON.stringify(body)});
const handler=(owner,generate=async()=>output,research=false,storage=store)=>createAIHandler({env,identity:async()=>owner,research,generate,storeFactory:()=>storage});
async function purchase(owner,planId,now=Date.now()){
 const plan=billingPlans[planId];const customer=await billing.authenticatedOwner(owner.id,hex());
 const order={id:hex(),owner:customer,plan:plan.id,price:plan.price,credits:plan.credits,createdAt:now,invoiceId:String(++invoice),invoiceUrl:'https://example.com'};
 assert.ok(await billing.createOrder(order));await billing.saveOrder(order);
 assert.equal(await billing.settle(order,{invoice_id:order.invoiceId,payment_id:String(++invoice),pay_currency:'usdt',pay_amount:String(plan.price),actually_paid:String(plan.price)},now),'fulfilled');
 return customer;
}

test('API enforces five weekly standards, rejects sixth before AI, replays and deletion cannot restore quota',async()=>{
 const owner=user();let calls=0;const run=handler(owner,async()=>{calls++;return output;});
 assert.equal((await store.overview(owner)).freeRemaining,5);
 const id=randomUUID();const first=await run(request(input,id));assert.equal(first.status,200);const chat=await first.json();
 assert.equal((await run(request(input,id))).status,200);assert.equal(calls,1);
 await store.removeConversation(owner,chat.conversationId);
 assert.equal((await run(request(input,id))).status,409);
 for(let i=0;i<4;i++)assert.equal((await run(request())).status,200);
 const rejected=await run(request());assert.equal(rejected.status,429);assert.match((await rejected.json()).error,/5 free weekly/);assert.ok(Number(rejected.headers.get('Retry-After'))>0);
 assert.equal(calls,5);assert.equal((await store.overview(owner)).freeRemaining,0);
 assert.equal((await store.conversations(owner)).items.length,4);
 assert.equal((await store.overview(user())).freeRemaining,5);
});

test('free failures refund once, premium/research require paid entitlement, and uncertain completion stays held',async()=>{
 const owner=user();let calls=0;
 const fail=handler(owner,async()=>{throw new Error('provider failed');});assert.equal((await fail(request())).status,503);
 assert.equal((await store.overview(owner)).freeRemaining,5);
 const run=handler(owner,async()=>{calls++;return output;});
 assert.equal((await run(request({...input,operation:'premium',credits:999,plan:'pro'}))).status,402);
 assert.equal((await handler(owner,async()=>{calls++;return output;},true)(request(report))).status,402);assert.equal(calls,0);
 const broken={...store,finishConversation:async()=>{throw new Error('settlement unavailable');}};
 const uncertain=handler(owner,async()=>{calls++;return output;},false,broken);const id=randomUUID();
 const result=await uncertain(request(input,id));assert.equal(result.status,200);assert.equal((await result.json()).historySaved,false);
 assert.equal((await run(request(input,id))).status,409);assert.equal(calls,1);assert.equal((await store.overview(owner)).freeRemaining,4);
});

test('all plans charge their existing weights with checkout disabled: success, premium, research, failure and replay',async()=>{
 for(const plan of Object.values(billingPlans)){
  const owner=user();const customer=await purchase(owner,plan.id);let calls=0;const run=handler(owner,async()=>{calls++;return output;});
  const id=randomUUID();assert.equal((await run(request(input,id))).status,200);assert.equal((await run(request(input,id))).status,200);
  assert.equal((await run(request({...input,operation:'premium'}))).status,200);
  assert.equal((await handler(owner,async()=>{calls++;return output;},true)(request(report))).status,200);
  assert.equal((await handler(owner,async()=>{throw new Error('provider failed');})(request())).status,503);
  const account=await store.overview(owner);assert.equal(account.freeRemaining,5);assert.equal(calls,3);
  assert.equal(account.account.credits,plan.credits-plan.standardCost-plan.premiumCost-plan.researchCost);
  const ledger=(await db.query("SELECT delta FROM billing.credit_ledger WHERE customer_id=$1 AND kind='usage' ORDER BY delta",[customer])).rows.map(x=>x.delta);
  assert.deepEqual(ledger,[-plan.researchCost,-plan.premiumCost,-plan.standardCost]);
 }
});

test('active exhausted paid plan does not silently use free credits; expiry restores free standard access',async()=>{
 const owner=user();const customer=await purchase(owner,'starter');let calls=0;
 for(let i=0;i<30;i++)assert.equal(await billing.reserveGeneration(customer,hex(),'standard'),'created');
 const run=handler(owner,async()=>{calls++;return output;});assert.equal((await run(request())).status,402);assert.equal(calls,0);
 await db.query("UPDATE billing.credit_accounts SET expires_at=clock_timestamp()-interval '1 day' WHERE customer_id=$1",[customer]);
 assert.equal((await run(request())).status,200);assert.equal(calls,1);assert.equal((await store.overview(owner)).freeRemaining,4);
});
