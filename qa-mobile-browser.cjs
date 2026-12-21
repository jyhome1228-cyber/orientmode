const {chromium}=require('playwright');
const fs=require('node:fs');
const routes=["/","/about/","/solutions/","/solutions/basic/","/solutions/middle/","/solutions/premium/","/insights/","/insights/2027-operations-plan.html","/contact/","/insights/why-bookings-stall.html","/insights/daily-operations-check.html","/insights/room-pricing.html","/insights/metrics-beyond-occupancy.html","/insights/why-brand-matters.html","/insights/guest-experience-over-room.html","/insights/channel-strategy.html","/insights/hotel-photography.html","/insights/better-reviews.html","/insights/repeat-visitors.html","/insights/off-season-demand.html","/insights/where-to-improve.html","/business/","/performance/","/portfolio/","/business/hotel-operations/","/business/hotel-sales-marketing/","/business/hospitality-development/","/business/real-estate-investment/","/business/membership-partnerships/","/business/brand-complex-development/","/privacy/","/terms/","/insights/taean-17-months.html","/insights/member-sales-history.html","/insights/food-brand-operations.html"];
const widths=[320,360,390,430,768];
const root='http://127.0.0.1:4173';
const samples=new Set(['/','/about/','/business/','/performance/','/portfolio/','/solutions/','/solutions/basic/','/contact/','/insights/','/insights/taean-17-months.html']);
const label=e=>e;
(async()=>{
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox']});
fs.mkdirSync('qa-mobile-output',{recursive:true});
let jobs=widths.flatMap(width=>routes.map(route=>({width,route})));
let result=[],i=0;
await Promise.all(Array.from({length:5},async()=>{
while(i<jobs.length){
 const {width,route}=jobs[i++];
 const context=await browser.newContext({viewport:{width,height:844},screen:{width,height:844},deviceScaleFactor:1,isMobile:width<768,hasTouch:true,reducedMotion:'reduce'});
 // Do not submit contact forms or send test visitor events to production Firebase.
 await context.route('**/*',async r=>{let u=r.request().url();if(u.startsWith(root)||/^(https:\/\/fonts\.(googleapis|gstatic)\.com\/|https:\/\/cdn\.jsdelivr\.net\/)/.test(u)) await r.continue();else if(r.request().resourceType()==='image'&&/^https:\/\/(images\.unsplash\.com|nineworksdatabase\.planus253\.workers\.dev)\//.test(u))await r.continue();else await r.abort()});
 let page=await context.newPage();
 try{
 await page.goto(root+route,{waitUntil:'load',timeout:25000});
 await page.evaluate(()=>document.fonts.ready);
 await page.evaluate(async()=>{for(const img of document.images)img.loading='eager';await Promise.race([Promise.allSettled([...document.images].map(img=>img.decode())),new Promise(r=>setTimeout(r,9000))]);});
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const d=await page.evaluate(()=>{
 const W=document.documentElement.clientWidth,main=document.querySelector('main'),round=n=>Math.round(n);
 const isHidden=e=>{let c=getComputedStyle(e);return c.display==='none'||c.visibility==='hidden'||Number(c.opacity)===0||e.getAttribute('aria-hidden')==='true'&&e.tagName!=='IMG'};
 const id=e=>[e.tagName.toLowerCase(),e.id?'#'+e.id:'',typeof e.className==='string'?'.'+e.className.trim().replace(/\s+/g,'.').slice(0,100):''].join('');
 const rect=e=>{const r=e.getBoundingClientRect();return [round(r.left),round(r.right),round(r.width),round(r.height)]};
 const intentional=e=>{let p=e.parentElement;while(p&&p!==document.body){const c=getComputedStyle(p),r=p.getBoundingClientRect();if(['auto','scroll','hidden','clip'].includes(c.overflowX)&&r.left>=-2&&r.right<=W+2)return true;p=p.parentElement}return false};
 const over=[...document.querySelectorAll('main *,header *,footer *')].filter(e=>{if(isHidden(e)||e.closest('svg')||e.closest('[hidden]'))return false;const r=e.getBoundingClientRect();return r.height>0&&r.width>0&&(r.left<-2||r.right>W+2)&&!intentional(e)}).slice(0,12).map(e=>[id(e),rect(e),e.innerText?.trim().slice(0,40)]);
 const clippedText=[...document.querySelectorAll('main h1,main h2,main h3,main p,main a, main button, main dd, main dt,main strong')].filter(e=>!isHidden(e)&&e.clientWidth>0&&e.scrollWidth>e.clientWidth+3&&!e.closest('.program-table-scroll,.record-table-wrap')&&getComputedStyle(e).overflowX!=='auto').slice(0,12).map(e=>[id(e),e.clientWidth,e.scrollWidth,e.innerText?.trim().slice(0,55)]);
 const shells=[...main?.querySelectorAll('.home-shell,.company-shell,.business-shell,.program-shell,.contact-shell,.v206-wrap,.journal-shell,.legal-shell')||[]].filter(e=>e.offsetWidth).map(e=>rect(e).slice(0,3).join('/'));
 const header=document.querySelector('.site-header');const title=document.querySelector('main h1');const gallery=document.querySelector('#resortGalleryCaption');const footer=document.querySelector('.sf-shell');
 const oversize=[...main?.querySelectorAll('img')||[]].filter(e=>e.offsetWidth>50&&e.offsetHeight>e.offsetWidth*1.8&&e.offsetHeight>400&&!isHidden(e)).map(e=>[id(e),rect(e),e.getAttribute('src')]).slice(0,12);
 const images=[...main?.querySelectorAll('img')||[]].filter(e=>e.complete&&e.naturalWidth===0&&!isHidden(e)).map(e=>e.getAttribute('src')).slice(0,8);
 const orphan=[];
 for(const e of document.querySelectorAll('main h1,main h2,main h3,main p,main dt,main dd,main figcaption')){
 if(isHidden(e)||e.closest('[hidden]')||e.getBoundingClientRect().width<80)continue;
 const lines=new Map(), walker=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);
 let n;while(n=walker.nextNode()){if(!n.parentElement||isHidden(n.parentElement))continue;for(let i=0;i<n.length;i++){const ch=n.textContent[i];if(!ch.trim())continue;const r=new Range();r.setStart(n,i);r.setEnd(n,i+1);const b=r.getBoundingClientRect();if(b.width<=0||b.height<=0)continue;const y=Math.round(b.top/4)*4;let l=lines.get(y)||{t:'',left:Infinity,right:-Infinity};l.t+=ch;l.left=Math.min(l.left,b.left);l.right=Math.max(l.right,b.right);lines.set(y,l)}}
 let a=[...lines.entries()].sort((x,y)=>x[0]-y[0]).map(x=>x[1]);if(a.length<2)continue;let last=a.at(-1);if(last.t.length<=3&&last.right-last.left<e.getBoundingClientRect().width*.23)orphan.push([id(e),e.innerText.trim().slice(0,120),a.map(x=>x.t).slice(-4)]);
 }
 return {orphan:orphan.slice(0,30),W,doc:document.documentElement.scrollWidth,body:document.body.scrollWidth,main:!!main,header:header?rect(header):null,footer:footer?rect(footer):null,title:title?rect(title):null,shells:[...new Set(shells)],overflow:over,clippedText,brokenImages:images,oversize,caption:gallery?rect(gallery):null};
 });
 result.push({route,width,...d});
 if((width===390&&samples.has(route))||((width===320||width===390)&&route.startsWith('/insights/'))||(width===768&&['/business/','/business/hotel-sales-marketing/','/solutions/middle/'].includes(route))){
  let key=route==='/'?'home':route.replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  await page.screenshot({path:'qa-mobile-output/'+key+'-'+width+'.jpg',type:'jpeg',quality:65,fullPage:true,animations:'disabled',timeout:15000});
 }
 }catch(e){result.push({route,width,error:String(e.message).slice(0,180)})}finally{await context.close()}
}
}));
const interactions=[];
const check=async(name,route,fn)=>{const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});await c.route('**/*',r=>r.request().url().startsWith(root)?r.continue():r.abort());const p=await c.newPage();try{await p.goto(root+route,{waitUntil:'domcontentloaded'});let x=await fn(p);interactions.push({name,ok:!!x,detail:x})}catch(e){interactions.push({name,ok:false,error:String(e.message).slice(0,250)})}finally{await c.close()}};
await check('mobile menu opens and navigation works','/',async p=>{const b=p.locator('.site-menu-toggle');await b.click();const panel=p.locator('.site-mobile-menu');await panel.waitFor({state:'visible'});const a=panel.locator('a[href*="/about/"]').first();await a.click();await p.waitForURL('**/about/');return p.url().endsWith('/about/')});
await check('mobile menu close','/about/',async p=>{let b=p.locator('.site-menu-toggle');await b.click();await p.waitForTimeout(250);let opened=await b.getAttribute('aria-expanded');await b.click();return opened==='true'&&await b.getAttribute('aria-expanded')==='false'});
await check('magazine category switches','/insights/',async p=>{const a=p.locator('.journal-filter');let all=await p.locator('.journal-card:visible').count();await a.nth(1).click();let filtered=await p.locator('.journal-card:visible').count();await a.first().click();return all>filtered&&filtered>0&&await p.locator('.journal-card:visible').count()===all});
await check('magazine article link','/insights/',async p=>{const a=p.locator('.journal-card a').first();const href=await a.getAttribute('href');await a.click();await p.waitForURL('**/*.html');return p.url().includes(href.split('/').at(-1))});
await check('resort gallery all slides','/',async p=>{await p.unroute('**/*');await p.route('**/*',r=>r.request().url().startsWith(root)?r.continue():r.abort());const g=p.locator('#resortGallery');const dots=g.locator('button');await p.waitForFunction(()=>[...document.querySelectorAll('#resortGallery img')].every(i=>i.complete&&i.naturalWidth>0));for(let i of [1,2,0]){await dots.nth(i).click();if(await dots.nth(i).getAttribute('aria-pressed')!=='true')return false;let overlap=await g.evaluate(e=>{let c=e.querySelector('figcaption').getBoundingClientRect(),d=e.querySelector('.gallery-dots').getBoundingClientRect();return c.left<d.right&&c.right>d.left&&c.top<d.bottom&&c.bottom>d.top});if(overlap)return false;}return true;});
await check('contact empty input validation','/contact/',async p=>{const form=p.locator('#orientContactForm');await form.waitFor();const submit=form.locator('button[type=submit],input[type=submit]').first();await submit.click();return await p.evaluate(()=>!document.querySelector('#orientContactForm').checkValidity()||!!document.querySelector('#inqStatus')?.textContent.trim())});
await check('FAQ opens and closes','/solutions/',async p=>{let item=p.locator('#faq details').first();if(!await item.count())return false;let summary=item.locator('summary');await summary.click();if(await item.getAttribute('open')===null)return false;await summary.click();return await item.getAttribute('open')===null;});
await check('service comparison horizontal scroll','/solutions/',async p=>{let d=await p.locator('.program-table-scroll').first().evaluate(e=>{const start=e.scrollLeft;e.scrollLeft=100;return {width:e.clientWidth,scrollWidth:e.scrollWidth,scrolled:e.scrollLeft>start}});return d.scrolled?d:false});
fs.writeFileSync('qa-mobile-output/interactions.json',JSON.stringify(interactions,null,2));console.log('INTERACTIONS '+JSON.stringify(interactions));
await browser.close();
for(const x of result.filter(x=>x.orphan?.length)) { const a=x.orphan.filter(o=>/^(h[123]|p\.journal-article__lede)/.test(o[0]));if(a.length)console.log('WRAP '+JSON.stringify({route:x.route,width:x.width,orphan:a})); }
fs.writeFileSync('qa-mobile-output/results.json',JSON.stringify(result,null,2));
const errors=result.filter(x=>x.error||!x.main||x.doc>x.W+2||x.overflow?.length||x.clippedText?.length||x.brokenImages?.length||x.oversize?.length);
console.log('MOBILE QA SUMMARY: '+JSON.stringify({tests:result.length,errors:errors.length,widths}));
for(const x of errors)console.log('ISSUE '+JSON.stringify(x));
for(const x of result.filter(x=>x.width===390))console.log('FRAME '+JSON.stringify({route:x.route,width:x.width,W:x.W,doc:x.doc,shells:x.shells,title:x.title,header:x.header,footer:x.footer,caption:x.caption,error:x.error}));
})().catch(e=>{console.error(e);process.exit(1)});
