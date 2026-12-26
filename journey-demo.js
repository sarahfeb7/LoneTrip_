'use strict';
(() => {
 const $=id=>document.getElementById(id), root=$('example'); if(!root)return;
 const allowance=1125000, initialSpent=650000, initialFunds=21250000;
 const initial=[['Coffee',80000,'08:30','food'],['Lunch',220000,'12:45','food'],['Metro',50000,'15:10','train'],['Souvenir',300000,'18:20','bag']];
 const scenarios=[['Gelato',60000,'18:35','food'],['Metro ride',50000,'19:00','train'],['Dinner',180000,'20:00','food']];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const iconTemplates={food:$('demo-expenses').children[0].firstElementChild.cloneNode(true),train:$('demo-expenses').children[2].firstElementChild.cloneNode(true),bag:$('demo-expenses').children[3].firstElementChild.cloneNode(true)};
 const chips=[...root.querySelectorAll('[data-expense]')];
 let entries=initial.map(e=>[...e]), timers=[], playing=false, started=false, interacted=false;
 const fmt=n=>'IDR '+n.toLocaleString('en-US');
 function render(message,animate=false){
  const spent=entries.reduce((sum,e)=>sum+e[1],0), remaining=allowance-spent, funds=initialFunds-(spent-initialSpent), pct=Math.round(spent/allowance*100);
  $('demo-spent').textContent=fmt(spent);$('demo-remaining').textContent=fmt(remaining);$('demo-funds').textContent=fmt(funds);$('demo-total').textContent=fmt(spent);$('demo-percent').textContent=pct+'%';
  const meter=$('demo-meter');meter.setAttribute('aria-valuenow',String(Math.min(100,pct)));meter.setAttribute('aria-valuetext',pct+' percent spent');meter.firstElementChild.style.setProperty('--fill',Math.min(100,spent/allowance*100)+'%');
  root.classList.toggle('demo-over',remaining<0);root.classList.toggle('demo-active',started);
  $('demo-trip-status').textContent=started?'ACTIVE TRIP':'UPCOMING';$('demo-trip-status').classList.toggle('started',started);$('demo-start').textContent=started?'Trip started · Demo':'Start Trip';$('demo-trip-note').textContent=started?'Your example trip is active. Daily tracking is available.':'Trip starts 12 January 2027 · Daily expense tracking begins once you start.';
  const list=$('demo-expenses');list.replaceChildren();entries.forEach(([name,cost,time,icon],i)=>{const row=document.createElement('div');row.className='ui-expense';const label=document.createElement('span');label.className='ui-expense-name';label.textContent=name;const clock=document.createElement('small');clock.textContent=time;label.append(clock);const value=document.createElement('strong');value.textContent=fmt(cost);row.append(iconTemplates[icon].cloneNode(true),label,value);if(animate&&i===entries.length-1)row.classList.add('new-expense');list.append(row)});
  if(message)$('demo-feedback').textContent=message+(remaining<0?' · Daily allowance exceeded.':'');
  if(animate&&!reduced){const el=$('demo-allowance');el.classList.remove('budget-pulse');void el.offsetWidth;el.classList.add('budget-pulse')}
  chips.forEach(b=>b.disabled=playing||entries.length>=12);$('demo-play-label').textContent=playing?'Stop demo':'Play demo';$('demo-play').querySelector('.demo-play-icon').textContent=playing?'Ⅱ':'▶';
 }
 function stop(){timers.forEach(clearTimeout);timers=[];playing=false}
 function toggleChoices(show){$('demo-choices').hidden=!show;$('demo-add').setAttribute('aria-expanded',String(show));}
 function reset(){stop();started=false;entries=initial.map(e=>[...e]);toggleChoices(false);render('Press Start Trip or Play demo to explore the example.');}
 function add(e){if(entries.length>=12)return;started=true;entries.push([...e]);render(e[0]+' added · '+fmt(e[1]),true)}
 function play(){reset();started=true;playing=true;render('Day 2 in Rome · Example expenses are being added.');scenarios.forEach((e,i)=>timers.push(setTimeout(()=>{add(e);if(i===scenarios.length-1){stop();render('Demo complete. Add another example expense or reset.')}},reduced?500*(i+1):1550*(i+1))))}
 $('demo-play').addEventListener('click',()=>{interacted=true;if(playing){stop();render('Demo stopped. You can add an expense or reset.')}else play()});
 $('demo-reset').addEventListener('click',()=>{interacted=true;reset()});
 $('demo-start').addEventListener('click',()=>{interacted=true;stop();started=true;render('Example trip started · Try adding an expense.');if(innerWidth<=760)root.querySelector('.daily-native').scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'})});
 $('demo-add').addEventListener('click',()=>{interacted=true;toggleChoices($('demo-choices').hidden)});
 $('demo-scan').addEventListener('click',()=>{interacted=true;toggleChoices(true);render('Scan Harga preview · Choose an example price. No camera or OCR is used.');});
 chips.forEach(b=>b.addEventListener('click',()=>{interacted=true;stop();const e=scenarios.find(x=>x[0]===b.dataset.expense);if(e){add(e);toggleChoices(false)}}));
 window.addEventListener('pagehide',stop);render();
 // One short, stoppable preview when the two-panel section first becomes visible.
 if(!reduced&&'IntersectionObserver' in window){const obs=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){obs.disconnect();if(!interacted)play()}},{threshold:.25});obs.observe(root.querySelector('.daily-native'))}
})();
