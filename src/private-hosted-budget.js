// A primary-D1 admission budget, not an IP identity or a guarantee against free
// quota exhaustion. Each accepted reservation is a single atomic SQL mutation.
const limits=Object.freeze(Object.fromEntries(Object.entries({entry:[6,60],start:[6,60],finish:[6,60],read:[30,600],write:[20,600],other:[6,60],page:[60,1500]}).map(([k,v])=>[k,Object.freeze(v)])));
const sql=`INSERT INTO acceptance_budget(bucket,minute,day,minute_count,day_count) VALUES(?,?,?,1,1)
ON CONFLICT(bucket) DO UPDATE SET minute=excluded.minute,day=excluded.day,
 minute_count=CASE WHEN excluded.minute>acceptance_budget.minute THEN 1 ELSE acceptance_budget.minute_count+1 END,
 day_count=CASE WHEN excluded.day>acceptance_budget.day THEN 1 ELSE acceptance_budget.day_count+1 END
WHERE excluded.minute>=acceptance_budget.minute AND excluded.day>=acceptance_budget.day
 AND (excluded.minute>acceptance_budget.minute OR acceptance_budget.minute_count<?)
 AND (excluded.day>acceptance_budget.day OR acceptance_budget.day_count<?)
RETURNING bucket,minute,day,minute_count,day_count`;
export function createHostedBudget(db,clock=()=>Math.floor(Date.now()/1000)){
 if(typeof db?.prepare!=='function'||typeof db?.batch!=='function'||typeof clock!=='function')throw Error('Primary acceptance budget required');
 // A local denial can spare a database call. Only a fresh primary receipt
 // can grant a reservation, including after an instance restart.
 const slots=new Map(Object.keys(limits).map(k=>[k,{until:0,active:0}]));
 async function reserve(bucket){
  const slot=slots.get(bucket);
  if(!slot)return false;
  const seconds=clock();
  if(!Number.isSafeInteger(seconds)||seconds<slot.until||seconds>999999999099)return false;
  const minute=Math.floor(seconds/60),day=Math.floor(minute/1440),[perMinute,perDay]=limits[bucket];
  if(slot.active>=Math.min(8,perMinute))return false;
  slot.active++;
  try{
   const result=await db.batch([db.prepare(sql).bind(bucket,minute,day,perMinute,perDay)]);
   if(!Array.isArray(result)||result.length!==1||result[0]?.success!==true||!Array.isArray(result[0].results))return false;
   const rows=result[0].results;
   if(!rows.length){slot.until=Math.max(slot.until,(minute+1)*60);return false;}
   const row=rows[0];
   if(rows.length!==1||row?.bucket!==bucket||row.minute!==minute||row.day!==day||
      !Number.isSafeInteger(row.minute_count)||row.minute_count<1||row.minute_count>perMinute||
      !Number.isSafeInteger(row.day_count)||row.day_count<row.minute_count||row.day_count>perDay)return false;
   if(row.day_count===perDay)slot.until=Math.max(slot.until,(day+1)*86400);
   else if(row.minute_count===perMinute)slot.until=Math.max(slot.until,(minute+1)*60);
   return true;
  }catch{return false;}finally{slot.active--;}
 }
 return Object.freeze({reserve,entryLimiter:Object.freeze({async limit({key}={}){return {success:key==='cineorder-private-entry'&&await reserve('entry')};}})});
}
export function hostedRequestBucket(req){const path=new URL(req.url).pathname;if(!path.startsWith('/account/'))return 'page';if(path==='/account/login/start')return 'start';if(path==='/account/login/finish')return 'finish';if(path==='/account/progress')return ['GET','HEAD'].includes(req.method)?'read':'write';return 'other';}
export const hostedBudgetLimits=limits;
