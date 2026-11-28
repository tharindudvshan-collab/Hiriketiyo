/* HIRIKETIYO Ceylon mandala: one parametric vector mandala (lotus petals, rings, dots), used as a slow-turning
   ornament behind every page header, the hero, the footer and the product line. Colours come from two CSS variables. */
(()=>{
const rot=(n,d)=>Array.from({length:n},(_,i)=>`<g transform="rotate(${(i*360/n).toFixed(2)})">${d}</g>`).join('');
const svg=c=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200" fill="none" stroke="${c}" stroke-width=".55" stroke-linejoin="round">`+
 '<circle r="97"/><circle r="93" stroke-dasharray=".8 3.2" stroke-linecap="round" stroke-width="1.1"/>'+
 rot(48,'<path d="M0-93v-4"/>')+rot(24,'<path d="M0-82Q8-90 0-96Q-8-90 0-82Z"/>')+
 rot(16,'<path d="M0-50Q18-67 0-88Q-18-67 0-50Z"/><path d="M0-56Q8-68 0-80Q-8-68 0-56Z"/>')+
 '<circle r="48"/>'+rot(12,'<path d="M0-28Q13-40 0-58Q-13-40 0-28Z"/><circle cy="-62" r="1.4"/>')+
 rot(8,'<path d="M0-12Q8-21 0-32Q-8-21 0-12Z"/>')+'<circle r="12"/><circle r="4"/><circle r="1.2" fill="'+c+'"/></svg>';
const url=c=>'url("data:image/svg+xml,'+encodeURIComponent(svg(c))+'")';
const r=document.documentElement.style;
r.setProperty('--mdl',url('#c2a15a'));      /* gold, for dark surfaces */
r.setProperty('--mdl-d',url('#8a6a2c'));    /* deep gold, for ivory surfaces */
document.querySelectorAll('.hero,.dhero,.pline,footer').forEach(el=>{
  if(el.querySelector(':scope>.mdl'))return;
  const i=document.createElement('i');i.className='mdl';i.setAttribute('aria-hidden','true');el.append(i)});
/* the product line is created after load: give it its mandala as soon as it appears */
new MutationObserver(()=>{document.querySelectorAll('.pline:not(:has(>.mdl))').forEach(el=>{const i=document.createElement('i');i.className='mdl';i.setAttribute('aria-hidden','true');el.append(i)})})
 .observe(document.querySelector('main')||document.body,{childList:true,subtree:true});
})();
