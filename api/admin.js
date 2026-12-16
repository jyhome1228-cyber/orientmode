/* ORIENTIVE Admin API (Vercel Node Function). NOT executed on GitHub Pages.
 * Supabase Auth user token + explicit server-side email allowlist are both required.
 * Never trust the browser to authorize access to customer PII.
 */
const ORIGIN='https://orientive.co.kr';
const allowedHeaders={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'GET,PATCH,OPTIONS','Access-Control-Allow-Headers':'Authorization,Content-Type','Vary':'Origin'};
const env=k=>String(process.env[k]||'').trim();
const json=(res,status,data)=>{res.status(status);for(const [key,val] of Object.entries({...allowedHeaders,'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff'}))res.setHeader(key,val);res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(data))};
const supabase=()=>env('SUPABASE_URL').replace(/\/+$/,'');
const authHeaders=()=>({apikey:env('SUPABASE_SERVICE_ROLE_KEY'),Authorization:'Bearer '+env('SUPABASE_SERVICE_ROLE_KEY'),'Content-Type':'application/json'});
async function sb(path,method='GET',payload,extra={}){
 const r=await fetch(supabase()+path,{method,headers:{...authHeaders(),...extra},body:payload===undefined?undefined:JSON.stringify(payload),signal:AbortSignal.timeout(13000)});
 const data=await r.json().catch(()=>null);
 if(!r.ok)throw Error('db_unavailable');
 return data;
}
async function administrator(req){
 const token=(req.headers.authorization||'').match(/^Bearer ([A-Za-z0-9_.-]+)$/)?.[1];
 if(!token||token.length>5000)return null;
 const r=await fetch(supabase()+'/auth/v1/user',{headers:{apikey:env('SUPABASE_ANON_KEY'),Authorization:'Bearer '+token},signal:AbortSignal.timeout(8000)}).catch(()=>null);
 if(!r||!r.ok)return null;
 const user=await r.json().catch(()=>null);
 const email=String(user?.email||'').toLowerCase();
 const allowed=env('ORIENTIVE_ADMIN_EMAILS').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
 if(!user?.id||!email||!allowed.includes(email)||!user?.email_confirmed_at)return null;
 return user.id;
}
export default async function handler(req,res){
 const origin=String(req.headers.origin||'');
 if(origin!==ORIGIN){return json(res,403,{ok:false,error:'origin_not_allowed'})}
 if(req.method==='OPTIONS'){res.status(204);for(const [k,v] of Object.entries(allowedHeaders))res.setHeader(k,v);return res.end()}
 if(!['GET','PATCH'].includes(req.method))return json(res,405,{ok:false,error:'method_not_allowed'});
 if(!env('SUPABASE_URL')||!env('SUPABASE_SERVICE_ROLE_KEY')||!env('SUPABASE_ANON_KEY')||!env('ORIENTIVE_ADMIN_EMAILS'))return json(res,503,{ok:false,error:'not_configured'});
 try{
  const valid=await administrator(req);
  if(!valid)return json(res,403,{ok:false,error:'forbidden'});
  const type=String(req.query?.type||'');
  if(req.method==='GET'&&type==='inquiries'){
   const query='/rest/v1/orientive_inquiries?select=id,created_at,updated_at,kind,contact_name,contact_phone,contact_email,property_name,category,region,room_details,photo_link,program,business_name,business_registration,service,details,status,admin_note&order=created_at.desc&limit=500';
   const rows=await sb(query);
   return json(res,200,{ok:true,inquiries:Array.isArray(rows)?rows:[]});
  }
  if(req.method==='GET'&&type==='analytics'){
   const analytics=await sb('/rest/v1/rpc/orientive_analytics_report','POST',{});
   return json(res,200,{ok:true,analytics});
  }
  if(req.method==='PATCH'&&type==='inquiry'){
   const input=typeof req.body==='string'?JSON.parse(req.body):req.body||{};
   const id=String(input.id||''),status=String(input.status||'');
   const note=String(input.admin_note||'').trim();
   if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)||!['new','contacted','in_progress','on_hold','closed'].includes(status)||note.length>2000)return json(res,400,{ok:false,error:'invalid_input'});
   const rows=await sb('/rest/v1/orientive_inquiries?id=eq.'+encodeURIComponent(id)+'&select=id,created_at,updated_at,kind,contact_name,contact_phone,contact_email,property_name,category,region,room_details,photo_link,program,business_name,business_registration,service,details,status,admin_note','PATCH',{status,admin_note:note,updated_at:new Date().toISOString()},{Prefer:'return=representation'});
   if(!Array.isArray(rows)||!rows[0])return json(res,404,{ok:false,error:'not_found'});
   return json(res,200,{ok:true,inquiry:rows[0]});
  }
  return json(res,404,{ok:false,error:'unknown_endpoint'});
 }catch(error){
  if(error instanceof SyntaxError)return json(res,400,{ok:false,error:'invalid_json'});
  return json(res,503,{ok:false,error:'service_unavailable'});
 }
}
