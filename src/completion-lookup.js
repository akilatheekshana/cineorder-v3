// Derived UI read model for one validated progress snapshot; never writes progress.
export function createCompletionLookup(P,state,episodeIds){
 const watched=new Set(state.watched),seen=new Set(P.tracking(state).episodes),memo=new Map();
 return id=>{
  if(memo.has(id))return memo.get(id);
  const ids=episodeIds(id),explicit=watched.has(id),count=ids.reduce((n,e)=>n+Number(seen.has(e)),0);
  const result=Object.freeze({explicit,count,total:ids.length,complete:explicit||(ids.length>0&&count===ids.length)});
  memo.set(id,result);return result;
 };
}
