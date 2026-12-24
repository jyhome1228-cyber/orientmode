/* ORIENTIVE – shared site navigation; release version. */
(()=> {
const src=document.currentScript || document.querySelector('script[src*="sitemap-dropdown-2026.js"]');
const srcUrl=new URL(src?.src || location.href);
const assetRoot=srcUrl.pathname.indexOf('/assets/js/');
const basePath=assetRoot>=0?srcUrl.pathname.slice(0,assetRoot+1):'/';
const base=new URL(basePath,srcUrl.origin);
const href=(path)=>{const u=new URL(path,base);return u.pathname+u.search+u.hash};
const page=location.pathname.startsWith(base.pathname)?location.pathname.slice(base.pathname.length).split('/')[0]:'';
const active=page==='service'?'business':page==='cases'?'portfolio':page;
const currentPath=location.pathname.replace(/\/index\.html$/,'/').replace(/\/$/,'')+'/';
const context=new URLSearchParams({type:'diagnosis'});
const currentParts=currentPath.startsWith(base.pathname)?currentPath.slice(base.pathname.length).split('/').filter(Boolean):[];
if(currentParts[0]==='business'&&currentParts[1])context.set('service',currentParts[1]);
if(currentParts[0]==='solutions'&&['basic','middle','premium'].includes(currentParts[1]))context.set('program',currentParts[1]);
const diagnosisPath='contact/?'+context.toString();
const businessGroups=[
 {name:'운영과 수익',items:[
   {name:'호텔 운영·위탁관리',url:'business/hotel-operations/'},
   {name:'호텔 매출·마케팅',url:'business/hotel-sales-marketing/'}]},
 {name:'자산과 개발',items:[
   {name:'숙박자산 개발·공간개선',url:'business/hospitality-development/'},
   {name:'부동산·금융·투자',url:'business/real-estate-investment/'}]},
 {name:'사업 확장',items:[
   {name:'멤버십·제휴 네트워크',url:'business/membership-partnerships/'},
   {name:'브랜드·복합사업 개발',url:'business/brand-complex-development/'}]}
];
const solutions=[
 {name:'BASIC',description:'채널·콘텐츠·리뷰',url:'solutions/basic/'},
 {name:'GROWTH',description:'가격·예약·상품',url:'solutions/middle/'},
 {name:'PREMIUM',description:'회원·방문·재방문',url:'solutions/premium/'}
];
const items=[
 {name:'ABOUT',url:'about/'},
 {name:'BUSINESS',label:'사업 역량',url:'business/',groups:businessGroups},
 {name:'PERFORMANCE',url:'performance/'},
 {name:'PORTFOLIO',url:'portfolio/'},
 {name:'SOLUTIONS',label:'월간 지원 프로그램',url:'solutions/',programs:solutions},
 {name:'MAGAZINE',url:'insights/'}
];
const a=(name,path,extra='')=>'<a href="'+href(path)+'"'+extra+'>'+name+'</a>';
function drop(item){
 const business=Boolean(item.groups);
 const entries=business?item.groups.flatMap(group=>group.items):item.programs;
 const list=entries.map(entry=>a(business?entry.name:entry.name+' · '+entry.description,entry.url,' class="orv-nav-list-entry"')).join('');
 return '<div class="orv-nav-dropdown '+(business?'orv-nav-dropdown--business':'orv-nav-dropdown--solutions')+'" id="orv-drop-'+item.name.toLowerCase()+'">'
  +'<div class="orv-nav-list">'+list+'</div>'+'</div>';
}
const desktop=document.querySelector('.site-nav, .head .links');
if(desktop){
 desktop.innerHTML=items.map(item=>{
  const selected=active===item.url.replace('/','')?' aria-current="page"':'';
  if(!item.groups&&!item.programs)return a(item.name,item.url,' class="orv-nav-direct"'+selected);
  const id='orv-drop-'+item.name.toLowerCase();
  return '<div class="orv-nav-group">'+a(item.name,item.url,' class="orv-nav-parent" aria-label="'+item.name+' · '+item.label+'"'+selected)+
  '<button type="button" class="orv-nav-toggle" data-label="'+item.label+'" aria-label="'+item.label+' 하위 메뉴 열기" aria-expanded="false" aria-controls="'+id+'"><span class="orv-nav-chevron" aria-hidden="true"></span></button>'+drop(item)+'</div>';
 }).join('')+a('무료 진단 신청',diagnosisPath,' class="'+(desktop.classList.contains('site-nav')?'site-cta':'cta')+'"'+(active==='contact'?' aria-current="page"':''));
 const setOpen=(group,on)=>{
  group.classList.toggle('is-open',on);
  const button=group.querySelector('.orv-nav-toggle');
  if(button){button.setAttribute('aria-expanded',String(on));button.setAttribute('aria-label',button.dataset.label+' 하위 메뉴 '+(on?'닫기':'열기'));}
 };
 const groups=[...desktop.querySelectorAll('.orv-nav-group')];
 const hoverMedia=matchMedia('(hover:hover) and (pointer:fine)');
 const openOnly=group=>{groups.forEach(g=>setOpen(g,g===group));};
 groups.forEach(group=>{
  const toggle=group.querySelector('.orv-nav-toggle');
  const dropdown=group.querySelector('.orv-nav-dropdown');
  let timer=0,pinned=false;
  const cancelClose=()=>{clearTimeout(timer);timer=0};
  group.addEventListener('mouseenter',()=>{if(hoverMedia.matches){cancelClose();pinned=false;openOnly(group)}});
  group.addEventListener('mouseleave',()=>{if(hoverMedia.matches){cancelClose();timer=setTimeout(()=>{if(!pinned&&!group.contains(document.activeElement))setOpen(group,false)},140)}});
  group.addEventListener('focusout',e=>{if(!group.contains(e.relatedTarget)){cancelClose();pinned=false;setOpen(group,false)}});
  toggle?.addEventListener('click',()=>{cancelClose();if(group.classList.contains('is-open')&&pinned){pinned=false;setOpen(group,false)}else{pinned=true;openOnly(group)}});
  toggle?.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){
   e.preventDefault();openOnly(group);
   // Wait for the visibility transition to expose links before moving focus.
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(group.classList.contains('is-open')&&document.activeElement===toggle)dropdown?.querySelector('a')?.focus();
   }));
  }});
  group.addEventListener('keydown',e=>{if(e.key==='Escape'&&group.classList.contains('is-open')){e.preventDefault();cancelClose();setOpen(group,false);toggle?.focus()}});
 });
 hoverMedia.addEventListener?.('change',()=>groups.forEach(g=>setOpen(g,false)));

 document.addEventListener('pointerdown',e=>{desktop.querySelectorAll('.orv-nav-group.is-open').forEach(g=>{if(!g.contains(e.target))setOpen(g,false)})});
}
const mobile=document.querySelector('.site-mobile-menu, .mobile-nav');
if(mobile){
 mobile.innerHTML=items.map((item,i)=>{
  if(!item.groups&&!item.programs)return a(item.name,item.url,' class="orv-mobile-parent orv-mobile-direct"'+(active===item.url.replace('/','')?' aria-current="page"':''));
  const key='orv-accordion-'+item.name.toLowerCase();
  const overview=a(item.groups?'전체 사업 분야 보기':'전체 지원 프로그램 보기',item.url,' class="orv-mobile-overview"');
  const content=overview+(item.groups?
   item.groups.flatMap(group=>group.items).map(link=>a(link.name,link.url)).join(''):
   item.programs.map(p=>a(p.name+' · '+p.description,p.url)).join(''));
  return '<div class="orv-mobile-section"><button type="button" class="orv-mobile-parent" aria-controls="'+key+'" aria-expanded="false"><span class="orv-mobile-parent-label">'+item.name+'<span class="orv-mobile-parent-description">'+item.label+'</span></span><span class="orv-mobile-chevron" aria-hidden="true"></span></button><div class="orv-mobile-subnav" id="'+key+'" hidden>'+content+'</div></div>';
 }).join('')+a('무료 진단 신청',diagnosisPath,' class="orv-mobile-parent orv-mobile-contact"')+a('문의하기','contact/?'+new URLSearchParams([...context].map(([k,v])=>[k,k==='type'?'general':v])).toString(),' class="orv-mobile-parent orv-mobile-contact"');
 mobile.querySelectorAll('.orv-mobile-section>button').forEach(button=>button.addEventListener('click',()=>{
  const next=button.getAttribute('aria-expanded')!=='true';
  mobile.querySelectorAll('.orv-mobile-section>button').forEach(b=>{b.setAttribute('aria-expanded','false');b.nextElementSibling.hidden=true});
  button.setAttribute('aria-expanded',String(next));button.nextElementSibling.hidden=!next;
 }));
 mobile.setAttribute('aria-hidden',mobile.classList.contains('open')?'false':'true');
 mobile.querySelectorAll('a').forEach(link=>{
  const u=new URL(link.href,location.href),normalized=u.pathname.replace(/\/index\.html$/,'/').replace(/\/$/,'')+'/';
  if(normalized!==currentPath)return;
  if(active==='contact'){const requested=new URLSearchParams(location.search).get('type')||'diagnosis';const target=u.searchParams.get('type')||'diagnosis';if((requested==='consultation'?'general':requested)!==target)return;}
  link.setAttribute('aria-current','page');
  const subnav=link.closest('.orv-mobile-subnav');if(subnav){subnav.hidden=false;subnav.previousElementSibling.setAttribute('aria-expanded','true')}
 });
 // Opening, closing, focus and background isolation are owned by navigation.js.
}

})();
