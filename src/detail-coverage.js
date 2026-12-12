// Separate primary completeness from detailed field presence.
export const detailFields=[["director","Director"],["cast","Selected cast"],["genres","Genres"],["rating","Age rating"],["imdbId","IMDb title identifier / season reference"],["trailerUrl","Direct official trailer"],["language","Original language"]];
export function imdbUrl(f){if(!/^tt[0-9]{7,}$/.test(f?.imdbId||""))return null;const base="https://www.imdb.com/title/"+f.imdbId+"/";if(f.imdbSeason===undefined)return base;return Number.isSafeInteger(f.imdbSeason)&&f.imdbSeason>0?base+"episodes/?season="+f.imdbSeason:null;}
export function officialTrailerUrl(f){try{const u=new URL(f?.trailerUrl);if(u.protocol!=="https:"||u.username||u.password||u.port||!f.trailerSource)return null;
 if(u.hostname==="www.youtube.com"&&u.pathname==="/watch"&&/^[A-Za-z0-9_-]{11}$/.test(u.searchParams.get("v")||""))return u.href;
 if(f.trailerHost!=="studio"||f.trailerSource!==f.trailerUrl||!f.trailerEvidence||u.search||u.hash)return null;
 if(u.hostname==="www.starwars.com"&&/^\/video\/[a-z0-9-]*trailer[a-z0-9-]*$/.test(u.pathname))return u.href;
 // Only directly inspected, exact publisher trailer pages; no generic title or arbitrary external URLs.
 if(["https://video.disney.com/watch/pirates-of-the-caribbean-dead-man-s-chest-4bcc50dca8a9e22413f9939c","https://video.disney.com/watch/pirates-of-the-caribbean-at-world-s-end-trailer-4be1103c5c70e42f7f3ce022","https://www.marvel.com/watch/trailers-and-extras/marvel-s-luke-cage-season-2-trailer"].includes(u.href))return u.href;
 if(u.hostname==="www.superman.com"&&u.pathname==="/trailer/")return u.href;
 if(u.hostname==="www.fastxmovie.com"&&u.pathname==="/trailer")return u.href;
 if(u.hostname==="www.lionsgate.com"&&/^\/videos\/[a-z0-9-]+official-trailer[a-z0-9-]*$/.test(u.pathname))return u.href;
 if(u.hostname==="www.paramountplus.com"&&/^\/movies\/trailer\/video\/[A-Za-z0-9_-]+\/$/.test(u.pathname))return u.href;
 return null;
 }catch{return null;}}
export function detailFlags(f){const filled=k=>Array.isArray(f?.[k])?f[k].length>0:typeof f?.[k]==="string"&&!!f[k].trim();return Object.fromEntries(detailFields.map(([k])=>[k,k==="imdbId"?!!imdbUrl(f):k==="trailerUrl"?!!officialTrailerUrl(f):filled(k)]));}
export function detailedCoverage(entries,details){const out={total:entries.length,...Object.fromEntries(detailFields.map(([k])=>[k,0]))};for(const e of entries){const flags=detailFlags(details[e.id]);for(const [k] of detailFields)if(flags[k])out[k]++;}return out;}

// Equal-weight field presence metric; never substitute for phase acceptance.
export function trackedMetadataProgress(primary,detailed,runtimeApplicable,runtimePresent){
 const keys=["summary","date","source"],epKeys=["summary","date","source","runtime"];
 const primaryTotal=primary.titles.total*keys.length+runtimeApplicable+primary.episodes.total*epKeys.length;
 const primaryPresent=keys.reduce((n,k)=>n+primary.titles[k],runtimePresent)+epKeys.reduce((n,k)=>n+primary.episodes[k],0);
 const detailedTotal=detailed.total*detailFields.length,detailedPresent=detailFields.reduce((n,[k])=>n+detailed[k],0);
 const total=primaryTotal+detailedTotal,populated=primaryPresent+detailedPresent;
 return {primaryTotal,primaryPresent,detailedTotal,detailedPresent,total,populated,remaining:total-populated,percent:total?Number((populated/total*100).toFixed(2)):0};
}
