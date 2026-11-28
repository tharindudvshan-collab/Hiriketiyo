/* HIRIKETIYO Ceylon mandala art (all vector, generated in code).
   1) Big colourful mandala behind the hero, page headers, footer and product line (CSS vars --mdl / --mdl-d).
   2) Small random mandalas scattered on EVERY page: new colours, sizes, spin and places each time a page opens. */
(()=>{
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Ceylon palette: saffron, peacock, cherry, tea green, sapphire, cinnamon, orchid */
const PAL=[['#e8a317','#0fa3a8','#d4325c','#3f9a5f','#2f6fc0','#e86f2c'],['#d4325c','#e8a317','#0fa3a8','#7a3fb5','#3f9a5f','#e86f2c'],
 ['#0fa3a8','#e86f2c','#2f6fc0','#d4325c','#e8a317','#3f9a5f'],['#3f9a5f','#d4325c','#e8a317','#2f6fc0','#0fa3a8','#7a3fb5'],
 ['#7a3fb5','#e8a317','#0fa3a8','#e86f2c','#d4325c','#2f6fc0']];
const R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const rot=(n,d)=>Array.from({length:n},(_,i)=>`<g transform="rotate(${(i*360/n).toFixed(2)})">${d}</g>`).join('');
function svg(p,v){const [c0,c1,c2,c3,c4,c5]=p,st=(c,f)=>`stroke="${c}" fill="${c}" fill-opacity="${f}"`;
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200" fill="none" stroke-width=".7" stroke-linejoin="round">'+
 `<circle r="97" stroke="${c0}"/><circle r="93" stroke="${c1}" stroke-dasharray=".8 3.2" stroke-linecap="round" stroke-width="1.2"/>`+
 rot(v.a*2,`<path d="M0-82Q8-90 0-96Q-8-90 0-82Z" ${st(c0,.5)}/>`)+
 rot(v.a,`<path d="M0-50Q18-67 0-88Q-18-67 0-50Z" ${st(c2,.28)}/><path d="M0-56Q8-68 0-80Q-8-68 0-56Z" ${st(c3,.5)}/>`)+
 `<circle r="48" stroke="${c4}"/>`+rot(v.b,`<path d="M0-28Q13-40 0-58Q-13-40 0-28Z" ${st(c5,.35)}/><circle cy="-62" r="1.5" fill="${c1}" stroke="none"/>`)+
 rot(v.c,`<path d="M0-12Q8-21 0-32Q-8-21 0-12Z" ${st(c0,.45)}/>`)+
 `<circle r="12" stroke="${c4}"/><circle r="5" ${st(c1,.7)}/><circle r="1.4" fill="${c2}" stroke="none"/></svg>`}
const url=s=>'url("data:image/svg+xml,'+encodeURIComponent(s)+'")';
const root=document.documentElement.style;
root.setProperty('--mdl',url(svg(PAL[0],{a:16,b:12,c:8})));      /* big mandalas: hero, headers, footer */
root.setProperty('--mdl-d',url(svg(PAL[2],{a:12,b:12,c:8})));    /* the one on the product line */

const tag=el=>{if(el.querySelector(':scope>.mdl'))return;const i=document.createElement('i');i.className='mdl';i.setAttribute('aria-hidden','true');el.append(i)};
document.querySelectorAll('.hero,.dhero,.pline,footer').forEach(tag);
new MutationObserver(()=>document.querySelectorAll('.pline,.dhero').forEach(tag)).observe(document.querySelector('main')||document.body,{childList:true,subtree:true});

/* small random mandalas: spread over the page height in bands, so they never bunch up; mostly at the edges */
function scatter(pg){
  if(!pg)return;
  pg.querySelectorAll(':scope>.mdr').forEach(e=>e.remove());
  const sm=matchMedia('(max-width:700px)').matches,n=sm?4:7;
  for(let i=0;i<n;i++){
    const e=document.createElement('i');let s=Math.round(sm?R(46,92):R(70,170)),x=Math.random()<.5?R(-3,12):R(80,97);
    if(Math.random()<.2){x=R(15,80);s=Math.min(s,80)}
    const r0=Math.round(R(0,360)),dir=Math.random()<.5?1:-1;
    e.className='mdr';e.setAttribute('aria-hidden','true');
    e.style.cssText=`left:${x.toFixed(1)}%;top:${((i+R(.05,.95))/n*100).toFixed(1)}%;width:${s}px;height:${s}px;`+
      `background-image:${url(svg(pick(PAL),{a:pick([8,12,16]),b:pick([8,12,16]),c:pick([6,8,12])}))};`+
      `--o:${R(.3,.55).toFixed(2)};--d:${R(80,220).toFixed(0)}s;--r0:${r0}deg;--r1:${r0+360*dir}deg`;
    pg.append(e);requestAnimationFrame(()=>e.classList.add('in'))}
}
const go=()=>requestAnimationFrame(()=>scatter(document.querySelector('.page.on')));
addEventListener('hashchange',go);go();
})();

/* the commercial-disclosure note must never show to customers: remove it wherever it appears (even from an old cached page) */
(()=>{const kill=()=>document.querySelectorAll('p,div,small,span').forEach(e=>{if(e.children.length===0&&/^\s*Commercial disclosure:/i.test(e.textContent))e.remove()});
kill();new MutationObserver(kill).observe(document.body,{childList:true,subtree:true});})();
