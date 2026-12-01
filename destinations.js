/* HIRIKETIYO · Destinations page. Data lives in D (places) and G (hidden gems); everything else renders from them. */
(()=>{
const root=document.getElementById('destinations');if(!root)return;
const $=(s,r=root)=>r.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TH={surf:['Surf','Reef breaks, point breaks and beginner bays.',['M3 16q2.25-3 4.5 0t4.5 0 4.5 0 4.5 0','M3 11.5q2.25-3 4.5 0t4.5 0 4.5 0 4.5 0','M17 4.5a1.8 1.8 0 1 0 .01 0']],
 beach:['Beach','Golden sand, calm water and long sunsets.',['M3 19h18','M12 19V8','M5 12a7 7 0 0 1 14 0z']],
 nature:['Nature','Jungle, lagoons, tea country and wildlife.',['M12 21V9','M12 14c-4 0-6-3-6-7 4 0 6 3 6 7z','M12 12c3 0 5-2 5-5-3 0-5 2-5 5z']],
 adventure:['Adventure','Whales, hikes, trains and open roads.',['M3 20l6-11 4 6 3-4 5 9z']],
 culture:['Culture','Forts, temples and living heritage.',['M4 20h16','M6 20V10','M18 20V10','M12 20V10','M3 10l9-6 9 6z']],
 nightlife:['Nightlife','Beach bars, live music and fire-lit evenings.',['M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z']]};
const D=[
{id:'hiriketiya',n:'Hiriketiya',r:'South Coast',t:['surf','beach','nightlife','nature'],ll:[80.70,5.95],l:'The horseshoe bay that started it all.',x:'A small, sheltered horseshoe bay near Dickwella with a friendly right-hand wave, cafés above the sand and a barefoot, sociable pace. Easy for first-time surfers, hard to leave.',s:'Nov – Apr',v:'Barefoot, social, golden hour',h:['Beginner-friendly surf lessons and board hire','Sunset on the headland and the bay','Cafés, beach bars and live music','Quiet coves a short ride away'],img:'assets/bay-1000.webp',p:'50% 60%',c:'#1b7a6840'},
{id:'mirissa',n:'Mirissa',r:'South Coast',t:['beach','adventure','nightlife','nature'],ll:[80.459,5.944],l:'Whales offshore, palms on the shore.',x:'A crescent of sand known for whale and dolphin trips in season, Coconut Tree Hill at dusk and a lively strip of seafood and beach bars.',s:'Nov – Apr',v:'Lively, sunny, seafood',h:['Whale-watching boat trips in season','Coconut Tree Hill at sunset','Parrot Rock and snorkelling','Fresh seafood on the beach'],img:'assets/svc-exp.webp',p:'50% 50%',c:'#e8a31726'},
{id:'tangalle',n:'Tangalle',r:'South Coast',t:['beach','nature','culture'],ll:[80.794,6.023],l:'Long, quiet beaches and slow days.',x:'Wide, uncrowded beaches, lagoons and fishing coves, with turtle nesting at nearby Rekawa and ancient cave temples inland.',s:'Nov – Apr',v:'Calm, spacious, unhurried',h:['Turtle nesting at Rekawa (seasonal, with guides)','Lagoon and mangrove paddling','Mulkirigala rock temples','Empty beaches for long walks'],img:'assets/hero-1200.webp',p:'30% 70%',c:'#c2a46830'},
{id:'galle',n:'Galle',r:'South Coast',t:['culture','beach','nightlife'],ll:[80.217,6.033],l:'A fort, a lighthouse, a thousand cafés.',x:'The UNESCO-listed Dutch fort holds boutiques, galleries and rampart sunsets, with Unawatuna’s beaches and jungle coves close by.',s:'Dec – Apr',v:'Historic, creative, walkable',h:['Walk the fort ramparts at sunset','Lighthouse, museums and galleries','Unawatuna and Jungle Beach','Rooftop dinners and craft cafés'],img:'assets/svc-stay.webp',p:'50% 40%',c:'#7b203833'},
{id:'ella',n:'Ella',r:'Hill Country',t:['nature','adventure','culture','nightlife'],ll:[81.048,6.867],l:'Tea hills, cool air, the famous train.',x:'A mountain village wrapped in tea estates and cloud, with short hikes, waterfalls and one of the island’s most loved train journeys.',s:'Jan – Mar',v:'Misty, green, adventurous',h:['Little Adam’s Peak at sunrise','Nine Arches Bridge and the scenic train','Ella Rock and tea-factory visits','Waterfalls and mountain cafés'],img:'assets/hero-1920.webp',p:'80% 30%',c:'#3f9a5f40'},
{id:'arugam',n:'Arugam Bay',r:'East Coast',t:['surf','beach','adventure','nightlife'],ll:[81.835,6.84],l:'The east coast’s surf capital.',x:'A laid-back point-break town with long right-handers, lagoon safaris and a summer-season scene of beach parties and yoga.',s:'May – Sep',v:'Salty, rugged, easy-going',h:['Main Point and nearby breaks','Elephants and birds at Kumana and Lahugala','Lagoon safaris and sunrise rides','Beach bonfires and live sets'],img:'assets/svc-surf.webp',p:'50% 50%',c:'#2f6fc033'}];
const G=[
{id:'hummanaya',n:'Hummanaya Blowhole',near:'hiriketiya',ll:[80.72,5.97],t:['nature'],x:'On the Dickwella coast, waves squeeze through a rock channel and shoot skyward. Best at high tide in rough seas; keep behind the barriers.',h:'#1b7a68'},
{id:'parrot',n:'Parrot Rock',near:'mirissa',ll:[80.46,5.942],t:['beach','nature'],x:'A small rock at the end of Mirissa’s bay, reached by a short wade at low tide. Quiet at sunrise, with clear water for snorkelling.',h:'#c2a468'},
{id:'goyambokka',n:'Goyambokka',near:'tangalle',ll:[80.762,5.999],t:['beach'],x:'A palm-lined cove near Tangalle with calm water, a lagoon behind the sand and very few people.',h:'#2f6fc0'},
{id:'jungle',n:'Jungle Beach',near:'galle',ll:[80.248,6.015],t:['beach','nature'],x:'A small sheltered cove near Unawatuna, reached by a short forest path. Good for swimming and a slow morning.',h:'#3f9a5f'},
{id:'adam',n:'Little Adam’s Peak',near:'ella',ll:[81.059,6.868],t:['nature','adventure'],x:'An easy, rewarding walk through tea fields to a wide view over the hills. Go early for cool air and soft light.',h:'#7a3fb5'},
{id:'kudum',n:'Kudumbigala',near:'arugam',ll:[81.747,6.70],t:['culture','nature'],x:'A forest sanctuary with ancient rock monastery ruins and a quiet, wild feel, away from the main surf crowd. Go with a local guide.',h:'#e86f2c'}];
const ALL=[...D.map(d=>({...d,g:0})),...G.map(g=>({...g,g:1,r:D.find(d=>d.id===g.near).r,l:'Hidden gem near '+D.find(d=>d.id===g.near).n}))];
const REG=['All','South Coast','East Coast','Hill Country'];
const S={q:'',r:'All',t:''};const H=D[0];
const km=(a,b)=>{const R=Math.PI/180,dl=(b[1]-a[1])*R,dn=(b[0]-a[0])*R,x=Math.sin(dl/2)**2+Math.cos(a[1]*R)*Math.cos(b[1]*R)*Math.sin(dn/2)**2;return Math.round(12742*Math.asin(Math.sqrt(x)))};
const match=p=>(S.r==='All'||p.r===S.r)&&(!S.t||p.t.includes(S.t))&&(!S.q||[p.n,p.r,p.l,p.x,...p.t,...(p.h||[])].join(' ').toLowerCase().includes(S.q.toLowerCase()));
const ic=(k,w)=>`<svg viewBox="0 0 24 24" aria-hidden="true">${TH[k][2].map(d=>`<path d="${d}"/>`).join('')}</svg>`;
const go=id=>{const e=document.getElementById(id);if(e)e.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})};
const img=p=>`<img data-slot="dx-${p.id}" src="${p.dimg||'assets/destinations/'+p.id+'.webp'}" alt="${esc(p.n)}, Sri Lanka" loading="lazy" decoding="async" style="object-position:${p.p}" onerror="this.onerror=null;this.src='${p.img}'">`;

/* Photos from Admin Studio > Photos. Slots: dx-hero, dx-<id> (card + guide cover), dx-<id>-2..4 (guide gallery), dx-g-<id> (hidden gem).
   Anything not uploaded keeps its default picture. data.js announces the saved photos with the "hk-images" event. */
const IM={};
const loadIM=rows=>(rows||[]).forEach(r=>{if(r&&r.url&&/^dx-/.test(r.slot))IM[r.slot]=r});
try{loadIM(JSON.parse(localStorage.getItem('hk_img')||'[]'))}catch(e){}
function paint(){
  root.querySelectorAll('img[data-slot]').forEach(el=>{const r=IM[el.dataset.slot];if(!r)return;
    const u=r.url+'?v='+encodeURIComponent(r.updated_at||'');
    if(el.getAttribute('src')!==u){el.removeAttribute('srcset');el.removeAttribute('sizes');el.onerror=null;el.src=u}
    if(r.alt)el.alt=r.alt;
    if(r.focal_x!=null&&(r.focal_x!==50||r.focal_y!==50))el.style.objectPosition=r.focal_x+'% '+r.focal_y+'%'});
  window.__hkPaintImgs&&window.__hkPaintImgs()}
addEventListener('hk-images',e=>{loadIM(e.detail);paint()});

/* stats */
$('#dx-stats').innerHTML=[[D.length,'Destinations'],[REG.length-1,'Regions'],[Object.keys(TH).length,'Experiences'],[G.length,'Hidden gems']].map(a=>`<div><b>${a[0]}</b><span>${a[1]}</span></div>`).join('');
/* hero rotating name */
const rot=$('#dx-rot');let ri=0;
setInterval(()=>{if(!root.classList.contains('on')||document.hidden)return;rot.classList.add('out');setTimeout(()=>{ri=(ri+1)%D.length;rot.textContent=D[ri].n;rot.classList.remove('out')},500)},2800);
/* region chips */
$('#dx-reg').innerHTML=REG.map(r=>`<button class="dx-chip" type="button" data-r="${r}" aria-pressed="${r==='All'}">${r}</button>`).join('');
/* experience filter chips (replace the old big "Explore by experience" block; same filter, smaller footprint) */
const rg=$('#dx-reg'),tf=document.createElement('div');tf.id='dx-tf';tf.className=rg.className||'dx-chips';tf.setAttribute('role','group');tf.setAttribute('aria-label','Filter by experience');
tf.innerHTML=Object.keys(TH).map(k=>`<button class="dx-chip dx-tc" type="button" data-t="${k}" aria-pressed="false">${ic(k)}${TH[k][0]}</button>`).join('');
rg.after(tf);
tf.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;S.t=S.t===b.dataset.t?'':b.dataset.t;render()});
/* cards */
function render(){
  const list=D.filter(match);
  $('#dx-grid').innerHTML=list.length?list.map((p,i)=>`<article class="dx-card" style="--i:${i};--tint:linear-gradient(${p.c},${p.c})">${img(p)}<span class="dx-no">${String(D.indexOf(p)+1).padStart(2,'0')}</span><span class="dx-reg">${p.r}</span><div class="dx-cb"><h3>${esc(p.n)}</h3><p>${esc(p.l)}</p><div class="dx-tg">${p.t.slice(0,3).map(t=>`<span>${TH[t][0]}</span>`).join('')}</div><button class="dx-open" type="button" data-id="${p.id}" aria-haspopup="dialog" aria-label="Open guide: ${esc(p.n)}">Open guide <i>→</i></button></div></article>`).join(''):`<div class="dx-empty"><b>No match yet</b>Try another word, or clear the filters.</div>`;
  const f=S.q||S.r!=='All'||S.t;
  $('#dx-count').textContent=`${list.length} of ${D.length} destinations${S.t?' · '+TH[S.t][0]:''}`;
  $('#dx-clear').hidden=!f;
  root.querySelectorAll('#dx-reg .dx-chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===S.r));
  root.querySelectorAll('#dx-tf .dx-tc').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===S.t));
  paint();syncMap();
}
$('#dx-q').addEventListener('input',e=>{S.q=e.target.value.trim();render()});
$('#dx-reg').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b){S.r=b.dataset.r;render()}});
$('#dx-clear').onclick=()=>{S.q='';S.r='All';S.t='';$('#dx-q').value='';render()};
$('#dx-grid').addEventListener('click',e=>{const b=e.target.closest('.dx-open');if(b)openGuide(b.dataset.id)});
/* seasons: a "when to go" planner (replaces "Explore by experience").
   Built from each destination's best season (the "s" field), so editing a season updates this too. */
const MO=['January','February','March','April','May','June','July','August','September','October','November','December'],MS=MO.map(m=>m.slice(0,3).toLowerCase());
const mset=s=>{const o=new Set(),m=String(s||'').match(/([A-Za-z]{3})[a-z]*\s*[–—-]\s*([A-Za-z]{3})/);if(!m)return o;const a=MS.indexOf(m[1].toLowerCase()),z=MS.indexOf(m[2].toLowerCase());if(a<0||z<0)return o;for(let k=a,n=0;n<12;n++,k=(k+1)%12){o.add(k);if(k===z)break}return o};
const SE=D.map(p=>({p,m:mset(p.s)})),NOW=new Date().getMonth();let cm=NOW;
const sec=$('#dx-eg').closest('section,.dx-sec'),sw=sec&&(sec.querySelector('.dx-w')||sec);
if(sw){
  sec.classList.add('dx-exp','dx-dk');
  sw.innerHTML=`<p class="dx-eye">Seasons</p><h2>Follow the <em>sun</em></h2><p class="dx-lead">Sri Lanka has two monsoons, so some part of the coast is always glowing. Pick a month and see where the weather is on your side.</p>
  <div class="dx-sea dx-rv"><div class="dx-mos" id="dx-mos" role="group" aria-label="Choose a month"></div><div class="dx-sum" id="dx-sum" aria-live="polite"></div>
  <div class="dx-sh" aria-hidden="true"><span></span><div id="dx-shl">${MO.map(m=>`<i>${m[0]}</i>`).join('')}</div></div><div class="dx-srs" id="dx-srs"></div>
  <p class="dx-note">Seasons and conditions vary from year to year. Please confirm locally before you travel.</p></div>`;
  const mos=$('#dx-mos'),sum=$('#dx-sum'),srs=$('#dx-srs'),shl=$('#dx-shl');
  mos.innerHTML=MO.map((m,i)=>{const n=SE.filter(x=>x.m.has(i)).length;
    return`<button type="button" class="dx-mo${i===NOW?' now':''}" data-m="${i}" aria-pressed="false" aria-label="${m}: ${n} of ${D.length} destinations in season"><span class="n">${m.slice(0,3)}</span><span class="dots" aria-hidden="true">${D.map((_,k)=>`<i${k<n?' class="on"':''}></i>`).join('')}</span></button>`}).join('');
  const seaRender=()=>{
    const inn=SE.filter(x=>x.m.has(cm)),out=SE.filter(x=>!x.m.has(cm));
    mos.querySelectorAll('.dx-mo').forEach((b,i)=>b.setAttribute('aria-pressed',i===cm));
    shl.querySelectorAll('i').forEach((e,i)=>e.classList.toggle('cur',i===cm));
    sum.innerHTML=`<h3>${MO[cm]}</h3><p><b>${inn.length} of ${D.length}</b> destinations are in season${cm===NOW?' right now':''}.${out.length?' Off-season: '+out.map(x=>esc(x.p.n)).join(', ')+'.':' The whole coast is glowing.'}</p>`;
    srs.innerHTML=[...inn,...out].map((x,i)=>{const on=x.m.has(cm);
      return`<button type="button" class="dx-sr${on?'':' out'}" data-id="${x.p.id}" style="--i:${i}" aria-label="Open guide: ${esc(x.p.n)}. Best ${esc(x.p.s)}. ${on?'In season':'Off season'} in ${MO[cm]}."><span class="nm"><b>${esc(x.p.n)}</b><small>${esc(x.p.s)} · ${on?'in season':'off season'}</small></span><span class="bar" aria-hidden="true">${MO.map((_,k)=>`<i class="${x.m.has(k)?'on':''}${k===cm?' cur':''}"></i>`).join('')}</span><i aria-hidden="true">→</i></button>`}).join('')};
  mos.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b){cm=+b.dataset.m;seaRender()}});
  mos.addEventListener('keydown',e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;e.preventDefault();cm=(cm+(e.key==='ArrowRight'?1:11))%12;seaRender();mos.children[cm].focus()});
  srs.addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(b)openGuide(b.dataset.id)});
  seaRender();
}
/* hidden gems */
$('#dx-gr').innerHTML=G.map((g,i)=>{const o=D.find(d=>d.id===g.near);return`<div class="dx-gem" style="--h:${g.h}44" data-id="${g.id}"><img class="dx-opt dx-gimg" data-slot="dx-g-${g.id}" alt="" loading="lazy" decoding="async"><div class="seal"><button type="button" class="dx-gtap" style="position:absolute;inset:0;background:none;border:0" aria-expanded="false" aria-label="Uncover hidden gem ${i+1}, near ${esc(o.n)}"></button>${ic(g.t[0])}<small>Near ${esc(o.n)}</small><b>Tap to uncover</b></div><div class="rev"><small style="letter-spacing:.2em;text-transform:uppercase;font-size:.6rem;color:#cdbf98">${g.t.map(t=>TH[t][0]).join(' · ')}</small><h3>${esc(g.n)}</h3><p>${esc(g.x)}</p><button type="button" data-map="${g.id}">Find on map</button></div></div>`}).join('');
const toggle=(c,on)=>{c.classList.toggle('open',on);const b=$('.dx-gtap',c);b.setAttribute('aria-expanded',on)};
$('#dx-gr').addEventListener('click',e=>{const m=e.target.closest('[data-map]');if(m){pick(m.dataset.map);go('dx-mapsec');return}const c=e.target.closest('.dx-gem');if(c&&!c.classList.contains('open'))toggle(c,true);else if(c&&e.target.closest('.rev')===null)toggle(c,false)});
$('#dx-surprise').onclick=()=>{const gs=[...root.querySelectorAll('.dx-gem')];gs.forEach(c=>toggle(c,false));const c=gs[Math.floor(Math.random()*gs.length)];c.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});setTimeout(()=>toggle(c,true),450)};
/* map */
const SVG='http://www.w3.org/2000/svg',svg=$('#dx-svg'),K=160,X0=79.55,Y0=9.95;
const pr=ll=>[(ll[0]-X0)*K,(Y0-ll[1])*K];
const COAST=[[80.23,9.83],[80.45,9.5],[80.82,9.27],[81.23,8.57],[81.7,7.72],[81.82,7.42],[81.84,6.84],[81.68,6.58],[81.37,6.28],[81.12,6.12],[80.8,6.02],[80.55,5.94],[80.2,6.03],[80.0,6.42],[79.84,6.93],[79.84,7.21],[79.8,7.57],[79.72,8.03],[79.8,8.5],[79.9,8.98],[79.95,9.3],[79.9,9.65]];
const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2].map(v=>v.toFixed(1)).join(' ');
const P=COAST.map(pr);let path=`M${mid(P[P.length-1],P[0])}`;P.forEach((p,i)=>path+=`Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mid(p,P[(i+1)%P.length])}`);
let grat='';for(let lo=80;lo<=82;lo+=.5)grat+=`M${pr([lo,0])[0]} 0V680`;for(let la=6;la<=9.5;la+=.5)grat+=`M0 ${pr([0,la])[1]}H400`;
svg.innerHTML=`<path class="dx-grat" d="${grat}"/><path class="dx-isl" d="${path}Z"/><g id="dx-pins">${ALL.map(p=>`<g class="dx-pin${p.g?' g':''}" data-id="${p.id}" role="button" tabindex="0" aria-label="${esc(p.n)}${p.g?', hidden gem':''}"><circle class="rg" r="11"/>${p.g?'<rect class="pt" x="-4" y="-4" width="8" height="8" rx="1" transform="rotate(45)"/>':'<circle class="pt" r="6"/>'}<text x="11" y="4">${esc(p.n)}</text></g>`).join('')}</g>`;
let vb=[0,0,400,680],raf;const VW={isl:[0,0,400,680],south:[84,448,130,221]};
function layout(){svg.setAttribute('viewBox',vb.map(v=>v.toFixed(1)).join(' '));const k=vb[2]/400;svg.classList.toggle('zoomed',k<.7);
  svg.querySelectorAll('.dx-pin').forEach(g=>{const p=ALL.find(a=>a.id===g.dataset.id),[x,y]=pr(p.ll);g.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(k<.7?k*1.4:1).toFixed(2)})`)})}
function view(n){cancelAnimationFrame(raf);const a=vb.slice(),b=VW[n],t0=performance.now();root.querySelectorAll('.zm button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===n));
  const st=t=>{const u=Math.min(1,(t-t0)/700),e=1-(1-u)**3;vb=a.map((v,i)=>v+(b[i]-v)*e);layout();if(u<1)raf=requestAnimationFrame(st)};raf=requestAnimationFrame(st)}
layout();
$('.zm').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b)view(b.dataset.v)});
$('#dx-ml').innerHTML=ALL.map(p=>`<button type="button" class="${p.g?'g':''}" data-id="${p.id}" aria-pressed="false">${esc(p.n)}</button>`).join('');
function pick(id){const p=ALL.find(a=>a.id===id);if(!p)return;
  svg.querySelectorAll('.dx-pin').forEach(g=>g.classList.toggle('sel',g.dataset.id===id));
  root.querySelectorAll('#dx-ml button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===id));
  if(p.g&&p.ll[0]<80.9&&p.ll[1]<6.3||!p.g&&id!=='ella'&&id!=='arugam'&&p.ll[0]<80.9)view('south');else if(p.ll[0]>80.9||p.ll[1]>6.5)view('isl');
  const d=km(H.ll,p.ll);
  $('#dx-sel').innerHTML=`<small>${p.g?'Hidden gem':'Destination'} · ${p.r}</small><h3>${esc(p.n)}</h3><p>${esc(p.g?p.x:p.l+' '+p.x)}</p><div class="dx-d"><span><b>${d?d+' km':'Home base'}</b>from Hiriketiya</span>${p.s?`<span><b>${p.s}</b>best season</span>`:''}</div>${p.g?'':`<button class="dx-btn" type="button" data-id="${p.id}" data-guide>Open full guide <i style="font-style:normal">→</i></button>`}`}
const onPin=e=>{const g=e.target.closest('.dx-pin,#dx-ml button');if(g)pick(g.dataset.id)};
svg.addEventListener('click',onPin);$('#dx-ml').addEventListener('click',onPin);
svg.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onPin(e)}});
$('#dx-sel').addEventListener('click',e=>{const b=e.target.closest('[data-guide]');if(b)openGuide(b.dataset.id)});
function syncMap(){svg.querySelectorAll('.dx-pin').forEach(g=>{const p=ALL.find(a=>a.id===g.dataset.id);g.classList.toggle('dim',!(p.g?(S.r==='All'||p.r===S.r)&&(!S.t||p.t.includes(S.t)):match(p)))})}
/* guide dialog */
const dlg=$('#dx-dlg');
function openGuide(id){const p=D.find(d=>d.id===id);if(!p)return;const d=km(H.ll,p.ll);
  dlg.innerHTML=`<button class="dx-x" type="button" aria-label="Close guide" data-x>×</button><div class="dx-dg"><figure style="--tint:linear-gradient(${p.c},${p.c})">${img(p)}</figure><div class="dx-db"><p class="dx-eye">${p.r}</p><h3 id="dx-dt">${esc(p.n)}</h3><p>${esc(p.x)}</p><div class="dx-gal" aria-label="More photos of ${esc(p.n)}">${[2,3,4].map(n=>`<img class="dx-opt" data-slot="dx-${p.id}-${n}" alt="${esc(p.n)}, photo ${n-1}" loading="lazy" decoding="async">`).join('')}</div><dl><div><dt>Best season</dt><dd>${p.s}</dd></div><div><dt>Vibe</dt><dd>${p.v}</dd></div><div><dt>From Hiriketiya</dt><dd>${d?'≈ '+d+' km straight-line':'You’re here'}</dd></div><div><dt>Great for</dt><dd>${p.t.map(t=>TH[t][0]).join(', ')}</dd></div></dl><ul>${p.h.map(h=>`<li>${esc(h)}</li>`).join('')}</ul><button class="dx-btn" type="button" data-showmap="${p.id}">Show on map</button><a class="dx-btn fill" href="#plan" data-x>Plan this trip</a><p class="dx-note" style="margin-top:1rem">Seasons and conditions vary. Please confirm locally before you travel.</p></div></div>`;
  paint();dlg.showModal()}
dlg.addEventListener('click',e=>{const t=e.target.closest('.dx-gal img[src]');if(t){const m=dlg.querySelector('.dx-dg figure img');if(m){m.onerror=null;m.src=t.src;m.style.objectPosition=t.style.objectPosition||'50% 50%'}return}if(e.target===dlg||e.target.closest('[data-x]'))dlg.close();const m=e.target.closest('[data-showmap]');if(m){dlg.close();pick(m.dataset.showmap);go('dx-mapsec')}});
/* generic scroll buttons, sticky subnav offset + scrollspy */
root.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(b.dataset.go)});
const hd=document.querySelector('header.hd,header');const off=()=>root.style.setProperty('--dx-hd',(hd?hd.offsetHeight:64)+'px');off();addEventListener('resize',off);
const nav=[...root.querySelectorAll('.dx-sn button')];
if(sec&&sec.id)nav.forEach(b=>{if(b.dataset.go===sec.id)b.textContent='Seasons'});
if('IntersectionObserver'in window){
  const so=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting)nav.forEach(b=>b.setAttribute('aria-current',b.dataset.go===en.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
  nav.forEach(b=>so.observe(document.getElementById(b.dataset.go)));
  const ro=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');ro.unobserve(en.target)}}),{rootMargin:'0px 0px -8% 0px'});
  root.querySelectorAll('.dx-rv,.dx-sec .dx-w>h2,.dx-sec .dx-lead').forEach(e=>{e.classList.add('dx-rv');ro.observe(e)});
}else root.querySelectorAll('.dx-rv').forEach(e=>e.classList.add('in'));
/* hero parallax */
const par=$('[data-dx-par]'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let tk=0;
if(!calm)addEventListener('scroll',()=>{if(tk||!root.classList.contains('on'))return;tk=1;requestAnimationFrame(()=>{tk=0;const y=scrollY;if(y<innerHeight*1.2)par.style.transform=`translate3d(0,${(y*.22).toFixed(1)}px,0)`})},{passive:true});
/* SEO: title and description while this page is open */
const T0=document.title,md=document.querySelector('meta[name="description"]'),M0=md&&md.content;
const seo=()=>{const on=location.hash==='#destinations';document.title=on?'Destinations in Sri Lanka: Hiriketiya, Mirissa, Tangalle, Galle, Ella & Arugam Bay | HIRIKETIYO':T0;if(md)md.content=on?'Explore Hiriketiya, Mirissa, Tangalle, Galle, Ella and Arugam Bay. Search by experience, uncover hidden gems and plan your Sri Lanka route on the interactive map.':M0};
addEventListener('hashchange',seo);seo();
render();paint();pick('hiriketiya');
})();
