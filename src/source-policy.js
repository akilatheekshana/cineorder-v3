// Phase 04 preliminary policy. A reference is not a licence or approval to redistribute.
export const sourcePolicies=[
  {
    "id": "wikidata",
    "name": "Wikidata structured data",
    "hosts": [
      "wikidata.org"
    ],
    "status": "conditional",
    "license": "CC0 1.0",
    "terms": "https://www.wikidata.org/wiki/Wikidata:Licensing",
    "rule": "Structured statements only; retain provenance. Images and non-structured text require separate review."
  },
  {
    "id": "tvmaze",
    "name": "TVmaze public API",
    "hosts": [
      "tvmaze.com"
    ],
    "status": "conditional",
    "license": "CC BY-SA (public API)",
    "terms": "https://www.tvmaze.com/api",
    "rule": "Attribute TVmaze, link the licence and identify changes; review ShareAlike for any adapted data before commercial release. Do not infer poster rights."
  },
  {
    "id": "tmdb",
    "name": "TMDB",
    "hosts": [
      "themoviedb.org",
      "tmdb.org"
    ],
    "status": "blocked",
    "license": "Free API non-commercial",
    "terms": "https://developer.themoviedb.org/docs/faq",
    "rule": "No API data or image integration without separate commercial permission."
  },
  {
    "id": "imdb",
    "name": "IMDb",
    "hosts": [
      "imdb.com"
    ],
    "status": "reference-only",
    "license": "No dataset reuse approved",
    "terms": "https://developer.imdb.com/",
    "rule": "Retain matched title identifiers and outbound links as references; no ratings feed, bulk dataset or copied media approved."
  },
  {
    "id": "youtube",
    "name": "YouTube",
    "hosts": [
      "youtube.com",
      "youtu.be"
    ],
    "status": "reference-only",
    "license": "External publisher video links",
    "terms": "https://developers.google.com/youtube/terms/developer-policies",
    "rule": "Link out to publisher videos only; no downloaded video, scraped thumbnails, API integration or embedding approved by this checkpoint."
  },
  {
    "id": "commons",
    "name": "Wikimedia Commons",
    "hosts": [
      "commons.wikimedia.org",
      "upload.wikimedia.org"
    ],
    "status": "conditional",
    "license": "File-specific",
    "terms": "https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia",
    "rule": "Check each file, author, licence, attribution, modifications, territorial and other rights before import."
  }
];
export function classifySource(value){
 try{const u=new URL(value);if(u.protocol!=="https:"||u.username||u.password)return {id:"invalid",status:"unreviewed",host:"invalid"};const host=u.hostname.replace(/^www\./,"");const p=sourcePolicies.find(p=>p.hosts.some(h=>host===h||host.endsWith("."+h)));return {id:p?.id||"other",status:p?.status||"unreviewed",host};}catch{return {id:"invalid",status:"unreviewed",host:"invalid"};}
}
export function inventorySources({details={},episodes=[],episodeFacts={}}={}){
 const map=new Map();
 const add=(url,record,kind)=>{if(typeof url!=="string"||!url)return;const item=map.get(url)||{url,...classifySource(url),records:new Set(),kinds:new Set()};item.records.add(record);item.kinds.add(kind);map.set(url,item);};
 for(const [id,f] of Object.entries(details)){for(const u of f.sources||[])add(u,id,"title-source");add(f.imdbSource,id,"identifier-evidence");add(f.trailerUrl,id,"trailer-link");add(f.trailerSource,id,"trailer-evidence");}
 for(const e of episodes){add(e.source,e.id,"episode-source");add(e.scheduleSource,e.id,"schedule-source");for(const u of episodeFacts[e.id]?.sources||[])add(u,e.id,"episode-fact-source");}
 return [...map.values()].map(x=>({...x,records:[...x.records].sort(),kinds:[...x.kinds].sort()})).sort((a,b)=>a.url.localeCompare(b.url));
}
