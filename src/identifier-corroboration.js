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
export function matchingIdentifierEvidence(id,f,candidates=identifierCandidatesR100){
 if(!Object.hasOwn(candidates,id)||!f||f.imdbSeason!==undefined)return null;
 const c=candidates[id];if(!/^tt[0-9]{7,}$/.test(c.value)||c.value!==f.imdbId||!/^Q[0-9]+$/.test(c.q)||c.source!=="https://www.wikidata.org/wiki/"+c.q)return null;
 return c;
}
