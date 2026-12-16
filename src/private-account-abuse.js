// Single-process local acceptance guard. Fixed-size route buckets, no attacker-
// supplied identities or IP headers. Not a distributed hosted rate limiter.
export function guardPrivateAccount(api,{clock=()=>Math.floor(performance.now()/1000),limits={start:12,finish:12,read:120,write:60,other:12},maxActive=4}={}){
 const buckets=new Map();let active=0,last=-1;
 const reject=()=>new Response(JSON.stringify({error:'Account temporarily unavailable'}),{status:429,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','retry-after':'60','x-robots-tag':'noindex, nofollow','x-content-type-options':'nosniff'}});
 return async req=>{const path=new URL(req.url).pathname,key=path==='/account/login/start'?'start':path==='/account/login/finish'?'finish':path==='/account/progress'?(['GET','HEAD'].includes(req.method)?'read':'write'):'other';const now=clock();if(!Number.isSafeInteger(now)||now<last||active>=maxActive)return reject();last=now;const window=Math.floor(now/60);let bucket=buckets.get(key);if(!bucket||bucket.window!==window){bucket={window,count:0};buckets.set(key,bucket);}if(bucket.count>=limits[key])return reject();bucket.count++;active++;try{return await api(req);}finally{active--;}};
}
