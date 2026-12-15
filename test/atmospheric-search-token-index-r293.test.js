import test from 'node:test';
import assert from 'node:assert/strict';
import {near,tokenMatch,searchCatalogue} from '../src/search.js';
const oldNear=(a,b)=>{
 if(a.length<4||b.length<4||Math.abs(a.length-b.length)>1)return false;
 if(a.length===b.length){const d=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i]){d.push(i);if(d.length>2)return false;}return d.length===1||(d.length===2&&d[1]===d[0]+1&&a[d[0]]===b[d[1]]&&a[d[1]]===b[d[0]]);}
 const [short,long]=a.length<b.length?[a,b]:[b,a];let i=0;while(i<short.length&&short[i]===long[i])i++;return short.slice(i)===long.slice(i+1);
};
test('R293 binary token lookup matches linear exact and prefix semantics',()=>{
 const lists=[[],['a'],['aa','aaa','aab','abc','b','bat','batman','batwoman','z'],['007','1','10','101','2','é','😀'],['cat','cat','cater','cats','dog']];
 const terms=['','a','aa','aaa','aaaa','ab','abc','bat','batm','batman','batw','batx','cat','ca','catt','d','dog','007','00','1','10','101','é','😀','zz'];
 for(const list of lists){const tokens=[...list].sort();for(const term of terms)assert.equal(tokenMatch(tokens,term),tokens.some(w=>w===term||(term.length>=3&&w.startsWith(term))),term);assert.deepEqual(tokens,[...list].sort());}
});
test('R293 allocation-free near matching preserves substitutions, insertions, deletions and adjacent transpositions',()=>{
 const base=['','a','abc','abcd','star','wars','spider','aaaa','ababa','12345'],variants=new Set(base);
 for(const w of base)for(let i=0;i<=w.length;i++){variants.add(w.slice(0,i)+'x'+w.slice(i));if(i<w.length){variants.add(w.slice(0,i)+w.slice(i+1));variants.add(w.slice(0,i)+'x'+w.slice(i+1));}if(i+1<w.length)variants.add(w.slice(0,i)+w[i+1]+w[i]+w.slice(i+2));}
 for(const a of variants)for(const b of variants)assert.equal(near(a,b),oldNear(a,b),a+'/'+b);
});
test('R293 catalogue ranking retains primary aliases, fuzzy spelling, episode filters and invalid query handling',()=>{
 assert.equal(searchCatalogue('Star Wars Episode 4')[0].id,'star-wars-1');
 assert.ok(searchCatalogue('Avatarr',{type:'film'}).some(r=>r.fuzzy));
 assert.ok(searchCatalogue('S02E16',{type:'episode',universe:'star-wars',season:'2',episode:'16'}).every(r=>r.season===2&&r.episode===16));
 assert.deepEqual(searchCatalogue('映画'),[]);
 const first=searchCatalogue('James Cameron',{type:'film'});assert.ok(first.length);assert.deepEqual(searchCatalogue('James Cameron',{type:'film'}),first);
});
