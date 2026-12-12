// A release is blocked until explicitly evidenced acceptance; staging remains independent.
export const phase04Gates=Object.freeze([
 {id:"04-A",requirements:["OPS-06"],status:"partial",evidence:"Provider and canonical URL ledger implemented; Wikidata and TVmaze terms rechecked. Other checked dates and precise rights holders remain incomplete."},
 {id:"04-B",requirements:["CAT-04","CAT-05","OPS-06"],status:"open",evidence:"136 unreviewed canonical URLs at R101; 4,330 fields without explicit source mapping at R99. Restricted references not automatically cleared."},
 {id:"04-C",requirements:["UX-02","OPS-06"],status:"open",evidence:"294 original inventoried asset records plus 1238 generated title/episode artwork records and 375 review-only brand/sharing proposals, 0 cleared; six photo candidates and font/icon candidates not imported. Original fallback ownership, mark similarity and authentic artwork permissions remain."},
 {id:"04-D",requirements:["OPS-06","CAT-04","CAT-05"],status:"partial",evidence:"R108 259 tests passed, one skipped; runtime and packaging safeguards implemented. Full Pillow integration test skipped in CI. No approved live media or metadata integration."},
 {id:"04-E",requirements:["OWN-02","OWN-03","OPS-06","UX-02"],status:"open",evidence:"R108 emitted graph found no node_modules module IDs or external imports; 11 notice gaps and 3 bounded scans remain. Quotas, scope acceptance and separate production authorization outstanding."}
]);
export function phase04Acceptance(gates=phase04Gates,ownerAcceptance=null){
 const expected=phase04Gates.map(g=>g.id);
 const valid=Array.isArray(gates)&&gates.length===expected.length&&expected.every(id=>gates.filter(g=>g?.id===id).length===1);
 const complete=valid&&gates.every(g=>g.status==="verified"&&typeof g.evidence==="string"&&g.evidence.trim());
 const ownerAccepted=ownerAcceptance?.accepted===true&&typeof ownerAcceptance.reference==="string"&&!!ownerAcceptance.reference.trim();
 return {complete:!!complete&&ownerAccepted,ownerAccepted:!!ownerAccepted,productionAuthorized:false,blocking:valid?gates.filter(g=>g.status!=="verified"||typeof g.evidence!=="string"||!g.evidence.trim()).map(g=>g.id):expected};
}
