// Editorial featured selection, not popularity, release availability or a canon claim.
export const featuredGuideIds=Object.freeze(["avatar","middle-earth","star-wars","dc-extended-universe","wizarding-world","john-wick"]);
export function featuredGuides(catalogue){const byId=new Map(catalogue.map(g=>[g.id,g]));return featuredGuideIds.map(id=>byId.get(id)).filter(g=>g&&!g.url);}
