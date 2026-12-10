/* HIRIKETIYO shop v2: colour/size variants, live stock, cart, wishlist, accounts, guest checkout, order tracking.
   Data: Supabase tables from supabase-shop-v2.sql. Prices are re-checked on the server by place_order(); the browser only sends variant ids and quantities.
   Loads after shop.js (which calls hkShopV2.init and hkShopV2.open). */
(()=>{
const sb=window.hkSb;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LKR=c=>'LKR '+(c/100).toLocaleString('en-LK',{minimumFractionDigits:2,maximumFractionDigits:2});
const ld=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let cart=ld('hk_cart',[]),wish=ld('hk_wish',[]),user=null,V={},P={},cur=null,sel={};
const st=document.createElement('style');
st.textContent=`.hk2{border:0;border-radius:14px;padding:0;max-width:min(920px,94vw);width:100%;max-height:92vh;overflow:auto;background:var(--bg,#fffdf8);color:inherit}.hk2::backdrop{background:rgba(10,30,40,.55)}
.hk2 .b{padding:22px}.hk2 .g{display:grid;grid-template-columns:1fr 1fr;gap:24px}@media(max-width:700px){.hk2 .g{grid-template-columns:1fr}}
.hk2 .m img{width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:10px}.hk2 .th{display:flex;gap:6px;margin-top:8px}.hk2 .th img{width:56px;height:56px;object-fit:cover;border-radius:6px;cursor:pointer;opacity:.65}.hk2 .th .on{opacity:1;outline:2px solid currentColor}
.hk2 .sw,.hk2 .sz{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 14px}.hk2 .sw button{width:34px;height:34px;border-radius:50%;border:1px solid #0003;background:var(--c);cursor:pointer}
.hk2 .sz button{min-width:46px;padding:8px 12px;border:1px solid #0004;background:none;border-radius:8px;cursor:pointer;color:inherit;font:inherit}
.hk2 [aria-pressed=true]{outline:2px solid currentColor;outline-offset:2px;font-weight:700}.hk2 [disabled]{opacity:.35;text-decoration:line-through;cursor:not-allowed}
.hk2 input,.hk2 select{width:100%;padding:10px;margin:4px 0 10px;border:1px solid #0004;border-radius:8px;font:inherit;background:#fff;color:#111;box-sizing:border-box}
.hk2 .ln{display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid #0002}.hk2 .ln img{width:64px;height:64px;object-fit:cover;border-radius:8px}.hk2 .ln>div{flex:1}
.hk2 .stk.ok{color:#2f5a45}.hk2 .stk.low{color:#b45309}.hk2 .stk.out{color:#a3262a}.hk2 .er{color:#a3262a}.hk2 .row{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}.hk2 .q{width:80px}
.shop-tools{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;margin-bottom:14px}`;
document.head.append(st);
const mk=id=>{const d=document.createElement('dialog');d.id=id;d.className='hk2';document.body.append(d);d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))d.close()});return d};
const dp=mk('pv'),dc=mk('pc'),da=mk('pa'),dt=mk('pt'),dw=mk('pw');
const X='<button type="button" class="btn" data-x style="float:right" aria-label="Close">\u2715</button>';
const vOf=(p,c,z)=>p.vs.find(v=>v.color===c&&v.size===z);

/* ---------- product dialog: colour -> images, sizes, price and stock update with no reload ---------- */
function draw(){
  const p=cur,imgs=(p.ci[sel.c]&&p.ci[sel.c].length)?p.ci[sel.c]:p.imgs;if(sel.i>=imgs.length)sel.i=0;
  const rows=p.vs.filter(v=>v.color===sel.c),v=vOf(p,sel.c,sel.z);
  const pr=v?v.price:Math.min(...rows.map(r=>r.price));
  const left=v?v.stock:rows.reduce((a,r)=>a+r.stock,0);
  const stk=left<=0?['out','Sold out']:left<=5?['low','Only '+left+' left']:['ok','In stock'];
  const sale=p.compare>pr;
  dp.innerHTML=`<div class="b">${X}<div class="g"><div><div class="m">${imgs[sel.i]?`<img src="${esc(imgs[sel.i])}" alt="${esc(p.title)}">`:''}</div>`+
   (imgs.length>1?`<div class="th">${imgs.map((u,i)=>`<img src="${esc(u)}" alt="" data-a="img" data-i="${i}" class="${i===sel.i?'on':''}">`).join('')}</div>`:'')+
   `</div><div><p class="mut">${esc(p.by&&p.by!=='HIRIKETIYO'?p.by+' · '+p.cat:p.cat)}</p><h3>${esc(p.title)}</h3>`+
   `<p><b>${LKR(pr)}</b>${sale?` <s>${LKR(p.compare)}</s> <b>-${Math.round((1-pr/p.compare)*100)}%</b>`:''}</p>`+
   (p.description?`<p>${esc(p.description)}</p>`:'')+
   (p.colors.length?`<p><b>Colour: ${esc(sel.c)}</b></p><div class="sw">${p.colors.map(c=>`<button type="button" data-a="col" data-v="${esc(c.n)}" aria-pressed="${c.n===sel.c}" aria-label="${esc(c.n)}" title="${esc(c.n)}" style="--c:${esc(c.hx||'#ccc')}"></button>`).join('')}</div>`:'')+
   (p.sizes.length?`<p><b>Size</b></p><div class="sz">${p.sizes.map(z=>{const x=vOf(p,sel.c,z);return `<button type="button" data-a="sz" data-v="${esc(z)}" aria-pressed="${z===sel.z}"${x&&x.stock>0?'':' disabled'}>${esc(z)}</button>`}).join('')}</div>`:'')+
   `<p class="stk ${stk[0]}" aria-live="polite">${stk[1]}${v&&v.sku?` <small>· SKU ${esc(v.sku)}</small>`:''}</p>`+
   `<label>Quantity<input class="q" id="q" type="number" min="1" max="${Math.max(1,Math.min(20,left))}" value="${sel.q}" inputmode="numeric"></label><p class="er" id="e" role="alert" hidden></p>`+
   `<div class="row"><button type="button" class="btn" data-a="add"${left<=0?' disabled':''}>Add to cart</button><button type="button" class="btn" data-a="wish" aria-pressed="${wish.includes(p.pid)}">${wish.includes(p.pid)?'\u2665 Saved':'\u2661 Save'}</button></div></div></div></div>`;
}
function openP(p){cur=p;sel={c:p.colors[0]?p.colors[0].n:'',z:'',q:1,i:0};draw();dp.showModal();
  sb.from('shop_variants').select('id,stock,price_cents').eq('product_id',p.pid).then(r=>{(r.data||[]).forEach(x=>upd(x));if(cur===p&&dp.open)draw()},()=>{})}
const upd=x=>{const o=V[x.id];if(o){o.v.stock=x.stock;if(x.price_cents!=null)o.v.price=x.price_cents}};
dp.addEventListener('input',e=>{if(e.target.id==='q')sel.q=Math.min(+e.target.max||20,Math.max(1,parseInt(e.target.value,10)||1))});
dp.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||!cur)return;const a=b.dataset.a,p=cur;
  if(a==='col'){sel.c=b.dataset.v;sel.i=0;if(!vOf(p,sel.c,sel.z)||vOf(p,sel.c,sel.z).stock<=0)sel.z='';draw()}
  else if(a==='sz'){sel.z=b.dataset.v;draw()}
  else if(a==='img'){sel.i=+b.dataset.i;draw()}
  else if(a==='wish'){toggleWish(p.pid);draw()}
  else if(a==='add'){const v=vOf(p,sel.c,sel.z),er=dp.querySelector('#e');
    if(!v){er.textContent='Please choose a size first.';er.hidden=false;return}
    if(v.stock<=0)return;addCart(v.id,sel.q);dp.close();openCart()}});

/* ---------- cart ---------- */
const save=()=>{sv('hk_cart',cart);const n=cart.reduce((a,l)=>a+l.q,0),b=document.getElementById('hk-cb');if(b)b.textContent='Cart ('+n+')'};
function addCart(id,q){const o=V[id];if(!o)return;const l=cart.find(x=>x.v===id);const n=Math.min(o.v.stock,20,(l?l.q:0)+q);l?l.q=n:cart.push({v:id,q:n});save()}
function openCart(){
  cart=cart.filter(l=>V[l.v]);
  const sub=cart.reduce((a,l)=>a+V[l.v].v.price*l.q,0);
  dc.innerHTML=`<div class="b">${X}<h3>Your cart</h3>`+(cart.length?cart.map(l=>{const {p,v}=V[l.v],im=(p.ci[v.color]&&p.ci[v.color][0])||p.imgs[0]||'';
    return `<div class="ln">${im?`<img src="${esc(im)}" alt="">`:''}<div><b>${esc(p.title)}</b><br><small>${esc([v.color,v.size].filter(Boolean).join(' / '))}</small><br>${LKR(v.price)}</div>`+
    `<div><button type="button" class="btn" data-c="-" data-v="${l.v}" aria-label="Fewer">\u2212</button> ${l.q} <button type="button" class="btn" data-c="+" data-v="${l.v}" aria-label="More">+</button> <button type="button" class="btn" data-c="x" data-v="${l.v}" aria-label="Remove">\u2715</button></div></div>`}).join('')+
    `<p><b>Subtotal: ${LKR(sub)}</b><br><small>Shipping and any discount are calculated securely when you place the order.</small></p>
<form id="co"><label>Full name<input name="name" required maxlength="80" autocomplete="name"></label><label>Email<input name="email" type="email" required autocomplete="email" value="${esc(user?user.email:'')}"></label><label>Phone (with country code)<input name="phone" type="tel" required autocomplete="tel"></label>
<label>Country<select name="country"><option value="LK">Sri Lanka</option><option value="IN">India</option><option value="MV">Maldives</option><option value="AU">Australia</option><option value="GB">United Kingdom</option><option value="US">United States</option><option value="CA">Canada</option><option value="DE">Germany</option><option value="FR">France</option><option value="NL">Netherlands</option><option value="AE">United Arab Emirates</option><option value="SG">Singapore</option><option value="XX">Other country</option></select></label>
<label>Address<input name="line1" required maxlength="120" autocomplete="address-line1"></label><label>City<input name="city" required maxlength="60"></label><label>Postal code<input name="postal" maxlength="12"></label><label>Discount code (optional)<input name="code" maxlength="30"></label>
<p class="er" id="ce" role="alert" hidden></p><button class="btn" type="submit">Place order${user?'':' as guest'}</button></form>`:'<p>Your cart is empty.</p>')+'</div>';
  if(!dc.open)dc.showModal();
}
dc.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;const l=cart.find(x=>x.v===b.dataset.v);if(!l)return;
  if(b.dataset.c==='x')cart=cart.filter(x=>x!==l);else l.q=Math.max(1,Math.min(V[l.v].v.stock,20,l.q+(b.dataset.c==='+'?1:-1)));save();openCart()});
dc.addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.target),btn=e.target.querySelector('[type=submit]'),er=dc.querySelector('#ce');
  btn.disabled=true;er.hidden=true;
  const cn=e.target.country.selectedOptions[0].textContent;
  const r=await sb.rpc('place_order',{p_items:cart.map(l=>({variant_id:l.v,qty:l.q})),p_email:f.get('email'),p_name:f.get('name'),p_phone:f.get('phone'),p_country:f.get('country'),
    p_address:{line1:f.get('line1'),city:f.get('city'),postal:f.get('postal'),country:cn},p_code:f.get('code')||null});
  if(r.error||!r.data||!r.data[0]){er.textContent=(r.error&&r.error.message)||'Could not place the order. Please try again.';er.hidden=false;btn.disabled=false;return}
  const o=r.data[0];cart=[];save();
  if(window.hkPayHere&&window.hkPayHere.start){try{await window.hkPayHere.start(o);return}catch(x){}}   /* PayHere (step 3) */
  const pay=window.hkPay||{wa:'94717505506',info:'',methods:[]};
  dc.innerHTML=`<div class="b">${X}<h3>Order received</h3><p>Order number: <b>${esc(o.order_no)}</b><br>Total (including shipping): <b>${LKR(o.total_cents)}</b></p><p>Your items are reserved. Payment is still pending.</p>`+
   (pay.info?`<p>${esc(pay.info)}</p>`:'')+`<div class="row"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${pay.wa}?text=${encodeURIComponent('Hi HIRIKETIYO, I placed order '+o.order_no+' ('+LKR(o.total_cents)+'). How do I pay?')}">Arrange payment on WhatsApp</a></div></div>`;
});

/* ---------- wishlist ---------- */
function toggleWish(pid){const i=wish.indexOf(pid),on=i<0;on?wish.push(pid):wish.splice(i,1);sv('hk_wish',wish);
  if(user)on?sb.from('shop_wishlist').insert({product_id:pid}).then(()=>{},()=>{}):sb.from('shop_wishlist').delete().eq('product_id',pid).then(()=>{},()=>{})}
function openWish(){const l=Object.values(P).filter(p=>wish.includes(p.pid));
  dw.innerHTML=`<div class="b">${X}<h3>Saved items</h3>`+(l.length?l.map(p=>`<div class="ln">${p.image_url?`<img src="${esc(p.image_url)}" alt="">`:''}<div><b>${esc(p.title)}</b><br>${LKR(p.price_cents)}</div><button type="button" class="btn" data-w="${esc(p.id)}">View</button></div>`).join(''):'<p>Nothing saved yet. Use \u201cSave\u201d on any product.</p>')+'</div>';dw.showModal()}
dw.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(b){dw.close();openP(P[b.dataset.w])}});

/* ---------- account (optional: guests can always check out) ---------- */
function openAcct(msg){da.innerHTML=`<div class="b">${X}<h3>${user?'Your account':'Sign in or create an account'}</h3>`+(user?`<p>${esc(user.email)}</p><p>Your saved items sync across devices.</p><button type="button" class="btn" data-o="out">Sign out</button>`:
  `<form id="af"><label>Email<input name="email" type="email" required autocomplete="email"></label><label>Password (8+ characters)<input name="pw" type="password" minlength="8" required autocomplete="current-password"></label><p class="er" id="ae" role="alert"${msg?'':' hidden'}>${esc(msg||'')}</p><div class="row"><button class="btn" type="submit" data-m="in">Sign in</button><button class="btn" type="submit" data-m="up">Create account</button></div></form>`)+'</div>';if(!da.open)da.showModal()}
let mode='in';da.addEventListener('click',e=>{const m=e.target.closest('[data-m]');if(m)mode=m.dataset.m;if(e.target.closest('[data-o]')){sb.auth.signOut().then(()=>da.close())}});
da.addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.target),c={email:f.get('email'),password:f.get('pw')};
  const r=mode==='up'?await sb.auth.signUp(c):await sb.auth.signInWithPassword(c);const er=da.querySelector('#ae');
  if(r.error){er.textContent=r.error.message;er.hidden=false;return}
  if(mode==='up'&&!r.data.session){er.textContent='Check your email to confirm your account, then sign in.';er.hidden=false;return}da.close()});
async function setUser(s){user=s&&s.user||null;const b=document.getElementById('hk-ab');if(b)b.textContent=user?'Account':'Sign in';
  if(user){const r=await sb.from('shop_wishlist').select('product_id');const srv=(r.data||[]).map(x=>x.product_id);
    const add=wish.filter(x=>!srv.includes(x));if(add.length)await sb.from('shop_wishlist').upsert(add.map(product_id=>({product_id})));
    wish=[...new Set(srv.concat(wish))];sv('hk_wish',wish)}}
if(sb){sb.auth.getSession().then(r=>setUser(r.data.session));sb.auth.onAuthStateChange((_e,s)=>setTimeout(()=>setUser(s),0))}

/* ---------- order tracking (needs order number + email) ---------- */
function openTrack(){dt.innerHTML=`<div class="b">${X}<h3>Track your order</h3><form id="tf"><label>Order number<input name="no" required placeholder="HK-1001" maxlength="20"></label><label>Email used at checkout<input name="email" type="email" required></label><button class="btn" type="submit">Track</button></form><div id="tr" aria-live="polite"></div></div>`;dt.showModal()}
dt.addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.target),o=dt.querySelector('#tr');
  const r=await sb.rpc('track_order',{p_no:f.get('no'),p_email:f.get('email')});const x=r.data&&r.data[0];
  o.innerHTML=x?`<p><b>${esc(x.order_no)}</b><br>Payment: ${esc(x.payment_status)}<br>Status: ${esc(x.fulfil_status)}${x.tracking_no?`<br>Tracking: ${esc((x.carrier||'')+' '+x.tracking_no)}`:''}<br>Total: ${LKR(x.total_cents)}</p>`:'<p class="er">No order found with those details.</p>'});

/* ---------- hooks used by shop.js ---------- */
function init(app,list){
  list.filter(p=>p.src==='v2').forEach(p=>{P[p.id]=p;p.vs.forEach(v=>V[v.id]={p,v})});
  if(!Object.keys(P).length||!app||document.querySelector('.shop-tools'))return;
  const t=document.createElement('div');t.className='shop-tools';
  t.innerHTML='<button type="button" class="btn" data-t="cart" id="hk-cb">Cart (0)</button><button type="button" class="btn" data-t="wish">\u2661 Saved</button><button type="button" class="btn" data-t="track">Track order</button><button type="button" class="btn" data-t="acct" id="hk-ab">Sign in</button>';
  t.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;({cart:openCart,wish:openWish,track:openTrack,acct:()=>openAcct()})[b.dataset.t]()});
  app.prepend(t);save();setUser(user&&{user});
  if(sb&&sb.channel)sb.channel('hk-stock').on('postgres_changes',{event:'UPDATE',schema:'public',table:'shop_variants'},m=>{upd(m.new);if(dp.open&&cur)draw()}).subscribe();
}
window.hkShopV2={init,open:openP};
})();
