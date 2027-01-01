import test from 'node:test';
import assert from 'node:assert/strict';
import manifest from '../lib/mobile-editions.js';
import snapshot from '../lib/mobile-public-catalog-snapshot.mjs';
import {validateCatalog} from '../lib/mobile-catalog-build6-validator.mjs';
import {withFreeArchiveCatalog} from '../lib/free-archive-catalog.mjs';
import {createFreeArchiveHandler} from '../lib/free-archive.mjs';
import {checkDigitalSubscriptions} from '../lib/free-archive-billing-check.mjs';
import {isFreeOnlineProduct,isFreeBackIssue} from '../lib/free-archive-policy.mjs';
import storyIndex from '../lib/free-archive-index.mjs';
const handler=createFreeArchiveHandler({enabled:()=>true,manifest,getBlob:async()=>{throw Error('Unexpected storage access')}});
const req=q=>new Request('https://www.eclat.lifestyle/api/mobile?'+q);
test('65 published stories organized under five topics, no future issues',()=>{
  assert.equal(storyIndex.length,65);
  for(const row of storyIndex){assert.ok(isFreeBackIssue(row.issue));assert.ok(row.sourcePage>0&&row.sourcePage<=manifest[row.issue].count);}
  assert.deepEqual([...new Set(storyIndex.map(x=>x.topic))].sort(),['Culture','Dining','Living','Style','Travel']);
  assert.ok(!isFreeBackIssue(5));assert.ok(!isFreeOnlineProduct('book-hardcopy'));assert.ok(isFreeOnlineProduct('eclat-online'));
});
test('production catalog compatible with current native client and repeat generation',()=>{
  const valid=validateCatalog(snapshot);assert.deepEqual(valid.items.filter(x=>x.kind==='archive').map(x=>x.id).sort(),['issue-1','issue-2','issue-3','issue-4']);
  assert.equal(valid.items.filter(x=>x.kind==='lifestyle').length,7);
  assert.ok(valid.items.filter(x=>x.kind==='lifestyle').every(x=>x.imageUrl.endsWith('-fit-v1.jpg')));
  const fashion=valid.items.find(x=>x.id==='lifestyle-fashion');
  assert.equal(fashion.title,'Seven African fashion labels to know');
  assert.equal(fashion.credit.license,'CC BY-SA 4.0');
  assert.equal(fashion.body.length,7);
  assert.ok(valid.items.some(x=>x.title==='The Modern Gentleman' && x.body.length>3));
  assert.ok(valid.items.filter(x=>x.kind==='lifestyle'&&x.id!=='lifestyle-fashion').every(x=>x.label.match(/^Issue [1-4] · Complimentary$/)));
  assert.ok(valid.items.every(x=>x.title!=='Marrakech'));
  const ride=valid.items.find(x=>x.id==='reading-3-the-ride-home');
  assert.equal(ride.title,'The Ride Home');
  assert.equal(ride.label,'Issue 3 · Complimentary');
  assert.equal(ride.url,'https://www.eclat.lifestyle/editions/3');
  assert.ok(ride.body[0].text.startsWith('I called Tony'));
  assert.ok(ride.body.at(-1).text.endsWith('I should call him more often.'));
  assert.equal(valid.items.at(-1).id,ride.id);
  assert.equal(valid.removedIds.length,5);
  assert.deepEqual(validateCatalog(withFreeArchiveCatalog(snapshot)),valid);
  assert.throws(()=>withFreeArchiveCatalog({...snapshot,items:[...snapshot.items,{id:"issue-5",kind:"archive"}]}));
});
test('real manifest public status lists exactly 290 published pages',async()=>{
  const res=await handler(req('action=free-status'));const data=await res.json();assert.equal(data.enabled,true);
  assert.deepEqual(Object.keys(data.issues),['issue-1','issue-2','issue-3','issue-4']);assert.equal(Object.values(data.issues).reduce((a,b)=>a+b,0),290);
});
test('category filter and rejection of future issues',async()=>{
  const res=await handler(req('action=free-archive&topic=Travel'));const h=await res.text();
  assert.match(h,/<h2>Travel<\/h2>/);assert.doesNotMatch(h,/<h2>Culture<\/h2>|Issue 5/);
  for(const q of ['action=free-archive&issue=5&page=1','action=free-image&issue=5&page=1','action=free-archive&topic=Unreleased','action=free-archive&issue=4&page=101'])assert.ok((await handler(req(q))).status>=400);
});
const client=(subscriptions,live=true)=>({
  products:{retrieve:async id=>({id,livemode:live})},
  prices:{list:async function*({product}){yield {id:'price_example',product,livemode:live}}},
  subscriptions:{list:async function*(){for(const [id,status] of subscriptions)yield {id,status,livemode:live}}}
});
test('existing subscriber gate checks renewals and deduplicates',async()=>{
  const c=client([['sub_past','canceled'],['sub_open','active'],['sub_pending','incomplete'],['sub_expired','incomplete_expired']]);
  assert.equal(await checkDigitalSubscriptions([{client:c,productId:'prod_A'},{client:c,productId:'prod_B'}]),2);
  assert.equal(await checkDigitalSubscriptions([{client:client([['sub_past','canceled']]),productId:'prod_A'}]),0);
});
test('billing gate refuses missing or test-mode product connections',async()=>{
  await assert.rejects(checkDigitalSubscriptions([{client:null,productId:'prod_A'}]));
  await assert.rejects(checkDigitalSubscriptions([{client:client([],false),productId:'prod_A'}]));
});
