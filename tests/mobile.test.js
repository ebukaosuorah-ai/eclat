import test from 'node:test';
import assert from 'node:assert/strict';
import {createMobileHandler} from '../lib/mobile-handler.js';
import {hash,pagePath,origin} from '../lib/mobile-protocol.js';
const token='a'.repeat(64), verifier='b'.repeat(64), code='c'.repeat(64), state='d'.repeat(64);
const SESSION_A='a'.repeat(43), SESSION_B='b'.repeat(43), ROOT='f'.repeat(64);
const image=Buffer.from([255,216,255,217]);
const manifest={'4':{count:1,pages:[{width:1,height:1,bytes:image.length,sha256:hash(image)}]}};
function fixture({enabled=true,subscribed=true,validSession=true,broken=false,corrupt=false,publisher=false,publisherDigest}={}){
  let reads=0,consumed=false;
  const calls=[];
  const sql=async(strings,...args)=>{
    const q=strings.join('?');calls.push({q,args});
    if(broken)throw Error('DB unavailable');
    if(q.includes('FROM mobile_reader_sessions s'))return {rows:validSession&&args[0]===hash(token)?[{id:3}]:[]};
    if(q.includes('FROM subscriptions'))return {rows:subscribed?[{active:1}]:[]};
    if(q.includes('FROM mobile_publisher_access'))return {rows:publisher&&args[0]===3&&args[1]===publisherDigest?[{active:1}]:[]};
    if(q.includes('WITH used')){
      if(consumed||args[0]!==hash(code)||args[1]!==hash(verifier))return {rows:[]};
      consumed=true;return {rows:[{user_id:3}]};
    }
    if(q.includes('INSERT INTO mobile_reader_codes'))return {rows:[]};
    return {rows:[]};
  };
  const deps={enabled:()=>enabled,manifest,sql,productIdsFor:()=>['legacy','live'],
    getSessionUser:async request=>validSession&&/session=[ab]{43}/.test(request.headers.get('cookie')||'')?{user:{id:3}}:null,
    parseCookies:val=>Object.fromEntries((val||'').split(';').map(c=>c.trim().split('='))),
    csrfKey:()=>ROOT,publisherDigest:()=>publisherDigest,
    getBlob:async(path,options)=>{reads++;assert.equal(path,'magazines/v1/issue-4/page-001.jpg');assert.equal(options.access,'private');return {statusCode:200,stream:new Response(corrupt?'tampered':image).body};}};
  const handler=createMobileHandler(deps);
  const call=(query,headers={},body,method)=>handler.fetch(new Request(origin+'/api/mobile?'+query,{method:method||(body!==undefined?'POST':'GET'),headers:{...(body!==undefined?{'Content-Type':'application/json'}:{}),...headers},...(body!==undefined?{body:JSON.stringify(body)}:{})}));
  return {handler,call,reads:()=>reads,calls};
}
const auth={Authorization:'Bearer '+token};
test('feature flag defaults to unavailable',async()=>assert.equal((await fixture({enabled:false}).call('action=status',auth)).status,503));
test('anonymous and invalid tokens cannot retrieve blob',async()=>{for(const headers of [{},{Authorization:'Bearer '+code}]){const f=fixture();assert.equal((await f.call('action=page&issue=4&page=1',headers)).status,401);assert.equal(f.reads(),0);}});
test('no active online subscription denies paid pages',async()=>{const f=fixture({subscribed:false});assert.equal((await f.call('action=page&issue=4&page=1',auth)).status,403);assert.equal(f.reads(),0);assert.deepEqual((await (await f.call('action=status',auth)).json()).issues,{});});
test('valid online subscriber receives only the requested verified page',async()=>{const f=fixture();const res=await f.call('action=page&issue=4&page=1',auth);assert.equal(res.status,200);assert.match(res.headers.get('Cache-Control'),/no-store/);assert.equal((await res.json()).jpeg,image.toString('base64'));assert.equal(f.reads(),1);assert.match(f.calls[1].q,/stripe_product_id IN/);assert.match(f.calls[1].q,/status='active'/);});
test('invalid page and path traversal are rejected',async()=>{const f=fixture();for(const query of ['issue=4&page=2','issue=4&page=001','issue=../4&page=1','issue=4&page=0','issue=5&page=1'])assert.equal((await f.call('action=page&'+query,auth)).status,404);assert.equal(f.reads(),0);});
test('DB failures and tampered storage fail closed',async()=>{const f=fixture({broken:true});assert.equal((await f.call('action=page&issue=4&page=1',auth)).status,503);assert.equal(f.reads(),0);assert.equal((await fixture({corrupt:true}).call('action=page&issue=4&page=1',auth)).status,503);});
test('authorization code is one use and requires correct verifier',async()=>{const f=fixture();assert.equal((await f.call('action=exchange',{}, {code,verifier:state})).status,401);const ok=await f.call('action=exchange',{}, {code,verifier});assert.equal(ok.status,200);const {token:issued}=await ok.json();assert.match(issued,/^[a-f0-9]{64}$/);assert.equal((await f.call('action=exchange',{}, {code,verifier})).status,401);assert.notEqual(f.calls[1].args[2],issued);});
const path=origin+'/mobile-authorize?challenge='+hash(verifier)+'&state='+state;
const cookie='session='+SESSION_A;
const otherCookie='session='+SESSION_B;
async function confirmation(f){
  const form=await f.handler.fetch(new Request(path,{headers:{Cookie:cookie}}));
  assert.equal(form.status,200);
  assert.equal(form.headers.get('set-cookie'),null);
  assert.match(form.headers.get('Cache-Control'),/no-store/);
  const csrf=(await form.text()).match(/name="csrf" value="([^"]+)"/)[1];
  assert.match(csrf,/^\d{10}\.[a-f0-9]{64}\.[a-f0-9]{64}$/);
  return csrf;
}
test('authorization requires valid existing session, trusted browser context and signed confirmation',async()=>{
  const f=fixture();
  assert.equal((await f.handler.fetch(new Request(path))).status,303);
  for(const context of [{Origin:origin},{Origin:'null'},{},{Origin:'null','Sec-Fetch-Site':'same-origin'}]){
    const csrf=await confirmation(f);
    const post=(headers={},csrfValue=csrf,url=path)=>f.handler.fetch(new Request(url,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded',Cookie:cookie,...context,...headers},body:'csrf='+csrfValue}));
    assert.equal((await post({Cookie:''})).status,401);
    assert.equal((await post({Cookie:otherCookie})).status,403);
    assert.equal((await post({},state)).status,403);
    assert.equal((await post({Origin:'https://other.test'})).status,403);
    assert.equal((await post({'Sec-Fetch-Site':'cross-site'})).status,403);
    assert.equal((await post({'Sec-Fetch-Site':'same-site'})).status,403);
    assert.equal((await post({},csrf,path.replace(state,code))).status,403);
    assert.equal((await post({},csrf,path.replace(hash(verifier),hash(code)))).status,403);
    assert.equal((await post({},csrf+'&csrf='+csrf)).status,403);
    const [expiry,nonce,sig]=csrf.split('.');
    assert.equal((await post({},String(Number(expiry)+1)+'.'+nonce+'.'+sig)).status,403);
    const count=f.calls.length;
    const res=await post();
    assert.equal(res.status,200);
    assert.equal(res.headers.get('Location'),null);
    assert.match(res.headers.get('Cache-Control'),/no-store/);
    const body=await res.text();
    const link=body.match(/href="eclat-reader:\/\/auth\?code=([a-f0-9]{64})&amp;state=([a-f0-9]{64})"/);
    assert.ok(link);assert.equal(link[2],state);assert.match(body,/Open ÉCLAT/);
    assert.equal(f.calls.length,count+1);
    assert.equal(f.calls.at(-1).args[0],hash(link[1]));
    assert.equal(f.calls.at(-1).args[1],hash(verifier));
  }
});
test('expired signed confirmation fails even when signature and session remain valid',async()=>{
  const f=fixture();
  const original=Date.now;
  try{
    const csrf=await confirmation(f);
    const future=original()+301000;Date.now=()=>future;
    const res=await f.handler.fetch(new Request(path,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded',Origin:'null',Cookie:cookie},body:'csrf='+csrf}));
    assert.equal(res.status,403);assert.equal(f.calls.length,0);
  }finally{Date.now=original;}
});
test('logout POST removes hashed session token; GET denied',async()=>{const f=fixture();assert.equal((await f.call('action=logout',auth)).status,405);assert.equal((await f.call('action=logout',auth,{})).status,200);assert.equal(f.calls[0].args[0],hash(token));});

test('complimentary publisher grant provides the same full edition access without a subscription',async()=>{
  const digest=hash('publisher@example.test');
  const f=fixture({subscribed:false,publisher:true,publisherDigest:digest});
  const status=await f.call('action=status',auth);
  assert.equal(status.status,200);
  assert.equal((await status.json()).entitled,true);
  assert.equal((await f.call('action=page&issue=4&page=1',auth)).status,200);
  assert.equal(f.reads(),1);
  assert.ok(f.calls.some(call=>call.q.includes('FROM mobile_publisher_access')));
});
test('omitting the publisher configuration or having no grant fails closed',async()=>{
  for(const opts of [{publisher:true},{publisher:false,publisherDigest:hash('publisher@example.test')}]){
    const f=fixture({subscribed:false,...opts});
    assert.equal((await f.call('action=page&issue=4&page=1',auth)).status,403);
    assert.equal(f.reads(),0);
  }
});
