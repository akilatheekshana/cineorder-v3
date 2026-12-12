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
    "rule": "CC BY-SA applies to the public API; a website citation alone does not establish API provenance or image rights. Attribute, link the applicable licence, identify changes and resolve ShareAlike before release."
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
    "terms": "https://help.imdb.com/article/imdb/general-information/can-i-use-imdb-data-in-my-software/G5JTRESSHJBBHTGX",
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
    "terms": "https://www.youtube.com/t/terms",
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
  },
  {
    "id": "apple-tv",
    "name": "Apple TV",
    "hosts": [
      "tv.apple.com"
    ],
    "status": "reference-only",
    "license": "Commercial reuse not established",
    "terms": "https://www.apple.com/legal/internet-services/itunes/",
    "rule": "No catalogue feed, copied synopsis, poster or video import approved. Review applicable regional terms and independently establish factual provenance."
  },
  {
    "id": "rotten-tomatoes",
    "name": "Rotten Tomatoes / Fandango",
    "hosts": [
      "rottentomatoes.com",
      "fandango.com"
    ],
    "status": "reference-only",
    "license": "Commercial reuse not established",
    "terms": "https://www.rottentomatoes.com/policies/terms-of-use",
    "rule": "No copied listings, ratings, reviews or artwork approved. Existing factual references require provenance review."
  },
  {
    "id": "tvguide",
    "name": "TV Guide",
    "hosts": [
      "tvguide.com"
    ],
    "status": "reference-only",
    "license": "Commercial reuse requires permission",
    "terms": "https://www.fandom.com/terms-of-service-pp1",
    "rule": "Do not import listings or descriptions; review existing selected facts for independent evidence before commercial launch."
  },
  {
    "id": "thetvdb",
    "name": "TheTVDB",
    "hosts": [
      "thetvdb.com"
    ],
    "status": "reference-only",
    "license": "Separate API/data permission required",
    "terms": "https://thetvdb.com/api-information",
    "rule": "No API, bulk data or image integration approved; no paid or subscriber key activated."
  },
  {
    "id": "wikipedia",
    "name": "Wikipedia",
    "hosts": [
      "wikipedia.org"
    ],
    "status": "conditional",
    "license": "Generally CC BY-SA 4.0 for eligible text",
    "terms": "https://foundation.wikimedia.org/wiki/Terms_of_Use",
    "rule": "Distinguish independently stated facts from reused text. Check attribution, changes, ShareAlike and exceptions; no image clearance inferred."
  },
  {
    "id": "bbfc",
    "name": "BBFC",
    "hosts": [
      "bbfc.co.uk"
    ],
    "status": "reference-only",
    "license": "Website rights reserved",
    "terms": "https://www.bbfc.co.uk/website-terms-and-conditions",
    "rule": "Use as a classification reference; no logos, classification symbols, copied text or bulk extraction approved."
  },
  {
    "id": "justwatch",
    "name": "JustWatch",
    "hosts": [
      "justwatch.com"
    ],
    "status": "reference-only",
    "license": "Consumer service personal and non-commercial",
    "terms": "https://support.justwatch.com/article/just-watchs-terms-of-use",
    "rule": "No commercial availability feed, ratings or API import without separate permission."
  },
  {
    "id": "prime-video",
    "name": "Prime Video",
    "hosts": [
      "primevideo.com"
    ],
    "status": "reference-only",
    "license": "Consumer digital content limited to private non-commercial viewing",
    "terms": "https://www.primevideo.com/help?nodeId=202095490",
    "rule": "No media or listing reuse permission established; region-specific factual references require independent review."
  },
  {
    "id": "box-office-mojo",
    "name": "Box Office Mojo",
    "hosts": [
      "boxofficemojo.com"
    ],
    "status": "reference-only",
    "license": "IMDb Conditions of Use; commercial data reuse not approved",
    "terms": "https://www.boxofficemojo.com/conditions/",
    "rule": "No bulk data import or commercial box office feed. Existing identifiers require open-data corroboration; retain historical citations."
  },
  {
    "id": "disney-studios",
    "name": "Disney / Lucasfilm studio references",
    "hosts": [
      "starwars.com",
      "20thcenturystudios.com",
      "movies.disney.com",
      "lucasfilm.com",
      "video.disney.com"
    ],
    "status": "reference-only",
    "license": "No commercial site-content reuse established",
    "terms": "https://disneytermsofuse.com/english/",
    "rule": "Conservative group policy; applicable site and regional terms still require individual review. No copied artwork, video, synopsis or data feed approved."
  },
  {
    "id": "disney-plus",
    "name": "Disney+",
    "hosts": [
      "disneyplus.com"
    ],
    "status": "reference-only",
    "license": "Personal, noncommercial consumer service; press material rights separate",
    "terms": "https://www.disneyplus.com/welcome/subscriber-agreement",
    "rule": "No streaming catalogue or media import approved; press subdomain requires separate rights evidence."
  },
  {
    "id": "universal-home",
    "name": "Universal Pictures Home Entertainment",
    "hosts": [
      "universalpicturesathome.com"
    ],
    "status": "reference-only",
    "license": "No commercial content reuse approved",
    "terms": "https://www.universalpicturesathome.com/terms-of-use",
    "rule": "Retain factual reference links only; no images, descriptions, or bulk extraction."
  },
  {
    "id": "dreamworks",
    "name": "DreamWorks",
    "hosts": [
      "dreamworks.com"
    ],
    "status": "reference-only",
    "license": "No commercial content reuse approved",
    "terms": "https://www.dreamworks.com/terms-of-use",
    "rule": "No site artwork, descriptions or data feed imported."
  },
  {
    "id": "dc",
    "name": "DC",
    "hosts": [
      "dc.com"
    ],
    "status": "reference-only",
    "license": "No commercial content reuse approved",
    "terms": "https://www.dc.com/terms",
    "rule": "No logos, copied artwork or commercial feed approval."
  },
  {
    "id": "paramount-plus",
    "name": "Paramount+",
    "hosts": [
      "paramountplus.com"
    ],
    "status": "reference-only",
    "license": "Consumer service terms; territory-specific",
    "terms": "https://legal.paramount.com/us/en/pplus/termsofuse",
    "rule": "No listing or media redistribution approved."
  },
  {
    "id": "wbd",
    "name": "Warner Bros. Discovery",
    "hosts": [
      "wbd.com"
    ],
    "status": "reference-only",
    "license": "Site-content rights reserved; press rights separate",
    "terms": "https://www.wbd.com/terms-of-use",
    "rule": "No commercial reuse without appropriate permission; press assets require separate review."
  },
  {
    "id": "illumination",
    "name": "Illumination",
    "hosts": [
      "illumination.com"
    ],
    "status": "reference-only",
    "license": "No commercial site-content reuse approved",
    "terms": "https://www.illumination.com/homepage/terms-and-conditions/",
    "rule": "No artwork, synopsis or data import approved."
  },
  {
    "id": "afi",
    "name": "American Film Institute",
    "hosts": [
      "afi.com"
    ],
    "status": "reference-only",
    "license": "Personal noncommercial site use",
    "terms": "https://www.afi.com/terms-of-use/",
    "rule": "No catalogue text, images or bulk reuse approved; individual factual references require provenance review."
  },
  {
    "id": "netflix",
    "name": "Netflix",
    "hosts": [
      "netflix.com"
    ],
    "status": "reference-only",
    "license": "Consumer use noncommercial; press assets separately controlled",
    "terms": "https://help.netflix.com/en/node/633853347904100",
    "rule": "No streaming, media or data feed approved. Professional press access is not automatic permission to republish."
  },
  {
    "id": "legendary",
    "name": "Legendary",
    "hosts": [
      "legendary.com"
    ],
    "status": "reference-only",
    "license": "Site-content rights reserved",
    "terms": "https://www.legendary.com/about/terms/",
    "rule": "No artwork, text or bulk content reuse approved."
  },
  {
    "id": "amblin",
    "name": "Amblin",
    "hosts": [
      "amblin.com"
    ],
    "status": "reference-only",
    "license": "Site-content rights reserved",
    "terms": "https://amblin.com/terms-of-use/",
    "rule": "External references only; no copies of films, illustrations or site content."
  },
  {
    "id": "sony-pictures",
    "name": "Sony Pictures",
    "hosts": [
      "sonypictures.com"
    ],
    "status": "reference-only",
    "license": "Site-content rights reserved",
    "terms": "https://www.sonypictures.com/corp/tos.html",
    "rule": "No extraction, framing or copying of content approved; retain only existing reference links."
  },
  {
    "id": "au-classification",
    "name": "Australian Classification",
    "hosts": [
      "classification.gov.au"
    ],
    "status": "reference-only",
    "license": "Public database reuse licence not established",
    "terms": "https://www.classification.gov.au/portalterms",
    "rule": "Portal terms are not a general public database licence; no classification marks, bulk database or copied text approved. Review record-specific rights."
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

export const policyLabels={"conditional":"Conditional open-data or file-specific rights","reference-only":"Reference only; reuse not approved","blocked":"Integration blocked","unreviewed":"Unreviewed; reuse not approved"};
export function sourceAuditSummary(rows){
 const statuses=Object.create(null),hosts=Object.create(null);
 for(const row of rows){statuses[row.status]=(statuses[row.status]||0)+1;const h=hosts[row.host]||{host:row.host,status:row.status,policy:row.id,urls:0};h.urls++;hosts[row.host]=h;}
 return {total:rows.length,statuses,hosts:Object.values(hosts).sort((a,b)=>b.urls-a.urls||a.host.localeCompare(b.host))};
}
export function sourceCredits(sources){
 const entries=new Map();
 for(const u of sources){const info=classifySource(u);const p=sourcePolicies.find(p=>p.id===info.id);if(p&&!entries.has(p.id))entries.set(p.id,p);}
 return [...entries.values()];
}
