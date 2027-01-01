import {routeMobileRequest} from '../lib/mobile-public-catalog.mjs';
import {createFreeArchiveHandler,FREE_ACTIONS} from '../lib/free-archive.mjs';
import {FREE_BACK_ISSUES_ACTIVE} from '../lib/free-archive-policy.mjs';
import {sql} from '../lib/db.js';
import {getSessionUser} from '../lib/session-user.js';
import {parseCookies} from '../lib/session.js';
import {productIdsFor} from '../lib/products.js';
import {get} from '@vercel/blob';
import {createMobileHandler} from '../lib/mobile-handler.js';
import manifest from '../lib/mobile-editions.js';
import {createAppleHandler} from '../lib/mobile-apple.js';
import {createReviewAccess} from '../lib/mobile-review.js';
import {verifyAppleIdentity} from '../lib/mobile-apple-verify.js';
const enabled=()=>process.env.ECLAT_MOBILE_ENABLED==='1';
const reviewAccess=createReviewAccess({sql,credentialDigest:()=>process.env.ECLAT_REVIEW_PASSWORD_SHA256,csrfKey:()=>process.env.ECLAT_APPLE_NONCE_SECRET});
const mobile=createMobileHandler({
  reviewAccess,
  enabled,
  manifest,sql,getSessionUser,parseCookies,csrfKey:()=>process.env.ECLAT_APPLE_NONCE_SECRET,publisherDigest:()=>process.env.ECLAT_PUBLISHER_EMAIL_SHA256,productIdsFor,
  getBlob:(pathname,options)=>get(pathname,options),
});

const apple=createAppleHandler({enabled:()=>enabled()&&Boolean(process.env.ECLAT_APPLE_SIGNIN_PRIVATE_KEY&&process.env.ECLAT_APPLE_SIGNIN_KEY_ID&&process.env.ECLAT_APPLE_TEAM_ID),nonceKey:()=>process.env.ECLAT_APPLE_NONCE_SECRET,sql,verifyIdentity:verifyAppleIdentity});
const freeArchive=createFreeArchiveHandler({enabled:()=>FREE_BACK_ISSUES_ACTIVE,manifest,getBlob:(pathname,options)=>get(pathname,options)});
export default {fetch(request){
  const action=new URL(request.url).searchParams.get('action');
  if(FREE_ACTIONS.has(action))return freeArchive(request);
  return routeMobileRequest(request,{apple,mobile});
}};

