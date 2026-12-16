// Separate editorial schedule references. Never catalogue or progress IDs.
export const releaseAnnouncements=Object.freeze([
  {
    "id": "radar-doomsday",
    "guide": "marvel",
    "title": "Avengers: Doomsday",
    "date": "2026-12-18",
    "precision": "day",
    "region": "United States (Disney US movie listing)",
    "publisher": "Disney Movies",
    "source": "https://movies.disney.com/avengers-doomsday",
    "evidence": "page",
    "checked": "2026-12-12",
    "event": "Theatrical release",
    "availability": "unverified",
    "commercialClearance": false,
    "rights": "Reference only; factual schedule assertion independently paraphrased. No copied artwork, synopsis or feed; commercial reuse review pending."
  },
  {
    "id": "radar-dune-three",
    "guide": "dune",
    "title": "Dune: Part Three",
    "date": "2026-12-18",
    "precision": "day",
    "region": "North America",
    "publisher": "Warner Bros. official movie site",
    "source": "https://www.dunemovie.com/?stream=top",
    "evidence": "indexed",
    "note": "International rollout is announced to begin December 16, 2026; no Sri Lankan date established.",
    "checked": "2026-12-12",
    "event": "Theatrical release",
    "availability": "unverified",
    "commercialClearance": false,
    "rights": "Reference only; factual schedule assertion independently paraphrased. No copied artwork, synopsis or feed; commercial reuse review pending."
  },
  {
    "id": "radar-supernova",
    "guide": "monsterverse",
    "title": "Godzilla x Kong: Supernova",
    "date": "2027-03-26",
    "precision": "day",
    "region": "Territory not specified by Legendary's listing",
    "publisher": "Legendary",
    "source": "https://www.legendary.com/film/godzilla-x-kong-supernova/",
    "evidence": "page",
    "note": "The official Godzilla site also lists March 26, 2027.",
    "corroboration": "https://godzilla.com/blogs/news/watch-the-new-trailer-for-godzilla-x-kong-supernova",
    "checked": "2026-12-12",
    "event": "Theatrical release",
    "availability": "unverified",
    "commercialClearance": false,
    "rights": "Reference only; factual schedule assertion independently paraphrased. No copied artwork, synopsis or feed; commercial reuse review pending."
  },
  {
    "id": "radar-dragon-two",
    "guide": "how-to-train-your-dragon",
    "title": "How to Train Your Dragon 2",
    "date": "2027-05-21",
    "precision": "day",
    "region": "US-facing studio listing",
    "publisher": "Universal Pictures",
    "source": "https://www.universalpictures.com/movies/",
    "evidence": "indexed",
    "note": "Upcoming live-action sequel, not the 2014 animated film. Universal’s current upcoming-movies listing and official trailer record May 21, 2027; trade reporting confirms the date change. The individual film page still lists June 11, 2027. Recheck before planning; calendar export is held until the discrepancy is resolved.",
    "corroboration": "https://www.youtube.com/watch?v=M34P44nuRRc",
    "conflictingSource": "https://www.universalpictures.com/movies/how-to-train-your-dragon-2/",
    "scheduleConflict": true,
    "checked": "2026-12-16",
    "event": "Theatrical release",
    "availability": "unverified",
    "commercialClearance": false,
    "rights": "Reference only; factual schedule assertion independently paraphrased. No copied artwork, synopsis or feed; commercial reuse review pending."
  },
  {
    "id": "radar-shrek-five",
    "guide": "shrek",
    "title": "Shrek 5",
    "date": "2027-06-30",
    "precision": "day",
    "region": "Territory not specified by DreamWorks' franchise listing",
    "publisher": "DreamWorks Animation",
    "source": "https://www.dreamworks.com/shrek",
    "evidence": "page",
    "note": "DreamWorks' official franchise page states June 30, 2027. Universal's upcoming-movies list states June 2027 without a day; this exact date does not establish a territory-specific opening or availability.",
    "corroboration": "https://www.universalpictures.com/movies/",
    "checked": "2026-12-16",
    "event": "Theatrical release",
    "availability": "unverified",
    "commercialClearance": false,
    "rights": "Reference only; factual schedule assertion independently paraphrased. No copied artwork, synopsis or feed; commercial reuse review pending."
  },
  {
    "id": "radar-fast-forever",
    "guide": "fast-and-furious",
    "title": "Fast Forever",
    "date": "2028-03-17",
    "precision": "day",
    "region": "US-facing studio listing",
    "publisher": "Universal Pictures",
    "source": "https://www.universalpictures.com/movies/fast-forever/",
    "evidence": "indexed",
    "checked": "2026-12-12",
    "event": "Theatrical release",
    "availability": "unverified",
    "commercialClearance": false,
    "rights": "Reference only; factual schedule assertion independently paraphrased. No copied artwork, synopsis or feed; commercial reuse review pending."
  }
]);
export const recheckDays=30;
const validDay=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
export function dateBounds(date,precision){
 if(precision==="day"&&validDay(date))return {start:date,end:date};
 if(precision==="month"&&typeof date==="string"&&/^\d{4}-(0[1-9]|1[0-2])$/.test(date)){
 const start=date+"-01";if(!validDay(start))return null;const last=new Date(start);last.setUTCMonth(last.getUTCMonth()+1,0);return {start,end:last.toISOString().slice(0,10)};
 }
 return null;
}
export function releaseState(row,today){
 const bounds=dateBounds(row?.date,row?.precision);
 if(!validDay(today)||!bounds||!validDay(row?.checked)||row.checked>today)return "unknown";
 if(today>bounds.end)return "date-passed";
 if((Date.parse(today)-Date.parse(row.checked))/86400000>=recheckDays)return "recheck-needed";
 if(today>=bounds.start)return "scheduled-window";
 return "announced";
}
export function releaseView(view){return ["all","passed","recheck"].includes(view)?view:"upcoming";}
export function releaseRows(today,view="upcoming",records=releaseAnnouncements){
 return records.map(r=>({...r,state:releaseState(r,today)})).filter(r=>view==="all"||(view==="passed"?r.state==="date-passed":view==="recheck"?(r.scheduleConflict===true||["recheck-needed","unknown"].includes(r.state)):["announced","scheduled-window"].includes(r.state))).sort((a,b)=>(dateBounds(a.date,a.precision)?.start||"9999").localeCompare(dateBounds(b.date,b.precision)?.start||"9999")||a.id.localeCompare(b.id));
}
export const releaseStateLabels=Object.freeze({"announced":"Announced schedule","scheduled-window":"Scheduled date or month","date-passed":"Announced date passed — availability unknown","recheck-needed":"Recheck needed — schedule not current","unknown":"Schedule unknown"});
export function releaseDateLabel(row){
 const bounds=dateBounds(row.date,row.precision);if(!bounds)return "Date not established";
 return new Intl.DateTimeFormat("en-US",{year:"numeric",month:"long",...(row.precision==="day"?{day:"numeric"}:{}),timeZone:"UTC"}).format(new Date(bounds.start));
}

// Group schedule references by announced month; never infer an exact day or release status.
export function releaseMonthGroups(rows){
 const groups=new Map();
 for(const row of rows){
  const month=dateBounds(row.date,row.precision)?.start.slice(0,7)||"unknown";
  if(!groups.has(month))groups.set(month,[]);
  groups.get(month).push(row);
 }
 return [...groups].sort(([a],[b])=>a.localeCompare(b)).map(([month,entries])=>({month,label:month==="unknown"?"Date not established":releaseDateLabel({date:month,precision:"month"}),entries}));
}
