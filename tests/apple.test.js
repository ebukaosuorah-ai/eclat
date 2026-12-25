import test from 'node:test';
import assert from 'node:assert/strict';
import {createAppleHandler,mintChallenge,verifyChallenge} from '../lib/mobile-apple.js';
import {hash,origin} from '../lib/mobile-protocol.js';
const key='a'.repeat(64),token='b'.repeat(64);
function fixture({linked=false,enabled=true,verified=true}={}){
  let account=linked;
  let checks=0;
  const sql=async(strings,...args)=>{
    const q=strings.join('?');
    if(q.includes('FROM mobile_reader_sessions s'))return {rows:args[0]===hash(token)?[{id:9}]:[]};
    if(q.includes('INSERT INTO mobile_apple_accounts')){account=true;return {rows:[]};}
    if(q.includes('SELECT user_id FROM mobile_apple_accounts'))return {rows:account?[{user_id:9}]:[]};
    if(q.includes('INSERT INTO mobile_reader_sessions'))return {rows:account?[{user_id:9}]:[]};
    throw Error('Unexpected query');
  };
  const handler=createAppleHandler({enabled:()=>enabled,nonceKey:()=>key,sql,verifyIdentity:async()=>{checks++;return verified?'apple-user-9':null;}});
  const post=(action,body,authorization)=>handler.fetch(new Request(origin+'/api/mobile?action='+action,{method:'POST',headers:{'Content-Type':'application/json',...(authorization?{Authorization:'Bearer '+authorization}:{})},body:JSON.stringify(body)}));
  return {post,checks:()=>checks};
}
test('Apple linking is bound to authenticated existing account',async()=>{
  const f=fixture();
  assert.equal((await f.post('apple-start',{link:true})).status,401);
  const {nonce}=await (await f.post('apple-start',{link:true},token)).json();
  const data={nonce,identityToken:'test-only',authorizationCode:'test-only'};
  assert.equal((await f.post('apple-finish',data)).status,401);
  assert.equal(f.checks(),0);
  assert.deepEqual(await (await f.post('apple-finish',data,token)).json(),{linked:true});
  const loginNonce=(await (await f.post('apple-start',{link:false})).json()).nonce;
  const result=await f.post('apple-finish',{...data,nonce:loginNonce});
  assert.match((await result.json()).token,/^[a-f0-9]{64}$/);
});
test('unsigned or modified challenge cannot call identity verifier',async()=>{
  const f=fixture();
  const nonce=mintChallenge(key,'login',null);
  const changed=nonce.slice(0,-1)+(nonce.endsWith('x')?'y':'x');
  assert.equal(verifyChallenge(key,changed),null);
  assert.equal((await f.post('apple-finish',{nonce:changed,identityToken:'test',authorizationCode:'test'})).status,400);
  assert.equal(f.checks(),0);
});
test('unlinked Apple users cannot create or impersonate reader accounts',async()=>{
  const f=fixture();
  const {nonce}=await (await f.post('apple-start',{link:false})).json();
  assert.equal((await f.post('apple-finish',{nonce,identityToken:'test',authorizationCode:'test'})).status,404);
});
test('unverified Apple identity cannot produce session',async()=>{
  const f=fixture({linked:true,verified:false});
  const {nonce}=await (await f.post('apple-start',{link:false})).json();
  assert.equal((await f.post('apple-finish',{nonce,identityToken:'test',authorizationCode:'test'})).status,401);
});
