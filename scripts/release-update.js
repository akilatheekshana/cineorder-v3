// Compile a held candidate from a complete review of the current publisher URLs.
// Neither the pinned guest modules nor production calendars are changed.
import {releaseAnnouncements,dateBounds,releaseState} from '../src/release-radar.js';
import {calendarEligible,releaseCalendarBatch,sourceReviewDue} from '../src/release-planner.js';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

function isPublisherReference(value){
 if(typeof value!=='string'||value.trim()!==value||value.length>2048)return false;
 try{
  const url=new URL(value);
  return url.protocol==='https:'&&!url.username&&!url.password&&!url.port&&!url.hash;
 }catch{return false;}
}

export function updateSchedule({checked,checks},now=new Date()){
 const today=now.toISOString().slice(0,10);
 if(!dateBounds(checked,'day')||checked>today||!Array.isArray(checks)||checks.length!==releaseAnnouncements.length)
  throw Error('A dated full review is required');
 const byId=new Map(checks.map(r=>[r?.id,r]));
 if(byId.size!==checks.length)throw Error('Duplicate reviewed schedule');
 const holds=[],records=[],queue=[];
 for(const row of releaseAnnouncements){
  const check=byId.get(row.id);
  if(!check||checked<row.checked||['source','event','region','precision'].some(k=>row[k]!==check[k])||
     check.observed!==null&&!dateBounds(check.observed,row.precision)||
     Object.keys(check).some(k=>!['id','source','region','event','precision','observed','alternate','conflictingSource'].includes(k)))
   throw Error('Missing, stale or mismatched review for '+row.id);
  const hasAlternate=check.alternate!==undefined||check.conflictingSource!==undefined;
  if(hasAlternate&&(!isPublisherReference(check.conflictingSource)||(check.observed===null&&row.conflictingSource!==check.conflictingSource)||
     new URL(check.conflictingSource).href===new URL(row.source).href||
     !dateBounds(check.alternate,row.precision)||check.alternate===check.observed))
   throw Error('Invalid conflicting source evidence for '+row.id);
  const reason=row.scheduleConflict||hasAlternate?'publisher-conflict':
   check.observed===null?'unconfirmed':check.observed!==row.date?'date-changed':null;
  if(reason){
   holds.push({id:row.id,reason,recorded:row.date,observed:check.observed,
    alternate:check.alternate??null,
    conflictingSource:check.conflictingSource??row.conflictingSource??null});
   queue.push({id:row.id,due:today,reason});
   continue;
  }
  const candidate={...row,checked,evidence:'page'};
  const due=sourceReviewDue(candidate,today);
  const window=dateBounds(candidate.date,candidate.precision);
  const state=releaseState(candidate,today);
  // After the date or month ends, keep the source review cadence. Never
  // treat a historical announcement as current availability.
  const next=state!=='date-passed'&&window.start<due?window.start:due;
  queue.push({id:row.id,due:next,reason:next<=today?'review-due':'scheduled'});
  if(calendarEligible(candidate,today))records.push(candidate);
 }
 queue.sort((a,b)=>a.due.localeCompare(b.due)||a.id.localeCompare(b.id));
 return {checked,today,holds,queue,records,calendar:releaseCalendarBatch({view:'all'},now,records),
  publicationAuthorized:false,commercialClearance:false};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [source,target]=process.argv.slice(2);
 const result=updateSchedule(JSON.parse(readFileSync(source)));
 if(target)writeFileSync(target,JSON.stringify(result,null,2),{flag:'wx',mode:0o600});
 console.log(JSON.stringify({calendarRecords:result.records.length,holds:result.holds,queue:result.queue}));
}
