/* HIRIKETIYO: automatic responsive photos.
   Admin Studio saves every photo as a set: the main file plus smaller copies named  <name>_r<width><h|p>-<size>.webp
   (h = hero: copies at 1200 and 1920 px; p = other photos: copies at 640 and 1000 px).
   This script gives each such <img> a srcset, so a phone downloads the small copy and a big or retina screen gets the full one.
   Photos saved earlier (no _r in the name) are left exactly as they are. If a copy is ever missing, the image falls back to the main file. */
(()=>{
const RX=/^(.*_r(\d{3,5})([hp]))\.(webp|jpe?g|png|avif)(\?.*)?$/i,VS={h:[1200,1920],p:[640,1000]};
function fix(img){
  const s=img.getAttribute('src');if(!s||img.dataset.rs===s)return;
  const m=RX.exec(s);if(!m)return;
  const base=m[1],W=+m[2],t=m[3].toLowerCase(),q=m[5]||'';
  img.dataset.rs=s;
  const list=VS[t].filter(v=>v<W*.9).map(v=>base+'-'+v+'.webp'+q+' '+v+'w');
  if(!list.length)return;
  list.push(s+' '+W+'w');
  img.setAttribute('srcset',list.join(', '));
  img.setAttribute('sizes',t==='h'?'100vw':(img.clientWidth>40?img.clientWidth+'px':'(max-width:700px) 100vw, 480px'));
  img.addEventListener('error',()=>{img.removeAttribute('srcset');img.removeAttribute('sizes');img.src=s},{once:true});
}
const scan=root=>{(root.nodeType===1&&root.tagName==='IMG'?[root]:root.querySelectorAll?root.querySelectorAll('img'):[]).forEach(fix)};
let queued=false;const pending=new Set();
const flush=()=>{queued=false;pending.forEach(scan);pending.clear()};
new MutationObserver(ms=>{ms.forEach(m=>{if(m.type==='attributes')pending.add(m.target);else m.addedNodes.forEach(n=>n.nodeType===1&&pending.add(n))});
  if(!queued){queued=true;requestAnimationFrame(flush)}}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src']});
scan(document);
})();
