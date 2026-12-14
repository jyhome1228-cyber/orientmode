/* ORIENTIVE shared navigation behaviour */
(()=> {
  const header=document.querySelector('.site-header');
  const toggle=document.querySelector('.site-menu-toggle');
  const panel=document.querySelector('.site-mobile-menu');
  const backToTop=document.querySelector('.site-back-top');
  if (!header) return;
  const desktop=window.matchMedia('(min-width: 1061px)');
  const setHeader=()=>{
    const scrolled=window.scrollY>28;
    header.classList.toggle('scrolled',scrolled);
    if(header.classList.contains('is-home')) header.classList.toggle('at-top',!scrolled);
    backToTop?.classList.toggle('is-visible',window.scrollY>620);
  };
  setHeader();window.addEventListener('scroll',setHeader,{passive:true});
  let backgroundState=[];
  const restoreBackground=()=>{
    backgroundState.forEach(([element,wasInert])=>element.toggleAttribute('inert',wasInert));
    backgroundState=[];
  };
  const focusAfterClose=()=>{
    const target=!desktop.matches&&toggle?.getClientRects().length?toggle:
      header.querySelector('.site-nav>.orv-nav-direct[aria-current],.site-nav .orv-nav-parent[aria-current],.site-nav>.site-cta[aria-current]')||header.querySelector('.site-logo');
    target?.focus({preventScroll:true});
  };
  const closeMenu=(restoreFocus=false)=>{
    if(!panel||!toggle)return;
    // Move focus before hiding the panel, including when a tablet becomes desktop.
    const focusInPanel=panel.contains(document.activeElement);
    restoreBackground();
    if(restoreFocus||focusInPanel)focusAfterClose();
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden','true');
    panel.setAttribute('inert','');
    toggle.setAttribute('aria-expanded','false');
    toggle.setAttribute('aria-label','메뉴 열기');
    document.body.classList.remove('menu-open');
    header.classList.remove('menu-active');
  };
  const openMenu=()=>{
    if(!panel||!toggle||desktop.matches||panel.classList.contains('open'))return;
    backgroundState=[...document.body.children]
      .filter(element=>element!==header&&element!==panel&&!['SCRIPT','STYLE'].includes(element.tagName))
      .map(element=>[element,element.hasAttribute('inert')]);
    backgroundState.forEach(([element])=>element.setAttribute('inert',''));
    panel.removeAttribute('inert');
    panel.classList.add('open');
    panel.setAttribute('aria-hidden','false');
    toggle.setAttribute('aria-expanded','true');
    toggle.setAttribute('aria-label','메뉴 닫기');
    document.body.classList.add('menu-open');
    header.classList.add('menu-active');
    panel.querySelector('a')?.focus({preventScroll:true});
  };
  panel?.toggleAttribute('inert',!panel.classList.contains('open'));
  toggle?.addEventListener('click',()=>panel?.classList.contains('open')?closeMenu(true):openMenu());
  panel?.addEventListener('click',e=>{if(e.target instanceof Element&&e.target.closest('a'))closeMenu()});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&panel?.classList.contains('open')){e.preventDefault();closeMenu(true)}
    if(e.key==='Tab'&&panel?.classList.contains('open')){
      const nodes=[toggle,...Array.from(panel.querySelectorAll('a,button')).filter(el=>!el.closest('[hidden]')&&!el.disabled&&el.tabIndex!==-1&&el.getClientRects().length)];const index=nodes.indexOf(document.activeElement);
      if(index===-1){e.preventDefault();nodes[e.shiftKey?nodes.length-1:0].focus()}
      else if(e.shiftKey&&index===0){e.preventDefault();nodes[nodes.length-1].focus()}
      else if(!e.shiftKey&&index===nodes.length-1){e.preventDefault();nodes[0].focus()}
    }
  });
  desktop.addEventListener('change',()=>closeMenu());
  backToTop?.addEventListener('click',()=>window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
})();
