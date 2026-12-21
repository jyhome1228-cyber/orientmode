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
 const fallback='이메일 앱에서 직접 발송하거나 문의 내용을 복사해 전송해 주세요.';
 if(apiMode){
  submitButton.textContent='상담 신청서 접수하기';
  if(notice)notice.textContent='상담 내용을 안전하게 접수 서버에 전송합니다. 접수가 완료되면 접수번호가 표시됩니다. 자동 접수가 실패하면 이메일로 직접 문의하실 수 있습니다.';
  if(captchaContainer){
   captchaContainer.hidden=false;
   const loader=document.createElement('script');
   loader.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
   loader.async=true;loader.defer=true;
   loader.addEventListener('load',()=>{
    if(window.turnstile?.render)captchaId=window.turnstile.render(captchaContainer,{sitekey:siteKey,theme:'light'});
   });
   loader.addEventListener('error',()=>{message('스팸 검증을 불러오지 못했습니다. 문의 내용 복사 기능으로 이메일을 보내주세요.')});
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
 const concerns={search:'검색 노출과 예약 전환',weekday:'평일·비수기 객실 판매',pricing:'객실 요금 산정',reviews:'예약채널 콘텐츠와 후기 관리',returning:'재방문 고객 관리'};
 const concern=(params.get('concern')||'').toLowerCase();
 const inquiry=document.getElementById('inqMessage');
 if(inquiry&&!inquiry.value&&Object.prototype.hasOwnProperty.call(concerns,concern)){
  inquiry.value='주요 운영 과제: '+concerns[concern]+'\n';
  inquiry.placeholder='현재 운영 상황과 구체적으로 개선하고 싶은 내용을 적어 주세요.';
 }
 const get=id=>document.getElementById(id).value.trim();
 const message=(text)=>{status.textContent=text};
 function compose(){
  const subject='[ORIENTIVE '+get('inqType')+'] '+get('inqProperty');
  const body=[
   '문의 유형: '+get('inqType'),'담당자: '+get('inqName'),
   '연락처: '+get('inqPhone'),'이메일: '+get('inqEmail'),
   '숙소명: '+get('inqProperty'),
   '소재 지역: '+get('inqRegion'),'객실 수 및 규모: '+get('inqRooms'),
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
  const invalid=[...form.querySelectorAll('input,select,textarea')].filter(f=>!f.checkValidity());
  form.querySelectorAll('[aria-invalid]').forEach(f=>f.removeAttribute('aria-invalid'));
  if(invalid.length){
   invalid.forEach(f=>f.setAttribute('aria-invalid','true'));
   const first=invalid[0];
   const text=first.id==='inqConfirm'?'이메일 발송 안내를 확인해 주세요.':'필수 항목 또는 입력 형식을 확인해 주세요: '+(form.querySelector('label[for="'+first.id+'"]')?.textContent.trim()||'입력 항목');
   message(text);first.focus();first.reportValidity();return false;
  }
  return true;
 }
 function refresh(){
  form.querySelectorAll('[aria-invalid]').forEach(f=>{if(f.checkValidity())f.removeAttribute('aria-invalid')});
  if(!preview.hidden)previewText.value=compose().text;
 }
 form.addEventListener('input',e=>{if(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement)e.target.setCustomValidity('');refresh()});
 form.addEventListener('change',refresh);
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(!validate())return;
  if(!apiMode){
   const {subject,body}=compose();
   message('이메일 앱이 열리면 직접 발송해 주세요. 아직 상담 신청이 접수된 것은 아닙니다.');
   const a=document.createElement('a');a.href='mailto:'+recipient+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);a.click();
   return;
  }
  const token=captchaId!==null&&window.turnstile?.getResponse?.(captchaId);
  if(!token){message('스팸 방지 확인을 완료해 주세요. 확인이 어렵다면 문의 내용을 복사해 이메일로 보내주세요.');return}
  const payload={
   type:get('inqType'),name:get('inqName'),phone:get('inqPhone'),email:get('inqEmail'),
   property:get('inqProperty'),region:get('inqRegion'),
   rooms:get('inqRooms'),program:get('inqProgram'),
   service:get('inqService'),
   message:get('inqMessage'),website:'',turnstileToken:token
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
   message('자동 접수가 완료되지 않았습니다. 접수된 것으로 간주하지 말고 문의 내용을 복사해 '+recipient+'으로 직접 보내주세요.');
  }finally{
   submitButton.disabled=false;
   if(captchaId!==null&&window.turnstile?.reset)window.turnstile.reset(captchaId);
  }
 });
 copyButton.addEventListener('click',async()=>{
  if(!validate())return;
  const {text}=compose();
  try{
   if(!navigator.clipboard?.writeText)throw Error('Clipboard unsupported');
   await navigator.clipboard.writeText(text);preview.hidden=true;
   message('문의 내용을 복사했습니다. '+recipient+'으로 직접 보내주세요. 아직 접수된 것은 아닙니다.');
  }catch{
   preview.hidden=false;previewText.value=text;previewText.focus();previewText.select();
   try{previewText.setSelectionRange(0,text.length)}catch{}
   message('자동 복사가 지원되지 않습니다. 아래 내용을 직접 복사해 '+recipient+'으로 이메일을 보내주세요.');
  }
 });
})();