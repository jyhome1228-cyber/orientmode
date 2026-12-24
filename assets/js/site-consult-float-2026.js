/* Direct diagnosis and general inquiry links. */
(()=>{
 if(!document.body||document.getElementById('orvQuickActions'))return;
 const path=location.pathname.replace(/\/index\.html$/,'/');
 if(/(?:^|\/)(admin)\/?$/.test(path))return;
 const script=document.currentScript||document.querySelector('script[src*="site-consult-float-2026.js"]');
 const url=new URL(script?.src||location.href);
 const root=url.pathname.includes('/assets/js/')?url.pathname.split('/assets/js/')[0]+'/':'/';
 const diagnosis=new URL('contact/?type=diagnosis',url.origin+root);
 const inquiry=new URL('contact/?type=general',url.origin+root);
 const parts=path.startsWith(root)?path.slice(root.length).split('/').filter(Boolean):[];
 for(const target of [diagnosis,inquiry]){
  if(parts[0]==='business'&&parts[1])target.searchParams.set('service',parts[1]);
  if(parts[0]==='solutions'&&['basic','middle','premium'].includes(parts[1]))target.searchParams.set('program',parts[1]);
 }
 const nav=document.createElement('nav');
 nav.id='orvQuickActions';
 nav.setAttribute('aria-label','빠른 상담 메뉴');
 nav.innerHTML=`<a class="orv-quick-action" href="${diagnosis.pathname+diagnosis.search}" aria-label="무료 진단 신청"><span>무료 진단</span><span>신청</span></a>
 <a class="orv-quick-action orv-quick-action--inquiry" href="${inquiry.pathname+inquiry.search}">문의하기</a>`;
 const footer=document.querySelector('footer.site-footer');
 if(footer)footer.before(nav);else document.body.appendChild(nav);
 // Preserve a dedicated desktop side rail rather than hiding actions on scroll.
 document.body.classList.add('orv-quick-rail');
})();