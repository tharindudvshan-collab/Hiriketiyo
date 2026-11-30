/* HIRIKETIYO Ceylon mandala art (all vector, generated in code).
   Every mandala is a LIVE lotus (nelum) mandala made of 3 rings that turn at different speeds and directions:
     outer ring (petal tips + pearls)  -> slow, clockwise
     petal ring (double lotus + veins) -> medium, anticlockwise, gently "breathing"
     core (small petals + seed)        -> fast, clockwise, softly glowing
   1) Big mandalas behind the hero, page headers, footer and product line.
   2) Small random mandalas on EVERY page: new colours, sizes, speeds and places each time a page opens.
      They bloom in, drift with scroll (parallax) and turn a little more as you scroll.
   All mandalas sit BEHIND the text (z-index 0; text is z-index 1 in ceylon.css). */
(()=>{
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Ceylon palette: saffron, peacock, cherry, tea green, sapphire, cinnamon, orchid */
const PAL=[['#e8a317','#0fa3a8','#d4325c','#3f9a5f','#2f6fc0','#e86f2c'],['#d4325c','#e8a317','#0fa3a8','#7a3fb5','#3f9a5f','#e86f2c'],
 ['#0fa3a8','#e86f2c','#2f6fc0','#d4325c','#e8a317','#3f9a5f'],['#3f9a5f','#d4325c','#e8a317','#2f6fc0','#0fa3a8','#7a3fb5'],
 ['#7a3fb5','#e8a317','#0fa3a8','#e86f2c','#d4325c','#2f6fc0']];
const R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const ring=(n,d,off=0)=>Array.from({length:n},(_,i)=>`<g transform="rotate(${(i*360/n+off).toFixed(2)})">${d}</g>`).join('');
const st=(c,f)=>`stroke="${c}" fill="${c}" fill-opacity="${f}"`;
const wrap=s=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200" fill="none" stroke-width=".7" stroke-linejoin="round">'+s+'</svg>';
const url=s=>'url("data:image/svg+xml,'+encodeURIComponent(s)+'")';

/* returns the 3 rings [outer, petals, core] as svg fragments */
function parts(p,v){const [c0,c1,c2,c3,c4,c5]=p;
 const A=`<circle r="97" stroke="${c0}"/><circle r="93" stroke="${c1}" stroke-dasharray=".8 3.2" stroke-linecap="round" stroke-width="1.2"/>`+
  ring(v.a*2,`<path d="M0-82Q8-90 0-96Q-8-90 0-82Z" ${st(c0,.5)}/>`)+
  ring(v.a*2,`<circle cy="-78" r="1.3" fill="${c3}" stroke="none"/>`,180/(v.a*2));
 const B=ring(v.a,`<path d="M0-50Q18-67 0-88Q-18-67 0-50Z" ${st(c2,.28)}/><path d="M0-56Q8-68 0-80Q-8-68 0-56Z" ${st(c3,.5)}/><path d="M0-58V-76" stroke="${c1}" stroke-opacity=".7"/>`)+
  ring(v.a,`<path d="M0-46Q22-62 0-84Q-22-62 0-46Z" stroke="${c1}" stroke-opacity=".45"/>`,180/v.a)+
  `<circle r="48" stroke="${c4}"/>`;
 const C=ring(v.b,`<path d="M0-28Q13-40 0-58Q-13-40 0-28Z" ${st(c5,.35)}/><circle cy="-62" r="1.5" fill="${c1}" stroke="none"/>`)+
  ring(v.c,`<path d="M0-12Q8-21 0-32Q-8-21 0-12Z" ${st(c0,.45)}/>`)+
  `<circle r="12" stroke="${c4}"/><circle r="5" ${st(c1,.7)}/><circle r="1.4" fill="${c2}" stroke="none"/>`;
 return [A,B,C]}

const root=document.documentElement.style;
const big=parts(PAL[0],{a:16,b:12,c:8}),dark=parts(PAL[2],{a:12,b:12,c:8});
root.setProperty('--mdl',url(wrap(big.join(''))));          /* flat versions (kept for style.css) */
root.setProperty('--mdl-d',url(wrap(dark.join(''))));
['a','b','c'].forEach((k,i)=>{root.setProperty('--mdl-'+k,url(wrap(big[i])));root.setProperty('--mdl-d'+k,url(wrap(dark[i])))});

const layers=()=>['a','b','c'].map(k=>{const l=document.createElement('i');l.className='ly '+k;return l});
const tag=el=>{if(el.querySelector(':scope>.mdl'))return;const i=document.createElement('i');i.className='mdl';i.setAttribute('aria-hidden','true');i.append(...layers());el.append(i)};
document.querySelectorAll('.hero,.dhero,.pline,footer').forEach(tag);
new MutationObserver(()=>document.querySelectorAll('.pline,.dhero').forEach(tag)).observe(document.querySelector('main')||document.body,{childList:true,subtree:true});

/* pause rings that are off screen (saves battery) */
const io='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(en=>en.target.classList.toggle('off',!en.isIntersecting)),{rootMargin:'250px'}):null;

/* small random mandalas: spread over the page height in bands, so they never bunch up; mostly at the edges */
let items=[];
function scatter(pg){
  if(!pg)return;
  pg.querySelectorAll(':scope>.mdr').forEach(e=>e.remove());items=[];
  const sm=matchMedia('(max-width:700px)').matches,n=sm?4:7;
  for(let i=0;i<n;i++){
    const e=document.createElement('i');let s=Math.round(sm?R(46,92):R(70,170)),x=Math.random()<.5?R(-3,12):R(80,97);
    if(Math.random()<.2){x=R(15,80);s=Math.min(s,80)}
    const r0=Math.round(R(0,360)),dir=Math.random()<.5?1:-1,pr=parts(pick(PAL),{a:pick([8,12,16]),b:pick([8,12,16]),c:pick([6,8,12])});
    e.className='mdr';e.setAttribute('aria-hidden','true');
    e.style.cssText=`left:${x.toFixed(1)}%;top:${((i+R(.05,.95))/n*100).toFixed(1)}%;width:${s}px;height:${s}px;`+
      `--o:${R(.32,.55).toFixed(2)};--da:${R(90,150).toFixed(0)}s;--db:${R(50,85).toFixed(0)}s;--dc:${R(28,50).toFixed(0)}s;--rt:${r0}deg`;
    ['a','b','c'].forEach((k,j)=>{const l=document.createElement('i');l.className='ly '+k;l.style.backgroundImage=url(wrap(pr[j]));e.append(l)});
    pg.append(e);io&&io.observe(e);
    items.push({e,k:(R(.06,.2)*(Math.random()<.5?1:-1)),s:R(.012,.035)*dir,b:r0});
    requestAnimationFrame(()=>e.classList.add('in'))}
  frame();
}

/* scroll life: each mandala drifts at its own depth (parallax) and turns a little as the page scrolls */
let tick=false;
function frame(){tick=false;if(calm)return;const pg=document.querySelector('.page.on');if(!pg||!items.length)return;
  const top=pg.getBoundingClientRect().top+scrollY,mid=scrollY+innerHeight/2;
  for(const it of items){const e=it.e,cy=top+e.offsetTop+e.offsetHeight/2;
    e.style.setProperty('--py',((mid-cy)*it.k).toFixed(1)+'px');
    e.style.setProperty('--rt',(it.b+scrollY*it.s).toFixed(1)+'deg')}}
const ask=()=>{if(!tick){tick=true;requestAnimationFrame(frame)}};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask,{passive:true});

const go=()=>requestAnimationFrame(()=>scatter(document.querySelector('.page.on')));
addEventListener('hashchange',go);go();
})();

/* the commercial-disclosure note must never show to customers: remove it wherever it appears (even from an old cached page) */
(()=>{const kill=()=>document.querySelectorAll('p,div,small,span').forEach(e=>{if(e.children.length===0&&/^\s*Commercial disclosure:/i.test(e.textContent))e.remove()});
kill();new MutationObserver(kill).observe(document.body,{childList:true,subtree:true});})();
