import test from 'node:test';
import assert from 'node:assert/strict';
import {createReviewAccess} from '../lib/mobile-review.js';
import {hash,origin} from '../lib/mobile-protocol.js';
const password='test-review-password-only',digest=hash(password),root='a'.repeat(64),verifier='b'.repeat(64),challenge=hash(verifier),state='c'.repeat(64),token='d'.repeat(64);
const path=origin+'/mobile-authorize?challenge='+challenge+'&state='+state+'&review=1';
function fixture(){
 let config=digest,code,session,attempts=new Map();
 const sql=async(strings,...args)=>{
  const query=strings.join('?');
  if(query.includes('DELETE FROM mobile_review_attempts'))return {rows:[]};
  if(query.includes('INSERT INTO mobile_review_attempts')){
    const key=args[0]+':'+args[1],n=attempts.get(key)||0;if(n>=12)return {rows:[]};attempts.set(key,n+1);return {rows:[{attempts:n+1}]};
  }
  if(query.includes('INSERT INTO mobile_review_codes')){code=args;return {rows:[]};}
  if(query.includes('WITH used AS')){
    if(!code||code[0]!==args[0]||code[1]!==args[1]||code[2]!==args[2])return {rows:[]};
    session=[args[3],code[2]];code=null;return {rows:[{token_hash:args[3]}]};
  }
  if(query.includes('SELECT 1 FROM mobile_review_sessions'))return {rows:session?.[0]===args[0]&&session[1]===args[1]?[{}]:[]};
  if(query.includes('DELETE FROM mobile_review_sessions')){if(session?.[0]===args[0])session=null;return {rows:[]};}
  throw Error('Unexpected query');
 };
 const review=createReviewAccess({sql,credentialDigest:()=>config,csrfKey:()=>root});
 return {review,configure(v){config=v},get code(){return code}};
}
async function proof(f){const response=await f.review.authorize(new Request(path),challenge,state);assert.equal(response.status,200);return (await response.text()).match(/name="csrf" value="([^"]+)"/)[1];}
function post(f,csrf,passwordValue=password,headers={},stateValue=state,user='eclat-review'){return f.review.authorize(new Request(path,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded',Origin:'null','x-vercel-forwarded-for':'192.0.2.1',...headers},body:new URLSearchParams({csrf,username:user,password:passwordValue})}),challenge,stateValue);}
test('reviewer login requires a signed form, correct credentials, trusted origin, exact verifier and one-use code',async()=>{
 const f=fixture(),csrf=await proof(f);
 assert.equal((await post(f,csrf,password,{Origin:'https://wrong.test'})).status,403);
 assert.equal((await post(f,csrf,password,{},'e'.repeat(64))).status,403);
 assert.equal((await post(f,'bad')).status,403);
 assert.equal((await post(f,csrf,'wrong')).status,401);
 assert.equal((await post(f,csrf,password,{},state,'other')).status,401);
 assert.equal(f.code,undefined);
 const res=await post(f,csrf);assert.equal(res.status,200);
 const code=(await res.text()).match(/href="eclat-reader:\/\/auth\?code=([a-f0-9]{64})&amp;state=/)[1];
 assert.equal(f.code[0],hash(code));
 assert.equal(await f.review.exchange(code,state,token),false);
 assert.equal(await f.review.exchange(code,verifier,token),true);
 assert.equal(await f.review.exchange(code,verifier,token),false);
 const req=new Request(origin,{headers:{Authorization:'Bearer '+token}});
 assert.equal(await f.review.session(req),true);
 f.configure(hash('rotated'));assert.equal(await f.review.session(req),false);
 f.configure(digest);await f.review.logout(token);assert.equal(await f.review.session(req),false);
 f.configure(undefined);assert.equal(f.review.enabled(),false);
 assert.equal((await f.review.authorize(new Request(path),challenge,state)).status,404);
});
test('reviewer credential attempts are limited per short-lived client bucket',async()=>{
 const f=fixture(),csrf=await proof(f);
 for(let i=0;i<12;i++)assert.equal((await post(f,csrf,'bad')).status,401);
 assert.equal((await post(f,csrf,password)).status,429);
 assert.equal((await post(f,csrf,password,{'x-vercel-forwarded-for':'192.0.2.2'})).status,200);
});
