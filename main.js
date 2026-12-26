'use strict';
const $ = s => document.querySelector(s);
$('#year').textContent = new Date().getFullYear();
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('IntersectionObserver' in window && !reduced) {
  document.body.classList.add('motion-enabled');
  const observer = new IntersectionObserver(entries => entries.forEach(entry => { if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);} }), {rootMargin:'0px 0px 40px 0px', threshold:.07});
  document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
} else document.querySelectorAll('.reveal').forEach(el=>el.classList.add('is-visible'));
// Smooth, subtle scroll-linked motion on full-image hero; disabled on reduced motion.
if(!reduced){
 let queued=false;
 const hero=$('.hero-photo'), title=$('.hero-main');
 const onFrame=()=>{
  const t=Math.min(1,Math.max(0,window.scrollY/(window.innerHeight||800)));
  if(hero)hero.style.transform=`scale(${1.01 + t*.045}) translateY(${t*2.5}%)`;
  if(title)title.style.setProperty('--scroll-shift', `${t*20}px`);
  queued=false;
 };
 window.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(onFrame)}},{passive:true});
 onFrame();
}
const names=['Welcome','Choose destination','Select cities','Plan your trip','Travel essentials','Budget summary','My trip','Daily budget','Travel assistant'];
const files=['LoneTrip_01_Welcome.png','LoneTrip_02_Choose_Destination.png','LoneTrip_03_Select_City.png','LoneTrip_04_Plan_Overview.png','LoneTrip_05_Flights_Hotels_Transport.png','LoneTrip_06_Budget_Summary.png','LoneTrip_07_My_Trip.png','LoneTrip_08_Daily_Budget_Control.png','LoneTrip_09_AI_Assistant.png'];
let active=0,previousFocus;
const box=$('#lightbox');
function show(index){active=(index+9)%9;$('#lightbox-img').src='assets/'+files[active];$('#lightbox-img').alt=names[active]+' — original LoneTrip screenshot';$('#lightbox-count').textContent=String(active+1).padStart(2,'0')+' / 09 — '+names[active];}
function open(index){previousFocus=document.activeElement;show(index);box.classList.add('open');box.setAttribute('aria-hidden','false');document.body.classList.add('locked');$('#lightbox-close').focus();}
function close(){box.classList.remove('open');box.setAttribute('aria-hidden','true');document.body.classList.remove('locked');previousFocus?.focus?.();}
document.querySelectorAll('.zoom-shot').forEach(button=>button.addEventListener('click',()=>open(Number(button.dataset.index))));
$('#lightbox-close').addEventListener('click',close);$('#lightbox-prev').addEventListener('click',()=>show(active-1));$('#lightbox-next').addEventListener('click',()=>show(active+1));
box.addEventListener('click',e=>{if(e.target===box)close()});
document.addEventListener('keydown',e=>{if(!box.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowRight')show(active+1);if(e.key==='ArrowLeft')show(active-1);if(e.key==='Tab'){const controls=[...box.querySelectorAll('button')];const i=controls.indexOf(document.activeElement);if(e.shiftKey&&i===0){e.preventDefault();controls[controls.length-1].focus();}else if(!e.shiftKey&&i===controls.length-1){e.preventDefault();controls[0].focus();}}});
let startX=0;box.addEventListener('touchstart',e=>{startX=e.changedTouches[0].clientX},{passive:true});box.addEventListener('touchend',e=>{const diff=e.changedTouches[0].clientX-startX;if(Math.abs(diff)>55)show(active+(diff<0?1:-1))},{passive:true});
// Story image expansion follows the normal scroll; no scroll hijacking.
if (!reduced && 'IntersectionObserver' in window) {
  const frames = [...document.querySelectorAll('.story-photo, .case-photo, .panel-destination')];
  let scheduled = false;
  const updatePhotos = () => {
    const h = window.innerHeight || 800;
    frames.forEach(frame => {
      const r = frame.getBoundingClientRect();
      if (r.bottom < 0 || r.top > h) return;
      const progress = Math.max(0, Math.min(1, (h-r.top)/(h+r.height)));
      frame.style.setProperty('--photo-scale', String(1.015 + progress*0.065));
    });
    scheduled=false;
  };
  window.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(updatePhotos)}},{passive:true});
  updatePhotos();
  document.querySelectorAll('[data-animate-budget]').forEach(budget => {
    const items=[...budget.querySelectorAll('[data-count]')];
    const obs = new IntersectionObserver(entries=>{
      if(!entries.some(e=>e.isIntersecting)) return;
      budget.classList.add('counted'); obs.disconnect();
      const start=performance.now(), duration=900;
      function count(now){
        const t=Math.min(1,(now-start)/duration), eased=1-Math.pow(1-t,3);
        items.forEach(el=>{el.textContent='IDR '+Math.round(Number(el.dataset.count)*eased).toLocaleString('en-US')});
        if(t<1)requestAnimationFrame(count);
      }
      requestAnimationFrame(count);
    },{threshold:0.3});obs.observe(budget);
  });
}
// Open privacy information when the footer link is selected.
document.querySelectorAll('a[href="#privacy"]').forEach(a=>a.addEventListener('click',()=>{const details=document.querySelector('#privacy');if(details)details.open=true}));
