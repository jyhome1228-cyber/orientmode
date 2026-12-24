(()=>{'use strict';
if(document.getElementById('orvHotelChat'))return;
const script=document.currentScript;if(!script?.src)return;const logoUrl=new URL('../images/orientive-logo-white.svg?v=20261216-brand',script.src).href;
const root=document.createElement('div');root.id='orvHotelChat';root.innerHTML=`
<section class="orv-chat-panel" role="dialog" aria-label="ORIENTIVE 호텔 상담 도우미" aria-modal="false">
<header class="orv-chat-head"><div class="orv-chat-mark"><img src="${logoUrl}" alt="ORIENTIVE" width="125" height="26"></div><div class="orv-chat-headcopy"><strong>호텔 운영 상담</strong></div><button class="orv-chat-close" type="button" aria-label="상담창 닫기">×</button></header>
<div class="orv-chat-messages" aria-live="polite"></div>
<form class="orv-chat-inputbar"><input type="text" maxlength="500" placeholder="메시지를 입력해 주세요." aria-label="메시지 입력"><button class="orv-chat-send" type="submit" aria-label="메시지 보내기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg></button></form></section>`;
const quick=document.getElementById('orvQuickActions');
if(!quick)return;
document.body.appendChild(root);
const launch=document.createElement('button');launch.type='button';launch.className='orv-quick-action orv-quick-action--chat';launch.setAttribute('aria-label','호텔 운영 상담 열기');launch.setAttribute('aria-expanded','false');launch.setAttribute('aria-controls','orvHotelChatPanel');launch.innerHTML='<span>호텔 운영</span><span>상담</span>';quick.prepend(launch);
root.querySelector('.orv-chat-panel').id='orvHotelChatPanel';root.setAttribute('aria-hidden','true');root.inert=true;
window.dispatchEvent(new Event('resize'));
const launcher=launch,panel=root.querySelector('.orv-chat-panel'),close=root.querySelector('.orv-chat-close'),messages=root.querySelector('.orv-chat-messages'),form=root.querySelector('form'),input=root.querySelector('input');
const path=location.pathname.toLowerCase();let program=path.includes('/premium')?'premium':(/\/(middle|growth)(\/|$)/.test(path))?'growth':path.includes('/basic')?'basic':'';
const names={basic:'BASIC',growth:'GROWTH',premium:'PREMIUM'};
const state={facility:'',issue:'',status:'',channel:'',step:'issue'};
const questions={
 issue:['예약률을 높이고 싶어요.','검색 노출과 온라인 홍보가 고민이에요.','객실 매출과 요금 전략을 개선하고 싶어요.','호텔 운영 전반을 점검하고 싶어요.'],
 facility:['호텔','리조트','펜션·풀빌라','콘도·생활형 숙박시설','신규 오픈 준비 중','기타'],
 status:['정상 운영 중이며 개선이 필요해요.','예약이나 매출이 정체되어 있어요.','리뉴얼 또는 운영 방식 변경을 준비 중이에요.','오픈을 앞두고 준비하고 있어요.'],
 channel:['네이버·OTA 등 외부 예약채널','자체 홈페이지 및 직접 예약','여러 채널을 함께 운영','아직 본격적으로 운영하지 않아요.','잘 모르겠어요.']
};
const prompts={issue:'현재 가장 큰 고민은 무엇인가요?',facility:'어떤 숙박시설을 운영하고 계신가요?',status:'현재 운영 상황은 어느 쪽에 가까우신가요?',channel:'현재 온라인 예약은 주로 어떤 경로에서 발생하나요?'};
const draftPrefix='orv-assistant-draft-v2:';
const base=new URL('../../',script.src);
function open(manual=false){root.inert=false;root.setAttribute('aria-hidden','false');root.classList.add('is-open');launcher.setAttribute('aria-expanded','true');launcher.setAttribute('aria-label','호텔 운영 상담 닫기');if(!messages.childElementCount)welcome();if(manual&&!matchMedia('(max-width:900px)').matches)requestAnimationFrame(()=>input.focus({preventScroll:true}))}
function shut(){if(!root.classList.contains('is-open'))return;if(root.contains(document.activeElement)&&!launcher.closest('[inert]'))launcher.focus({preventScroll:true});root.classList.remove('is-open');root.inert=true;root.setAttribute('aria-hidden','true');launcher.setAttribute('aria-expanded','false');launcher.setAttribute('aria-label','호텔 운영 상담 열기')}
launcher.addEventListener('click',()=>root.classList.contains('is-open')?shut():open(true));close.addEventListener('click',shut);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&!document.body.classList.contains('menu-open')&&root.classList.contains('is-open')){e.preventDefault();shut()}});
function add(text,who='bot'){const el=document.createElement('div');el.className='orv-chat-msg orv-chat-msg--'+who;el.textContent=text;messages.appendChild(el);messages.scrollTop=messages.scrollHeight;return el}
function clearActions(){messages.querySelectorAll('.orv-chat-options,.orv-chat-result').forEach(w=>w.remove())}
function options(items,fn){const wrap=document.createElement('div');wrap.className='orv-chat-options';items.forEach(item=>{const b=document.createElement('button');b.type='button';b.className='orv-chat-option';b.textContent=item;b.addEventListener('click',()=>{if(!wrap.isConnected)return;wrap.remove();add(item,'user');fn(item);if(!matchMedia('(max-width:900px)').matches&&!root.inert)input.focus({preventScroll:true})});wrap.appendChild(b)});messages.appendChild(wrap);messages.scrollTop=messages.scrollHeight}
function welcome(){add('안녕하세요, 오리엔티브입니다.\n숙박시설의 운영과 판매에 관해 어떤 고민이 있으신가요?');if(program)add(names[program]+' 지원 내용을 함께 살펴볼게요.');state.step='issue';options(questions.issue,answer)}
function ask(step){state.step=step;add(prompts[step]);options(questions[step],answer)}
function reset(){state.facility=state.issue=state.status=state.channel='';messages.replaceChildren();welcome()}
function answer(value){
 const step=state.step;clearActions();
 if(step==='issue'){state.issue=value;state.facility=state.status=state.channel='';ask('facility')}
 else if(step==='facility'){state.facility=value;ask('status')}
 else if(step==='status'){state.status=value;ask('channel')}
 else if(step==='channel'){state.channel=value;recommend()}
 else{state.issue=value;state.facility=state.status=state.channel='';ask('facility')}
}
function selectProgram(){
 const issue=state.issue.toLowerCase(),context=state.status.toLowerCase();
 if(/운영.*(전반|종합)|종합|재방문|회원|리뉴얼|운영 방식 변경|전반.*점검/.test(issue))return 'premium';
 if(/검색|노출|홍보|콘텐츠|후기|온라인|홈페이지/.test(issue))return 'basic';
 if(/매출|요금|객실|예약|점유|판매|수익|비수기/.test(issue))return 'growth';
 if(/리뉴얼|운영 방식 변경/.test(context))return 'premium';
 if(/정체/.test(context))return 'growth';
 return program||'basic';
}
function recommend(){
 clearActions();state.step='result';
 const rec=selectProgram();
 const detail={basic:'검색 노출 상태, 예약 채널 정보, 객실 콘텐츠와 고객 후기를 우선 확인하는 방향이 적합합니다.',growth:'객실 상품과 요금 구성, 판매 채널별 성과, 시즌별 판매 전략을 함께 살펴보는 방향을 권합니다.',premium:'시설의 운영 구조와 사업 목표, 상품 경쟁력 및 실행 여건을 종합적으로 확인하는 상담이 적합합니다.'};
 const summary=['시설 유형: '+(state.facility||'미입력'),'주요 고민: '+(state.issue||'미입력'),'운영 상황: '+(state.status||'미입력'),'예약 경로: '+(state.channel||'미입력')].join('\n');
 add('말씀해 주신 고민을 기준으로 검토할 프로그램을 안내합니다.');
 const card=document.createElement('div');card.className='orv-chat-result';const strong=document.createElement('strong');strong.textContent=names[rec]+' 프로그램';const p=document.createElement('p');p.textContent=detail[rec];
 const a=document.createElement('a');a.textContent='이 내용으로 상담 신청';
 const target=new URL('contact/',base);target.search=new URLSearchParams({type:'diagnosis',program:rec,source:'hotel-assistant'}).toString();
 a.href=target.pathname+target.search;
 a.addEventListener('click',()=>{
  try{
   const id=crypto.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
   // Only a short-lived, tab-local draft is transferred. No chat text in the address bar.
   for(let i=sessionStorage.length-1;i>=0;i--){const key=sessionStorage.key(i);if(key?.startsWith(draftPrefix)){try{if(Date.now()-JSON.parse(sessionStorage.getItem(key)).at>600000)sessionStorage.removeItem(key)}catch{sessionStorage.removeItem(key)}}}
   sessionStorage.setItem(draftPrefix+id,JSON.stringify({program:rec,summary:summary.slice(0,1200),at:Date.now()}));
   target.searchParams.set('draft',id);a.href=target.pathname+target.search;
  }catch(_){}
 });
 card.append(strong,p,a);messages.appendChild(card);
 const restart=document.createElement('button');restart.type='button';restart.className='orv-chat-option';restart.textContent='다시 상담하기';restart.addEventListener('click',reset);const wrap=document.createElement('div');wrap.className='orv-chat-options';wrap.append(restart);messages.appendChild(wrap);messages.scrollTop=messages.scrollHeight;
}
function freeText(t){
 const v=t.toLowerCase();clearActions();add(t,'user');
 if(/^(다시|처음|초기화|새 상담|다시 상담하기)[.!\s]*$/.test(v)){reset();return}
 const pricing=/프로그램|서비스|컨설팅|상담/.test(v)&&/가격|비용|요금|얼마|금액/.test(v)||/가격|비용|얼마|금액/.test(v)&&!/객실|숙박|판매|예약/.test(v);
 if(pricing){add('BASIC 월 100만 원, GROWTH 월 150만 원, PREMIUM 월 250만 원이며 VAT는 별도입니다. 지원 범위와 추가 업무는 시설 상황에 따라 확정됩니다.');if(state.step==='result')recommend();else{add(prompts[state.step]);options(questions[state.step],answer)}return}
 if(/^(상담|상담 신청|문의|문의하기|문의 신청|무료 진단|진단 신청)[.!\s]*$/.test(v)){recommend();return}
 if(state.step==='result')state.step='issue';
 answer(t);
}
form.addEventListener('submit',e=>{e.preventDefault();const t=input.value.trim();if(!t)return;input.value='';freeText(t)});
// Keep the input and close control within the visible viewport when a mobile keyboard opens.
const viewport=window.visualViewport;
function fitViewport(){
 if(!viewport||!matchMedia('(max-width:900px)').matches){root.style.removeProperty('--orv-chat-visible-height');root.style.removeProperty('--orv-chat-keyboard-offset');return}
 root.style.setProperty('--orv-chat-visible-height',Math.round(viewport.height)+'px');
 root.style.setProperty('--orv-chat-keyboard-offset',Math.max(0,Math.round(innerHeight-viewport.height-viewport.offsetTop))+'px');
}
viewport?.addEventListener('resize',fitViewport);viewport?.addEventListener('scroll',fitViewport);window.addEventListener('resize',fitViewport);fitViewport();
if(/\/solutions(?:\/|$)/.test(path))open(false);
})();
