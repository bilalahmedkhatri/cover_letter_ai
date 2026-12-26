import test from 'node:test';
import assert from 'node:assert/strict';
import {generateWithModel} from '../server/ai/providers.mjs';
import {createAIHandler} from '../server/ai/handler.mjs';

const requestId='11111111-1111-4111-8111-111111111111';
const input={kind:'cover-letter',name:'QA Test',description:'Apply for a junior role using my supplied project.',language:'English',tone:'Professional',length:'short'};
const job={operation:'standard',input,requestId};
const env={NODE_ENV:'development',AI_GATEWAY_GENERATE_URL:'https://primary.example/api/v1/generate/',AI_GATEWAY_API_KEY:'primary-test-secret'};
const fallback={...env,AI_GATEWAY_FALLBACK_GENERATE_URL:'https://backup.example/api/v1/generate/',AI_GATEWAY_FALLBACK_API_KEY:'backup-test-secret'};
const ok=()=>Response.json({answer:'Dear hiring manager,\nI built a project.',request_id:requestId,finish_reason:'stop'});
const fail=(status,code,headers={})=>Response.json({detail:{code,message:'private upstream payload'}},{status,headers});

test('explicit short rate limit retries only once, with same request ID and bounded deadline',async()=>{
  let calls=0, time=0;const delays=[];
  const result=await generateWithModel(job,{env,now:()=>time,sleep:async ms=>{delays.push(ms);time+=ms;},timeoutMs:5000,fetchImpl:async(url,options)=>{
    assert.equal(url,env.AI_GATEWAY_GENERATE_URL);assert.equal(options.headers['X-Request-ID'],requestId);
    return ++calls===1?fail(429,'rate_limited',{'Retry-After':'1'}):ok();
  }});
  assert.equal(calls,2);assert.deepEqual(delays,[1000]);assert.match(result.text,/Dear hiring manager/);
  calls=0;
  await assert.rejects(generateWithModel(job,{env,sleep:async()=>{},fetchImpl:async()=>{calls++;return fail(429,'rate_limited',{'Retry-After':'1'});}}),e=>e.status===429&&e.retryAfter===1);
  assert.equal(calls,2);
});

test('explicit no-provider-key rejection can use a separately configured compatible fallback once',async()=>{
  const sent=[];
  const result=await generateWithModel(job,{env:fallback,fetchImpl:async(url,options)=>{
    sent.push({url,key:options.headers['X-API-Key'],id:options.headers['X-Request-ID'],body:options.body});
    return sent.length===1?fail(503,'no_provider_key'):ok();
  }});
  assert.match(result.text,/Dear hiring manager/);
  assert.deepEqual(sent.map(({url,key,id})=>({url,key,id})),[{url:env.AI_GATEWAY_GENERATE_URL,key:env.AI_GATEWAY_API_KEY,id:requestId},{url:fallback.AI_GATEWAY_FALLBACK_GENERATE_URL,key:fallback.AI_GATEWAY_FALLBACK_API_KEY,id:requestId}]);
  assert.equal(sent[0].body,sent[1].body);
});

test('no automatic second dispatch for unknown errors, timeouts, auth, long waits, review or invalid fallback',async()=>{
  for(const [config,options,response] of [
    [fallback,{},()=>fail(503,'unknown-secret')], [fallback,{},()=>fail(504,'request_timeout')], [fallback,{},()=>fail(401,'no_provider_key')],
    [fallback,{},()=>fail(429,'rate_limited',{'Retry-After':'60'})], [fallback,{timeoutMs:1000,now:()=>0},()=>fail(429,'rate_limited',{'Retry-After':'1'})],
    [fallback,{promptOverride:'Review only'},()=>fail(503,'no_provider_key')], [fallback,{promptOverride:'Repair only'},()=>fail(429,'rate_limited',{'Retry-After':'1'})],
    [{...fallback,AI_GATEWAY_FALLBACK_API_KEY:''},{},()=>fail(503,'no_provider_key')], [{...fallback,AI_GATEWAY_FALLBACK_API_KEY:env.AI_GATEWAY_API_KEY},{},()=>fail(503,'no_provider_key')], [{...fallback,AI_GATEWAY_FALLBACK_GENERATE_URL:'http://backup.example/'},{},()=>fail(503,'no_provider_key')],
    [fallback,{},()=>{throw new DOMException('private timeout','TimeoutError');}], [fallback,{},()=>Response.json({answer:'',request_id:requestId,finish_reason:'stop'})],
  ]){
    let calls=0;
    await assert.rejects(generateWithModel(job,{env:config,...options,sleep:async()=>{assert.fail('Unexpected automatic retry')},fetchImpl:async()=>{calls++;return response();}}),e=>!e.message.includes('private')&&!e.message.includes('unknown-secret'));
    assert.equal(calls,1);
  }
});

test('failed fallback never dispatches a third call, and logs only safe diagnostics',async()=>{
  let calls=0;const logs=[];const original=console.warn;
  console.warn=(...args)=>logs.push(args);
  try{
    await assert.rejects(generateWithModel(job,{env:fallback,fetchImpl:async()=>{calls++;return fail(503,calls===1?'no_provider_key':'secret-arbitrary-code');}}),e=>e.status===503&&e.retryable===false&&e.outcomeUncertain===true);
  }finally{console.warn=original;}
  assert.equal(calls,2);const serialized=JSON.stringify(logs);
  assert.match(serialized,/no_provider_key/);assert.match(serialized,/unclassified/);assert.match(serialized,/fallback/);assert.match(serialized,new RegExp(requestId));
  for(const secret of ['private upstream payload','secret-arbitrary-code',env.AI_GATEWAY_API_KEY,fallback.AI_GATEWAY_FALLBACK_API_KEY,input.description])assert.ok(!serialized.includes(secret));
});

test('FastAPI error contract distinguishes definitive failures from uncertain completion',async()=>{
  for(const [status,code,uncertain,retryable,pattern] of [
    [503,'no_provider_key',false,true,/no available provider/],
    [503,'provider_unavailable',false,true,/providers could not complete/],
    [503,'generation_unavailable',true,false,/temporarily unavailable/],
    [503,'record_persistence_failed',true,false,/could not save/],
    [502,'provider_connection_error',true,false,/completion is unknown/],
    [504,'provider_timeout',true,false,/too long/],
    [504,'request_timeout',true,false,/too long/],
    [502,'empty_provider_result',false,false,/no usable draft/],
    [502,'invalid_provider_result',false,false,/invalid draft/],
    [429,'concurrency_limited',false,true,/at capacity/],
  ]){
    let calls=0;
    await assert.rejects(generateWithModel(job,{env,fetchImpl:async()=>{calls++;return fail(status,code);}}),e=>e.status===status&&e.outcomeUncertain===uncertain&&e.retryable===retryable&&pattern.test(e.message));
    assert.equal(calls,1);
  }
});

test('uncertain FastAPI responses retain the hold and do not give the browser a new retry',async()=>{
  for(const gatewayResponse of [()=>fail(503,'record_persistence_failed'),()=>fail(504,'provider_timeout'),()=>fail(502,'provider_connection_error'),()=>fail(503,'generation_unavailable'),()=>Response.json({answer:'Draft but response metadata missing'}),()=>{throw new DOMException('timeout','TimeoutError');}]){
    let finishes=0,calls=0;
    const handler=createAIHandler({env,identity:async()=>({id:'qa'}),storeFactory:()=>({startConversation:async()=>({state:'created',chat_id:requestId,message_id:requestId}),conversation:async()=>({messages:[]}),finishConversation:async()=>{finishes++;return true;}}),generate:(candidate,options)=>generateWithModel(candidate,{...options,fetchImpl:async()=>{calls++;return gatewayResponse();}})});
    const response=await handler(new Request('https://app.example/api/generate',{method:'POST',headers:{origin:'https://app.example','Content-Type':'application/json','x-generation-id':requestId},body:JSON.stringify(input)}));
    const data=await response.json();assert.equal(data.requestStatus,'pending');assert.equal(data.retryable,undefined);assert.equal(finishes,0);assert.equal(calls,1);
  }
});

test('handler returns Retry only after confirmed failure settlement, uncertain settlement stays pending',async()=>{
  for(const settled of [true,false,'throw']){
    let finishes=0;
    const handler=createAIHandler({env,identity:async()=>({id:'qa'}),storeFactory:()=>({startConversation:async()=>({state:'created',chat_id:requestId,message_id:requestId}),conversation:async()=>({messages:[]}),finishConversation:async(_user,id,success)=>{finishes++;assert.equal(id,requestId);assert.equal(success,false);if(settled==='throw')throw new Error('private db error');return settled;}}),generate:(candidate,options)=>generateWithModel(candidate,{...options,fetchImpl:async()=>fail(503,'no_provider_key')})});
    const response=await handler(new Request('https://app.example/api/generate',{method:'POST',headers:{origin:'https://app.example','Content-Type':'application/json','x-generation-id':requestId},body:JSON.stringify(input)}));
    const data=await response.json();assert.equal(response.status,503);assert.equal(finishes,1);
    assert.equal(data.requestStatus,settled===true?'failed':'pending');assert.equal(data.retryable,settled===true?true:undefined);
    assert.ok(!JSON.stringify(data).includes('private'));
  }
});
