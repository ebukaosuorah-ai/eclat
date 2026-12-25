import {createHmac} from 'node:crypto';
import {isIP} from 'node:net';
import {origin,hash,secret,equal,valid,bearer,html} from './mobile-protocol.js';

const USERNAME='eclat-review';
const now=()=>Math.floor(Date.now()/1000);
const button='display:inline-block;padding:14px 22px;background:#601832;color:white;border-radius:3px;text-decoration:none';
export function createReviewAccess({sql,credentialDigest,csrfKey}){
  function config(){
    const digest=credentialDigest?.(),root=csrfKey?.();
    if(!valid(digest)||typeof root!=='string'||root.length<64)return null;
    return {digest,generation:hash('eclat-review-generation/v1:'+digest),key:createHmac('sha256',root).update('eclat-review-form-key/v1').digest()};
  }
  const enabled=()=>Boolean(config());
  function signature(c,challenge,state,expiry,nonce){
    return createHmac('sha256',c.key).update(JSON.stringify(['review-form/v1',c.generation,challenge,state,expiry,nonce])).digest('hex');
  }
  function mint(c,challenge,state){
    const expiry=String(now()+300),nonce=secret();
    return expiry+'.'+nonce+'.'+signature(c,challenge,state,expiry,nonce);
  }
  function validForm(c,challenge,state,value){
    if(typeof value!=='string'||value.length>160)return false;
    const [expiry,nonce,sig,...extra]=value.split('.');
    if(extra.length||!/^\d{10}$/.test(expiry??'')||Number(expiry)<=now()||Number(expiry)>now()+300||!valid(nonce)||!valid(sig))return false;
    return equal(sig,signature(c,challenge,state,expiry,nonce));
  }
  function form(c,challenge,state,message='',status=200){
    const action='/mobile-authorize?challenge='+challenge+'&amp;state='+state+'&amp;review=1';
    const field='display:block;box-sizing:border-box;width:100%;max-width:400px;margin:8px 0 18px;padding:12px;font:inherit;border:1px solid #bcaa9e;border-radius:3px;background:white';
    return html('<h2>App Review access</h2><p>For the authorized App Review account only.</p>'+ (message?'<p role="alert">'+message+'</p>':'')+
      '<form method="post" action="'+action+'"><input type="hidden" name="csrf" value="'+mint(c,challenge,state)+'"><label for="username">User name</label><input id="username" name="username" autocapitalize="none" autocomplete="username" maxlength="64" required style="'+field+'"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" maxlength="128" required style="'+field+'"><button type="submit">Continue to ÉCLAT</button></form><p><a href="/mobile-authorize?challenge='+challenge+'&amp;state='+state+'">Return to reader sign-in</a></p>',status);
  }
  async function allowAttempt(c,request){
    // On Vercel, x-vercel-forwarded-for is a platform-supplied client address.
    // Never store a raw IP; use a purpose-separated, short-lived keyed digest.
    const candidate=(request.headers.get('x-vercel-forwarded-for')||'').trim();
    const address=isIP(candidate)?candidate:'unknown';
    const bucket=Math.floor(now()/600);
    const client= createHmac('sha256',c.key).update('review-rate/v1:'+bucket+':'+address).digest('hex');
    await sql`DELETE FROM mobile_review_attempts WHERE expires_at<now()`;
    const {rows}=await sql`INSERT INTO mobile_review_attempts(client_digest,bucket,attempts,expires_at)
      VALUES(${client},${bucket},1,now()+interval '20 minutes')
      ON CONFLICT(client_digest,bucket) DO UPDATE SET attempts=mobile_review_attempts.attempts+1
      WHERE mobile_review_attempts.attempts<12 RETURNING attempts`;
    return rows.length>0;
  }
  async function authorize(request,challenge,state){
    const c=config();if(!c)return html('<p>App Review access is unavailable.</p>',404);
    if(request.method==='GET')return form(c,challenge,state);
    if(request.method!=='POST')return html('<p>Invalid request.</p>',405);
    const o=request.headers.get('origin'),site=request.headers.get('sec-fetch-site');
    if((o!==null&&o!=='null'&&o!==origin)||(site&&site!=='same-origin'&&site!=='none'))return html('<p>Invalid request. Return to ÉCLAT and try again.</p>',403);
    if(!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded'))return html('<p>Invalid request.</p>',400);
    const body=await request.text();if(body.length>2048)return html('<p>Invalid request.</p>',400);
    const parsed=new URLSearchParams(body);
    if(['csrf','username','password'].some(name=>parsed.getAll(name).length!==1)||!validForm(c,challenge,state,parsed.get('csrf')))return form(c,challenge,state,'Sign-in expired. Please try again.',403);
    if(!await allowAttempt(c,request))return form(c,challenge,state,'Too many attempts. Please wait ten minutes and try again.',429);
    const password=parsed.get('password');
    if(parsed.get('username')!==USERNAME||password.length>128||!equal(hash(password),c.digest))return form(c,challenge,state,'Sign-in unsuccessful. Please check the review credentials.',401);
    const code=secret();
    await sql`INSERT INTO mobile_review_codes(code_hash,challenge,generation,expires_at) VALUES(${hash(code)},${challenge},${c.generation},now()+interval '2 minutes')`;
    console.info('mobile reader: review confirmation accepted');
    return html('<p>App Review account confirmed. Full editions are available.</p><p><a style="'+button+'" href="eclat-reader://auth?code='+code+'&amp;state='+state+'">Open ÉCLAT</a></p>');
  }
  async function exchange(code,verifier,token){
    const c=config();if(!c)return false;
    const {rows}=await sql`WITH used AS (
      DELETE FROM mobile_review_codes WHERE code_hash=${hash(code)} AND challenge=${hash(verifier)} AND generation=${c.generation} AND expires_at>now() RETURNING generation
    ) INSERT INTO mobile_review_sessions(token_hash,generation,expires_at)
      SELECT ${hash(token)},generation,now()+interval '24 hours' FROM used RETURNING token_hash`;
    if(rows.length)console.info('mobile reader: review exchange accepted');
    return rows.length>0;
  }
  async function session(request){
    const c=config(),token=bearer(request);if(!c||!token)return false;
    const {rows}=await sql`SELECT 1 FROM mobile_review_sessions WHERE token_hash=${hash(token)} AND generation=${c.generation} AND expires_at>now() LIMIT 1`;
    return rows.length>0;
  }
  async function logout(token){
    if(enabled())await sql`DELETE FROM mobile_review_sessions WHERE token_hash=${hash(token)}`;
  }
  return {enabled,authorize,exchange,session,logout};
}
