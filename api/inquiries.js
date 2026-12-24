/* ORIENTIVE inquiry intake / Vercel Node Function (optional).
 * Requires Supabase service-role secret and Cloudflare Turnstile server secret.
 * GitHub Pages does not execute this file. Never commit credentials.
 */
const ORIGIN='https://orientive.co.kr';
const TARGET='orientgroup@naver.com';
const env=k=>String(process.env[k]||'').trim();
const cors={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin'};
function send(res,status,body){res.status(status);Object.entries({...cors,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}).forEach(([k,v])=>res.setHeader(k,v));res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(body))}
const limits={type:80,name:80,phone:25,email:160,property:120,category:60,region:100,rooms:200,photos:500,program:40,business_name:120,business_registration:12,service:80,message:3000};
function cleaned(input){
 const result={};
 for(const [key,max] of Object.entries(limits)){const value=input[key]??'';if(typeof value!=='string'||value.length>max)return null;result[key]=value.trim()}
 if(input.consent!==true||!result.name||!result.phone||!result.email||!result.property||!result.message||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.email)||!/^[+\d\s().-]+$/.test(result.phone)||result.phone.replace(/\D/g,'').length<8)return null;
 if(!['숙소 성장 진단 상담','일반 상담','서비스 견적 요청'].includes(result.type))return null;
 if(result.photos){try{const u=new URL(result.photos);if(!['http:','https:'].includes(u.protocol))return null}catch{return null}}
 if(result.business_registration&&!/^[0-9]{3}-?[0-9]{2}-?[0-9]{5}$/.test(result.business_registration))return null;
 return result;
}
async function verifyTurnstile(token){
 if(typeof token!=='string'||!token||token.length>4096)return false;
 const body=new URLSearchParams({secret:env('TURNSTILE_SECRET_KEY'),response:token});
 const r=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body,signal:AbortSignal.timeout(8000)});
 if(!r.ok)return false;
 const response=await r.json();
 return response.success===true&&(!response.hostname||response.hostname==='orientive.co.kr');
}
async function persist(data){
 const key=env('SUPABASE_SERVICE_ROLE_KEY');
 const endpoint=env('SUPABASE_URL').replace(/\/+$/,'')+'/rest/v1/orientive_inquiries';
 const row={
  kind:data.type,contact_name:data.name,contact_phone:data.phone,contact_email:data.email,
  property_name:data.property,category:data.category,region:data.region,room_details:data.rooms,
  photo_link:data.photos||null,program:data.program,business_name:data.business_name||null,
  business_registration:data.business_registration||null,service:data.service||null,
  details:data.message,status:'new'
 };
 const r=await fetch(endpoint,{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify(row),signal:AbortSignal.timeout(11000)});
 if(!r.ok)throw Error('db_insert');
 const rows=await r.json();if(!rows[0]?.id)throw Error('db_missing_id');return rows[0].id;
}
async function notify(data,id){
 if(!env('RESEND_API_KEY')||!env('ORIENTIVE_NOTIFICATION_FROM'))return 'not_configured';
 const lines=[
  '문의번호: '+id,'문의 유형: '+data.type,'숙소명: '+data.property,'담당자: '+data.name,
  '전화: '+data.phone,'이메일: '+data.email,'관심 프로그램: '+data.program,
  '관심 사업: '+data.service,'사업자명: '+data.business_name,'지역: '+data.region,
  '객실 규모: '+data.rooms,'숙소 사진 링크: '+data.photos,'','문의 내용:',data.message
 ];
 try{
  const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env('RESEND_API_KEY'),'Content-Type':'application/json','Idempotency-Key':'orientive-inquiry-'+id},body:JSON.stringify({from:env('ORIENTIVE_NOTIFICATION_FROM'),to:[TARGET],reply_to:data.email,subject:'[ORIENTIVE 문의 접수] '+data.property.slice(0,70),text:lines.join('\n')}),signal:AbortSignal.timeout(9000)});
  return r.ok?'sent':'pending';
 }catch{return 'pending'}
}
export default async function handler(req,res){
 if(req.headers.origin!==ORIGIN)return send(res,403,{ok:false,error:'origin_not_allowed'});
 if(req.method==='OPTIONS'){res.status(204);Object.entries(cors).forEach(([k,v])=>res.setHeader(k,v));return res.end()}
 if(req.method!=='POST')return send(res,405,{ok:false,error:'method_not_allowed'});
 if(!['SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY','TURNSTILE_SECRET_KEY'].every(k=>!!env(k)))return send(res,503,{ok:false,error:'not_configured'});
 if(Number(req.headers['content-length']||0)>18000)return send(res,413,{ok:false,error:'too_large'});
 try{
  const data=typeof req.body==='string'?JSON.parse(req.body):req.body;
  if(!data||typeof data!=='object'||Array.isArray(data))return send(res,400,{ok:false,error:'invalid_input'});
  if(data.website)return send(res,202,{ok:true,accepted:true});
  const form=cleaned(data);if(!form)return send(res,400,{ok:false,error:'invalid_input'});
  if(!await verifyTurnstile(data.turnstileToken))return send(res,400,{ok:false,error:'captcha_failed'});
  const id=await persist(form);const notification=await notify(form,id);
  return send(res,201,{ok:true,id,notification});
 }catch{
  return send(res,503,{ok:false,error:'submission_failed'});
 }
}
