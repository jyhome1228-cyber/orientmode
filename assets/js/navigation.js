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
    if(!panel||!toggle||!panel.classList.contains('open'))return;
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
  window.addEventListener('pageshow',e=>{if(e.persisted)closeMenu()});
  backToTop?.addEventListener('click',()=>window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
})();


/* ORIENTIVE maintenance notice — first page in each browser tab session */
(()=>{
  if(!document.body||document.getElementById('orvMaintenanceNotice'))return;
  const key='orv-maintenance-notice-20261214-v1';
  const force=new URLSearchParams(location.search).get('maintenance-preview')==='1';
  // Site is public: show maintenance overlay only when explicitly previewed.
  if(!force)return;
  try{if(!force&&sessionStorage.getItem(key)==='dismissed')return}catch(_){}
  const previous=document.activeElement;
  const overlay=document.createElement('div');
  overlay.className='orv-maintenance-overlay';
  overlay.id='orvMaintenanceNotice';
  overlay.innerHTML=`<section class="orv-maintenance-panel" role="dialog" aria-modal="true" aria-labelledby="orvMaintenanceTitle" aria-describedby="orvMaintenanceDescription">
    <p class="orv-maintenance-kicker">ORIENTIVE <span aria-hidden="true">·</span> HOMEPAGE NOTICE</p>
    <h2 id="orvMaintenanceTitle">홈페이지 정비 안내</h2>
    <p id="orvMaintenanceDescription">정비 기간 중 일부 페이지의 내용과 화면 구성이 변경될 수 있습니다.</p>
    <div class="orv-maintenance-rule" aria-hidden="true"></div>
    <p class="orv-maintenance-contact">상담 및 사업 협력 문의</p>
    <div class="orv-maintenance-actions">
      <button type="button" class="orv-maintenance-primary">홈페이지 보기</button>
      <a class="orv-maintenance-secondary" href="mailto:orientgroup@naver.com">이메일 문의</a>
    </div>
  </section>`;
  document.body.appendChild(overlay);
  const background=[...document.body.children].filter(x=>x!==overlay&&x.tagName!=='SCRIPT'&&x.tagName!=='STYLE')
    .map(el=>({el,wasInert:el.hasAttribute('inert')}));
  background.forEach(({el})=>el.setAttribute('inert',''));
  document.documentElement.classList.add('orv-maintenance-active');
  document.body.classList.add('orv-maintenance-active');
  const primary=overlay.querySelector('.orv-maintenance-primary');
  const focusables=[...overlay.querySelectorAll('button,a[href]')];
  function close(){
    document.removeEventListener('keydown',handleKey,true);
    background.forEach(({el,wasInert})=>{if(!wasInert)el.removeAttribute('inert')});
    document.documentElement.classList.remove('orv-maintenance-active');
    document.body.classList.remove('orv-maintenance-active');
    overlay.remove();
    try{sessionStorage.setItem(key,'dismissed')}catch(_){}
    if(previous instanceof HTMLElement&&previous!==document.body&&previous.isConnected){
      previous.focus({preventScroll:true});
    }
  }
  function handleKey(e){
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return}
    if(e.key!=='Tab')return;
    const index=focusables.indexOf(document.activeElement);
    if(index===-1){e.preventDefault();focusables[0]?.focus();return}
    if(e.shiftKey&&index===0){e.preventDefault();focusables[focusables.length-1]?.focus()}
    else if(!e.shiftKey&&index===focusables.length-1){e.preventDefault();focusables[0]?.focus()}
  }
  primary?.addEventListener('click',close);
  overlay.querySelector('.orv-maintenance-secondary')?.addEventListener('click',close);
  document.addEventListener('keydown',handleKey,true);
  primary?.focus({preventScroll:true});
})();


/* Firebase visit tracking is loaded once from the shared public navigation. */
(()=>{
 const current=document.currentScript;
 if(!current?.src||/^\/(admin|api)(\/|$)/.test(location.pathname))return;
 // The same-origin responsive QA workbench must not generate visitor statistics.
 try{if(window.parent!==window&&new URLSearchParams(location.search).get('orv-responsive-qa')==='1'&&new URL(document.referrer).origin===location.origin&&['/qa-responsive-20261224-check.html','/qa-functional-20261224-check.html'].includes(new URL(document.referrer).pathname))return;}catch(_){} 
 const tracker=document.createElement("script");
 tracker.src=new URL("./site-visitor-tracker.js?v=20261216-firebase1",current.src).href;
 document.head.appendChild(tracker);
})();
