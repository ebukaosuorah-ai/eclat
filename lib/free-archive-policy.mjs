// Owner-approved complimentary back-issue period. Never extend this allowlist implicitly.
export const FREE_BACK_ISSUES_ACTIVE=true;
export const FREE_ISSUE_IDS=Object.freeze(['1','2','3','4']);
export const isFreeBackIssue=id=>FREE_BACK_ISSUES_ACTIVE&&FREE_ISSUE_IDS.includes(String(id));
export const freeArchiveHref='/api/mobile?action=free-archive';
export const freeIssueHref=(id,page=1)=>isFreeBackIssue(id)?freeArchiveHref+'&issue='+String(id)+'&page='+String(page):freeArchiveHref;
export const freeTopicHref=topic=>freeArchiveHref+'&topic='+encodeURIComponent(topic);
export const isFreeOnlineProduct=key=>FREE_BACK_ISSUES_ACTIVE&&key==='eclat-online';
