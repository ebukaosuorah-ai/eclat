import test from 'node:test';
import assert from 'node:assert/strict';
import {hash} from '../lib/mobile-protocol.js';
import {grantPublisherAccess,hasPublisherAccess} from '../lib/mobile-publisher.js';
const digest=hash('publisher@example.test');
const verified={email:'publisher@example.test',email_verified:true,sub:'verified-subject'};
function fixture(){
  let grant=null;let calls=0;
  return {get calls(){return calls},get grant(){return grant},sql:async(strings,...args)=>{
    calls++;const q=strings.join('?');
    if(q.includes('INSERT INTO mobile_publisher_access')){
      if(!grant&&args[1]===11&&args[2]===verified.sub)grant={id:args[1],digest:args[0]};
      return {rows:[]};
    }
    if(q.includes('SELECT 1 FROM mobile_publisher_access'))return {rows:grant?.id===args[0]&&grant.digest===args[1]?[{exists:1}]:[]};
    throw Error('unexpected query');
  }};
}
test('verified exact publisher Google account alone may claim the grant',async()=>{
  const f=fixture();
  for(const claim of [{...verified,email_verified:false},{...verified,email:'publisher2@example.test'},{...verified,email_verified:'true'},{...verified,sub:undefined}]){
    assert.equal(await grantPublisherAccess(f.sql,11,claim,digest),false);
  }
  assert.equal(f.calls,0);
  assert.equal(await grantPublisherAccess(f.sql,11,verified,digest),true);
  assert.equal(await grantPublisherAccess(f.sql,11,verified,digest),true);
  assert.equal(await hasPublisherAccess(f.sql,11,digest),true);
  assert.equal(await hasPublisherAccess(f.sql,12,digest),false);
  assert.equal(await hasPublisherAccess(f.sql,11,undefined),false);
  assert.equal(await hasPublisherAccess(f.sql,11,hash('other@example.test')),false);
  assert.equal(await grantPublisherAccess(f.sql,12,{...verified,sub:'other-subject'},digest),false);
  assert.equal(f.grant.id,11);
});
test('grant unavailable when configuration absent; normal users are not altered',async()=>{
  const f=fixture();
  assert.equal(await grantPublisherAccess(f.sql,11,verified,undefined),false);
  assert.equal(await hasPublisherAccess(f.sql,11,undefined),false);
  assert.equal(f.calls,0);
});
