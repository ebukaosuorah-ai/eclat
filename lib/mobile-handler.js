import {createHash,createHmac} from 'node:crypto';
import {origin,valid,hash,secret,equal,bearer,pagePath,json,html,redirect} from './mobile-protocol.js';
import {hasPublisherAccess} from './mobile-publisher.js';

// Dependency injection lets the same request handlers be tested without
// contacting production databases or paid storage.
export function createMobileHandler({enabled,manifest,getSessionUser,parseCookies,csrfKey,publisherDigest,sql,productIdsFor,getBlob,reviewAccess}){
  // Session-bound signed confirmation: no additional browser cookie is needed.
  // The key is derived with a dedicated label from the configured server secret.
  function csrfContext(request,user,challenge,state){
    const raw=parseCookies(request.headers.get('cookie')).session;
    const root=csrfKey?.();
    if(typeof root!=='string'||root.length<64||typeof raw!=='string'||!/^[a-zA-Z0-9_-]{43}$/.test(raw))return null;
    const key=createHmac('sha256',root).update('eclat-reader-form-key/v1').digest();
    return {key,parts:['eclat-reader-form/v1',hash(raw),String(user.id),challenge,state]};
  }
  function csrfSignature(ctx,expiry,nonce){
    return createHmac('sha256',ctx.key).update(JSON.stringify([...ctx.parts,expiry,nonce])).digest('hex');
  }
  function createCsrf(ctx){
    const expiry=String(Math.floor(Date.now()/1000)+300),nonce=secret();
    return expiry+'.'+nonce+'.'+csrfSignature(ctx,expiry,nonce);
  }
  function verifyCsrf(ctx,value){
    if(typeof value!=='string'||value.length>160)return false;
    const [expiry,nonce,signature,...extra]=value.split('.');
    const now=Math.floor(Date.now()/1000);
    if(extra.length||!/^\d{10}$/.test(expiry??'')||Number(expiry)<=now||Number(expiry)>now+300||!valid(nonce)||!valid(signature))return false;
    return equal(signature,csrfSignature(ctx,expiry,nonce));
  }
  async function session(request){
    const raw=bearer(request);
    if(!raw)return null;
    const {rows}=await sql`SELECT u.id FROM mobile_reader_sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=${hash(raw)} AND s.expires_at>now() LIMIT 1`;
    return rows[0]??null;
  }
  async function subscribed(userId){
    const [legacy,live]=productIdsFor('eclat-online');
    const {rows}=await sql`SELECT 1 FROM subscriptions WHERE user_id=${userId} AND stripe_product_id IN (${legacy},${live}) AND status='active' LIMIT 1`;
    if(rows.length>0)return true;
    return hasPublisherAccess(sql,userId,publisherDigest?.());
  }
  async function authorize(request,url){
    const challenge=url.searchParams.get('challenge'),state=url.searchParams.get('state');
    if(!valid(challenge)||!valid(state))return html('<p>Invalid sign-in request. Return to ÉCLAT and try again.</p>',400);
    if(url.searchParams.has('auth_error'))return html('<p>Sign-in was unsuccessful. Return to ÉCLAT and try again using an existing reader account.</p>',401);
    const path='/mobile-authorize?challenge='+challenge+'&state='+state;
    if(url.searchParams.get('review')==='1'){
      if(!reviewAccess?.enabled())return html('<p>App Review access is unavailable.</p>',404);
      return reviewAccess.authorize(request,challenge,state);
    }
    if(request.method==='GET'){
      const session=await getSessionUser(request);
      if(!session){
        const google='/api/auth/google?return_to='+encodeURIComponent(path);
        if(!reviewAccess?.enabled())return redirect(google);
        return html('<p>Sign in with your existing ÉCLAT reader account.</p><p><a style="display:inline-block;padding:14px 22px;background:#601832;color:white;border-radius:3px;text-decoration:none" href="'+google+'">Continue with Google</a></p><p><a style="color:#601832" href="'+path.replace('&','&amp;')+'&amp;review=1">App Review access</a></p>');
      }
      const context=csrfContext(request,session.user,challenge,state);
      if(!context)return html('<p>Reader sign-in is unavailable. Return to ÉCLAT and try again.</p>',503);
      const csrf=createCsrf(context);
      return html('<p>Connect your existing ÉCLAT account to the reader app.</p><form method="post" action="'+path+'"><input type="hidden" name="csrf" value="'+csrf+'"><button type="submit">Continue to ÉCLAT</button></form>');
    }
    if(request.method!=='POST')return html('<p>Invalid request.</p>',405);
    // iOS browser handoffs may omit Origin or send 'null' under no-referrer.
    // Reject explicit foreign origins/fetch sites; opaque origins still need the
    // authenticated session and valid session-bound signed form confirmation.
    const requestOrigin=request.headers.get('origin');
    const fetchSite=request.headers.get('sec-fetch-site');
    if((requestOrigin!==null&&requestOrigin!=='null'&&requestOrigin!==origin)||(fetchSite&&fetchSite!=='same-origin'&&fetchSite!=='none'))return html('<p>Return to ÉCLAT and try again.</p>',403);
    const userSession=await getSessionUser(request);
    if(!userSession)return html('<p>Your login has expired. Return to ÉCLAT and try again.</p>',401);
    if(!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded'))return html('<p>Invalid request.</p>',400);
    const body=await request.text();
    if(body.length>1024)return html('<p>Invalid request.</p>',400);
    const values=new URLSearchParams(body).getAll('csrf');
    const context=csrfContext(request,userSession.user,challenge,state);
    if(!context||values.length!==1||!verifyCsrf(context,values[0]))return html('<p>Sign-in expired. Return to ÉCLAT and try again.</p>',403);
    const code=secret();
    await sql`INSERT INTO mobile_reader_codes (code_hash,challenge,user_id,expires_at) VALUES (${hash(code)},${challenge},${userSession.user.id},now()+interval '2 minutes')`;
    // A POST redirect into a custom scheme can stall an iOS browser sheet.
    // Present a user-tapped link instead; the code is still short-lived,
    // bound to the verifier, and usable only once.
    console.info('mobile reader: browser confirmation accepted');
    return html('<p>Your reader account is confirmed.</p><p><a style="display:inline-block;padding:14px 22px;background:#601832;color:white;border-radius:3px;text-decoration:none" href="eclat-reader://auth?code='+code+'&amp;state='+state+'">Open ÉCLAT</a></p>');
  }
  return {async fetch(request){
    if(!enabled())return json({error:'Reader unavailable'},503);
    const url=new URL(request.url);
    const action=url.pathname==='/mobile-authorize'?'authorize':url.searchParams.get('action');
    try{
      if(action==='authorize')return await authorize(request,url);
      if(action==='exchange'){
        if(request.method!=='POST')return json({error:'Method not allowed'},405);
        if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'Invalid request'},400);
        const text=await request.text();
        if(text.length>1024)return json({error:'Invalid request'},400);
        let body;try{body=JSON.parse(text);}catch{return json({error:'Invalid request'},400);}
        if(!valid(body?.code)||!valid(body?.verifier))return json({error:'Invalid request'},400);
        const token=secret();
        // Atomic one-use exchange. Code is consumed only with the correct verifier.
        const {rows}=await sql`WITH used AS (
          DELETE FROM mobile_reader_codes WHERE code_hash=${hash(body.code)} AND challenge=${hash(body.verifier)} AND expires_at>now() RETURNING user_id
        ) INSERT INTO mobile_reader_sessions(token_hash,user_id,expires_at)
          SELECT ${hash(token)},user_id,now()+interval '30 days' FROM used RETURNING user_id`;
        if(!rows.length){
          if(await reviewAccess?.exchange(body.code,body.verifier,token))return json({token});
          console.info('mobile reader: code exchange rejected');return json({error:'Invalid sign-in code'},401);
        }
        console.info('mobile reader: code exchange accepted');
        return json({token});
      }
      if(action==='logout'){
        if(request.method!=='POST')return json({error:'Method not allowed'},405);
        const token=bearer(request);
        if(token){await sql`DELETE FROM mobile_reader_sessions WHERE token_hash=${hash(token)}`;await reviewAccess?.logout(token);}
        return json({ok:true});
      }
      if(!['status','page'].includes(action))return json({error:'Not found'},404);
      if(request.method!=='GET')return json({error:'Method not allowed'},405);
      const user=await session(request);
      const review=!user&&await reviewAccess?.session(request);
      if(!user&&!review)return json({error:'Sign-in required'},401);
      const entitled=review||await subscribed(user.id);
      if(action==='status')return json({user:'reader',entitled,issues:entitled?Object.fromEntries(Object.entries(manifest).map(([id,entry])=>['issue-'+id,entry.count])):{}});
      if(!entitled)return json({error:'Subscription required'},403);
      const issue=url.searchParams.get('issue'),page=url.searchParams.get('page');
      const entry=pagePath(manifest,issue,page);
      if(!entry)return json({error:'Edition page not found'},404);
      const blob=await getBlob(entry.pathname,{access:'private'});
      if(!blob||blob.statusCode!==200||!blob.stream)return json({error:'Page unavailable'},503);
      const bytes=Buffer.from(await new Response(blob.stream).arrayBuffer());
      if(bytes.length!==entry.bytes||bytes.length>2500000||createHash('sha256').update(bytes).digest('hex')!==entry.sha256)return json({error:'Page unavailable'},503);
      return json({page:Number(page),width:entry.width,height:entry.height,jpeg:bytes.toString('base64')});
    }catch{return action==='authorize'?html('<p>Reader access is unavailable. Return to ÉCLAT and try again.</p>',503):json({error:'Reader service unavailable'},503);}
  }};
}
