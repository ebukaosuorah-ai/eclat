import {createHash,randomBytes,timingSafeEqual} from 'node:crypto';
const HEX=/^[a-f0-9]{64}$/;
export const origin='https://www.eclat.lifestyle';
export const valid=val=>typeof val==='string'&&HEX.test(val);
export const hash=val=>createHash('sha256').update(val).digest('hex');
export const secret=()=>randomBytes(32).toString('hex');
export function equal(a,b){return valid(a)&&valid(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));}
export function bearer(request){const match=/^Bearer ([a-f0-9]{64})$/.exec(request.headers.get('authorization')||'');return match?.[1]||null;}
export function pagePath(manifest,issue,page){
  if(!/^[1-4]$/.test(issue??'')||!(/^[1-9][0-9]{0,2}$/).test(page??''))return null;
  const entry=manifest[issue]?.pages?.[Number(page)-1];
  if(!entry)return null;
  return {...entry,pathname:'magazines/v1/issue-'+issue+'/page-'+page.padStart(3,'0')+'.jpg'};
}
export function json(data,status=200){
  return Response.json(data,{status,headers:{'Cache-Control':'private, no-store, max-age=0','Pragma':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
}
export function html(body,status=200,extra={}){
  return new Response('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ÉCLAT Reader</title><style>body{background:#f8f5ed;color:#32131e;font:17px system-ui;margin:auto;padding:32px;max-width:500px}h1{font:42px Georgia}button{padding:14px 22px;background:#601832;color:white;border:none;border-radius:3px;font:inherit}</style></head><body><h1>ÉCLAT.</h1>'+body+'</body></html>',{status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY',...extra}});
}
export function redirect(location,extra={}){
  return new Response(null,{status:303,headers:{Location:location,'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer',...extra}});
}
