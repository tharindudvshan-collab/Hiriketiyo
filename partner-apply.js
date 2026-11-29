/* HIRIKETIYO: sends the "Become a local experience partner" form to Supabase
   (RPC submit_partner_application, see supabase-partner-applications.sql).
   The browser never writes to a table directly; the database function validates and rate-limits. */
(()=>{
const URL_='https://ojitwdejlhbvlnmsbwyy.supabase.co',
KEY_='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9qaXR3ZGVqbGhidmxubXNid3l5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU2MDM5NDksImV4cCI6MjExMTE3OTk0OX0.H1rISXmhlAXKB8OLkfYVb7JTTRLJ9TcxKih99FwPqZk',
WA='94717505506';
const ERR={invalid_name:'Please enter your business name (at least 2 letters).',invalid_type:'Please choose a service type.',invalid_email:'Please check your email address.',invalid_phone:'Please check your phone number (digits, + and spaces only).',rate_limited:'We already have several applications from this email. Please wait a day or contact us on WhatsApp.'};
function say(f,t,k,extra){const m=f.querySelector('.msg');if(!m)return;m.replaceChildren(document.createTextNode(t));if(extra)m.append(' ',extra);m.className='msg note show '+(k||'');m.setAttribute('role',k==='err'?'alert':'status')}
function wa(f){const d=Object.fromEntries(new FormData(f));const t=['Partner application','Business: '+(d.name||''),'Type: '+((f.querySelector('select[name=type] option:checked')||{}).textContent||''),'Email: '+(d.email||''),'Phone: '+(d.phone||'')].join('\n');
  const a=document.createElement('a');a.href='https://wa.me/'+WA+'?text='+encodeURIComponent(t);a.target='_blank';a.rel='noopener';a.textContent='Send it on WhatsApp instead';return a}
async function send(f){
  const b=f.querySelector('button.btn'),d=Object.fromEntries(new FormData(f)),lab=b.textContent;
  if(!f.checkValidity()){f.reportValidity();return}
  b.disabled=true;b.textContent='Sending…';f.setAttribute('aria-busy','true');
  const ac=new AbortController(),to=setTimeout(()=>ac.abort(),15000);
  try{
    const r=await fetch(URL_+'/rest/v1/rpc/submit_partner_application',{method:'POST',signal:ac.signal,headers:{'Content-Type':'application/json',apikey:KEY_,Authorization:'Bearer '+KEY_},
      body:JSON.stringify({p_name:d.name||'',p_type:d.type||'',p_email:d.email||'',p_phone:d.phone||null,p_hp:d.website||null,p_source:'website'})});
    const j=await r.json().catch(()=>null);
    if(r.ok&&j&&j.ok){say(f,'Application received. We will contact you after review.','ok');f.reset()}
    else if(j&&j.error&&ERR[j.error])say(f,ERR[j.error],'err',j.error==='rate_limited'?wa(f):null);
    else throw new Error('save failed')
  }catch(e){say(f,'We could not send your application just now.','err',wa(f))}
  finally{clearTimeout(to);b.disabled=false;b.textContent=lab;f.removeAttribute('aria-busy')}
}
/* capture phase on document: runs before any other submit handler, so the form is never handled twice */
document.addEventListener('submit',e=>{const f=e.target;if(!(f instanceof HTMLFormElement)||!f.matches('#partner form'))return;e.preventDefault();e.stopImmediatePropagation();send(f)},true);
})();
