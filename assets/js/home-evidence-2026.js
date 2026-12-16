/* Keep recorded revenue and historical figures stable. Animate chart bars only on larger screens. */
(()=>{
 const chart=document.querySelector('.home-revenue__chart');
 if(!chart||!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce), (max-width:760px)').matches)return;
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)){
   chart.classList.add('is-visible');
   observer.disconnect();
  }
 },{threshold:.2});
 observer.observe(chart);
 document.documentElement.classList.add('has-proof-motion');
})();
