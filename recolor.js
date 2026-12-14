/* HIRIKETIYO auto-recolour: upload ONE plain, light garment photo on a plain background; the shop paints it in any colour. */
(()=>{const cache={};
const load=u=>new Promise((ok,no)=>{const i=new Image();if(!/^(blob|data):/.test(u))i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=no;i.src=u});
const rgb=h=>{h=String(h).replace('#','');if(h.length===3)h=h.replace(/./g,'$&$&');const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255]};
async function prep(u,tol){const key=u+'|'+tol;if(cache[key])return cache[key];
 const im=await load(u),s=Math.min(1,900/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.max(1,Math.round(im.naturalWidth*s)),h=Math.max(1,Math.round(im.naturalHeight*s));
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(im,0,0,w,h);
 const d=cx.getImageData(0,0,w,h),a=d.data,N=w*h;
 let br=0,bg=0,bb=0;[[0,0],[w-1,0],[0,h-1],[w-1,h-1]].forEach(([x,y])=>{const i=(y*w+x)*4;br+=a[i]/4;bg+=a[i+1]/4;bb+=a[i+2]/4});
 const lim=tol*3,bgm=new Uint8Array(N),q=new Int32Array(N);let qh=0,qt=0;
 const push=p=>{if(bgm[p])return;const i=p*4;if(Math.abs(a[i]-br)+Math.abs(a[i+1]-bg)+Math.abs(a[i+2]-bb)<=lim){bgm[p]=1;q[qt++]=p}};
 for(let x=0;x<w;x++){push(x);push((h-1)*w+x)}for(let y=0;y<h;y++){push(y*w);push(y*w+w-1)}
 while(qh<qt){const p=q[qh++],x=p%w;if(x>0)push(p-1);if(x<w-1)push(p+1);if(p>=w)push(p-w);if(p<N-w)push(p+w)}
 const sm=new Float32Array(N);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let t=0,n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<w&&Y<h){t+=bgm[Y*w+X]?0:1;n++}}sm[y*w+x]=t/n}
 const hist=new Uint32Array(256);let tot=0;for(let p=0;p<N;p++)if(!bgm[p]){const i=p*4;hist[Math.round(.299*a[i]+.587*a[i+1]+.114*a[i+2])]++;tot++}
 let acc=0,ref=255;for(let v=255;v>=0;v--){acc+=hist[v];if(acc>=tot*.05){ref=Math.max(v,60);break}}
 return cache[key]={d,sm,ref,w,h,N}}
/* hkRecolor(imageUrl, '#hex', tolerance 6-60) -> Promise<dataURL> */
window.hkRecolor=async(u,hex,tol)=>{const P=await prep(u,tol||24),[r,g,b]=rgb(hex),o=document.createElement('canvas');o.width=P.w;o.height=P.h;
 const x=o.getContext('2d'),od=x.createImageData(P.w,P.h),a=P.d.data,z=od.data;
 for(let p=0;p<P.N;p++){const i=p*4,L=.299*a[i]+.587*a[i+1]+.114*a[i+2],k=.3+.7*Math.min(1,L/P.ref),m=P.sm[p];
  z[i]=a[i]*(1-m)+r*k*m;z[i+1]=a[i+1]*(1-m)+g*k*m;z[i+2]=a[i+2]*(1-m)+b*k*m;z[i+3]=a[i+3]}
 x.putImageData(od,0,0);return o.toDataURL('image/webp',.92)};
})();
