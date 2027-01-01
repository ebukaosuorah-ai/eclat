import test from 'node:test';
import assert from 'node:assert/strict';
import {buildPublicCatalog} from '../lib/mobile-public-catalog-builder.mjs';
import {publicCatalogResponse,routeMobileRequest} from '../lib/mobile-public-catalog.mjs';
import {validateCatalog,mergeCatalog,catalogRefreshResult} from '../lib/mobile-catalog-build6-validator.mjs';
import snapshot from '../lib/mobile-public-catalog-snapshot.mjs';
const makeRequest=(action,method='GET')=>new Request('https://www.eclat.lifestyle/api/mobile?action='+action,{method});
test('committed feed validates with the exact Build 6 protocol', ()=>{
  assert.deepEqual(validateCatalog(snapshot).items.filter(x=>x.kind!=='lifestyle').map(x=>x.id),['issue-4','issue-3','issue-2','issue-1','under-the-baobab']);
  assert.deepEqual(snapshot.items.filter(x=>x.kind==='archive').map(x=>x.pageCount),[100,69,61,60]);
});
test('only public metadata and approved preview pages are published',()=>{
  assert.equal(snapshot.items.filter(x=>x.kind==='archive').length,4);
  for (const x of snapshot.items.filter(x=>x.kind==='archive')) {
    assert.equal(x.preview.length,5);
    const no=x.id.slice(6);
    x.preview.forEach((p,i)=>assert.equal(p.url,'https://www.eclat.lifestyle/assets/images/magazine-preview/'+no+'/page-0'+(i+1)+'.jpg'));
  }
  const serialized=JSON.stringify(snapshot);
  for(const forbidden of ['sha256','subscriber','blob','privateAudio','audioUrl','token','password','signedUrl'])assert.ok(!serialized.includes(forbidden),forbidden);
  assert.ok(snapshot.items.every(x=>['books','archive','lifestyle'].includes(x.kind)));
});
test('refresh response is real JSON, public, stable and deterministic',async()=>{
  const a=publicCatalogResponse(makeRequest('catalog')),b=publicCatalogResponse(makeRequest('catalog'));
  assert.equal(a.status,200);
  assert.ok(a.headers.get('content-type').includes('application/json'));
  assert.equal(a.headers.get('vercel-cdn-cache-control'),'public, s-maxage=120');
  const parsed=validateCatalog(await a.json());
  assert.equal(parsed.revision,snapshot.revision);
  assert.deepEqual(parsed,await b.json());
});
test('HEAD returns no body; other methods rejected',async()=>{
  const head=publicCatalogResponse(makeRequest('catalog','HEAD'));
  assert.equal(head.status,200);assert.equal(await head.text(),'');
  const post=publicCatalogResponse(makeRequest('catalog','POST'));
  assert.equal(post.status,405);assert.equal(post.headers.get('allow'),'GET, HEAD');
});
test('catalog route cannot call either account or subscription handler',async()=>{
  const forbidden={fetch:()=>{throw new Error('must not be called')}};
  assert.equal((await routeMobileRequest(makeRequest('catalog'),{apple:forbidden,mobile:forbidden})).status,200);
});
test('existing action routing remains unchanged',async()=>{
  const apple={fetch:r=>({route:'apple',request:r})},mobile={fetch:r=>({route:'mobile',request:r})};
  for (const action of ['apple-start','apple-finish','authorize','entitlement','page','sign-out','unknown']) {
    const req=makeRequest(action);
    const response=routeMobileRequest(req,{apple,mobile});
    assert.equal(response.request,req);
    assert.equal(response.route,action.startsWith('apple-')?'apple':'mobile');
  }
});
test('native merge retains existing noncatalog items and private music',()=>{
  const base=[{id:'issue-4',title:'built-in'},{id:'track-private-1',kind:'music',audio:'local-only'},{id:'marrakech',kind:'lifestyle'}];
  const merged=mergeCatalog(base,validateCatalog(snapshot));
  assert.equal(merged.find(x=>x.id==='track-private-1'),base[1]);
  assert.equal(merged.find(x=>x.id==='marrakech'),base[2]);
  assert.match(merged.find(x=>x.id==='issue-4').title,/Legacy/);
  assert.equal(merged.find(x=>x.id==='issue-4').preview.length,5);
});
test('app accepts a new revision and rejects rollback',()=>{
  assert.deepEqual(catalogRefreshResult(null,snapshot),{accept:true,status:'current'});
  assert.deepEqual(catalogRefreshResult(snapshot,snapshot),{accept:false,status:'current'});
  assert.deepEqual(catalogRefreshResult(snapshot,{...snapshot,revision:snapshot.revision-1}),{accept:false,status:'cached'});
});
const demoEdition={no:7,title:'New Issue',date:'February 2027',blurb:'A published issue.',pages:30,img:'/assets/images/covers/no-7-eclat-vol-7.jpg'};
const demoManifest={'7':{count:30,pages:Array(30).fill({sha256:'not-public'})}};
const generate=(editions,manifest=demoManifest,getImage=()=>({width:1000,height:1414}))=>buildPublicCatalog({editions,books:[],manifest,revision:100,getImage,now:Date.parse('2026-12-30')});
test('future issue can join only once website and subscriber manifest are ready',()=>{
  assert.equal(generate([demoEdition]).items[0].id,'issue-7');
  assert.throws(()=>generate([demoEdition],{}),/Empty magazine catalog/);
  assert.throws(()=>generate([{...demoEdition,publishAt:'2027-02-01'}]),/Empty magazine catalog/);
  assert.throws(()=>generate([{...demoEdition,draft:true}]),/Empty magazine catalog/);
  assert.throws(()=>generate([{...demoEdition,pages:31}]),/Empty magazine catalog/);
});
test('missing public image prevents a broken snapshot from publishing',()=>{
  assert.throws(()=>generate([demoEdition],demoManifest,()=>undefined),/Missing or oversized public image/);
});
test('unsafe paths are rejected, even if an image resolver supplies dimensions',()=>{
  assert.throws(()=>generate([{...demoEdition,img:'https://other.example/private.jpg'}]),/Unexpected public image path/);
  assert.throws(()=>generate([{...demoEdition,img:'/assets/images/../private.jpg'}]),/Unexpected public image path/);
});
