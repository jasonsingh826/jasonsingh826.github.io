'use strict';
(() => {
 const $ = selector => document.querySelector(selector);
 const state=(b,active)=>b.setAttribute('aria-pressed',String(active));
 const getPref=key=>{try{return localStorage.getItem(key)}catch{return null}};
 const setPref=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
 function ink(dark) {
   document.documentElement.dataset.theme=dark?'dark':'light';
   state($('#theme'),dark);
   $('meta[name="theme-color"]').content=dark?'#161616':'#ffffff';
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


 const modes=$('.modes'), choices=modes.querySelectorAll('button');
 function layout(compact){
   $('.catalog').classList.toggle('compact',compact);
   state(choices[0],!compact);state(choices[1],compact);
 }
 choices.forEach((b,i)=>b.onclick=()=>{layout(i===1);setPref('project-view',i?'list':'cover')});
 layout(getPref('project-view')==='list');
 modes.hidden=false;

 document.querySelectorAll('.model').forEach(model=>{
   const switcher=model.querySelector('.switch'),frame=model.querySelector('.frame');
   const buttons=[...switcher.querySelectorAll('button')],images=[...frame.querySelectorAll('img')];
   let active=0,start=null;
   function choose(i){
     active=(i+buttons.length)%buttons.length;
     switcher.style.setProperty('--position',String(active));
     buttons.forEach((b,n)=>{state(b,n===active);images[n].classList.toggle('active',n===active);images[n].setAttribute('aria-hidden',String(n!==active))});
   }
   buttons.forEach((b,i)=>{b.onclick=()=>choose(i);b.onkeydown=ev=>{
     if(!['ArrowLeft','ArrowRight'].includes(ev.key))return;
     ev.preventDefault();choose(i+(ev.key==='ArrowRight'?1:-1));buttons[active].focus();
   }});
   switcher.hidden=false;
   frame.addEventListener('touchstart',e=>{start=e.touches.length===1&&!(window.visualViewport?.scale>1.05)?e.touches[0]:null},{passive:true});
   frame.addEventListener('touchcancel',()=>{start=null},{passive:true});
   frame.addEventListener('touchend',e=>{
     if(!start||!e.changedTouches.length)return;
     const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
     start=null;
     if(Math.abs(dx)>Math.max(36,Math.abs(dy)*1.5)){if(e.cancelable)e.preventDefault();choose(active+(dx<0?1:-1))}
   },{passive:false});
 });

 function route(){
   if(location.hash==='#gallery'){location.replace('gallery/');return}
   const tab=location.hash==='#projects'?'projects':'about';
   document.documentElement.dataset.tab=tab;
   document.querySelectorAll('nav a').forEach(a=>{if(a.id===tab+'-link')a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
   document.title=tab==='projects'?'Jason Singh — Projects':'Jason Singh';
   window.scrollTo(0,0);
 }
 if('scrollRestoration' in history)history.scrollRestoration='manual';
 window.addEventListener('hashchange',route);
 window.addEventListener('pageshow',route);
 window.addEventListener('resize',updateClock);
 route();
})();
