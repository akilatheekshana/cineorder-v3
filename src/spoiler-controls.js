// Page-local explicit controls for existing spoiler disclosures. No stored preference or automatic reveal.
export const spoilerSelector='details.spoiler-panel,details.route-next-disclosure,details.chronology-disclosure,details.order-comparison-details,details.route-plan-details,.branch-map details.map-disclosure,details.private-route-disclosure';
export const spoilerControlsMarkup='<section id="spoiler-controls" class="tile" hidden><p class="muted">Only marked disclosures are controlled. Titles, episode names, images and other metadata may still contain spoilers.</p><button type="button" id="spoiler-hide">Hide marked spoilers</button> <button type="button" id="spoiler-show">Reveal all marked spoilers</button><p id="spoiler-status" role="status"></p></section>';
export function setupSpoilerControls(doc,selector){
 const panel=doc.querySelector('#spoiler-controls'),hide=doc.querySelector('#spoiler-hide'),show=doc.querySelector('#spoiler-show'),status=doc.querySelector('#spoiler-status');
 if(!panel||!hide||!show||!status)return;
 const sections=Array.from(doc.querySelectorAll(selector));if(!sections.length)return;
 const update=()=>{const open=sections.filter(s=>s.open).length;hide.disabled=open===0;show.disabled=open===sections.length;status.textContent=open+' of '+sections.length+' marked spoiler sections revealed.';};
 const apply=value=>{if(!value){const active=doc.activeElement;for(const section of sections){const summary=section.querySelector('summary');if(section.open&&active&&section.contains(active)&&active!==summary){summary?.focus();break;}}}for(const section of sections)section.open=value;update();};
 hide.addEventListener('click',()=>apply(false));show.addEventListener('click',()=>apply(true));for(const section of sections)section.addEventListener('toggle',update);
 panel.hidden=false;update();
}
export const spoilerClient='('+setupSpoilerControls.toString()+')(document,'+JSON.stringify(spoilerSelector)+');';
