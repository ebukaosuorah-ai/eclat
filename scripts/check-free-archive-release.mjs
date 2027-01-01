import {FREE_BACK_ISSUES_ACTIVE} from '../lib/free-archive-policy.mjs';
import {checkDigitalSubscriptions} from '../lib/free-archive-billing-check.mjs';
if(FREE_BACK_ISSUES_ACTIVE && process.env.VERCEL_ENV==='production'){
  try{
    const {PRODUCTS,ECLAT_ONLINE_LIVE_PRODUCT}=await import('../lib/products.js');
    const {stripe,eclatOnlineStripe}=await import('../lib/stripe.js');
    const count=await checkDigitalSubscriptions([
      {client:stripe,productId:PRODUCTS['eclat-online'].productId},
      {client:eclatOnlineStripe,productId:ECLAT_ONLINE_LIVE_PRODUCT.productId}
    ]);
    console.log('Complimentary archive release check: digital magazine subscriptions requiring review = '+count);
    if(count!==0)process.exit(1);
  }catch{
    // Do not leak any Stripe error body, credentials or customer data.
    console.error('Complimentary archive release check: unable to verify all existing live digital magazine billing. Publication blocked.');
    process.exit(1);
  }
}
