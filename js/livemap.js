// Live delivery map: downtown San Diego from OpenStreetMap, zones and couriers from the Sweed delivery mocks.
// A simulation on real streets. © OpenStreetMap contributors (ODbL).
import * as THREE from './three.module.min.js';
import { OrbitControls } from './OrbitControls.js';
import { mergeGeometries } from './BufferGeometryUtils.js';

const COL = {
  ground: 0xe3e1dc, road: 0xfbfaf7, fwy: 0xffffff, bld: 0xdedbd4, park: 0xd3e0cc,
  yellow: 0xf5b641, green: 0x22a25c, gray: 0x8d8f99, red: 0xe23a4e, teal: 0x1b7073,
  onway: 0xf5b641, stopped: 0x111111, sched: 0xffffff, ready: 0x111111, failed: 0xe23a4e, idle: 0xffffff, rove: 0x2ba9d8, ret: 0x22a25c, emerg: 0xe23a4e, done: 0x22a25c, active: 0xf5b641, express: 0x2ba9d8
};
// zones drawn after the mocks (local metres, x east, y north)
// order pins follow the Sweed dispatch legend: active yellow, express blue, delivered green
const PINC = [COL.active, COL.active, COL.express, COL.active];
const ZONES = [
  { id: 'Zone #1', c: COL.yellow, a: .34, p: [[-735, 2], [118, 2], [118, 210], [30, 300], [-300, 330], [-735, 330]] },
  { id: 'Zone #2', c: COL.green, a: .24, p: [[-735, -465], [292, -465], [292, 2], [-735, 2]] },
  { id: 'Zone #3', c: COL.green, a: .24, p: [[292, -820], [900, -820], [900, -232], [292, -232]] },
  { id: 'Zone #4', c: COL.gray, a: .2, off: 1, p: [[-735, -820], [292, -820], [292, -465], [-735, -465]] }
];
const EXC = [
  { id: 'Exception: Student campus', p: [[305, -62], [560, -62], [560, -232], [305, -232]] }
];
const LABELS = [];

const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

function shapeOf(pts) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return s; }
function flat(geo, y) { geo.rotateX(-Math.PI / 2); geo.translate(0, y, 0); return geo; }

function ribbon(pts, w, y) {           // polyline -> flat strip, in order, 6 vertices per segment
  const pos = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    let dx = x2 - x1, dy = y2 - y1; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    const nx = -dy * w / 2, ny = dx * w / 2, ex = dx * w / 2, ey = dy * w / 2;
    const a = [x1 - nx - ex, y1 - ny - ey], b = [x1 + nx - ex, y1 + ny - ey], c = [x2 + nx + ex, y2 + ny + ey], d = [x2 - nx + ex, y2 - ny + ey];
    for (const q of [a, c, b, a, d, c]) pos.push(q[0], y, -q[1]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return g;
}

export async function initLiveMap(root) {
  const data = await fetch(root.dataset.src || 'js/sdmap.json').then(r => r.json());
  const touch = matchMedia('(hover: none)').matches;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = root.querySelector('.lm-stage');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!window.LM_CAPTURE });
  renderer.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.5 : 2));
  stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const bg = new THREE.Color(root.dataset.bg || '#ecebe8');
  scene.fog = new THREE.Fog(bg, 2200, 4200);
  if (window.LM_CAPTURE && window.LM_CAPTURE.fog) { scene.fog.near = window.LM_CAPTURE.fog[0]; scene.fog.far = window.LM_CAPTURE.fog[1]; }
  const cam = new THREE.PerspectiveCamera(32, 1, 10, 8000);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcfcac0, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(-600, 900, 400); scene.add(sun);

  // ground, parks, roads
  const [X0, X1, Y0, Y1] = data.box, cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.MeshBasicMaterial({ color: COL.ground })); const TH = { ground: ground.material };
  ground.rotation.x = -Math.PI / 2; ground.position.set(cx, -.5, -cy); scene.add(ground);
  const parks = data.P.map(f => { const p = []; for (let i = 0; i < f.length; i += 2) p.push([f[i], f[i + 1]]); return flat(new THREE.ShapeGeometry(shapeOf(p)), .1); });
  if (parks.length) { const pm = new THREE.Mesh(mergeGeometries(parks), new THREE.MeshBasicMaterial({ color: COL.park })); TH.park = pm.material; scene.add(pm); }
  const W = { 1: 3, 2: 8, 3: 10, 4: 12, 5: 16 }, rg = { 0: [], 1: [] };
  for (const r of data.R) { const p = []; for (let i = 1; i < r.length; i += 2) p.push([r[i], r[i + 1]]); rg[r[0] === 5 ? 1 : 0].push(ribbon(p, W[r[0]], r[0] === 5 ? .4 : .25)); }
  { const rm = new THREE.Mesh(mergeGeometries(rg[0]), new THREE.MeshBasicMaterial({ color: COL.road })); TH.road = rm.material; scene.add(rm); }
  if (rg[1].length) { const fm = new THREE.Mesh(mergeGeometries(rg[1]), new THREE.MeshBasicMaterial({ color: COL.fwy })); TH.fwy = fm.material; scene.add(fm); }

  // street names, flat on the ground
  const lg = new THREE.Group(); scene.add(lg);
  for (const [name, x1, y1, x2, y2] of (data.L || [])) {
    const c = document.createElement('canvas'), fs = 44, ctx = c.getContext('2d');
    ctx.font = `500 ${fs}px "Inter Tight", Inter, Arial`; const tw = Math.ceil(ctx.measureText(name).width) + 16;
    c.width = tw; c.height = fs + 16; const g = c.getContext('2d');
    g.font = `500 ${fs}px "Inter Tight", Inter, Arial`; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = 'rgba(251,250,247,.95)'; g.fillStyle = '#7d7b74';
    g.strokeText(name, 8, c.height / 2); g.fillText(name, 8, c.height / 2);
    const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4;
    const L = Math.hypot(x2 - x1, y2 - y1), h = 17, w = h * tw / c.height;
    if (w > L * 1.6) continue;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    let ang = Math.atan2(y2 - y1, x2 - x1); if (ang > Math.PI / 2) ang -= Math.PI; if (ang < -Math.PI / 2) ang += Math.PI;
    mesh.rotation.x = -Math.PI / 2; mesh.rotation.z = ang; mesh.position.set((x1 + x2) / 2, 1.4, -(y1 + y2) / 2); lg.add(mesh);
  }

  // buildings
  const bl = [];
  for (const b of data.B) {
    const p = []; for (let i = 1; i < b.length; i += 2) p.push([b[i], b[i + 1]]);
    let area = 0; for (let i = 0; i < p.length; i++) { const [a1, a2] = p[i], [b1, b2] = p[(i + 1) % p.length]; area += a1 * b2 - b1 * a2; }
    const h = b[0] || Math.min(28, 7 + Math.sqrt(Math.abs(area)) * .18 + (Math.abs(p[0][0] * 7 + p[0][1] * 13) % 9));
    const g = new THREE.ExtrudeGeometry(shapeOf(p), { depth: h * .75, bevelEnabled: false }); g.rotateX(-Math.PI / 2); bl.push(g);
  }
  const blds = new THREE.Mesh(mergeGeometries(bl), new THREE.MeshLambertMaterial({ color: COL.bld })); scene.add(blds); TH.bld = blds.material;

  // zones and exceptions
  const zg = new THREE.Group(), eg = new THREE.Group(); scene.add(zg, eg);
  const outline = (p, c, y, w) => new THREE.Mesh(ribbon([...p, p[0]], w, y), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .9, depthWrite: false }));
  for (const z of ZONES) {
    zg.add(new THREE.Mesh(flat(new THREE.ShapeGeometry(shapeOf(z.p)), .8), new THREE.MeshBasicMaterial({ color: z.c, transparent: true, opacity: z.a, depthWrite: false })));
    zg.add(outline(z.p, z.c, .9, 7));
  }
  for (const e of EXC) {
    eg.add(new THREE.Mesh(flat(new THREE.ShapeGeometry(shapeOf(e.p)), 1), new THREE.MeshBasicMaterial({ color: COL.red, transparent: true, opacity: .3, depthWrite: false })));
    eg.add(outline(e.p, COL.red, 1.1, 5));
  }

  // store
  const [sx, sy] = data.S;
  const store = new THREE.Group(); store.position.set(sx, 0, -sy); scene.add(store);
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 90, 24), new THREE.MeshLambertMaterial({ color: COL.teal })); pillar.position.y = 45; store.add(pillar);
  const halo = new THREE.Mesh(new THREE.RingGeometry(20, 26, 48), new THREE.MeshBasicMaterial({ color: COL.teal, transparent: true, opacity: .6, depthWrite: false })); halo.rotation.x = -Math.PI / 2; halo.position.y = 1.5; store.add(halo);

  // couriers, routes, orders
  const cg = new THREE.Group(), og = new THREE.Group(); scene.add(cg, og);
  // low-poly delivery van: proportions first, body / glass / wheels as separate parts
  const vBody = new THREE.BoxGeometry(36, 15, 18), vCab = new THREE.BoxGeometry(12, 9, 17), vGlass = new THREE.BoxGeometry(2, 6, 15),
        vWheel = new THREE.CylinderGeometry(4.2, 4.2, 3, 14), mDark = new THREE.MeshLambertMaterial({ color: 0x1a1a1a }), mGlass = new THREE.MeshLambertMaterial({ color: 0x2b3a40 });
  vWheel.rotateX(Math.PI / 2);
  function van(mat) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(vBody, mat); body.position.set(-4, 11.5, 0); g.add(body);
    body.add(new THREE.LineSegments(new THREE.EdgesGeometry(vBody), new THREE.LineBasicMaterial({ color: 0x111111 })));
    const cab = new THREE.Mesh(vCab, mat); cab.position.set(19, 8.5, 0); g.add(cab);
    const gl = new THREE.Mesh(vGlass, mGlass); gl.position.set(25.2, 10, 0); g.add(gl);
    for (const [x, z] of [[-14, 9], [-14, -9], [17, 9], [17, -9]]) { const w = new THREE.Mesh(vWheel, mDark); w.position.set(x, 4.2, z); g.add(w); }
    g.scale.setScalar(1.15); return g;
  }
  const carGeo = null, pinHead = new THREE.SphereGeometry(13, 24, 16), pinStem = new THREE.ConeGeometry(11.3, 26, 24, 1, true);
  const C = data.C.map((c, k) => {
    const pts = c.r, cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const rove = k === data.C.length - 1;
    const base = rove ? COL.rove : COL.onway;
    const plan = new THREE.Mesh(ribbon(pts, 7, 1.6), new THREE.MeshBasicMaterial({ color: base, transparent: true, opacity: .35, depthWrite: false }));
    const doneG = ribbon(pts, 12, 1.8); const done = new THREE.Mesh(doneG, new THREE.MeshBasicMaterial({ color: base, transparent: true, opacity: .95, depthWrite: false }));
    doneG.setDrawRange(0, 0);
    const mat = new THREE.MeshLambertMaterial({ color: base });
    const car = van(mat);
    const ring = new THREE.Mesh(new THREE.RingGeometry(16, 20, 40), new THREE.MeshBasicMaterial({ color: COL.emerg, transparent: true, opacity: 0, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 2;
    cg.add(plan, done, car, ring);
    let j0 = 0; const stops = c.s.map(i => {
      const g = new THREE.Group(); const [x, y] = pts[i]; g.position.set(x, 0, -y);
      const m = new THREE.MeshLambertMaterial({ color: 0xffffff }); const head = new THREE.Mesh(pinHead, m); head.position.y = 40; m.side = THREE.DoubleSide;
      const stem = new THREE.Mesh(pinStem, m); stem.rotation.x = Math.PI; stem.position.y = 20.6;
      const pc = PINC[(k * 3 + j0++) % 4]; m.color.setHex(pc); g.add(head, stem); g.scale.setScalar(.001); og.add(g); return { g, m, i, d: cum[i], pc };
    });
    return { pts, cum, len: cum[cum.length - 1], plan, done, doneG, car, mat, ring, stops, base, rove, off: k * 9.5, speed: 34 + (k % 3) * 6 };
  });

  // orders waiting in the store, not on a trip yet: black pins (Ready for dispatch)
  const readyPins = [];
  C.slice(0, 3).forEach((c, k) => { const i = Math.floor(c.pts.length * (.3 + k * .17)); const [x, y] = c.pts[i];
    const m = new THREE.MeshLambertMaterial({ color: COL.ready }); const g = new THREE.Group(); g.position.set(x + 26, 0, -y - 22);
    const head = new THREE.Mesh(pinHead, m); head.position.y = 40; const stem = new THREE.Mesh(pinStem, m); stem.rotation.x = Math.PI; stem.position.y = 20.6; m.side = THREE.DoubleSide;
    g.add(head, stem); og.add(g); readyPins.push(g); });
  // late badge: a white circle with "!" over a van that runs late
  const lateTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 96; const g = cv.getContext('2d');
    g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 8; g.beginPath(); g.arc(48, 48, 40, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#111'; g.font = '700 58px "Inter Tight", Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 48, 52);
    const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; return t; })();
  C.forEach(c => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: lateTex, depthTest: false, transparent: true })); sp.scale.set(22, 22, 1); sp.renderOrder = 9; sp.visible = false; cg.add(sp); c.late = sp; });

  // status bubbles over couriers (capture only)
  const BUB = !!(window.LM_CAPTURE && window.LM_CAPTURE.bubbles);
  const NAMES = ['John Doe', 'Jane Roe', 'Alex Kim', 'Sam Lee', 'Maria Diaz', 'Leo Park', 'Nina Cole'], TRIPS = ['#82382', '#53248', '#61907', '#47215', '#90433', '#38562', '#72014'];
  function bubTex(top, txt, bgc) {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    g.font = '500 30px "Inter Tight", Inter, Arial'; const w1 = g.measureText(top).width; g.font = '600 42px "Inter Tight", Inter, Arial'; const w2 = g.measureText(txt).width;
    const w = Math.ceil(Math.max(w1, w2)) + 52, h = 112; c.width = w; c.height = h; const r = 18;
    g.fillStyle = bgc; g.beginPath(); g.moveTo(r, 4); g.arcTo(w - 4, 4, w - 4, h - 4, r); g.arcTo(w - 4, h - 4, 4, h - 4, r); g.arcTo(4, h - 4, 4, 4, r); g.arcTo(4, 4, w - 4, 4, r); g.fill();
    const base = new THREE.Color(bgc), dk = base.clone().multiplyScalar(0.18), mid = base.clone().multiplyScalar(0.36);
    g.textBaseline = 'alphabetic'; g.font = '500 30px "Inter Tight", Inter, Arial'; g.fillStyle = '#' + mid.getHexString(); g.fillText(top, 26, 42);
    g.font = '600 42px "Inter Tight", Inter, Arial'; g.fillStyle = '#' + dk.getHexString(); g.fillText(txt, 26, 88);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return { t, a: w / h };
  }
  if (BUB) C.forEach((c, k) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false, transparent: true })); sp.renderOrder = 10; c.bub = sp; c.bubKey = ''; scene.add(sp); });
  function setBub(c, key, txt, col) {
    const hex = '#' + new THREE.Color(c.col).getHexString(); key += hex; if (c.bubKey === key) return; c.bubKey = key; const ki = C.indexOf(c);
    const b = bubTex(NAMES[ki % 7] + ' · ' + TRIPS[ki % 7], txt, hex === '#111111' ? '#d9d6cf' : hex);
    if (c.bub.material.map) c.bub.material.map.dispose(); c.bub.material.map = b.t; c.bub.material.needsUpdate = true; c.bubA = b.a;
  }

  // HUD
  const q = s => root.querySelector(s);
  const hud = { way: q('[data-k=way]'), stop: q('[data-k=stop]'), rove: q('[data-k=rove]'), done: q('[data-k=done]') };
  let delivered = 37;
  const layers = { zones: zg, exc: eg, cour: cg, ord: og, bld: blds };
  root.querySelectorAll('[data-layer]').forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); layers[b.dataset.layer].visible = on;
    if (b.dataset.layer === 'cour') store.visible = true;
  }));
  const labels = LABELS.map(([t, x, y]) => { const e = document.createElement('span'); e.className = 'lm-lab'; e.textContent = t; q('.lm-labs').appendChild(e); return { e, v: new THREE.Vector3(x, 2, -y) }; });
  const zlab = ZONES.map(z => { const e = document.createElement('span'); e.className = 'lm-lab z' + (z.off ? ' off' : ''); e.textContent = z.id + (z.off ? ' · disabled' : ''); q('.lm-labs').appendChild(e);
    const xs = z.p.map(p => p[0]), ys = z.p.map(p => p[1]); return { e, v: new THREE.Vector3((Math.min(...xs) + Math.max(...xs)) / 2, 2, -(Math.min(...ys) + Math.max(...ys)) / 2) }; });

  // click a van to see who drives it and where it is
  const tip = document.createElement('div'); tip.className = 'lm-tip'; q('.lm-stage').appendChild(tip); let tipC = null, tipT = 0;
  const ray = new THREE.Raycaster(), mp = new THREE.Vector2();
  renderer.domElement.addEventListener('click', e => {
    const r = renderer.domElement.getBoundingClientRect(); mp.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mp, cam); let best = null, bd = 1e9;
    for (const c of C) { const v3 = c.car.position.clone(); v3.y = 12; const pr = v3.clone().project(cam); const dd = Math.hypot(pr.x - mp.x, (pr.y - mp.y) * r.height / r.width); if (dd < bd) { bd = dd; best = c; } }
    if (best && bd < (touch ? .16 : .06)) { tipC = best; tipT = performance.now(); root.dispatchEvent(new Event('lm-used')); } else tipC = null;
  });
  function placeTip() {
    if (!tipC || performance.now() - tipT > 5000) { tip.style.opacity = 0; return; }
    const ki = C.indexOf(tipC); tip.innerHTML = '<small>' + NAMES[ki % 7] + ' · ' + TRIPS[ki % 7] + '</small>' + tipC.st;
    const v3 = tipC.car.position.clone(); v3.y = 30; v3.project(cam);
    tip.style.opacity = 1; tip.style.transform = `translate(${(v3.x + 1) / 2 * stage.clientWidth}px,${(1 - v3.y) / 2 * stage.clientHeight}px) translate(-50%,-115%)`;
  }

  // camera and controls
  const target = new THREE.Vector3(cx - 20, 0, -cy + 40);
  const controls = new OrbitControls(cam, renderer.domElement);
  controls.target.copy(target); controls.enableDamping = true; controls.addEventListener('start', () => root.dispatchEvent(new Event('lm-used'))); controls.enableZoom = false; controls.enablePan = false;
  controls.minPolarAngle = .35; controls.maxPolarAngle = 1.05; controls.autoRotate = false;
  if (touch) renderer.domElement.style.touchAction = 'pan-y';   // вертикальный свайп листает страницу, горизонтальный крутит город
  cam.position.set(target.x - 500, 1900, target.z + 1150);
  let intro = still ? 1 : 0;
  const camEnd = cam.position.clone(), camStart = new THREE.Vector3(target.x, 2600, target.z + 60);

  function resize() { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < 700 ? 46 : 32; cam.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(stage); resize();

  const v = new THREE.Vector3();
  function place(list) {
    const w = stage.clientWidth, h = stage.clientHeight;
    for (const l of list) { v.copy(l.v).project(cam); const vis = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
      l.e.style.opacity = vis ? 1 : 0; l.e.style.transform = `translate(${(v.x + 1) / 2 * w}px,${(1 - v.y) / 2 * h}px) translate(-50%,-50%)`; }
  }

  let t0 = performance.now(), last = t0, running = false, simT = 0;
  function frame(now) {
    if (!running) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now; simT += still ? 0 : dt;
    if (intro < 1) { intro = Math.min(1, intro + dt / 3.2); cam.position.lerpVectors(camStart, camEnd, ease(intro)); cam.lookAt(target); }
    else controls.update();
    tick();
    requestAnimationFrame(frame);
  }
  function tick() {
    halo.scale.setScalar(1 + .25 * Math.sin(simT * 3));
    let n = { way: 0, stop: 0, rove: 0 };
    for (const c of C) {
      const ci = C.indexOf(c), PAUSE = ci === 1 ? 3.5 : 0;   // courier 2 stops mid-trip once a cycle (Stopped)
      const cycle = c.len / c.speed + c.stops.length * 2.2 + 3 + PAUSE;   // driving + stop dwell + rest at store
      let t = ((simT + c.off) % cycle);
      const P0 = cycle * .22, paused = PAUSE > 0 && t > P0 && t < P0 + PAUSE;
      const tm = PAUSE > 0 && t > P0 ? t - Math.min(t - P0, PAUSE) : t;
      // travelled distance with dwell at each stop
      let d = 0, state = c.rove ? 'rove' : 'way', tt = tm;
      let k = 0;
      for (; k <= c.stops.length; k++) {
        const segEnd = k < c.stops.length ? c.stops[k].d : c.len, segStart = k ? c.stops[k - 1].d : 0, dur = (segEnd - segStart) / c.speed;
        if (tt < dur) { d = segStart + tt * c.speed; break; }
        tt -= dur;
        if (k < c.stops.length) { if (tt < 2.2) { d = segEnd; state = 'stop'; break; } tt -= 2.2; }
        else { d = c.len; state = 'idle'; }
      }
      // position
      let i = 1; while (i < c.cum.length - 1 && c.cum[i] < d) i++;
      const s0 = c.cum[i - 1], s1 = c.cum[i], kk = s1 > s0 ? (d - s0) / (s1 - s0) : 0;
      const [x0, y0] = c.pts[i - 1], [x1, y1] = c.pts[i];
      c.car.position.x = lerp(x0, x1, kk); c.car.position.z = -lerp(y0, y1, kk);
      const ang = Math.atan2(-(y1 - y0), x1 - x0); c.car.rotation.y = -ang;
      c.ring.position.x = c.car.position.x; c.ring.position.z = c.car.position.z;
      c.doneG.setDrawRange(0, (i - 1) * 6 + 6 * (kk > 0 ? 1 : 0));
      // emergency once a cycle on courier 2
      const em = C.indexOf(c) === 2 && t > cycle * .42 && t < cycle * .42 + 3.5;
      let lastPin = -1; c.stops.forEach((st, j) => { if (d >= st.d - 1) lastPin = j; });
      const back = state === 'way' && lastPin === c.stops.length - 1 && !c.rove;
      const late = ci === 0 && state === 'way' && !back && lastPin >= 0;
      if (paused) state = 'paused';
      const col = em ? COL.emerg : paused ? COL.stopped : state === 'idle' ? COL.idle : c.rove ? COL.rove : back ? COL.ret : COL.onway; c.col = col;
      c.late.visible = late && !em; if (late) c.late.position.set(c.car.position.x, 42, c.car.position.z);
      c.mat.color.setHex(col); c.ring.material.opacity = em ? .5 + .4 * Math.sin(simT * 10) : 0;
      if (state === 'idle') c.doneG.setDrawRange(0, 0);
      if (state === 'way') n.way++; else if (state === 'stop') n.stop++; else if (state === 'rove') n.rove++;
      { const left0 = Math.max(1, Math.round((c.len - d) / c.speed / 6));
        c.st = em ? 'Emergency' : paused ? 'Stopped · lunch' : late ? 'On the way · 7 min late' : state === 'stop' ? 'Delivering' : state === 'idle' ? 'At the store' : state === 'rove' ? 'Roving · Downtown' : back ? 'Returning · ' + left0 + ' min' : (left0 > 4 ? 'On the way · ' + left0 + ' min' : 'Arriving · ' + left0 + ' min'); }
      if (BUB) {
        c.bub.position.set(c.car.position.x, 48, c.car.position.z);
        { const ki0 = C.indexOf(c), per = C.length * 1.6, ph = ((simT - 9.4 - ki0 * 1.6) % per + per) % per, live = simT - 9.4 - ki0 * 1.6 > 0;
          const sc = !live ? 0 : ph < .35 ? ph / .35 : ph < 4.6 ? 1 : ph < 4.95 ? 1 - (ph - 4.6) / .35 : 0; c.bub.visible = sc > 0;
          if (c.bub.material.map) { const e = 1 - Math.pow(1 - sc, 3); c.bub.scale.set(34 * c.bubA * e, 34 * e, 1); } c.bub.position.y = 56; }
        const ki = C.indexOf(c), left = Math.max(1, Math.round((c.len - d) / c.speed / 6));
        if (em) setBub(c, 'em', 'Emergency', '#e23a4e');
        else if (paused) setBub(c, 'pa', 'Stopped · lunch', '#d9d6cf');
        else if (state === 'stop') setBub(c, 'st' + k, ['Delivering', 'ID check', '$56.21 paid', 'Signed'][(k + ki) % 4], '#d9d6cf');
        else if (state === 'idle') setBub(c, 'id', 'At the store', '#e8e6e0');
        else if (state === 'rove') setBub(c, 'ro', 'Roving · Downtown', '#2ba9d8');
        else if (back) setBub(c, 'rt' + (left > 4 ? 'a' : 'b'), 'Returning · ' + left + ' min', '#22a25c');
        else setBub(c, 'w' + k + (left > 4 ? 'a' : 'b'), left > 4 ? 'On the way · ' + left + ' min' : 'Arriving · ' + left + ' min', '#f5b641');
      }
      // orders: appear before the courier reaches them, turn green when delivered
      c.stops.forEach((s, j) => {
        const reached = d >= s.d && (state !== 'idle');
        const appear = Math.min(1, t / .8);
        const doneNow = state === 'stop' && k === j;
        if (state === 'idle') { s.g.scale.setScalar(Math.max(.001, 1 - (t - (cycle - 3)) / .6)); return; }
        s.g.scale.setScalar(Math.max(.001, ease(appear)) * (doneNow ? 1 + .15 * Math.sin(simT * 8) : 1));

        const next = !reached && (j === 0 || d >= c.stops[j - 1].d - 1);
        const failed = ci === 3 && j === 1;
        s.m.color.setHex(reached && !doneNow ? (failed ? COL.failed : COL.done) : next || doneNow ? s.pc : COL.sched);
        if (doneNow && !s.counted && !failed) { s.counted = true; delivered++; }
        if (!reached) s.counted = false;
      });
    }
    if (hud.way) { hud.way.textContent = n.way; hud.stop.textContent = n.stop; hud.rove.textContent = n.rove; hud.done.textContent = delivered; }
    renderer.render(scene, cam); place(labels); place(zlab); placeTip();
  }
  const LIGHT = { ground: COL.ground, road: COL.road, fwy: COL.fwy, bld: COL.bld, park: COL.park }, DARK = { ground: 0x1c1f1f, road: 0x343838, fwy: 0x3c4040, bld: 0x2a2d2e, park: 0x1f2b23 };
  const ca = new THREE.Color(), cb = new THREE.Color();
  function theme(k) { for (const n in LIGHT) if (TH[n]) TH[n].color.copy(ca.setHex(LIGHT[n]).lerp(cb.setHex(DARK[n]), k));
    scene.fog.color.copy(ca.copy(bg).lerp(cb.setHex(0x151616), k)); renderer.setClearColor(scene.fog.color, k > 0 ? 1 : 0); }
  if (window.LM_CAPTURE) {
    window.lmStep = (t, p, q, fov, th) => { simT = t; theme(th || 0); cam.position.set(p[0], p[1], p[2]); if (window.LM_CAPTURE.distFog) { const d = Math.hypot(p[0]-q[0], p[1]-q[1], p[2]-q[2]); scene.fog.near = d*1.05; scene.fog.far = d*1.05+1300; } cam.fov = fov || 32; cam.updateProjectionMatrix(); cam.lookAt(q[0], q[1], q[2]); tick(); return true; };
    window.lmTarget = [target.x, target.y, target.z]; root.classList.add('ready'); return;
  }
  new IntersectionObserver(es => { const on = es[0].isIntersecting; if (on && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); } else if (!on) running = false; }, { rootMargin: '100px' }).observe(root);
  root.classList.add('ready');
}

document.querySelectorAll('.livemap').forEach(el => initLiveMap(el).catch(e => { el.classList.add('fail'); console.error(e); }));
