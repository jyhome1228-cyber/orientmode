(()=>{'use strict';
const script=document.currentScript;const logoUrl=new URL('../images/orientive-logo-white.svg?v=20261216-brand',script.src).href;
const root=document.createElement('div');root.id='orvHotelChat';root.innerHTML=`
<section class="orv-chat-panel" role="dialog" aria-label="ORIENTIVE 호텔 상담 도우미" aria-modal="false">
<header class="orv-chat-head"><div class="orv-chat-mark"><img src="${logoUrl}" alt="ORIENTIVE" width="125" height="26"></div><div class="orv-chat-headcopy"><strong>호텔 운영 상담</strong></div><button class="orv-chat-close" type="button" aria-label="상담창 닫기">×</button></header>
<div class="orv-chat-messages" aria-live="polite"></div>
<form class="orv-chat-inputbar"><input type="text" maxlength="500" placeholder="메시지를 입력해 주세요." aria-label="메시지 입력"><button class="orv-chat-send" type="submit" aria-label="메시지 보내기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg></button></form></section>`;
const quick=document.getElementById('orvQuickActions');
if(!quick)return;
document.body.appendChild(root);
const launch=document.createElement('button');launch.type='button';launch.className='orv-quick-action orv-quick-action--chat';launch.setAttribute('aria-label','호텔 운영 상담 열기');launch.setAttribute('aria-expanded','false');launch.setAttribute('aria-controls','orvHotelChatPanel');launch.innerHTML='<span>호텔 운영</span><span>상담</span>';quick.prepend(launch);
root.querySelector('.orv-chat-panel').id='orvHotelChatPanel';
window.dispatchEvent(new Event('resize'));
const launcher=launch,panel=root.querySelector('.orv-chat-panel'),close=root.querySelector('.orv-chat-close'),messages=root.querySelector('.orv-chat-messages'),form=root.querySelector('form'),input=root.querySelector('input');
const path=location.pathname.toLowerCase();let program=path.includes('/premium')?'premium':(/\/(middle|growth)(\/|$)/.test(path))?'growth':path.includes('/basic')?'basic':'';
const names={basic:'BASIC',growth:'GROWTH',premium:'PREMIUM'};
const labels={basic:'검색 노출·예약 정보·콘텐츠 점검',growth:'객실 판매·매출·마케팅 개선',premium:'운영 전략·회원 연계·종합 개선'};
const state={facility:'',issue:'',status:'',channel:'',turn:0,history:[]};

function open(manual=false){root.classList.add('is-open');launcher.setAttribute('aria-expanded','true');launcher.setAttribute('aria-label','호텔 운영 상담 닫기');if(!messages.childElementCount)welcome();if(manual&&!matchMedia('(max-width:900px)').matches)requestAnimationFrame(()=>input.focus({preventScroll:true}))}
function shut(){root.classList.remove('is-open');launcher.setAttribute('aria-expanded','false');launcher.setAttribute('aria-label','호텔 운영 상담 열기');if(launcher.getClientRects().length&&getComputedStyle(launcher).visibility!=='hidden')launcher.focus({preventScroll:true})}
launcher.addEventListener('click',()=>root.classList.contains('is-open')?shut():open(true));close.addEventListener('click',shut);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('is-open')){e.preventDefault();shut()}});
function add(text,who='bot'){const el=document.createElement('div');el.className='orv-chat-msg orv-chat-msg--'+who;el.textContent=text;messages.appendChild(el);messages.scrollTop=messages.scrollHeight;return el}
function options(items,fn){const wrap=document.createElement('div');wrap.className='orv-chat-options';items.forEach(item=>{const b=document.createElement('button');b.type='button';b.className='orv-chat-option';b.textContent=item;b.addEventListener('click',()=>{wrap.remove();add(item,'user');fn(item)});wrap.appendChild(b)});messages.appendChild(wrap);messages.scrollTop=messages.scrollHeight}
function welcome(){add('안녕하세요, 오리엔티브입니다.\n숙박시설의 운영과 판매에 관해 어떤 고민이 있으신가요?');if(program){add(names[program]+' 지원 내용을 함께 살펴볼게요.')}options(['예약률을 높이고 싶어요.','검색 노출과 온라인 홍보가 고민이에요.','객실 매출과 요금 전략을 개선하고 싶어요.','호텔 운영 전반을 점검하고 싶어요.'],chooseIssue)}
function chooseIssue(v){state.issue=v;add('말씀 감사합니다. 어떤 숙박시설을 운영하고 계신가요?');options(['호텔','리조트','펜션·풀빌라','콘도·생활형 숙박시설','신규 오픈 준비 중','기타'],chooseFacility)}
function chooseFacility(v){state.facility=v;add('현재 운영 상황은 어느 쪽에 가까우신가요?');options(['정상 운영 중이며 개선이 필요해요.','예약이나 매출이 정체되어 있어요.','리뉴얼 또는 운영 방식 변경을 준비 중이에요.','오픈을 앞두고 준비하고 있어요.'],chooseStatus)}
function chooseStatus(v){state.status=v;add('현재 온라인 예약은 주로 어떤 경로에서 발생하나요?');options(['네이버·OTA 등 외부 예약채널','자체 홈페이지 및 직접 예약','여러 채널을 함께 운영','아직 본격적으로 운영하지 않아요.','잘 모르겠어요.'],chooseChannel)}
function chooseChannel(v){state.channel=v;recommend()}
function recommend(){const s=(state.issue+' '+state.status+' '+state.channel).toLowerCase();let rec=(/운영 전반|리뉴얼|변경|회원|종합/.test(s))?'premium':(/매출|요금|예약률|판매|정체/.test(s))?'growth':(/검색|노출|콘텐츠|후기/.test(s))?'basic':(program||'basic');const detail={basic:'검색 노출 상태, 예약 채널 정보, 객실 콘텐츠와 고객 후기를 우선 확인하는 방향이 적합합니다.',growth:'객실 상품과 요금 구성, 판매 채널별 성과, 시즌별 판매 전략을 함께 살펴보는 방향을 권합니다.',premium:'시설의 운영 구조와 사업 목표, 상품 경쟁력 및 실행 여건을 종합적으로 확인하는 상담이 적합합니다.'};const summary='시설 유형: '+(state.facility||'미입력')+' / 주요 고민: '+(state.issue||'미입력')+' / 운영 상황: '+(state.status||'미입력')+' / 예약 경로: '+(state.channel||'미입력');state.history.push(summary);add('말씀해 주신 고민에 맞춰 아래 프로그램을 추천드립니다.');const card=document.createElement('div');card.className='orv-chat-result';const strong=document.createElement('strong');strong.textContent=names[rec]+' 프로그램';const p=document.createElement('p');p.textContent=detail[rec];const a=document.createElement('a');a.textContent='이 내용으로 상담 신청';const params=new URLSearchParams({type:'diagnosis',program:rec,source:'hotel-assistant'});a.href='/contact/?'+params.toString();a.addEventListener('click',()=>{try{sessionStorage.setItem('orv-assistant-summary-v1',JSON.stringify({program:rec,summary,at:Date.now()}))}catch(_){}});card.append(strong,p,a);messages.appendChild(card);messages.scrollTop=messages.scrollHeight;add('상담 신청을 선택하면 답변 내용이 신청서에 반영됩니다.')}
function freeText(t){messages.querySelectorAll('.orv-chat-options').forEach(w=>w.remove());add(t,'user');state.history.push(t);const v=t.toLowerCase();if((/프로그램|서비스|컨설팅|상담/.test(v)&&/가격|비용|요금|얼마|금액/.test(v))||(/가격|비용|얼마|금액/.test(v)&&!/객실|숙박|판매|예약/.test(v))){add('프로그램은 BASIC 월 100만 원, GROWTH 월 150만 원, PREMIUM 월 250만 원이며 VAT는 별도입니다. 실제 지원 범위와 추가 업무는 시설 상황과 계약 조건에 따라 확정됩니다. 어떤 지원이 필요한지 알려주시면 적합한 프로그램을 안내하겠습니다.');options(['온라인 채널과 콘텐츠 점검','객실 판매와 매출 개선','운영 전반 종합 컨설팅'],chooseIssue);return}if(/예약|점유|판매|매출|요금|객실/.test(v)){state.issue=t;add('예약과 객실 판매 관련 고민이시군요. 객실 요금, 예약 채널, 판매 시기 중 어느 부분이 가장 시급한지 알려주시면 더 구체적으로 안내해 드릴 수 있습니다.');options(['객실 요금과 상품 구성','예약 채널별 판매 성과','비수기·평일 판매 개선','전체적인 매출 구조 점검'],x=>{state.issue=x;chooseFacilityPrompt()});return}if(/검색|노출|홍보|마케팅|홈페이지|콘텐츠|후기/.test(v)){state.issue=t;add('온라인에서 고객이 숙소를 발견하고 예약하기까지의 흐름을 점검할 수 있습니다. 현재 가장 어려운 부분은 무엇인가요?');options(['검색 결과에서 잘 보이지 않아요.','홈페이지 방문 후 예약으로 이어지지 않아요.','사진·소개·후기를 개선하고 싶어요.'],x=>{state.issue=x;chooseFacilityPrompt()});return}add('말씀해주신 내용을 바탕으로 안내해 드릴게요. 숙박시설 유형과 현재 가장 개선하고 싶은 부분을 알려주시면 적합한 지원 방향을 정리하겠습니다.');options(['호텔 / 리조트','펜션 / 풀빌라','신규 오픈 준비 중','검색·예약 유입 개선','객실 판매·매출 개선','운영 전반 점검'],x=>{if(/호텔|리조트|펜션|풀빌라|오픈/.test(x)){state.facility=x;chooseIssuePrompt()}else{state.issue=x;chooseFacilityPrompt()}})}
function chooseIssuePrompt(){add('현재 가장 큰 고민은 무엇인가요?');options(['검색 노출과 예약 유입','객실 판매와 매출','운영 및 상품 경쟁력','종합적인 개선'],chooseIssue)}
function chooseFacilityPrompt(){add('현재 어떤 숙박시설을 운영하고 계신가요?');options(['호텔','리조트','펜션·풀빌라','콘도·생활형 숙박시설','신규 오픈 준비 중'],chooseFacility)}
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
