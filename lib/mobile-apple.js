import {createHmac, randomBytes, timingSafeEqual} from 'node:crypto';
import {bearer,hash,json,secret,valid} from './mobile-protocol.js';

const now=()=>Math.floor(Date.now()/1000);
const sign=(key,value)=>createHmac('sha256',key).update(value).digest('base64url');
export function mintChallenge(key,purpose,userId){
  const payload=Buffer.from(JSON.stringify({p:purpose,u:userId??null,exp:now()+300,r:randomBytes(16).toString('hex')})).toString('base64url');
  return payload+'.'+sign(key,payload);
}
export function verifyChallenge(key,nonce){
  if(typeof nonce!=='string'||nonce.length>300)return null;
  const [payload,sig,...rest]=nonce.split('.');
  if(!payload||!sig||rest.length||!/^[a-z0-9_-]+$/i.test(payload)||!/^[a-z0-9_-]+$/i.test(sig))return null;
  const a=Buffer.from(sig),b=Buffer.from(sign(key,payload));
  if(a.length!==b.length||!timingSafeEqual(a,b))return null;
  try {
    const obj=JSON.parse(Buffer.from(payload,'base64url').toString());
    if(!['link','login'].includes(obj.p)||!Number.isInteger(obj.exp)||obj.exp<=now()||obj.exp>now()+300||typeof obj.r!=='string')return null;
    if(obj.p==='link'&&!/^\d+$/.test(String(obj.u)))return null;
    if(obj.p==='login'&&obj.u!==null)return null;
    return obj;
  } catch {return null;}
}
export function createAppleHandler({enabled,nonceKey,sql,verifyIdentity}){
  async function reader(request){
    const token=bearer(request);
    if(!token)return null;
    const {rows}=await sql`SELECT u.id FROM mobile_reader_sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=${hash(token)} AND s.expires_at>now() LIMIT 1`;
    return rows[0]??null;
  }
  return {async fetch(request){
    const key=nonceKey();
    if(!enabled()||typeof key!=='string'||key.length<64)return json({error:'Apple sign-in unavailable'},503);
    if(request.method!=='POST')return json({error:'Method not allowed'},405);
    if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'Invalid request'},400);
    const action=new URL(request.url).searchParams.get('action');
    try {
      const text=await request.text();
      if(text.length>16000)return json({error:'Invalid request'},400);
      let body;try{body=JSON.parse(text);}catch{return json({error:'Invalid request'},400);}
      if(action==='apple-start'){
        if(typeof body?.link!=='boolean')return json({error:'Invalid request'},400);
        const user=body.link?await reader(request):null;
        if(body.link&&!user)return json({error:'Sign-in required'},401);
        return json({nonce:mintChallenge(key,body.link?'link':'login',user?String(user.id):null)});
      }
      if(action!=='apple-finish')return json({error:'Not found'},404);
      const challenge=verifyChallenge(key,body?.nonce);
      if(!challenge||typeof body.identityToken!=='string'||typeof body.authorizationCode!=='string'||!body.authorizationCode||body.authorizationCode.length>3000)return json({error:'Invalid Apple sign-in'},400);
      const user=challenge.p==='link'?await reader(request):null;
      if(challenge.p==='link'&&String(user?.id)!==challenge.u)return json({error:'Sign-in required'},401);
      const subject=await verifyIdentity(body);
      if(typeof subject!=='string'||!subject||subject.length>255)return json({error:'Invalid Apple sign-in'},401);
      if(challenge.p==='link'){
        // No automatic association by email. Linking requires both live accounts.
        await sql`INSERT INTO mobile_apple_accounts (apple_sub,user_id) VALUES (${subject},${user.id}) ON CONFLICT DO NOTHING`;
        const {rows}=await sql`SELECT user_id FROM mobile_apple_accounts WHERE apple_sub=${subject} AND user_id=${user.id} LIMIT 1`;
        if(!rows.length)return json({error:'Apple account already linked elsewhere'},409);
        return json({linked:true});
      }
      const sessionToken=secret();
      const {rows}=await sql`INSERT INTO mobile_reader_sessions(token_hash,user_id,expires_at)
        SELECT ${hash(sessionToken)},a.user_id,now()+interval '30 days' FROM mobile_apple_accounts a JOIN users u ON u.id=a.user_id WHERE a.apple_sub=${subject} RETURNING user_id`;
      if(!rows.length)return json({error:'Link Apple to your existing reader account first'},404);
      return json({token:sessionToken});
    } catch {return json({error:'Apple sign-in unavailable'},503);}
  }};
}
