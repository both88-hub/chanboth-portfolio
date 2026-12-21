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

// Poster: the screenshots move a little with the mouse
if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){const p=$('poster'),s=[...p.querySelectorAll('.shot')];
 p.onpointermove=e=>{const x=e.clientX/innerWidth-.5;s.forEach(i=>i.style.translate=`${x*i.dataset.d}px 0`)};p.onpointerleave=()=>s.forEach(i=>i.style.translate='')}

$('copy').onclick=async e=>{try{await navigator.clipboard.writeText('hengchanboth88@gmail.com');e.target.textContent='Copied'}catch{e.target.textContent='Select the address above'}};
}
