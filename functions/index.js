"use strict";
const {onCall,HttpsError}=require("firebase-functions/v2/https");
const {defineSecret}=require("firebase-functions/params");
const {initializeApp}=require("firebase-admin/app");
const {getFirestore,FieldValue,Timestamp}=require("firebase-admin/firestore");
const {createHmac}=require("node:crypto");
initializeApp();
const db=getFirestore();
const secret=defineSecret("ORIENTIVE_VISITOR_SECRET");
const REGION="asia-northeast3";
const allowedTypes=new Set(["숙소 성장 진단 상담","일반 상담","서비스 견적 요청"]);
function str(value,max=200){if(typeof value!=="string"||value.length>max)return null;return value.trim()}
function kstParts(){
 const fmt=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Seoul",year:"numeric",month:"2-digit",day:"2-digit"});
 const parts=Object.fromEntries(fmt.formatToParts(new Date()).filter(x=>x.type!=="literal").map(x=>[x.type,x.value]));
 const day=parts.year+"-"+parts.month+"-"+parts.day;
 const date=new Date(day+"T00:00:00.000Z"),weekday=date.getUTCDay();
 date.setUTCDate(date.getUTCDate()-(weekday+6)%7);
 return {day,week:date.toISOString().slice(0,10),month:parts.year+"-"+parts.month+"-01"};
}
function validString(value,max){const s=str(value,max);if(s===null)throw new HttpsError("invalid-argument","입력 항목이 너무 깁니다.");return s}
exports.submitInquiry=onCall({region:REGION,enforceAppCheck:true,maxInstances:12,timeoutSeconds:20},async request=>{
 const data=request.data||{};
 if(data.consent!==true)throw new HttpsError("failed-precondition","개인정보 처리 안내 확인이 필요합니다.");
 const type=validString(data.type,80),name=validString(data.name,80),phone=validString(data.phone,25);
 const email=validString(data.email,160),property=validString(data.property,120),message=validString(data.message,3000);
 if(!allowedTypes.has(type)||!name||!property||!message||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!/[0-9]{8,}/.test(phone.replace(/\D/g,"")))
  throw new HttpsError("invalid-argument","문의 내용을 확인해 주세요.");
 if(data.website)throw new HttpsError("invalid-argument","invalid_input");
 const region=validString(data.region||"",100),rooms=validString(data.rooms||"",200);
 const program=validString(data.program||"",40),service=validString(data.service||"",80);
 const now=FieldValue.serverTimestamp();
 const ref=await db.collection("inquiries").add({
  kind:type,contact_name:name,contact_phone:phone,contact_email:email,property_name:property,
  region,room_details:rooms,program,service,details:message,
  category:"",photo_link:"",business_name:"",business_registration:"",
  status:"new",admin_note:"",createdAt:now,updatedAt:now
 });
 return {ok:true,id:ref.id};
});
exports.recordVisit=onCall({region:REGION,enforceAppCheck:true,secrets:[secret],maxInstances:20,timeoutSeconds:12},async request=>{
 const d=request.data||{},id=str(d.sessionId,60),path=str(d.path,180);
 if(!id||!path||!/^[0-9a-f-]{36}$/i.test(id)||!path.startsWith("/")||path.startsWith("//")||/[?#\u0000-\u001f]/.test(path)||/^\/(?:admin|api)(?:\/|$)/.test(path))
  throw new HttpsError("invalid-argument","invalid_visit");
 const referer=str(d.referrer||"",150);
 let host="";
 if(referer){try{const u=new URL(referer);if(["https:","http:"].includes(u.protocol))host=u.hostname.toLowerCase()}catch{}}
 let channel="referral";
 if(!host||host==="orientive.co.kr"||host==="www.orientive.co.kr")channel="direct";
 else if(/(^|\.)(?:google|naver|daum|bing|yahoo)\./.test(host))channel="search";
 else if(/(?:instagram|facebook|threads|youtube|tiktok|kakao|twitter|x\.com|pinterest)/.test(host))channel="social";
 const periods=kstParts();
 const hash=(text)=>createHmac("sha256",secret.value()).update(text).digest("hex");
 const session=hash(id),bucket=Math.floor(Date.now()/60000);
 const viewMark=db.collection("visit_markers").doc(hash("view|"+session+"|"+path+"|"+bucket));
 const markRefs=[
  ["day",periods.day],["week",periods.week],["month",periods.month]
 ].map(([type,key])=>({type,key,ref:db.collection("visit_markers").doc(hash(type+"|"+key+"|"+session))}));
 const views=await db.runTransaction(async tx=>{
  const snaps=await Promise.all([viewMark,...markRefs.map(x=>x.ref)].map(ref=>tx.get(ref)));
  if(snaps[0].exists)return false;
  const now=FieldValue.serverTimestamp();
  const expiresAt=Timestamp.fromMillis(Date.now()+400*24*60*60*1000);
  tx.create(viewMark,{createdAt:now,expiresAt,period:periods.day});
  markRefs.forEach((m,i)=>{
   const unseen=!snaps[i+1].exists;
   if(unseen)tx.create(m.ref,{createdAt:now,expiresAt,period:m.key});
   const stat=db.collection("visit_stats").doc(m.type+"_"+m.key);
   const update={period:m.type,start:m.key,updatedAt:now,
     sessions:FieldValue.increment(unseen?1:0),views:FieldValue.increment(1)};
   if(m.type==="day"){
    // Only controlled, fixed key categories are used for dynamic field paths.
    update.channels={[channel]:FieldValue.increment(1)};
    // A stable hash is a safe Firestore map key for arbitrary page routes.
    const pageKey=hash(path).slice(0,18);
    update.pages={[pageKey]:FieldValue.increment(1)};
    update.pageLabels={[pageKey]:path};
   }
   tx.set(stat,update,{merge:true});
  });
  return true;
 });
 return {ok:true,counted:views};
});
