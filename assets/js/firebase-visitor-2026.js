import { publicSubmissionReady, functions } from "./firebase-client-2026.js";
import { httpsCallable } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-functions.js";
if(publicSubmissionReady && navigator.globalPrivacyControl!==true && navigator.doNotTrack!=="1" && window.doNotTrack!=="1"){
  const path=location.pathname;
  if(path.startsWith("/")&&!/^\/(admin|api)(\/|$)/.test(path)&&crypto?.randomUUID){
    let id="";
    try{
      id=sessionStorage.getItem("orientive_anonymous_tab_session_v2")||"";
      if(!/^[0-9a-f-]{36}$/i.test(id)){
        id=crypto.randomUUID();
        sessionStorage.setItem("orientive_anonymous_tab_session_v2",id);
      }
    }catch{}
    if(id){
      let referrer="";
      try{if(document.referrer)referrer=new URL(document.referrer).origin}catch{}
      httpsCallable(functions,"recordVisit",{timeout:12000})({sessionId:id,path,referrer}).catch(()=>{});
    }
  }
}
