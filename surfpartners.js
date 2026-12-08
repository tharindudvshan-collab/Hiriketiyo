/* HIRIKETIYO Surf Partners page (#surfpartners). Loads after data.js.
   Partners are added in Admin Studio > Surf partners (saved in Supabase `site_theme`, key "surfpartners").
   Only partners with "Show on the website" ticked appear. Nothing is invented: every field is optional and hidden when empty.
   Ratings come from the reviews the admin adds (average of them); with no reviews the manual rating is used.
   Booking is a REQUEST flow (never auto-confirmed): saved through submit_enquiry('booking_request') or sent on WhatsApp. */
(()=>{
const root=document.getElementById('surfpartners');const app=document.getElementById('sf-app');if(!root||!app)return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const WA_DEFAULT='94717505506';
const num=v=>{v=parseFloat(v);return isFinite(v)?v:0};
const HEADRE=/^(what (people|guests|visitors) say|highlights?|key highlights|guest (feedback|reviews?)|reviews?|summary|overview|facilities|amenities|features|about)\s*:?$/i;
const SRCRE=/\s*[-–—|]\s*(google hotels?|google|airbnb|booking\.com|agoda|tripadvisor|expedia)\s*$/i;
const tidy=a=>{const seen=new Set();return a.map(x=>String(x).replace(/^(?:\s*(?:[-–—•*·▪●]+|\d+[.)])\s*)+/,'').replace(/\s+/g,' ').replace(SRCRE,'').trim())
  .filter(x=>x&&!HEADRE.test(x)&&!/:$/.test(x)).map(x=>{if(x.length<=130)return x;const s=x.slice(0,130).match(/^(.{30,}?[.!?])(\s|$)/);if(s)return s[1];return x.slice(0,127).replace(/\s+\S*$/,'')+'\u2026'})
  .filter(x=>{const k=x.toLowerCase();if(seen.has(k))return false;seen.add(k);return true})};
const lines=v=>tidy(Array.isArray(v)?v.map(x=>String(x).trim()).filter(Boolean):String(v||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean));
const okUrl=u=>typeof u==='string'&&/^https?:\/\//i.test(u);
const money=(n,c)=>n>0?(c||'LKR')+' '+n.toLocaleString('en-LK',{maximumFractionDigits:n%1?2:0}):'';
const UNIT={person:'per person',group:'per group',session:'per session',day:'per day',hour:'per hour'};
const STATUS={open:['Open for bookings','ok'],limited:['Limited spots','warn'],full:['Fully booked','no'],closed:['Closed for the season','no']};
const stars=r=>`<span class="sf-st" role="img" aria-label="${r.toFixed(1)} out of 5" style="--r:${(r/5*100).toFixed(1)}%"></span>`;
const PIN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
const WAVE='<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M24 5c6 8 6 30 0 38-6-8-6-30 0-38z"/><path d="M24 11v26"/></svg>';

/* Categories: a partner can list in one or more. Partners saved before categories existed count as surf lessons. */
const CATS={
 lessons:{label:'Surf Lessons',hash:'surf-lessons',ph:'Search by school, place or language',noun:['surf school','surf schools'],lvl:true,
  h:'Surf Lessons',p:'Local surf schools and instructors on the bay. Compare lessons, packages, prices and guest reviews, then send a booking request.',
  none:'No surf schools match your search. Clear a filter to see more.',empty:'Surf lessons will appear here as schools join. Check back soon, or become a partner.',
  act:'book a surf lesson with',head:'Surf lesson',date:'Date',guests:'Guests'},
 rentals:{label:'Surfboard Rentals',hash:'surf-rentals',ph:'Search by shop, place or board type',noun:['rental shop','rental shops'],lvl:false,
  h:'Surfboard Rentals',p:'Hire a board by the hour, day or week from local shops on the bay. Compare boards, prices and what is included, then send a request.',
  none:'No rental shops match your search. Clear a filter to see more.',empty:'Surfboard rentals will appear here as shops join. Check back soon, or become a partner.',
  act:'rent a surfboard from',head:'Board rental',date:'Pick-up date',guests:'Number of boards'},
 boat:{label:'Boat Trips & Adventures',hash:'boat-trips',ph:'Search by operator, trip or place',noun:['operator','operators'],lvl:false,
  h:'Boat Trips & Adventures',p:'Fishing trips, snorkelling and coast cruises with local operators. Compare trips, durations and prices, then send a booking request.',
  none:'No trips match your search. Clear a filter to see more.',empty:'Boat trips and adventures will appear here as operators join. Check back soon, or become a partner.',
  act:'book a boat trip or adventure with',head:'Boat trip',date:'Date',guests:'Guests'}};
const CATIDS=Object.keys(CATS),HASHCAT={'surf-lessons':'lessons','surf-rentals':'rentals','boat-trips':'boat'};
const catOf=(p,k)=>k.cat||p.cats[0];
const ph=root.querySelector('.ph'),phH=ph&&ph.querySelector('h1'),phP=ph&&ph.querySelector('p'),H0=phH?phH.textContent:'',P0=phP?phP.textContent:'';
const T0=document.title;
let items=[],f={q:'',lv:'',ty:'',sort:'top',cat:''};

function norm(x){
  const revs=(Array.isArray(x.reviews)?x.reviews:[]).filter(r=>r&&r.text&&num(r.rating)>0)
    .map(r=>({n:String(r.name||'Guest'),c:String(r.country||''),r:Math.min(5,Math.max(1,num(r.rating))),t:String(r.text),d:String(r.date||''),v:!!r.verified}));
  const pk=(Array.isArray(x.packages)?x.packages:[]).filter(p=>p&&p.name).map(p=>({id:String(p.id||p.name),n:String(p.name),d:String(p.desc||''),dur:String(p.duration||''),
    price:num(p.price),unit:UNIT[p.unit]?p.unit:'person',grp:String(p.group||''),lv:String(p.level||''),ty:String(p.type||''),cat:CATS[p.cat]?p.cat:'',inc:lines(p.inc)}));
  const avg=revs.length?revs.reduce((a,r)=>a+r.r,0)/revs.length:num(x.rating),cnt=revs.length||Math.round(num(x.rcount));
  const prices=pk.map(p=>p.price).filter(p=>p>0);
  const b=x.booking||{};
  const cats=(Array.isArray(x.cats)?x.cats:[]).filter(c=>CATS[c]);
  return {cats:cats.length?cats:['lessons'],id:String(x.id),name:String(x.title||''),tag:String(x.tag||''),desc:String(x.desc||''),team:String(x.team||''),years:String(x.years||''),
    langs:String(x.langs||''),certs:String(x.certs||''),safety:String(x.safety||''),loc:String(x.loc||''),map:okUrl(x.map)?x.map:'',
    status:STATUS[x.status]?x.status:'open',badge:String(x.badge||''),feat:!!x.feat,logo:okUrl(x.logo)?x.logo:'',imgs:(x.imgs||[]).filter(okUrl).slice(0,5),
    lv:Array.isArray(x.levels)?x.levels:[],ty:Array.isArray(x.types)?x.types:[],gmax:String(x.gmax||''),minage:String(x.minage||''),
    equip:lines(x.equip),inc:lines(x.inc),exc:lines(x.exc),bring:lines(x.bring),pk,revs,
    rating:avg>0?Math.min(5,avg):0,rcount:cnt,from:prices.length?Math.min(...prices):0,cur:String(x.cur||'LKR'),
    how:String(b.how||''),hours:String(b.hours||''),slots:lines(b.slots),notice:String(b.notice||''),deposit:String(b.deposit||''),cancel:String(b.cancel||''),
    pay:Array.isArray(b.pay)?b.pay:[],paynote:String(b.paynote||''),wa:String(b.wa||'').replace(/\D/g,''),phone:String(b.phone||''),email:String(b.email||'')};
}

/* ---------- list ---------- */
const bar=document.createElement('div');bar.className='sf-bar';bar.hidden=true;
bar.innerHTML='<input type="search" id="sf-q" placeholder="Search by name, place or language" aria-label="Search surf partners" maxlength="60" autocomplete="off">'+
 '<select id="sf-ty" aria-label="Lesson type"><option value="">Any lesson type</option></select>'+
 '<select id="sf-s" aria-label="Sort"><option value="top">Top rated</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option><option value="az">Name: A to Z</option></select>';
const cats=document.createElement('div');cats.className='sf-cats';cats.hidden=true;cats.setAttribute('role','group');cats.setAttribute('aria-label','Service category');
const chips=document.createElement('div');chips.className='sf-chips';chips.hidden=true;chips.setAttribute('role','group');chips.setAttribute('aria-label','Skill level');
const count=document.createElement('p');count.className='sf-count';count.setAttribute('aria-live','polite');count.hidden=true;
const list=document.createElement('div');list.className='sf-list';
const none=document.createElement('div');none.className='sf-none';none.hidden=true;
const noneTxt=document.createElement('p');noneTxt.className='mut';noneTxt.textContent='No surf partners match your search. Clear a filter to see more.';
const noneBtn=document.createElement('button');noneBtn.type='button';noneBtn.className='btn';noneBtn.textContent='Clear filters';none.append(noneTxt,noneBtn);
app.append(cats,bar,chips,count,list,none);
const emptyBox=app.querySelector('.sf-empty');
/* while partners load: skeleton cards instead of a flash of the empty message */
if(emptyBox)emptyBox.hidden=true;
const skel=document.createElement('div');skel.className='sf-skel';skel.setAttribute('aria-hidden','true');skel.innerHTML='<i></i><i></i><i></i>';app.prepend(skel);

const fp=p=>(f.cat?p.pk.filter(k=>catOf(p,k)===f.cat):p.pk).map(k=>k.price).filter(v=>v>0).reduce((a,v)=>a?Math.min(a,v):v,0);
function card(p){
  const st=STATUS[p.status],fromP=fp(p);
  const all=(f.cat?[]:p.cats.map(c=>CATS[c].label)).concat(f.cat&&!CATS[f.cat].lvl?[]:p.lv,p.ty),tg=all.slice(0,3),more=all.length-tg.length;
  const off=p.status==='closed'||p.status==='full';
  return `<article class="sf-card${p.feat?' feat':''}" data-id="${esc(p.id)}"><div class="sf-ph">${p.imgs[0]?`<img src="${esc(p.imgs[0])}" alt="${esc(p.name)}" loading="lazy" decoding="async">`:WAVE}`+
   `${p.feat?'<span class="sf-fl">Featured</span>':''}${p.badge?`<span class="sf-bd">${esc(p.badge)}</span>`:''}</div>`+
   `<div class="sf-bo"><header class="sf-hd">${p.logo?`<img class="sf-lg" src="${esc(p.logo)}" alt="" loading="lazy">`:''}<div><h3>${esc(p.name)}</h3>`+
   `<p class="sf-lc">${p.loc?PIN+esc(p.loc):''}</p></div></header>`+
   `<p class="sf-rt${p.rating?'':' mut'}">${p.rating?`${stars(p.rating)}<b>${p.rating.toFixed(1)}</b>${p.rcount?`<span>(${p.rcount})</span>`:''}`:'No reviews yet'}<span class="sf-s ${st[1]}">${st[0]}</span></p>`+
   (tg.length?`<ul class="sf-tags">${tg.map(t=>`<li>${esc(t)}</li>`).join('')}${more>0?`<li>+${more}</li>`:''}</ul>`:'')+
   `<footer class="sf-ft"><p class="sf-from">${fromP?`<small>From</small> <b>${money(fromP,p.cur)}</b>`:'<small>Price on request</small>'}</p>`+
   `<span><button type="button" class="btn" data-view="${esc(p.id)}">Details</button> <button type="button" class="btn fill" data-book="${esc(p.id)}"${off?' disabled':''}>${off?'Unavailable':'Book'}</button></span></footer></div></article>`;
}
function view(){
  const k=f.q.trim().toLowerCase();
  const r=items.filter(p=>(!f.cat||p.cats.includes(f.cat))&&(!f.lv||p.lv.includes(f.lv))&&(!f.ty||p.ty.includes(f.ty))&&
    (!k||[p.name,p.loc,p.langs,p.tag,p.team].join(' ').toLowerCase().includes(k)));
  if(f.sort==='top')r.sort((a,b)=>b.feat-a.feat||b.rating-a.rating||b.rcount-a.rcount);
  else if(f.sort==='lo')r.sort((a,b)=>(fp(a)||1e12)-(fp(b)||1e12));
  else if(f.sort==='hi')r.sort((a,b)=>fp(b)-fp(a));
  else r.sort((a,b)=>a.name.localeCompare(b.name));
  if(f.sort==='top'&&!items.some(p=>p.rating||p.feat)){r.sort((a,b)=>items.indexOf(a)-items.indexOf(b))}
  const C=CATS[f.cat];list.innerHTML=r.map(card).join('');none.hidden=!(items.length&&!r.length);
  noneTxt.textContent=!f.q&&!f.lv&&!f.ty&&C?C.empty:C?C.none:'No partners match your search. Clear a filter to see more.';
  count.textContent=r.length+' '+(C?C.noun[r.length===1?0:1]:(r.length===1?'partner':'partners'));
  chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.lv||'')===f.lv)));
}
/* switching category: updates the heading, search hint, level chips, type list and the address (without a page jump) */
function setCat(c,push){
  f.cat=CATS[c]?c:'';f.lv='';f.ty='';f.q='';
  const C=CATS[f.cat],inCat=items.filter(p=>!f.cat||p.cats.includes(f.cat));
  if(phH)phH.textContent=C?C.h:H0;if(phP)phP.textContent=C?C.p:P0;
  document.title=C?C.label+' | '+T0:T0;
  cats.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.cat||'')===f.cat)));
  const q=bar.querySelector('#sf-q');q.value='';q.placeholder=C?C.ph:'Search by name, place or language';
  const lv=[...new Set(inCat.flatMap(p=>p.lv))],ty=[...new Set(inCat.flatMap(p=>p.ty))],showLv=!C||C.lvl;
  chips.innerHTML=lv.length&&showLv?'<button type="button" data-lv="" aria-pressed="true">All levels</button>'+lv.map(l=>`<button type="button" data-lv="${esc(l)}" aria-pressed="false">${esc(l)}</button>`).join(''):'';chips.hidden=!(lv.length&&showLv);
  const sel=bar.querySelector('#sf-ty'),gen=C&&!C.lvl;sel.length=1;ty.forEach(t=>sel.append(new Option(t,t)));sel.value='';sel.hidden=!ty.length;
  sel.setAttribute('aria-label',gen?'Type':'Lesson type');sel.options[0].textContent=gen?'Any type':'Any lesson type';
  if(push){const h=C?C.hash:'surfpartners';if(location.hash.slice(1)!==h)history.replaceState(null,'','#'+h)}
  view()}
noneBtn.addEventListener('click',()=>setCat(f.cat,false));
root.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b)return;const t=document.getElementById(b.dataset.go);if(!t)return;e.preventDefault();t.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})});
cats.addEventListener('click',e=>{const b=e.target.closest('button');if(b)setCat(b.dataset.cat||'',true)});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(!items.length)return;if(HASHCAT[h])setCat(HASHCAT[h],false);else if(h==='surfpartners')setCat('',false)});
bar.addEventListener('input',e=>{if(e.target.id==='sf-q'){f.q=e.target.value;view()}});
bar.addEventListener('change',e=>{if(e.target.id==='sf-ty'){f.ty=e.target.value;view()}if(e.target.id==='sf-s'){f.sort=e.target.value;view()}});
chips.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;f.lv=b.dataset.lv||'';view()});
list.addEventListener('click',e=>{const v=e.target.closest('[data-view]'),b=e.target.closest('[data-book]');
  if(b&&!b.disabled)open(b.dataset.book,'book');else if(v)open(v.dataset.view,'about');
  else{const c=e.target.closest('.sf-card');if(c&&!e.target.closest('a'))open(c.dataset.id,'about')}});

/* ---------- detail dialog ---------- */
const dlg=document.createElement('dialog');dlg.id='sfd';dlg.setAttribute('aria-labelledby','sfd-t');document.body.append(dlg);
let cur=null,tab='about',pick='';
const TABS=[['about','About'],['packages','Packages'],['reviews','Reviews'],['book','Book']];
const sec=(t,h)=>h?`<section class="sf-sec"><h4>${t}</h4>${h}</section>`:'';
const ul=a=>a.length?`<ul class="sf-ul">${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
const fact=(k,v)=>v?`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`:'';
const bc=p=>f.cat&&p.cats.includes(f.cat)?f.cat:p.cats[0];
function open(id,t){const p=items.find(x=>x.id===String(id));if(!p)return;cur=p;tab=t||'about';pick=(pkv(p)[0]||{}).id||'';paint();dlg.showModal();dlg.scrollTop=0}
function paint(){
  const p=cur,st=STATUS[p.status],im=p.imgs.length?p.imgs:[''];
  const gal=`<div class="sf-gal"><div class="sf-main">${im[0]?`<img src="${esc(im[0])}" alt="${esc(p.name)}" decoding="async">`:WAVE}</div>`+
    (im.length>1?`<div class="sf-th">${im.map((u,i)=>`<button type="button" data-i="${i}" aria-label="Photo ${i+1}"${i?'':' aria-current="true"'}><img src="${esc(u)}" alt="" loading="lazy"></button>`).join('')}</div>`:'')+'</div>';
  const head=`<div class="sd-bar"><span>${esc(CATS[bc(p)].head)}</span><button type="button" class="sf-x" aria-label="Close">\u2715</button></div><div class="sf-dh">${gal}<div class="sf-dt">${p.logo?`<img class="sf-lg" src="${esc(p.logo)}" alt="">`:''}<h3 id="sfd-t">${esc(p.name)}</h3>`+
    `<p class="sf-lc">${p.loc?PIN+esc(p.loc):''}<span class="sf-s ${st[1]}">${st[0]}</span>${p.badge?`<span class="sf-s">${esc(p.badge)}</span>`:''}</p>`+
    (p.rating?`<p class="sf-rt">${stars(p.rating)}<b>${p.rating.toFixed(1)}</b>${p.rcount?`<span>(${p.rcount} review${p.rcount>1?'s':''})</span>`:''}</p>`:'')+
    (p.tag?`<p class="sf-tg">${esc(p.tag)}</p>`:'')+'</div></div>';
  const tabs=`<div class="sf-tabs" role="tablist">${TABS.map(([k,l])=>`<button type="button" role="tab" data-tab="${k}" aria-selected="${k===tab}">${l}${k==='packages'&&p.pk.length?` <small>${p.pk.length}</small>`:''}${k==='reviews'&&p.revs.length?` <small>${p.revs.length}</small>`:''}</button>`).join('')}</div>`;
  const cta=tab==="book"?"":`<div class="sd-cta"><p>${p.from?`<small>From</small> <b>${money(p.from,p.cur)}</b>`:"<small>Price</small> <b>Ask for a quote</b>"}</p><button type="button" class="btn fill" data-tab="book"${p.status==="closed"||p.status==="full"?" disabled":""}>Request a booking</button></div>`;
  dlg.className="sd";dlg.innerHTML=head+tabs+`<div class="sf-pn">${panel(p)}</div>`+cta;dlg.dataset.id=p.id;
  if(tab==='book')wireBook();
}
const pkv=p=>f.cat&&p.cats.includes(f.cat)?p.pk.filter(x=>catOf(p,x)===f.cat):p.pk;
function panel(p){
  if(tab==='about'){
    const facts=fact('Experience',p.years)+fact('Languages',p.langs)+fact('Certifications',p.certs)+fact('Max group size',p.gmax)+fact('Minimum age',p.minage)+fact('Team',p.team);
    return (p.desc?`<p class="sf-ds">${esc(p.desc)}</p>`:'<p class="mut">The partner has not added a description yet.</p>')+(facts?`<dl class="sf-facts">${facts}</dl>`:'')+
      sec(CATS[bc(p)].lvl?'Skill levels and lesson types':'Options and types',p.lv.length||p.ty.length?`<ul class="sf-tags">${p.lv.concat(p.ty).map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'')+
      sec('Equipment provided',ul(p.equip))+sec('Included',ul(p.inc))+sec('Not included',ul(p.exc))+sec('What to bring',ul(p.bring))+
      sec('Safety',p.safety?`<p>${esc(p.safety)}</p>`:'')+
      (p.map?`<p><a class="btn" href="${esc(p.map)}" target="_blank" rel="noopener">Open in Google Maps</a></p>`:'');
  }
  if(tab==='packages'){
    if(!pkv(p).length)return '<p class="mut">Packages and prices have not been added yet. Send a booking request and the partner will quote you.</p><p><button type="button" class="btn fill" data-tab="book">Request a quote</button></p>';
    return `<div class="sf-pkg">${pkv(p).map(k=>`<article class="sf-pc"><div><h4>${esc(k.n)}</h4><p class="sf-pm">${[k.ty,k.lv,k.dur,k.grp].filter(Boolean).map(esc).join(' \u00b7 ')}</p>${k.d?`<p>${esc(k.d)}</p>`:''}${ul(k.inc)}</div>`+
      `<div class="sf-pp"><b>${k.price>0?money(k.price,p.cur):'Ask for price'}</b>${k.price>0?`<small>${UNIT[k.unit]}</small>`:''}<button type="button" class="btn fill" data-pick="${esc(k.id)}"${p.status==='closed'||p.status==='full'?' disabled':''}>Choose</button></div></article>`).join('')}</div>`;
  }
  if(tab==='reviews'){
    if(!p.revs.length)return p.rating?`<p class="sf-rt">${stars(p.rating)}<b>${p.rating.toFixed(1)}</b>${p.rcount?`<span>(${p.rcount} guest ratings)</span>`:''}</p><p class="mut">Written reviews have not been added yet.</p>`:'<p class="mut">No reviews yet. Be the first to learn with this partner and tell us how it went.</p>';
    const dist=[5,4,3,2,1].map(n=>{const c=p.revs.filter(r=>Math.round(r.r)===n).length;return `<li><span>${n}</span><i><u style="width:${(c/p.revs.length*100).toFixed(0)}%"></u></i><em>${c}</em></li>`}).join('');
    return `<div class="sf-sum"><div><b>${p.rating.toFixed(1)}</b>${stars(p.rating)}<small>${p.revs.length} review${p.revs.length>1?'s':''}</small></div><ul>${dist}</ul></div>`+
      `<ul class="sf-rv">${p.revs.map(r=>`<li><div class="sf-rh"><b>${esc(r.n)}</b>${r.c?`<span>${esc(r.c)}</span>`:''}${stars(r.r)}${r.d?`<time>${esc(r.d)}</time>`:''}${r.v?'<span class="sf-vf">Verified lesson</span>':''}</div><p>${esc(r.t)}</p></li>`).join('')}</ul>`;
  }
  /* book */
  const k=p.pk.find(x=>x.id===pick),today=new Date().toISOString().slice(0,10);
  const info=[['How booking works',p.how],['Lesson hours',p.hours],['Book ahead',p.notice],['Deposit',p.deposit],['Cancellation',p.cancel]].filter(x=>x[1]).map(x=>`<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('');
  const pay=p.pay.length||p.paynote?`<div><dt>Payment</dt><dd>${esc(p.pay.join(', '))}${p.paynote?(p.pay.length?'. ':'')+esc(p.paynote):''}</dd></div>`:'';
  return (info||pay?`<dl class="sf-facts one">${info}${pay}</dl>`:'')+
   `<form class="sf-form" id="sf-bk" novalidate><p class="sf-to"><small>Your request goes to</small><b>${esc(p.name)}</b>${p.loc?`<span>${esc(p.loc)}</span>`:''}</p><h4>Request a booking</h4><p class="mut">This is a request. The partner confirms availability first, and you pay as agreed with them.</p><div class="sf-g2">`+
   (p.pk.length?`<label>Package<select name="pk">${pkv(p).map(x=>`<option value="${esc(x.id)}"${x.id===pick?' selected':''}>${esc(x.n)}${x.price>0?' \u2013 '+money(x.price,p.cur)+' '+UNIT[x.unit]:''}</option>`).join('')}</select></label>`:'')+
   `<label>${CATS[bc(p)].date}<input type="date" name="date" min="${today}" required></label>`+
   (p.slots.length?`<label>Time<select name="time">${p.slots.map(s=>`<option>${esc(s)}</option>`).join('')}</select></label>`:'<label>Preferred time<input type="text" name="time" maxlength="40" placeholder="e.g. Morning"></label>')+
   `<label>${CATS[bc(p)].guests}<input type="number" name="guests" min="1" max="${Math.max(1,Math.min(50,parseInt(p.gmax,10)||20))}" value="2" inputmode="numeric" required></label>`+
   (CATS[bc(p)].lvl?`<label>Skill level<select name="level"><option>Complete beginner</option><option>Some experience</option><option>Intermediate</option><option>Advanced</option></select></label>`:'<input type="hidden" name="level" value="">')+
   `<label>Your name<input type="text" name="name" maxlength="80" autocomplete="name" required></label>`+
   `<label>WhatsApp number<input type="tel" name="whatsapp" maxlength="25" autocomplete="tel" placeholder="+country code" required></label>`+
   `<label>Email<input type="email" name="email" maxlength="120" autocomplete="email" required></label></div>`+
   `<label>Notes (swimming ability, age of children, anything else)<textarea name="notes" maxlength="500"></textarea></label>`+
   `<p class="sf-est" id="sf-est" aria-live="polite"></p><p class="msg" role="status"></p>`+
   `<div class="sf-act"><button type="submit" class="btn fill">Send booking request</button><a class="btn" id="sf-wa" target="_blank" rel="noopener" href="#">Ask on WhatsApp</a></div></form>`+
   ((p.phone||p.email)?`<p class="note">Contact: ${[p.phone,p.email].filter(Boolean).map(esc).join(' \u00b7 ')}</p>`:'');
}
function wireBook(){
  const p=cur,f2=dlg.querySelector('#sf-bk');if(!f2)return;
  const get=()=>{const k=p.pk.find(x=>x.id===(f2.pk?f2.pk.value:''));const g=Math.max(1,parseInt(f2.guests.value,10)||1);
    return {k,g,total:k&&k.price>0?(k.unit==='person'?k.price*g:k.price):0}};
  const text=()=>{const {k,g,total}=get();return `Hello HIRIKETIYO, I\u2019d like to ${CATS[bc(p)].act} ${p.name}.\n`+(k?`Package: ${k.n}\n`:'')+`Date: ${f2.date.value||'to be confirmed'}\nTime: ${f2.time.value||'flexible'}\nGuests: ${g}`+(f2.level.value?`\nLevel: ${f2.level.value}`:'')+(total?`\nEstimate: ${money(total,p.cur)}`:'')+(f2.name.value?`\nName: ${f2.name.value}`:'')+(f2.notes.value?`\nNotes: ${f2.notes.value}`:'')};
  const upd=()=>{const {k,g,total}=get();dlg.querySelector('#sf-est').innerHTML=total?`Estimated total: <b>${money(total,p.cur)}</b> <small>(${g} guest${g>1?'s':''} \u00d7 ${UNIT[k.unit]}, confirmed by the partner)</small>`:'';
    dlg.querySelector('#sf-wa').href='https://wa.me/'+(p.wa.length>=9?p.wa:WA_DEFAULT)+'?text='+encodeURIComponent(text())};
  f2.addEventListener('input',upd);upd();
  f2.addEventListener('submit',async e=>{e.preventDefault();const m=f2.querySelector('.msg'),b=f2.querySelector('[type=submit]');
    const bad=t=>{m.textContent=t;m.classList.add('show')};
    if(!f2.date.value)return bad('Choose the date you want.');
    if(f2.date.value<new Date().toISOString().slice(0,10))return bad('Choose a date from today onwards.');
    if(f2.name.value.trim().length<2)return bad('Enter your name.');
    if(f2.whatsapp.value.replace(/\D/g,'').length<7)return bad('Enter a WhatsApp number with the country code.');
    if(!/^\S+@\S+\.\S+$/.test(f2.email.value.trim()))return bad('Enter a valid email address.');
    const {k,g,total}=get();
    const ref='SF-'+Date.now().toString(36).slice(-5).toUpperCase()+Math.random().toString(36).slice(2,5).toUpperCase();
    const pay={kind:'surf_lesson',ref,category:bc(p),category_label:CATS[bc(p)].label,partner_id:p.id,partner:p.name,package_id:k?k.id:'',package:k?k.n:'',date:f2.date.value,time:f2.time.value,guests:g,level:f2.level.value,
      estimate:total,currency:p.cur,name:f2.name.value.trim(),email:f2.email.value.trim(),whatsapp:f2.whatsapp.value.trim(),notes:f2.notes.value.trim(),status:'pending_provider_confirmation'};
    b.disabled=true;const sb=window.hkSb;let error=sb?null:{message:'not connected'};
    if(sb)({error}=await sb.rpc('submit_enquiry',{p_kind:'booking_request',p_email:pay.email,p_payload:pay}));
    b.disabled=false;
    if(error){bad('We could not send your request online. Use the WhatsApp button to send the same details.');return}
    dlg.querySelector('.sf-pn').innerHTML=`<div class="sf-done"><h4>Request sent</h4><p><b>Reference:</b> ${esc(ref)}</p><p><b>Status:</b> Pending provider confirmation</p><p>Thank you, ${esc(pay.name.split(' ')[0])}. Your request for <b>${esc(p.name)}</b> on ${esc(pay.date)} for ${g} guest${g>1?'s':''} was received. It is <b>not confirmed yet</b>.</p>`+
      `<ol class="sf-flow"><li class="done">Request received by HIRIKETIYO</li><li>The partner checks availability</li><li>You get a confirmation or another time by email or WhatsApp</li></ol><p><button type="button" class="btn" data-close>Close</button></p></div>`});
}
dlg.addEventListener('click',e=>{
  if(e.target===dlg||e.target.closest('.sf-x')||e.target.closest('[data-close]')){dlg.close();return}
  const t=e.target.closest('[data-tab]');if(t){tab=t.dataset.tab;paint();return}
  const pk=e.target.closest('[data-pick]');if(pk){pick=pk.dataset.pick;tab='book';paint();return}
  const th=e.target.closest('.sf-th button');if(th&&cur){dlg.querySelector('.sf-main').innerHTML=`<img src="${esc(cur.imgs[+th.dataset.i])}" alt="${esc(cur.name)}" decoding="async">`;
    dlg.querySelectorAll('.sf-th button').forEach(b=>b.removeAttribute('aria-current'));th.setAttribute('aria-current','true')}});
dlg.addEventListener('change',e=>{if(e.target.name==='pk')pick=e.target.value});
window.hkSurf={open};

/* ---------- load ---------- */
const sb=window.hkSb;
function show(){
  skel.remove();
  if(!items.length){if(emptyBox){emptyBox.hidden=false;const t=emptyBox.querySelector('p'),C=CATS[HASHCAT[location.hash.slice(1)]];if(t&&C)t.textContent=C.empty}return}
  if(emptyBox)emptyBox.hidden=true;bar.hidden=false;count.hidden=false;
  const n=c=>items.filter(p=>!c||p.cats.includes(c)).length;
  cats.innerHTML='<button type="button" data-cat="" aria-pressed="true">All <small>'+n('')+'</small></button>'+CATIDS.map(c=>`<button type="button" data-cat="${c}" aria-pressed="false">${esc(CATS[c].label)} <small>${n(c)}</small></button>`).join('');
  cats.hidden=false;setCat(HASHCAT[location.hash.slice(1)]||'',false)}
if(!sb){show();return}
Promise.resolve(sb.from('site_theme').select('value').eq('key','surfpartners').maybeSingle()).then(r=>{
  const v=r&&r.data&&r.data.value;
  items=((v&&v.items)||[]).filter(x=>x&&x.id&&x.title&&x.show!==false).map(norm);
  show();
  const want=sessionStorage.getItem('hk_sf_open');if(want){sessionStorage.removeItem('hk_sf_open');open(want,'about')}
}).catch(()=>show());
})();
