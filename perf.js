/* HIRIKETIYO: keeps the site light.
   1) every animation stops while the tab is hidden
   2) decorative loops (kites, ticker, hero zoom) only run while they are on screen
   3) "lite" mode for data-saver / very low-memory devices */
(()=>{const d=document.documentElement;
document.addEventListener('visibilitychange',()=>d.classList.toggle('tab-off',document.hidden));
if('IntersectionObserver'in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>e.target.toggleAttribute('data-off',!e.isIntersecting)),{rootMargin:'160px'});
  const seen=new WeakSet(),watch=()=>document.querySelectorAll('.fkites,.pl-t,.hero-bg,.dhero,.logo3d').forEach(el=>{if(!seen.has(el)){seen.add(el);io.observe(el)}});
  watch();addEventListener('hashchange',()=>setTimeout(watch,0));addEventListener('load',watch);
}
/* a photo that fails to load never leaves an empty box: the tinted placeholder shows instead (a missing smaller copy is retried once by responsive-img.js) */
document.addEventListener('error',e=>{const i=e.target;if(i&&i.tagName==='IMG'&&i.hasAttribute('src')&&i.closest('.dcat .im, .dpl .ph'))i.removeAttribute('src')},true);
const c=navigator.connection||{};
if(c.saveData||(navigator.deviceMemory&&navigator.deviceMemory<=2))d.classList.add('lite');
})();
