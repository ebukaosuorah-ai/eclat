import {FREE_BACK_ISSUES_ACTIVE,isFreeBackIssue} from './free-archive-policy.mjs';
import publishedReading from './published-reading-stories.mjs';
import existingFashion from './existing-story-image-fit.mjs';
import rideHome from './issue-3-ride-home.mjs';
const topics=['Travel','Style','Dining','Culture','Living'];
const groupIds=topics.map(topic=>'free-archive-'+topic.toLowerCase());
const readingIds=[...publishedReading,existingFashion,rideHome].map(x=>x.id);
export function withFreeArchiveCatalog(base){
  const items=base.items.filter(x=>![...groupIds,...readingIds].includes(x.id));
  if(!FREE_BACK_ISSUES_ACTIVE)return {...base,items};
  if(items.some(x=>x.kind==='archive'&&!isFreeBackIssue(x.id.replace(/^issue-/,''))))throw Error('Unapproved edition in public catalog');
  for(const article of [...publishedReading,rideHome]){
    const match=article.label.match(/^Issue ([1-4]) · Complimentary$/);
    if(!match||!isFreeBackIssue(match[1])||article.url!=='https://www.eclat.lifestyle/editions/'+match[1]||!article.body.length)throw Error('Unapproved reading story');
  }
  // Keep the original free full-issue library. Replace category index cards with full individual articles.
  // Match the already shipped featured slot ID for the new lead, preserving Today and Explore presentation.
  const removedIds=[...new Set([...(base.removedIds||[]),...groupIds])].filter(id=>!readingIds.includes(id));
  return {...base,items:[...items,...publishedReading,existingFashion,rideHome],removedIds};
}
