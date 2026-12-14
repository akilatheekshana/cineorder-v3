// Offline geometric sharing proposals. Not served by the Worker or cleared for publication.
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {series} from '../src/site.js';
import {episodes} from '../src/editorial.js';
import {themeFor} from '../src/cinematic-design.js';
import {sceneGeometry,compositionFor} from '../src/world-compositions.js';
import {brandPalette,sharingTextLayout} from '../src/brand-review.js';
import {seoReviewScope} from './seo-release-review.js';
import {sharingReviewRecord} from './social-release-review.js';
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const hash=v=>createHash('sha256').update(v).digest('hex');
const held={ownerApproved:false,commercialClearance:false,publicationAuthorized:false,socialMetadataAuthorized:false};
export function seriesSharingRecords(groups=series,episodeRows=episodes,scope=seoReviewScope()){
 const allowed=new Set(scope),parents=new Map(),ids=new Set(),rows=[];
 const add=r=>{if(!/^[a-z0-9-]+$/.test(r.id)||ids.has(r.path)||!allowed.has(r.path)||sharingReviewRecord(r.path).reviewState!=='artwork-not-prepared')throw Error('Unexpected proposal path: '+r.path);ids.add(r.path);rows.push({...r,...held});};
 for(const group of groups){for(const season of group.seasons){if(parents.has(season.id))throw Error('Duplicate season');parents.set(season.id,{group,season});}
  add({kind:'series',id:group.id,path:'/series/'+group.id,guide:group.guide,label:group.name,context:group.universe,eyebrow:'SERIES GUIDE'});
 }
 for(const e of episodeRows){const p=parents.get(e.parentId);if(!p||!Number.isSafeInteger(e.season)||e.season<1||!Number.isSafeInteger(e.number)||e.number<1||!p.season.episodes.some(x=>x.id===e.id)||p.season.number!==null&&p.season.number!==e.season)throw Error('Episode identity not reconciled: '+e.id);
  add({kind:'episode',id:e.id,path:'/episode/'+e.id,guide:p.group.guide,label:p.group.name,context:p.group.universe,eyebrow:'SEASON '+e.season+' / EPISODE '+e.number});
 }
 if(rows.filter(r=>r.kind==='episode').length!==groups.reduce((n,g)=>n+g.seasons.reduce((m,s)=>m+s.episodes.length,0),0))throw Error('Incomplete episode coverage');
 return rows.sort((a,b)=>a.path.localeCompare(b.path,'en'));
}
export function renderSeriesSharingProposal(r){
 const theme=themeFor(r.guide),p=compositionFor(r.guide),layout=sharingTextLayout(r.label,r.context),fingerprint=hash(r.path),title=r.eyebrow+' — '+r.label+' — Cineorder.Top sharing artwork proposal';
 const text=(v,x,y,size,fill,weight=400)=>'<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-family="system-ui,sans-serif" font-size="'+size+'" font-weight="'+weight+'">'+esc(v)+'</text>';
 const ticks=Array.from({length:24},(_,i)=>'<rect x="'+(826+(i%8)*36)+'" y="'+(435+Math.floor(i/8)*37)+'" width="22" height="'+(8+parseInt(fingerprint[i],16))+'" rx="2" fill="'+theme.ink+'" opacity="'+(0.25+parseInt(fingerprint[i+24],16)/25).toFixed(2)+'"/>').join('');
 return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="'+esc(title)+'"><title>'+esc(title)+'</title><rect width="1200" height="630" fill="'+brandPalette.black+'"/><rect x="790" y="48" width="362" height="534" rx="22" fill="'+theme.base+'"/><svg x="790" y="48" width="362" height="366" viewBox="0 0 360 226" preserveAspectRatio="xMidYMid meet" overflow="hidden"><circle cx="'+Math.round(p.x*3.6)+'" cy="'+Math.round(p.y*2.26)+'" r="'+(p.radius+32)+'" fill="'+theme.ink+'" opacity=".17"/><path d="'+sceneGeometry(r.guide)+'" fill="none" stroke="'+theme.ink+'" stroke-width="2.5"/></svg>'+ticks+text('Cineorder.Top',60,86,32,brandPalette.white,700)+text(r.eyebrow,60,154,25,brandPalette.gold,600)+layout.lines.map((line,i)=>text(line,60,222+i*layout.titleStep,layout.titleSize,brandPalette.white,700)).join('')+layout.contexts.map((line,i)=>text(line,60,446+i*30,layout.contextSize,brandPalette.silver)).join('')+'<path d="M60 526H742" stroke="'+brandPalette.silver+'" opacity=".35"/>'+text('DESIGN PROPOSAL · NOT OFFICIAL ARTWORK',60,566,19,brandPalette.gold,600)+'</svg>';
}
export function seriesSharingPack(){
 const seen=new Set(),rows=seriesSharingRecords().map(r=>{const svg=renderSeriesSharingProposal(r),sha256=hash(svg);if(seen.has(sha256))throw Error('Duplicate proposal artwork');seen.add(sha256);return {...r,file:r.kind+'/'+r.id+'.svg',width:1200,height:630,sha256,svg};});
 return {status:'offline-proposals-only',...held,counts:{series:rows.filter(r=>r.kind==='series').length,episodes:rows.filter(r=>r.kind==='episode').length,total:rows.length},rows,note:'Original geometric layouts, no official images or plot summaries. Episode labels use existing catalogue numbers, not chronology claims. SVG review only; font rendering, visual review, raster export, social platform compatibility and rights remain pending.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(seriesSharingPack()));
