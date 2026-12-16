/* Anonymous page-view collection endpoint for a separate Vercel Node deployment.
 * No IP address, user-agent, URL query, email or personal inquiry fields are stored.
 * Visitor "sessions" are browser-tab sessions, not unique people.
 */
import {createHmac} from 'node:crypto';
const ORIGIN='https://orientive.co.kr';
const cors={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin'};
const env=k=>String(process.env[k]||'').trim();
function send(res,status,payload){res.status(status);for(const [k,v] of Object.entries({...cors,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}))res.setHeader(k,v);res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(payload))}
function channelOf(domain){
 if(!domain||domain==='orientive.co.kr'||domain==='www.orientive.co.kr')return 'direct';
 if(/(^|\.)((google|naver|bing|daum|yahoo)\.[a-z.]+)$/.test(domain))return 'search';
 if(/(instagram|facebook|threads|youtube|tiktok|kakao|twitter|x\.com|pinterest)/.test(domain))return 'social';
 return 'referral';
}
export default async function handler(req,res){
 if(req.headers.origin!==ORIGIN)return send(res,403,{ok:false,error:'origin_not_allowed'});
 if(req.method==='OPTIONS'){res.status(204);for(const [k,v] of Object.entries(cors))res.setHeader(k,v);return res.end()}
 if(req.method!=='POST')return send(res,405,{ok:false,error:'method_not_allowed'});
 if(!env('SUPABASE_URL')||!env('SUPABASE_SERVICE_ROLE_KEY')||env('ORIENTIVE_VISITOR_SALT').length<24)return send(res,503,{ok:false,error:'not_configured'});
 if(Number(req.headers['content-length']||0)>2048)return send(res,413,{ok:false,error:'too_large'});
 if(/bot|crawler|spider|slurp|headless|preview|facebookexternalhit/i.test(String(req.headers['user-agent']||'')))return send(res,202,{ok:true,ignored:true});
 try{
  const data=typeof req.body==='string'?JSON.parse(req.body):req.body||{};
  const id=String(data.sessionId||''),path=String(data.path||'');
  if(!/^[a-f0-9]{8}-[a-f0-9-]{27,40}$/i.test(id)||!path.startsWith('/')||path.startsWith('//')||path.length>180||/[\?#\u0000-\u001f]/.test(path))return send(res,400,{ok:false,error:'invalid_input'});
  if(path.startsWith('/admin')||path.startsWith('/api'))return send(res,202,{ok:true,ignored:true});
  let referer='';
  if(data.referrer){const u=new URL(String(data.referrer));if(['http:','https:'].includes(u.protocol))referer=u.hostname.toLowerCase().slice(0,120)}
  const now=new Date(),bucket=new Date(Math.floor(now.getTime()/60000)*60000).toISOString();
  const hash=createHmac('sha256',env('ORIENTIVE_VISITOR_SALT')).update(id).digest('hex');
  const row={session_hash:hash,path,channel:channelOf(referer),referrer_domain:referer||null,minute_bucket:bucket};
  const url=env('SUPABASE_URL').replace(/\/+$/,'')+'/rest/v1/orientive_visits?on_conflict=session_hash,path,minute_bucket';
  const key=env('SUPABASE_SERVICE_ROLE_KEY');
  const response=await fetch(url,{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify(row),signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw Error('insert_failed');
  return send(res,202,{ok:true});
 }catch{
  return send(res,503,{ok:false,error:'temporarily_unavailable'});
 }
}
