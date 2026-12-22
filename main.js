{
const $=i=>document.getElementById(i);

const {bones,begin,finish,skeleton}=window.loading; // skeletons for slow internet, see the small script in index.html
{const small=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;small.unobserve(e.target);skeleton(e.target.querySelector('img'),e.target,'page thumb')}),{rootMargin:'200px'});
 document.querySelectorAll('.made-here button').forEach(b=>small.observe(b))}

const dlg=$('dlg');
// Opens a website or app in a window on top of the page. web:false gives a phone shape.
const show=a=>{dlg.className=a.web?'':'tall';$('dname').textContent=a.name;$('full').href=a.url;$('view').innerHTML=`<iframe title="${a.name}" src="${a.url}"></iframe>`;dlg.showModal();
 const f=$('view').firstElementChild,clear=bones($('view'),a.web?'page':'page tall');let open=true;begin(f);
 const end=()=>{if(open){open=false;clear();finish(f)}};stopWaiting=end;
 // The fashion app needs more time after its page has loaded, so wait until its first screen is there
 f.onload=()=>{if(a.web)return end();let n=0;const look=()=>{if(!open)return;let up=true;try{up=f.contentDocument.querySelector('flutter-view,flt-glass-pane')}catch{}if(up||++n>300)setTimeout(end,500);else setTimeout(look,200)};look()}};
let stopWaiting=()=>{};
$('openfashion').onclick=()=>show({name:'Fashion shop app',url:'apps/fashion/index.html',web:false});
$('openacademy').onclick=()=>show({name:'Academy in 3D',url:'apps/demos/index.html#rio',web:true});
$('openbare').onclick=()=>show({name:'BARE in 3D',url:'apps/demos/index.html#creme',web:true});
$('opentrip').onclick=()=>show({name:'CasTrip',url:'https://castrip-nine.vercel.app/',web:true});
$('close').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target==dlg)dlg.close()};dlg.onclose=()=>{stopWaiting();$('view').textContent=''};

const skills=[['Frontend','React, Next.js, JavaScript, TypeScript, HTML, CSS, Tailwind'],['Mobile','Flutter, Dart'],['Backend','Node.js, NestJS, Express, PHP, Python, REST APIs'],['Database','PostgreSQL, MySQL, MongoDB, Prisma, Supabase, Neon, Firebase'],['AI and bots','Telegram Bot and Mini App, LLM fine-tuning, AI agents'],['Cloud','AWS, DigitalOcean, OVHcloud, Render, Vercel, Docker'],['Tools','Git, GitHub, GitLab, Postman, Jira'],['Languages','Khmer (native), English (intermediate), Chinese (basic)'],['AI tools I use','ChatGPT, Codex, Claude']];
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
 new IntersectionObserver((e,o)=>{if(e[0].isIntersecting&&!ready){ready=true;o.disconnect();for(const s of slides)skeleton(s.querySelector('img'),s,s.closest('.cell')?'page tall':'page');[...work.querySelectorAll('.stage img')].reduce((q,i)=>q.then(()=>{i.loading='eager';return i.decode().catch(()=>{})}),Promise.resolve())}},{rootMargin:'900px'}).observe(work);
 const tints=[work,work.querySelector('.stage')].flatMap(box=>ids.map(k=>{const d=document.createElement('div');d.className='tint '+k;box.prepend(d);return d}));
 // Everything on the laptop and phone follows one number, "at": 0 is the start of the first project, 1.5 the middle of the second.
 // Long pages scroll inside the screens, then the next project follows from below, like one long page.
 // Fast by design: positions are measured once (not in every frame), and only transform and opacity change while scrolling.
 const EDGE=.15,find=s=>work.querySelector(s),lap=find('.lap'),lid=find('.lid'),dim=find('.lid>b'),shut=find('.shut'),cell=find('.cell'),order=find('.order'),shine=find('.glass>b'),sides=[...cell.querySelectorAll('i')]; // EDGE: how close to the next project the change begins
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),set=(e,k,v)=>{const w=e.was||(e.was={});if(w[k]!==v)e.style[k]=w[k]=v};
 const parts=slides.map(s=>({s,k:ids.indexOf(s.dataset.for),phone:!!s.closest('.cell'),page:s.querySelector('.tall'),more:0}));
 let at=-.6,want=0,idle=true,timer,last=0,big,near,far,opens,view,spots=[];
 const measure=()=>{view=innerHeight;[big,near,far,opens]=wide.matches?[1.55,.5,80,.18]:[1.36,.15,44,-.3];
  spots=posts.map(p=>{const b=p.getBoundingClientRect();return {top:b.top+scrollY,h:b.height}});
  for(const p of parts)if(p.page)p.more=(1-p.s.clientHeight/p.page.offsetHeight)*100}; // how much of a long page is below the screen, in %
 const draw=()=>{
  const seam=Math.round(at),x=clamp((at-seam)/EDGE,-1,1),strip=clamp(Math.round((seam-.5+(x+Math.sin(x*Math.PI)/Math.PI*.6)/2)*1e4)/1e4,0,ids.length-1); // 1 = second project fills the screen
  for(const p of parts){const pos=p.k-(p.phone?Math.max(1,strip):Math.min(3,strip)),seen=Math.abs(pos)<1;
   set(p.s,'visibility',seen?'':'hidden');
   if(seen){set(p.s,'transform',`translateY(${(pos*100).toFixed(2)}%)`);
    if(p.page&&!still)set(p.page,'transform',`translateY(${(-clamp((at-p.k-.4)/(.6-EDGE),0,1)*p.more).toFixed(2)}%)`)}}
  const rise=(1-Math.cos(clamp((at-1+EDGE)/.55,0,1)*Math.PI))/2,end=clamp(strip-3,0,1); // rise: the phone comes up from the bottom to the laptop. end: it moves to the middle for the last project
  // The laptop is closed at first and opens at the first project. After the last website it closes again, and the phone takes the middle
  const ease=v=>(1-Math.cos(clamp(v,0,1)*Math.PI))/2,fold=still?0:Math.max(ease((at-ids.length+1.42)/.28),1-ease((at-opens)/.3));
  set(lid,'transform',fold?`perspective(1700px) rotateX(${(fold*-89.6).toFixed(2)}deg)`:'none');set(lid,'opacity',fold<.995?'1':'.01'); // almost invisible instead of hidden, so the browser keeps the picture ready
  set(dim,'opacity',(fold*.75).toFixed(3));
  set(shut,'opacity',clamp(fold*8-7,0,1).toFixed(3));
  set(lap,'opacity',clamp(1-end*1.7,0,1).toFixed(3));set(order,'opacity',end.toFixed(3));set(order,'translate',((1-end)*30).toFixed(2)+'% 0');
  set(cell,'visibility',rise?'':'hidden');if(!rise)return;
  set(cell,'translate',`${(end*-215).toFixed(2)}% ${((1-rise)*far).toFixed(3)}svh`);set(cell,'scale',(1+end*(big-1)+(1-rise)*near).toFixed(4));
  // It arrives tilted, like a phone in a hand, and turns to face the visitor. It also turns a little each time the project changes
  const tilt=still?0:1-rise,swing=still||at<1.5?0:Math.sin((strip-Math.floor(strip))*Math.PI),turn=46*tilt+20*swing,edge=turn/46;
  set(cell,'transform',`perspective(1100px) rotateX(${(26*tilt).toFixed(2)}deg) rotateY(${(-turn).toFixed(2)}deg) rotateZ(${(11*tilt+2*swing).toFixed(2)}deg)`);
  sides.forEach((d,i)=>{set(d,'visibility',edge>.005?'inherit':'hidden');set(d,'transform',`translateX(${(edge*(9-3*i)).toFixed(2)}px)`)});
  set(shine,'opacity',Math.min(1,edge*3).toFixed(3));set(shine,'transform',`translateX(${((edge-.5)*160).toFixed(2)}%)`)};
 const update=now=>{queued=false;
  const y=scrollY,line=y+view*(wide.matches?.5:.72),end=spots.at(-1);
  if(spots[0].top>y+view*1.5||end.top+end.h<y-view){last=0;return}
  let n=spots.findIndex(b=>b.top+b.h>line);if(n<0)n=posts.length-1;
  if(n!=on){on=n;work.dataset.on=ids[n];for(const d of tints)d.classList.toggle('on',d.classList[1]==ids[n]);
   [...dots.children].forEach((d,i)=>i==n?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current'))}
  want=n+clamp((line-spots[n].top)/spots[n].h,n?0:-.6,.9999);
  const seam=Math.round(want);if((idle||still)&&seam>0&&seam<ids.length&&Math.abs(want-seam)<EDGE)want=seam+(n<seam?-EDGE:EDGE); // never rest between two projects
  const dt=last?Math.min(now-last,50):16;last=now;
  if(still)at=want;else{at=clamp(at,want-1,want+1);at+=(want-at)*(1-Math.exp(-dt/85))} // follows softly, so mouse wheel steps feel smooth
  if(Math.abs(want-at)<.0004){at=want;last=0}else ask();
  draw()};
 const ask=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};
 addEventListener('scroll',()=>{idle=false;clearTimeout(timer);timer=setTimeout(()=>{idle=true;ask()},180);ask()},{passive:true});
 const fit=()=>{measure();draw();ask()};addEventListener('resize',fit);new ResizeObserver(fit).observe(document.body);measure();draw();dots.firstElementChild.setAttribute('aria-current','true');ask();
}

// Experience: the cards pile up (CSS keeps each one in place). Here each card plays its work while it is on the screen. The pictures jump to that project.
{
 const path=document.querySelector('.path'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=v=>Math.min(1,Math.max(0,v));
 const jobs=[...path.children].map(li=>{const card=li.firstElementChild,flow=card.querySelector('.flow'),fill=flow&&flow.appendChild(document.createElement('i'));if(fill)fill.className='fill';
  return {li,card,fill,rows:flow?[...flow.querySelectorAll('li')]:[],pics:[...card.querySelectorAll('.made-here button')],alert:card.querySelector('.alert'),lens:card.querySelector('.lens'),stairs:[...card.querySelectorAll('.stair')],cap:card.querySelector('.cap')}});
 if(!calm){
  path.classList.add('live');
  let top,end,view,gap,at=0,last=0,queued=false,first=true;const old=new Map();
  const move=(e,v)=>{if(old.get(e)!==v){old.set(e,v);e.style.transform=v}},on=new Map(),turn=(e,v)=>{if(on.get(e)!==v){on.set(e,v);e.classList.toggle('on',v)}};
  const soft=v=>1-Math.pow(1-clamp(v),3);
  // All sizes are read here, never while scrolling
  const measure=()=>{view=innerHeight;path.style.removeProperty('--tall');for(const j of jobs)j.card.style.minHeight='0';
   const bar=innerWidth>680?88:78,tall=Math.max(...jobs.map(j=>j.card.offsetHeight),Math.min(view-bar-20,680));for(const j of jobs)j.card.style.minHeight='';
   path.style.setProperty('--tall',tall+'px');gap=view*.45;const b=path.getBoundingClientRect();top=b.top+scrollY;end=top+b.height;
   jobs.forEach((j,i)=>{j.stop=Math.min(bar,view-tall-14);j.li.style.setProperty('--stop',j.stop+'px');j.from=top+i*(tall+gap)-j.stop; // the scroll position where this card stops
    if(j.lens){const f=j.lens.parentNode;j.w=f.offsetWidth;j.h=f.offsetHeight;j.d=Math.round(Math.min(j.h*.56,190));j.lens.style.setProperty('--d',j.d+'px');const g=j.lens.firstElementChild.style;g.width=j.w*1.8+'px';g.height=j.h*1.8+'px'}})};
  const draw=()=>jobs.forEach((j,i)=>{
   const come=clamp((at-j.from+view-j.stop)/(view-j.stop)),next=jobs[i+1],over=next?clamp((at-next.from+view-next.stop)/(view-next.stop)):0,play=clamp((at-j.from+view*.42)/(view*.42+gap*.72));
   const state=come+'/'+over+'/'+play;if(state===j.state)return;j.state=state; // nothing changed on this card, so it needs no work
   const under=over>=1;if(under!==j.under){j.under=under;j.card.style.opacity=under?'0':''} // fully covered, so the browser can skip it
   move(j.card,i&&come<1?`rotate(${((1-come)*4).toFixed(2)}deg)`:over?`scale(${(1-over*.07).toFixed(4)})`:'none');
   if(j.fill)move(j.fill,`scaleY(${play.toFixed(4)})`);
   j.rows.forEach((r,n)=>turn(r,play>=(n+.35)/j.rows.length));
   j.pics.forEach((b,n)=>{const v=1-soft(play*2.4-n*.25);move(b,v?`translateY(${(v*90).toFixed(1)}px) rotate(${(v*(n%2?7:-6)).toFixed(2)}deg)`:'none')});
   if(j.alert)turn(j.alert,play>=(j.lens?.93:.72));
   if(j.lens){const x=j.w*(.78-.32*play),y=j.h*(.26+.5*play+.12*Math.sin(play*9.42)),r=j.d/2;move(j.lens,`translate(${(x-r).toFixed(1)}px,${(y-r).toFixed(1)}px)`);move(j.lens.firstElementChild,`translate(${(r-5-x*1.8).toFixed(1)}px,${(r-5-y*1.8).toFixed(1)}px)`)}
   j.stairs.forEach((s,n)=>{const v=1-soft(play*1.7-n*.45);move(s,v?`translateY(${(v*(n?180:120)).toFixed(1)}px)`:'none')});
   if(j.cap)turn(j.cap,play>.8)});
  const update=now=>{queued=false;const y=scrollY;if(y+view*1.2<top||y>end+view*.2){at=y;last=0;if(!first)return}
   const dt=last?Math.min(now-last,50):16;last=now;at=first?y:at+(y-at)*(1-Math.exp(-dt/85));first=false;if(Math.abs(y-at)<.4){at=y;last=0}else ask();draw()};
  const ask=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};
  const fit=()=>{measure();for(const j of jobs)j.state='';ask()};
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',fit);new ResizeObserver(fit).observe(document.body);measure();draw();
  // With the keyboard, a card that is under another card comes back
  path.addEventListener('focusin',e=>{const j=jobs.find(j=>j.li.contains(e.target));if(j&&e.target.matches(':focus-visible')&&(scrollY<j.from-20||scrollY>j.from+gap))scrollTo({top:j.from+gap*.8,behavior:'auto'})});
 }
 path.onclick=e=>{const b=e.target.closest('[data-go]');if(b)document.querySelector('.post.'+b.dataset.go).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:innerWidth>960?'center':'start'})};
}

// Contact: "Let's work" and "together" come from two sides and meet while scrolling, then the ways to contact rise
if(matchMedia('(prefers-reduced-motion:no-preference)').matches){
 const box=$('contact'),[left,right]=box.querySelectorAll('h2 span'),rows=[...box.querySelectorAll('.lead,.mail,.acts')];let top,len,view,at=0,want=0,last=0,queued=false,near=false;
 for(const e of [left,right,...rows])e.style.willChange='transform,opacity';
 const part=(from,to)=>{const v=Math.min(1,Math.max(0,(at-from)/(to-from)));return 1-Math.pow(1-v,3)};
 const draw=()=>{const m=1-part(.12,.72);left.style.transform=`translateX(${(-60*m).toFixed(2)}vw)`;right.style.transform=`translateX(${(60*m).toFixed(2)}vw)`;
  rows.forEach((e,i)=>{const v=part(.42+i*.09,.72+i*.09);e.style.opacity=v.toFixed(3);e.style.transform=`translateY(${((1-v)*70).toFixed(1)}px)`})};
 const update=now=>{queued=false;if(!near)return;want=Math.min(1,Math.max(0,(scrollY+view-top)/len));const dt=last?Math.min(now-last,50):16;last=now;
  at+=(want-at)*(1-Math.exp(-dt/85));if(Math.abs(want-at)<.0005){at=want;last=0}else ask();draw()};
 const ask=()=>{if(!queued){queued=true;requestAnimationFrame(update)}};
 const fit=()=>{const b=box.getBoundingClientRect();top=b.top+scrollY;view=innerHeight;len=Math.min(b.height,view)*.97;ask()}; // it is always finished at the end of the page
 new IntersectionObserver(([e])=>{near=e.isIntersecting;ask()},{rootMargin:'100px'}).observe(box);
 box.addEventListener('focusin',()=>{at=want=1;draw()});
 addEventListener('scroll',ask,{passive:true});addEventListener('resize',fit);new ResizeObserver(fit).observe(document.body);fit();draw();
}

$('copy').onclick=async e=>{try{await navigator.clipboard.writeText('hengchanboth88@gmail.com');e.target.textContent='Copied'}catch{e.target.textContent='Select the address above'}};
}
