// Offline sitemap candidate inventory and rendered-content change observations. No publication.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {seoReviewScope,seoReviewRecord} from './seo-release-review.js';
import worker from '../src/worker.js';
const origin='https://content-change.invalid';
const digest=s=>createHash('sha256').update(s).digest('hex');
const held={indexingAuthorized:false,sitemapAuthorized:false,publicationAuthorized:false};
const safe=p=>typeof p==='string'&&/^\/(?!\/)[a-z0-9./-]*$/.test(p)&&!p.includes('..');
const sha=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
export async function contentSnapshot({paths=seoReviewScope(),fetcher=worker.fetch}={}){
 if(!Array.isArray(paths)||paths.some(p=>!safe(p))||new Set(paths).size!==paths.length)throw Error('Invalid review scope');
 const rows=[],failures=[];let excluded=0;
 for(const path of [...paths].sort()){
  if(seoReviewRecord(path).disposition!=='content-review'){excluded++;continue;}
  try{const r=await fetcher(new Request(origin+path)),body=await r.text(),head=body.split('</head>')[0],title=/<title>([^<]*)<\/title>/.exec(head)?.[1],description=/<meta name="description" content="([^"]*)">/.exec(head)?.[1],main=/<main\b[^>]*>([\s\S]*?)<\/main>/.exec(body)?.[1];
   if(r.status!==200||!r.headers.get('content-type')?.startsWith('text/html')||r.headers.get('x-robots-tag')!=='noindex, nofollow'||r.headers.get('cache-control')!=='no-store'||!r.headers.get('content-security-policy')||!head.includes('<meta name="robots" content="noindex,nofollow">')||/rel=["']canonical["']|application\/ld\+json/i.test(head)||!title||!description||!main)throw Error('Preview or content contract differs');
   rows.push({path,metadataDigest:digest(JSON.stringify([title,description])),mainDigest:digest(main),lastmod:null});
  }catch(e){failures.push({path,reason:String(e.message).slice(0,200)});}
 }
 return {schema:1,status:failures.length?'incomplete':'offline-content-snapshot',...held,counts:{scope:paths.length,excluded,content:rows.length},rows,failures,note:'Exact rendered main HTML and metadata observations; not semantic equivalence, factual accuracy or modification dates. Dynamic content and rendering changes can affect hashes.'};
}
function validated(snapshot){
 if(snapshot?.schema!==1||snapshot.status!=='offline-content-snapshot'||Object.keys(held).some(k=>snapshot[k]!==false)||!Array.isArray(snapshot.rows)||!Array.isArray(snapshot.failures)||snapshot.failures.length||snapshot.counts?.content!==snapshot.rows.length||!Number.isSafeInteger(snapshot.counts.excluded)||snapshot.counts.excluded<0||snapshot.counts.scope!==snapshot.rows.length+snapshot.counts.excluded)throw Error('Incomplete or invalid content snapshot');
 const by=new Map();for(const row of snapshot.rows){if(!safe(row.path)||seoReviewRecord(row.path).disposition!=='content-review'||!sha(row.metadataDigest)||!sha(row.mainDigest)||row.lastmod!==null||by.has(row.path))throw Error('Invalid snapshot row');by.set(row.path,row);}return by;
}
export function compareContentSnapshots(before,after){
 const a=validated(before),b=validated(after),rows=[];
 for(const path of [...new Set([...a.keys(),...b.keys()])].sort()){
  const old=a.get(path),current=b.get(path),metadataChanged=!!old&&!!current&&old.metadataDigest!==current.metadataDigest,mainChanged=!!old&&!!current&&old.mainDigest!==current.mainDigest;
  rows.push({path,state:!old?'added':!current?'removed':metadataChanged||mainChanged?'changed':'unchanged',metadataChanged,mainChanged,sitemapCandidate:!!current,lastmod:null});
 }
 const counts=Object.fromEntries(['added','removed','changed','unchanged'].map(state=>[state,rows.filter(r=>r.state===state).length]));
 return {status:'draft-change-review',...held,counts,sitemapCandidates:b.size,rows,note:'Candidate paths only, not an XML sitemap or approved indexing scope. Lastmod remains unset: snapshot comparisons cannot establish the actual date of substantive page changes. Removed paths require separate redirect review.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const [op,a,b,...rest]=process.argv.slice(2);let result;if(op==='--snapshot'&&!a)result=await contentSnapshot();else if(op==='--compare'&&a&&b&&!rest.length)result=compareContentSnapshots(JSON.parse(readFileSync(a,'utf8')),JSON.parse(readFileSync(b,'utf8')));else throw Error('Use --snapshot or --compare BEFORE.json AFTER.json');console.log(JSON.stringify(result,null,2));if(result.status==='incomplete')process.exitCode=1;}
