import {sql} from '../lib/db.js';
import {getSessionUser} from '../lib/session-user.js';
import {parseCookies} from '../lib/session.js';
import {productIdsFor} from '../lib/products.js';
import {get} from '@vercel/blob';
import {createMobileHandler} from '../lib/mobile-handler.js';
import manifest from '../lib/mobile-editions.js';
import {createAppleHandler} from '../lib/mobile-apple.js';
import {verifyAppleIdentity} from '../lib/mobile-apple-verify.js';
const enabled=()=>process.env.ECLAT_MOBILE_ENABLED==='1';
const mobile=createMobileHandler({
  enabled,
  manifest,sql,getSessionUser,parseCookies,csrfKey:()=>process.env.ECLAT_APPLE_NONCE_SECRET,publisherDigest:()=>process.env.ECLAT_PUBLISHER_EMAIL_SHA256,productIdsFor,
  getBlob:(pathname,options)=>get(pathname,options),
});

const apple=createAppleHandler({enabled:()=>enabled()&&Boolean(process.env.ECLAT_APPLE_SIGNIN_PRIVATE_KEY&&process.env.ECLAT_APPLE_SIGNIN_KEY_ID&&process.env.ECLAT_APPLE_TEAM_ID),nonceKey:()=>process.env.ECLAT_APPLE_NONCE_SECRET,sql,verifyIdentity:verifyAppleIdentity});
export default {fetch(request){return ['apple-start','apple-finish'].includes(new URL(request.url).searchParams.get('action'))?apple.fetch(request):mobile.fetch(request);}};
