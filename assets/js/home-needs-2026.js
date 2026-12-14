/* Rotates five common hospitality needs, without trapping focus or forcing motion. */
(()=>{
 const root=document.querySelector('[data-home-needs]');if(!root)return;
 const buttons=[...root.querySelectorAll('[data-need-index]')];
 const question=document.getElementById('homeNeedQuestion'),desc=document.getElementById('homeNeedDescription');
 const solution=document.getElementById('homeNeedSolution'),link=document.getElementById('homeNeedLink'),count=document.getElementById('homeNeedCount');
 const copy=root.querySelector('.home-needs__copy');
 const needs=[
  {q:'검색에는 보이는데 예약으로 이어지지 않으시나요?',d:'숙소 소개 사진과 정보, 예약 페이지와 후기 등 고객이 실제로 확인하는 접점부터 점검할 필요가 있습니다.',s:'BASIC · 온라인 환경 진단',url:'./solutions/basic/'},
  {q:'평일과 비수기에는 객실이 자주 비어 있나요?',d:'시즌별 수요와 판매채널을 나눠 살펴보고, 평일에 선택할 만한 객실상품과 판매 방향을 검토합니다.',s:'GROWTH · 판매 구조 개선',url:'./solutions/middle/'},
  {q:'객실 가격을 무엇을 기준으로 정해야 할지 고민이신가요?',d:'객실 유형과 요일, 예약채널별 판매 조건과 비용을 비교해 가격 운영의 개선 우선순위를 정리합니다.',s:'GROWTH · 판매 구조 개선',url:'./solutions/middle/'},
  {q:'후기와 콘텐츠를 꾸준히 관리하기 어려우신가요?',d:'사진·소개 문구·후기 대응의 현재 상태를 확인하고 시설의 강점이 일관되게 드러날 수 있는 방향을 제안합니다.',s:'BASIC · 온라인 환경 진단',url:'./solutions/basic/'},
  {q:'신규 고객을 재방문으로 연결하기 어려우신가요?',d:'회원 상품 연계 가능성과 방문 캠페인, 후기·재방문 접점을 검토해 고객과 이어지는 방법을 찾습니다.',s:'PREMIUM · 고객 접점 확대',url:'./solutions/premium/'}
 ];
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');let active=0,manual=false,visible=false,timer=null;
 function stop(){if(timer!==null){clearInterval(timer);timer=null}}
 function draw(i,user=false){
  active=(i+needs.length)%needs.length;const x=needs[active];
  buttons.forEach((b,j)=>{b.classList.toggle('is-active',j===active);b.setAttribute('aria-pressed',String(j===active))});
  question.textContent=x.q;desc.textContent=x.d;solution.textContent=x.s;link.href=x.url;count.textContent=String(active+1).padStart(2,'0');
  copy.classList.remove('is-entering');if(!reduced.matches){void copy.offsetWidth;copy.classList.add('is-entering')}
  if(user){manual=true;stop()}
 }
 function play(){stop();if(manual||reduced.matches||!visible||document.hidden)return;timer=setInterval(()=>draw(active+1),5200)}
 buttons.forEach((b,i)=>b.addEventListener('click',()=>draw(i,true)));
 root.querySelector('.home-needs__prev')?.addEventListener('click',()=>draw(active-1,true));
 root.querySelector('.home-needs__next')?.addEventListener('click',()=>draw(active+1,true));
 root.addEventListener('pointerenter',stop);root.addEventListener('pointerleave',play);
 root.addEventListener('focusin',stop);root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget))play()});
 document.addEventListener('visibilitychange',play);reduced.addEventListener?.('change',play);
 if('IntersectionObserver'in window){new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);play()},{threshold:.12}).observe(root)}else{visible=true;play()}
 draw(0);
})();