/* HIRIKETIYO seasonal themes. Reads Supabase site_theme key "season" (set in Admin Studio > Seasons).
   Load after data.js. Test any season with  index.html?season=christmas  */
(()=>{
const D=[
{id:'christmas',name:'Christmas',emoji:'\u{1F384}',from:'12-01',to:'12-26',deco:'snow',banner:'Merry Christmas from Hiriketiya! Sun, surf and sparkle.',c1:'#0f6b46',c2:'#e2bf6a',c3:'#c0392b',v:{'--ink':'#0b2a1c','--sea':'#0b2a1c','--foam':'#e6f2e9','--sand':'#f6eddc','--bg':'#f4f8f2','--paper':'#f4f8f2'}},
{id:'newyear',name:'New Year',emoji:'\u{1F386}',from:'12-27',to:'01-05',deco:'confetti',banner:'Happy New Year! Wishing you waves and wonders in the year ahead.',c1:'#1d3a8a',c2:'#e0b53a',c3:'#e14d8a',v:{'--ink':'#0a1233','--sea':'#0a1233','--foam':'#dfe6fb','--bg':'#f2f4fb','--paper':'#f2f4fb'}},
{id:'avurudu',name:'Sinhala & Tamil New Year',emoji:'\u{1FA94}',from:'04-10',to:'04-16',deco:'confetti',banner:'Subha Aluth Avuruddak! Happy Sinhala & Tamil New Year.',c1:'#c2410c',c2:'#e8b830',c3:'#b91c1c',v:{'--ink':'#3a1405','--sea':'#3a1405','--foam':'#fde6c8','--bg':'#fff7ec','--paper':'#fff7ec'}},
{id:'vesak',name:'Vesak',emoji:'\u{1F3EE}',from:'05-01',to:'05-31',deco:'lanterns',banner:'Happy Vesak. May your journey be filled with light and peace.',c1:'#b7791f',c2:'#f2c94c',c3:'#e17055',v:{'--ink':'#2b1d05','--sea':'#2b1d05','--foam':'#fbf0c9','--bg':'#fffaf0','--paper':'#fffaf0'}}];
window.hkSeasonDefs=D;
if(window.HK_NOSEASON)return;
const two=n=>('0'+n).slice(-2),md=d=>two(d.getMonth()+1)+'-'+two(d.getDate());
const within=(t,f,e)=>f<=e?t>=f&&t<=e:t>=f||t<=e;
function pick(cfg){const m=(cfg&&cfg.mode)||'auto';if(m==='off')return null;
  const list=D.map(d=>Object.assign({},d,((cfg&&cfg.s)||{})[d.id]||{})),q=new URLSearchParams(location.search).get('season');
  if(q)return list.find(x=>x.id===q)||null;
  if(m!=='auto')return list.find(x=>x.id===m)||null;
  const t=md(new Date());return list.find(x=>x.on!==false&&within(t,x.from,x.to))||null}
const CH={snow:['\u2744','\u2745','\u2022'],confetti:['\u25A0','\u25CF','\u25B2','\u2726'],lanterns:['\u{1F3EE}']};
function apply(s){
  const r=document.documentElement.style,v=Object.assign({},s.v||{},{'--teal':s.c1,'--gold':s.c2,'--coral':s.c3});
  Object.keys(v).forEach(k=>v[k]&&r.setProperty(k,v[k],'important'));
  document.documentElement.dataset.season=s.id;
  const st=document.createElement('style');st.textContent='#hk-ss{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:90;background:var(--teal);color:#fff;border-radius:99px;padding:9px 12px 9px 18px;font:600 .85rem/1.3 var(--sans,system-ui);box-shadow:0 6px 24px #0004;display:flex;gap:10px;align-items:center;max-width:92vw}#hk-ss button{background:#fff3;color:#fff;border:0;border-radius:50%;width:24px;height:24px;cursor:pointer}#hk-sd{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:80}#hk-sd i{position:absolute;top:-8vh;font-style:normal;color:#fff;text-shadow:0 0 3px #0006;animation:hkfall linear infinite}#hk-sd.up i{top:auto;bottom:-10vh;animation-name:hkrise}@keyframes hkfall{to{transform:translate3d(var(--dx),112vh,0) rotate(360deg)}}@keyframes hkrise{to{transform:translate3d(var(--dx),-112vh,0) rotate(30deg)}}';
  document.head.append(st);
  if(s.banner&&!sessionStorage.getItem('hkss-'+s.id)){const b=document.createElement('div');b.id='hk-ss';b.setAttribute('role','status');
    const t=document.createElement('span');t.textContent=(s.emoji||'')+' '+s.banner;const x=document.createElement('button');x.type='button';x.setAttribute('aria-label','Close');x.textContent='\u2715';
    x.onclick=()=>{b.remove();try{sessionStorage.setItem('hkss-'+s.id,1)}catch(e){}};b.append(t,x);document.body.append(b)}
  if(s.deco&&s.deco!=='none'&&CH[s.deco]&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const c=document.createElement('div');c.id='hk-sd';c.setAttribute('aria-hidden','true');if(s.deco==='lanterns')c.className='up';
    const pal=[s.c2,s.c3,'#fff',s.c1],n=s.deco==='lanterns'?10:34;
    for(let i=0;i<n;i++){const e=document.createElement('i'),ch=CH[s.deco];e.textContent=ch[i%ch.length];
      e.style.cssText='left:'+(Math.random()*100)+'vw;font-size:'+(s.deco==='lanterns'?22+Math.random()*16:8+Math.random()*12)+'px;animation-duration:'+(s.deco==='lanterns'?14+Math.random()*10:7+Math.random()*9)+'s;animation-delay:-'+(Math.random()*14)+'s;--dx:'+((Math.random()-.5)*160)+'px'+(s.deco==='confetti'?';color:'+pal[i%4]:'');c.append(e)}
    document.body.append(c)}}
let tries=0;(function go(){const sb=window.hkSb;
  if(!sb){if(tries++<40)setTimeout(go,150);return}
  Promise.resolve(sb.from('site_theme').select('value').eq('key','season').maybeSingle()).then(r=>{const s=pick(r&&r.data&&r.data.value);if(s)apply(s)}).catch(()=>{})})();
})();
