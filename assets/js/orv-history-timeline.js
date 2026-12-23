(()=>{'use strict';
 const list=document.querySelector('#history .company-history');
 if(!list)return;
 const rows=[...list.querySelectorAll(':scope > li')],times=rows.map(row=>row.querySelector('time'));
 if(!rows.length||times.some(t=>!t))return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let frame=0,furthest=0;
 function update(){
  frame=0;
  const rect=list.getBoundingClientRect();
  const marks=times.map(t=>t.getBoundingClientRect().top-rect.top+parseFloat(getComputedStyle(t).fontSize)*.8);
  const start=marks[0],length=Math.max(1,marks.at(-1)-start);
  list.style.setProperty('--orv-history-start',start+'px');
  list.style.setProperty('--orv-history-length',length+'px');
  if(motion.matches){list.classList.remove('is-tracing');list.style.setProperty('--orv-history-progress','1');return}
  list.classList.add('is-tracing');
  const readingPoint=innerHeight*.76-rect.top;
  furthest=Math.max(furthest,Math.min(1,Math.max(0,(readingPoint-start)/length)));
  list.style.setProperty('--orv-history-progress',String(furthest));
  const reached=start+length*furthest;
  rows.forEach((row,i)=>row.classList.toggle('is-reached',marks[i]<=reached+.5&&(readingPoint>=start||furthest>0)));
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update)}
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});window.addEventListener('load',schedule,{once:true});motion.addEventListener?.('change',schedule);document.fonts?.ready.then(schedule);
 if(window.ResizeObserver)new ResizeObserver(schedule).observe(list);
 schedule();
})();