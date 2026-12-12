// Editorial featured selection, not popularity, release availability or a canon claim.
export const featuredGuideIds=Object.freeze(["star-wars","wizarding-world","avatar","john-wick","dcu","how-to-train-your-dragon"]);
export function featuredGuides(catalogue){const byId=new Map(catalogue.map(g=>[g.id,g]));return featuredGuideIds.map(id=>byId.get(id)).filter(g=>g&&!g.url);}
