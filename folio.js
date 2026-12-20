'use strict';
(() => {
 const $ = selector => document.querySelector(selector);
 const el = (tag,cls,parent,text)=>{
   const node=document.createElement(tag);
   if(cls) node.className=cls;
   if(text) node.textContent=text;
   if(parent) parent.append(node);
   return node;
 };
 const btn=(parent,cls,label)=>{
   const b=el('button',cls,parent);
   b.type='button'; b.setAttribute('aria-label',label);
   return b;
 };
 const state=(b,active)=>b.setAttribute('aria-pressed',String(active));
 const getPref=key=>{try{return localStorage.getItem(key)}catch{return null}};
 const setPref=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
 function ink(dark) {
   document.documentElement.dataset.theme=dark?'dark':'light';
   state($('#theme'),dark);
   $('meta[name="theme-color"]').content=dark?'#141414':'#fdfdfb';
 }
 ink(document.documentElement.dataset.theme==='dark');
 $('#theme').onclick=()=>{
   const dark=document.documentElement.dataset.theme!=='dark';
   ink(dark);setPref('portfolio-ink',dark?'dark':'light');
 };
 const time=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Singapore',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'});
 function updateClock(){if(!document.hidden&&window.innerWidth>820)$('time').textContent=time.format(new Date())}
 updateClock();setInterval(updateClock,1000);
 document.addEventListener('visibilitychange',updateClock);

 const works=collection.filter(p=>p.link);
 const albums=collection.filter(p=>p.images?.length);
 function title(parent,item,meta){
   const heading=el('div','heading',parent);
   const h2=el('h2',null,heading);
   if(item.link)el('a',null,h2,item.title).href=item.link;
   else h2.textContent=item.title;
   if(meta){
     const p=el('p','detail',heading);
     meta.split(' · ').forEach((word,i)=>{
       if(i)el('span','sep',p,' · ');
       p.append(word);
     });
   }
 }
 const expandIcon='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg>';
 function project(item,num){
   const section=el('article','project',$('#work'));
   const images=item.images||[];
   const keys=item.highlights?.map(k=>images.find(i=>i.key===k)).filter(Boolean);
   const slides=keys?.length?keys:images.slice(0,5);
   const cover=el('div','cover',section),meta=el('div','meta',section);
   title(meta,item,item.meta);
   const strip=el('div','strip',meta);
   strip.setAttribute('role','group');
   strip.setAttribute('aria-label',item.title+' previews');
   el('a','action',meta,'View project').href=item.link;
   if(!slides.length){
     const a=el('a','open-image',cover);a.href=item.link;a.style.cursor='pointer';
     if(item.cover){const im=el('img',null,a);im.alt=item.title;im.src=item.cover}
     else el('span','fallback',a,item.title);
     strip.hidden=true;return;
   }
   const open=btn(cover,'open-image','Enlarge image');
   const icon=el('span','icon',open);
   icon.innerHTML=expandIcon;
   const announce=el('span','visually-hidden',section);
   announce.setAttribute('aria-live','polite');
   let index=0,displayed=null,request=0;
   const buttons=slides.map((image,i)=>{
     const label=image.caption||image.alt||'Image '+(i+1);
     const b=btn(strip,'','Show '+label);
     const thumb=el('img',null,b);
     thumb.alt='';thumb.src=image.thumb||image.src;thumb.draggable=false;
     if(num>0)thumb.loading='lazy';
     b.title=label;
     b.onclick=()=>{if(index!==i)choose(i)};
     return b;
   });
   strip.hidden=buttons.length<2;
   function choose(i){
     index=(i+slides.length)%slides.length;
     const id=++request, frame=slides[index], next=new Image();
     const label=frame.caption||frame.alt||item.title;
     if(id>1)announce.textContent=label;
     buttons.forEach((b,j)=>state(b,j===index));
     open.setAttribute('aria-label','Enlarge '+label);
     next.draggable=false;
     next.alt=frame.alt||label;
     next.style.objectPosition=frame.position||'50% 50%';
     if(id===1&&num===0)next.fetchPriority='high';
     if(id===1&&num>0)next.loading='lazy';
     next.onload=()=>{
       if(id!==request){next.remove();return}
       open.querySelector('.fallback')?.remove();
       for(const other of open.querySelectorAll('img'))if(other!==next&&other!==displayed)other.remove();
       const prev=displayed;
       prev?.setAttribute('aria-hidden','true');
       displayed=next;
       if(prev){
         open.insertBefore(next,icon);next.classList.add('reveal');
         setTimeout(()=>prev.remove(),370);
       }
     };
     next.onerror=()=>{
       if(id!==request)return;
       if(frame.thumb&&!next.dataset.retried){
         next.dataset.retried='1';next.src=frame.thumb;return
       }
       next.remove();displayed?.remove();displayed=null;
       if(!open.querySelector('.fallback'))el('span','fallback',open,'Image unavailable');
     };
     if(!displayed)open.insertBefore(next,icon);
     next.src=frame.src;
   }
   choose(0);
   const album={title:item.title+(item.medium?' · '+item.medium:''),images};
   open.onclick=()=>window.showAlbum(album,images.indexOf(slides[index]),open);
   section.addEventListener('keydown',e=>{
     if(e.altKey||e.metaKey||e.ctrlKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
     e.preventDefault();choose(index+(e.key==='ArrowRight'?1:-1));
     if(strip.contains(e.target))buttons[index].focus({preventScroll:true});
   });
   let start=null;
   cover.addEventListener('touchstart',e=>{
     start=e.touches.length===1&&!(window.visualViewport?.scale>1.05)?e.touches[0]:null
   },{passive:true});
   cover.addEventListener('touchcancel',()=>{start=null},{passive:true});
   cover.addEventListener('touchend',e=>{
     const origin=start; start=null;
     if(!origin||e.touches.length||!e.changedTouches.length)return;
     const point=e.changedTouches[0],dx=point.clientX-origin.clientX,dy=point.clientY-origin.clientY;
     if(Math.abs(dx)>Math.max(38,Math.abs(dy)*1.45)){
       if(e.cancelable)e.preventDefault();
       choose(index+(dx>0?-1:1));
     }
   },{passive:false});
 }
 const gridIcon=n=>{
   const unit=18/n;
   let squares='';
   for(let i=0;i<n*n;i++)squares+='<rect x="'+(4+(i%n)*unit)+'" y="'+(4+Math.floor(i/n)*unit)+'" width="'+(unit-2)+'" height="'+(unit-2)+'" rx=".6"/>';
   return '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true">'+squares+'</svg>';
 };
 const compactButtons=[],galleryViews=[];
 function gridMode(compact){
   compactButtons.forEach(b=>state(b,b.dataset.size===(compact?'3':'2')));
   galleryViews.forEach(v=>v.classList.toggle('dense',compact));
 }
 function makeAlbum(item){
   const section=el('section','album',$('#albums'));
   const top=el('div','album-top',section);
   const n=item.images.length;
   title(top,item,[n+(n===1?' image':' images'),item.medium].filter(Boolean).join(' · '));
   if(n>1){
     const group=el('div','layout-switch',top);
     group.setAttribute('role','group');group.setAttribute('aria-label','Gallery layout');
     [2,3].forEach(size=>{
       const b=btn(group,'',size===2?'Large images':'Compact grid');
       compactButtons.push(b);b.title=b.getAttribute('aria-label');b.dataset.size=size;
       b.innerHTML=gridIcon(size);
       b.onclick=()=>{gridMode(size===3);setPref('portfolio-density',String(size))};
     });
   }
   const pictures=el('div','pictures',section);
   galleryViews.push(pictures);
   const album={title:item.title+(item.medium?' · '+item.medium:''),images:item.images};
   item.images.forEach((frame,i)=>{
     const label=frame.caption||frame.alt||('Image '+(i+1));
     const b=btn(pictures,null,'Open '+label);
     const img=el('img',null,b);img.alt=frame.alt||label;img.loading='lazy';img.decoding='async';
     img.src=frame.thumb||frame.src;
     if(frame.caption)el('span',null,b,frame.caption);
     b.onclick=()=>window.showAlbum(album,i,b);
   });
 }
 const projectLink=$('nav [href="#projects"]'),albumLink=$('nav [href="#gallery"]');
 if(!works.length||!albums.length)$('nav').hidden=true;
 let builtProjects=false,builtAlbums=false;
 const switchView=()=>{
   const gallery=albums.length&&(location.hash==='#gallery'||!works.length);
   if(gallery&&!builtAlbums){
     albums.forEach(makeAlbum);gridMode(getPref('portfolio-density')==='3');builtAlbums=true
   }else if(!gallery&&!builtProjects){
     works.forEach(project);builtProjects=true
   }
   $('#albums').hidden=!gallery;$('#work').hidden=!!gallery;
   (gallery?albumLink:projectLink).setAttribute('aria-current','page');
   (gallery?projectLink:albumLink).removeAttribute('aria-current');
   document.title='Jason Singh — '+(gallery?'Gallery':'Projects');
   window.scrollTo(0,0);
 };
 window.addEventListener('hashchange',switchView);
 switchView();
})();
