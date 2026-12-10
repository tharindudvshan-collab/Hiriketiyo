/* HIRIKETIYO shop toolbar: category menu, dropdown filters, mobile drawer, search suggestions, sorting, active tags.
   Reads everything from the product list shop.js already loads (Admin Studio, partner and database products), so categories,
   colours, sizes, brands, prices and stock always match the Admin Panel. shop.js calls init() once and apply()/after() on every render. */
(()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LK=c=>'LKR '+Math.round(c/100).toLocaleString('en-LK');
const S={q:'',cat:'',min:'',max:'',colors:new Set,sizes:new Set,avail:new Set,brands:new Set,gens:new Set,sort:'feat'};
const AV={in:'In stock',order:'Made to order',out:'Sold out'},GL={women:'Women',men:'Men'},SO=['XXS','XS','S','M','L','XL','XXL','XXXL'];
const SORTS=[['feat','Featured'],['new','Newest'],['best','Best selling'],['lo','Price: low to high'],['hi','Price: high to low']];
let all=[],root,view,F={},roots=[],tmr,sgI=-1;
const cats=p=>p.cats||[p.cat];
const cnt=n=>all.filter(p=>cats(p).includes(n)).length;

/* ---------- filtering + sorting ---------- */
const byFeat=(a,b)=>(b.featured?1:0)-(a.featured?1:0)||a.i-b.i;
const price0=(p,d)=>p.price_cents>0?p.price_cents:d;
const SRT={feat:byFeat,new:(a,b)=>(b.created||0)-(a.created||0)||a.i-b.i,best:(a,b)=>(b.sold||0)-(a.sold||0)||byFeat(a,b),
  lo:(a,b)=>price0(a,1e12)-price0(b,1e12),hi:(a,b)=>price0(b,-1)-price0(a,-1)};
function apply(list){
  const k=S.q.trim().toLowerCase().split(/\s+/).filter(Boolean),pf=S.min!==''||S.max!=='',mn=(+S.min||0)*100,mx=S.max===''?Infinity:+S.max*100;
  const onlyIn=S.avail.size===1&&S.avail.has('in');
  const r=list.filter(p=>{
    if(S.cat&&!cats(p).includes(S.cat))return false;
    if(k.length){const t=(p.title+' '+p.description+' '+p.by+' '+cats(p).join(' ')+' '+(p.colors||[]).map(c=>c.n).join(' ')).toLowerCase();if(!k.every(w=>t.includes(w)))return false}
    if(pf&&!(p.price_cents>0&&p.price_cents>=mn&&p.price_cents<=mx))return false;
    if(S.brands.size&&!S.brands.has(p.by))return false;
    if(S.avail.size&&!S.avail.has(p.status))return false;
    if(S.gens.size&&!(S.gens.has(p.gender)||p.gender==='unisex'))return false;
    if(S.colors.size||S.sizes.size){
      if(p.vs&&p.vs.length){if(!p.vs.some(v=>(!S.colors.size||S.colors.has(v.color.toLowerCase()))&&(!S.sizes.size||S.sizes.has(v.size.toLowerCase()))&&(!onlyIn||v.stock>0)))return false}
      else{if(S.colors.size&&!(p.colors||[]).some(c=>S.colors.has(c.n.toLowerCase())))return false;
        if(S.sizes.size&&!(p.sizes||[]).some(z=>S.sizes.has(z.toLowerCase())))return false}}
    return true});
  return r.sort(SRT[S.sort]||byFeat);
}

/* ---------- markup ---------- */
function facets(){
  const m=(map,k,v)=>{const o=map.get(k)||Object.assign({c:0},v);o.c++;map.set(k,o)};
  F={colors:new Map,sizes:new Map,brands:new Map,avail:new Map,gens:new Map,lo:Infinity,hi:0};
  all.forEach(p=>{(p.colors||[]).forEach(c=>m(F.colors,c.n.toLowerCase(),{n:c.n,hx:c.hx}));(p.sizes||[]).forEach(z=>m(F.sizes,z.toLowerCase(),{n:z}));
    m(F.brands,p.by,{n:p.by});m(F.avail,p.status,{n:AV[p.status]||p.status});if(GL[p.gender])m(F.gens,p.gender,{n:GL[p.gender]});
    if(p.price_cents>0){F.lo=Math.min(F.lo,p.price_cents);F.hi=Math.max(F.hi,p.price_cents)}});
  const ix=n=>{const i=SO.indexOf(n.toUpperCase());return i<0?99:i};
  F.sizeList=[...F.sizes].sort((a,b)=>ix(a[1].n)-ix(b[1].n)||a[1].n.localeCompare(b[1].n,undefined,{numeric:true}));
  roots=(window.hkTree||[]).map(r=>({n:r.n,k:r.k.slice()}));
  (window.hkCats||[]).concat(all.flatMap(cats)).filter(Boolean).forEach(n=>{if(!roots.some(r=>r.n===n||r.k.includes(n)))roots.push({n,k:[]})});
  roots=roots.filter(r=>cnt(r.n)>0);roots.forEach(r=>r.k=r.k.filter(n=>cnt(n)>0));
}
const chk=(f,v,label,extra)=>`<label class="sn-o"><input type="checkbox" data-f="${f}" data-v="${esc(v)}">${extra||''}<span>${esc(label)}</span></label>`;
const BODY={
  price:()=>`<div class="sn-pr"><label>Min (LKR)<input type="number" min="0" inputmode="numeric" data-f="min" placeholder="${Math.floor(F.lo/100)}"></label><label>Max (LKR)<input type="number" min="0" inputmode="numeric" data-f="max" placeholder="${Math.ceil(F.hi/100)}"></label></div>`,
  color:()=>`<div class="sn-gr">${[...F.colors].map(([k,c])=>chk('colors',k,c.n,`<i class="sn-dot" style="--c:${esc(c.hx||'#cfcfcf')}"></i>`)).join('')}</div>`,
  size:()=>`<div class="sn-gr sn-sz">${F.sizeList.map(([k,z])=>chk('sizes',k,z.n)).join('')}</div>`,
  avail:()=>[...F.avail].map(([k,a])=>chk('avail',k,a.n)).join(''),
  brand:()=>[...F.brands].map(([k,b])=>chk('brands',k,b.n)).join(''),
  gen:()=>[...F.gens].map(([k,g])=>chk('gens',k,g.n)).join('')};
function secs(){return[['gen','Collection',F.gens.size>0],['price','Price',F.hi>0],['color','Colour',F.colors.size>0],['size','Size',F.sizes.size>0],['avail','Availability',F.avail.size>1||(F.avail.size===1&&!F.avail.has('in'))],['brand','Brand',F.brands.size>1]].filter(s=>s[2])}
const catBtn=(n,c,cls)=>`<button type="button" class="${cls}" data-cat="${esc(n)}">${esc(n)} <small>${c}</small></button>`;
function build(app,bar){
  const ss=secs();
  root=document.createElement('div');root.className='sn';
  root.innerHTML=
   (roots.length?`<nav class="sn-cats" aria-label="Shop categories"><button type="button" class="sn-cb" data-cat="" aria-pressed="true">All</button>`+
     roots.map(r=>r.k.length?`<div class="sn-cw"><button type="button" class="sn-cb" data-cat="${esc(r.n)}" data-m="1" aria-haspopup="true" aria-expanded="false">${esc(r.n)} <span aria-hidden="true">\u25BE</span></button><div class="sn-pop sn-cm" hidden>`+
       catBtn(r.n,cnt(r.n),'sn-ci')+r.k.map(n=>catBtn(n,cnt(n),'sn-ci')).join('')+`</div></div>`:`<button type="button" class="sn-cb" data-cat="${esc(r.n)}" aria-pressed="false">${esc(r.n)}</button>`).join('')+`</nav>`:'')+
   `<div class="sn-row"><div class="sn-s"><input type="search" id="sn-q" placeholder="Search products" aria-label="Search products" maxlength="60" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="sn-sg" aria-autocomplete="list"><ul class="sn-sg" id="sn-sg" role="listbox" hidden></ul></div>`+
   ss.map(s=>`<div class="sn-dd sn-dsk"><button type="button" class="sn-b" data-dd="${s[0]}" aria-expanded="false">${s[1]} <span aria-hidden="true">\u25BE</span></button><div class="sn-pop" hidden><fieldset><legend>${s[1]}</legend>${BODY[s[0]]()}</fieldset></div></div>`).join('')+
   `<button type="button" class="sn-b sn-fb" data-open="1">Filters <span class="sn-bg" id="sn-bg" hidden></span></button>`+
   `<label class="sn-so"><span class="sr">Sort products</span><select id="sn-so" aria-label="Sort products">${SORTS.map(s=>`<option value="${s[0]}">${s[1]}</option>`).join('')}</select></label><span class="shop-n" id="sn-c" aria-live="polite"></span></div>`+
   `<div class="sn-tags" id="sn-t" hidden></div>`+
   `<div class="sn-ov" hidden></div><aside class="sn-dr" id="sn-dr" aria-label="Filters" aria-hidden="true"><div class="sn-dh"><b>Filters</b><button type="button" class="sn-x" data-close="1" aria-label="Close filters">\u2715</button></div><div class="sn-db">`+
   (roots.length?`<details class="sn-ac" open><summary>Categories</summary><div class="sn-cl">${catBtn('',all.length,'sn-ci')}`.replace('data-cat=""><','data-cat="">All <')+
     roots.map(r=>catBtn(r.n,cnt(r.n),'sn-ci')+r.k.map(n=>catBtn(n,cnt(n),'sn-ci sn-sub')).join('')).join('')+`</div></details>`:'')+
   ss.map(s=>`<details class="sn-ac"><summary>${s[1]}</summary>${BODY[s[0]]()}</details>`).join('')+
   `</div><div class="sn-df"><button type="button" class="sn-b" data-clear="1">Clear all</button><button type="button" class="sn-b sn-go" data-close="1" id="sn-go">Show products</button></div></aside>`;
  bar.before(root);
}

/* ---------- state sync ---------- */
const SETS={colors:S.colors,sizes:S.sizes,avail:S.avail,brands:S.brands,gens:S.gens};
function tags(){
  const t=[];if(S.q.trim())t.push(['q','','Search: '+S.q.trim()]);if(S.cat)t.push(['cat','',S.cat]);
  if(S.min!==''||S.max!=='')t.push(['price','','Price '+(S.min!==''?LK(+S.min*100):'any')+' \u2013 '+(S.max!==''?LK(+S.max*100):'any')]);
  S.gens.forEach(v=>t.push(['gens',v,GL[v]]));S.colors.forEach(v=>t.push(['colors',v,(F.colors.get(v)||{}).n||v]));S.sizes.forEach(v=>t.push(['sizes',v,'Size '+((F.sizes.get(v)||{}).n||v)]));
  S.avail.forEach(v=>t.push(['avail',v,AV[v]||v]));S.brands.forEach(v=>t.push(['brands',v,v]));return t}
function sync(){
  root.querySelectorAll('[data-f]').forEach(i=>{const f=i.dataset.f;if(SETS[f])i.checked=SETS[f].has(i.dataset.v);else if(i!==document.activeElement)i.value=S[f]});
  root.querySelectorAll('[data-cat]').forEach(b=>{const on=b.dataset.cat===S.cat||(b.dataset.m&&(roots.find(r=>r.n===b.dataset.cat)||{k:[]}).k.includes(S.cat));b.setAttribute('aria-pressed',on);if(b.classList.contains('sn-ci'))b.classList.toggle('on',b.dataset.cat===S.cat)});
  root.querySelector('.sn-cats>.sn-cb[data-cat=""]')&&root.querySelector('.sn-cats>.sn-cb[data-cat=""]').setAttribute('aria-pressed',!S.cat);
  root.querySelector('#sn-so').value=S.sort;
  const t=tags(),el=root.querySelector('#sn-t'),n=t.filter(x=>x[0]!=='q').length;
  el.hidden=!t.length;el.innerHTML=t.length?t.map(x=>`<button type="button" class="sn-tg" data-rm="${x[0]}" data-v="${esc(x[1])}" aria-label="Remove filter ${esc(x[2])}">${esc(x[2])} <span aria-hidden="true">\u2715</span></button>`).join('')+'<button type="button" class="sn-cl2" data-clear="1">Clear all</button>':'';
  const bg=root.querySelector('#sn-bg');bg.hidden=!n;bg.textContent=n;
  root.querySelectorAll('.sn-dd [data-dd]').forEach(b=>{const k={price:['min','max'],color:['colors'],size:['sizes'],avail:['avail'],brand:['brands'],gen:['gens']}[b.dataset.dd];
    b.classList.toggle('act',k.some(f=>SETS[f]?SETS[f].size:S[f]!==''))});
}
function go(){sync();view()}
function clear(){S.q='';S.cat='';S.min=S.max='';Object.values(SETS).forEach(s=>s.clear());root.querySelector('#sn-q').value='';go()}

/* ---------- search suggestions ---------- */
function suggest(){
  const q=S.q.trim().toLowerCase(),ul=root.querySelector('#sn-sg'),inp=root.querySelector('#sn-q');sgI=-1;
  if(q.length<2){ul.hidden=true;inp.setAttribute('aria-expanded','false');return}
  const w=q.split(/\s+/),hit=all.filter(p=>w.every(x=>(p.title+' '+p.by+' '+cats(p).join(' ')).toLowerCase().includes(x))).slice(0,5);
  const cs=[...new Set(roots.flatMap(r=>[r.n].concat(r.k)))].filter(n=>n.toLowerCase().includes(q)).slice(0,3);
  const bs=[...F.brands.values()].filter(b=>b.n.toLowerCase().includes(q)&&b.n!=='HIRIKETIYO').slice(0,2);
  const li=hit.map(p=>`<li role="option" data-k="p" data-v="${esc(p.id)}">${p.image_url?`<img src="${esc(p.image_url)}" alt="" loading="lazy">`:'<i></i>'}<span>${esc(p.title)}<small>${esc(cats(p)[0]||p.by)}</small></span><b>${p.price_cents>0?LK(p.price_cents):''}</b></li>`)
    .concat(cs.map(n=>`<li role="option" data-k="c" data-v="${esc(n)}"><i></i><span>${esc(n)}<small>Category</small></span></li>`),bs.map(b=>`<li role="option" data-k="b" data-v="${esc(b.n)}"><i></i><span>${esc(b.n)}<small>Brand</small></span></li>`));
  ul.innerHTML=li.length?li.join(''):'<li class="sn-no" role="presentation">No suggestions. Press Enter to search.</li>';ul.hidden=false;inp.setAttribute('aria-expanded','true');
}
function pick(li){const k=li.dataset.k,v=li.dataset.v,ul=root.querySelector('#sn-sg');ul.hidden=true;root.querySelector('#sn-q').setAttribute('aria-expanded','false');
  if(k==='p'){window.hkShop&&window.hkShop.open(v)}else{S.q='';root.querySelector('#sn-q').value='';if(k==='c')S.cat=v;else{S.brands.clear();S.brands.add(v)}go()}}

/* ---------- drawer + dropdowns ---------- */
const dr=()=>root.querySelector('#sn-dr'),ov=()=>root.querySelector('.sn-ov');
function drawer(o){dr().classList.toggle('open',o);dr().setAttribute('aria-hidden',!o);ov().hidden=!o;document.documentElement.style.overflow=o?'hidden':'';if(o)dr().querySelector('.sn-x').focus();else root.querySelector('.sn-fb').focus()}
function closePops(except){root.querySelectorAll('.sn-pop:not([hidden])').forEach(p=>{if(p===except)return;p.hidden=true;const b=p.previousElementSibling;b&&b.setAttribute('aria-expanded','false')})}
function togglePop(b){const p=b.nextElementSibling,o=p.hidden;closePops(p);p.hidden=!o;b.setAttribute('aria-expanded',o)}

function wire(){
  root.addEventListener('click',e=>{const t=e.target;
    let b;
    if(b=t.closest('[data-dd]')){togglePop(b);return}
    if(b=t.closest('[data-cat]')){
      if(b.dataset.m&&b.getAttribute('aria-haspopup')){const same=S.cat===b.dataset.cat;if(matchMedia('(hover:none)').matches||e.detail===0){togglePop(b);return}if(!same){S.cat=b.dataset.cat;closePops();go();return}togglePop(b);return}
      S.cat=b.dataset.cat;closePops();go();if(b.closest('.sn-dr')&&matchMedia('(min-width:901px)').matches)drawer(false);return}
    if(t.closest('[data-open]')){drawer(true);return}
    if(t.closest('[data-close]')){drawer(false);return}
    if(t.closest('[data-clear]')){clear();return}
    if(b=t.closest('[data-rm]')){const f=b.dataset.rm,v=b.dataset.v;if(f==='q'){S.q='';root.querySelector('#sn-q').value=''}else if(f==='cat')S.cat='';else if(f==='price')S.min=S.max='';else SETS[f].delete(v);go();return}
    if(b=t.closest('#sn-sg li[data-k]')){pick(b);return}
    if(t.closest('.sn-ov'))drawer(false)});
  root.addEventListener('change',e=>{const i=e.target;
    if(i.id==='sn-so'){S.sort=i.value;go();return}
    const f=i.dataset.f;if(f&&SETS[f]){i.checked?SETS[f].add(i.dataset.v):SETS[f].delete(i.dataset.v);go()}});
  root.addEventListener('input',e=>{const i=e.target;
    if(i.id==='sn-q'){S.q=i.value;suggest();clearTimeout(tmr);tmr=setTimeout(go,90)}
    else if(i.dataset.f==='min'||i.dataset.f==='max'){S[i.dataset.f]=i.value.replace(/[^\d]/g,'');clearTimeout(tmr);tmr=setTimeout(go,200)}});
  root.addEventListener('keydown',e=>{
    if(e.target.id==='sn-q'){const ul=root.querySelector('#sn-sg'),o=[...ul.querySelectorAll('li[data-k]')];
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(!o.length)return;e.preventDefault();sgI=(sgI+(e.key==='ArrowDown'?1:-1)+o.length)%o.length;o.forEach((x,i)=>x.classList.toggle('on',i===sgI));e.target.setAttribute('aria-activedescendant','')}
      else if(e.key==='Enter'){e.preventDefault();if(sgI>=0&&o[sgI])pick(o[sgI]);else{ul.hidden=true;go()}}
      else if(e.key==='Escape'){ul.hidden=true}}
    if(e.key==='Escape'){if(dr().classList.contains('open'))drawer(false);closePops()}});
  document.addEventListener('click',e=>{if(!root.contains(e.target)){closePops();root.querySelector('#sn-sg').hidden=true}});
  root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget)){closePops();root.querySelector('#sn-sg').hidden=true}});
  root.addEventListener('mouseover',e=>{if(!matchMedia('(hover:hover)').matches)return;const w=e.target.closest('.sn-cw');if(w){const b=w.firstElementChild;if(b.getAttribute('aria-expanded')==='false')togglePop(b)}});
  root.addEventListener('mouseleave',()=>{if(matchMedia('(hover:hover)').matches)closePops()});
}

window.hkShopNav={on:false,apply,
  init(app,bar,items,render){all=items;view=render;facets();build(app,bar);bar.classList.add('nav-off');wire();this.on=true;sync()},
  after(r,total){const c=root.querySelector('#sn-c'),n=r.length,f=tags().length>0;c.textContent=n+(n===1?' product':' products')+(f&&total!==n?' of '+total:'');
    root.querySelector('#sn-go').textContent='Show '+n+(n===1?' product':' products')}};
})();
