/* Compose an enquiry in the visitor's email app; no information is stored here. */
(()=>{
 const form=document.getElementById('orientContactForm');
 if(!form)return;
 const status=document.getElementById('inqStatus');
 const copyButton=document.getElementById('inqCopy');
 const preview=document.getElementById('inqPreview');
 const previewText=document.getElementById('inqPreviewText');
 const recipient='orientgroup@naver.com';
 const required=['inqName','inqPhone','inqEmail','inqProperty','inqMessage'];
 const program=new URLSearchParams(location.search).get('program');
 const programs={basic:'BASIC',middle:'GROWTH',growth:'GROWTH',premium:'PREMIUM'};
 if(program&&Object.prototype.hasOwnProperty.call(programs,program)){
  document.getElementById('inqProgram').value=programs[program];
 }
 const get=id=>document.getElementById(id).value.trim();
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
  required.forEach(id=>{
   const field=document.getElementById(id);
   field.setCustomValidity(field.value.trim()?'':'필수 항목을 입력해 주세요.');
  });
  return form.reportValidity();
 }
 form.addEventListener('input',event=>{
  event.target.setCustomValidity?.('');
  if(!preview.hidden)previewText.value=compose().text;
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  if(!validate())return;
  const {subject,body}=compose();
  status.textContent='이메일 작성 화면에서 직접 전송해 주세요. 아직 문의가 접수된 것은 아닙니다.';
  location.href='mailto:'+recipient+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
 });
 copyButton.addEventListener('click',async()=>{
  if(!validate())return;
  const {text}=compose();
  try{
   if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');
   await navigator.clipboard.writeText(text);
   preview.hidden=true;
   status.textContent='문의 내용을 복사했습니다. '+recipient+'으로 직접 보내주세요.';
  }catch{
   preview.hidden=false;
   previewText.value=text;
   previewText.focus();
   previewText.select();
   previewText.setSelectionRange(0,text.length);
   status.textContent='아래 문의 내용을 직접 복사해 '+recipient+'으로 보내주세요.';
  }
 });
})();
