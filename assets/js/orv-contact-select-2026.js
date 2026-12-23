/* Accessible styled select; the existing native select remains the form data source. */
(()=>{
 const form=document.getElementById('orientContactForm');if(!form)return;
 let current=null;
 for(const select of form.querySelectorAll('select')){
  const label=form.querySelector('label[for="'+select.id+'"]');if(!label||select.multiple||select.disabled)continue;
  const wrap=document.createElement('div');wrap.className='orv-select';
  const trigger=document.createElement('button');trigger.type='button';trigger.className='orv-select-trigger';trigger.id=select.id+'Trigger';trigger.setAttribute('role','combobox');trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');
  label.id=label.id||select.id+'Label';label.htmlFor=trigger.id;
  const value=document.createElement('span');value.id=select.id+'Value';trigger.append(value);trigger.setAttribute('aria-labelledby',label.id+' '+value.id);if(select.required)trigger.setAttribute('aria-required','true');
  const list=document.createElement('ul');list.id=select.id+'List';list.className='orv-select-list';list.setAttribute('role','listbox');list.setAttribute('aria-labelledby',label.id);list.hidden=true;trigger.setAttribute('aria-controls',list.id);
  const items=Array.from(select.options).map((opt,i)=>{const li=document.createElement('li');li.className='orv-select-option';li.id=select.id+'Option'+i;li.setAttribute('role','option');li.textContent=opt.textContent;li.setAttribute('aria-selected','false');list.append(li);li.addEventListener('click',()=>choose(i));return li;});
  let active=0;let typed='';let lastType=0;
  const sync=()=>{value.textContent=select.options[select.selectedIndex]?.textContent||'';items.forEach((item,i)=>item.setAttribute('aria-selected',String(i===select.selectedIndex)));};
  const highlight=(i,scroll=true)=>{active=(i+items.length)%items.length;items.forEach((item,j)=>item.classList.toggle('is-active',j===active));trigger.setAttribute('aria-activedescendant',items[active].id);if(scroll){const item=items[active];if(item.offsetTop<list.scrollTop)list.scrollTop=item.offsetTop;else if(item.offsetTop+item.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=item.offsetTop+item.offsetHeight-list.clientHeight;}};
  const position=()=>{const r=trigger.getBoundingClientRect();const below=window.innerHeight-r.bottom-12,above=r.top-84;const flip=below<Math.min(330,items.length*46)&&above>below;wrap.classList.toggle('is-above',flip);list.style.setProperty('--orv-menu-space',Math.max(60,Math.floor(flip?above:below))+'px');};
  const close=()=>{list.hidden=true;wrap.classList.remove('is-open','is-above');trigger.setAttribute('aria-expanded','false');trigger.removeAttribute('aria-activedescendant');if(current===close)current=null;};
  const open=()=>{if(current&&current!==close)current();position();list.hidden=false;wrap.classList.add('is-open');trigger.setAttribute('aria-expanded','true');current=close;highlight(Math.max(0,select.selectedIndex));};
  function choose(i){select.selectedIndex=i;sync();close();trigger.focus({preventScroll:true});select.dispatchEvent(new Event('change',{bubbles:true}));}
  trigger.addEventListener('click',()=>list.hidden?open():close());
  trigger.addEventListener('keydown',e=>{
   const key=e.key;
   if(key==='Tab'){close();return;}
   if(key==='Escape'){if(!list.hidden){e.preventDefault();close();}return;}
   if(key==='ArrowDown'||key==='ArrowUp'){e.preventDefault();if(list.hidden)open();else highlight(active+(key==='ArrowDown'?1:-1));return;}
   if(key==='Home'||key==='End'){e.preventDefault();if(list.hidden)open();highlight(key==='Home'?0:items.length-1);return;}
   if(key==='Enter'||key===' '){e.preventDefault();if(list.hidden)open();else choose(active);return;}
   if(key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){const now=Date.now();typed=(now-lastType>700?'':typed)+key.toLowerCase();lastType=now;if(list.hidden)open();const n=items.findIndex(x=>x.textContent.trim().toLowerCase().startsWith(typed));if(n>=0)highlight(n);}
  });
  trigger.addEventListener('blur',e=>{if(!wrap.contains(e.relatedTarget))close();});
  list.addEventListener('pointerdown',e=>e.preventDefault());
  document.addEventListener('pointerdown',e=>{if(!wrap.contains(e.target))close();});
  window.addEventListener('resize',()=>{if(!list.hidden)position();});
  window.addEventListener('scroll',()=>{if(!list.hidden)position();},{passive:true});
  form.addEventListener('reset',()=>setTimeout(()=>{sync();close();},0));
  select.addEventListener('change',sync);window.addEventListener('pageshow',sync);
  select.before(wrap);wrap.append(select,trigger,list);select.hidden=true;select.tabIndex=-1;sync();
 }
})();
