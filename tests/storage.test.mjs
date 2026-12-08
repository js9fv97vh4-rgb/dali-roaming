import {test} from 'node:test';
import assert from 'node:assert/strict';
import worker,{validateJourney} from '../worker/index.js';
const value={entrance:'highway',region:'west',selected:'santasi',destination:'santasi',itinerary:['fengyangyi']};
function env(){const rows=new Map();return {rows,TRUSTED_IDENTITY_GATEWAY:'sites',DB:{prepare(sql){return {bind(...args){return {async first(){return rows.get(args[0])??null;},async run(){assert.ok(sql.includes('ON CONFLICT(user_id)'));rows.set(args[0],{payload:args[1],updated_at:args[2]});return {success:true};}};}};}},ASSETS:{fetch:()=>new Response('asset')}};}
const req=(method,user,body=value,origin='https://site.example')=>new Request(origin+'/api/journey',{method,headers:{...(user?{'oai-authenticated-user-id':user}:{}),...(method==='PUT'?{'content-type':'application/json',origin}:{})},...(method==='PUT'?{body:JSON.stringify(body)}:{})});
test('authenticated journeys survive subsequent reads and remain isolated by account',async()=>{const e=env();assert.equal((await worker.fetch(req('PUT','user-A'),e)).status,200);assert.deepEqual((await (await worker.fetch(req('GET','user-A'),e)).json()).journey,value);assert.equal((await (await worker.fetch(req('GET','user-B'),e)).json()).journey,null);assert.equal(e.rows.size,1);});
test('anonymous requests cannot read or write a journey',async()=>{const e=env();for(const method of ['GET','PUT'])assert.equal((await worker.fetch(req(method,null),e)).status,401);assert.equal(e.rows.size,0);});
test('invalid, oversized and foreign-origin writes never change stored rows',async()=>{const e=env();assert.equal((await worker.fetch(req('PUT','a',{...value,destination:'bogus'}),e)).status,400);const cross=new Request('https://site.example/api/journey',{method:'PUT',headers:{'oai-authenticated-user-id':'a','content-type':'application/json',origin:'https://foreign.example'},body:JSON.stringify(value)});assert.equal((await worker.fetch(cross,e)).status,403);assert.equal((await worker.fetch(req('PUT','a',{...value,extra:'x'.repeat(9000)}),e)).status,413);assert.equal(e.rows.size,0);});
test('storage validation accepts the new scenic places and strips extraneous fields',()=>{const x=validateJourney({...value,itinerary:['zhoucheng','haishe','wase','jizhaoan','cangshan','wase'],userId:'other'});assert.equal(x.userId,undefined);assert.equal(x.itinerary.length,5);assert.throws(()=>validateJourney({...value,itinerary:['invalid']}));});
test('static requests retain asset handling and storage outages return a recoverable error',async()=>{assert.equal(await (await worker.fetch(new Request('https://site.example/index.html'),env())).text(),'asset');assert.equal((await worker.fetch(req('GET','a'),{})).status,503);assert.equal((await worker.fetch(req('DELETE','a'),env())).status,405);});

test('journey writes require the exact JSON media type and accept parameters',async()=>{
  const e=env();
  const put=req('PUT','a');
  put.headers.set('content-type','application/jsonp');
  assert.equal((await worker.fetch(put,e)).status,415);
  assert.equal(e.rows.size,0);
  const valid=req('PUT','a');
  valid.headers.set('content-type','Application/JSON; charset=utf-8');
  assert.equal((await worker.fetch(valid,e)).status,200);
});

test('the 8 KiB limit counts UTF-8 bytes and stops reading oversized streams',async()=>{
  const e=env();
  const body=JSON.stringify({...value,note:'云'.repeat(2600)});
  const exact=body+' '.repeat(8192-Buffer.byteLength(body));
  const base=req('PUT','a');
  const put=body=>new Request(base.url,{method:'PUT',headers:base.headers,body,duplex:'half'});
  assert.equal((await worker.fetch(put(exact),e)).status,200);
  const saved=e.rows.get('a');
  let cancelled=false;
  const stream=new ReadableStream({
    start(c){c.enqueue(new TextEncoder().encode(exact));c.enqueue(Uint8Array.of(32));},
    pull(c){c.enqueue(Uint8Array.of(32));c.close();},
    cancel(){cancelled=true;}
  },{highWaterMark:0});
  assert.equal((await worker.fetch(put(stream),e)).status,413);
  assert.equal(cancelled,true);
  assert.equal(e.rows.get('a'),saved);
});

test('reads return only valid journey fields and reject damaged rows',async()=>{
  const e=env();
  e.rows.set('a',{payload:JSON.stringify({...value,userId:'unrelated'}),updated_at:42});
  assert.deepEqual(await (await worker.fetch(req('GET','a'),e)).json(),{journey:value,updatedAt:42});
  e.rows.set('a',{payload:'{}',updated_at:42});
  assert.equal((await worker.fetch(req('GET','a'),e)).status,503);
});

test('an unsuccessful database write never reports a saved journey',async()=>{
  const e=env();
  e.DB.prepare=()=>({bind:()=>({run:async()=>({success:false})})});
  const response=await worker.fetch(req('PUT','a'),e);
  assert.equal(response.status,503);
  assert.ok(!(await response.json()).saved);
});

test('a user header alone cannot enable journey storage',async()=>{
  const e=env();
  delete e.TRUSTED_IDENTITY_GATEWAY;
  for(const method of ['GET','PUT']){
    assert.equal((await worker.fetch(req(method,'a'),e)).status,503);
  }
  assert.equal(e.rows.size,0);
});
