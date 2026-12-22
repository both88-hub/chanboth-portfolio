// Small 3D demos for the portfolio. Each demo is a function that builds a scene and its panel.
// Academy: Rio, iCode and AI Maker Kit, small versions of the simulators in the Youth Ambassador Academy.
// BARE: three products, modelled from the photos in the shop.
import * as T from '../../lib/three.module.min.js';
const $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const stage = $('#stage'), panel = $('#panel'), dots = $('#dots'), tellBox = $('#tell');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- The 3D stage: camera, touch, parts that can be tapped ---------- */
let gl;
try { gl = new T.WebGLRenderer({ antialias: true }); } catch { $('#hint').textContent = 'This device cannot show 3D.'; }
let scene, cam, demo, parts = [], turn = 0, swing = 0;
const eye = { a: 0, b: 1, r: 10, wa: 0, wb: 1, wr: 10, home: null, at: new T.Vector3() };
let env, W = 1, H = 1;
if (gl) {
  gl.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  gl.toneMapping = T.ACESFilmicToneMapping;
  stage.prepend(gl.domElement);
  // Soft studio light for the reflections
  const room = new T.Scene(); room.background = new T.Color('#565b69');
  [[0, 6, 0, 8, 8, 2], [-6, 1, 3, 2.5, 7, 2.6], [6, 1, 2, 2, 7, 1.9], [0, 1, 7, 4, 2, .8]].forEach(([x, y, z, w, h, k]) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color('#fff').multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); });
  const pm = new T.PMREMGenerator(gl); env = pm.fromScene(room, .04).texture;
}
cam = new T.PerspectiveCamera(36, 1, .1, 200);
const size = () => { W = stage.clientWidth; H = stage.clientHeight; if (!W || !H || !gl) return; gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); };
new ResizeObserver(size).observe(stage);

const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .42, ...o });
const add = (p, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
// A box with soft edges
const rbox = (w, h, d, r = Math.min(w, h, d) * .2) => {
  const a = w / 2 - r, b = d / 2 - r, s = new T.Shape(); // drawn from above, then given a height
  s.moveTo(-a, -b - r); s.lineTo(a, -b - r); s.absarc(a, -b, r, -Math.PI / 2, 0); s.lineTo(a + r, b); s.absarc(a, b, r, 0, Math.PI / 2); s.lineTo(-a, b + r); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.lineTo(-a - r, -b); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5);
  const e = Math.min(r, h / 2) * .5, g = new T.ExtrudeGeometry(s, { depth: h - e * 2, bevelThickness: e, bevelSize: e, bevelOffset: -e, bevelSegments: 2, curveSegments: 5 });
  g.rotateX(-Math.PI / 2); g.translate(0, -h / 2 + e, 0); return g;
};
const box = (p, w, h, d, c, x, y, z, o) => add(p, rbox(w, h, d), mat(c, o), x, y, z);
const cyl = (p, r, h, c, x, y, z, o, r2 = r) => add(p, new T.CylinderGeometry(r2, r, h, 40), mat(c, o), x, y, z);
const picture = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const words = (p, text, w, x, y, z, color = '#e4edf3') => { const m = new T.Mesh(new T.PlaneGeometry(w, w / 6), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(768, 128, c => { c.fillStyle = color; c.font = '600 66px Figtree,Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 384, 66, 740); }) })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); p.add(m); return m; };

const reset = ({ bg, light = 1, view: [a, b, r], at = [0, 0, 0], shadow = 7 }) => {
  scene?.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose(); } }); // some parts, like the white boxes, have one material for each side
  scene = new T.Scene(); scene.background = new T.Color(bg); scene.environment = env; stage.style.background = bg;
  const sky = new T.HemisphereLight('#fff', '#8a93a8', 1.0 * light), sun = new T.DirectionalLight('#fff', 2.1 * light);
  sun.position.set(5, 10, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -shadow, right: shadow, top: shadow, bottom: -shadow, near: 1, far: 40 }); scene.add(sky, sun);
  Object.assign(eye, { a, b, r, wa: a, wb: b, wr: r, home: [a, b, r] }); eye.at.set(...at);
  parts = []; dots.textContent = ''; tellBox.hidden = true; turn = swing = 0; hint(true);
  return { sky, sun };
};
// Makes a part tell what it is when it is tapped
const tell = (node, title, text, up = 0) => {
  const b = document.createElement('button'), part = { node, title, text, up, b }; b.type = 'button'; parts.push(part); b.setAttribute('aria-label', title); b.onclick = () => show(part); dots.append(b); return () => show(part);
};
const hint = v => $('#hint').classList.toggle('off', !v); // the hint goes away after the first touch
const show = part => {
  if (part) hint(false);
  parts.forEach(p => p.b.classList.toggle('on', p == part)); tellBox.hidden = !part; turn = 0; if (!part) return;
  tellBox.querySelector('b').textContent = part.title; tellBox.querySelector('p').textContent = part.text; part.pop = performance.now();
};
tellBox.querySelector('button').onclick = () => show(null);
$('#zoom').onclick = e => { const z = e.target.dataset?.z; if (z == null) return; if (+z) eye.wr = clamp(eye.wr * z, eye.home[2] * .45, eye.home[2] * 1.7); else [eye.wa, eye.wb, eye.wr] = eye.home; };

const fingers = new Map(); let moved = 0, pinch = 0;
stage.addEventListener('pointerdown', e => { if (e.target != gl?.domElement) return; fingers.set(e.pointerId, [e.clientX, e.clientY]); e.target.setPointerCapture(e.pointerId); if (fingers.size == 1) moved = 0; pinch = 0; });
stage.addEventListener('pointermove', e => {
  const f = fingers.get(e.pointerId); if (!f) return;
  const dx = e.clientX - f[0], dy = e.clientY - f[1]; f[0] = e.clientX; f[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy); if (moved > 6) { turn = 0; hint(false); }
  if (fingers.size == 2) { const [p, q] = [...fingers.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pinch) eye.wr = clamp(eye.wr * pinch / d, eye.home[2] * .45, eye.home[2] * 1.7); pinch = d; return; }
  eye.wa -= dx * .008; eye.wb = clamp(eye.wb - dy * .006, .12, demo?.low ?? 1.45);
});
const ray = new T.Raycaster();
// Finds the nearest thing under the finger or mouse, and what it can tell
const under = (e, dx = 0, dy = 0) => {
  const b = stage.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX + dx - b.left) / W * 2 - 1, 1 - (e.clientY + dy - b.top) / H * 2), cam);
  const hit = ray.intersectObjects(scene.children, true).find(h => h.object.isMesh && !h.object.material.isShadowMaterial);
  for (let o = hit?.object; o; o = o.parent) { const p = parts.find(p => p.node == o); if (p) return () => show(p); if (o.userData.press) return o.userData.press; }
};
const lift = e => { if (!fingers.delete(e.pointerId) || moved > 6 || e.type == 'pointercancel') return; let go = under(e);
  // A finger is bigger than a thin part, so a tap close to it also counts
  for (const r of [9, 18]) for (let i = 0; i < 8 && !go; i++) go = under(e, Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r);
  go ? go() : show(null); };
// With a mouse, the cursor becomes a hand over parts that can be tapped
let looked = 0; stage.addEventListener('pointermove', e => { if (e.pointerType != 'mouse' || fingers.size || e.timeStamp - looked < 70 || !scene || e.target != gl?.domElement) return; looked = e.timeStamp; gl.domElement.style.cursor = under(e) ? 'pointer' : ''; });
stage.addEventListener('pointerup', lift); stage.addEventListener('pointercancel', lift);
stage.addEventListener('wheel', e => { e.preventDefault(); eye.wr = clamp(eye.wr * Math.exp(e.deltaY * .001), eye.home[2] * .45, eye.home[2] * 1.7); }, { passive: false });

const spot = new T.Vector3(); let last = 0, count = 0, since = 0, sharp = Math.min(2, devicePixelRatio || 1);
const frame = now => {
  requestAnimationFrame(frame); if (!scene || !gl || document.hidden) return;
  const dt = Math.min(now - last, 50) / 1000, k = 1 - Math.exp(-dt * 11); last = now;
  if (turn && !calm) { swing += dt; eye.wa = eye.home[0] + Math.sin(swing * .6) * .55; } // it turns slowly from side to side, so the front stays in view
  eye.a += (eye.wa - eye.a) * k; eye.b += (eye.wb - eye.b) * k; eye.r += (eye.wr - eye.r) * k;
  const r = eye.r * Math.max(1, 1.18 / cam.aspect);
  cam.position.set(Math.sin(eye.a) * Math.sin(eye.b), Math.cos(eye.b), Math.cos(eye.a) * Math.sin(eye.b)).multiplyScalar(r).add(eye.at); cam.lookAt(eye.at);
  demo?.tick?.(dt, now / 1000);
  for (const p of parts) {
    if (p.pop) { const t = (now - p.pop) / 420, s = t < 1 ? 1 + Math.sin(t * Math.PI) * .12 : 1; p.node.scale.setScalar((p.s ??= p.node.scale.x) * s); if (t >= 1) p.pop = 0; }
    p.node.getWorldPosition(spot); spot.y += p.up; spot.project(cam);
    p.b.style.transform = `translate(${((spot.x + 1) / 2 * W).toFixed(1)}px,${((1 - spot.y) / 2 * H).toFixed(1)}px)`;
  }
  gl.render(scene, cam);
  // On a slow device it draws fewer pixels, so it stays smooth
  if (++count == 40) { const ms = (now - since) / 40; since = now; count = 0; if (ms > 26 && ms < 200 && sharp > 1) { sharp = Math.max(1, sharp - .35); gl.setPixelRatio(sharp); size(); } }
};
requestAnimationFrame(frame);

/* ---------- Panel helpers ---------- */
const say = (text, kind = '') => { const s = panel.querySelector('.say'); s.textContent = text; s.className = 'say ' + kind; };
// Builds a list of steps, then plays them one by one. Used by Rio and iCode.
const coder = ({ keys, max, answer, start, step, done, code }) => {
  let list = [], run = 0;
  const box = panel.querySelector('.keys'), prog = panel.querySelector('.prog'), [go, clear, help] = panel.querySelectorAll('.btn');
  const paint = now => { prog.replaceChildren(...list.map((k, i) => { const li = document.createElement('li'); li.style.setProperty('--c', keys[k].c); li.textContent = code ? keys[k].t : keys[k].i; if (!code) li.setAttribute('aria-label', keys[k].t); if (i === now) li.className = 'now'; return li; })); };
  const lock = v => { [...box.children, go, help].forEach(b => b.disabled = v); };
  const push = k => { if (run && go.disabled) return; if (list.length >= max) return say('That is enough steps. Press Go.'); list.push(k); paint(); };
  Object.entries(keys).forEach(([k, v]) => { const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', v.c); b.innerHTML = code ? v.t : `<i>${v.i}</i>${v.t}`; b.onclick = () => push(k); box.append(b); });
  const stop = () => { run++; lock(false); paint(); };
  const play = async () => {
    if (!list.length) return say(code ? 'Add some blocks first.' : 'Add some steps first.');
    const me = ++run; lock(true); start(); say('Running…'); await wait(350);
    for (let i = 0; i < list.length; i++) { if (me != run) return; paint(i); const bad = await step(list[i]); if (me != run) return; if (bad) { say(bad, 'bad'); lock(false); return; } }
    paint(); lock(false); const [ok, text] = done(); say(text, ok ? 'good' : 'bad');
  };
  go.onclick = play; clear.onclick = () => { stop(); list = []; paint(); start(); say('Ready. Make your own plan.'); };
  help.onclick = async () => { stop(); start(); list = []; const me = run; for (const k of answer) { if (me != run) return; list.push(k); paint(); await wait(130); } if (me == run) play(); };
  return { stop, push };
};
const codePanel = (title, text, mission, cls = '') => panel.innerHTML = `<h1>${title}</h1><p>${text}</p><div class="say">${mission}</div><div class="keys ${cls}"></div><ol class="prog ${cls}"></ol><div class="row"><button class="btn go" type="button">Go</button><button class="btn" type="button">Clear</button><button class="btn" type="button">Show me</button></div><p class="small">A small version of the simulator I built for the Youth Ambassador Academy.</p>`;
// Moves a node over some time. It ends early if the visitor opens another demo.
const glide = (ms, f) => new Promise(r => { const from = performance.now(), mine = demo; const go = () => { if (demo != mine) return r(); const t = clamp((performance.now() - from) / (calm ? 1 : ms)); f(t); t < 1 ? requestAnimationFrame(go) : r(); }; go(); });

/* ---------- Rio: a robot that follows arrow buttons ---------- */
const rio = () => {
  reset({ bg: '#d3ebe2', view: [.6, .86, 10.5], at: [0, 0, 0], shadow: 5 });
  const DIR = [[0, -1], [-1, 0], [0, 1], [1, 0]], walls = [[2, 3], [2, 2], [3, 3]], goals = [[1, 1, 'Pig'], [4, 1, 'Duck']], at = (x, y) => [x - 2, y - 2];
  for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) box(scene, .96, .16, .96, (x + y) % 2 ? '#8fc4ad' : '#f3faf5', x - 2, -.1, y - 2);
  const wallNodes = walls.map(([x, y]) => { const g = new T.Group(); g.position.set(x - 2, 0, y - 2); scene.add(g); box(g, .84, .5, .84, '#78958b', 0, .23, 0); box(g, .84, .12, .84, '#a9c2b7', 0, .53, 0); return g; });
  const marks = goals.map(([x, y]) => box(scene, .84, .05, .84, '#ffd76a', x - 2, .01, y - 2));
  // Animals
  const ball = (p, r, c, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = add(p, new T.SphereGeometry(r, 28, 20), mat(c), x, y, z); m.scale.set(sx, sy, sz); return m; };
  const pig = new T.Group(), duck = new T.Group(); pig.position.set(-1, .03, -1.18); duck.position.set(2, .03, -1.18); scene.add(pig, duck);
  ball(pig, .22, '#f39bb0', 0, .24, 0, 1, .95, 1.15); ball(pig, .17, '#f7aebf', 0, .36, .2); const snout = cyl(pig, .065, .06, '#e67f98', 0, .34, .37); snout.rotation.x = Math.PI / 2; for (const s of [-1, 1]) { ball(pig, .022, '#2b2030', s * .07, .41, .345); ball(pig, .055, '#e67f98', s * .11, .51, .17, 1, 1.2, .5); cyl(pig, .045, .12, '#e67f98', s * .12, .06, .12); cyl(pig, .045, .12, '#e67f98', s * .12, .06, -.12); }
  ball(duck, .2, '#ffd23f', 0, .19, 0, 1, .85, 1.25); ball(duck, .14, '#ffdb63', 0, .41, .13); const beak = add(duck, new T.ConeGeometry(.06, .13, 16), mat('#f2803a'), 0, .39, .3); beak.rotation.x = Math.PI / 2; beak.scale.x = 1.4; for (const s of [-1, 1]) { ball(duck, .02, '#22212b', s * .06, .45, .245); ball(duck, .1, '#f7c227', s * .17, .21, -.02, .35, .8, 1.3); }
  // The robot, with the same parts and colours as in the Academy
  const bot = new T.Group(); scene.add(bot);
  box(bot, .65, .28, .78, '#18b9aa', 0, .28, 0); const head = box(bot, .59, .32, .58, '#fcfffd', 0, .53, -.06), face = box(bot, .46, .19, .04, '#163f4a', 0, .55, -.36);
  for (const s of [-.12, .12]) box(bot, .09, .07, .04, '#65ffe0', s, .57, -.385, { emissive: '#3fe9c8', emissiveIntensity: .9 });
  const wheel = new T.Group(); wheel.position.set(.39, .21, .06); bot.add(wheel); for (const s of [0, -.78]) { const w = cyl(wheel, .21, .13, '#24424c', s, 0, 0); w.rotation.z = Math.PI / 2; const h = cyl(wheel, .09, .14, '#d8e6e4', s, 0, 0); h.rotation.z = Math.PI / 2; }
  const pad = new T.Group(); pad.position.set(0, .7, -.05); bot.add(pad); const K = { forward: { i: '↑', t: 'Forward', c: '#0f8f62' }, back: { i: '↓', t: 'Back', c: '#5b6b82' }, left: { i: '↶', t: 'Turn left', c: '#3569e0' }, right: { i: '↷', t: 'Turn right', c: '#b96a00' } };
  Object.values(K).forEach((k, i) => box(pad, .15, .04, .15, ['#16a875', '#64748b', '#4380ff', '#f59e0b'][i], (i % 2) * .22 - .11, .01, Math.floor(i / 2) * .2 - .1));
  let pose, seen, api;
  const start = () => { pose = { x: 1, y: 4, d: 0 }; seen = 0; bot.position.set(-1, 0, 2); bot.rotation.y = 0; marks.forEach(m => m.material.color.set('#ffd76a')); };
  codePanel('Rio robot', 'For the youngest students. They press arrows to plan a path, then Rio drives it.', 'Mission: feed the Pig first, then visit the Duck. Do not hit the grey walls.');
  tell(bot, 'Rio', 'A small robot on two wheels. It drives your plan step by step, just like in the class.', .4);
  tell(pad, 'Arrow buttons', 'The four colours match the four buttons in the panel: forward, back, turn left and turn right.', .3);
  const wallTell = tell(wallNodes[1], 'Walls', 'Rio cannot drive here. Students must find a way around.', .75); wallNodes.forEach(w => w.userData.press = wallTell);
  tell(pig, 'Stop 1: Pig', 'Visit the Pig first. The square turns green when Rio arrives.', .72); duck.userData.press = tell(marks[1], 'Stop 2: Duck', 'The last stop. The mission is complete when Rio finishes here.', .75);
  start();
  api = coder({ keys: K, max: 14, answer: ['forward', 'forward', 'forward', 'right', 'forward', 'forward', 'forward'], start,
    step: async k => {
      if (k == 'left' || k == 'right') { const from = bot.rotation.y, s = k == 'left' ? 1 : -1; pose.d = (pose.d + (s > 0 ? 1 : 3)) % 4; await glide(430, t => bot.rotation.y = from + s * Math.PI / 2 * t * t * (3 - 2 * t)); return; }
      const s = k == 'back' ? -1 : 1, x = pose.x + DIR[pose.d][0] * s, y = pose.y + DIR[pose.d][1] * s, [a, b] = [bot.position.x, bot.position.z];
      if (x < 0 || x > 4 || y < 0 || y > 4 || walls.some(w => w[0] == x && w[1] == y)) { await glide(320, t => { const p = Math.sin(t * Math.PI) * .16; bot.position.set(a + (x - pose.x) * p, 0, b + (y - pose.y) * p); }); return x < 0 || x > 4 || y < 0 || y > 4 ? 'Rio is at the edge of the map. Change a step and try again.' : 'Bump! There is a wall. Change a step and try again.'; }
      pose.x = x; pose.y = y; const [c, d] = at(x, y); await glide(460, t => { bot.position.set(a + (c - a) * t, 0, b + (d - b) * t); wheel.rotation.x = -t * 4.6 * s; });
      const g = goals[seen]; if (g && g[0] == x && g[1] == y) { marks[seen].material.color.set('#54c98f'); seen++; }
    },
    done: () => seen == 2 ? [pose.x == 4 && pose.y == 1, pose.x == 4 && pose.y == 1 ? 'Mission complete! Rio visited the Pig, then the Duck.' : 'Rio visited both, but must finish at the Duck.'] : [false, `Rio reached ${seen} of 2 stops. Pig first, then Duck.`] });
  return { low: 1.35, stop: api.stop, tick: (dt, s) => { if (calm) return; pig.rotation.z = Math.sin(s * 2) * .05; duck.position.y = .03 + Math.abs(Math.sin(s * 2.4)) * .04; if (seen == 2) head.rotation.z = Math.sin(s * 9) * .06; else head.rotation.z = 0; } };
};

/* ---------- iCode: blocks that become code ---------- */
const icode = () => {
  reset({ bg: '#0f172a', view: [.5, .92, 17], at: [0, .2, 0], shadow: 8 });
  const S = 2, V = [[1, 0], [0, 1], [-1, 0], [0, -1]], N = 4, off = -(N - 1), holes = [[1, 1], [2, 1], [0, 0]], pos = (x, y) => [x * S + off, y * S + off], turnOf = d => [Math.PI / 2, 0, -Math.PI / 2, Math.PI][d];
  const stars = new T.BufferGeometry(); stars.setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: 1200 }, (_, i) => { const a = i / 3 * 2.4, r = 26 + (i * 7919 % 100) / 3; return [Math.cos(a) * r, (i * 104729 % 1000) / 16 - 34, Math.sin(a) * r][i % 3]; }), 3));
  const sky = new T.Points(stars, new T.PointsMaterial({ color: '#b9cdf5', size: .28 })); scene.add(sky);
  let goal, tile1;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (holes.some(h => h[0] == x && h[1] == y)) continue;
    const end = x == 3 && y == 0, home = x == 0 && y == 3, [a, b] = pos(x, y), g = new T.Group(); g.position.set(a, -.2, b); scene.add(g);
    box(g, 1.88, .3, 1.88, end ? '#8a5a12' : home ? '#0b6fa8' : (x + y) % 2 ? '#4b6188' : '#384d70', 0, 0, 0, { roughness: .5, metalness: .2 });
    const line = add(g, new T.RingGeometry(1.12, 1.18, 4, 1, Math.PI / 4), new T.MeshBasicMaterial({ color: end ? '#fbbf24' : home ? '#38bdf8' : '#8ea6cf' }), 0, .156, 0); line.rotation.x = -Math.PI / 2; line.castShadow = false;
    if (end) { goal = g; for (const r of [.55, .3]) { const c = add(g, new T.RingGeometry(r - .06, r, 48), new T.MeshBasicMaterial({ color: '#fbbf24' }), 0, .16, 0); c.rotation.x = -Math.PI / 2; } }
    if (x == 1 && y == 3) tile1 = g;
  }
  // Dev, the robot in iCode
  const dev = new T.Group(), white = { roughness: .22, metalness: .2 }, glow = new T.MeshBasicMaterial({ color: '#00f5ff' }); scene.add(dev);
  const D = new T.Group(); dev.add(D); D.scale.setScalar(1.18);
  cyl(D, .4, .45, '#f0f4f8', 0, 1, 0, white, .36); cyl(D, .28, .45, '#f0f4f8', 0, .58, 0, white, .32); box(D, .5, .2, .15, '#0f172a', 0, 1.02, .3); for (const s of [-.12, .12]) add(D, new T.BoxGeometry(.1, .1, .05), glow, s, 1.02, .37);
  cyl(D, .02, .25, '#1e293b', 0, 1.33, 0); add(D, new T.SphereGeometry(.06, 16, 12), glow, 0, 1.48, 0); const core = add(D, new T.CylinderGeometry(.09, .09, .05, 20), glow, 0, .62, .29); core.rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { add(D, new T.CapsuleGeometry(.08, .25, 6, 12), mat('#9333ea', { roughness: .35 }), s * .42, .58, 0); box(D, .17, .18, .27, '#1e293b', s * .16, .18, 0); }
  const jets = [-1, 1].map(s => { const j = add(D, new T.ConeGeometry(.1, .4, 16), new T.MeshBasicMaterial({ color: '#4adfff', transparent: true, opacity: .8 }), s * .16, -.1, 0); j.rotation.z = Math.PI; j.castShadow = false; j.visible = false; return j; });
  // The spaceship
  const ship = new T.Group(); ship.position.set(-1.6, .75, -2.6); ship.rotation.y = .9; scene.add(ship);
  const hull = add(ship, new T.ConeGeometry(.6, 1.9, 32), mat('#e2e8f0', { roughness: .22, metalness: .55 })); hull.rotation.x = Math.PI / 2; const glass = add(ship, new T.SphereGeometry(.34, 24, 16), mat('#06b6d4', { roughness: .1, metalness: .6 }), 0, .26, -.1); glass.scale.set(.8, .65, 1.3);
  for (const s of [-1, 1]) { const w = box(ship, .85, .07, .6, '#0284c7', s * .7, -.08, -.55, { metalness: .4 }); w.rotation.y = s * .5; const t = cyl(ship, .16, .36, '#1e293b', s * .28, 0, -1.02); t.rotation.x = Math.PI / 2; const f = add(ship, new T.ConeGeometry(.13, .5, 16), new T.MeshBasicMaterial({ color: '#00e5ff', transparent: true, opacity: .8 }), s * .28, 0, -1.42); f.rotation.x = -Math.PI / 2; f.castShadow = false; }
  const K = { s1: { t: 'Dev.step(1)', c: '#2f62d9' }, s2: { t: 'Dev.step(2)', c: '#2f62d9' }, s3: { t: 'Dev.step(3)', c: '#2f62d9' }, l: { t: 'Dev.turnLeft()', c: '#7c3aed' }, r: { t: 'Dev.turnRight()', c: '#7c3aed' } };
  codePanel('iCode', 'Students connect blocks, and each block is real code. Then Dev, the robot, runs it.', 'Mission: bring Dev from the blue tile to the gold tile. Do not fall into space.', 'code');
  let pose, moving = 0;
  const start = () => { pose = { x: 0, y: 3, d: 0 }; const [a, b] = pos(0, 3); dev.position.set(a, 0, b); dev.rotation.set(0, turnOf(0), 0); dev.scale.setScalar(1); };
  tell(dev, 'Dev', 'The robot in iCode. The purple arms and the blue light are the same as in the Academy.', 2.2); tell(goal, 'Gold tile', 'This is where Dev must finish.', .5); tell(ship, 'Spaceship', 'In later lessons students write code for the spaceship too, like Spaceship.step(2).', .8);
  start();
  const api = coder({ keys: K, max: 10, code: true, answer: ['s3', 'l', 's3'], start,
    step: async k => {
      if (k == 'l' || k == 'r') { const s = k == 'l' ? 1 : -1, f = dev.rotation.y; pose.d = (pose.d + (s > 0 ? 3 : 1)) % 4; await glide(430, t => dev.rotation.y = f + s * Math.PI / 2 * t * t * (3 - 2 * t)); return; }
      for (let n = +k[1]; n--;) {
        const x = pose.x + V[pose.d][0], y = pose.y + V[pose.d][1], [a, b] = [dev.position.x, dev.position.z], [c, d] = pos(x, y); moving = 1; await glide(420, t => dev.position.set(a + (c - a) * t, dev.position.y, b + (d - b) * t)); moving = 0; pose.x = x; pose.y = y;
        if (x < 0 || y < 0 || x >= N || y >= N || holes.some(h => h[0] == x && h[1] == y)) { await glide(700, t => { dev.position.y = -t * t * 7; dev.rotation.x = t * 2.4; dev.scale.setScalar(Math.max(.05, 1 - t * .7)); }); await wait(200); start(); return 'Dev fell into space! There is no tile there. Change a block and try again.'; }
      }
    },
    done: () => pose.x == 3 && pose.y == 0 ? [true, 'Mission complete! Dev reached the gold tile.'] : [false, 'Dev is not on the gold tile yet. Add or change a block.'] });
  let up = 0;
  return { low: 1.4, stop: api.stop, tick: (dt, s) => { up += (moving - up) * (1 - Math.exp(-12 * dt)); if (dev.position.y > -.3) dev.position.y = up * .42 + (calm ? 0 : Math.sin(s * 3) * .02); jets.forEach(j => { j.visible = up > .04; j.scale.y = Math.max(.01, up * (.9 + Math.sin(s * 40) * .1)); }); if (!calm) { ship.position.y = .75 + Math.sin(s * 1.4) * .12; sky.rotation.y = s * .012; } } };
};

/* ---------- AI Maker Kit: a real board, sensors and motors ---------- */
const maker = () => {
  const L = reset({ bg: '#e9edf1', view: [.35, .8, 13.2], at: [.1, .2, .3], shadow: 8 }), floor = add(scene, new T.CircleGeometry(40, 48), new T.ShadowMaterial({ opacity: .16 }), 0, -.05, 0); floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
  const steel = { metalness: .8, roughness: .28 };
  const sock = (g, x, z, c, w = .5) => { box(g, w, .22, .32, c, x, .34, z); box(g, w * .78, .04, .17, '#26333a', x, .45, z); };
  const base = (g, w, d, c) => { box(g, w, .14, d, c, 0, .07, 0); box(g, w - .14, .08, d - .14, '#1b2e38', 0, .16, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) cyl(g, .06, .02, '#bec7cd', x * (w / 2 - .17), .21, z * (d / 2 - .15), steel); };
  // The board
  const board = new T.Group(); board.position.set(-2.5, 0, .1); scene.add(board); box(board, 4, .16, 3.55, '#2163c5', 0, .04, 0); box(board, 3.78, .09, 3.32, '#172d38', 0, .15, 0); for (const x of [-1.76, 1.76]) for (const z of [-1.48, 1.48]) cyl(board, .09, .02, '#bec7cd', x, .2, z, steel);
  for (let i = 0; i < 12; i++) sock(board, (i % 4) * .72 - 1.08, Math.floor(i / 4) * .62 - 1.05, i < 4 ? '#f0c93d' : i < 8 ? '#e2606b' : '#eef0e9'); for (let i = 0; i < 4; i++) sock(board, 1.62, i * .5 - 1.05, '#eef0e9', .28);
  const chip = new T.Group(); chip.position.set(-.55, .26, .98); board.add(chip); box(chip, 1.05, .15, .8, '#bfc9ce', 0, 0, 0, steel); words(chip, 'ESP32-S3', .9, 0, .085, 0, '#333f48'); box(board, .5, .25, .42, '#a7b3bc', -1.55, .32, 1.55, steel); cyl(board, .2, .3, '#182128', 1.45, .34, 1.3); words(board, 'YOLO UNO', 1.35, .45, .205, 1.5);
  // Distance sensor
  const sonar = new T.Group(); sonar.position.set(1.7, 0, 2.3); scene.add(sonar); base(sonar, 2, 1.1, '#1c79cf'); for (const x of [-.45, .45]) { cyl(sonar, .33, .34, '#bac9d0', x, .37, 0, steel); cyl(sonar, .27, .02, '#202c34', x, .55, 0); }
  // Dustbin with a servo motor
  const bin = new T.Group(); bin.position.set(2.15, 0, -.7); scene.add(bin); const body = add(bin, new T.CylinderGeometry(.92, .72, 1.5, 48, 1, true), mat('#468f7b', { side: 2 }), 0, .78, 0); cyl(bin, .72, .06, '#28594c', 0, .06, 0); const rim = add(bin, new T.TorusGeometry(.92, .05, 12, 48), mat('#3a7a68'), 0, 1.53, 0); rim.rotation.x = Math.PI / 2;
  const lid = new T.Group(); lid.position.set(-.95, 1.6, 0); bin.add(lid); cyl(lid, .98, .09, '#28594c', .95, .03, 0); cyl(lid, .16, .12, '#80b9a5', .95, .12, 0);
  const servo = new T.Group(); servo.position.set(-1.12, 1.18, 0); bin.add(servo); box(servo, .3, .5, .55, '#246dbe', 0, 0, 0); cyl(servo, .1, .14, '#f1ece0', .02, .3, 0);
  // Light sensor and lamp
  const eyeS = new T.Group(); eyeS.position.set(-1.1, 0, -2.75); scene.add(eyeS); base(eyeS, 1.5, 1.05, '#d4b62c'); cyl(eyeS, .2, .08, '#c9aa78', .15, .24, 0); for (let i = -2; i < 3; i++) box(eyeS, .26, .02, .025, '#8d5141', .15, .285, i * .055);
  const lamp = new T.Group(); lamp.position.set(-3.2, 0, -2.75); scene.add(lamp); base(lamp, 1.5, 1.05, '#1c79cf'); cyl(lamp, .2, .1, '#83ad4a', .1, .25, 0); const bulb = add(lamp, new T.SphereGeometry(.24, 32, 24), mat('#9bd04a', { roughness: .15 }), .1, .46, 0); const beam = new T.PointLight('#e8ff9a', 0, 9, 1.4); beam.position.set(.1, 1, 0); lamp.add(beam);
  // Cables
  const wire = (a, b, c, h = 1) => add(scene, new T.TubeGeometry(new T.CatmullRomCurve3([a, a.clone().lerp(b, .25).setY(h), a.clone().lerp(b, .75).setY(h), b]), 40, .035, 8), mat(c)); const p = (x, y, z) => new T.Vector3(x, y, z);
  wire(p(-1.42, .45, .19), p(.95, .4, 2.3), '#3f8fe0'); wire(p(-.88, .45, -.4), p(1.03, 1, -.7), '#e2606b', 1.5); wire(p(-2.86, .45, -.95), p(-1.55, .3, -2.75), '#e8b72e', .9); wire(p(-3.58, .45, -.95), p(-3.6, .3, -2.75), '#8a97a5', .9);
  // The thing that comes near the sensor
  const can = new T.Group(); scene.add(can); cyl(can, .3, .8, '#e2574c', 0, 0, 0, { metalness: .3, roughness: .3 }); cyl(can, .27, .84, '#d9dee2', 0, 0, 0, steel);
  let dist = 40, light = 80, angle = 0, open = 0, lit = 0;
  panel.innerHTML = `<h1>AI Maker Kit</h1><p>Students build with a real YOLO UNO board. First they test the program here, in 3D.</p><div class="say"></div>
   <label class="sl"><span>Distance to the sensor <output id="o1"></output></span><input id="d" type="range" min="2" max="60" value="40"></label>
   <div class="if"><span>If distance is below 10 cm</span><div id="i1">Servo to 90°: open the bin</div><div id="i2">Else, servo to 0°: close it</div></div>
   <label class="sl"><span>Light in the room <output id="o2"></output></span><input id="l" type="range" min="0" max="100" value="80"></label>
   <div class="if"><span>If light is below 30%</span><div id="i3">LED on</div><div id="i4">Else, LED off</div></div>
   <div class="row"><button class="btn go" type="button">Show me</button></div><p class="small">A small version of the 3D hardware lab in the Youth Ambassador Academy.</p>`;
  const paint = () => { open = dist < 10; lit = light < 30; $('#o1').textContent = dist + ' cm'; $('#o2').textContent = light + '%'; for (const [i, v] of [[1, open], [2, !open], [3, lit], [4, !lit]]) $('#i' + i).classList.toggle('on', v); say(open ? 'Something is near, so the bin opens without a touch.' : lit ? 'It is dark, so the lamp turns on.' : 'Move the sliders and watch the 3D parts.', open || lit ? 'good' : ''); };
  let run = 0; const slide = async (id, to) => { const i = $(id), from = +i.value, me = run; await glide(1100, t => { if (me != run) return; i.value = Math.round(from + (to - from) * t); id == '#d' ? dist = +i.value : light = +i.value; paint(); }); };
  $('#d').oninput = e => { run++; dist = +e.target.value; paint(); }; $('#l').oninput = e => { run++; light = +e.target.value; paint(); };
  panel.querySelector('.go').onclick = async () => { const me = ++run, me2 = demo; for (const [id, v] of [['#d', 5], ['#d', 45], ['#l', 10], ['#l', 80]]) { await slide(id, v); await wait(900); if (me != run || demo != me2) return; } };
  board.userData.press = tell(chip, 'ESP32-S3 chip', 'The brain of the YOLO UNO board. It reads the sensors and controls the motor and the lamp.', .15); can.userData.press = tell(sonar, 'Distance sensor', 'It sends a sound you cannot hear and waits for the echo, so it knows how far things are.', .75); bin.userData.press = tell(servo, 'Servo motor', 'It turns to an exact angle. Here it opens the lid to 90 degrees.', .45); tell(eyeS, 'Light sensor', 'It measures how bright the room is, from 0 to 100%.', .4); tell(lamp, 'LED lamp', 'It turns on by itself when the light is below 30%.', .85);
  paint(); const day = new T.Color('#e9edf1'), night = new T.Color('#27314a'); let dim = 0;
  return { low: 1.35, stop: () => run++, tick: (dt, s) => { const k = calm ? 1 : 1 - Math.exp(-7 * dt); angle += ((open ? Math.PI / 2 : 0) - angle) * k; lid.rotation.z = angle; dim += (clamp((50 - light) / 50) - dim) * k; scene.background.lerpColors(day, night, dim); L.sky.intensity = 1.0 * (1 - dim * .72); L.sun.intensity = 2.1 * (1 - dim * .8); bulb.material.emissive.set(lit ? '#c9ff57' : '#000'); bulb.material.emissiveIntensity = 1.6; beam.intensity = lit ? 9 : 0; can.position.set(1.7, .95 + dist * .055, 2.3); can.rotation.y = s * .4; } };
};

/* ---------- BARE products ---------- */
const barePanel = (title, text, d) => { panel.innerHTML = `<h1>${title}</h1><p>${text}</p><label class="sl"><span>Take it apart</span><input id="apart" type="range" min="0" max="100" value="0"></label><div class="row"><button class="btn go" type="button">Open and close</button><button class="btn" type="button" aria-pressed="true">Stop turning</button></div><div class="say">Tap a part of the model to read about it.</div><p class="small">I made this 3D model for my portfolio from the photo in the BARE shop. It is not a part of their website.</p>`;
  const i = $('#apart'), [a, b] = panel.querySelectorAll('.btn'); i.oninput = () => d.want = i.value / 100; a.onclick = () => { d.want = d.want > .5 ? 0 : 1; i.value = d.want * 100; };
  b.onclick = () => { turn = turn ? 0 : .5; }; d.label = () => { const t = turn && !calm ? 'Stop turning' : 'Turn it'; if (b.textContent != t) b.textContent = t; }; };
const logo = (c, x, y, s, color, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = color; c.font = `500 ${s}px "Bodoni MT","Didot","Playfair Display",Georgia,serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BARE', 0, 0); c.restore(); };
const product = (opt, d, make) => { reset(opt); const g = new T.Group(); scene.add(g); const f = add(scene, new T.CircleGeometry(30, 48), new T.ShadowMaterial({ opacity: .18 }), 0, opt.floor, 0); f.rotation.x = -Math.PI / 2; f.castShadow = false; d.want = 0; let v = 0; const moves = make(g); turn = calm ? 0 : .5; return { low: 1.5, tick: dt => { v += (d.want - v) * (calm ? 1 : 1 - Math.exp(-6 * dt)); for (const [n, from, to] of moves) n.position.lerpVectors(from, to, v); d.label(); } }; };
const V3 = (...a) => new T.Vector3(...a), goTo = (n, x, y, z) => [n, n.position.clone(), n.position.clone().add(V3(x, y, z))];

const creme = () => { const d = {}; barePanel('BARE Lip Crème', 'A soft coral tube with a round tip. Turn it, open it and look at every side.', d);
  return product({ bg: '#f3e4e1', view: [.1, 1.32, 11], at: [0, .25, 0], floor: -2.62, shadow: 5 }, d, g => {
    // The tube is round at the top and flat at the bottom
    const R = 48, U = 64, P = [], uv = [], ix = [], pink = '#d9625c';
    for (let j = 0; j <= R; j++) { const v = j / R, e = Math.pow(v, .75), w = .74 - .17 * v, z = .035 + (w - .035) * Math.min(1, e * 1.05), sh = v > .95 ? 1 - Math.pow((v - .95) / .05, 2) * .28 : 1; for (let i = 0; i <= U; i++) { const a = i / U * Math.PI * 2; P.push(Math.sin(a) * w * sh, v * 3.5, -Math.cos(a) * z * sh); uv.push(i / U, v); } }
    for (let j = 0; j < R; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, b = a + U + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(ix); G.computeVertexNormals();
    const tube = new T.Group(); tube.position.y = -2.4; g.add(tube);
    add(tube, G, new T.MeshPhysicalMaterial({ side: 2, roughness: .3, clearcoat: .8, clearcoatRoughness: .2, map: picture(2048, 1024, (c, w, h) => { const s = c.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#e2736b'); s.addColorStop(1, '#c94b47'); c.fillStyle = s; c.fillRect(0, 0, w, h); logo(c, w / 2, h * .74, 128, '#fbe9e4', Math.PI / 2); }) }));
    const seal = new T.Group(); tube.add(seal); box(seal, 1.5, .26, .1, '#c04743', 0, -.05, 0); for (let i = -8; i <= 8; i++) box(seal, .03, .22, .115, '#a93a37', i * .083, -.05, 0);
    const cap = new T.Group(); cap.position.y = 1.32; g.add(cap); const C = add(cap, new T.CylinderGeometry(.47, .5, .86, 64), mat(pink, { roughness: .35 }), 0, 0, 0); for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2, r = box(cap, .028, .52, .03, '#c9534e', Math.sin(a) * .49, -.12, Math.cos(a) * .49); r.rotation.y = a; }
    const tip = new T.Group(); tip.position.set(0, 1.83, 0); tip.rotation.x = .42; g.add(tip); cyl(tip, .49, .3, '#e2736b', 0, -.06, 0, { roughness: .3 }); const m = add(tip, new T.SphereGeometry(.39, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), mat('#e8eef2', { metalness: .85, roughness: .16 }), 0, .09, 0); m.scale.y = .32; cyl(tip, .06, .03, '#8e3835', 0, .215, 0);
    tell(tip, 'Tip', 'A smooth, round tip with a small hole. The crème comes out here.', .45); tell(cap, 'Ribbed neck', 'Thin lines around the neck, so it is easy to hold and open.'); tell(tube, 'Tube', 'Round at the top and flat at the bottom. It gets flatter when you press it.', 1.5); tell(seal, 'Closed end', 'The flat end is pressed together to keep the crème inside.');
    return [goTo(tip, 0, 1.15, 0), goTo(cap, 0, .55, 0), goTo(tube, 0, -.05, 0)];
  }); };

const liner = () => { const d = {}; barePanel('BARE Lip Liner', 'A thin white pen with a red tip on both ends.', d);
  return product({ bg: '#dcc6c1', view: [.1, 1.25, 11.5], at: [0, 0, 0], floor: -3, shadow: 5 }, d, g => {
    const pen = new T.Group(); pen.rotation.z = -.32; g.add(pen); const gloss = { roughness: .28 }, lathe = (p, pts, m) => add(p, new T.LatheGeometry(pts.map(q => new T.Vector2(...q)), 48), m);
    const mid = new T.Group(), top = new T.Group(), low = new T.Group(), red = new T.Group(), dot = new T.Group(); pen.add(mid, top, low); top.add(red); low.add(dot);
    add(mid, new T.CylinderGeometry(.24, .24, 2.7, 64, 1), mat('#fff', { ...gloss, map: picture(1024, 1024, (c, w, h) => { c.fillStyle = '#f4f3f1'; c.fillRect(0, 0, w, h); c.save(); c.scale(1, .56); logo(c, w / 2, h / 2 / .56, 300, '#b9b4b0', -Math.PI / 2); c.restore(); }) }));
    top.position.y = 1.35; lathe(top, [[.215, 0], [.215, .3], [.1, 1.05], [.085, 1.06]], mat('#f7f6f4', gloss)); red.position.y = 1.05; lathe(red, [[.085, 0], [.08, .12], [.05, .25], [0, .3]], mat('#d3202a', { roughness: .5 }));
    low.position.y = -1.35; lathe(low, [[.2, -.75], [.215, -.72], [.215, 0]], mat('#f7f6f4', gloss)); cyl(low, .17, .12, '#e4e1de', 0, -.78, 0); dot.position.y = -.84; const s = add(dot, new T.SphereGeometry(.155, 32, 20), mat('#d3202a', { roughness: .55 }), 0, -.05, 0); s.scale.y = 1.15;
    tell(red, 'Thin tip', 'The pointed red end draws a clean line around the lips.', .2); tell(mid, 'Body', 'A plain white body with only the BARE name on it.'); tell(dot, 'Soft tip', 'The round end is wider, to fill in the colour.');
    return [goTo(top, 0, .7, 0), goTo(low, 0, -.55, 0), goTo(red, 0, .35, 0), goTo(dot, 0, -.3, 0)];
  }); };

const holiday = () => { const d = {}; barePanel('Holiday Collection', 'A big red cake with white BARE boxes around it, and a teddy bear holding it. Take it apart to see the layers.', d);
  return product({ bg: '#5a0c10', view: [-.2, 1.16, 13.5], at: [-.15, .25, 0], floor: -2, shadow: 6 }, d, g => {
    const red = { roughness: .22, metalness: .1 }, label = picture(256, 640, (c, w, h) => { c.fillStyle = '#f5f3f1'; c.fillRect(0, 0, w, h); logo(c, w / 2, h * .2, 66, '#23191a'); }), layers = [];
    const tier = (r, h, y, n, bh) => { const t = new T.Group(); t.position.y = y; g.add(t); layers.push(t); const c = cyl(t, r, h, '#c8141c', 0, 0, 0, red); for (const s of [-1, 1]) { const e = add(t, new T.TorusGeometry(r, .035, 12, 80), mat('#e23a3f', red), 0, s * h / 2, 0); e.rotation.x = Math.PI / 2; } if (!n) return t;
      // All the white boxes of a layer are drawn in one go, which is much faster on phones. Only the front side uses the part of the picture with the name
      const G = new T.BoxGeometry(.3, bh, .22), uv = G.attributes.uv; for (let k = 0; k < uv.count; k++) if (k < 16 || k > 19) uv.setXY(k, .02, .02);
      const all = new T.InstancedMesh(G, new T.MeshStandardMaterial({ map: label, roughness: .5 }), n), o = new T.Object3D(); all.castShadow = all.receiveShadow = true; t.add(all);
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; o.position.set(Math.sin(a) * (r + .15), -h / 2 + bh / 2 + .02, Math.cos(a) * (r + .15)); o.rotation.y = a; o.updateMatrix(); all.setMatrixAt(i, o.matrix); } return t; };
    const one = tier(1.95, 1.35, -1.32, 0, 0), two = tier(1.4, 1, -.14, 16, .95), three = tier(.9, .85, .79, 10, .9);
    // The letter B
    const B = new T.Shape(); B.moveTo(0, 0); B.lineTo(.42, 0); B.absarc(.42, .3, .3, -Math.PI / 2, Math.PI / 2); B.absarc(.38, .84, .24, -Math.PI / 2, Math.PI / 2); B.lineTo(0, 1.08); B.closePath(); const hole = (x, y, r) => { const p = new T.Path(); p.moveTo(.1, y - r); p.lineTo(x, y - r); p.absarc(x, y, r, -Math.PI / 2, Math.PI / 2); p.lineTo(.1, y + r); p.closePath(); B.holes.push(p); }; hole(.42, .3, .19); hole(.38, .84, .145);
    const letter = new T.Group(); letter.position.set(-.32, 1.23, 0); g.add(letter); add(letter, new T.ExtrudeGeometry(B, { depth: .12, bevelSize: .015, bevelThickness: .015, bevelSegments: 2, curveSegments: 20 }), mat('#d8232b', { roughness: .2, metalness: .35 }), 0, 0, -.06);
    // The bear
    const bear = new T.Group(); bear.position.set(-2.55, -2, .75); bear.rotation.y = .95; g.add(bear); const fur = mat('#8c1220', { roughness: 1 }), bl = (r, x, y, z, a = 1, b = 1, c = 1, m = fur) => { const o = add(bear, new T.SphereGeometry(r, 32, 24), m, x, y, z); o.scale.set(a, b, c); return o; };
    bl(.72, 0, .85, 0, 1, 1.15, .9); bl(.56, 0, 2, .05); for (const s of [-1, 1]) { bl(.2, s * .42, 2.46, 0, 1, 1, .6); bl(.24, s * .62, 1.12, .42, .8, .8, 1.7); bl(.3, s * .42, .28, .5, .9, .85, 1.4); bl(.045, s * .19, 2.1, .56, 1, 1, 1, mat('#120406', { roughness: .15 })); } bl(.24, 0, 1.86, .47, 1, .8, .8, mat('#a11a29', { roughness: 1 })); bl(.07, 0, 1.94, .66, 1.3, .9, 1, mat('#120406', { roughness: .2 }));
    tell(letter, 'Letter B', 'The B on top is for BARE.', 1.2); tell(three, 'Top layer', 'White BARE boxes stand around the cake like candles.', .1); tell(two, 'Middle layer', 'More white boxes stand all the way around.'); tell(one, 'Bottom layer', 'The big red base that holds the cake.'); tell(bear, 'Teddy bear', 'A dark red bear hugs the cake.', 2.8);
    return [goTo(letter, 0, 1.9, 0), goTo(three, 0, 1.25, 0), goTo(two, 0, .55, 0), goTo(one, 0, 0, 0), goTo(bear, -.7, 0, .3)];
  }); };

/* ---------- Tabs ---------- */
const sets = { academy: [['rio', 'Rio robot', rio], ['icode', 'iCode', icode], ['maker', 'AI Maker Kit', maker]], bare: [['creme', 'Lip Crème', creme], ['liner', 'Lip Liner', liner], ['holiday', 'Holiday', holiday]] };
let now;
const open = id => {
  if (!gl) return; const set = Object.values(sets).find(s => s.some(d => d[0] == id)) || sets.academy, d = set.find(d => d[0] == id) || set[0]; if (d[0] == now) return; now = d[0];
  $('#tabs').replaceChildren(...set.map(([k, t]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', k == now); b.onclick = () => { history.replaceState(null, '', '#' + k); open(k); }; return b; }));
  demo?.stop?.(); demo = null; panel.parentNode.scrollTop = 0; demo = d[2](); document.documentElement.dataset.ready = now;
};
size(); open(location.hash.slice(1)); addEventListener('hashchange', () => open(location.hash.slice(1)));
