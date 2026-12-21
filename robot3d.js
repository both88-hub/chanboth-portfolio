// ChanBot's 3D body, built from simple shapes with Three.js. robot.js loads this file after the page is ready.
// If a device cannot show 3D, robot.js keeps the flat drawing instead.
import * as T from './lib/three.module.min.js';

const LIME = '#d3ea94', CORAL = '#ff7d58', PINK = '#ff8fa3', DARK = '#0d1024';
const pow = (v, e) => Math.sign(v) * Math.abs(v) ** e;

// A ball pressed towards a box: smaller numbers for e1 and e2 give flatter sides
function pebble(w, h, d, e1, e2, seg = 56) {
  const g = new T.SphereGeometry(1, seg, Math.round(seg * .7)), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = Math.max(-1, Math.min(1, p.getY(i))), r = Math.sqrt(1 - y * y), a = Math.atan2(p.getZ(i), p.getX(i)), k = Math.max(r, 0) ** e1;
    p.setXYZ(i, w * k * pow(Math.cos(a), e2), h * pow(y, e1), d * k * pow(Math.sin(a), e2));
  }
  g.computeVertexNormals();
  return g;
}
// A sheet that lies exactly on the front of a pebble, for the face and the suit
function sheet(w, h, d, e1, e2, sx, sy, gap) {
  const g = new T.PlaneGeometry(sx * 2, sy * 2, 36, 28), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.max(0, 1 - Math.abs(p.getY(i) / h) ** (2 / e1)) ** (e1 / e2) - Math.abs(p.getX(i) / w) ** (2 / e2);
    p.setZ(i, d * Math.max(0, a) ** (e2 / 2) + gap);
  }
  g.computeVertexNormals();
  return g;
}

/* ---------- The face, drawn like a small LED screen ---------- */
function drawFace(c, f) {
  const { eyes, mouth, open, lx, ly, talk, t } = f, L = 128 + lx, R = 256 + lx, Y = 108 + ly;
  c.clearRect(0, 0, 384, 240);
  c.save();
  c.translate(192, 120); c.scale(1.28, 1.28); c.translate(-192, -124); // big, friendly face
  c.lineCap = c.lineJoin = 'round';
  c.fillStyle = c.strokeStyle = LIME;
  c.shadowColor = '#d3ea94aa';
  c.shadowBlur = 12;
  const line = (w, fn) => { c.lineWidth = w; c.beginPath(); fn(); c.stroke(); };
  const blob = (x, y, rx, ry) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
  const eye = (x, rx, ry) => {
    blob(x, Y, rx, Math.max(3, ry * open));
    if (open > .5) { c.save(); c.shadowBlur = 0; c.fillStyle = '#fff'; blob(x - rx * .32, Y - ry * .36, rx * .32, rx * .32); blob(x + rx * .36, Y + ry * .4, rx * .16, rx * .16); c.restore(); }
  };
  const arc = x => line(13, () => { c.moveTo(x - 24, Y + 8); c.quadraticCurveTo(x, Y - 30, x + 24, Y + 8); });
  const heart = x => { const s = 1 + Math.sin(t * 6) * .09; c.save(); c.translate(x, Y); c.scale(s, s); c.fillStyle = c.shadowColor = PINK; c.beginPath(); c.moveTo(0, 28); c.bezierCurveTo(-46, -4, -26, -38, 0, -14); c.bezierCurveTo(26, -38, 46, -4, 0, 28); c.fill(); c.restore(); };
  if (eyes == 'open') { eye(L, 22, 30); eye(R, 22, 30); }
  if (eyes == 'wide') { eye(L, 27, 36); eye(R, 27, 36); }
  if (eyes == 'happy') { arc(L); arc(R); }
  if (eyes == 'heart') { heart(L); heart(R); }
  if (eyes == 'wink') { eye(L, 22, 30); arc(R); }
  if (eyes == 'sleep') [L, R].forEach(x => line(11, () => { c.moveTo(x - 24, Y); c.quadraticCurveTo(x, Y + 18, x + 24, Y); }));
  if (eyes == 'dizzy') [L, R].forEach((x, n) => line(8, () => { for (let a = 0; a < 15; a += .3) { const r = a * 2.1, b = a + t * (n ? -5 : 5); c.lineTo(x + Math.cos(b) * r, Y + Math.sin(b) * r); } }));
  if (eyes == 'sad') {
    [[L, -1], [R, 1]].forEach(([x, s]) => {
      eye(x, 22, 28);
      c.save(); c.shadowBlur = 0; c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(x - 40, Y - 50); c.lineTo(x + 40, Y - 50); c.lineTo(x + 40, Y - 16 + s * 14); c.lineTo(x - 40, Y - 16 - s * 14); c.fill(); c.restore();
    });
    const d = t * .7 % 1; c.save(); c.fillStyle = c.shadowColor = '#8fd0ff'; c.globalAlpha = 1 - d; blob(L - 14, Y + 34 + d * 46, 7, 10); c.restore();
  }
  if (eyes == 'cool') { c.beginPath(); c.roundRect(L - 46, Y - 28, 88, 50, [8, 8, 26, 26]); c.roundRect(R - 42, Y - 28, 88, 50, [8, 8, 26, 26]); c.fill(); line(11, () => { c.moveTo(L - 40, Y - 23); c.lineTo(R + 40, Y - 23); }); c.save(); c.shadowBlur = 0; c.strokeStyle = '#fff'; [L - 24, R - 20].forEach(x => line(7, () => { c.moveTo(x, Y + 6); c.lineTo(x + 16, Y - 12); })); c.restore(); }
  if (eyes == 'think') { eye(L, 21, 26); eye(R, 21, 26); }

  const X = 192 + lx * .8, M = 168 + ly * .8;
  if (talk) { const o = 5 + Math.abs(Math.sin(t * 17) + Math.sin(t * 11)) * 8; blob(X, M, 19, o); }
  else if (mouth == 'smile') line(10, () => { c.moveTo(X - 20, M - 5); c.quadraticCurveTo(X, M + 14, X + 20, M - 5); });
  else if (mouth == 'grin') { c.beginPath(); c.moveTo(X - 30, M - 10); c.lineTo(X + 30, M - 10); c.quadraticCurveTo(X + 26, M + 26, X, M + 26); c.quadraticCurveTo(X - 26, M + 26, X - 30, M - 10); c.fill(); }
  else if (mouth == 'oh') blob(X, M + 4, 12, 16);
  else if (mouth == 'sad') line(10, () => { c.moveTo(X - 18, M + 10); c.quadraticCurveTo(X, M - 10, X + 18, M + 10); });
  else if (mouth == 'side') line(10, () => { c.moveTo(X - 6, M + 4); c.quadraticCurveTo(X + 10, M + 8, X + 24, M - 4); });
  else if (mouth == 'wave') line(9, () => { for (let i = -24; i <= 24; i += 4) c.lineTo(X + i, M + Math.sin(i * .28 + t * 6) * 6); });
  if (eyes == 'sleep') { c.save(); c.font = '700 34px Figtree,sans-serif'; const z = t * .5 % 1; c.globalAlpha = 1 - z; c.fillText('z', R + 24 + z * 14, Y - 26 - z * 34); c.restore(); }
  else if (eyes != 'cool') { c.save(); c.shadowBlur = 0; c.fillStyle = PINK; c.globalAlpha = eyes == 'heart' || eyes == 'happy' ? .95 : .7; blob(76 + lx * .5, 152 + ly * .5, 20, 12); blob(308 + lx * .5, 152 + ly * .5, 20, 12); c.restore(); }
  c.restore();
}
function drawSuit(c) {
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(70, 0); c.lineTo(186, 0); c.lineTo(128, 176); c.fill();
  c.fillStyle = '#dfe4fb'; c.beginPath(); c.moveTo(70, 0); c.lineTo(112, 0); c.lineTo(122, 34); c.lineTo(96, 52); c.moveTo(186, 0); c.lineTo(144, 0); c.lineTo(134, 34); c.lineTo(160, 52); c.fill();
  c.fillStyle = '#11142b'; c.beginPath(); c.moveTo(114, 24); c.lineTo(142, 24); c.lineTo(135, 46); c.lineTo(148, 122); c.lineTo(128, 150); c.lineTo(108, 122); c.lineTo(121, 46); c.fill();
  c.fillStyle = '#3a469f'; [[70, 0, 34, 0, 30, 62, 56, 60, 48, 80, 128, 184], [186, 0, 222, 0, 226, 62, 200, 60, 208, 80, 128, 184]].forEach(a => { c.beginPath(); for (let i = 0; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]); c.fill(); });
  c.fillStyle = CORAL; c.beginPath(); c.arc(128, 206, 7, 0, 7); c.arc(128, 236, 7, 0, 7); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(182, 104); c.lineTo(214, 98); c.lineTo(206, 84); c.lineTo(198, 92); c.lineTo(190, 84); c.fill();
}

/* ---------- Feelings: a face and a way to hold the body (t = seconds since it began) ---------- */
const s = Math.sin, rest = { yaw: 0, pitch: 0, roll: 0, lean: 0, hop: 0, spin: 0, rz: .3, rx: 0, re: -.35, lz: .3, lx: 0, le: -.35, follow: 1 };
const moods = {
  '': { eyes: 'open', mouth: 'smile', pose: t => ({ rz: .3 + s(t * 1.6) * .04, lz: .3 + s(t * 1.6) * .04 }) },
  happy: { eyes: 'happy', mouth: 'grin', pose: t => ({ roll: -.1, rz: 2.35 + s(t * 11) * .3, re: -.25, lz: .5, hop: Math.abs(s(t * 5.5)) * .05 }) },
  excited: { eyes: 'happy', mouth: 'grin', pose: t => ({ hop: Math.abs(s(t * 6.5)) * .32, rz: 2.5 + s(t * 13) * .22, lz: 2.5 + s(t * 13 + 1) * .22, pitch: -.12 }) },
  love: { eyes: 'heart', mouth: 'smile', pose: t => ({ roll: s(t * 2.6) * .15, lean: s(t * 2.6) * .07, rz: .2, lz: .2, rx: -1.05, lx: -1.05, re: -1.25, le: -1.25, follow: .4 }) },
  sad: { eyes: 'sad', mouth: 'sad', pose: t => ({ pitch: .26, roll: .07, rz: .1, lz: .1, re: -.1, le: -.1, hop: -.05, yaw: s(t * 1.8) * .1, follow: .2 }) },
  wow: { eyes: 'wide', mouth: 'oh', pose: () => ({ pitch: -.14, rz: 1.15, lz: 1.15, re: -.6, le: -.6, hop: .07 }) },
  think: { eyes: 'think', mouth: 'side', look: [16, -16], pose: t => ({ roll: .16, pitch: -.08, rz: .1, rx: -1.25, re: -1.35 + s(t * 7) * .1, follow: .2 }) },
  sleep: { eyes: 'sleep', mouth: 'smile', pose: t => ({ pitch: .24 + s(t * 1.3) * .07, roll: .13, rz: .12, lz: .12, re: -.1, le: -.1, hop: -.04, follow: 0 }) },
  dizzy: { eyes: 'dizzy', mouth: 'wave', pose: t => ({ roll: s(t * 6) * .2, pitch: s(t * 6 + 1.6) * .13, lean: s(t * 3) * .09, rz: .9, lz: .9, follow: 0 }) },
  cool: { eyes: 'cool', mouth: 'side', pose: t => ({ roll: -.08, pitch: -.07 + Math.abs(s(t * 4)) * .05, rz: .8, re: -1.75, lz: .8, le: -1.75 }) },
  wink: { eyes: 'wink', mouth: 'smile', pose: () => ({ roll: -.15, rz: 1.75, re: -.9 }) },
  dance: { eyes: 'happy', mouth: 'grin', pose: t => ({ spin: t > 2.4 && t < 3.4 ? (1 - Math.cos((t - 2.4) * Math.PI)) * Math.PI : t >= 3.4 ? Math.PI * 2 : 0, lean: s(t * 7) * .15, roll: -s(t * 7) * .2, hop: Math.abs(s(t * 7)) * .13, rz: 1.45 + s(t * 7) * 1.05, lz: 1.45 - s(t * 7) * 1.05, re: -.4, le: -.4, follow: .2 }) }
};
export const feelings = Object.keys(moods).filter(Boolean);

export async function build(calm, pause = async () => {}) { // pause: a short break between steps, so the page never freezes

  const gl = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  gl.setPixelRatio(Math.min(2, devicePixelRatio || 1) * 1.15);
  gl.toneMapping = T.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.12;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(25, 1, .1, 40);
  cam.position.set(0, 1.42, 11.5);
  cam.lookAt(0, 1.2, 0);

  // Soft studio lights that show as reflections on the shiny shell
  const studio = new T.Scene();
  studio.background = new T.Color('#7f8bd0');
  [[0, 5, 1, 7, 3, '#ffffff', 7], [-5, 1.5, 3, 2.5, 5, '#ffffff', 4.5], [5, 1, 1, 2, 5, '#c5d0ff', 3], [0, -4, 0, 8, 8, '#555f9c', 1]].forEach(([x, y, z, w, h, col, k]) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(k), side: T.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m);
  });
  await pause();
  const pm = new T.PMREMGenerator(gl);
  scene.environment = pm.fromScene(studio, .035).texture;
  pm.dispose();
  const key = new T.DirectionalLight('#fff', 1.5); key.position.set(-3, 6, 6); scene.add(key);
  const rim = new T.DirectionalLight('#8ea0ff', 1.6); rim.position.set(4, 2, -4); scene.add(rim);

  await pause();
  const shiny = (color, roughness = .28, metalness = 0, more = {}) => new T.MeshPhysicalMaterial({ color, roughness, metalness, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: .8, ...more });
  const white = shiny('#f4f6ff'), navy = shiny('#1b2260', .34, .1), steel = new T.MeshStandardMaterial({ color: '#596080', roughness: .32, metalness: .9 }), coral = shiny(CORAL, .3), glass = shiny('#0b0e20', .08, .2, { envMapIntensity: .55 });
  const lampMat = new T.MeshStandardMaterial({ color: CORAL, emissive: CORAL, emissiveIntensity: .6, roughness: .3 }), ringMat = new T.MeshBasicMaterial({ color: LIME, toneMapped: false });
  const put = (parent, geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  const canvasMap = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4; return [c.getContext('2d'), map]; };

  const body = new T.Group(), torso = new T.Group(), head = new T.Group();
  scene.add(body); body.add(torso); torso.add(head);

  // Head: shell, glass visor, face, ear pads with light rings, antenna
  head.position.y = .86;
  put(head, pebble(1.2, .9, .88, .58, .62, 72), white, 0, .84);
  put(head, pebble(.97, .65, .36, .5, .5), glass, 0, .82, .6);
  const [face, faceMap] = canvasMap(384, 240);
  put(head, sheet(.97, .65, .36, .5, .5, .86, .54, .014), new T.MeshBasicMaterial({ map: faceMap, transparent: true, toneMapped: false }), 0, .82, .6);
  for (const k of [-1, 1]) {
    const pad = put(head, new T.CylinderGeometry(.33, .36, .2, 40), coral, k * 1.22, .82); pad.rotation.z = Math.PI / 2;
    const cap = put(head, new T.CylinderGeometry(.2, .24, .1, 32), white, k * 1.35, .82); cap.rotation.z = -k * Math.PI / 2;
    const ring = put(head, new T.TorusGeometry(.265, .022, 10, 40), ringMat, k * 1.325, .82); ring.rotation.y = Math.PI / 2;
  }
  put(head, new T.CylinderGeometry(.13, .19, .1, 28), steel, 0, 1.75);
  const mast = new T.Group(); mast.position.y = 1.78; head.add(mast);
  put(mast, new T.CylinderGeometry(.035, .045, .34, 16), steel, 0, .16);
  put(mast, new T.SphereGeometry(.13, 28, 20), lampMat, 0, .4);

  // Neck joint and the suit
  put(torso, new T.CylinderGeometry(.24, .3, .3, 28), steel, 0, .8);
  [.74, .84].forEach(y => { const r = put(torso, new T.TorusGeometry(.275, .028, 10, 36), glass, 0, y); r.rotation.x = Math.PI / 2; });
  const tb = [.7, .66, .52, .72, .86];
  put(torso, pebble(...tb), navy, 0, .14);
  const [suit, suitMap] = canvasMap(256, 256);
  drawSuit(suit);
  put(torso, sheet(...tb, .47, .52, .012), new T.MeshStandardMaterial({ map: suitMap, transparent: true, roughness: .5, envMapIntensity: .8 }), 0, .14);
  const belt = put(torso, new T.TorusGeometry(.5, .05, 12, 48), steel, 0, -.44); belt.rotation.x = Math.PI / 2; belt.scale.y = .76;

  // Arms: shoulder ball, sleeve, elbow ball, sleeve, cuff, hand with fingers
  const arm = side => {
    const flip = new T.Group(); flip.scale.x = side; torso.add(flip);
    const up = new T.Group(); up.position.set(.74, .46, 0); flip.add(up);
    put(up, new T.SphereGeometry(.2, 28, 20), steel);
    put(up, new T.CapsuleGeometry(.165, .2, 8, 24), navy, 0, -.26);
    const low = new T.Group(); low.position.y = -.5; up.add(low);
    put(low, new T.SphereGeometry(.14, 24, 18), steel);
    put(low, new T.CapsuleGeometry(.155, .14, 8, 24), navy, 0, -.2);
    const cuff = put(low, new T.TorusGeometry(.125, .05, 12, 30), white, 0, -.37); cuff.rotation.x = Math.PI / 2;
    put(low, new T.SphereGeometry(.19, 28, 22), white, 0, -.53).scale.set(1, 1, .8);
    [-.11, 0, .11].forEach((x, i) => { const f = put(low, new T.CapsuleGeometry(.058, .1, 6, 14), white, x, -.71 + Math.abs(i - 1) * .025); f.rotation.z = x * 1.6; });
    put(low, new T.CapsuleGeometry(.058, .1, 6, 14), white, -.2, -.52, .03).rotation.z = -.75;
    return { up, low };
  };
  const right = arm(1), left = arm(-1);

  // Legs and boots
  for (const k of [-1, 1]) {
    put(body, new T.CylinderGeometry(.13, .13, .26, 24), steel, k * .27, -.6);
    put(body, pebble(.27, .2, .36, .7, .85, 36), white, k * .28, -.82, .07);
    put(body, pebble(.285, .06, .375, .6, .85, 36), navy, k * .28, -.97, .07);
  }
  // Soft shadow on the floor
  const [sh, shMap] = canvasMap(128, 128), gr = sh.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, '#0a0e2c88'); gr.addColorStop(1, '#0a0e2c00'); sh.fillStyle = gr; sh.fillRect(0, 0, 128, 128);
  const shade = put(scene, new T.PlaneGeometry(2.5, .5), new T.MeshBasicMaterial({ map: shMap, transparent: true, depthWrite: false, toneMapped: false }), 0, -1.08, -.3);

  await pause();
  await gl.compileAsync(scene, cam);
  await pause();

  /* ---------- Movement ---------- */
  const now = { ...rest }, eyes = { x: 0, y: 0 }, aim = { x: 0, y: 0 }, f = { eyes: 'open', mouth: 'smile', open: 1, lx: 0, ly: 0, talk: false, t: 0 };
  let mood = moods[''], since = 0, clock = 0, blinkAt = 2, talkTo = 0, last = 0, drawn = '', visible = true, raf = 0, busyTo = 0, W = 0, H = 0;
  const step = (time, jump) => {
    const dt = Math.min(.05, (time - last) / 1000 || .016); last = time; clock += dt;
    const t = clock - since, want = { ...rest, ...mood.pose(calm ? .3 : t) }, k = jump ? 1 : 1 - Math.exp(-dt * 11);
    for (const n in now) now[n] = n == 'spin' ? want.spin : now[n] + (want[n] - now[n]) * k;
    eyes.x += (aim.x - eyes.x) * k; eyes.y += (aim.y - eyes.y) * k;
    const breathe = calm ? 0 : s(clock * 1.9), g = now.follow;
    head.rotation.set(now.pitch + eyes.y * .26 * g, now.yaw + eyes.x * .5 * g, now.roll);
    torso.rotation.set(0, eyes.x * .16 * g, now.lean);
    torso.position.y = breathe * .018;
    body.position.y = now.hop; body.rotation.y = now.spin;
    mast.rotation.z = -now.roll * .7 + (calm ? 0 : s(clock * 3.1) * .05);
    right.up.rotation.set(now.rx, 0, now.rz); right.low.rotation.set(now.rx < -.5 ? now.re : 0, 0, now.rx < -.5 ? 0 : now.rz > 1 ? -now.re : now.re);
    left.up.rotation.set(now.lx, 0, now.lz); left.low.rotation.set(now.lx < -.5 ? now.le : 0, 0, now.lx < -.5 ? 0 : now.lz > 1 ? -now.le : now.le);
    lampMat.emissiveIntensity = mood == moods.think ? .5 + Math.abs(s(clock * 8)) * 1.8 : f.talk ? .6 + Math.abs(s(clock * 13)) : .6 + breathe * .2;
    shade.scale.setScalar(1 - now.hop * .9); shade.material.opacity = 1 - Math.max(0, now.hop) * 1.6;

    // Blink, and close the eyes for a moment when the feeling changes
    if (clock > blinkAt + .16) blinkAt = clock + 2 + Math.random() * 3.5;
    f.open = !calm && clock > blinkAt ? Math.abs((clock - blinkAt) / .08 - 1) : 1;
    f.eyes = mood.eyes; f.mouth = mood.mouth; f.talk = clock < talkTo;
    f.lx = Math.round(mood.look ? mood.look[0] : eyes.x * 13 * g); f.ly = Math.round(mood.look ? mood.look[1] : eyes.y * 9 * g);
    f.t = clock;
    const live = f.talk || /heart|dizzy|sad|sleep/.test(f.eyes), id = [f.eyes, f.mouth, f.open.toFixed(1), f.lx, f.ly, live ? Math.round(clock * 30) : ''].join();
    if (id != drawn) { drawn = id; drawFace(face, f); faceMap.needsUpdate = true; }
    gl.render(scene, cam);
  };
  const loop = time => {
    raf = visible ? requestAnimationFrame(loop) : 0;
    const quiet = mood == moods[''] && !f.talk && Math.abs(aim.x - eyes.x) + Math.abs(aim.y - eyes.y) < .02;
    if (time - last < (time < busyTo ? (innerWidth < 681 ? 110 : 30) : quiet ? 30 : 15)) return; // at most 60 pictures a second, and 30 while resting or scrolling
    step(time);
  };
  const wake = () => { if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };

  return {
    canvas: gl.domElement,
    size(w, h) { if (w == W && h == H) return; W = w; H = h; gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); step(performance.now()); },
    feel(name) { const m = moods[name] || moods['']; if (m == mood && name != 'dance') return; mood = m; since = clock; if (!calm) blinkAt = clock; },
    look(x, y) { aim.x = x; aim.y = y; },
    talk(ms) { if (!calm) talkTo = clock + ms / 1000; },
    busy() { busyTo = performance.now() + 150; }, // the page is scrolling: leave more time for it
    show(on) { visible = on; if (on) wake(); },
    still(name) { this.feel(name); for (let i = 0; i < 40; i++) step(last + 40); step(last + 1, true); }, // used by tests
    start() { step(performance.now(), true); wake(); }
  };
}
