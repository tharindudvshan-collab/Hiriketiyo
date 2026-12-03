/* HIRIKETIYO brand name: every place the name is written in text becomes the real logo wordmark
   (same lettering, same maroon / gold / green colours as the logo). The real text stays inside the span,
   so search engines, screen readers, copy/paste and Admin Studio editing still work.
   Emails and web addresses (hiriketiyo@gmail.com, www.hiriketiyo.com) are left as normal text.

   v77: idempotent + duplicate-proof.
   - never wraps the same name twice (nested .bw are flattened)
   - if two wordmarks end up side by side (e.g. another script re-inserts the text next to an
     existing .bw), the extra one is removed, so the name shows exactly ONCE
   - the MutationObserver is paused while we edit, so we can never trigger ourselves in a loop */
(()=>{
const RE=/(?<![\w@./-])hiriketiyo(?![\w@-]|\.[a-z])/gi;
const SKIP=new Set(['SCRIPT','STYLE','TEXTAREA','INPUT','OPTION','SELECT','TITLE','NOSCRIPT','SVG','CODE']);
const isBw=n=>!!n&&n.nodeType===1&&n.classList.contains('bw');

function ok(n){
  for(let p=n.parentElement;p;p=p.parentElement){
    if(SKIP.has(p.tagName.toUpperCase())||p.classList.contains('bw')||p.isContentEditable||p.hasAttribute('data-nobw'))return false;
    if(p.tagName==='A'&&/^mailto:/i.test(p.getAttribute('href')||''))return false;
  }
  return true;
}

function wrap(root){
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{
    acceptNode:n=>(n.nodeValue.length>=10&&/hiriketiyo/i.test(n.nodeValue)&&ok(n))?1:2});
  const hit=[];for(let n=w.nextNode();n;n=w.nextNode())hit.push(n);
  hit.forEach(n=>{
    const t=n.nodeValue,f=document.createDocumentFragment();let last=0,m;RE.lastIndex=0;
    while((m=RE.exec(t))){
      if(m.index>last)f.append(t.slice(last,m.index));
      const s=document.createElement('span');s.className='bw';s.textContent=m[0];f.append(s);
      last=m.index+m[0].length;
    }
    if(!last)return;
    if(last<t.length)f.append(t.slice(last));
    n.replaceWith(f);
  });
}

function dedupe(root){
  /* 1) a wordmark inside a wordmark -> plain text again */
  root.querySelectorAll('.bw .bw').forEach(s=>s.replaceWith(document.createTextNode(s.textContent)));
  /* 2) two wordmarks side by side (only spaces between) -> keep the first only */
  root.querySelectorAll('.bw').forEach(s=>{
    if(!s.isConnected)return;
    let nx=s.nextSibling;
    while(nx&&nx.nodeType===3&&!nx.nodeValue.trim())nx=nx.nextSibling;
    if(isBw(nx)){
      for(let x=s.nextSibling;x&&x!==nx;){const y=x.nextSibling;x.remove();x=y}
      nx.remove();
    }
  });
}

const obs=new MutationObserver(()=>ask());
const watch=()=>obs.observe(document.body,{childList:true,subtree:true,characterData:true});
let q=0;
function run(){
  q=0;
  obs.disconnect();              /* pause: our own edits must not re-trigger us */
  try{wrap(document.body);dedupe(document.body)}finally{watch()}
}
function ask(){if(!q)q=requestAnimationFrame(run)}

/* v78: never-blank fallback.
   The wordmark is a PNG (assets/brand-wordmark-color*.png). If it cannot load, the name used to vanish.
   Now: (a) inline .bw names switch to styled real text (html.bw-text, see ceylon.css v78),
        (b) broken logo <img class="wmk|hf-wm"> are hidden and a text logo is inserted next to them.
   The <img> is hidden, not removed, so logo3d.js and other scripts keep their references. */
const root=document.documentElement;
{const im=new Image();im.onerror=()=>root.classList.add('bw-text');im.src='assets/brand-wordmark-color-692.png'}
function textLogo(img){
  if(img.dataset.bwFb)return;img.dataset.bwFb='1';
  const s=document.createElement('span');
  s.className='bw-logo';s.setAttribute('role','img');s.setAttribute('aria-label',img.alt||'HIRIKETIYO');
  s.setAttribute('data-nobw','');s.textContent='HIRIKETIYO';
  img.classList.add('bw-gone');img.after(s);
}
const LOGO='img.wmk,img.hf-wm';
document.addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='IMG'&&t.matches(LOGO))textLogo(t)},true);
function scanLogos(){document.querySelectorAll(LOGO).forEach(i=>{if(i.complete&&i.naturalWidth===0)textLogo(i)})}
scanLogos();addEventListener('load',scanLogos);
run();
})();
