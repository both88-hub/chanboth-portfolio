{
const $=i=>document.getElementById(i);

const dlg=$('dlg');
// Opens a website or app in a window on top of the page. web:false gives a phone shape.
const show=a=>{dlg.className=a.web?'':'tall';$('dname').textContent=a.name;$('full').href=a.url;$('view').innerHTML=`<iframe title="${a.name}" src="${a.url}"></iframe>`;dlg.showModal()};
$('openfashion').onclick=()=>show({name:'Fashion shop app',url:'apps/fashion/index.html',web:false});
$('opentrip').onclick=()=>show({name:'CasTrip',url:'https://castrip-nine.vercel.app/',web:true});
$('close').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target==dlg)dlg.close()};dlg.onclose=()=>{$('view').textContent=''};

const skills=[['Frontend','React, Next.js, JavaScript, TypeScript, HTML, CSS, Tailwind'],['Mobile','Flutter, Dart'],['Backend','Node.js, NestJS, Express, PHP, Python, REST APIs'],['Database','PostgreSQL, MySQL, MongoDB, Prisma, Supabase, Neon, Firebase'],['AI and bots','Telegram Bot and Mini App, LLM fine-tuning, AI agents'],['Cloud','AWS, DigitalOcean, OVHcloud, Render, Vercel, Docker'],['Tools','Git, GitHub, GitLab, Postman, Jira'],['Languages','Khmer (native), English (intermediate), Chinese (basic)']];
$('list').innerHTML=skills.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');

// Training Booking System website. Change false to true when the site works again.
const bookingLive=false;
if(bookingLive)$('booking').innerHTML='<a class="btn small" href="https://sg-youth-ambassador-booking.vercel.app" target="_blank" rel="noopener">Visit website</a>';

// Poster: the project pictures fly out from behind the portrait, circle around it once and settle.
// Scrolling makes them circle again, and the mouse moves them a little. People who turn off motion see them still.
if(matchMedia('(prefers-reduced-motion:no-preference)').matches){
 const INTRO=3200; // length of the opening flight, in milliseconds
 const SCROLL=.8;  // how much of a circle they make while the poster scrolls away
 const poster=$('poster'),TAU=Math.PI*2,shots=[...poster.querySelectorAll('.shot')].map((n,i)=>({n,i,far:+n.dataset.d}));
 let W,H,time=0,last=0,ready=false,visible=true,running=false,mouse=0,mx=0,sp=0;
 const measure=()=>{W=poster.clientWidth;H=poster.clientHeight;const me=poster.querySelector('.me'),chin=me.offsetTop+me.offsetHeight*.59;for(const s of shots){
  s.x=s.n.offsetLeft+s.n.offsetWidth/2-W/2;s.y=s.n.offsetTop+s.n.offsetHeight/2; // resting place, measured from the portrait
  s.r=Math.max(Math.abs(s.x)*1.06,s.n.offsetWidth/2+W*.17);s.a=TAU-Math.acos(s.x/s.r);s.low=Math.max(chin+H*.04+s.n.offsetHeight*.4,s.y)}};
 const draw=now=>{if(!visible){running=false;return}
  const dt=Math.min(now-last,50);last=now;if(ready)time+=dt;
  const k=1-Math.exp(-dt/110);mx+=(mouse-mx)*k;sp+=(Math.min(1,Math.max(0,scrollY/H))-sp)*k;
  for(const s of shots){
   const t=Math.min(1,Math.max(0,(time-s.i*110)/(INTRO-330))),turn=1-Math.pow(1-t,3),out=1-Math.pow(1-Math.min(1,t*2.6),3);
   const a=s.a-TAU*(1-turn)+TAU*SCROLL*sp,sin=Math.sin(a),up=(sin-Math.sin(s.a))/(1-Math.sin(s.a)),low=up>0?1-Math.pow(1-up,3.5):up,calm=turn*turn;
   const x=s.r*Math.cos(a)*out-s.x+mx*s.far*calm,y=(s.low-s.y)*low*out+(H*.62-s.y)*(1-out)+Math.sin(time/1500+s.i*1.7)*5*calm;
   s.n.style.translate=x.toFixed(2)+'px '+y.toFixed(2)+'px';
   s.n.style.scale=((.15+.85*out)*(1-.2*Math.max(0,low))).toFixed(4);
   s.n.style.zIndex=sin>0&&out>.6?2:''; // in front of the portrait on the near side, behind it on the far side
   s.n.style.opacity=Math.min(1,t*9)}
  requestAnimationFrame(draw)};
 const start=()=>{if(running)return;running=true;last=performance.now();requestAnimationFrame(draw)};
 measure();addEventListener('resize',measure);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)start()}).observe(poster);
 if(matchMedia('(hover:hover)').matches){poster.onpointermove=e=>mouse=e.clientX/innerWidth-.5;poster.onpointerleave=()=>mouse=0}
 // Begin when the pictures have loaded, or after 2.5 seconds on a slow connection
 Promise.race([Promise.all([...poster.querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,2500))]).then(()=>{measure();ready=true});
}

// Projects showcase: finds the project in view, changes the laptop, phone and colours, and scrolls the long pictures
{
 const work=$('work'),posts=[...work.querySelectorAll('.post')],ids=posts.map(p=>p.classList[1]),slides=[...work.querySelectorAll('.slide')],dots=work.querySelector('.dots'),wide=matchMedia('(min-width:961px)');
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches;let on=-1,queued=false;
 dots.append(...posts.map((p,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Show '+p.querySelector('h3').textContent);b.onclick=()=>p.scrollIntoView({behavior:still?'auto':'smooth',block:wide.matches?'center':'start'});return b}));
 const update=()=>{queued=false;
  const line=innerHeight*(wide.matches?.5:.72),box=posts.map(p=>p.getBoundingClientRect());
  if(box[0].top>innerHeight*1.5||box.at(-1).bottom<-innerHeight)return;
  let n=box.findIndex(b=>b.bottom>line);if(n<0)n=posts.length-1;
  if(n!=on){on=n;work.dataset.on=ids[n];
   for(const s of slides){const k=ids.indexOf(s.dataset.for);s.classList.toggle('on',k==n);s.classList.toggle('past',k<n)}
   [...dots.children].forEach((d,i)=>i==n?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current'))}
  const done=Math.min(1,Math.max(0,(line-box[n].top)/box[n].height));
  if(!still)for(const s of slides)if(s.classList.contains('on')){const i=s.firstElementChild;if(i.className=='tall')i.style.transform=`translateY(${-Math.max(0,i.offsetHeight-s.offsetHeight)*Math.min(1,Math.max(0,(done-.3)/.7))}px)`}};
 const ask=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};
 addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);update();
 if(on<0){on=0;slides.forEach(s=>s.classList.toggle('on',s.dataset.for==ids[0]));dots.firstElementChild.setAttribute('aria-current','true')}
}

$('copy').onclick=async e=>{try{await navigator.clipboard.writeText('hengchanboth88@gmail.com');e.target.textContent='Copied'}catch{e.target.textContent='Select the address above'}};
}
