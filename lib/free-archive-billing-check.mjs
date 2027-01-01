// Injection permits purely local testing; never mutate Stripe. Refuse cutover if
// recurring digital-magazine billing cannot be verified inactive.
export async function checkDigitalSubscriptions(targets){
  let count=0;const seen=new Set();
  for(const {client,productId} of targets){
    if(!client)throw Error('Digital billing connection unavailable');
    const product=await client.products.retrieve(productId);
    if(product?.id!==productId||product?.livemode!==true)throw Error('Digital billing product could not be verified in live mode');
    for await(const price of client.prices.list({product:productId,type:'recurring',limit:100})){
      if(price.product!==productId||price.livemode!==true)throw Error('Invalid digital subscription price');
      for await(const subscription of client.subscriptions.list({price:price.id,status:'all',limit:100})){
        if(typeof subscription.id!=='string'||subscription.livemode!==true)throw Error('Invalid live subscription record');
        if(!['canceled','incomplete_expired'].includes(subscription.status)&&!seen.has(subscription.id)){seen.add(subscription.id);count++;}
      }
    }
  }
  return count;
}
