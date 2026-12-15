/* Invitation to assess possible hospitality improvements; never implies guaranteed free service. */
(()=>{
 if(!document.body||document.getElementById('orvConsultFloat'))return;
 const path=location.pathname.replace(/\/index\.html$/,'/');
 if(/(?:^|\/)(contact|admin)\/?$/.test(path))return;
 const key='orv-consult-dismissed-20261215-v2';
 try{if(sessionStorage.getItem(key)==='1')return}catch(_){}
 const script=document.currentScript||document.querySelector('script[src*="site-consult-float-2026.js"]');
 const url=new URL(script?.src||location.href);
 const root=url.pathname.includes('/assets/js/')?url.pathname.split('/assets/js/')[0]+'/':'/';
 const link=new URL('contact/?type=diagnosis',url.origin+root);
 const popup=document.createElement('aside');
 popup.id='orvConsultFloat';
 popup.className='orv-consult-float';
 popup.setAttribute('aria-label','숙박시설 초기 진단 안내');
 popup.innerHTML=`<div class="orv-consult-float__inner">
  <div class="orv-consult-float__intro">
   <p class="orv-consult-float__title">우리 숙소, 어디부터 개선할까요?</p>
   <p class="orv-consult-float__note">예약·매출·운영, 지금 필요한 개선점을 찾아보세요.</p>
  </div>
  <a class="orv-consult-float__link" href="${link.pathname+link.search}">진단 신청하기 <span aria-hidden="true">↗</span></a>
 </div>
 <button class="orv-consult-float__close" type="button" aria-label="상담 안내 닫기">×</button>`;
 popup.querySelector('button')?.addEventListener('click',()=>{
  popup.remove();
  try{sessionStorage.setItem(key,'1')}catch(_){}
 });
 document.body.appendChild(popup);
 const show=()=>{
  if(window.scrollY>Math.min(520,window.innerHeight*.55)){popup.classList.add('is-visible');window.removeEventListener('scroll',show)}
 };
 window.addEventListener('scroll',show,{passive:true});
 show();
})();
