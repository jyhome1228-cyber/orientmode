/* Hospitality concerns: stable user selection, no unattended animation or timers. */
(()=>{
  const root=document.querySelector('[data-home-needs]');
  if(!root)return;
  const buttons=[...root.querySelectorAll('[data-need-index]')];
  const question=document.getElementById('homeNeedQuestion');
  const description=document.getElementById('homeNeedDescription');
  const solution=document.getElementById('homeNeedSolution');
  const link=document.getElementById('homeNeedLink');
  const contact=document.getElementById('homeNeedContact');
  const count=document.getElementById('homeNeedCount');
  if(!buttons.length||![question,description,solution,link,count].every(Boolean))return;
  const content=[
    {q:'검색 노출과 예약 전환',d:'대표 사진과 시설 정보, 예약 페이지, 투숙객 후기를 분석해 예약을 어렵게 하는 요인을 찾습니다.',s:'BASIC · 온라인 환경 진단',url:'./solutions/basic/'},
    {q:'평일·비수기 객실 판매',d:'시즌별 수요와 채널별 실적을 분석해 평일·비수기 상품을 기획합니다.',s:'GROWTH · 판매 구조 개선',url:'./solutions/middle/'},
    {q:'객실 요금 산정',d:'객실 유형과 요일별 수요, 채널 수수료를 비교해 객실 요금을 제안합니다.',s:'GROWTH · 판매 구조 개선',url:'./solutions/middle/'},
    {q:'예약채널 콘텐츠와 후기 관리',d:'객실 사진과 소개 문구가 숙소의 강점을 잘 전달하는지 확인합니다. 고객 후기의 주요 불편 사항을 바탕으로 개선안을 제안합니다.',s:'BASIC · 온라인 환경 진단',url:'./solutions/basic/'},
    {q:'재방문 고객 관리',d:'회원 전용 상품과 방문 캠페인, 재방문 혜택의 운영 방향을 제안합니다.',s:'PREMIUM · 고객 접점 확대',url:'./solutions/premium/'}
  ];
  const concerns=['search','weekday','pricing','reviews','returning'];
  const programs=['basic','middle','middle','basic','premium'];
  let active=0;
  function draw(index){
    active=(index+content.length)%content.length;
    const item=content[active];
    buttons.forEach((button,i)=>{
      button.classList.toggle('is-active',i===active);
      button.setAttribute('aria-pressed',String(i===active));
    });
    question.textContent=item.q;
    description.textContent=item.d;
    solution.textContent=item.s;
    link.href=item.url;
    if(contact){
      const query=new URLSearchParams({type:'diagnosis',program:programs[active],service:'hotel-sales-marketing',concern:concerns[active]});
      contact.href='./contact/?'+query.toString();
    }
    count.textContent=String(active+1).padStart(2,'0');
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>draw(i)));
  root.querySelector('.home-needs__prev')?.addEventListener('click',()=>draw(active-1));
  root.querySelector('.home-needs__next')?.addEventListener('click',()=>draw(active+1));
  draw(0);
})();
