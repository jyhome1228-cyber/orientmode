/* Contact: launch visitor email app or copy a composed draft. Never claim server receipt. */
(()=>{
 const form=document.getElementById('orientContactForm');if(!form)return;
 const status=document.getElementById('inqStatus');
 const copyButton=document.getElementById('inqCopy');
 const preview=document.getElementById('inqPreview');
 const previewText=document.getElementById('inqPreviewText');
 const recipient='orientgroup@naver.com';
 const fields=['inqName','inqPhone','inqEmail','inqProperty','inqMessage'];
 const apiUrl=(window.ORIENTIVE_CONTACT_API_URL||'').trim();
 const siteKey=(window.ORIENTIVE_TURNSTILE_SITE_KEY||'').trim();
 const apiMode=apiUrl.startsWith('https://')&&Boolean(siteKey);
 let captchaId=null;
 const captchaContainer=document.getElementById('inqTurnstile');
 const notice=document.getElementById('inqDeliveryNotice');
 const submitButton=form.querySelector('button[type="submit"]');
 const stepDelivery=document.getElementById('inqStepDelivery');
 const typeField=document.getElementById('inqType');
 const initialType=typeField.value;
 submitButton.disabled=false;copyButton.disabled=false;
 const emailLink=document.getElementById('inqEmailDraft');
 const updateDeliveryStep=text=>{if(stepDelivery)stepDelivery.textContent=text};
 if(apiMode){
  submitButton.textContent='상담 신청서 접수하기';
  updateDeliveryStep('신청서 접수');
  if(notice)notice.textContent='상담 신청 내용을 접수합니다. 접수가 완료되면 접수번호가 표시됩니다. 자동 접수가 실패하면 이메일로 직접 문의하실 수 있습니다.';
  if(captchaContainer){
   captchaContainer.hidden=false;
   const loader=document.createElement('script');
   loader.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
   loader.async=true;loader.defer=true;
   loader.addEventListener('load',()=>{
    if(window.turnstile?.render)captchaId=window.turnstile.render(captchaContainer,{sitekey:siteKey,theme:'light'});
   });
   loader.addEventListener('error',()=>{message('자동 접수 확인을 불러오지 못했습니다. 문의 내용 복사 기능으로 이메일을 발송해 주시기 바랍니다.')});
   document.head.appendChild(loader);
  }
 }

 const params=new URLSearchParams(location.search);const requested=(params.get('program')||'').toLowerCase();
 const programs={basic:'BASIC',middle:'GROWTH',growth:'GROWTH',premium:'PREMIUM'};
 if(Object.prototype.hasOwnProperty.call(programs,requested))document.getElementById('inqProgram').value=programs[requested];
 const selectedService=(params.get('service')||'').toLowerCase();
 const serviceMap={
  'hotel-operations':'호텔 운영·위탁관리',
  'hotel-sales-marketing':'호텔 매출·마케팅',
  'hospitality-development':'숙박자산 개발·공간개선',
  'real-estate-investment':'부동산·금융·투자',
  'membership-partnerships':'멤버십·제휴 네트워크',
  'brand-complex-development':'브랜드·복합사업 개발'
 };
 if(Object.prototype.hasOwnProperty.call(serviceMap,selectedService))document.getElementById('inqService').value=serviceMap[selectedService];
 const typeParam=(params.get('type')||'').toLowerCase();
 if(typeParam==='general'||typeParam==='consultation'||(!typeParam&&(Object.prototype.hasOwnProperty.call(programs,requested)||Object.prototype.hasOwnProperty.call(serviceMap,selectedService))))typeField.value='일반 상담';
 if(typeParam==='quote')typeField.value='서비스 견적 요청';
 if(typeParam==='diagnosis')typeField.value=initialType;
 const heading=document.getElementById('contact-page-title');
 const desc=document.querySelector('.contact-intro__description');
 const selection=document.querySelector('.contact-intro__selection');
 const defaults={heading:heading?.textContent,desc:desc?.innerHTML,selection:selection?.textContent};
 function updateIntro(){
  if(typeField.value===initialType){if(heading)heading.textContent=defaults.heading;if(desc)desc.innerHTML=defaults.desc;if(selection)selection.textContent=defaults.selection;return;}
  if(heading)heading.textContent=typeField.value==='서비스 견적 요청'?'서비스 견적 요청':'숙박사업 상담 문의';
  if(desc)desc.textContent='시설 운영 현황과 필요한 지원 분야를 알려주시면 상담 내용을 검토합니다.';
  if(selection)selection.textContent='시설별 지원 범위 및 진행 조건은 별도 협의합니다.';
 }
 typeField.addEventListener('change',updateIntro);updateIntro();
 const concerns={search:'검색 노출과 예약 전환',weekday:'평일·비수기 객실 판매',pricing:'객실 요금 산정',reviews:'예약채널 콘텐츠와 후기 관리',returning:'재방문 고객 관리'};
 const concern=(params.get('concern')||'').toLowerCase();
 const inquiry=document.getElementById('inqMessage');
 if(inquiry&&!inquiry.value&&Object.prototype.hasOwnProperty.call(concerns,concern)){
  inquiry.value='주요 운영 과제: '+concerns[concern]+'\n';
  inquiry.placeholder='시설 운영 현황과 주요 개선 과제를 기재해 주세요.';
 }
 let assistantSummary='';
 if(params.get('source')==='hotel-assistant'){
  try{
   const id=params.get('draft')||'';
   const key=/^[a-z0-9-]{8,80}$/i.test(id)?'orv-assistant-draft-v2:'+id:'orv-assistant-summary-v1';
   const stored=sessionStorage.getItem(key);
   if(stored){
    const draft=JSON.parse(stored);
    if(draft.program===requested&&Date.now()-draft.at>=0&&Date.now()-draft.at<600000&&typeof draft.summary==='string')assistantSummary=draft.summary.trim();
    else sessionStorage.removeItem(key);
    if(key==='orv-assistant-summary-v1')sessionStorage.removeItem(key);
   }
  }catch(_){}
 }
 // Read legacy links once, without leaving customer chat text in the address bar.
 if(!assistantSummary)assistantSummary=(params.get('assistant_summary')||'').trim();
 if(params.has('assistant_summary')){try{const url=new URL(location.href);url.searchParams.delete('assistant_summary');history.replaceState(history.state,'',url.pathname+url.search+url.hash)}catch(_){}}
 if(inquiry&&assistantSummary&&!inquiry.value.includes('[호텔 운영 상담 도우미 사전 상담 내용]')){
  const cleanSummary=assistantSummary.slice(0,1200);
  inquiry.value=(inquiry.value?inquiry.value+'\n\n':'')+'[호텔 운영 상담 도우미 사전 상담 내용]\n'+cleanSummary;
  inquiry.placeholder='상담 도우미에서 나눈 내용이 입력되어 있습니다. 추가 설명을 적어주세요.';
 }
 const get=id=>document.getElementById(id).value.trim();
 const message=(text)=>{status.textContent=text};
 function compose(){
  const type=get('inqType')===initialType?'무료 초기 진단 신청':get('inqType');
  const subject='[ORIENTIVE '+type+'] '+get('inqProperty').replace(/[\r\n]+/g,' ');
  const body=[
   '문의 유형: '+type,'담당자명: '+get('inqName'),
   '연락처: '+get('inqPhone'),'이메일: '+get('inqEmail'),
   '시설명: '+get('inqProperty'),
   '소재 지역: '+get('inqRegion'),'객실 수: '+get('inqRooms'),
   '관심 사업 분야: '+get('inqService'),'관심 프로그램: '+get('inqProgram'),
   '','문의 내용:',get('inqMessage')
  ].join('\n');
  return {subject,body,text:'받는 사람: '+recipient+'\n제목: '+subject+'\n\n'+body};
 }
 function validate(){
  fields.forEach(id=>{
   const f=document.getElementById(id);
   f.setCustomValidity(f.value.trim()?'':'필수 항목을 입력해 주세요.');
  });
  const email=document.getElementById('inqEmail');
  if(email.value.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()))email.setCustomValidity('이메일 주소를 확인해 주세요.');
  const phone=document.getElementById('inqPhone');
  if(phone.value.trim()&&(!/^[+\d\s().-]+$/.test(phone.value.trim())||phone.value.replace(/\D/g,'').length<8))phone.setCustomValidity('연락 가능한 전화번호를 입력해 주세요.');
  const invalid=[...form.querySelectorAll('input,select,textarea')].filter(f=>!f.checkValidity());
  form.querySelectorAll('[aria-invalid]').forEach(f=>f.removeAttribute('aria-invalid'));
  if(invalid.length){
   invalid.forEach(f=>f.setAttribute('aria-invalid','true'));
   const first=invalid[0];
   const text=first.id==='inqConfirm'?'개인정보처리방침 및 상담 접수 안내를 확인해 주세요.':'필수 항목 또는 입력 형식을 확인해 주세요: '+(form.querySelector('label[for="'+first.id+'"]')?.textContent.trim()||'입력 항목');
   message(text);
   const custom=first.hidden&&document.getElementById(first.id+'Trigger');
   if(custom){custom.setAttribute('aria-invalid','true');custom.focus()}else{first.focus();first.reportValidity()}
   return false;
  }
  return true;
 }
 function showDraft(text){preview.hidden=false;previewText.value=text;}
 function draftURL(subject,body){return 'mailto:'+recipient+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)}
 function updateEmailLink(draft){if(!emailLink)return;const url=draftURL(draft.subject,draft.body);emailLink.href=url.length<=1800?url:'mailto:'+recipient+'?subject='+encodeURIComponent(draft.subject);emailLink.hidden=false;}
 form.addEventListener('reset',()=>setTimeout(()=>{updateIntro();form.querySelectorAll('[aria-invalid]').forEach(f=>f.removeAttribute('aria-invalid'));fields.forEach(id=>document.getElementById(id).setCustomValidity(''));if(emailLink)emailLink.hidden=true;},0));
 form.orientiveValidate=validate;
 function refresh(){
  form.querySelectorAll('[aria-invalid]').forEach(f=>{if(f.checkValidity())f.removeAttribute('aria-invalid')});
  if(!preview.hidden){const draft=compose();previewText.value=draft.text;updateEmailLink(draft)}
 }
 form.addEventListener('input',e=>{if(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement)e.target.setCustomValidity('');refresh()});
 form.addEventListener('change',refresh);
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(submitButton.disabled||!validate())return;
  if(!apiMode){
   const draft=compose();const url=draftURL(draft.subject,draft.body);
   showDraft(draft.text);updateEmailLink(draft);
   // Mail handlers commonly truncate long mailto URLs. Keep the complete draft
   // visible instead, so the user can copy every field without data loss.
   if(url.length>1800){message('문의 내용이 길어 이메일 초안을 직접 붙여넣어야 합니다. 아래 내용을 복사한 뒤 이메일 앱을 열어 발송해 주세요. 아직 문의가 전달되지 않았습니다.');preview.scrollIntoView({block:'nearest',behavior:'auto'});return}
   message('이메일 초안이 준비되었습니다. 아직 문의가 전달되지 않았습니다. 이메일 앱에서 직접 발송해 주세요. 앱이 열리지 않으면 아래 내용을 복사해 '+recipient+'으로 보내주세요.');
   const a=document.createElement('a');a.href=url;document.body.appendChild(a);a.click();a.remove();
   return;
  }
  const token=captchaId!==null&&window.turnstile?.getResponse?.(captchaId);
  if(!token){message('스팸 방지 확인을 완료해 주세요. 확인이 어렵다면 문의 내용을 복사해 이메일로 보내주세요.');return}
  const payload={
   type:get('inqType'),name:get('inqName'),phone:get('inqPhone'),email:get('inqEmail'),
   property:get('inqProperty'),region:get('inqRegion'),
   rooms:get('inqRooms'),program:get('inqProgram'),
   service:get('inqService'),
   message:get('inqMessage'),consent:document.getElementById('inqConfirm').checked,website:'',turnstileToken:token
  };
  submitButton.disabled=true;message('접수 서버에 전송 중입니다.');
  try{
   const controller=new AbortController();
   const timer=setTimeout(()=>controller.abort(),15000);
   let response;
   try{response=await fetch(apiUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal,credentials:'omit'})}
   finally{clearTimeout(timer)}
   const result=await response.json().catch(()=>({}));
   if(response.status===201&&result.ok===true&&result.id){
    message('접수가 완료되었습니다. 접수번호: '+result.id+'. 담당자 확인 후 안내드리겠습니다.');
    form.reset();preview.hidden=true;
   }else throw Error('submission_failed');
  }catch{
   const draft=compose();showDraft(draft.text);updateEmailLink(draft);
   message('자동 접수가 완료되지 않았습니다. 문의 내용을 복사하여 '+recipient+'으로 발송해 주시기 바랍니다.');
  }finally{
   submitButton.disabled=false;
   if(captchaId!==null&&window.turnstile?.reset)window.turnstile.reset(captchaId);
  }
 });
 copyButton.addEventListener('click',async()=>{
  if(!validate())return;
  const draft=compose(),{text}=draft;showDraft(text);updateEmailLink(draft);
  try{
   if(!navigator.clipboard?.writeText)throw Error('Clipboard unsupported');
   await navigator.clipboard.writeText(text);showDraft(text);
   message('문의 내용을 복사했습니다. '+recipient+'으로 발송해 주시기 바랍니다. 복사만으로는 문의가 전달되지 않습니다.');
  }catch{
   preview.hidden=false;previewText.value=text;previewText.focus();previewText.select();
   try{previewText.setSelectionRange(0,text.length)}catch{}
   message('자동 복사를 사용할 수 없습니다. 아래 내용을 복사하여 '+recipient+'으로 이메일을 발송해 주시기 바랍니다.');
  }
 });
})();