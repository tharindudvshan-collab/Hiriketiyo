/* HIRIKETIYO brand name: every place the name is written in text becomes the real logo wordmark
   (same lettering, same maroon / gold / green colours as the logo). The real text stays inside the span,
   so search engines, screen readers, copy/paste and Admin Studio editing still work.
   Emails and web addresses (hiriketiyo@gmail.com, www.hiriketiyo.com) are left as normal text. */
(()=>{
const RE=/(?<![\w@./-])hiriketiyo(?![\w@-]|\.[a-z])/gi;
const SKIP=new Set(['SCRIPT','STYLE','TEXTAREA','INPUT','OPTION','SELECT','TITLE','NOSCRIPT','SVG','CODE']);
function ok(n){for(let p=n.parentElement;p;p=p.parentElement){
  if(SKIP.has(p.tagName.toUpperCase())||p.classList.contains('bw')||p.isContentEditable||p.hasAttribute('data-nobw'))return false;
  if(p.tagName==='A'&&/^mailto:/i.test(p.getAttribute('href')||''))return false}
  return true}
function wrap(root){
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>(n.nodeValue.length>=10&&/hiriketiyo/i.test(n.nodeValue)&&ok(n))?1:2});
  const hit=[];for(let n=w.nextNode();n;n=w.nextNode())hit.push(n);
  hit.forEach(n=>{const t=n.nodeValue,f=document.createDocumentFragment();let last=0,m;RE.lastIndex=0;
    while((m=RE.exec(t))){if(m.index>last)f.append(t.slice(last,m.index));
      const s=document.createElement('span');s.className='bw';s.textContent=m[0];f.append(s);last=m.index+m[0].length}
    if(!last)return;if(last<t.length)f.append(t.slice(last));n.replaceWith(f)})}
let q=0;const run=()=>{q=0;wrap(document.body)};
const ask=()=>{if(!q)q=requestAnimationFrame(run)};
run();
new MutationObserver(ask).observe(document.body,{childList:true,subtree:true,characterData:true});
})();
