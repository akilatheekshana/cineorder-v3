import test from 'node:test';
import assert from 'node:assert/strict';
import {personalInsights} from '../src/personal-insights.js';
import {titles} from '../src/site.js';
import {details} from '../src/editorial.js';
const snapshot={watched:[],saved:[],orders:{}},tracking={episodes:[],statuses:{},activity:{}},status=r=>r.status;
const budgets=[30,45,60,90,120,180,240,360,480],breaks=[0,5,10,15,20,30];
const row=(id,runtime,label=id,status='planned')=>({id,label,guide:'g',universe:'G',kind:'Film',runtime,episodes:[],status});
function exhaustive(rows,limit,pause){const eligible=rows.filter(r=>status(r)==='planned'&&/film/i.test(r.kind)&&!r.episodes.length&&Number.isFinite(r.runtime)&&r.runtime>0&&r.runtime<=limit).sort((a,b)=>b.runtime-a.runtime||a.label.localeCompare(b.label,'en')||a.id.localeCompare(b.id,'en')),pairs=[];for(let i=0;i<eligible.length;i++)for(let j=i+1;j<eligible.length;j++){const first=eligible[i],second=eligible[j],total=first.runtime+second.runtime,elapsed=total+pause;if(first.id!==second.id&&elapsed<=limit)pairs.push({first,second,total,elapsed});}return pairs.sort((a,b)=>b.total-a.total).slice(0,3);}
const run=(rows,limit,pause)=>personalInsights(rows,snapshot,tracking,status,'2026-12-15',limit,'',null,pause).pairs;
test('R292 binary partner selection preserves exhaustive ranking for the real film catalogue at every supported budget and break',()=>{const rows=titles.filter(t=>/film/i.test(t.e.kind)).map(({e,g})=>({...row(e.id,details[e.id]?.runtime,e.name),label:e.title||e.name||e.id,guide:g.id}));const before=JSON.stringify(rows);for(const limit of budgets)for(const pause of breaks)assert.deepEqual(run(rows,limit,pause),exhaustive(rows,limit,pause),`${limit}/${pause}`);assert.equal(JSON.stringify(rows),before);});
test('R292 preserves ties, duplicate-ID exclusion, unknown runtimes, fractional boundaries and short candidate lists',()=>{const fixtures=[[],[row('a',60)],[row('a',60),row('a',60),row('b',60),row('c',60),row('d',60),row('e',60)],[row('a',50.2),row('b',69.8),row('c',70),row('d',49.9),row('unknown',null),row('paused',55,'Paused','paused')],Array.from({length:80},(_,i)=>row('id'+(i%19),30+((i*17)%81),String(i%5)))];for(const rows of fixtures)for(const limit of budgets)for(const pause of breaks)assert.deepEqual(run(rows,limit,pause),exhaustive(rows,limit,pause));});
