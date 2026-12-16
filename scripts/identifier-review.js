// Indexed IMDb title-page results checked 2026-12-16. Direct retrieval unavailable.
// Research references only. Upstream independence and publication rights remain open.
import {titles} from '../src/site.js';
import {details} from '../src/editorial.js';
import {identifierCandidates,matchingIdentifierEvidence} from '../src/identifier-corroboration.js';
const indexed=[
 ['star-wars-1','A New Hope',1977,'tt0076759'],
 ['star-wars-2','The Empire Strikes Back',1980,'tt0080684'],
 ['star-wars-4','The Phantom Menace',1999,'tt0120915'],
 ['star-wars-5','Attack of the Clones',2002,'tt0121765'],
 ['star-wars-6','Revenge of the Sith',2005,'tt0121766'],
 ['star-wars-cw-film','Star Wars: The Clone Wars',2008,'tt1185834'],
 ['star-wars-7','The Force Awakens',2015,'tt2488496'],
 ['star-wars-8','Rogue One: A Star Wars Story',2016,'tt3748528'],
 ['james-bond-1','Dr. No',1962,'tt0055928'],
 ['james-bond-2','From Russia with Love',1963,'tt0057076']
];
export function reviewIdentifiers(rows=titles.map(t=>t.e),facts=details,candidates=identifierCandidates){
 const seen=new Set();
 const result=indexed.map(([id,title,year,value])=>{
  const matches=rows.filter(r=>r.id===id);
  const evidence=matchingIdentifierEvidence(id,facts[id],candidates);
  if(seen.has(value)||matches.length!==1||matches[0].title!==title||Number(matches[0].year)!==year||evidence?.value!==value)
   throw Error('Recheck title, year and identifier for '+id);
  seen.add(value);
  return {id,title,year,value,source:'https://www.imdb.com/title/'+value+'/',secondary:evidence.source,checked:'2026-12-16',method:'indexed',independentApproval:false,commercialClearance:false,publicationAuthorized:false};
 });
 if(Object.keys(candidates).length!==result.length)throw Error('Unreviewed identifier candidate');
 return result;
}
