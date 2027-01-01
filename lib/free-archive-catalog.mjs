import {FREE_BACK_ISSUES_ACTIVE,isFreeBackIssue,freeTopicHref} from './free-archive-policy.mjs';
import storyIndex from './free-archive-index.mjs';
const origin='https://www.eclat.lifestyle';
const topics=['Travel','Style','Dining','Culture','Living'];
const idFor=topic=>'free-archive-'+topic.toLowerCase();
export function withFreeArchiveCatalog(base){
  const ids=new Set(topics.map(idFor));
  const items=base.items.filter(x=>!ids.has(x.id));
  if(!FREE_BACK_ISSUES_ACTIVE)return {...base,items};
  if(items.some(x=>x.kind==='archive'&&!isFreeBackIssue(x.id.replace(/^issue-/,''))))throw Error('Unapproved edition in public catalog');
  const cover=items.find(x=>x.id==='issue-4'&&x.kind==='archive');
  if(!cover)throw Error('Published cover missing');
  for(const topic of topics){
    const entries=storyIndex.filter(x=>x.topic===topic&&[1,2,3,4].includes(x.issue));
    const body=[{text:'Open the complimentary digital archive to read the original magazine pages. The stories remain exactly as published.'},...[1,2,3,4].map(issue=>({heading:'Issue '+issue,text:entries.filter(x=>x.issue===issue).map(x=>x.title).join('\n')})).filter(x=>x.text)];
    items.push({id:idFor(topic),kind:'lifestyle',topic,title:topic+' · The ÉCLAT Archive',label:'Complimentary archive',description:entries.length+' previously published '+topic.toLowerCase()+' stories, organized by edition. Read the original magazine pages free.',imageUrl:cover.imageUrl,url:origin+freeTopicHref(topic),alt:'ÉCLAT Issue 4 magazine cover',department:'The ÉCLAT Archive',body,credit:{author:'ÉCLAT Magazine',license:'Previously published ÉCLAT cover',source:origin+'/editions/4'}});
  }
  return {...base,items};
}
