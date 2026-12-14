import {spoilerClient} from "./spoiler-controls.js";
import {discoveryDockPaths} from "./discovery-hub.js";
// Presentation-only enhancement; no storage, networking or pointer tracking.
export default `(()=>{
 const menu=document.querySelector('.lux-menu'),nav=document.querySelector('#main-navigation');
 if(menu&&nav){menu.hidden=false;const small=matchMedia('(max-width:1080px)');
 const set=open=>{if(!open&&nav.contains(document.activeElement))menu.focus();nav.classList.toggle('lux-collapsed',!open);menu.setAttribute('aria-expanded',String(open));menu.firstChild.textContent=open?'Close menu ':'Menu ';};
 set(!small.matches);small.addEventListener?.('change',()=>{const wasMenu=document.activeElement===menu;set(!small.matches);if(!small.matches&&wasMenu)nav.querySelector('a[href]')?.focus();});menu.addEventListener('click',()=>set(menu.getAttribute('aria-expanded')!=='true'));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&small.matches&&menu.getAttribute('aria-expanded')==='true')set(false);});}
 const motion=document.querySelector('.lux-motion');if(motion){const reduced=matchMedia('(prefers-reduced-motion: reduce)');let off=reduced.matches;const update=()=>{document.documentElement.dataset.luxMotion=off?'off':'on';motion.setAttribute('aria-pressed',String(off));motion.textContent=off?'Resume motion':'Pause motion';};motion.hidden=false;update();motion.addEventListener('click',()=>{off=!off;update();});reduced.addEventListener?.('change',()=>{off=reduced.matches;update();});}
 const filterPanel=document.querySelector('.lux-search-filters');if(filterPanel){const summary=filterPanel.querySelector('summary'),fields=[...filterPanel.querySelectorAll('select')];if(summary){const update=()=>{const n=fields.filter(field=>field.value!==''&&(field.name!=='sort'||field.value!=='relevance')).length;summary.textContent='Search filters'+(n?' ('+n+' selected)':'');};update();filterPanel.addEventListener('change',update);}if(matchMedia('(max-width: 550px)').matches)filterPanel.open=false;}
 function enhanceUniverseFilter(category){
 const label=category.closest('label');if(!label)return;
 const tiles=[...document.querySelectorAll('.universe-tile[data-category]')];
 if(!tiles.length)return;
 const reset=document.createElement('button');reset.type='button';reset.textContent='Clear category';reset.hidden=true;
 const status=document.createElement('p');status.className='muted';status.setAttribute('role','status');status.setAttribute('aria-atomic','true');
 label.after(reset,status);label.hidden=false;
 const apply=()=>{let visible=0;for(const tile of tiles){tile.hidden=!!category.value&&tile.dataset.category!==category.value;if(!tile.hidden)visible++;}reset.hidden=!category.value;status.textContent=visible+' of '+tiles.length+' universes shown.'+(visible?'':' Choose another category or clear the filter.');};
 category.addEventListener('change',apply);reset.addEventListener('click',()=>{category.value='';category.focus();apply();});apply();
 }
 const category=document.querySelector('#lux-category');if(category)enhanceUniverseFilter(category);
 if(typeof MutationObserver!=='undefined'){for(const label of document.querySelectorAll('[data-guide-summary]')){const bar=document.createElement('progress');bar.className='lux-progress';bar.setAttribute('aria-label',(label.dataset.guideName||'Universe')+' completion');bar.hidden=true;label.after(bar);const sync=()=>{const m=label.textContent.match(/^(\\d+)\\s*(?:\\/|of)\\s*(\\d+) completed/);bar.hidden=!m;if(m){bar.max=Number(m[2])||1;bar.value=Number(m[1]);}};sync();new MutationObserver(sync).observe(label,{childList:true,characterData:true,subtree:true});}}
 const summary=document.querySelector('#home-progress-status');if(summary&&typeof MutationObserver!=='undefined'){const value=document.querySelector('.lux-ring-value'),fill=document.querySelector('.lux-ring-fill');const sync=()=>{const m=summary.textContent.match(/(\\d+)\\s*(?:\\/|of)\\s*(\\d+) catalogue titles completed/);const pct=m&&Number(m[2])?Math.round(Number(m[1])/Number(m[2])*100):null;value.textContent=pct===null?'—':pct+'%';fill.setAttribute('stroke-dasharray',(pct??0)+' '+(100-(pct??0)));};sync();new MutationObserver(sync).observe(summary,{childList:true,characterData:true,subtree:true});}

 for(const a of document.querySelectorAll('.lux-dock a')){const href=a.getAttribute('href'),p=location.pathname;const discoveryPaths=${JSON.stringify(discoveryDockPaths())};if(href==='/'?p==='/':href==='/discover'?discoveryPaths.some(path=>p===path||p===path+'.html'||p.startsWith(path+'/')):p===href||p.startsWith(href+'/'))a.setAttribute('aria-current','page');}
 const guideLabel=document.querySelector('.lux-guide-progress [data-guide-summary]');if(guideLabel){const ring=document.querySelector('.lux-guide-ring'),v=ring.querySelector('strong');const sync=()=>{const m=guideLabel.textContent.match(/^(\\d+)\\s*(?:\\/|of)\\s*(\\d+) completed/);const pct=m&&Number(m[2])?Math.round(Number(m[1])/Number(m[2])*100):null;v.textContent=pct===null?'—':pct+'%';ring.style.setProperty('--pct',(pct??0)+'%');};sync();new MutationObserver(sync).observe(guideLabel,{childList:true,characterData:true,subtree:true});}
})();`+"\n"+spoilerClient;
