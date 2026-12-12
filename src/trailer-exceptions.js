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
      "label": "Lucasfilm: Ryloth trilogy preview"
    },
    {
      "url": "https://www.lucasfilm.com/productions/star-wars-the-clone-wars/",
      "label": "Lucasfilm: series overview"
    }
  ],
  "jurassic-battle": [
    {
      "url": "https://amblin.com/movie/battle-at-big-rock/",
      "label": "Amblin: full short film"
    }
  ],
  "fast-and-furious-turbo": [
    {
      "url": "https://www.movie-trailer.co.uk/trailers/2003/the-turbo-charged-prelude-for-2-fast-2-furious/",
      "label": "Third-party trailer candidate (publisher authorization unconfirmed)"
    }
  ],
  "fast-and-furious-bandoleros": [
    {
      "url": "https://www.imdb.com/title/tt1538503/",
      "label": "IMDb: short film and home-video release"
    }
  ],
  "planet-classic-6": [
    {
      "url": "https://www.tvmaze.com/shows/1133/planet-of-the-apes",
      "label": "TVmaze: 1974 series identity"
    },
    {
      "url": "https://www.rottentomatoes.com/tv/planet_of_the_apes/s01",
      "label": "Rotten Tomatoes: season listing"
    }
  ],
  "planet-classic-7": [
    {
      "url": "https://www.tvmaze.com/shows/6688/return-to-the-planet-of-the-apes",
      "label": "TVmaze: animated series identity"
    }
  ]
};
