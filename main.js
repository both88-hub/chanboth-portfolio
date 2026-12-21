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

// Projects showcase: finds the project in view, changes the colours, and scrolls the pages on the laptop and phone together with the visitor
{
 const work=$('work'),posts=[...work.querySelectorAll('.post')],ids=posts.map(p=>p.classList[1]),slides=[...work.querySelectorAll('.slide')],dots=work.querySelector('.dots'),wide=matchMedia('(min-width:961px)');
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches;let on=-1,queued=false,ready=false;
 dots.append(...posts.map((p,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Show '+p.querySelector('h3').textContent);b.onclick=()=>p.scrollIntoView({behavior:still?'auto':'smooth',block:wide.matches?'center':'start'});return b}));
 // Prepare all pictures a little before the section arrives, so no picture has to load in the middle of a scroll
 new IntersectionObserver((e,o)=>{if(e[0].isIntersecting&&!ready){ready=true;o.disconnect();[...work.querySelectorAll('.stage img')].reduce((q,i)=>q.then(()=>{i.loading='eager';return i.decode().catch(()=>{})}),Promise.resolve())}},{rootMargin:'900px'}).observe(work);
 const tints=[work,work.querySelector('.stage')].flatMap(box=>ids.map(k=>{const d=document.createElement('div');d.className='tint '+k;box.prepend(d);return d}));
 // Everything on the laptop and phone follows one number, "at": 0 is the start of the first project, 1.5 the middle of the second.
 // Long pages scroll inside the screens, then the next project follows from below, like one long page.
 const gear=work.querySelector('.gear'),cell=work.querySelector('.cell'),EDGE=.15; // how close to the next project the change begins
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),put=(e,v)=>{if(e.was!=v)e.style.transform=e.was=v};
 let at=0,want=0,idle=true,timer,last=0;
 const draw=()=>{
  const near=Math.round(at),x=clamp((at-near)/EDGE,-1,1),strip=clamp(Math.round((near-.5+(x+Math.sin(x*Math.PI)/Math.PI*.6)/2)*1e4)/1e4,0,ids.length-1); // 1 = second project fills the screen
  for(const s of slides){const k=ids.indexOf(s.dataset.for),phone=s.parentNode.className=='cell',pos=k-(phone?Math.max(1,strip):Math.min(3,strip));
   s.style.visibility=Math.abs(pos)<1?'':'hidden';
   if(Math.abs(pos)<1){put(s,`translateY(${(pos*100).toFixed(3)}%)`);
    const i=s.firstElementChild;if(i.className=='tall'&&!still)put(i,`translateY(${(-clamp((at-k-.4)/(.6-EDGE),0,1)*(1-s.clientHeight/i.offsetHeight)*100).toFixed(3)}%)`)}}
  const rise=(1-Math.cos(clamp((at-1+EDGE)/.55,0,1)*Math.PI))/2; // the phone comes up from the bottom to the laptop with the second project
  cell.style.visibility=rise?'':'hidden';gear.style.setProperty('--a',rise.toFixed(4));
  // It arrives tilted, like a phone in a hand, and turns to face the visitor. It also turns a little each time the project changes
  const tilt=still?0:1-rise,swing=still||at<1.5?0:Math.sin((strip-Math.floor(strip))*Math.PI),turn=-46*tilt-20*swing;
  const pose=`perspective(1100px) rotateX(${(26*tilt).toFixed(2)}deg) rotateY(${turn.toFixed(2)}deg) rotateZ(${(11*tilt+2*swing).toFixed(2)}deg)`;
  if(cell.was!=pose){cell.style.transform=cell.was=pose;cell.style.setProperty('--edge',(-turn/46).toFixed(3))}
  gear.style.setProperty('--e',clamp(strip-3,0,1).toFixed(3))}; // and moves to the middle for the last one
 const update=now=>{queued=false;
  const line=innerHeight*(wide.matches?.5:.72),box=posts.map(p=>p.getBoundingClientRect());
  if(box[0].top>innerHeight*1.5||box.at(-1).bottom<-innerHeight){last=0;return}
  let n=box.findIndex(b=>b.bottom>line);if(n<0)n=posts.length-1;
  if(n!=on){on=n;work.dataset.on=ids[n];for(const d of tints)d.classList.toggle('on',d.classList[1]==ids[n]);
   [...dots.children].forEach((d,i)=>i==n?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current'))}
  want=n+clamp((line-box[n].top)/box[n].height,0,.9999);
  const seam=Math.round(want);if((idle||still)&&seam>0&&seam<ids.length&&Math.abs(want-seam)<EDGE)want=seam+(n<seam?-EDGE:EDGE); // never rest between two projects
  const dt=last?Math.min(now-last,50):16;last=now;
  if(still)at=want;else{at=clamp(at,want-1,want+1);at+=(want-at)*(1-Math.exp(-dt/85))} // follows softly, so mouse wheel steps feel smooth
  if(Math.abs(want-at)<.0004){at=want;last=0}else ask();
  draw()};
 const ask=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};
 addEventListener('scroll',()=>{idle=false;clearTimeout(timer);timer=setTimeout(()=>{idle=true;ask()},180);ask()},{passive:true});
 addEventListener('resize',()=>{draw();ask()});draw();dots.firstElementChild.setAttribute('aria-current','true');ask();
}

// Experience: fills the line and lights up each stop. The small pictures jump to that project.
{
 const path=document.querySelector('.path'),stops=[...path.children];let queued=false;
 const update=()=>{queued=false;const b=path.getBoundingClientRect(),line=innerHeight*.62;if(b.top>innerHeight||b.bottom<0)return;
  path.style.setProperty('--p',Math.min(1,Math.max(0,(line-b.top-22)/(b.height-62))).toFixed(4));
  for(const s of stops)s.classList.toggle('on',s.getBoundingClientRect().top+24<line)};
 const ask=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};
 addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);update();
 path.onclick=e=>{const b=e.target.closest('[data-go]');if(b)document.querySelector('.post.'+b.dataset.go).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:innerWidth>960?'center':'start'})};
}

$('copy').onclick=async e=>{try{await navigator.clipboard.writeText('hengchanboth88@gmail.com');e.target.textContent='Copied'}catch{e.target.textContent='Select the address above'}};
}
