// Separate corroboration ledger: never overwrite a value or erase its historical source.
export const identifierCandidatesR100={
  "star-wars-1": {
    "value": "tt0076759",
    "source": "https://www.wikidata.org/wiki/Q17738",
    "q": "Q17738",
    "checked": "2026-12-12",
    "method": "Retrieved title-matched Wikidata record contains the same IMDb identifier. Underlying provenance is not independently certified."
  },
  "star-wars-2": {
    "value": "tt0080684",
    "source": "https://www.wikidata.org/wiki/Q181795",
    "q": "Q181795",
    "checked": "2026-12-12",
    "method": "Retrieved title-matched Wikidata record contains the same IMDb identifier. Underlying provenance is not independently certified."
  },
  "star-wars-4": {
    "value": "tt0120915",
    "source": "https://www.wikidata.org/wiki/Q165713",
    "q": "Q165713",
    "checked": "2026-12-12",
    "method": "Retrieved title-matched Wikidata record contains the same IMDb identifier. Underlying provenance is not independently certified."
  },
  "star-wars-5": {
    "value": "tt0121765",
    "source": "https://www.wikidata.org/wiki/Q181069",
    "q": "Q181069",
    "checked": "2026-12-12",
    "method": "Retrieved title-matched Wikidata record contains the same IMDb identifier. Underlying provenance is not independently certified."
  },
  "star-wars-6": {
    "value": "tt0121766",
    "source": "https://www.wikidata.org/wiki/Q42051",
    "q": "Q42051",
    "checked": "2026-12-12",
    "method": "Retrieved title-matched Wikidata record contains the same IMDb identifier. Underlying provenance is not independently certified."
  },
  "star-wars-cw-film": {
    "value": "tt1185834",
    "source": "https://www.wikidata.org/wiki/Q382289",
    "q": "Q382289",
    "checked": "2026-12-12",
    "method": "Retrieved title-matched Wikidata record contains the same IMDb identifier. Underlying provenance is not independently certified."
  }
};
export const identifierCandidatesR101={
  "james-bond-1": {
    "value": "tt0055928",
    "source": "https://www.wikidata.org/wiki/Q102754",
    "q": "Q102754",
    "checked": "2026-12-12",
    "method": "Title-matched Wikidata page includes the same IMDb identifier; upstream source independence and reuse rights not certified."
  },
  "james-bond-2": {
    "value": "tt0057076",
    "source": "https://www.wikidata.org/wiki/Q106571",
    "q": "Q106571",
    "checked": "2026-12-12",
    "method": "Title-matched Wikidata page includes the same IMDb identifier; upstream source independence and reuse rights not certified."
  },
  "star-wars-7": {
    "value": "tt2488496",
    "source": "https://www.wikidata.org/wiki/Q6074",
    "q": "Q6074",
    "checked": "2026-12-12",
    "method": "Title-matched Wikidata page includes the same IMDb identifier; upstream source independence and reuse rights not certified."
  },
  "star-wars-8": {
    "value": "tt3748528",
    "source": "https://www.wikidata.org/wiki/Q19590955",
    "q": "Q19590955",
    "checked": "2026-12-12",
    "method": "Title-matched Wikidata page includes the same IMDb identifier; upstream source independence and reuse rights not certified."
  }
};
export const identifierCandidates={...identifierCandidatesR100,...identifierCandidatesR101};
export function matchingIdentifierEvidence(id,f,candidates=identifierCandidates){
 if(!Object.hasOwn(candidates,id)||!f||f.imdbSeason!==undefined)return null;
 const c=candidates[id];if(!/^tt[0-9]{7,}$/.test(c.value)||c.value!==f.imdbId||!/^Q[0-9]+$/.test(c.q)||c.source!=="https://www.wikidata.org/wiki/"+c.q)return null;
 return c;
}
