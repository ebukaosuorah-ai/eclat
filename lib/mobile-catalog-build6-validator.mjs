// Public content only. Never store full subscriber pages or account information here.
const allowedHosts=new Set(['eclat.lifestyle','www.eclat.lifestyle']);
const imagePath=/\.(jpg|jpeg|png|webp)$/i;
export function trustedURL(raw,kind='site'){
  try{
    const u=new URL(raw);
    if(u.protocol!=='https:'||u.username||u.password||u.port||u.hash)return false;
    if(kind==='merch')return ['ladidier.com','www.ladidier.com'].includes(u.hostname)&&u.pathname==='/merch.html'&&!u.search;
    if(kind==='video')return ['youtube.com','www.youtube.com','youtu.be',...allowedHosts].includes(u.hostname);
    if(!allowedHosts.has(u.hostname))return false;
    if(kind==='image')return imagePath.test(u.pathname);
    if(kind==='audio')return /\.(mp3|m4a|aac)$/i.test(u.pathname);
    return true;
  }catch{return false;}
}
const str=(s,max=250)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
const id=s=>str(s,90)&&/^[a-z0-9][a-z0-9-]*$/.test(s);
const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const copy=(o,keys)=>Object.fromEntries(keys.filter(k=>o[k]!==undefined).map(k=>[k,o[k]]));
export function validateCatalog(data){
  if(data?.schema!==2||!integer(data.revision,1,Number.MAX_SAFE_INTEGER)||!Array.isArray(data.items)||data.items.length>3000)throw Error('Invalid catalog');
  const seen=new Set();
  const items=data.items.map(x=>{
    if(!id(x.id)||seen.has(x.id)||!str(x.title)||!str(x.label)||!str(x.description,15000)||!trustedURL(x.imageUrl,'image'))throw Error('Invalid item');
    seen.add(x.id);
    const common={...copy(x,['id','title','label','description','imageUrl','kind'])};
    if(x.kind==='archive'){
      if(!/^issue-[1-9]\d{0,2}$/.test(x.id)||!integer(x.pageCount,1,500)||!Array.isArray(x.preview)||x.preview.length<1||x.preview.length>5||x.preview.length>x.pageCount||!x.preview.every(p=>trustedURL(p.url,'image')&&integer(p.width,1,3000)&&integer(p.height,1,3000)))throw Error('Invalid issue');
      return {...common,pageCount:x.pageCount,preview:x.preview.map(p=>copy(p,['url','width','height'])),heroDescription:str(x.heroDescription,500)?x.heroDescription:x.description};
    }
    if(x.kind==='music'||x.kind==='audiobooks'){
      if(!trustedURL(x.audioUrl,'audio')||!str(x.artist)||!str(x.album)||!integer(x.trackNumber,1,500))throw Error('Invalid audio');
      return {...common,...copy(x,['audioUrl','artist','album','trackNumber'])};
    }
    if(x.kind==='merch'){
      if(x.physical!==true||!trustedURL(x.url,'merch'))throw Error('Invalid merchandise');
      return {...common,url:x.url,physical:true,action:'View merchandise'};
    }
    if(x.kind==='books'||x.kind==='videos'){
      if(!trustedURL(x.url,x.kind==='videos'?'video':'site'))throw Error('Invalid external link');
      return {...common,url:x.url,action:x.kind==='videos'?'Watch video':'View book'};
    }
    if(x.kind==='lifestyle'){
      if(!trustedURL(x.url)||!str(x.topic,80)||!str(x.alt,500)||!str(x.department,100)||!Array.isArray(x.body)||!x.body.length||x.body.length>100||!x.body.every(p=>(p.heading===undefined||str(p.heading,500))&&str(p.text,15000)))throw Error('Invalid story');
      const c=x.credit;
      if(!str(c?.author)||!str(c?.license)||!trustedURL(c.source)||(c.licenseUrl&&!trustedURL(c.licenseUrl)))throw Error('Invalid credit');
      return {...common,...copy(x,['url','topic','alt','department','location']),...(x.topic==='Travel'&&str(x.destination,100)?{destination:x.destination.trim()}:{}),body:x.body.map(p=>copy(p,['heading','text'])),credit:copy(c,['author','license','source','licenseUrl'])};
    }
    throw Error('Unknown type');
  });
  const removed=data.removedIds??[];
  if(!Array.isArray(removed)||removed.length>3000||new Set(removed).size!==removed.length||removed.some(x=>!id(x)||seen.has(x)))throw Error('Invalid removed items');
  return {schema:2,revision:data.revision,items,...(removed.length?{removedIds:removed}:{})};
}
export const hydrate=x=>({...x,image:{uri:x.imageUrl},...(x.preview?{preview:x.preview.map(p=>({uri:p.url,width:p.width,height:p.height}))}:{})});
export function mergeCatalog(base,remote){
  const merged=new Map(base.map(i=>[i.id,i]));
  for(const id of remote?.removedIds??[])merged.delete(id);
  for(const x of remote?.items??[])merged.set(x.id,hydrate(x));
  return [...merged.values()];
}

// An older server snapshot must never replace newer cached content or be
// reported as current. Validation is performed before comparing revisions.
export function catalogRefreshResult(current,next){
  if(!current||next.revision>current.revision)return {accept:true,status:'current'};
  if(next.revision===current.revision)return {accept:false,status:'current'};
  return {accept:false,status:'cached'};
}
