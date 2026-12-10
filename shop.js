/* HIRIKETIYO shop (Shopping page #shop).
   Products come from two places, both real and approved:
   1) Products you add in Admin Studio > Products (saved in Supabase `site_theme`, key "shop"; shown only when "Show on the website" is on).
   2) Partner products in the Supabase `listings` table (kind = 'product'); these keep the existing secure checkout (window.hkCheckout from data.js).
   How customers pay for the Admin Studio products is set in Admin Studio > Payment (`site_theme`, key "payment").
   The same list feeds the product line strip (window.hkProducts). Nothing is invented: with no products the original "Collection coming soon" card stays.
   Loads after data.js, before productline.js. */
(()=>{
const app=document.getElementById('shop-app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LKR=c=>'LKR '+(c/100).toLocaleString('en-LK',{minimumFractionDigits:2,maximumFractionDigits:2});
const price=p=>p.price_cents>0?LKR(p.price_cents):'Ask for price';
const WA_DEFAULT='94717505506';
const ST={in:'',order:'Made to order',out:'Sold out'};
const PH='<svg class="sp-ph" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M24 6l14 18-14 18L10 24z"/><path d="M24 14l7 10-7 10-7-10z"/><circle cx="24" cy="24" r="2.2"/></svg>';
let items=[],q='',sort='new',cat='',gen='';
const GL={men:"Men's",women:"Women's",unisex:'Unisex'};
const lst=s=>String(s||'').split(/[,\n]/).map(x=>x.trim()).filter(Boolean).slice(0,24);
const HEX={black:'#141414',white:'#f7f4ec',ivory:'#f1e8d4',cream:'#f1e8d4',indigo:'#2b3a67',navy:'#1b2a4a',red:'#a3262a',maroon:'#7b2038',green:'#2f5a45',olive:'#6b6b3a',tan:'#b08d5b',brown:'#6b4a32',beige:'#d8c7a3',grey:'#8a8a86',gray:'#8a8a86',blue:'#2f5f8f',teal:'#0b6b6f',yellow:'#e0b53a',mustard:'#c79a2b',pink:'#d98ba0',orange:'#d9722e',gold:'#c2a15a'};
const col=s=>{const [n,h]=s.split(':').map(x=>x.trim());return{n,hx:/^#[0-9a-f]{3,8}$/i.test(h||'')?h:(HEX[n.toLowerCase()]||'')}};

const fromAdmin=x=>({id:'a-'+x.id,title:String(x.title||''),description:String(x.desc||''),price_cents:Math.round((+x.price||0)*100),
  image_url:(x.imgs||[])[0]||'',imgs:(x.imgs||[]).slice(0,3),by:'HIRIKETIYO',cat:String(x.cat||''),status:ST[x.status]!==undefined?x.status:'in',src:'admin',gender:GL[x.gender]?x.gender:'',sizes:lst(x.sizes),colors:lst(x.colors).map(col)});
const fromListing=l=>({id:'l-'+l.id,title:l.title,description:l.description||'',price_cents:l.price_cents,image_url:l.image_url||'',imgs:l.image_url?[l.image_url]:[],
  by:(l.partners&&l.partners.name)||'HIRIKETIYO',cat:'',status:'in',src:'listing',raw:l,gender:'',sizes:[],colors:[]});
const fromV2=(x,cm)=>{const vs=(x.shop_variants||[]).map(v=>({id:v.id,sku:v.sku,size:v.size||'',color:v.color_name||'',hex:v.color_hex||'',price:v.price_cents==null?x.price_cents:v.price_cents,stock:v.stock}));
  const ci={};(x.shop_color_images||[]).forEach(r=>{ci[r.color_name]=r.images||[]});
  const c=cm[x.category_id]||{},par=cm[c.parent_id],cols=[],seen={};vs.forEach(v=>{if(v.color&&!seen[v.color]){seen[v.color]=1;cols.push({n:v.color,hx:v.hex})}});
  const imgs=(x.images&&x.images.length?x.images:(cols[0]&&ci[cols[0].n])||[]).slice(0,8),live=vs.filter(v=>v.stock>0);
  return{id:'v-'+x.id,pid:x.id,src:'v2',title:x.title,description:x.description||'',price_cents:live.length?Math.min(...live.map(v=>v.price)):(vs.length?Math.min(...vs.map(v=>v.price)):x.price_cents),compare:x.compare_at_cents||0,
    image_url:imgs[0]||'',imgs,ci,vs,colors:cols,sizes:[...new Set(vs.map(v=>v.size).filter(Boolean))],by:(x.shop_artists&&x.shop_artists.name)||'HIRIKETIYO',
    cat:c.name||'',cats:[c.name,par&&par.name].filter(Boolean),status:live.length?'in':'out',gender:'',featured:!!x.featured}};
const safe=p=>{try{return Promise.resolve(p).catch(()=>null)}catch(e){return Promise.resolve(null)}};

/* one shared load: the shop grid and the product line strip both use it */
window.hkProducts=new Promise(res=>{
  const sb=window.hkSb;if(!sb){res([]);return}
  const a=safe(sb.from('site_theme').select('key,value').in('key',['shop','payment']));
  const b=safe(sb.from('listings').select('id,title,description,price_cents,image_url,kind,partners(name)').eq('kind','product').order('created_at',{ascending:false}).limit(60));
  const c2=safe(sb.from('shop_products').select('id,title,description,price_cents,compare_at_cents,images,featured,category_id,shop_artists(name),shop_variants(id,sku,size,color_name,color_hex,price_cents,stock),shop_color_images(color_name,images)').order('created_at',{ascending:false}).limit(200));
  const c3=safe(sb.from('shop_categories').select('id,name,parent_id'));
  Promise.all([a,b,c2,c3]).then(([t,l,v2,cc])=>{
    const rows=(t&&t.data)||[],get=k=>(rows.find(r=>r.key===k)||{}).value;
    const sh=get('shop'),pay=get('payment')||{},M=pay.methods||{};
    window.hkCats=Array.isArray(sh&&sh.cats)?sh.cats.map(String):[];
    const own=((sh&&sh.items)||[]).filter(x=>x&&x.show!==false&&x.title).map(fromAdmin);
    const part=((l&&l.data)||[]).map(fromListing);
    const wa=String(pay.wa||'').replace(/\D/g,'');
    window.hkPay={wa:wa.length>=9?wa:WA_DEFAULT,info:String(pay.info||''),
      methods:[['whatsapp','Order on WhatsApp'],['bank','Bank transfer'],['cod','Pay on delivery or pickup'],['other','']]
        .map(([k,d])=>({k,on:M[k]?!!M[k].on:k==='whatsapp',label:String((M[k]&&M[k].label)||d),note:String((M[k]&&M[k].note)||'')}))
        .filter(m=>m.on&&m.label)};
    const cm={};((cc&&cc.data)||[]).forEach(x=>{cm[x.id]=x});
    const dbp=((v2&&v2.data)||[]).map(x=>fromV2(x,cm));
    res(dbp.concat(own,part));
  }).catch(()=>res([]));
});

if(!app)return;
const empty=app.querySelector('.empty');
const bar=document.createElement('div');bar.className='shop-bar';bar.hidden=true;
bar.innerHTML='<div class="shop-gen" id="shop-g" role="group" aria-label="Collection" hidden><button type="button" data-g="" aria-pressed="true">All</button><button type="button" data-g="women" aria-pressed="false">Women</button><button type="button" data-g="men" aria-pressed="false">Men</button></div><input type="search" id="shop-q" placeholder="Search products" aria-label="Search products" maxlength="60" autocomplete="off">'+
  '<select id="shop-k" aria-label="Category" hidden><option value="">All categories</option></select>'+
  '<select id="shop-s" aria-label="Sort products"><option value="new">Our order</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option><option value="az">Name: A to Z</option></select>'+
  '<span class="shop-n" id="shop-c" aria-live="polite"></span>';
const grid=document.createElement('ul');grid.className='shop-grid';
const none=document.createElement('p');none.className='mut c';none.hidden=true;none.textContent='No products match your search.';
const trust=document.createElement('p');trust.className='note shop-note';trust.hidden=true;
app.append(bar,grid,none,trust);

const card=p=>`<li><button type="button" class="sp${p.status==='out'?' out':''}" data-id="${esc(p.id)}"><span class="sp-im">${p.image_url?`<img src="${esc(p.image_url)}" alt="${esc(p.title)}" loading="lazy" decoding="async">`:PH}${ST[p.status]?`<span class="sp-tag">${ST[p.status]}</span>`:''}</span>`+
  `<span class="sp-b"><span class="sp-by">${esc((p.gender?GL[p.gender]+' ':'')+(p.cat||p.by))}</span><span class="sp-t">${esc(p.title)}</span><span class="sp-pr">${price(p)}</span><span class="sp-v">View details</span></span></button></li>`;

function view(){
  const k=q.trim().toLowerCase();
  const r=items.filter(p=>(!cat||(p.cats||[p.cat]).includes(cat))&&(!gen||p.gender===gen||p.gender==='unisex')&&(!k||(p.title+' '+p.description+' '+p.by+' '+p.cat).toLowerCase().includes(k)));
  if(sort==='lo')r.sort((a,b)=>a.price_cents-b.price_cents);
  else if(sort==='hi')r.sort((a,b)=>b.price_cents-a.price_cents);
  else if(sort==='az')r.sort((a,b)=>a.title.localeCompare(b.title));
  grid.innerHTML=r.map(card).join('');
  none.hidden=!(items.length&&!r.length);
  document.getElementById('shop-c').textContent=r.length+(r.length===1?' product':' products');
}

/* product detail dialog */
const dlg=document.createElement('dialog');dlg.id='pd';dlg.setAttribute('aria-labelledby','pd-t');document.body.append(dlg);
function open(id){
  const p=items.find(x=>x.id===String(id));if(!p)return;
  if(p.src==='v2'){window.hkShopV2&&window.hkShopV2.open(p);return}
  const adm=p.src==='admin',out=p.status==='out',pay=window.hkPay||{wa:WA_DEFAULT,info:'',methods:[]};
  const im=p.imgs.length?p.imgs:[''];
  const thumbs=im.length>1?'<div class="pd-th">'+im.map((u,i)=>`<button type="button" data-i="${i}" aria-label="Photo ${i+1}"${i?'':' aria-current="true"'}><img src="${esc(u)}" alt="" loading="lazy"></button>`).join('')+'</div>':'';
  let h='<button type="button" class="pd-x" aria-label="Close">\u2715</button><div class="pd-g"><div class="pd-im"><div class="pd-main">'+(im[0]?`<img src="${esc(im[0])}" alt="${esc(p.title)}" decoding="async">`:PH)+'</div>'+thumbs+'</div><div class="pd-tx">'+
    `<p class="pd-by">${esc((p.gender?GL[p.gender]+' ':'')+(p.cat||p.by))}</p><h3 id="pd-t">${esc(p.title)}</h3><p class="pd-pr">${price(p)}${ST[p.status]?` <span class="pd-badge">${ST[p.status]}</span>`:''}</p>`+
    (p.description?`<p class="pd-ds">${esc(p.description)}</p>`:'');
  if(adm&&!out&&p.colors.length)h+='<fieldset class="pd-var"><legend>Colour <b id="pd-cn"></b></legend><div class="pd-sw">'+p.colors.map(c=>`<label title="${esc(c.n)}"><input type="radio" name="pd-c" value="${esc(c.n)}"><span${c.hx?` style="--c:${esc(c.hx)}" aria-label="${esc(c.n)}"`:' class="tx"'}>${c.hx?'':esc(c.n)}</span></label>`).join('')+'</div></fieldset>';
  if(adm&&!out&&p.sizes.length)h+='<fieldset class="pd-var"><legend>Size</legend><div class="pd-sz">'+p.sizes.map(z=>`<label><input type="radio" name="pd-z" value="${esc(z)}"><span>${esc(z)}</span></label>`).join('')+'</div></fieldset>';
  if(adm&&!out&&(p.colors.length||p.sizes.length))h+='<p class="pd-err" id="pd-e" role="alert" hidden></p>';
  if(adm&&!out){
    h+='<div class="pd-ord"><label>Quantity<input type="number" id="pd-q" min="1" max="20" value="1" inputmode="numeric"></label>'+
      (pay.methods.length?`<label>How would you like to pay?<select id="pd-m">${pay.methods.map(m=>`<option>${esc(m.label)}</option>`).join('')}</select></label>`:'')+
      (p.price_cents>0?'<p class="pd-tot">Total: <b id="pd-t2"></b></p>':'')+'</div>';
  }
  if(adm&&pay.methods.length){
    h+='<ul class="pd-pay">'+pay.methods.map(m=>`<li><b>${esc(m.label)}</b>${m.note?`<span>${esc(m.note)}</span>`:''}</li>`).join('')+'</ul>';
  }
  if(adm&&pay.info)h+=`<p class="note">${esc(pay.info)}</p>`;
  if(!adm)h+='<p class="note">Service fee and total are shown at checkout.</p>';
  h+='<div class="pd-act">'+(out?'<button type="button" class="btn" disabled>Sold out</button>':adm?'<button type="button" class="btn pd-buy" data-order="1">'+(pay.methods.some(m=>m.k==='whatsapp')||!pay.methods.length?'Order on WhatsApp':'Send order by email')+'</button>':`<button type="button" class="btn pd-buy" data-buy="${esc(p.id)}">Buy now</button>`)+
    `<a class="btn" href="https://wa.me/${pay.wa}?text=${encodeURIComponent('Hi HIRIKETIYO, I have a question about: '+p.title)}" target="_blank" rel="noopener">Ask a question</a></div></div></div>`;
  dlg.innerHTML=h;dlg.dataset.id=p.id;
  const qe=dlg.querySelector('#pd-q'),me=dlg.querySelector('#pd-m'),te=dlg.querySelector('#pd-t2');
  const qty=()=>Math.min(20,Math.max(1,parseInt(qe&&qe.value,10)||1));
  const upd=()=>{if(te)te.textContent=LKR(p.price_cents*qty())};upd();
  if(qe)qe.addEventListener('input',upd);
  dlg._order=()=>{
    const zc=dlg.querySelector('input[name=pd-c]:checked'),zs=dlg.querySelector('input[name=pd-z]:checked'),er=dlg.querySelector('#pd-e');
    const miss=[p.colors.length&&!zc?'a colour':'',p.sizes.length&&!zs?'a size':''].filter(Boolean);
    if(miss.length){er.textContent='Please choose '+miss.join(' and ')+' first.';er.hidden=false;return}
    const n=qty(),lines=['Hi HIRIKETIYO, I would like to order:',n+' x '+p.title+(p.price_cents>0?' ('+LKR(p.price_cents)+' each)':'')];
    if(p.price_cents>0)lines.push('Total: '+LKR(p.price_cents*n));
    if(zs)lines.push('Size: '+zs.value);if(zc)lines.push('Colour: '+zc.value);
    if(me)lines.push('Payment: '+me.value);
    lines.push('','My name and delivery details:');
    const t=lines.join('\n');
    if(pay.methods.some(m=>m.k==='whatsapp')||!pay.methods.length)window.open('https://wa.me/'+pay.wa+'?text='+encodeURIComponent(t),'_blank','noopener');
    else location.href='mailto:hiriketiyo@gmail.com?subject='+encodeURIComponent('Order: '+p.title)+'&body='+encodeURIComponent(t);
  };
  dlg.showModal();
}
dlg.addEventListener('change',e=>{if(e.target.name==='pd-c'){const n=dlg.querySelector('#pd-cn');if(n)n.textContent=e.target.value}const er=dlg.querySelector('#pd-e');if(er)er.hidden=true});
dlg.addEventListener('click',e=>{
  if(e.target===dlg||e.target.closest('.pd-x')){dlg.close();return}
  const t=e.target.closest('.pd-th button');
  if(t){const p=items.find(x=>x.id===dlg.dataset.id);if(!p)return;
    dlg.querySelector('.pd-main').innerHTML=`<img src="${esc(p.imgs[+t.dataset.i])}" alt="${esc(p.title)}" decoding="async">`;
    dlg.querySelectorAll('.pd-th button').forEach(b=>b.removeAttribute('aria-current'));t.setAttribute('aria-current','true');return}
  if(e.target.closest('[data-order]')){dlg._order&&dlg._order();return}
  const b=e.target.closest('[data-buy]');if(!b)return;
  const p=items.find(x=>x.id===b.dataset.buy);dlg.close();
  if(p&&p.raw&&window.hkCheckout)window.hkCheckout(p.raw);
});
grid.addEventListener('click',e=>{const b=e.target.closest('.sp');if(b)open(b.dataset.id)});
bar.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;gen=b.dataset.g;bar.querySelectorAll('[data-g]').forEach(x=>x.setAttribute('aria-pressed',x===b));view()});
bar.addEventListener('input',e=>{if(e.target.id==='shop-q'){q=e.target.value;view()}});
bar.addEventListener('change',e=>{if(e.target.id==='shop-s'){sort=e.target.value;view()}if(e.target.id==='shop-k'){cat=e.target.value;view()}});
window.hkShop={open};

window.hkProducts.then(list=>{
  items=list;if(!items.length)return;
  window.hkShopV2&&window.hkShopV2.init(app,items);
  if(empty)empty.hidden=true;bar.hidden=false;
  const oc=window.hkCats||[],cs=[...new Set(items.flatMap(p=>p.cats||[p.cat]).filter(Boolean))].sort((a,b)=>{const x=oc.indexOf(a),y=oc.indexOf(b);return (x<0?999:x)-(y<0?999:y)});
  if(cs.length){const k=document.getElementById('shop-k');k.hidden=false;cs.forEach(c=>k.append(new Option(c,c)))}
  if(items.some(p=>p.gender))document.getElementById('shop-g').hidden=false;
  const pay=window.hkPay;
  trust.textContent=items.some(p=>p.src==='admin')&&pay&&pay.methods.length?'Payment options: '+pay.methods.map(m=>m.label).join(', ')+'. Open a product to see how to order.':'Secure checkout. The service fee and your total are shown before you pay.';
  trust.hidden=false;view();
});
})();
