// This handler has no database, authorization, Blob, private-audio or billing dependency.
import snapshot from './mobile-public-catalog-snapshot.mjs';
import {validateCatalog} from './mobile-catalog-build6-validator.mjs';
const body = JSON.stringify(validateCatalog(snapshot));
const headers = {
  'Content-Type':'application/json; charset=utf-8',
  'Cache-Control':'public, max-age=0, must-revalidate',
  'Vercel-CDN-Cache-Control':'public, s-maxage=120',
  'X-Content-Type-Options':'nosniff',
};
export function publicCatalogResponse(request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(JSON.stringify({error:'Method not allowed'}), {
      status:405, headers:{'Content-Type':headers['Content-Type'],'Cache-Control':'no-store','Allow':'GET, HEAD'},
    });
  }
  return new Response(request.method === 'HEAD' ? null : body,{status:200,headers});
}

// Preserve all existing subscription and Apple authentication actions.
export function routeMobileRequest(request,{apple,mobile}) {
  const action = new URL(request.url).searchParams.get('action');
  if(action==='catalog')return publicCatalogResponse(request);
  return ['apple-start','apple-finish'].includes(action)?apple.fetch(request):mobile.fetch(request);
}
