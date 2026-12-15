// Validate the semantics of draft SEO reports, not merely their byte hashes or row totals.
// No approval, network access, indexing or canonical publication is supported.
const pathOk=p=>typeof p==='string'&&/^\/(?!\/)[a-z0-9./-]*$/.test(p)&&!p.includes('..');
const queryPathOk=p=>typeof p==='string'&&p.length<=10240&&pathOk(p.split('?')[0])&&!p.includes('#')&&!/[\u0000-\u0020\u007f]/.test(p);
const textOk=v=>typeof v==='string'&&v.trim().length>0;
const nonnegative=v=>Number.isSafeInteger(v)&&v>=0;
const dispositions=new Set(['content-review','private-tool','brand-review','policy-review','release-review','utility-review','evidence-review']);
const hints=new Set([null,'Movie','TVSeason','TVEpisode','TVSeries']);
const downloadPath=p=>p==='/route-checklist.txt'||p==='/release-calendar.ics'||/^\/(?:series-checklist\/[a-z0-9-]+\.txt|release-calendar\/[a-z0-9-]+\.ics)$/.test(p);
const count=(rows,key)=>{const m=Object.create(null);for(const r of rows){const k=r[key]??'none';m[k]=(m[k]||0)+1;}return m;};
const countsMatch=(a,b)=>!!b&&typeof b==='object'&&!Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&a[k]===b[k]);
export function releaseRowsValid(r){
 if(!Array.isArray(r?.rows)||!Array.isArray(r.aliases)||!Array.isArray(r.legacyRoutes)||!r.scope)return false;
 const preferred=new Map(),aliases=new Map(),legacy=new Set();
 for(const row of r.rows){if(!row||!pathOk(row.path)||preferred.has(row.path)||!dispositions.has(row.disposition)||!hints.has(row.schemaTypeHint)||!textOk(row.title)||!textOk(row.description)||!textOk(row.reason)||row.indexingAuthorized!==false||row.breadcrumbReview!==(row.parentPath!==null)||!(row.parentPath===null||pathOk(row.parentPath)))return false;preferred.set(row.path,row);}
 for(const row of r.rows){const visited=new Set([row.path]);let parent=row.parentPath;while(parent!==null){if(visited.has(parent)||!preferred.has(parent))return false;visited.add(parent);parent=preferred.get(parent).parentPath;}}
 for(const a of r.aliases){if(!a||!pathOk(a.path)||preferred.has(a.path)||aliases.has(a.path)||!preferred.has(a.preferredPath)||a.action!=='review-equivalence-only'||a.defaultHtmlEquivalent!==true||a.redirectAuthorized!==false)return false;aliases.set(a.path,a.preferredPath);}
 for(const a of r.legacyRoutes){if(!a||!pathOk(a.path)||legacy.has(a.path)||a.redirectAuthorized!==false)return false;const target=preferred.has(a.path)?a.path:aliases.get(a.path);if(!target||a.preferredPath!==target||a.action!==(a.path===target?'retain-path':'review-alias'))return false;legacy.add(a.path);}
 return countsMatch(count(r.rows,'disposition'),r.scope.dispositions)&&countsMatch(count(r.rows,'schemaTypeHint'),r.scope.schemaTypeHints);
}
export function queryRowsValid(r,release=null){
 if(!Array.isArray(r?.rows)||!nonnegative(r.linkSeeds)||!nonnegative(r.formSeeds))return false;
 const paths=new Set();let links=0,forms=0;const preferred=release?new Map(release.rows.map(x=>[x.path,x.disposition])):null,aliases=release?new Map(release.aliases.map(x=>[x.path,x.preferredPath])):null;
 for(const row of r.rows){if(!row||typeof row.path!=='string'||row.path.length>10240||paths.has(row.path)||!nonnegative(row.links)||!nonnegative(row.forms)||!(row.links||row.forms)||!queryPathOk(row.exampleSeed)||row.indexingAuthorized!==false||row.canonicalAuthorized!==false||row.publicationAuthorized!==false||typeof row.defaultHtmlEquivalent!=='boolean'||typeof row.metadataEquivalent!=='boolean'||(row.defaultHtmlEquivalent&&!row.metadataEquivalent))return false;
  const i=row.path.indexOf('?'),base=row.path.slice(0,i);if(i<1||i===row.path.length-1||!pathOk(base)||row.path.includes('#')||/[\u0000-\u0020\u007f]/.test(row.path))return false;
  if(downloadPath(base)){if(row.preferredPath!==null||row.disposition!=='unclassified'||row.action!=='hold-download'||row.defaultHtmlEquivalent||row.metadataEquivalent||row.canonicalTargetHint!==null)return false;}
  else {if(!pathOk(row.preferredPath)||!dispositions.has(row.disposition))return false;if(preferred){const target=preferred.has(base)?base:aliases.get(base);if(target!==row.preferredPath||preferred.get(target)!==row.disposition)return false;}
   const action=row.disposition==='private-tool'?'hold-private-tool':row.disposition!=='content-review'?'hold-review-route':row.defaultHtmlEquivalent?'equivalent-default-candidate':'hold-distinct-content';if(row.action!==action||row.canonicalTargetHint!==(action==='equivalent-default-candidate'?row.preferredPath:null))return false;}
  paths.add(row.path);if(row.links)links++;if(row.forms)forms++;
 }
 return r.linkQueryPaths===links&&r.formQueryPaths===forms&&countsMatch(count(r.rows,'action'),r.counts);
}
