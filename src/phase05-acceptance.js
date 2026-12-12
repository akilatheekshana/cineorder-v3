// Explicit Phase 05 reconciliation. Technical implementation is not acceptance.
export const phase05Gates=Object.freeze([
 {id:"UX-01",status:"partial",evidence:"41 differentiated theme compositions and original fallback; R111 and subsequent regressions",open:["owner theme/design approval","full browser/device visual and motion review"]},
 {id:"UX-02",status:"blocked",evidence:"Original decorative fallback and approved-media gate; zero commercially cleared assets",open:["Phase 04 rights evidence","authentic artwork where commercially cleared","responsive image/lazy-loading/missing-image acceptance"]},
 {id:"UX-03",status:"partial",evidence:"328 title and 910 episode pages, 156 guide order/layout combinations, branch maps and timeline controls; R121 runtime checks",open:["actual browser/device interactions","verified relationship scope and complete spoiler protection review"]},
 {id:"UX-04",status:"partial",evidence:"Local recent-activity discovery, six selected release records with freshness handling, empty states",open:["release source freshness and regional availability review","complete discovery/device verification"]},
 {id:"UX-05",status:"partial",evidence:"36 base and 492 modeled gradient contrast checks; isolated runtime tests; representative fixture only",open:["112 actual route browser cases and 112 resize cases plus seven interactions","400% zoom/reflow","rendered contrast and all states","screen reader, keyboard and physical device tests","mobile timeline priority review"]},
 {id:"UX-06",status:"partial",evidence:"Three logo candidates, favicon variants and 369 sharing SVG proposals; active brand unchanged",open:["explicit owner logo, palette, themes and sharing-style approval","commercial/trademark review","full raster batch and platform validation","final visual QA"]}
]);
export function phase05Acceptance(gates=phase05Gates,approval=null){
 const valid=Array.isArray(gates)&&gates.length===phase05Gates.length&&phase05Gates.every(g=>gates.filter(x=>x?.id===g.id).length===1);
 const complete=valid&&gates.every(g=>g.status==="verified"&&typeof g.evidence==="string"&&g.evidence.trim()&&Array.isArray(g.open)&&g.open.length===0);
 const ownerApproved=approval?.accepted===true&&typeof approval.reference==="string"&&!!approval.reference.trim();
 return {complete:!!complete&&ownerApproved,ownerApproved:!!ownerApproved,productionAuthorized:false,blocking:valid?gates.filter(g=>g.status!=="verified"||!g.evidence?.trim?.()||!Array.isArray(g.open)||g.open.length).map(g=>g.id):phase05Gates.map(g=>g.id)};
}
