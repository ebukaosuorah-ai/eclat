import {createHash} from 'node:crypto';
import {pagePath} from './mobile-protocol.js';

import {FREE_ISSUE_IDS,freeTopicHref} from './free-archive-policy.mjs';
import storyIndex from './free-archive-index.mjs';
const topics=['Travel','Style','Dining','Culture','Living'];
const ISSUES=Object.freeze({'1':'The New Architect of Modern Living','2':'The Power of Vision','3':'The Legacy Issue','4':'The Legacy of Giving'});
const url=(action,issue='',page='')=>'/api/mobile?action='+action+(issue?'&issue='+issue:'')+(page?'&page='+page:'');
const headers={'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const json=(body,status=200)=>Response.json(body,{status,headers});
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(href,content)=>'<a href="'+escape(href)+'">'+escape(content)+'</a>';
const html=(title,body)=>new Response('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+escape(title)+'</title><style>html{color-scheme:light;background:#faf7f0;color:#171715;font:17px system-ui}body{max-width:940px;margin:0 auto;padding:24px}header{border-bottom:1px solid #d7cfc0;padding:7px 0 18px;font:38px Georgia}h1,h2{font-family:Georgia;font-weight:400}a{color:#795b2b;text-underline-offset:4px}a:focus-visible{outline:3px solid #795b2b;outline-offset:4px}li{margin:18px 0}img{display:block;max-width:100%;height:auto;margin:18px auto}nav{display:flex;justify-content:space-between;gap:16px;align-items:center;flex-wrap:wrap;padding:16px 0}p{line-height:1.6}</style></head><body><header>ÉCLAT.</header><main>'+body+'</main></body></html>',{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",'X-Frame-Options':'DENY'}});
export const FREE_ACTIONS=new Set(['free-status','free-archive','free-page','free-image']);
export function createFreeArchiveHandler({enabled,manifest,getBlob}) {
  return async function freeArchive(request){
    const u=new URL(request.url),action=u.searchParams.get('action');
    if(!FREE_ACTIONS.has(action))return json({error:'Not found'},404);
    if(!enabled())return json({error:'Complimentary archive unavailable'},404);
    if(request.method!=='GET')return json({error:'Method not allowed'},405);
    // Reject duplicate or unexpected input. No storage path, account, or token input.
    for(const k of u.searchParams.keys())if(!['action','issue','page','topic'].includes(k)||u.searchParams.getAll(k).length!==1)return json({error:'Invalid request'},400);
    const issues=Object.fromEntries(FREE_ISSUE_IDS.filter(i=>Number.isInteger(manifest[i]?.count)&&manifest[i].count>=1&&manifest[i].count<=500&&manifest[i].pages?.length===manifest[i].count).map(i=>['issue-'+i,manifest[i].count]));
    const issue=u.searchParams.get('issue'),page=u.searchParams.get('page'),topic=u.searchParams.get('topic');
    if(topic!==null&&(action!=='free-archive'||issue||page||!topics.includes(topic)))return json({error:'Invalid topic'},400);
    if(action==='free-status')return issue||page?json({error:'Invalid request'},400):json({enabled:true,issues});
    if(action==='free-archive'&&!issue&&!page){
      const filterNav='<nav aria-label="Editorial categories">'+link(url('free-archive'),'All topics')+topics.map(t=>link(freeTopicHref(t),t)).join('')+'</nav>';
      const groups=(topic?[topic]:topics).map(t=>'<section><h2>'+escape(t)+'</h2><ul>'+storyIndex.filter(r=>r.topic===t&&FREE_ISSUE_IDS.includes(String(r.issue))&&issues['issue-'+r.issue]).map(r=>'<li>'+link(url('free-archive',String(r.issue),'1'),r.title)+'<small> · Issue '+r.issue+' · '+escape(r.department)+' · Print page '+r.sourcePage+'</small></li>').join('')+'</ul></section>').join('');
      return html('ÉCLAT — Free digital archive','<h1>Read the magazine</h1><p>Complimentary digital editions. No subscription required.</p><ul>'+FREE_ISSUE_IDS.filter(i=>issues['issue-'+i]).map(i=>'<li>'+link(url('free-archive',i,'1'),'Issue '+i+' · '+ISSUES[i])+'</li>').join('')+'</ul><h2>Explore our stories</h2><p>Story links open their original editions. Print page references help you find the story; digital page numbering can differ.</p>'+filterNav+groups);
    }
    // Exact issue allowlist keeps all future and unreleased publications private.
    if(!FREE_ISSUE_IDS.includes(issue)||!issues['issue-'+issue]||!page||!/^([1-9][0-9]{0,2})$/.test(page)||Number(page)>issues['issue-'+issue])return json({error:'Edition page not found'},404);
    const entry=pagePath(manifest,issue,page);
    if(!entry||!Number.isInteger(entry.bytes)||entry.bytes<1||entry.bytes>2500000||!Number.isInteger(entry.width)||!Number.isInteger(entry.height)||entry.width<1||entry.width>3000||entry.height<1||entry.height>3000||!/^[a-f0-9]{64}$/.test(entry.sha256))return json({error:'Page unavailable'},503);
    if(action==='free-archive'){
      const n=Number(page),total=issues['issue-'+issue];
      const nav='<nav>'+(n>1?link(url('free-archive',issue,String(n-1)),'Previous page'):'<span>First page</span>')+'<span>Page '+n+' of '+total+'</span>'+(n<total?link(url('free-archive',issue,String(n+1)),'Next page'):'<span>Last page</span>')+'</nav>';
      const jump='<form action="/api/mobile" method="get"><input type="hidden" name="action" value="free-archive"><input type="hidden" name="issue" value="'+issue+'"><label>Go to page <input name="page" type="number" min="1" max="'+total+'" value="'+n+'" required></label> <button type="submit">Go</button></form>';
      return html(ISSUES[issue]+' — page '+n,'<p>'+link(url('free-archive'),'All issues')+'</p><h1>'+escape(ISSUES[issue])+'</h1>'+nav+jump+'<img src="'+escape(url('free-image',issue,page))+'" alt="Issue '+issue+', page '+page+'" width="'+entry.width+'" height="'+entry.height+'">'+nav);
    }
    try{
      const blob=await getBlob(entry.pathname,{access:'private'});
      if(!blob||blob.statusCode!==200||!blob.stream)return json({error:'Page unavailable'},503);
      // Bound stream reads before allocating full buffer.
      const reader=blob.stream.getReader(),chunks=[];let size=0;
      try{for(;;){const x=await reader.read();if(x.done)break;size+=x.value.byteLength;if(size>entry.bytes||size>2500000){await reader.cancel();return json({error:'Page unavailable'},503);}chunks.push(Buffer.from(x.value));}}finally{reader.releaseLock();}
      const bytes=Buffer.concat(chunks);
      if(bytes.length!==entry.bytes||bytes[0]!==0xff||bytes[1]!==0xd8||createHash('sha256').update(bytes).digest('hex')!==entry.sha256)return json({error:'Page unavailable'},503);
      const publicPageHeaders={...headers,'Cache-Control':'public, max-age=300','Vercel-CDN-Cache-Control':'public, s-maxage=3600','CDN-Cache-Control':'public, s-maxage=3600'};
      if(action==='free-image')return new Response(bytes,{headers:{...publicPageHeaders,'Content-Type':'image/jpeg'}});
      return Response.json({page:Number(page),width:entry.width,height:entry.height,jpeg:bytes.toString('base64')},{headers:publicPageHeaders});
    }catch{return json({error:'Page unavailable'},503);}
  };
}
