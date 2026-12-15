/* ORIENTIVE floating enquiry teaser. Does not collect visitor data. */
(()=>{
 if(!document.body||document.getElementById('orvConsultFloat'))return;
 const currentPath=location.pathname.replace(/\/index\.html$/,'/');
 if(/(?:^|\/)contact\/?$/.test(currentPath)||/(?:^|\/)admin\/?$/.test(currentPath))return;
 const key='orv-float-closed-20261215';
 try{if(sessionStorage.getItem(key)==='1')return}catch(_){}
 const script=document.currentScript||document.querySelector('script[src*="site-consult-float-2026.js"]');
 const scriptUrl=new URL(script?.src||location.href);
 const index=scriptUrl.pathname.indexOf('/assets/js/');
 const rootPath=index>=0?scriptUrl.pathname.slice(0,index+1):'/';
 const linkUrl=new URL('contact/?type=diagnosis',scriptUrl.origin+rootPath);
 const popup=document.createElement('aside');
 popup.className='orv-consult-float';
 popup.id='orvConsultFloat';
 popup.setAttribute('aria-label','숙박시설 초기 진단 신청 안내');
 popup.innerHTML='<div class="orv-consult-float__copy"><p class="orv-consult-float__title">우리 숙소의 개선 여지, 확인해 보세요.</p><p class="orv-consult-float__note">초기 진단은 자료 검토 후 선정 진행</p></div><a class="orv-consult-float__link" href="'+linkUrl.pathname+linkUrl.search+'">진단 신청</a><button class="orv-consult-float__close" type="button" aria-label="상담 안내 닫기">×</button>';
 popup.querySelector('button')?.addEventListener('click',()=>{popup.remove();try{sessionStorage.setItem(key,'1')}catch(_){}});
 document.body.appendChild(popup);
})();
