/* Optional Vercel Function: NOT executable on GitHub Pages. Secrets stay in server env. */
const ORIGIN='https://orientive.co.kr', TO='orientgroup@naver.com', MAX=18000;
const LIMITS={type:80,name:80,phone:25,email:160,property:120,category:60,region:100,rooms:200,photos:500,program:40,business_name:120,business_registration:12,service:80,message:3000};
const env=k=>(process.env[k]||'').trim();
const cors={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin'};
function json(data,code=200,headers={}){return new Response(JSON.stringify(data),{status:code,headers:{...cors,...headers,'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}})}
function validate(obj){
 const d={};
 for(const [key,max] of Object.entries(LIMITS)){if(typeof obj[key]!=='string'||obj[key].length>max)return null;d[key]=obj[key].trim()}
 if(!d.name||!d.phone||!d.email||!d.property||!d.message||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))return null;
 if(!['숙소 성장 진단 상담','일반 상담','서비스 견적 요청'].includes(d.type))return null;
 if(d.photos){try{const u=new URL(d.photos);if(u.protocol!=='https:'&&u.protocol!=='http:')return null}catch{return null}}
 if(d.business_registration&&!/^[0-9]{3}-?[0-9]{2}-?[0-9]{5}$/.test(d.business_registration))return null;
 return d;
}
async function verify(token){
 if(!token||!env('TURNSTILE_SECRET_KEY'))return false;
 try{const body=new URLSearchParams({secret:env('TURNSTILE_SECRET_KEY'),response:token});
 const response=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body,signal:AbortSignal.timeout(7000)});
 const result=await response.json();return response.ok&&result.success===true&&(!result.hostname||result.hostname==='orientive.co.kr')}catch{return false}
}
async function persist(d){
 const r=await fetch(env('SUPABASE_URL').replace(/\/$/,'')+'/rest/v1/orientive_inquiries',{method:'POST',
 headers:{apikey:env('SUPABASE_SERVICE_ROLE_KEY'),Authorization:'Bearer '+env('SUPABASE_SERVICE_ROLE_KEY'),'Content-Type':'application/json',Prefer:'return=representation'},
 body:JSON.stringify({kind:d.type,contact_name:d.name,contact_phone:d.phone,contact_email:d.email,property_name:d.property,category:d.category,region:d.region,room_details:d.rooms,photo_link:d.photos||null,program:d.program,business_name:d.business_name||null,business_registration:d.business_registration||null,service:d.service||null,details:d.message,status:'new'}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error('insert_failed');
 const rows=await r.json();if(!rows[0]?.id)throw Error('missing_id');return rows[0].id;
}
async function alert(d,id){
 if(!env('RESEND_API_KEY')||!env('ORIENTIVE_NOTIFICATION_FROM'))return false;
 const body=['문의 식별번호: '+id,'문의 유형: '+d.type,'담당자: '+d.name,'연락처: '+d.phone,'이메일: '+d.email,'숙소명: '+d.property,'시설 유형: '+d.category,'소재 지역: '+d.region,'객실 수: '+d.rooms,'사진 링크: '+d.photos,'사업자명: '+d.business_name,'사업자등록번호: '+d.business_registration,'관심 사업 분야: '+d.service,'프로그램: '+d.program,'','문의 내용:',d.message].join('\n');
 try{const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env('RESEND_API_KEY'),'Content-Type':'application/json','Idempotency-Key':'orientive-inquiry-'+id},body:JSON.stringify({from:env('ORIENTIVE_NOTIFICATION_FROM'),to:[TO],reply_to:d.email,subject:'[ORIENTIVE 신규 상담] '+d.property.slice(0,80),text:body}),signal:AbortSignal.timeout(9000)});return r.ok}catch{return false}
}
export default {async fetch(request){
 if(request.headers.get('origin')!==ORIGIN)return json({ok:false,error:'origin_not_allowed'},403,{'Access-Control-Allow-Origin':'null'});
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(request.method!=='POST')return json({ok:false,error:'method_not_allowed'},405);
 if(!['SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY','TURNSTILE_SECRET_KEY'].every(k=>!!env(k)))return json({ok:false,error:'not_configured'},503);
 if(!(request.headers.get('content-type')||'').startsWith('application/json'))return json({ok:false,error:'invalid_content_type'},415);
 if(Number(request.headers.get('content-length')||0)>MAX)return json({ok:false,error:'too_large'},413);
 let data;try{const text=await request.text();if(text.length>MAX)return json({ok:false,error:'too_large'},413);data=JSON.parse(text)}catch{return json({ok:false,error:'invalid_json'},400)}
 if(!data||typeof data!=='object'||Array.isArray(data))return json({ok:false,error:'invalid_form'},400);
 if(data.website)return json({ok:true,accepted:true},202);
 const d=validate(data);if(!d)return json({ok:false,error:'invalid_form'},400);
 if(typeof data.turnstileToken!=='string'||data.turnstileToken.length>4096||!await verify(data.turnstileToken))return json({ok:false,error:'verification_failed'},400);
 try{const id=await persist(d);const sent=await alert(d,id);return json({ok:true,id,notification:sent?'sent':'pending'},201)}
 catch{return json({ok:false,error:'submission_failed'},503)}
}};