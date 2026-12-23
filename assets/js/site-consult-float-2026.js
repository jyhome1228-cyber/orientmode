/* Direct diagnosis and general inquiry links. */
(()=>{
 if(!document.body||document.getElementById('orvQuickActions'))return;
 const path=location.pathname.replace(/\/index\.html$/,'/');
 if(/(?:^|\/)(contact|admin)\/?$/.test(path))return;
 const script=document.currentScript||document.querySelector('script[src*="site-consult-float-2026.js"]');
 const url=new URL(script?.src||location.href);
 const root=url.pathname.includes('/assets/js/')?url.pathname.split('/assets/js/')[0]+'/':'/';
 const diagnosis=new URL('contact/?type=diagnosis',url.origin+root);
 const inquiry=new URL('contact/?type=general',url.origin+root);
 const nav=document.createElement('nav');
 nav.id='orvQuickActions';
 nav.setAttribute('aria-label','빠른 상담 메뉴');
 nav.innerHTML=`<a class="orv-quick-action" href="${diagnosis.pathname+diagnosis.search}" aria-label="무료 진단 신청"><span>무료 진단</span><span>신청</span></a>
 <a class="orv-quick-action orv-quick-action--inquiry" href="${inquiry.pathname+inquiry.search}">문의하기</a>`;
 const footer=document.querySelector('footer.site-footer');
 const main=document.querySelector('main');
 if(footer)footer.before(nav);else document.body.appendChild(nav);
 // On desktop, keep the actions only when their footprint does not intercept
 // readable text or a control. In-flow mobile actions never cover content.
 const desktop=matchMedia('(min-width:901px)');
 let scheduled=false,hidden=false;
 const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
 function update(){
  scheduled=false;
  if(!desktop.matches){hidden=false;nav.classList.remove('orv-quick-obscured');return}
  if(!main||!nav.getClientRects().length)return;
  const boxes=[...nav.querySelectorAll('a,button')].map(el=>el.getBoundingClientRect());
  const viewport={left:0,right:innerWidth,top:0,bottom:innerHeight};
  const textSelector='h1,h2,h3,h4,p,li,dt,dd,td,th,figcaption,small,time,span,a,button,input,select,textarea';
  let blocked=false;
  // Only inspect text/control elements whose bounding boxes enter the button region.
  const containers=[main,footer].filter(Boolean);
  outer:for(const container of containers){
   for(const el of container.querySelectorAll(textSelector)){
    const r=el.getBoundingClientRect();
    if(!r.width||!r.height||!overlap(r,viewport)||!boxes.some(q=>overlap(r,q)))continue;
    if(el.matches('a,button,input,select,textarea')){blocked=true;break outer}
    for(const node of el.childNodes){
     if(node.nodeType!==3||!node.textContent.trim())continue;
     const range=document.createRange();range.selectNodeContents(node);
     if(Array.from(range.getClientRects()).some(line=>boxes.some(q=>overlap(line,q)))){blocked=true;break outer}
    }
   }
  }
  if(blocked!==hidden){hidden=blocked;nav.classList.toggle('orv-quick-obscured',blocked)}
 }
 function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(update)}}
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});
 window.addEventListener('load',schedule,{once:true});desktop.addEventListener?.('change',schedule);
 document.fonts?.ready.then(schedule);schedule();
})();