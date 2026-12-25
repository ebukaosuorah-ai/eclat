import {createRemoteJWKSet,jwtVerify,SignJWT,importPKCS8} from 'jose';
const issuer='https://appleid.apple.com';
const clientId='lifestyle.eclat.magazine';
const jwks=createRemoteJWKSet(new URL(issuer+'/auth/keys'));
export async function verifyAppleIdentity({identityToken,authorizationCode,nonce}){
  const check={issuer,audience:clientId,algorithms:['RS256']};
  const {payload}=await jwtVerify(identityToken,jwks,check);
  if(typeof payload.sub!=='string'||payload.nonce!==nonce)return null;
  // Apple authorization codes are single-use. Exchange each code on the
  // server, and confirm the returned signed identity belongs to the same user.
  const key=await importPKCS8(process.env.ECLAT_APPLE_SIGNIN_PRIVATE_KEY.replace(/\\n/g,'\n'),'ES256');
  const clientSecret=await new SignJWT({}).setProtectedHeader({alg:'ES256',kid:process.env.ECLAT_APPLE_SIGNIN_KEY_ID})
    .setIssuer(process.env.ECLAT_APPLE_TEAM_ID).setAudience(issuer).setSubject(clientId).setIssuedAt().setExpirationTime('5m').sign(key);
  const response=await fetch(issuer+'/auth/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:clientId,client_secret:clientSecret,code:authorizationCode,grant_type:'authorization_code'})});
  if(!response.ok)return null;
  const result=await response.json();
  const verified=await jwtVerify(result.id_token,jwks,check);
  if(verified.payload.sub!==payload.sub||(verified.payload.nonce&&verified.payload.nonce!==nonce))return null;
  // Do not persist Apple access or refresh tokens; ÉCLAT uses revocable opaque
  // reader sessions and asks for Apple authentication again on session expiry.
  return payload.sub;
}
