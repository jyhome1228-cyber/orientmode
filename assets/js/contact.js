/* Contact: launch visitor email app or copy a composed draft. Never claim server receipt. */
(()=>{
 const form=document.getElementById('orientContactForm');if(!form)return;
 const status=document.getElementById('inqStatus');
 const copyButton=document.getElementById('inqCopy');
 const preview=document.getElementById('inqPreview');
 const previewText=document.getElementById('inqPreviewText');
 const recipient='orientgroup@naver.com';
 const fields=['inqName','inqPhone','inqEmail','inqProperty','inqMessage'];
 const params=new URLSearchParams(location.search);const requested=(params.get('program')||'').toLowerCase();
 const programs={basic:'BASIC',middle:'GROWTH',growth:'GROWTH',premium:'PREMIUM'};
 if(Object.prototype.hasOwnProperty.call(programs,requested))document.getElementById('inqProgram').value=programs[requested];
 const get=id=>document.getElementById(id).value.trim();
 const message=(text)=>{status.textContent=text};
 function compose(){
  const subject='[ORIENTIVE '+get('inqType')+'] '+get('inqProperty');
  const body=[
   '문의 유형: '+get('inqType'),'담당자: '+get('inqName'),
   '연락처: '+get('inqPhone'),'이메일: '+get('inqEmail'),
   '숙소명: '+get('inqProperty'),'시설 유형: '+get('inqCategory'),
   '소재 지역: '+get('inqRegion'),'객실 수 및 규모: '+get('inqRooms'),
   '숙소 사진 링크: '+get('inqPhotos'),'관심 프로그램: '+get('inqProgram'),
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
 form.addEventListener('submit',e=>{
  e.preventDefault();if(!validate())return;
  const {subject,body}=compose();
  message('이메일 앱이 열리면 직접 발송해 주세요. 아직 상담 신청이 접수된 것은 아닙니다.');
  const a=document.createElement('a');a.href='mailto:'+recipient+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  a.click();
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