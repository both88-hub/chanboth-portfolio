// ChanBot: the small robot in the corner. It runs fully in the browser (no server, no AI cost).
// It reads the projects and skills from this page, so its answers follow any change you make in index.html or main.js.
(() => {
'use strict';
const EMAIL = 'hengchanboth88@gmail.com';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);

/* ---------- What the robot knows, read from the page ---------- */
const projects = [...document.querySelectorAll('.post')].map(n => ({
  node: n,
  name: n.querySelector('h3').textContent,
  made: n.querySelector('.made')?.textContent || '', // who the project was made for
  about: n.querySelector('.txt>p:not(.made)').textContent,
  tech: n.querySelector('.tech').textContent.split(', '),
  link: n.querySelector('a.btn[href^="http"]'),
  open: n.querySelector('button.btn')
}));
const project = s => projects.find(p => p.node.classList.contains(s));
const groups = [...document.querySelectorAll('#list>div')].map(d => [d.querySelector('dt').textContent, d.querySelector('dd').textContent.split(', ')]);
const spoken = (groups.find(g => g[0] == 'Languages') || [, []])[1];
const known = [...new Set([...groups.filter(g => g[0] != 'Languages').flatMap(g => g[1]), ...projects.flatMap(p => p.tech)])];

// Other ways people write a skill. Skills that are also normal English words only match in their technical form.
const alias = {
  'JavaScript': 'javascript|js|es6', 'TypeScript': 'typescript|ts', 'HTML': 'html5?', 'CSS': 'css3?', 'Node.js': 'node\\.?js|node', 'Next.js': 'next\\.?js',
  'React': 'react(?:\\.?js)?', 'NestJS': 'nest\\.?js', 'Express': 'express\\.?js', 'REST APIs': 'rest(?:ful)? ?apis?|restful', 'PostgreSQL': 'postgres(?:ql)?',
  'MongoDB': 'mongo(?:db)?', 'Tailwind': 'tailwind(?: ?css)?', 'Three.js': 'three\\.?js', 'Telegram Bot and Mini App': 'telegram', 'Telegram Bot': 'telegram bots?',
  'Telegram Mini App': 'telegram mini apps?', 'LLM fine-tuning': 'llms?|fine-?tuning', 'AI agents': 'ai agents?|ai', 'AWS': 'aws|amazon web services',
  'DigitalOcean': 'digital ?ocean', 'OVHcloud': 'ovh(?:cloud)?', 'Render': 'render\\.com'
};
const others = {
  'React Native': 'react native', 'Vue': 'vue(?:\\.?js)?', 'Angular': 'angular', 'Svelte': 'svelte', 'Java': 'java', 'Kotlin': 'kotlin', 'Swift': 'swift', 'C#': 'c#',
  '.NET': '\\.net', 'C++': 'c\\+\\+', 'Go': 'golang', 'Rust': 'rust', 'Ruby': 'ruby(?: on rails)?', 'Laravel': 'laravel', 'Django': 'django', 'Spring Boot': 'spring boot',
  'GraphQL': 'graphql', 'Redis': 'redis', 'Kubernetes': 'kubernetes|k8s', 'Azure': 'azure', 'Google Cloud': 'gcp|google cloud', 'Figma': 'figma', 'WordPress': 'wordpress',
  'Linux': 'linux', 'CI/CD': 'ci/cd', 'Terraform': 'terraform', 'Oracle': 'oracle', 'SQL Server': 'sql server'
};
const esc = s => s.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const terms = [...known.map(k => [k, alias[k] || esc(k), true]), ...Object.entries(others).map(([k, v]) => [k, v, false])]
  .sort((a, b) => (b[0] == 'React Native') - (a[0] == 'React Native') || b[1].length - a[1].length);

// Finds every skill named in a text
const findSkills = text => {
  let t = ' ' + text.toLowerCase() + ' ';
  const yes = [], no = [];
  for (const [name, re, have] of terms) {
    const r = new RegExp('(^|[^a-z0-9+#.])(?:' + re + ')(?![a-z0-9+#]|\\.[a-z])', 'g');
    const left = t.replace(r, '$1 ');
    if (left != t) { (have ? yes : no).push(name.startsWith('Telegram') ? 'Telegram bots' : name); t = left; }
  }
  if (/[^a-z]sql[^a-z]/.test(t)) yes.push('SQL');
  return { yes: [...new Set(yes)], no };
};

/* ---------- The robot drawing ---------- */
// Each copy needs its own colour names (n), because a hidden drawing cannot share its colours.
const art = n => `<svg viewBox="0 0 160 196" aria-hidden="true"><defs>
<linearGradient id="b-sh${n}" x1=".2" y1="0" x2=".7" y2="1"><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#c3cbf3"/></linearGradient>
<linearGradient id="b-su${n}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#4a56b8"/><stop offset="1" stop-color="#252c6b"/></linearGradient>
<linearGradient id="b-vi${n}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2b3158"/><stop offset="1" stop-color="#11142b"/></linearGradient>
<linearGradient id="b-co${n}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffa27c"/><stop offset="1" stop-color="#f26b4a"/></linearGradient></defs>
<ellipse class="b-shade" cx="80" cy="190" rx="38" ry="5"/>
<g class="b-all">
<g fill="url(#b-sh${n})"><rect x="50" y="168" width="27" height="19" rx="9.5"/><rect x="83" y="168" width="27" height="19" rx="9.5"/></g>
<g class="b-arm l"><path d="M50 132Q34 138 31 151" stroke="url(#b-su${n})"/><circle cx="30" cy="157" r="10" fill="url(#b-sh${n})"/></g>
<path d="M80 108C106 108 118 126 118 148C118 168 104 178 80 178C56 178 42 168 42 148C42 126 54 108 80 108Z" fill="url(#b-su${n})"/>
<path d="M60 112L80 154L100 112Z" fill="#fff"/><path d="M75 124h10l-2 6 4 14-7 8-7-8 4-14z" fill="#11142b"/>
<path d="M60 113L80 156L100 113" fill="none" stroke="#8f9be8" stroke-width="3" stroke-linejoin="round"/><circle cx="80" cy="166" r="2.6" fill="#ffa27c"/>
<g class="b-head"><path d="M80 27Q80 19 84 14" fill="none" stroke="#aeb8ea" stroke-width="5" stroke-linecap="round"/><circle class="b-ball" cx="86" cy="10" r="8" fill="url(#b-co${n})"/><circle cx="83.5" cy="7.5" r="2.3" fill="#fff" opacity=".8"/>
<rect x="3" y="56" width="22" height="38" rx="11" fill="url(#b-co${n})"/><rect x="135" y="56" width="22" height="38" rx="11" fill="url(#b-co${n})"/>
<rect x="12" y="24" width="136" height="102" rx="49" fill="url(#b-sh${n})"/>
<rect x="25" y="40" width="110" height="72" rx="35" fill="url(#b-vi${n})"/><path d="M38 64Q42 49 60 47" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".2"/>
<g class="b-cheek"><ellipse cx="43" cy="91" rx="8" ry="5"/><ellipse cx="117" cy="91" rx="8" ry="5"/></g>
<g class="b-look"><g class="b-eyes"><ellipse cx="59" cy="75" rx="10.5" ry="13.5"/><ellipse cx="101" cy="75" rx="10.5" ry="13.5"/><g fill="#fff"><circle cx="55.5" cy="69.5" r="4"/><circle cx="97.5" cy="69.5" r="4"/><circle cx="63" cy="81" r="2"/><circle cx="105" cy="81" r="2"/></g></g>
<path class="b-smile-eyes" d="M48 79q11-16 22 0M90 79q11-16 22 0"/><path class="b-dizzy" d="M51 67l16 16m0-16l-16 16M93 67l16 16m0-16l-16 16"/>
<path class="b-mouth" d="M73 91q7 7 14 0"/><path class="b-grin" d="M70 89h20q-1 12-10 12t-10-12z"/><ellipse class="b-wow" cx="80" cy="95" rx="5" ry="6"/></g></g>
<g class="b-arm r"><path d="M109 136Q128 140 138 128" stroke="url(#b-su${n})"/><circle cx="144" cy="121" r="10.5" fill="url(#b-sh${n})"/></g></g></svg>`;

const root = el('div');
root.id = 'bot';
root.innerHTML = `<div class="b-bubble" role="status" hidden><p></p><div class="b-row"></div></div>
<button class="b-launch" type="button" aria-label="Open ChanBot, the portfolio robot" aria-expanded="false">${art(1)}</button>
<section class="b-panel" role="dialog" aria-label="ChanBot" hidden>
<div class="b-top"><button class="b-pet" type="button" aria-label="Tap the robot">${art(2)}</button><div><b>ChanBot</b><p>Ask me about Chanboth</p></div>
<button class="b-voice" type="button" aria-label="Voice" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4z"/><path class="b-waves" d="M15.5 9.5q2 2.5 0 5M18 7q4 5 0 10"/><path class="b-mute" d="M16 9.5l5 5m0-5l-5 5"/></svg></button>
<button class="b-close" type="button" aria-label="Close ChanBot"><svg viewBox="0 0 24 24" width="22" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></button></div>
<div class="b-log" role="log" aria-live="polite" tabindex="0" aria-label="Chat"></div>
<div class="b-row b-quick"></div>
<form><textarea rows="1" maxlength="8000" aria-label="Your question" placeholder="Ask, or paste a job ad"></textarea><button class="btn small">Send</button></form></section>`;
document.body.append(root);
const q = s => root.querySelector(s);
const launch = q('.b-launch'), panel = q('.b-panel'), log = q('.b-log'), bubble = q('.b-bubble'), input = q('textarea');

/* ---------- Feelings, and eyes that follow the visitor ---------- */
let robot = null; // the 3D body, once it has loaded
const flat = { love: 'happy', excited: 'happy', dance: 'happy', cool: 'happy', wink: 'happy', sad: 'wow', sleep: 'think' }; // for the flat drawing
let moodTimer, asleep = false;
const mood = (m, ms = 1600) => {
  clearTimeout(moodTimer);
  asleep = m == 'sleep';
  root.dataset.mood = flat[m] ?? m;
  robot?.feel(m);
  if (m != 'sleep') moodTimer = setTimeout(() => { root.dataset.mood = ''; robot?.feel(''); }, ms);
};
const looks = [...root.querySelectorAll('.b-look')];
const look = (x, y) => {
  if (robot) {
    const r = robot.canvas.getBoundingClientRect(), side = v => Math.max(-1, Math.min(1, v));
    return robot.look(side((x - r.left - r.width / 2) / (innerWidth * .4)), side((y - r.top - r.height * .4) / (innerHeight * .4)));
  }
  looks.forEach(g => {
    const r = g.ownerSVGElement.getBoundingClientRect();
    if (!r.width) return;
    const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height * .42), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160);
    g.style.transform = `translate(${dx / d * k * 8}px,${dy / d * k * 6}px)`;
  });
};
// The robot falls asleep when nobody moves for a while, and wakes up surprised
let napTimer;
const active = () => { clearTimeout(napTimer); if (asleep) mood('wow', 900); napTimer = setTimeout(() => mood('sleep'), 45000); };
let frame, scrolled = scrollY;
addEventListener('pointermove', e => { active(); cancelAnimationFrame(frame); frame = requestAnimationFrame(() => look(e.clientX, e.clientY)); }, { passive: true });
addEventListener('pointerdown', e => { active(); look(e.clientX, e.clientY); }, { passive: true });
addEventListener('keydown', active);
addEventListener('scroll', () => { active(); robot?.busy(); if (robot && matchMedia('(hover:none)').matches) robot.look(-.5, scrollY > scrolled ? .7 : -.7); scrolled = scrollY; }, { passive: true });
active();
let pets = 0, petTimer;
q('.b-pet').onclick = () => {
  pets++;
  clearTimeout(petTimer);
  petTimer = setTimeout(() => pets = 0, 2500);
  if (pets == 6) { pets = 0; mood('dizzy', 3200); say(['Whoa, everything is spinning!']); }
  else mood(['happy', 'wow', 'love', 'wink', 'excited'][pets - 1], 1500);
};

/* ---------- The 3D body: loads after the page, and moves between the corner and the chat window ---------- */
const place = () => {
  if (!robot) return;
  const box = panel.hidden ? launch : q('.b-pet');
  if (robot.canvas.parentNode != box) box.append(robot.canvas);
  const w = robot.canvas.clientWidth, h = robot.canvas.clientHeight;
  if (w && h) robot.size(w, h);
};
const load3D = async () => {
  try {
    const { build } = await import('./robot3d.js');
    robot = build(calm);
    root.classList.add('is3d');
    place();
    robot.start();
    addEventListener('resize', place);
    const dialog = document.getElementById('dlg');
    new MutationObserver(() => robot.show(!dialog.open)).observe(dialog, { attributeFilter: ['open'] });
  } catch { robot = null; root.classList.remove('is3d'); } // no 3D on this device: keep the drawing
};
const later = window.requestIdleCallback || (f => setTimeout(f, 300));
document.readyState == 'complete' ? later(load3D) : addEventListener('load', () => later(load3D));

/* ---------- Voice ---------- */
let voice = false, wantVoice = true; // the voice starts when the visitor opens the chat, until they turn it off
const voiceButton = q('.b-voice');
if (!window.speechSynthesis) voiceButton.hidden = true;
// Picks the most human English voice on this device
const bestVoice = () => {
  const score = v => (/natural|neural/i.test(v.name) ? 60 : 0) + (/siri|premium/i.test(v.name) ? 50 : 0) + (/enhanced/i.test(v.name) ? 40 : 0) + (/^google/i.test(v.name) ? 30 : 0)
    + (/samantha|\b(ava|aria|jenny|allison|zoe)\b/i.test(v.name) ? 10 : 0) + (/en[-_]US/i.test(v.lang) ? 5 : 0) + (v.default ? 1 : 0)
    - (/albert|bad news|bahh|bells|boing|bubbles|cellos|fred|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|eloquence|espeak|compact/i.test(v.name) ? 80 : 0);
  return speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)).sort((a, b) => score(b) - score(a))[0];
};
window.speechSynthesis?.getVoices(); // some browsers only start loading their voices when asked
let speech; // kept here, or some browsers forget to say when the talking ends
const speakAloud = text => {
  if (!voice) return robot?.talk(Math.min(2600, 500 + text.length * 22));
  speechSynthesis.cancel();
  const voiceNow = bestVoice();
  // One sentence at a time: some browsers stop in the middle of a long text
  speech = text.replace(/([.!?])\s+/g, '$1\n').split('\n').map((line, i, all) => {
    const u = new SpeechSynthesisUtterance(line);
    u.voice = voiceNow || null;
    u.lang = voiceNow?.lang || 'en-US'; u.pitch = 1.06; u.rate = 1;
    u.onstart = () => robot?.talk(60000);
    u.onend = u.onerror = () => { if (i == all.length - 1) robot?.talk(0); };
    return u;
  });
  speech.forEach(u => speechSynthesis.speak(u));
};
const setVoice = on => {
  voice = on;
  voiceButton.setAttribute('aria-pressed', on);
  voiceButton.title = on ? 'Turn voice off' : 'Turn voice on';
  if (!on) { speechSynthesis.cancel(); robot?.talk(0); }
};
voiceButton.onclick = () => { setVoice(wantVoice = !voice); if (voice) { mood('happy'); say(['Voice on. Now you can hear me!']); } };

/* ---------- Speech bubble ---------- */
const chip = (text, fn) => { const b = el('button', 'b-chip', text); b.type = 'button'; b.onclick = () => fn(); return b; };
let bubbleTimer;
const hush = () => { clearTimeout(bubbleTimer); bubble.hidden = true; };
const speak = (text, buttons = [], ms = 7000) => {
  if (!panel.hidden) return;
  clearTimeout(bubbleTimer);
  bubble.querySelector('p').textContent = text;
  const row = bubble.querySelector('.b-row');
  row.replaceChildren(...buttons.map(([t, f]) => chip(t, f)));
  row.hidden = !buttons.length;
  bubble.classList.remove('side');
  bubble.hidden = false;
  if (ms) bubbleTimer = setTimeout(hush, ms);
};

/* ---------- Guided tour ---------- */
let step = -1;
const go = n => n.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
const visit = n => { if (innerWidth < 681) closeChat(false); go(n); };
const endTour = () => { step = -1; hush(); };
const tour = i => {
  closeChat(false);
  step = i;
  const p = projects[i];
  if (!p) {
    step = -1;
    go(document.getElementById('contact'));
    mood('happy', 3000);
    return speak('That was the tour. If you like the work, say hello to Chanboth here.', [['Copy email', copy], ['Ask me more', openChat]], 12000);
  }
  go(p.node);
  mood('happy');
  if (innerWidth < 681) { // phones: a small strip, so the project text stays readable
    speak(`${i + 1} of ${projects.length}`, [[i < projects.length - 1 ? 'Next' : 'Finish', () => tour(i + 1)], ['Stop', endTour]], 0);
    return bubble.classList.add('side');
  }
  speak(`${i + 1} of ${projects.length}: ${p.name}. ${p.made ? p.made + '. ' : ''}Built with ${list(p.tech.slice(0, 3))}.`,
    [[i < projects.length - 1 ? 'Next' : 'Finish', () => tour(i + 1)], ...(p.open ? [[p.open.textContent, () => p.open.click()]] : []), ['Stop', endTour]], 0);
};
const copy = async () => {
  let t = 'Email copied: ' + EMAIL;
  try { await navigator.clipboard.writeText(EMAIL); } catch { t = 'The address is ' + EMAIL; }
  mood('happy');
  panel.hidden ? speak(t) : say([t]);
};

/* ---------- Chat ---------- */
const add = n => { log.append(n); log.scrollTop = log.scrollHeight; return n; };
let queue = Promise.resolve();
const say = (lines, buttons = []) => queue = queue.then(async () => {
  const dots = add(el('div', 'b-msg b-dots'));
  dots.innerHTML = '<i></i><i></i><i></i>';
  dots.setAttribute('aria-hidden', 'true');
  await new Promise(r => setTimeout(r, calm ? 80 : 480));
  dots.remove();
  const m = el('div', 'b-msg');
  lines.forEach(l => m.append(typeof l == 'string' ? el('p', '', l) : l));
  if (buttons.length) { const r = el('div', 'b-row'); r.append(...buttons.map(([t, f]) => chip(t, f))); m.append(r); }
  add(m);
  speakAloud(lines.filter(l => typeof l == 'string').join(' '));
});
const ask = text => { add(el('div', 'b-msg mine', text.length > 300 ? text.slice(0, 300) + '…' : text)); mood('think', 700); answer(text); };
q('.b-quick').append(chip('Take a tour', () => tour(0)), chip('Check a job match', () => ask('Check a job match')),
  chip('Emotions', () => ask('Show me your emotions')), chip('Play a game', () => ask('Play a game')));

let met = false;
function openChat() {
  hush();
  step = -1;
  panel.hidden = false;
  launch.hidden = true;
  root.classList.add('on');
  place();
  launch.setAttribute('aria-expanded', 'true');
  mood('happy', 1800);
  if (window.speechSynthesis) {
    setVoice(wantVoice);
    if (voice) speechSynthesis.speak(new SpeechSynthesisUtterance('')); // iPhones only allow a voice that starts inside the click
  }
  if (met) speakAloud('Welcome back!');
  else {
    met = true;
    say(["Hi, I'm ChanBot! I know Chanboth's projects, skills and experience.", 'HR tip: paste a job ad here and I will compare it with the skills on this page.']);
  }
  (matchMedia('(hover:hover)').matches ? input : q('.b-close')).focus();
}
function closeChat(back = true) {
  if (panel.hidden) return;
  panel.hidden = true;
  launch.hidden = false;
  root.classList.remove('on');
  setVoice(false);
  place();
  launch.setAttribute('aria-expanded', 'false');
  if (back) launch.focus();
}
launch.onclick = () => openChat();
q('.b-close').onclick = () => closeChat();
root.addEventListener('keydown', e => { if (e.key == 'Escape') panel.hidden ? endTour() : closeChat(); });
input.onkeydown = e => { if (e.key == 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); q('form').requestSubmit(); } };
q('form').onsubmit = e => { e.preventDefault(); const t = input.value.trim(); if (!t) return; input.value = ''; ask(t); };

/* ---------- The brain ---------- */
let topic = null; // the project we talked about last, so "open it" and "tell me more" work
const actions = p => [['Show me', () => visit(p.node)], ...(p.open ? [[p.open.textContent, () => p.open.click()]] : []), ...(p.link ? [[p.link.textContent == 'Code' ? 'See the code' : 'Visit website', () => p.link.click()]] : [])];
const tell = p => { topic = p; mood('wink', 1800); say([p.name + ': ' + p.about, ...(p.made ? [p.made + '.'] : []), 'Built with ' + list(p.tech) + '.'], actions(p)); };
const reach = [['Copy email', copy], ['Open Telegram', () => document.querySelector('#contact a[href*="t.me"]').click()]];

// Small spelling mistakes are corrected before the robot reads the question
const vocab = 'projects project skills skill experience education university contact email telegram website websites fashion booking castrip academy resume salary available languages hello thanks portfolio developer database frontend backend mobile'.split(' ');
const near = (a, b) => {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] == b[i]) i++;
  return a.slice(i + 1) == b.slice(i + 1) || a.slice(i) == b.slice(i + 1) || a.slice(i + 1) == b.slice(i) || (a[i] == b[i + 1] && a[i + 1] == b[i] && a.slice(i + 2) == b.slice(i + 2));
};
const fix = t => t.replace(/[a-z]{5,}/g, w => vocab.includes(w) ? w : vocab.find(v => near(w, v)) || w);
const names = [['lms', /academy|\blms\b|youth|learning platform/], ['bare', /\bbare\b|beauty/], ['trip', /cas ?trip|travel/], ['book', /booking/], ['fash', /fashion|\bshop(ping)? app|flutter app/]];
const jokes = ['Why do robots never panic? We have nerves of steel.', 'I told Chanboth I needed a break. Now I have a pause button.', 'My favourite snack? Microchips.'];

// Compares the skills in a job ad with the skills on this page
const match = text => {
  const { yes, no } = findSkills(text), total = yes.length + no.length;
  if (!total) return say(["I couldn't find any technical skills in that text. Try the requirements part of the job ad."]);
  mood(yes.length >= no.length * 2 ? 'excited' : yes.length >= no.length ? 'happy' : 'think', 2800);
  const bar = el('div', 'b-bar');
  bar.append(el('i'));
  bar.firstChild.style.width = yes.length / total * 100 + '%';
  say([`I found ${total} ${total == 1 ? 'skill' : 'skills'} in that text. ${yes.length} ${yes.length == 1 ? 'is' : 'are'} on this page.`, bar,
    ...(yes.length ? ['Match: ' + list(yes) + '.'] : []), ...(no.length ? ['Not listed here: ' + list(no) + '. Please ask Chanboth.'] : []),
    'I only compare skill names, so please look at the projects too.'], reach);
};

// name on the button, feeling, how long, words that ask for it, reply
const show = [
  ['Dance', 'dance', 6000, /\bdanc(e|ing)\b/, 'Watch this!'], ['Happy', 'happy', 3000, /be happy|smile/, 'I am always happy to meet someone new.'],
  ['Excited', 'excited', 3000, /excited|\bjump\b/, 'Yes! Let us go!'], ['Love', 'love', 3500, /love you|\bheart\b|\bhug\b/, 'Aww! I like you too.'],
  ['Surprised', 'wow', 2500, /surprised?/, 'Oh! I did not see that coming.'], ['Sad', 'sad', 4000, /be sad|\bcry\b/, 'Even robots have slow days.'],
  ['Cool', 'cool', 4000, /be cool|sunglasses/, 'Deal with it.'], ['Dizzy', 'dizzy', 3500, /dizzy/, 'Whoa…'], ['Sleepy', 'sleep', 0, /sleep|good night|tired/, 'Good night. Move your mouse to wake me up.']
];

function answer(raw) {
  const t = fix(raw.toLowerCase()), has = r => r.test(t), s = findSkills(raw), n = s.yes.length + s.no.length;
  if (raw.length > 140 || n >= 4) return match(raw);
  if (has(/are you|who (made|built|created) you|how (do|does) you|what are you|your name|how (were|was) you/)) {
    if (has(/how are you/)) return say(['All systems are green. How can I help?']);
    return say(["I'm ChanBot, a small robot written in JavaScript. I am not a big AI model. I look for skills and topics in your question and answer from this page."]);
  }
  if (has(/emotion|feeling|\bmoods?\b|\bfaces?\b|expression/)) { mood('excited', 2400); return say(['I have many feelings. Pick one!'], show.map(([t, m, ms]) => [t, () => mood(m, ms)])); }
  const feel = show.find(([, m, , r]) => has(r));
  if (feel) { mood(feel[1], feel[2]); return say([feel[4]]); }
  if (has(/\b(bad|stupid|ugly|hate|boring|useless|dumb)\b/)) { mood('sad', 3600); return say(['Oh, that makes me sad. Tell Chanboth what I should do better.'], reach); }
  if (has(/\bvoice\b|read (it )?aloud|say something|(speak|talk) to me/) && window.speechSynthesis) { setVoice(wantVoice = true); mood('happy'); return say(['Voice on. Now you can hear me! Tap the speaker button to turn it off.']); }
  if (has(/what time|time is it|clock/)) { mood('wink'); return say(['In Phnom Penh it is ' + new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Phnom_Penh' }) + ' now.']); }
  const sum = t.match(/^(?:what(?:'s| is)|calculate|how much is)?\s*(-?\d+(?:\.\d+)?)\s*([-+*x×/÷]|plus|minus|times|divided by)\s*(-?\d+(?:\.\d+)?)\s*[=?]*$/);
  if (sum) {
    const a = +sum[1], b = +sum[3], o = sum[2], v = /[+]|plus/.test(o) ? a + b : /^-$|minus/.test(o) ? a - b : /[*x×]|times/.test(o) ? a * b : a / b;
    mood(isFinite(v) ? 'cool' : 'dizzy', 2600);
    return say([isFinite(v) ? `${sum[1]} ${o} ${sum[3]} = ${+v.toFixed(6)}. Easy for a robot!` : 'Dividing by zero makes me dizzy!']);
  }
  if (has(/what can you do|your skills|help\b|can you (do|help)/)) return say(['I can give a tour, answer questions, compare a job ad, play tic-tac-toe, dance, show feelings, talk with a voice, do small sums and tell the time in Phnom Penh.'], [['Emotions', () => ask('Show me your emotions')], ['Dance', () => ask('Dance')], ['Take a tour', () => tour(0)]]);
  if (has(/job match|job ad|job description|compare|requirements/)) { input.focus(); return say(['Paste the job ad in the box below and press Send. I will find its skills and compare them with this page. The text stays in your browser.']); }
  if (has(/\b(games?|play|tic|bored|fun)\b/)) return game();
  if (has(/\btour\b|show me around|guide me/)) return say(['Follow me!']).then(() => setTimeout(() => tour(0), 500));
  const hit = names.find(([, r]) => r.test(t));
  if (hit) {
    const p = project(hit[0]);
    if (has(/^(please )?(open|run|launch|try)\b/) && p.open) { topic = p; say(['Opening ' + p.name + '.']); setTimeout(() => p.open.click(), 700); return; }
    return tell(p);
  }
  if (has(/project|\bapps?\b|made|built|build/) && has(/\b(school|university|student|study)\b/)) {
    const p = projects.find(p => /school/i.test(p.made));
    if (p) return tell(p);
  }
  if (has(/project|made|built|build|clients?\b/) && has(/\bfor\b|compan|clients?\b/)) return say(projects.filter(p => p.made).map(p => p.name + ': ' + p.made.charAt(0).toLowerCase() + p.made.slice(1) + '.'));
  if (topic && has(/\b(open|run|visit|try|see) (it|this|that)\b/)) {
    const b = topic.open || topic.link;
    if (!b) return say(['That one has no public link yet, but you can see its pictures on this page.'], actions(topic));
    say(['Opening ' + topic.name + '.']);
    setTimeout(() => b.click(), 500);
    return;
  }
  if (topic && has(/\b(more|next|another|else)\b/) && !n) return tell(projects[(projects.indexOf(topic) + 1) % projects.length]);
  if (n) {
    const out = [], found = [];
    for (const k of s.yes) {
      const used = projects.filter(p => k == 'SQL' ? p.tech.some(x => /SQL/.test(x)) : k == 'Telegram bots' ? p.tech.some(x => /Telegram/.test(x)) : p.tech.includes(k));
      out.push(used.length ? `Yes, ${k}. It is used in ${list(used.map(p => p.name))}.` : `Yes, ${k} is on Chanboth's skills list.`);
      used.slice(0, 2).forEach(p => found.includes(p) || found.push(p));
    }
    if (s.no.length) out.push(`${list(s.no)} ${s.no.length == 1 ? "isn't" : "aren't"} on the skills list, so please ask Chanboth directly.`);
    mood(s.yes.length ? 'happy' : 'think');
    return say(out, found.length ? found.map(p => [p.name, () => tell(p)]) : reach);
  }
  if (has(/salary|\bpay\b|price|\brate\b|cost|availab|start date|when can|notice period|remote|relocate|\bage\b|how old|phone number|birthday|married|girlfriend|boyfriend/)) return mood('think', 2200), say(["I don't know that one, and I won't guess. Chanboth can tell you directly."], reach);
  if (has(/\b(cv|resume)\b/)) return say(['There is no CV file on this page yet. You can ask Chanboth for it.'], reach);
  if (has(/why.*(hire|choose|chanboth)|strength|good at|special/)) {
    mood('happy', 2500);
    return say([`Chanboth works on the whole product: website, mobile app, API and database. You can look at ${projects.length} projects here.`, 'Working as a QA tester also means checking the details, not only writing code.'], [['Take a tour', () => tour(0)], reach[0]]);
  }
  if (has(/contact|email|e-mail|telegram|hire|reach|message|talk to|interview/)) return mood('excited', 2200), say(['The best ways are email and Telegram. The address is ' + EMAIL + '.'], reach);
  if (has(/which project|best|first project|favou?rite|recommend/)) {
    const p = topic = project('lms');
    return say(['Start with ' + p.name + '. ' + p.about], [...actions(p), ['Another one', () => tell(projects[1])]]);
  }
  if (has(/projects?|portfolio|websites?|\bapps?\b|built|build|made/)) return say([`There are ${projects.length} projects. Which one do you want to hear about?`], projects.map(p => [p.name, () => tell(p)]));
  if (has(/speak|languages|khmer|english|chinese/) && !has(/programming|coding/)) return say(['Chanboth speaks ' + list(spoken) + '.']);
  const g = groups.find(([k]) => !/^(Languages|AI)/.test(k) && t.includes(k.toLowerCase()));
  if (g) return say([g[0] + ': ' + list(g[1]) + '.']);
  const unknown = t.match(/\b(?:know|use|familiar with|experience with|experience in)\s+(?!about\b|you\b|your\b)([a-z0-9+#. ]{2,25}?)\s*[?.!]*$/);
  if (unknown) { mood('think'); return say([`I can't find "${unknown[1]}" on this page, so please ask Chanboth directly.`], reach); }
  if (has(/skill|tech|stack|programming|coding/)) return say(['Here is the short version:', ...groups.filter(x => /Front|Back|Mobile|Data/.test(x[0])).map(x => x[0] + ': ' + x[1].slice(0, 4).join(', ')), 'You can also ask me things like "Does Chanboth know React?"']);
  if (has(/experience|\bjob\b|career|company|work/)) return say(['Now: Full Stack Developer at Singapore Transinex / Youth Ambassadors, building APIs, secure login, databases and Telegram alerts.', 'January to April 2025: freelance QA Tester for BARE Official Phnom Penh.'], [['Show me', () => visit(document.getElementById('experience'))]]);
  if (has(/education|study|studies|student|university|degree|school|rupp/)) return say(['Chanboth is studying for a B.Sc. in IT Engineering at the Royal University of Phnom Penh.']);
  if (has(/where|location|city|country|cambodia/)) return say(['Chanboth is in Phnom Penh, Cambodia.']);
  if (has(/joke|funny|laugh/)) { mood('wink', 2600); return say([pick(jokes)]); }
  if (has(/thank/)) { mood('love', 2600); return say(["You're welcome!"]); }
  if (has(/cute|cool|smart|nice|great|awesome|wow/)) { mood('love', 3000); return say(['Thank you! My lights are blushing.']); }
  if (has(/\b(bye|goodbye|see you)\b/)) { mood('happy'); return say(['Bye! Come back soon.']); }
  if (has(/^(hi|hey|hello|yo|good (morning|afternoon|evening))\b|^(សួស្ដី|សួស្តី|ជំរាបសួរ|你好)/)) { mood('happy', 2200); return say(['Hello! Do you want to see the projects, or check a job match?'], [['Projects', () => ask('Show me the projects')], ['Job match', () => ask('Check a job match')]]); }
  if (has(/who|about|chanboth|tell me/)) return say(['Chanboth is a full stack developer in Phnom Penh. ' + document.querySelector('.intro>p').textContent.replace('I build', 'Chanboth builds')], [['Projects', () => ask('Show me the projects')], ['Experience', () => ask('What is the work experience?')]]);
  mood('wow', 1500);
  say(["I don't know that yet. I can help with projects, skills, experience and contact."], [['Projects', () => ask('Show me the projects')], ['Skills', () => ask('What are the skills?')], reach[0]]);
}

/* ---------- Tic-tac-toe ---------- */
const rows = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const winner = b => rows.find(([x, y, z]) => b[x] && b[x] == b[y] && b[x] == b[z]);
const free = b => b.flatMap((v, i) => v ? [] : [i]);
// Looks at every possible game from here and returns the best square for the robot (O)
const best = (b, me) => {
  if (winner(b)) return { v: me == 'O' ? -1 : 1 };
  const f = free(b);
  if (!f.length) return { v: 0 };
  let top = null;
  for (const i of f) {
    b[i] = me;
    const v = best(b, me == 'O' ? 'X' : 'O').v;
    b[i] = '';
    if (!top || (me == 'O' ? v > top.v : v < top.v)) top = { v, i };
  }
  return top;
};
const EASY = .22; // how often the robot makes a random move, so visitors can win. 0 = never loses.
const score = { you: 0, bot: 0 };
function game() {
  log.querySelectorAll('.b-grid button').forEach(b => b.disabled = true);
  const b = Array(9).fill(''), grid = el('div', 'b-grid'), note = el('p', '', 'You are X. Your turn.');
  grid.setAttribute('role', 'group');
  grid.setAttribute('aria-label', 'Tic-tac-toe');
  let busy = false;
  const put = (i, p) => { b[i] = p; cells[i].textContent = p; cells[i].className = p == 'X' ? 'x' : 'o'; cells[i].setAttribute('aria-label', `Square ${i + 1}, ${p}`); };
  const done = () => {
    const w = winner(b);
    if (!w && free(b).length) return false;
    busy = true;
    cells.forEach(c => c.disabled = true);
    if (w) {
      w.forEach(i => cells[i].classList.add('win'));
      if (b[w[0]] == 'X') { score.you++; mood('sad', 3200); note.textContent = 'You win! Well played.'; }
      else { score.bot++; mood('dance', 3800); note.textContent = 'I win this one!'; }
    } else { mood('wow'); note.textContent = "It's a draw."; }
    say([`You ${score.you}, ChanBot ${score.bot}.`], [['Play again', game], ['See projects', () => ask('Show me the projects')]]);
    return true;
  };
  const cells = b.map((_, i) => {
    const c = el('button');
    c.type = 'button';
    c.setAttribute('aria-label', `Square ${i + 1}, empty`);
    c.onclick = () => {
      if (busy || b[i]) return;
      put(i, 'X');
      if (done()) return;
      busy = true;
      note.textContent = 'Let me think…';
      mood('think', 500);
      setTimeout(() => { put(Math.random() < EASY ? pick(free(b)) : best(b, 'O').i, 'O'); busy = false; if (!done()) note.textContent = 'Your turn.'; }, calm ? 60 : 520);
    };
    return c;
  });
  grid.append(...cells);
  return say([note, grid]);
}

/* ---------- Small hints while the visitor scrolls (each one shows once, and not on phones, where it would cover the text) ---------- */
const hints = [
  ['.post.trip', 'Tap "Open here" and CasTrip runs right on this page.'],
  ['.post.fash', 'This is a real app. Tap "Open the app" to try it.'],
  ['#skills', 'Hiring? I can compare a job ad with these skills.', ['Check a job', () => { openChat(); ask('Check a job match'); }]]
];
const seen = new IntersectionObserver(es => es.forEach(e => {
  const h = hints.find(([s]) => e.target.matches(s));
  if (!e.isIntersecting) {
    clearTimeout(h.wait);
    if (!bubble.hidden && bubble.querySelector('p').textContent == h[1]) hush(); // the visitor moved on, so this hint is old
    return;
  }
  clearTimeout(h.wait);
  h.wait = setTimeout(() => { // wait until the visitor stops here, not when they only scroll past
    if (h.shown || innerWidth < 681 || step >= 0 || !panel.hidden || !bubble.hidden || document.querySelector('dialog[open]')) return;
    h.shown = true;
    mood('happy');
    speak(h[1], h[2] ? [h[2]] : [], 6500);
  }, 900);
}), { threshold: .55 });
hints.forEach(([s]) => { const n = document.querySelector(s); if (n) seen.observe(n); });
setTimeout(() => {
  if (!panel.hidden || !bubble.hidden || step >= 0) return;
  mood('happy', 2500);
  if (innerWidth < 681) { speak('Hi! Tap me.', [], 6000); return bubble.classList.add('side'); } // small, so it covers no buttons
  speak("Hi, I'm ChanBot. Want a quick tour?", [['Take a tour', () => tour(0)], ['Ask me', openChat]], 9000);
}, 4600); // after the opening flight
})();
