// Map links describe membership or viewing sequence, not an inferred canon connection.
export function viewingBranches(g){
 if(!g||!Array.isArray(g.entries))return [];
 const known=new Set(g.entries.map(e=>e.id));
 const routes=g.routes?.length?g.routes:g.id==="percy-jackson"?[
 {mode:"films",label:"Film continuity",ids:g.entries.filter(e=>e.continuity==="film").map(e=>e.id)},
 {mode:"television",label:"Disney+ television continuity",ids:g.entries.filter(e=>e.continuity==="tv").map(e=>e.id)}
 ]:[];
 return routes.map(r=>({mode:r.mode,label:r.label,ids:r.ids.filter(id=>known.has(id)),note:r.note||"",relation:"viewing-branch",canon:"not-certified"}));
}
export function timelineEvidence(g,mode){
 if(g?.id==="star-wars"&&mode==="clone")return {kind:"official-sequence",label:"Official published viewing sequence",note:"Lucasfilm episode-level order; not a claim about every Star Wars title."};
 if(mode==="chronological")return {kind:"reviewed-context",label:"Editorial story order with limited source evidence",note:"Existing chronology review may be partial or indexed; individual links and precise story dates are not canon-certified.",level:g?.chronologyReview?.evidenceLevel||"unknown"};
 if(mode==="custom")return {kind:"personal",label:"Personal viewing sequence",note:"Local user-defined order, not a canon assertion."};
 return {kind:"editorial",label:"Editorial viewing sequence",note:"Connections represent selected viewing positions, not verified plot relationships."};
}
export function sequenceLinks(rows){
 return rows.slice(1).map((r,i)=>({from:rows[i].id,to:r.id,kind:"viewing-next",canon:"not-certified"}));
}

export function evidenceLevelLabel(level){
 return ({page:"Retrieved-page evidence (limited scope)",mixed:"Mixed retrieved-page and indexed evidence",indexed:"Indexed excerpts; direct verification incomplete"})[level]||"Source evidence level not established";
}
