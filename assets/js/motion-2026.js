/* ORIENTIVE brand-motion interaction: intro + accessible scroll / section reveal */
(()=> {
 const intro=document.getElementById('orvOpening');
 const skip=document.getElementById('orvIntroSkip');
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let finished=false;
 let backgroundState=[];
 let previousFocus=null;
 const timers=[];
 const queue=(fn,delay)=>timers.push(window.setTimeout(fn,delay));
 const onKeydown=e=>{
   if(finished)return;
   if(e.key==='Escape'){e.preventDefault();finish()}
   else if(e.key==='Tab'){e.preventDefault();skip?.focus({preventScroll:true})}
 };
 const onVisibilityChange=()=>{if(document.hidden)finish()};
 const finish=()=>{
   if(finished)return;finished=true;
   timers.forEach(window.clearTimeout);
   document.removeEventListener('keydown',onKeydown);
   document.removeEventListener('visibilitychange',onVisibilityChange);
   try{sessionStorage.setItem('orvOpeningSeen','1')}catch(_){}
   intro?.classList.add('is-finished');
   document.body.classList.remove('orv-intro-lock');
   backgroundState.forEach(([element,wasInert])=>element.toggleAttribute('inert',wasInert));
   backgroundState=[];
   if(intro?.contains(document.activeElement)){
     const target=previousFocus&&previousFocus!==document.body&&previousFocus.getClientRects().length?
       previousFocus:document.querySelector('.site-logo');
     target?.focus({preventScroll:true});
   }
   intro?.setAttribute('aria-hidden','true');
   intro?.setAttribute('inert','');
   if(skip)skip.tabIndex=-1;
 };
 skip?.addEventListener('click',finish);
 let seen=false;try{seen=sessionStorage.getItem('orvOpeningSeen')==='1'}catch(_){}
 // A first-visit maintenance dialog takes precedence over the welcome animation.
 // Do not inert the dialog or steal its keyboard focus with the intro.
 const maintenanceActive=Boolean(document.getElementById('orvMaintenanceNotice'));
 if(reduce||seen||!intro||maintenanceActive){finish();}
 else {
   // The markup stays hidden unless initialization succeeds, so script failures
   // cannot leave a permanent overlay covering the website.
   previousFocus=document.activeElement;
   intro.removeAttribute('hidden');
   intro.removeAttribute('inert');
   intro.style.removeProperty('display');
   intro.setAttribute('aria-hidden','false');
   backgroundState=[...document.body.children]
     .filter(element=>element!==intro&&!['SCRIPT','STYLE'].includes(element.tagName))
     .map(element=>[element,element.hasAttribute('inert')]);
   backgroundState.forEach(([element])=>element.setAttribute('inert',''));
   document.body.classList.add('orv-intro-lock');
   skip?.focus({preventScroll:true});
   queue(()=>intro?.classList.add('is-message'),60);
   queue(()=>intro?.classList.add('is-logo'),700);
   queue(finish,1650);
   document.addEventListener('keydown',onKeydown);
   document.addEventListener('visibilitychange',onVisibilityChange);
 }
 const scroll=document.getElementById('orvScrollCue');
 const section=document.getElementById('about');
 scroll?.addEventListener('click',()=>section?.scrollIntoView({behavior:reduce?'auto':'smooth'}));
 const targets=[...document.querySelectorAll('.orv-intro__grid,.orv-expertise__head,.orv-steps,.orv-top,.orv-solutions__list,.orv-program-grid,.orv-casegrid,.orv-process__grid,.orv-client__grid,.orv-final .orv-wrap')];
 if(!('IntersectionObserver' in window)||reduce){targets.forEach(el=>el.classList.add('is-visible'));return}
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}
 }),{threshold:.08,rootMargin:'0px 0px -35px 0px'});
 targets.forEach(el=>{el.classList.add('orv-motion-reveal');observer.observe(el)});
})();
