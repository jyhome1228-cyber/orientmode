/* ORIENTIVE editorial article detail rendering */
(()=>{
 const articles=Array.isArray(window.ORIENTIVE_INSIGHTS)?window.ORIENTIVE_INSIGHTS:[];
 const slug=new URLSearchParams(location.search).get('slug');
 const known=new Set(["why-bookings-stall","daily-operations-check","room-pricing","metrics-beyond-occupancy","why-brand-matters","guest-experience-over-room","channel-strategy","hotel-photography","better-reviews","repeat-visitors","off-season-demand","where-to-improve","taean-17-months","member-sales-history","food-brand-operations","2027-operations-plan"]);
 if(known.has(slug)){location.replace('./'+slug+'.html');return;}
 const item=articles.find(a=>a.slug===slug);
 const root=document.getElementById('journalArticle');
 if(!root)return;
 const origin='https://orientive.co.kr';
 const meta=(name,value,attribute='property')=>{let element=document.querySelector('meta['+attribute+'="'+name+'"]');if(!element){element=document.createElement('meta');element.setAttribute(attribute,name);document.head.appendChild(element)}element.content=value};
 let canonical=document.querySelector('link[rel="canonical"]');
 if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.appendChild(canonical)}
 if(!item){
  const title='콘텐츠를 찾을 수 없습니다 | ORIENTIVE Magazine';
  const description='해당 글을 찾을 수 없습니다.';
  document.title=title;
  canonical.href=origin+'/insights/';
  meta('robots','noindex,follow','name');
  meta('description',description,'name');
  meta('og:type','website');meta('og:url',canonical.href);meta('og:title',title);meta('og:description',description);
  meta('twitter:title',title,'name');meta('twitter:description',description,'name');
  root.querySelector('#articleTitle').textContent='콘텐츠를 찾을 수 없습니다.';
  root.querySelector('#articleLede').textContent=description;
  root.querySelector('.journal-article__visual').hidden=true;
  root.querySelector('.journal-related').hidden=true;
  return;
 }
 const title=item.title+' | ORIENTIVE Magazine';
 document.title=title;
 const canonicalUrl=origin+'/insights/article.html?slug='+encodeURIComponent(item.slug);
 canonical.href=canonicalUrl;
 meta('og:type','article');meta('og:url',canonicalUrl);meta('og:title',title);meta('og:description',item.desc);
 meta('description',item.desc,'name');meta('twitter:title',title,'name');meta('twitter:description',item.desc,'name');
 root.querySelector('#articleCategory').textContent=item.en;
 root.querySelector('#articleTitle').textContent=item.title;
 root.querySelector('#articleLede').textContent=item.desc;
 const image=root.querySelector('#articleImage');
 image.src='https://images.unsplash.com/'+item.image+'?auto=format&fit=crop&w=1480&h=835&q=85';
 image.alt=item.title+' 관련 숙박 공간 이미지';
 const body=root.querySelector('#articleBody');
 item.sections.forEach(([heading,copy])=>{
  const section=document.createElement('section'),h=document.createElement('h2'),p=document.createElement('p');
  h.textContent=heading;p.textContent=copy;section.append(h,p);body.append(section);
 });
 const related=root.querySelector('#articleRelated');
 const suggestions=articles.filter(a=>a.slug!==slug);
 suggestions.sort((a,b)=>Number(b.category===item.category)-Number(a.category===item.category));
 suggestions.slice(0,3).forEach(a=>{
  const link=document.createElement('a'),img=document.createElement('img'),title=document.createElement('strong');
  link.href='./article.html?slug='+encodeURIComponent(a.slug);
  img.src='https://images.unsplash.com/'+a.image+'?auto=format&fit=crop&w=480&h=360&q=78';
  img.loading='lazy';img.alt='';title.textContent=a.title;link.append(img,title);related.append(link);
 });
})();
