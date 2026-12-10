/* HIRIKETIYO Explore Services marketplace. Load after surfpartners.js.
   Gigs are real records only: surf partners (site_theme "surfpartners") and service rows in `listings`. */
(()=>{
const page=document.getElementById('services'),box=page&&page.querySelector('.xs .in');if(!box)return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=(n,c)=>(c||'LKR')+' '+n.toLocaleString('en-LK',{maximumFractionDigits:2});
const el=(tag,cls,html)=>{const e=document.createElement(tag);e.className=cls;if(html)e.innerHTML=html;return e};
/* id, name, positions of the existing service cards, partner-type match, browse link */
const C=[['surf','Surfing',[0,1],/surf/,'#surfpartners'],['adv','Adventures & Experiences',[2,11,12],/boat|tour|experience|adventure|photo|fish/,'#do'],
['ride','Transport',[3,4,5,6,7],/transport|tuk|taxi|bike|car|vehicle|driver/,'#transport'],['well','Wellness',[8,9],/yoga|well|spa|fitness|gym|massage/,'#do'],
['food','Food & Dining',[10],/food|dining|restaurant|cafe|cook/,'#stay'],['other','Other Services',[13],/./,'#partner']];

/* 1. one Service Menu button holding every existing service, regrouped */
const cards=[...box.querySelectorAll('.xs-card')],old=[...box.querySelectorAll('.xs-g')];
const bar=el('div','mk-top','<button type="button" class="btn fill" aria-expanded="false" aria-controls="mk-menu">Service Menu</button>');
const menu=el('div','mk-menu');menu.id='mk-menu';menu.hidden=true;
C.forEach(c=>{const g=el('section','',`<h3>${esc(c[1])}</h3>`);c[2].forEach(i=>cards[i]&&g.append(cards[i]));menu.append(g)});
cards.slice(14).forEach(a=>menu.lastChild.append(a));
const btn=bar.firstChild,toggle=o=>{menu.hidden=!o;btn.setAttribute('aria-expanded',o)};
btn.onclick=()=>toggle(menu.hidden);
menu.addEventListener('click',e=>{if(e.target.closest('a'))toggle(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){toggle(false);btn.focus()}});

/* 2. filters, sort, gigs */
const tools=el('div','mk-tools','<div class="mk-chips" role="group" aria-label="Filter by category"></div><label>Sort by <select><option value="lo">Lowest Price</option><option value="top">Highest Rated</option><option value="rev">Most Reviewed</option></select></label>');
const out=el('div','mk-out','<p class="mut">Loading services…</p>');out.setAttribute('aria-live','polite');
old.forEach(g=>g.remove());box.prepend(bar,menu,tools,out);
const chips=tools.firstChild,sel=tools.querySelector('select');
let gigs=[],cat='all',ready=false;
const price=g=>g.price&&g.cur==='LKR'?g.price:Infinity;
const SORT={lo:(a,b)=>price(a)-price(b),top:(a,b)=>b.rating-a.rating||b.count-a.count,rev:(a,b)=>b.count-a.count||b.rating-a.rating};
const card=g=>`<button type="button" class="mk-card" data-k="${esc(g.key)}"><span class="mk-im">${g.img?`<img src="${esc(g.img)}" alt="" loading="lazy" decoding="async">`:''}</span><span class="mk-bd"><b>${esc(g.partner)}</b><span>${esc(g.title)}</span><span class="mk-rt">${g.rating?`<i aria-hidden="true">★</i> ${g.rating.toFixed(1)} <small>(${g.count} review${g.count===1?'':'s'})</small>`:'<small>New, no reviews yet</small>'}</span><span class="mk-pr">${g.price?`<small>From</small> ${esc(money(g.price,g.cur))}`:'Price on request'}</span></span></button>`;
function draw(){
  chips.innerHTML=[['all','All']].concat(C).map(c=>`<button type="button" data-c="${c[0]}" aria-pressed="${c[0]===cat}">${esc(c[1])} <small>${gigs.filter(g=>c[0]==='all'||g.cat===c[0]).length}</small></button>`).join('');
  if(!ready)return;
  const html=C.filter(c=>cat==='all'||c[0]===cat).map(c=>{const r=gigs.filter(g=>g.cat===c[0]).sort(SORT[sel.value]);
    if(!r.length&&cat==='all')return '';
    return `<section class="mk-sec"><div class="mk-h"><h3>${esc(c[1])}</h3><a href="${c[4]}">Browse ${esc(c[1])}</a></div>${r.length?`<div class="mk-grid">${r.map(card).join('')}</div>`:'<p class="mut">No partners listed here yet.</p>'}</section>`}).join('');
  out.innerHTML=html||'<p class="mut">Approved partners will appear here as they join.</p>';
}
chips.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cat=b.dataset.c;draw();chips.querySelector(`[data-c="${cat}"]`).focus()});
sel.onchange=draw;

/* 3. details and booking */
const dlg=el('dialog','mk-dlg');document.body.append(dlg);
out.addEventListener('click',e=>{const b=e.target.closest('[data-k]'),g=b&&gigs.find(x=>x.key===b.dataset.k);if(!g)return;
  if(!g.row){window.hkSurf&&window.hkSurf.open(g.id);return}
  dlg.innerHTML=`${g.img?`<img src="${esc(g.img)}" alt="">`:''}<h3>${esc(g.title)}</h3><p class="mut">${esc(g.partner)}</p><p>${esc(g.row.description)}</p><p><b>${g.price?'From '+esc(money(g.price,g.cur)):'Price on request'}</b></p><p>${g.price&&window.hkCheckout?'<button type="button" class="btn fill" data-book>Book now</button> ':`<a class="btn fill" target="_blank" rel="noopener" href="https://wa.me/94717505506?text=${encodeURIComponent('Hi HIRIKETIYO, I would like to book '+g.title+' ('+g.partner+').')}">Ask on WhatsApp</a> `}<button type="button" class="btn" data-x>Close</button></p>`;
  const bk=dlg.querySelector('[data-book]');if(bk)bk.onclick=()=>{dlg.close();window.hkCheckout(g.row)};
  dlg.showModal()});
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-x],a'))dlg.close()});
addEventListener('hashchange',()=>{dlg.close();toggle(false)});

/* data */
const sb=window.hkSb,num=v=>parseFloat(v)||0;
const surf=v=>((v&&v.items)||[]).filter(x=>x&&x.id&&x.title&&x.show!==false).map(x=>{
  const rv=(x.reviews||[]).filter(r=>r&&r.text&&num(r.rating)>0),p=(x.packages||[]).map(k=>num(k.price)).filter(n=>n>0),cats=x.cats||[];
  const water=!cats.length||cats.some(c=>c!=='boat');
  return {key:'s'+x.id,id:String(x.id),cat:water?'surf':'adv',partner:x.title,title:x.tag||(water?'Surfing':'Boat trips'),img:(x.imgs||[]).find(u=>/^https?:/i.test(u))||'',
    price:p.length?Math.min(...p):0,cur:x.cur||'LKR',rating:Math.min(5,rv.length?rv.reduce((a,r)=>a+Math.max(1,Math.min(5,num(r.rating))),0)/rv.length:num(x.rating)),count:rv.length||Math.round(num(x.rcount))}});
const listing=l=>{const type=((l.partners&&l.partners.type)||'').toLowerCase();
  return {key:'l'+l.id,cat:C.find(c=>c[3].test(type+' '+(type?'':l.title.toLowerCase())))?.[0]||'other',partner:l.partners?.name||'HIRIKETIYO',title:l.title,img:l.image_url||'',price:l.price_cents/100||0,cur:'LKR',rating:0,count:0,row:l}};
draw();
const get=q=>Promise.resolve(q).then(r=>r.data).catch(()=>null);
(sb?Promise.all([get(sb.from('site_theme').select('value').eq('key','surfpartners').maybeSingle()),
  get(sb.from('listings').select('id,title,description,price_cents,image_url,kind,partners(name,type)').eq('kind','service'))]):Promise.resolve([]))
.then(([s,l])=>{gigs=surf(s&&s.value).concat((l||[]).map(listing));ready=true;draw()});
})();
