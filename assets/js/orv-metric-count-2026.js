/* Count only explicitly marked quantities, once when visible. Years remain static. */
(()=>{
 'use strict';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 if(reduce.matches||!('IntersectionObserver' in window))return;
 const nodes=[...document.querySelectorAll('[data-orv-count]')];
 if(!nodes.length)return;
 const formatter=new Intl.NumberFormat('ko-KR');
 function count(el){
   const final=el.textContent;
   const end=Number(el.dataset.orvCount);
   if(!Number.isFinite(end)||end<=0||reduce.matches)return;
   const suffix=el.dataset.orvCountSuffix||'';
   const width=el.getBoundingClientRect().width;
   if(width>0)el.style.minWidth=Math.ceil(width)+'px';
   const duration=1050;
   const start=performance.now();
   el.textContent=formatter.format(0)+suffix;
   function frame(now){
     if(reduce.matches){el.textContent=final;return}
     const p=Math.min(1,(now-start)/duration);
     if(p===1){el.textContent=final;return}
     el.textContent=formatter.format(Math.floor(end*(1-Math.pow(1-p,3))))+suffix;
     requestAnimationFrame(frame);
   }
   requestAnimationFrame(frame);
 }
 const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
     if(!entry.isIntersecting)continue;
     observer.unobserve(entry.target);
     count(entry.target);
   }
 },{threshold:.4});
 nodes.forEach(el=>observer.observe(el));
})();
