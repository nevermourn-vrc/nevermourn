// Navigation
const menu=document.querySelector('#menu'),nav=document.querySelector('#nav');menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));nav.classList.toggle('open',!open)});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}));

// Discord invitation
const invite=window.NEVERMOURN?.discordInvite?.trim()||document.querySelector('.discord')?.href||'';let valid=false;try{const u=new URL(invite);valid=u.protocol==='https:'&&((u.hostname==='discord.gg'&&u.pathname.length>1)||(u.hostname==='discord.com'&&u.pathname.startsWith('/invite/')&&u.pathname.length>8))}catch{};document.querySelectorAll('.discord').forEach(a=>{if(valid){a.href=invite;a.target='_blank';a.rel='noopener'}else{a.textContent='Discord invite pending';a.href='#join'}});if(!valid)document.querySelector('#invite-note').textContent='Discord invitation will be available here soon. You can join our VRChat group now.';

// Artwork viewer
const dialog=document.querySelector('#lightbox');document.querySelectorAll('.poster').forEach(b=>b.addEventListener('click',()=>{document.querySelector('#largeimage').src='assets/'+b.dataset.image+'.webp';document.querySelector('#largeimage').alt=b.dataset.title;document.querySelector('#dialogtitle').textContent=b.dataset.title;dialog.showModal()}));document.querySelector('#close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});

// Seasonal display
if(!valid)document.querySelector('#hero-invite-note').textContent='Discord invite pending · VRChat group is ready to join.';

// Effect preferences
const canvas=document.querySelector('#season-particles'),ctx=canvas.getContext('2d'),hero=document.querySelector('.hero'),toggle=document.querySelector('#effects'),reduced=matchMedia('(prefers-reduced-motion: reduce)');

// Animation state
let enabled=!reduced.matches;try{const v=localStorage.getItem('nm-effects');if(v!==null)enabled=v==='true'&&!reduced.matches}catch{};

// Season definitions
let season='',particles=[],w=0,h=0,last=0,frame=0;const pointer={x:-999,y:-999};

// Eastern calendar
const themes={christmas:['Christmas in the Crypt','❄','#f3e5e9'],winter:['Winter in the Crypt','❄','#dae9ff'],spring:['The Awakening','✿','#d7a6bf'],summer:['Midnight Summer','✦','#e6bb78'],autumn:['Autumn in the Afterlife','🍂','#c8794b'],halloween:['Season of the Undead','✧','#e4a052']};

// Season updates
function easternDate(){const p=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date());return Object.fromEntries(p.map(x=>[x.type,Number(x.value)]));}

// Canvas sizing
function updateSeason(){const {year,month:m,day:d}=easternDate();document.querySelector('#copyright-year').textContent=year;const next=(m===11&&d>=25)||m===12?'christmas':m===10?'halloween':m===1||m===2?'winter':m<=5?'spring':m<=8?'summer':'autumn';if(next!==season){season=next;document.documentElement.dataset.season=season;document.querySelector('#season-label').textContent=themes[season][0]+' · Eastern time';particles=[];resize();}}

// Particle animation
function resize(){const r=hero.getBoundingClientRect();w=r.width;h=r.height;const ratio=Math.min(devicePixelRatio||1,2);canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);particles=Array.from({length:Math.min(70,Math.floor(w/15))},()=>({x:Math.random()*w,y:Math.random()*h,r:1+Math.random()*2.5,v:12+Math.random()*24,phase:Math.random()*6.28}));}

// Effect controls
function draw(t){frame=0;if(!enabled)return;const dt=Math.min((t-last)/1000,.05)||0;last=t;ctx.clearRect(0,0,w,h);ctx.fillStyle=themes[season][2];for(const p of particles){p.y+=p.v*dt;p.x+=Math.sin(t/1200+p.phase)*8*dt;const dx=p.x-pointer.x,dy=p.y-pointer.y,dist=Math.hypot(dx,dy);if(dist<70&&dist>1){p.x+=dx/dist*45*dt;p.y+=dy/dist*45*dt}if(p.y>h+8){p.y=-8;p.x=Math.random()*w}if(p.x<0)p.x=w;if(p.x>w)p.x=0;ctx.globalAlpha=.25+p.r/6;if(season==='christmas'||season==='winter'){ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}else{ctx.font=(p.r*4+5)+'px sans-serif';ctx.fillText(themes[season][1],p.x,p.y)}}ctx.globalAlpha=1;frame=requestAnimationFrame(draw);}

// Event handlers and initialization
function applyEffects(){toggle.textContent='Effects: '+(enabled?'on':'off');toggle.setAttribute('aria-pressed',String(enabled));document.documentElement.classList.toggle('effects-off',!enabled);if(!enabled){cancelAnimationFrame(frame);frame=0;ctx.clearRect(0,0,w,h)}else if(!frame){last=performance.now();frame=requestAnimationFrame(draw)}}

toggle.addEventListener('click',()=>{enabled=!enabled;try{localStorage.setItem('nm-effects',String(enabled))}catch{}applyEffects()});hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top});hero.addEventListener('pointerleave',()=>{pointer.x=pointer.y=-999});reduced.addEventListener('change',e=>{if(e.matches){enabled=false;applyEffects()}});window.addEventListener('resize',resize);updateSeason();resize();applyEffects();setInterval(updateSeason,30000);
