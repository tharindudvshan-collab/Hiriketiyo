/* HIRIKETIYO Explore Services marketplace. Load after surfpartners.js.
   Gigs are real records only: surf partners (site_theme "surfpartners") and service rows in `listings`. */
(()=>{
const page=document.getElementById('services'),box=page&&page.querySelector('.xs .in');if(!box)return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=(n,c)=>(c||'LKR')+' '+n.toLocaleString('en-LK',{maximumFractionDigits:2});
const el=(tag,cls,html)=>{const e=document.createElement(tag);e.className=cls;if(html)e.innerHTML=html;return e};
/* id, name, partner-type match, browse link */
const C=[['surf','Surfing',/surf/,'#surfpartners'],['adv','Adventures & Experiences',/boat|tour|experience|adventure|photo|fish/,'#do'],
['ride','Transport',/transport|tuk|taxi|bike|car|vehicle|driver/,'#transport'],['well','Wellness',/yoga|well|spa|fitness|gym|massage/,'#do'],
['food','Food & Dining',/food|dining|restaurant|cafe|cook/,'#stay'],['other','Other Services',/./,'#partner']];

const old=[...box.querySelectorAll('.xs-g')];

/* 2. filters, sort, gigs */
const tools=el('div','mk-tools','<div class="mk-chips" role="group" aria-label="Filter by category"></div><input type="search" placeholder="Search services or partners" aria-label="Search services or partners" maxlength="60"><label>Currency <select class="mk-cur"><option>LKR</option><option>USD</option><option>EUR</option><option>GBP</option><option>AUD</option><option>INR</option></select></label><label>Sort by <select class="mk-sort"><option value="lo">Lowest Price</option><option value="top">Highest Rated</option><option value="rev">Most Reviewed</option></select></label>');
const out=el('div','mk-out','<p class="mut">Loading services…</p>');out.setAttribute('aria-live','polite');
old.forEach(g=>g.remove());box.prepend(tools,out);
const chips=tools.firstChild,sel=tools.querySelector('.mk-sort'),cs=tools.querySelector('.mk-cur'),q=tools.querySelector('input');
let gigs=[],cat='all',ready=false;
let rates=null,asked=false;
const price=g=>!g.price?Infinity:g.cur==='LKR'?g.price:rates&&rates[g.cur]?g.price/rates[g.cur]:Infinity;
/* provider's own price, or an approximate conversion in the visitor's currency */
const show=g=>{const c=cs.value;if(c===g.cur||!rates||!rates[c]||price(g)===Infinity)return money(g.price,g.cur);return '≈ '+money(Math.round(price(g)*rates[c]*100)/100,c)};
function loadRates(){if(asked||cs.value==='LKR')return;asked=true;fetch('https://open.er-api.com/v6/latest/LKR').then(r=>r.json()).then(d=>{if(d.result!=='success')throw 0;rates=d.rates;draw()}).catch(()=>{asked=false;note.textContent='Currency conversion is unavailable right now. Prices are shown as the provider lists them.'})}
const cmp=(x,y)=>x===y?0:x-y,SORT={lo:(a,b)=>cmp(price(a),price(b)),top:(a,b)=>b.rating-a.rating||b.count-a.count,rev:(a,b)=>b.count-a.count||b.rating-a.rating};
const card=g=>`<button type="button" class="mk-card" data-k="${esc(g.key)}"><span class="mk-im">${g.img?`<img src="${esc(g.img)}" alt="" loading="lazy" decoding="async">`:''}</span><span class="mk-bd"><b>${esc(g.partner)}</b><span>${esc(g.title)}</span><span class="mk-rt">${g.rating?`<i aria-hidden="true">★</i> ${g.rating.toFixed(1)} <small>(${g.count} review${g.count===1?'':'s'})</small>`:'<small>New, no reviews yet</small>'}</span><span class="mk-pr">${g.price?`<small>From</small> ${esc(show(g))}`:'Price on request'}</span></span></button>`;
function draw(){
  chips.innerHTML=[['all','All']].concat(C).map(c=>`<button type="button" data-c="${c[0]}" aria-pressed="${c[0]===cat}">${esc(c[1])} <small>${gigs.filter(g=>c[0]==='all'||g.cat===c[0]).length}</small></button>`).join('');
  if(!ready)return;
  const html=C.filter(c=>cat==='all'||c[0]===cat).map(c=>{const k=q.value.trim().toLowerCase(),r=gigs.filter(g=>g.cat===c[0]&&(!k||(g.partner+' '+g.title+' '+c[1]).toLowerCase().includes(k))).sort(SORT[sel.value]);
    if(k&&!r.length)return '';
    return `<section class="mk-sec"><div class="mk-h"><h3>${esc(c[1])}</h3><a href="${c[3]}">Browse ${esc(c[1])}</a></div>${r.length?`<div class="mk-grid">${r.map(card).join('')}</div>`:'<p class="mut">No partners listed here yet.</p>'}</section>`}).join('');
  out.innerHTML=html||'<p class="mut">Nothing matches that search. Try another word or category.</p>';
}
chips.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cat=b.dataset.c;draw();chips.querySelector(`[data-c="${cat}"]`).focus()});
sel.onchange=draw;q.oninput=draw;
try{const v=localStorage.getItem('hk_cur');if(v)cs.value=v}catch(e){}
cs.onchange=()=>{try{localStorage.setItem('hk_cur',cs.value)}catch(e){}note.textContent='';draw();loadRates()};

/* help for visitors from abroad */
const note=el('p','mut mk-note');note.setAttribute('role','status');
const qa=[['Is my booking confirmed straight away?','A booking request is confirmed only when the provider replies. They check availability first.'],
['Which currency will I pay in?','Converted prices are estimates to help you compare. Check the currency and total at checkout or with the provider before paying. Your bank may add its own charges.'],
['Are there extra fees?','Online checkout shows any service fee before you pay. For requests, agree the full price with the provider.'],
['Can I book before I arrive in Sri Lanka?','Yes. Send a request with your travel date and include your country code with your WhatsApp number.']];
const info=el('div','mk-info',`<h3>How booking works</h3><ol class="mk-steps"><li><b>Choose</b><span>Compare partners, prices and reviews.</span></li><li><b>Request or book</b><span>Pick your date and send your details.</span></li><li><b>Get confirmation</b><span>Check the details with your provider before you travel.</span></li></ol><h3>Questions from travellers</h3>${qa.map(x=>`<details><summary>${x[0]}</summary><p>${x[1]}</p></details>`).join('')}<p class="c"><a class="btn fill" target="_blank" rel="noopener" href="https://wa.me/94717505506?text=Hi%20HIRIKETIYO%2C%20I%20need%20help%20with%20a%20local%20service.">Ask us on WhatsApp</a></p><p class="mut mk-attr"><a href="https://www.exchangerate-api.com" target="_blank" rel="noopener">Rates By Exchange Rate API</a></p>`);
out.after(note,info);loadRates();

/* 3. details and booking */
const dlg=el('dialog','mk-dlg');document.body.append(dlg);
out.addEventListener('click',e=>{const b=e.target.closest('[data-k]'),g=b&&gigs.find(x=>x.key===b.dataset.k);if(!g)return;
  if(!g.row){window.hkSurf&&window.hkSurf.open(g.id);return}
  dlg.innerHTML=`${g.img?`<img src="${esc(g.img)}" alt="">`:''}<h3>${esc(g.title)}</h3><p class="mut">${esc(g.partner)}</p><p>${esc(g.row.description)}</p><p><b>${g.price?'From '+esc(show(g)):'Price on request'}</b></p><p>${g.price&&window.hkCheckout?'<button type="button" class="btn fill" data-book>Book now</button> ':`<a class="btn fill" target="_blank" rel="noopener" href="https://wa.me/94717505506?text=${encodeURIComponent('Hi HIRIKETIYO, I would like to book '+g.title+' ('+g.partner+').')}">Ask on WhatsApp</a> `}<button type="button" class="btn" data-x>Close</button></p>`;
  const bk=dlg.querySelector('[data-book]');if(bk)bk.onclick=()=>{dlg.close();window.hkCheckout(g.row)};
  dlg.showModal()});
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-x],a'))dlg.close()});
addEventListener('hashchange',()=>{dlg.close()});

/* data */
const sb=window.hkSb,num=v=>parseFloat(v)||0;
const surf=v=>((v&&v.items)||[]).filter(x=>x&&x.id&&x.title&&x.show!==false).map(x=>{
  const rv=(x.reviews||[]).filter(r=>r&&r.text&&num(r.rating)>0),p=(x.packages||[]).map(k=>num(k.price)).filter(n=>n>0),cats=x.cats||[];
  const water=!cats.length||cats.some(c=>c!=='boat');
  return {key:'s'+x.id,id:String(x.id),cat:water?'surf':'adv',partner:x.title,title:x.tag||(water?'Surfing':'Boat trips'),img:(x.imgs||[]).find(u=>/^https?:/i.test(u))||'',
    price:p.length?Math.min(...p):0,cur:x.cur||'LKR',rating:Math.min(5,rv.length?rv.reduce((a,r)=>a+Math.max(1,Math.min(5,num(r.rating))),0)/rv.length:num(x.rating)),count:rv.length||Math.round(num(x.rcount))}});
const listing=l=>{const type=((l.partners&&l.partners.type)||'').toLowerCase();
  return {key:'l'+l.id,cat:C.find(c=>c[2].test(type+' '+(type?'':l.title.toLowerCase())))?.[0]||'other',partner:l.partners?.name||'HIRIKETIYO',title:l.title,img:l.image_url||'',price:l.price_cents/100||0,cur:'LKR',rating:0,count:0,row:l}};
draw();
const get=q=>Promise.resolve(q).then(r=>r.data).catch(()=>null);
(sb?Promise.all([get(sb.from('site_theme').select('value').eq('key','surfpartners').maybeSingle()),
  get(sb.from('listings').select('id,title,description,price_cents,image_url,kind,partners(name,type)').eq('kind','service'))]):Promise.resolve([]))
.then(([s,l])=>{gigs=surf(s&&s.value).concat((l||[]).map(listing));ready=true;draw()});
})();
