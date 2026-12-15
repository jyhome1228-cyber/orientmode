/* Count up only documented historical numbers. Content is visible without JS. */
(()=>{
 const nodes=[...document.querySelectorAll('[data-proof-count], [data-revenue-count]')];if(!nodes.length)return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const chart=document.querySelector('.home-revenue__chart');
 if(chart&&!reduced&&'IntersectionObserver' in window){
  document.documentElement.classList.add('has-proof-motion');
  const barObserver=new IntersectionObserver(entries=>{
   for(const entry of entries){if(entry.isIntersecting){chart.classList.add('is-visible');barObserver.disconnect();break}}
  },{threshold:.25});
  barObserver.observe(chart);
 }
 const fmt=new Intl.NumberFormat('ko-KR');
 function animate(el){
  if(el.dataset.counted)return;el.dataset.counted='1';
  if(reduced)return;
  const to=Number(el.dataset.proofCount || el.dataset.revenueCount);if(!Number.isFinite(to)||to<0)return;
  const isRevenue=el.hasAttribute('data-revenue-count');
  const render=(value)=>{if(isRevenue){el.innerHTML=fmt.format(value)+'<small>원</small>';}else{el.textContent=fmt.format(value);}};
  const started=performance.now(),duration=950;
  function frame(now){
   const t=Math.min(1,Math.max(0,(now-started)/duration));
   const eased=1-Math.pow(1-t,3);
   render(Math.round(to*eased));
   if(t<1)requestAnimationFrame(frame);else render(to);
  }
  requestAnimationFrame(frame);
 }
 if('IntersectionObserver' in window){
  const io=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{if(entry.isIntersecting){animate(entry.target);io.unobserve(entry.target)}});
  },{threshold:.2});
  nodes.forEach(el=>io.observe(el));
 }else nodes.forEach(animate);
})();
