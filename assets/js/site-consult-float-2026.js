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
   <span class="orv-consult-float__eyebrow">ORIENTIVE · INITIAL REVIEW</span>
   <p class="orv-consult-float__title">우리 숙소, 어디부터 개선할까요?</p>
   <p class="orv-consult-float__note">예약·매출·운영 현황을 바탕으로<br>먼저 살펴볼 과제를 함께 검토합니다.</p>
  </div>
  <a class="orv-consult-float__link" href="${link.pathname+link.search}">우리 숙소 진단 신청 <span aria-hidden="true">↗</span></a>
  <p class="orv-consult-float__fine">신청 자료 검토 후 진단 대상 선정</p>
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
