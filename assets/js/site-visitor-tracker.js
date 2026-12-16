/* Privacy-respecting analytics: one anonymous browser-tab session id.
 * No IP, full referrer URL, user-agent, customer data, or URL query is transmitted.
 * No requests are sent until an explicit analytics endpoint has been configured.
 */
(()=>{
 'use strict';
 const endpoint=String(window.ORIENTIVE_VISIT_API_URL||'').trim();
 if(!/^https:\/\//.test(endpoint)||endpoint.length>500)return;
 if(navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1')return;
 const path=location.pathname;
 if(path.startsWith('/admin')||path.startsWith('/api')||!path.startsWith('/'))return;
 if(!window.crypto?.randomUUID)return;
 let id;
 try{
  id=sessionStorage.getItem('orientive_anonymous_tab_session_v1');
  if(!id||!/^[0-9a-f-]{36}$/i.test(id)){
   id=crypto.randomUUID();
   sessionStorage.setItem('orientive_anonymous_tab_session_v1',id);
  }
 }catch{return}
 let referrer='';
 try{if(document.referrer)referrer=new URL(document.referrer).origin}catch{}
 const payload={sessionId:id,path,referrer};
 fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),credentials:'omit',cache:'no-store',keepalive:true}).catch(()=>{});
})();
