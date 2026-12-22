import { publicSubmissionReady, functions } from "./firebase-client-2026.js";
import { httpsCallable } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-functions.js";
const form=document.getElementById("orientContactForm");
if(form&&publicSubmissionReady){
  const status=document.getElementById("inqStatus");
  const notice=document.getElementById("inqDeliveryNotice");
  const submit=form.querySelector('button[type="submit"]');
  const confirmLabel=document.querySelector('label[for="inqConfirm"] span');
  submit.textContent="상담 신청 접수하기";
  if(notice)notice.textContent="접수한 문의는 관리자에게 전달되며, 검토 후 개별 안내드립니다.";
  const deliveryStep=document.getElementById("inqStepDelivery");if(deliveryStep)deliveryStep.textContent="신청서 접수";
  if(confirmLabel)confirmLabel.innerHTML='개인정보 수집·이용 안내 및 <a href="../privacy/" target="_blank" rel="noopener">개인정보처리방침</a>을 확인했습니다. <span class="required">*</span>';
  if(status)status.textContent="접수가 완료되면 접수번호가 표시됩니다.";
  const get=id=>String(document.getElementById(id)?.value||"").trim();
  form.addEventListener("submit",async event=>{
    event.preventDefault();event.stopImmediatePropagation();
    if(!(typeof form.orientiveValidate==="function"?form.orientiveValidate():form.reportValidity())){
      status.textContent="필수 입력 항목과 개인정보 처리 안내를 확인해 주세요.";
      return;
    }
    const payload={
      type:get("inqType"),name:get("inqName"),phone:get("inqPhone"),email:get("inqEmail"),
      property:get("inqProperty"),region:get("inqRegion"),rooms:get("inqRooms"),
      program:get("inqProgram"),service:get("inqService"),message:get("inqMessage"),
      consent:document.getElementById("inqConfirm").checked,
      website:""
    };
    if(submit.disabled)return;
    submit.disabled=true;status.textContent="문의 내용을 접수하고 있습니다.";
    try{
      const call=httpsCallable(functions,"submitInquiry",{timeout:18000});
      const result=(await call(payload)).data;
      if(result?.ok!==true||!result.id)throw new Error("not_saved");
      form.reset();
      document.getElementById("inqPreview").hidden=true;
      status.textContent="상담 신청이 접수되었습니다. 접수번호: "+result.id+" · 확인 후 안내드리겠습니다.";
    }catch{
      status.textContent="자동 접수가 완료되지 않았습니다. 문의 내용을 복사해 orientgroup@naver.com으로 보내주세요.";
    }finally{submit.disabled=false}
  },true);
}
