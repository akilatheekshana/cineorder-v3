// R93: documented exceptions are not filled trailer fields.
export const trailerExceptions={
  "star-wars-cw1": "No standalone season-one trailer has been confirmed; the official story-arc trailer covers only part of the season.",
  "jurassic-battle": "No separate official trailer has been confirmed; the publisher provides the full short film instead.",
  "fast-and-furious-turbo": "No authorized standalone trailer has been confirmed for this DVD bonus short.",
  "fast-and-furious-bandoleros": "No authorized standalone trailer has been confirmed for this DVD bonus short.",
  "planet-classic-6": "No authorized exact-title trailer has been confirmed for the 1974 live-action series.",
  "planet-classic-7": "No authorized exact-title trailer has been confirmed for the 1975 animated series."
};
export const officialAlternatives={
  "star-wars-cw1": {
    "url": "https://www.starwars.com/video/the-ryloth-trilogy-trailer",
    "label": "Official Ryloth story-arc trailer (season 1, episodes 19–21 only)",
    "evidence": "Lucasfilm identifies this video as a three-part story arc, not the entire season."
  },
  "jurassic-battle": {
    "url": "https://amblin.com/movie/battle-at-big-rock/",
    "label": "Official Amblin page — watch the full short film",
    "evidence": "Amblin explicitly identifies its video as the full short, not a trailer."
  }
};

// These are research references, never treated as verified trailer links.
export const trailerResearchReferences={
  "star-wars-cw1": [
    {
      "url": "https://www.starwars.com/video/the-ryloth-trilogy-trailer",
      "label": "Lucasfilm: three-episode arc preview (indexed; direct retrieval unavailable)"
    },
    {
      "url": "https://www.rottentomatoes.com/tv/star-wars-the-clone-wars/s01",
      "label": "Season 1 episode listing and unidentified trailer control"
    }
  ],
  "jurassic-battle": [
    {
      "url": "https://amblin.com/movie/battle-at-big-rock/",
      "label": "Amblin: full short film (not a trailer)"
    }
  ],
  "fast-and-furious-turbo": [
    {
      "url": "https://www.imdb.com/title/tt2055789/",
      "label": "IMDb: exact 2003 short film listing (indexed)"
    }
  ],
  "fast-and-furious-bandoleros": [
    {
      "url": "https://www.imdb.com/title/tt1538503/",
      "label": "IMDb: exact 2009 short film listing (indexed)"
    },
    {
      "url": "https://www.filmofilia.com/vin-diesels-los-bandoleros-us-premiere-9728/",
      "label": "Home-video release and premiere reporting (not trailer verification)"
    }
  ],
  "planet-classic-6": [
    {
      "url": "https://www.tvmaze.com/shows/1133/planet-of-the-apes",
      "label": "TVmaze: 1974 series identity (indexed)"
    },
    {
      "url": "https://www.tvinsider.com/show/planet-of-the-apes-1974/",
      "label": "TV Insider: trailer candidate, uploader and authorization unconfirmed"
    }
  ],
  "planet-classic-7": [
    {
      "url": "https://www.tvmaze.com/shows/6688/return-to-the-planet-of-the-apes",
      "label": "TVmaze: 1975 animated series listing; no exact trailer verified"
    }
  ]
};
