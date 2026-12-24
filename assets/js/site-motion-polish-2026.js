/* ORIENTIVE / shared motion, progressive enhancement. */
(()=>{
  'use strict';
  const doc=document, root=doc.documentElement;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(min-width:901px) and (any-hover: hover) and (any-pointer: fine)');
  const compact=matchMedia('(max-width:900px)');
  const main=doc.querySelector('main');
  const splash=doc.getElementById('orvBrandSplash');
  const blocked=()=>root.classList.contains('orv-brand-intro')||doc.body.classList.contains('orv-maintenance-active');
  const animations=new Set();
  let observer=null;
  const isVisible=el=>{
    const r=el.getBoundingClientRect();
    return r.height>0&&r.width>0&&r.top<innerHeight&&r.bottom>0;
  };
  function reveal(el,distance=12,delay=0){
    if(!el||reduce.matches||!el.animate||el.closest('[hidden],[inert]')||
       el.contains(doc.activeElement)||doc.hidden)return;
    try{
      const startOpacity=compact.matches?1:.85;
      const travel=compact.matches?Math.min(distance,4):distance;
      const frames=CSS.supports('translate','0 1px')?
        [{opacity:startOpacity,translate:'0 '+travel+'px'},{opacity:1,translate:'0 0'}]:
        [{opacity:startOpacity},{opacity:1}];
      const a=el.animate(frames,{duration:compact.matches?220:300,delay:compact.matches?0:delay,easing:'cubic-bezier(.22,.72,.24,1)',fill:'none'});
      animations.add(a);
      const clean=()=>animations.delete(a);
      a.onfinish=clean;a.oncancel=clean;
    }catch(_){}
  }
  function animateProcess(){
    const steps=main.querySelectorAll('.program-process > li');
    if(!steps.length || !('IntersectionObserver' in window) || !Element.prototype.animate)return;
    const observer=new IntersectionObserver(entries=>{
      let order=0;
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        const step=entry.target;
        observer.unobserve(step);
        if(reduce.matches)continue;
        const delay=order++*(compact.matches?45:100);
        const line=doc.createElement('i');
        line.setAttribute('aria-hidden','true');
        line.style.cssText='position:absolute;top:-1px;left:0;width:100%;height:2px;background:#d56828;transform-origin:left;pointer-events:none';
        if(getComputedStyle(step).position==='static')step.style.position='relative';
        step.append(line);
        const sweep=line.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)',opacity:1,offset:.65},{transform:'scaleX(1)',opacity:0}],{duration:1050,delay,fill:'both',easing:'ease-in-out'});
        sweep.onfinish=sweep.oncancel=()=>line.remove();
        step.querySelectorAll('.orv-process-index,h3,p,.orv-step-output').forEach((node,i)=>{
          node.animate([{opacity:compact.matches?1:.9,transform:compact.matches?'translateY(3px)':'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:compact.matches?220:340,delay:delay+i*(compact.matches?0:35),easing:'cubic-bezier(.2,.65,.3,1)',fill:'backwards'});
        });
      }
    },{threshold:.12});
    steps.forEach(step=>observer.observe(step));
  }
  function startReveals(){
    if(!main||reduce.matches||doc.body.classList.contains('orv-maintenance-active'))return;
    animateProcess();
    if(scrollY<80&&!location.hash){
      const copy=main.querySelector('.orv-editorial-hero__copy,.home-hero__intro,.contact-intro,.journal-head');
      const picture=main.querySelector('.orv-editorial-hero__photo,.home-hero__photo');
      if(copy&&isVisible(copy))reveal(copy,9);
      if(picture&&isVisible(picture))reveal(picture,6,25);
    }
    if(!('IntersectionObserver' in window))return;
    const selectors=[
      '.home-hero__intro','.home-section-heading','.home-proof__top',
      '.home-history__story','.home-history__image','.home-program','.orv-program-plan','.orv-experience-card',
      '.home-capabilities>a','.home-concept-visuals__item',
      '.company-heading','.orv-about-section-header','.orv-about-service-grid>article',
      '.company-history>li','.business-heading','.business-service-row',
      '.business-models>article','.business-related-grid>a','.business-property',
      '.v206-head','.v206-directory>a','.v206-history>article',
      '.portfolio-project-heading','.portfolio-feature>figure','.portfolio-project-body',
      '.portfolio-compact','.portfolio-stage-grid>article',
      '.program-section-heading','.program-choice-card','.program-work',
      '.orv-program-fit-section .program-fit',
      '.orv-axes-heading','.journal-card','.journal-article__body>section','.journal-related__grid>a','.contact-diagnosis__grid>article','.contact-experience','.orv-program-footer'
    ].join(',');
    const nodes=Array.from(main.querySelectorAll(selectors));
    const candidates=nodes.filter(el=>!nodes.some(other=>other!==el&&other.contains(el)));
    observer=new IntersectionObserver(entries=>{
      let batch=0;
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        observer.unobserve(entry.target);
        reveal(entry.target,8,Math.min(batch++,3)*25);
      }
    },{threshold:.01,rootMargin:'0px 0px 100px 0px'});
    candidates.forEach(el=>{
      const r=el.getBoundingClientRect();
      if(r.top>=innerHeight&&r.height>0)observer.observe(el);
    });
  }
  let introDone=false,introTimer=0;
  function finishIntro(){
    if(introDone)return;
    introDone=true;
    clearTimeout(introTimer);
    root.classList.remove('orv-brand-intro');
    if(splash)splash.style.display='none';
    doc.removeEventListener('keydown',introKey,true);
    doc.removeEventListener('focusin',introFocus,true);
    doc.removeEventListener('visibilitychange',introVisibility);
    window.removeEventListener('wheel',finishIntro);
    window.removeEventListener('pagehide',finishIntro);
    requestAnimationFrame(startReveals);
  }
  function introKey(e){if(e.key==='Escape')finishIntro()}
  function introFocus(e){if(splash&&!splash.contains(e.target))finishIntro()}
  function introVisibility(){if(doc.hidden)finishIntro()}
  if(splash&&root.classList.contains('orv-brand-intro')&&!reduce.matches&&!doc.body.classList.contains('orv-maintenance-active')){
    splash.addEventListener('animationend',e=>{if(e.target===splash&&e.animationName==='orv-brand-exit')finishIntro()});
    splash.addEventListener('click',finishIntro);
    doc.addEventListener('keydown',introKey,true);
    doc.addEventListener('focusin',introFocus,true);
    doc.addEventListener('visibilitychange',introVisibility);
    window.addEventListener('wheel',finishIntro,{passive:true,once:true});
    window.addEventListener('pagehide',finishIntro,{once:true});
    introTimer=setTimeout(finishIntro,1500);
  }else finishIntro();

  /* Native pointer remains visible; only actual mouse input activates the accent. */
  let dot=null,frame=0,x=0,y=0,tx=0,ty=0,active=false;
  let releaseTimer=0;
  const interactive='a[href],button:not(:disabled),input,select,textarea,summary,[role=button],[tabindex="0"]';
  const waves=new Set();
  function removeWave(wave){
    wave.remove();waves.delete(wave);
  }
  function hide(){
    active=false;
    if(frame)cancelAnimationFrame(frame);
    frame=0;
    if(dot)dot.classList.remove('is-visible','is-over-control','is-pressed');
    clearTimeout(releaseTimer);
  }
  function getDot(){
    if(dot)return dot;
    dot=doc.createElement('span');dot.className='orv-pointer-dot';
    dot.setAttribute('aria-hidden','true');doc.body.appendChild(dot);
    return dot;
  }
  function draw(){
    frame=0;
    if(!active||!dot)return;
    const dx=tx-x,dy=ty-y;
    if(Math.abs(dx)<.25&&Math.abs(dy)<.25){x=tx;y=ty;}
    else{x+=dx*.24;y+=dy*.24;frame=requestAnimationFrame(draw);}
    dot.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0)';
  }
  function move(e){
    if(e.pointerType!=='mouse'||!fine.matches||reduce.matches||blocked()){hide();return}
    getDot();
    tx=e.clientX+13;ty=e.clientY+13;
    // Keep the dot inside the viewport near right/bottom edges.
    if(tx>innerWidth-5)tx=e.clientX-12;
    if(ty>innerHeight-5)ty=e.clientY-12;
    if(!active){x=tx;y=ty;active=true;dot.style.transform='translate3d('+x+'px,'+y+'px,0)';dot.classList.add('is-visible')}
    const control=e.target instanceof Element&&e.target.closest(interactive);
    dot.classList.toggle('is-over-control',Boolean(control));
    if(!frame)frame=requestAnimationFrame(draw);
  }
  function press(e){
    if(e.pointerType!=='mouse'||e.button!==0||!fine.matches||reduce.matches||blocked())return;
    move(e);
    if(dot){dot.classList.add('is-pressed');clearTimeout(releaseTimer);releaseTimer=setTimeout(release,220)}
    if(waves.size>=4)removeWave(waves.values().next().value);
    const wave=doc.createElement('span');
    wave.className='orv-pointer-wave';wave.setAttribute('aria-hidden','true');
    wave.style.setProperty('--orv-click-x',e.clientX+'px');
    wave.style.setProperty('--orv-click-y',e.clientY+'px');
    doc.body.appendChild(wave);waves.add(wave);
    wave.addEventListener('animationend',()=>removeWave(wave),{once:true});
    setTimeout(()=>removeWave(wave),650);
  }
  function release(){dot?.classList.remove('is-pressed')}
  doc.addEventListener('pointermove',move,{passive:true});
  doc.addEventListener('pointerdown',press,{passive:true});
  doc.addEventListener('pointerup',release,{passive:true});
  doc.addEventListener('pointercancel',hide,{passive:true});
  doc.addEventListener('pointerout',e=>{if(!e.relatedTarget)hide()},{passive:true});
  window.addEventListener('blur',hide);
  window.addEventListener('pagehide',hide);
  doc.addEventListener('keydown',hide);
  doc.addEventListener('visibilitychange',()=>{if(doc.hidden)hide()});
  const motionChanged=()=>{
    if(reduce.matches){finishIntro();hide();observer?.disconnect();animations.forEach(a=>a.cancel());waves.forEach(removeWave)}
    if(!fine.matches)hide();
  };
  reduce.addEventListener?.('change',motionChanged);
  fine.addEventListener?.('change',motionChanged);
})();
