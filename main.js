{
const $=i=>document.getElementById(i);

// Your apps and websites. Change a url here to update what opens. Use web:false for a phone app.
const apps=[
 {id:'fashion',name:'Fashion shop app',url:'apps/fashion/index.html',web:false,text:'A mobile shop with sign-up, cart, checkout and order tracking. Made with Flutter, with a Node.js API and a Next.js admin dashboard built alongside.',code:'https://github.com/both88-hub/fashion_app_frontend'},
 {id:'eco',name:'Eco Shop',url:'apps/eco/index.html',web:true,text:'A web store with categories, product details and a working cart. Made with Flutter.'},
 {id:'economics',name:'Economics Pocket',url:'apps/economics/index.html',web:false,text:'A study app with topics and a glossary. Made with Flutter.'},
 {id:'website',name:'My first portfolio',url:'https://both88-hub.github.io/hengchanboth.portfolio.cv/',web:true,text:'My earlier website, live on GitHub Pages.',code:'https://github.com/both88-hub/hengchanboth.portfolio.cv'}
];
$('grid').innerHTML=apps.map(a=>`<div class="app" id="${a.id}"><h3>${a.name}</h3><p>${a.text}</p><div class="links"><button type="button" class="btn small" data-id="${a.id}" aria-label="Open ${a.name}">${a.id=='website'?'Open site':'Open app'}</button>${a.code?`<a href="${a.code}">Code</a>`:''}</div><img class="${a.web?'web':'ph'}" src="shots/${a.id}.jpg" alt="Screenshot of ${a.name}"></div>`).join('');
const dlg=$('dlg');
const show=a=>{dlg.className=a.web?'':'tall';$('dname').textContent=a.name;$('full').href=a.url;$('view').innerHTML=`<iframe title="${a.name}" src="${a.url}"></iframe>`;dlg.showModal()};
$('grid').onclick=e=>{const b=e.target.closest('button');if(b)show(apps.find(x=>x.id==b.dataset.id))};
$('opentrip').onclick=()=>show({name:'CasTrip',url:'https://castrip-nine.vercel.app/',web:true});
$('close').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target==dlg)dlg.close()};dlg.onclose=()=>{$('view').textContent=''};

const skills=[['Frontend','React, Next.js, JavaScript, TypeScript, HTML, CSS, Tailwind'],['Mobile','Flutter, Dart'],['Backend','Node.js, NestJS, Express, PHP, Python, REST APIs'],['Database','PostgreSQL, MySQL, MongoDB, Prisma, Supabase, Neon, Firebase'],['AI and bots','Telegram Bot and Mini App, LLM fine-tuning, AI agents'],['Cloud','AWS, DigitalOcean, OVHcloud, Render, Vercel, Docker'],['Tools','Git, GitHub, GitLab, Postman, Jira'],['Languages','Khmer (native), English (intermediate), Chinese (basic)']];
$('list').innerHTML=skills.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');

// Training Booking System website. Change false to true when the site works again.
const bookingLive=false;
if(bookingLive)$('booking').innerHTML='<a class="btn small" href="https://sg-youth-ambassador-booking.vercel.app" target="_blank" rel="noopener">Visit website</a>';

// Poster: the screenshots move a little with the mouse
if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){const p=$('poster'),s=[...p.querySelectorAll('.shot')];
 p.onpointermove=e=>{const x=e.clientX/innerWidth-.5;s.forEach(i=>i.style.translate=`${x*i.dataset.d}px 0`)};p.onpointerleave=()=>s.forEach(i=>i.style.translate='')}

// Booking bot demo
const chat=$('chat');let on=false;const busy=[1,5,8];
const cal=()=>{$('days').innerHTML=['Mon','Tue','Wed','Thu','Fri'].map(d=>`<span>${d}</span>`).join('')+[...Array(10)].map((_,n)=>n==3?`<i class="slot ${on?'on':''}">${on?'Dara':'9:00'}</i>`:`<i class="${busy.includes(n)?'busy':''}"></i>`).join('');$('key').textContent=on?'Thursday 9:00 is booked.':'Thursday 9:00 is free.'};
const say=(t,you)=>{const m=document.createElement('div');m.className='msg'+(you?' you':'');m.textContent=t;chat.append(m)};
const ask=(...k)=>{const d=document.createElement('div');d.className='keys';k.forEach(([t,f])=>{const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=t;b.onclick=()=>{d.remove();say(t,1);f()};d.append(b)});chat.append(d);chat.scrollTop=1e6};
const start=()=>{chat.textContent='';on=false;cal();say('New booking from Dara: team training, Thursday at 9:00.');ask(['Accept',yes],['Reject',no])};
const yes=()=>{on=true;cal();say('Booked. Thursday 9:00 is now closed to others.');ask(['Book it again',twice],['Start over',start])};
const twice=()=>{say('Sorry, Thursday 9:00 is already taken.');ask(['Start over',start])};
const no=()=>{say('Rejected. Thursday 9:00 stays free.');ask(['Start over',start])};
start();
$('copy').onclick=async e=>{try{await navigator.clipboard.writeText('hengchanboth88@gmail.com');e.target.textContent='Copied'}catch{e.target.textContent='Select the address above'}};
}
