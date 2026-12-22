import { configured, publicSubmissionReady, auth, db } from "./firebase-client-2026.js?v=20261216-connect2";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { collection, query, orderBy, limit, getDocs, getDoc, doc, updateDoc, serverTimestamp, onSnapshot } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const $=id=>document.getElementById(id);
const number=new Intl.NumberFormat('ko-KR');
const labels={new:'신규',contacted:'연락 완료',in_progress:'상담 중',on_hold:'보류',closed:'완료'};
const state={preview:!configured,rows:[],analytics:null,loaded:false,analyticsError:false,period:'day',view:'overview',opened:null,loading:false};
let unsubscribeInquiries=null;let knownInquiryIds=null;let refreshVersion=0;
const safeText=(value)=>String(value===undefined||value===null||value===''?'—':value);
const el=(tag,cls,content)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(content!==undefined)n.textContent=safeText(content);return n};
const set=(id,value)=>{const node=$(id);if(node)node.textContent=value};
function toast(message){const t=$('toast');t.textContent=message;t.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.hidden=true,4200)}
function formatDate(value){if(!value)return'—';const d=new Date(value);return Number.isNaN(d.getTime())?'—':new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(d)}
function view(name){if(!['overview','inquiries','visitors'].includes(name))return;state.view=name;document.querySelectorAll('.view').forEach(x=>x.hidden=x.id!=='view-'+name);document.querySelectorAll('[data-view]').forEach(x=>{x.classList.toggle('active',x.dataset.view===name);x.setAttribute('aria-current',x.dataset.view===name?'page':'false')});window.scrollTo({top:0,behavior:'instant'})}
function enter(){ $('entry').hidden=true;$('console').hidden=false;view('overview');paint()}
function reset(){refreshVersion++;knownInquiryIds=null;state.loading=false;state.preview=!configured;state.loaded=false;state.rows=[];state.analytics=null;state.analyticsError=false;state.opened=null;state.period='day';$('refreshAll').disabled=false;$('console').hidden=true;$('entry').hidden=false;$('loginForm').reset();set('loginError','');paint()}
function statusOf(s){return labels[s]||'신규'}
function statusBadge(code){const e=el('span','status-badge',statusOf(code));e.dataset.status=code||'new';return e}
function empty(node,message){node.replaceChildren(el('p','empty-note',message))}
function setConnection(){
 const connected=state.loaded&&!state.preview;
 const node=$('connectionBanner');node.classList.toggle('connected',connected);
 const inquiryMode=publicSubmissionReady?'온라인 접수 설정 확인됨 · 실제 접수 여부는 별도 확인':'현재 공개 문의는 이메일 접수 방식입니다. 이메일 문의는 이 목록에 자동 등록되지 않습니다.';
 const analyticsMode=state.analyticsError?'방문 통계를 불러오지 못했습니다.':state.analytics?'방문 집계 데이터가 있습니다.':'집계된 방문 데이터가 없습니다.';
 node.replaceChildren(el('strong',null,connected?'문의 데이터 연결':'문의 데이터 연결 필요'),el('span',null,inquiryMode+' '+analyticsMode));
 set('sessionState',connected?'관리자 로그인 완료':state.preview?'데이터 미연동':state.loading?'데이터 불러오는 중':'연결 확인 필요');
 set('lastUpdated',connected?'갱신 '+new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'}):'');
}
function stat(key){const a=state.analytics||{};return a.summary?.[key]||null}
function showMetrics(){
 const connected=state.loaded&&!state.preview;
 const today=stat('today'),week=stat('week'),month=stat('month');
 const all=state.rows.length,newCount=state.rows.filter(x=>x.status==='new').length;
 const active=state.rows.filter(x=>x.status==='in_progress'||x.status==='contacted').length;
 const closed=state.rows.filter(x=>x.status==='closed').length;
 [['mViews',today?.views],['mToday',today?.sessions],['mWeek',week?.sessions],['mMonth',month?.sessions],['vToday',today?.sessions],['vWeek',week?.sessions],['vMonth',month?.sessions],['vViews',today?.views]].forEach(item=>set(item[0],!state.preview&&item[1]!=null?number.format(Number(item[1])):'—'));
 [['mNew',newCount],['iAll',all],['iNew',newCount],['iActive',active],['iClosed',closed]].forEach(item=>set(item[0],connected?number.format(item[1]):'—'));
 $('navInquiryCount').textContent=connected&&newCount?String(newCount):'';
 $('inquiriesExport').disabled=!connected||all===0;
 set('inquiryCountLabel',connected?number.format(all)+'건 · 최근 접수 500건까지 표시':'서버 연결 전');
}
function renderChart(rootId){
 const container=$(rootId),a=state.analytics;
 if(!a||state.preview){empty(container,state.analyticsError?'방문 통계를 불러오지 못했습니다.':'집계된 방문 데이터가 없습니다.');return}
 const key={day:'daily',week:'weekly',month:'monthly'}[state.period];
 const data=Array.isArray(a[key])?a[key]:[];
 if(!data.length){empty(container,'해당 기간에 집계된 데이터가 없습니다.');return}
 const max=Math.max(1,...data.map(x=>Math.max(Number(x.sessions)||0,Number(x.views)||0)));
 const parent=el('div','chart-bars');parent.setAttribute('role','list');
 data.forEach(item=>{
  const sessions=Math.max(0,Number(item.sessions)||0),views=Math.max(0,Number(item.views)||0);
  const col=el('div','chart-column');col.setAttribute('role','listitem');col.setAttribute('aria-label',safeText(item.label)+': 방문 세션 '+(item.sessions==null?'미집계':sessions+'회')+', 페이지 조회 '+(item.views==null?'미집계':views+'회'));
  const counts=el('span','chart-numbers',(item.sessions==null?'—':number.format(sessions))+' · '+(item.views==null?'—':number.format(views)));col.title=col.getAttribute('aria-label');
  const track=el('div','chart-track');
  const one=el('span','chart-fill');one.style.setProperty('--bar-height',(sessions/max*100).toFixed(2)+'%');
  const two=el('span','chart-fill views');two.style.setProperty('--bar-height',(views/max*100).toFixed(2)+'%');
  track.append(one,two);
  col.append(counts,track,el('span','chart-label',safeText(item.label)));
  parent.append(col);
 });
 container.replaceChildren(parent);
}
function renderRanking(id,rows,labelKey){
 const root=$(id);
 if(!state.analytics||state.preview){empty(root,state.analyticsError?'방문 통계를 불러오지 못했습니다.':'집계된 방문 데이터가 없습니다.');return}
 if(!Array.isArray(rows)||!rows.length){empty(root,'최근 30일 데이터가 없습니다.');return}
 root.replaceChildren();
 rows.slice(0,8).forEach(item=>{const line=el('div');line.append(el('span',null,item[labelKey]||'기타'),el('strong',null,number.format(Number(item.views)||0)+'회'));root.append(line)});
}
function renderAnalytics(){renderChart('overviewChart');renderChart('visitorChart');set('chartTitle',{day:'일별 방문 추이',week:'주별 방문 추이',month:'월별 방문 추이'}[state.period]);set('chartPeriodInfo',{day:'최근 14일',week:'최근 12주',month:'최근 12개월'}[state.period]+' · 한국 시간');renderRanking('channelsList',state.analytics?.channels,'channel');renderRanking('pagesList',state.analytics?.pages,'path');document.querySelectorAll('[data-period]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.period===state.period)))}
function rowTable(rows,recent=false){
 const table=el('table','table'),head=el('thead'),header=el('tr');
 const cols=recent?['접수일','숙소명','담당자','문의 유형','상태']:['접수일','숙소명','담당자','연락처','관심 프로그램','상태','관리'];
 cols.forEach(s=>header.append(el('th',null,s)));head.append(header);const body=el('tbody');
 rows.forEach(item=>{
  const row=el('tr'),date=formatDate(item.created_at);
  row.append(el('td',null,date));const name=el('td');name.append(el('strong',null,item.property_name||'숙소명 미입력'));row.append(name);
  row.append(el('td',null,item.contact_name));
  if(recent){row.append(el('td',null,item.kind||'일반 상담'));}else{row.append(el('td',null,item.contact_phone));row.append(el('td',null,item.program));}
  const badgeCell=el('td');badgeCell.append(statusBadge(item.status));row.append(badgeCell);
  if(!recent){const control=el('td'),btn=el('button','table-action','상세 보기');btn.type='button';btn.addEventListener('click',()=>openDetail(item));control.append(btn);row.append(control);}
  else {row.style.cursor='pointer';row.tabIndex=0;row.addEventListener('click',()=>openDetail(item));row.addEventListener('keydown',e=>{if(e.key==='Enter')openDetail(item)});}
  body.append(row);
 });
 table.append(head,body);return table;
}
function filteredRows(){
 const needle=$('inquirySearch').value.trim().toLocaleLowerCase('ko-KR'),code=$('inquiryStatus').value,program=$('inquiryProgram').value;
 return state.rows.filter(x=>(!code||x.status===code)&&(!program||(x.program||'미정')===program)&&(!needle||[x.property_name,x.contact_name,x.contact_phone,x.contact_email,x.region,x.program,x.service,x.kind,x.admin_note].join(' ').toLocaleLowerCase('ko-KR').includes(needle)));
}
function showInquiries(){
 const root=$('inquiryTable'),recent=$('recentInquiries');
 if(!state.loaded||state.preview){empty(root,'문의 저장 서버가 연결되면 실제 접수 목록을 표시합니다.');empty(recent,'문의 데이터 연결 상태를 확인해 주세요.');empty($('statusSummary'),'문의 데이터 연결 전');return}
 const rows=filteredRows();
 $('inquiriesExport').disabled=rows.length===0;
 set('inquiryCountLabel',number.format(rows.length)+'건 표시 · 조회된 문의 '+number.format(state.rows.length)+'건 (최근 500건 범위)');
 if(rows.length)root.replaceChildren(rowTable(rows));else empty(root,'검색 조건에 해당하는 문의가 없습니다.');
 if(state.rows.length)recent.replaceChildren(rowTable(state.rows.slice(0,5),true));else empty(recent,'아직 접수된 문의가 없습니다.');
 const summary=$('statusSummary');summary.replaceChildren();Object.entries(labels).forEach(pair=>{const row=el('div');row.append(el('span',null,pair[1]),el('strong',null,number.format(state.rows.filter(x=>x.status===pair[0]).length)+'건'));summary.append(row)});
}
function paint(){setConnection();showMetrics();renderAnalytics();showInquiries()}
function openDetail(item){
 if(state.preview||!state.loaded){toast('데이터 연동 후 문의 상세를 확인할 수 있습니다.');return}
 state.opened=item.id;
 const fields=[['접수일',formatDate(item.created_at)],['최종 수정일',formatDate(item.updated_at)],['시설명',item.property_name],['담당자명',item.contact_name],['연락처',item.contact_phone],['이메일',item.contact_email],['소재 지역',item.region],['객실 수',item.room_details],['문의 유형',item.kind==='숙소 성장 진단 상담'?'무료 초기 진단 신청':item.kind],['관심 프로그램',item.program],['관심 사업',item.service]];
 if(item.category)fields.push(['시설 유형',item.category]);if(item.photo_link)fields.push(['숙소 링크',item.photo_link]);
 const list=$('detailFields');list.replaceChildren();
 fields.forEach(pair=>{const d=el('div'),dd=el('dd',null,pair[1]);if(pair[0]==='이메일'&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(pair[1]||''))){const a=el('a',null,pair[1]);a.href='mailto:'+encodeURIComponent(pair[1]);dd.replaceChildren(a);}d.append(el('dt',null,pair[0]),dd);list.append(d)});
 set('detailMessage',item.details||'—');$('detailStatus').value=labels[item.status]?item.status:'new';$('detailNote').value=item.admin_note||'';
 $('saveInquiry').disabled=false;$('inquiryDialog').showModal();
}
function csv(){
 if(!state.loaded||state.preview)return;
 const columns=[['접수일','created_at'],['최종 수정일','updated_at'],['시설명','property_name'],['담당자명','contact_name'],['연락처','contact_phone'],['이메일','contact_email'],['소재 지역','region'],['객실 수','room_details'],['관심 사업','service'],['관심 프로그램','program'],['문의 유형','kind'],['문의 내용','details'],['처리 상태','status'],['관리 메모','admin_note']];
 const quote=value=>{let s=String(value??'');if(/^\s*[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
 const output='\ufeff'+[columns.map(x=>quote(x[0])).join(','),...filteredRows().map(r=>columns.map(c=>quote(c[1]==='status'?statusOf(r[c[1]]):c[1]==='kind'&&r[c[1]]==='숙소 성장 진단 상담'?'무료 초기 진단 신청':r[c[1]])).join(','))].join('\r\n');
 const url=URL.createObjectURL(new Blob([output],{type:'text/csv;charset=utf-8'}));const a=el('a');a.href=url;a.download='orientive-inquiries-'+new Date().toISOString().slice(0,10)+'.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),800);
}

const krDate=(offset=0)=>{
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const values=Object.fromEntries(parts.filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
 const d=values.year+'-'+values.month+'-'+values.day;
 const raw=new Date(d+'T00:00:00Z');raw.setUTCDate(raw.getUTCDate()+offset);return raw.toISOString().slice(0,10);
};
const weekStart=(date)=>{
 const d=new Date(date+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10);
};
const monthStart=(date)=>date.slice(0,7)+'-01';
const shiftMonth=(date,n)=>{
 const d=new Date(date+'T00:00:00Z');d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+n);
 return d.toISOString().slice(0,10);
};
const snapshotInquiry=s=>({id:s.id,...s.data(),
 created_at:s.data().createdAt?.toDate?.()?.toISOString?.()||null,
 updated_at:s.data().updatedAt?.toDate?.()?.toISOString?.()||null});
async function readAnalytics(){
 const now=krDate();
 const dailyKeys=Array.from({length:30},(_,i)=>krDate(i-29));
 const weeklyKeys=Array.from({length:12},(_,i)=>{
   const d=new Date(weekStart(now)+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-(11-i)*7);return d.toISOString().slice(0,10);
 });
 const monthlyKeys=Array.from({length:12},(_,i)=>shiftMonth(monthStart(now),i-11));
 const lookups=[
   ...dailyKeys.map(key=>['day',key]),
   ...weeklyKeys.map(key=>['week',key]),
   ...monthlyKeys.map(key=>['month',key])
 ];
 const docs=await Promise.all(lookups.map(([period,key])=>getDoc(doc(db,'visit_stats',period+'_'+key))));
 if(!docs.some(x=>x.exists()))return null;
 const data=new Map(lookups.map(([period,key],i)=>[period+'_'+key,docs[i].exists()?docs[i].data():{}]));
 const metric=(period,key)=>{const x=data.get(period+'_'+key);return{sessions:x&&Object.hasOwn(x,'sessions')?Number(x.sessions):null,views:x&&Object.hasOwn(x,'views')?Number(x.views):null};};
 const daily=dailyKeys.slice(-14).map(key=>({label:key.slice(5).replace('-','.'),...metric('day',key)}));
 const weekly=weeklyKeys.map(key=>({label:key.slice(5).replace('-','.'),...metric('week',key)}));
 const monthly=monthlyKeys.map(key=>({label:key.slice(0,7).replace('-','.'),...metric('month',key)}));
 const channels={},pages={};
 dailyKeys.forEach(key=>{
   const d=data.get('day_'+key)||{};
   Object.entries(d.channels||{}).forEach(([c,n])=>channels[c]=(channels[c]||0)+Number(n||0));
   Object.entries(d.pages||{}).forEach(([hash,n])=>{
     const p=d.pageLabels?.[hash]||'/';pages[p]=(pages[p]||0)+Number(n||0);
   });
 });
 const ranking=(map,label)=>Object.entries(map).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([name,views])=>({[label]:name,views}));
 return {summary:{today:metric('day',now),week:metric('week',weekStart(now)),month:metric('month',monthStart(now))},
 daily,weekly,monthly,channels:ranking(channels,'channel'),pages:ranking(pages,'path')};
}
async function request(type,method='GET',payload){
 if(!configured||!auth.currentUser)throw Error('unauthorized');
 if(type==='inquiries'&&method==='GET'){
  const snap=await getDocs(query(collection(db,'inquiries'),orderBy('createdAt','desc'),limit(500)));
  return{ok:true,inquiries:snap.docs.map(snapshotInquiry)};
 }
 if(type==='analytics'&&method==='GET')return{ok:true,analytics:await readAnalytics()};
 if(type==='inquiry'&&method==='PATCH'){
  const id=String(payload?.id||''),status=String(payload?.status||''),note=String(payload?.admin_note||'');
  if(!id||!labels[status]||note.length>2000)throw Error('invalid_input');
  const ref=doc(db,'inquiries',id);
  await updateDoc(ref,{status,admin_note:note,updatedAt:serverTimestamp()});
  const snap=await getDoc(ref);
  return{ok:true,inquiry:snapshotInquiry(snap)};
 }
 throw Error('invalid_endpoint');
}
function subscribeInquiries(){
 unsubscribeInquiries?.();
 if(!auth.currentUser)return;
 const q=query(collection(db,'inquiries'),orderBy('createdAt','desc'),limit(500));
 unsubscribeInquiries=onSnapshot(q,snap=>{
  const rows=snap.docs.map(snapshotInquiry);
  if(knownInquiryIds){const fresh=rows.filter(x=>x.status==='new'&&!knownInquiryIds.has(x.id));if(fresh.length)toast('신규 문의 '+fresh.length+'건이 접수되었습니다.');}
  knownInquiryIds=new Set(rows.map(x=>x.id));
  state.rows=rows;state.loaded=true;paint();
 },()=>toast('문의 실시간 갱신이 중단되었습니다. 새로고침해 주세요.'));
}
async function refresh(){
 if(state.preview){paint();return}
 if(state.loading)return;
 state.loading=true;$('refreshAll').disabled=true;set('sessionState','불러오는 중...');
 const version=++refreshVersion;
 try{
  const [a,b]=await Promise.allSettled([request('inquiries'),request('analytics')]);
  if(version!==refreshVersion||!auth.currentUser)return;
  if(a.status==='fulfilled'){state.rows=a.value.inquiries;state.loaded=true;knownInquiryIds??=new Set(state.rows.map(x=>x.id));}else{state.loaded=false;toast('문의 데이터를 불러오지 못했습니다.');}
  state.analyticsError=b.status==='rejected';state.analytics=b.status==='fulfilled'?b.value.analytics:null;
  paint();
 }finally{if(version===refreshVersion){state.loading=false;$('refreshAll').disabled=false;setConnection()}}
}
async function login(e){
 e.preventDefault();const submit=$('signIn');submit.disabled=true;set('loginError','');
 try{
  await signInWithEmailAndPassword(auth,$('email').value.trim(),$('password').value);
 }catch{set('loginError','로그인하지 못했습니다. 이메일과 비밀번호를 확인한 뒤 다시 시도해 주세요.');}
 finally{submit.disabled=false;$('password').value=''}
}
function setup(){
 if(!configured){$('console').hidden=true;$('entry').hidden=false;$('loginForm').hidden=false;for(const el of $('loginForm').elements)el.disabled=true;set('loginError','현재 로그인할 수 없습니다. 담당자에게 문의해 주세요.');return;}
 else {$('loginForm').hidden=false;$('signIn').disabled=false;set('loginError','');$('newInbox').addEventListener('click',()=>{$('inquirySearch').value='';$('inquiryStatus').value='new';$('inquiryProgram').value='';view('inquiries');showInquiries()});}
 $('loginForm').addEventListener('submit',login);
 if(configured)onAuthStateChanged(auth,async user=>{
   if(!user){unsubscribeInquiries?.();reset();return;}
   try{
     if(user.uid!=='3g7j6aXbFcOL7KmyaQXycAXplbg1')throw Error('not_admin');
     const admin=await getDoc(doc(db,'admins',user.uid));
     if(!admin.exists()||admin.data().active!==true)throw Error('not_admin');
     state.preview=false;enter();subscribeInquiries();await refresh();
   }catch(err){
     await signOut(auth);set('loginError','관리자 권한을 확인할 수 없습니다. 담당자에게 문의해 주세요.');
   }
 });
 $('logout').textContent=configured?'로그아웃':'홈페이지로 이동';
 $('logout').addEventListener('click',async()=>{if(!configured){location.href='../';return;}unsubscribeInquiries?.();await signOut(auth);reset()});
 $('refreshAll').addEventListener('click',refresh);
 document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>view(b.dataset.view)));
 document.querySelectorAll('[data-nav]').forEach(b=>b.addEventListener('click',()=>view(b.dataset.nav)));
 document.querySelectorAll('[data-period]').forEach(b=>b.addEventListener('click',()=>{state.period=b.dataset.period;renderAnalytics()}));
 $('inquirySearch').addEventListener('input',showInquiries);
 $('inquiryStatus').addEventListener('change',showInquiries);
 $('inquiryProgram').addEventListener('change',showInquiries);
 $('inquiriesExport').addEventListener('click',csv);
 const close=()=>{$('inquiryDialog').close();state.opened=null};
 $('closeDialog').addEventListener('click',close);$('cancelDetail').addEventListener('click',close);
 $('inquiryEdit').addEventListener('submit',async e=>{
  e.preventDefault();if(!state.opened||state.preview)return;
  $('saveInquiry').disabled=true;
  try{const data=await request('inquiry','PATCH',{id:state.opened,status:$('detailStatus').value,admin_note:$('detailNote').value.trim()});if(!data.inquiry)throw Error('save_failed');const index=state.rows.findIndex(x=>x.id===state.opened);if(index>=0)state.rows[index]=data.inquiry;close();paint();toast('문의 처리 상태를 저장했습니다.');}
  catch{toast('저장하지 못했습니다. 서버 연결을 확인해 주세요.');}
  finally{$('saveInquiry').disabled=false}
 });
 paint();
}
setup();
