const T = THREE, R = Math.random;
const scene = new T.Scene();
scene.background = new T.Color(0xbfe3ff);
scene.fog = new T.Fog(0xbfe3ff, 45, 150);
const cam = new T.PerspectiveCamera(45, 1, 0.1, 400);
const ren = new T.WebGLRenderer({ antialias: true });
ren.setPixelRatio(Math.min(Math.max(devicePixelRatio || 1, 2), 2.5));
ren.shadowMap.enabled = true; ren.autoClear = false;
ren.shadowMap.type = T.PCFSoftShadowMap;
ren.outputEncoding = T.sRGBEncoding;
document.body.appendChild(ren.domElement);
const hemi = new T.HemisphereLight(0xd6ecff, 0x6fa84a, 1.05); scene.add(hemi);
const sun = new T.DirectionalLight(0xfff0d0, 1.5);
const SMS = 4096;
sun.position.set(10, 16, 8); sun.castShadow = true; sun.shadow.mapSize.set(SMS, SMS);
sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.025;
const sc = sun.shadow.camera; sc.left = -19; sc.right = 19; sc.top = 19; sc.bottom = -19; sc.near = 1; sc.far = 75;
scene.add(sun);
const rim = new T.DirectionalLight(0xffb27a, 0.5); rim.position.set(-12, 7, -10); scene.add(rim);
const lampL = new T.PointLight(0xffb050, 0, 10, 2); lampL.position.set(0, 1.9, 3.7); scene.add(lampL);

/* flat-shaded toy material (crane, clouds) and smooth "hero" material (cottage) */
const M = (c, r = 0.9, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, flatShading: true }, o));
const S = (c, r = 0.8, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: 0 }, o));
const g1 = new T.Mesh(new T.CircleGeometry(150, 64), S(0x5dc03f, 1)); g1.rotation.x = -Math.PI / 2; g1.receiveShadow = true; scene.add(g1);
const g2 = new T.Mesh(new T.CircleGeometry(9, 64), S(0x7ddb55, 1)); g2.rotation.x = -Math.PI / 2; g2.position.y = 0.01; g2.receiveShadow = true; scene.add(g2);
const g3 = new T.Mesh(new T.RingGeometry(8.6, 9.6, 64), S(0x4fb338, 1)); g3.rotation.x = -Math.PI / 2; g3.position.y = 0.008; g3.receiveShadow = true; scene.add(g3);

/* palette: honey sandstone with rosy and slate accents, terracotta roof, teal door */
const stoneM = [0xd9a46d, 0xc98f5e, 0xe0b27c, 0xbf8456, 0xcf8f7a, 0x9fa8b3, 0xd2a173].map(c => S(c, 0.95));
const stoneLt = S(0xe9d9bb, 0.9), stoneGr = [0xb9bcc2, 0xa4a8af, 0xc9ccd2].map(c => S(c, 0.9));
const brickM = [0xc8553d, 0xd8694a, 0xb84a35, 0xe07a55].map(c => S(c, 0.92));
const tileM = [0xd9452a, 0xc93a22, 0xe85f2e, 0xb83220, 0xef7a3a, 0xdd5530].map(c => S(c, 0.7));
const woodM = S(0x9a6035, 0.8), darkM = S(0x5a331b, 0.85), plankM = S(0xf7efe0, 0.8), railM = S(0xe2cfa8, 0.85), plasterM = S(0xe8d7b0, 0.9);
const doorM = S(0x1ea39b, 0.6), doorLt = S(0x35c4bb, 0.6), shutM = S(0x1ea39b, 0.65), shutD = S(0x137a74, 0.7), frameM = S(0xf4ecd8, 0.6);
const goldM = S(0xf2c230, 0.3, { metalness: 0.7 }), ironM = S(0x2b2f38, 0.45, { metalness: 0.5 });
const glassM = S(0xbfeaff, 0.12, { metalness: 0.2, emissive: 0xffb050, emissiveIntensity: 0 });
const lanternM = S(0xffe9a0, 0.4, { emissive: 0xffc860, emissiveIntensity: 0.9 });
const green = [0x45b83a, 0x5ccc45, 0x34a032, 0x6fdc50].map(c => S(c, 0.85));
const pineM = [0x1f8f4a, 0x27a559, 0x2fb866].map(c => S(c, 0.85));
const blossomM = [0xff8fc0, 0xffa9d0, 0xff7ab0].map(c => S(c, 0.85));
const FC = [0xff4f8b, 0xffd23f, 0xff7a1a, 0xb06cff, 0xffffff, 0xff3b3b, 0x4db8ff];
const fMat = {}; const fm = c => fMat[c] || (fMat[c] = S(c, 0.6));
const pick = a => a[(R() * a.length) | 0];

const house = new T.Group(); scene.add(house);
const stages = []; let cur;
const geo = {};
function stage(name, span) { cur = { name, span, items: [] }; stages.push(cur); }
function put(o, x, y, z) {
  o.position.set(x, y, z);
  o.userData.p = [x, y, z]; o.userData.sx = (R() - 0.5) * 1.6; o.userData.sz = (R() - 0.5) * 1.6;
  o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
  o.visible = false; house.add(o); cur.items.push(o); return o;
}
function bx(w, h, d, m, x, y, z, rx = 0, ry = 0) {
  const k = w + ',' + h + ',' + d;
  const o = new T.Mesh(geo[k] || (geo[k] = new T.BoxGeometry(w, h, d)), m);
  o.rotation.set(rx, ry, 0); return put(o, x, y, z);
}
/* bevelled (rounded-edge) box: catches light on every edge, far richer than a hard cube */
const rgeo = {};
function rbg(w, h, d, b) {
  const k = w + ',' + h + ',' + d + ',' + b; if (rgeo[k]) return rgeo[k];
  const sh = new T.Shape(), x = w / 2 - b, y = h / 2 - b;
  sh.moveTo(-x, -y); sh.lineTo(x, -y); sh.lineTo(x, y); sh.lineTo(-x, y); sh.closePath();
  const dep = Math.max(0.001, d - 2 * b);
  const g = new T.ExtrudeGeometry(sh, { depth: dep, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 1 });
  g.translate(0, 0, -dep / 2); return rgeo[k] = g;
}
const bv = (w, h, d, f = 0.035) => Math.min(f, w / 3, h / 3, d / 3);
function rb(w, h, d, m, x, y, z, rx = 0, ry = 0, f = 0.035) {
  const o = new T.Mesh(rbg(w, h, d, bv(w, h, d, f)), m); o.rotation.set(rx, ry, 0); return put(o, x, y, z);
}
/* helper for assembling grouped pieces (window, door, porch, props) */
const sph = new T.SphereGeometry(1, 12, 9), ico = new T.IcosahedronGeometry(1, 1);
function part(g, geom, m, x, y, z, sx = 1, sy = sx, sz = sx) { const o = new T.Mesh(geom, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); g.add(o); return o; }
function pbox(g, w, h, d, m, x, y, z, rx = 0, ry = 0) { const o = new T.Mesh(rbg(w, h, d, bv(w, h, d, 0.02)), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); g.add(o); return o; }
function pcyl(g, rt, rb_, h, m, x, y, z, seg = 12) { const o = new T.Mesh(new T.CylinderGeometry(rt, rb_, h, seg), m); o.position.set(x, y, z); g.add(o); return o; }

const WY = 0.3, WT = 2.95, TH = Math.atan(1.6 / 2.5), HP = Math.PI / 2;

/* 1 Foundation */
stage('Foundation', 2.2);
for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) rb(2.2, 0.3, 1.87, pick(stoneGr), (i - 1) * 2.2, 0.15, (j - 1) * 1.87, 0, 0, 0.05);
rb(1.7, 0.18, 0.6, stoneLt, 0, 0.09, 3.1, 0, 0, 0.04);
rb(0.95, 0.03, 0.5, S(0xd6453a, 0.95), 0, 0.325, 2.62, 0, 0, 0.012);
for (const s of [-1, 1]) for (const z of [-1, 1]) rb(0.5, 0.2, 0.5, stoneGr[0], s * 3.28, 0.1, z * 2.78, 0, 0, 0.05);

/* 2 Stone walls */
stage('Stone walls', 9);
function stone(w, h, d, x, y, z) {
  const o = rb(w, h, d, pick(stoneM), x, y, z, 0, 0, 0.04);
  o.scale.set(0.97 + R() * 0.05, 0.97 + R() * 0.05, 1); return o;
}
for (let r = 0; r < 6; r++) {
  const y = WY + 0.2 + r * 0.4, win = r === 2 || r === 3;
  for (let i = 0; i < 8; i++) {
    const x = -2.625 + i * 0.75, door = Math.abs(x) < 0.75 && r < 5, fw = win && Math.abs(Math.abs(x) - 1.875) < 0.01;
    if (!door && !fw) stone(0.72, 0.37, 0.48, x, y, 2.25);
    stone(0.72, 0.37, 0.48, x, y, -2.25);
  }
  for (let j = 0; j < 8; j++) {
    const z = -1.75 + j * 0.5;
    if (win && Math.abs(z) < 0.3) continue;
    stone(0.48, 0.37, 0.47, 2.75, y, z); stone(0.48, 0.37, 0.47, -2.75, y, z);
  }
}

/* 3 Timber frame, door, porch, windows, gables */
stage('Timber frame', 5);
for (const sx of [-1, 1]) for (const sz of [-1, 1]) rb(0.35, 2.65, 0.35, woodM, sx * 2.85, 1.625, sz * 2.35, 0, 0, 0.05);
for (const s of [1, -1]) rb(6.1, 0.25, 0.45, darkM, 0, 2.825, s * 2.25, 0, 0, 0.05);
for (const s of [1, -1]) rb(0.45, 0.25, 4.6, darkM, s * 2.75, 2.825, 0, 0, 0, 0.05);

/* front door with raised panels, jambs, lantern */
{
  const g = new T.Group();
  pbox(g, 0.2, 2.05, 0.3, woodM, -0.82, 1.3, 0.01); pbox(g, 0.2, 2.05, 0.3, woodM, 0.82, 1.3, 0.01);
  pbox(g, 1.95, 0.22, 0.34, darkM, 0, 2.42, 0.01);
  pbox(g, 1.35, 2.0, 0.1, doorM, 0, 1.3, -0.04);
  for (const x of [-0.3, 0.3]) { pbox(g, 0.5, 0.62, 0.05, doorLt, x, 0.85, 0.0); pbox(g, 0.5, 0.62, 0.05, doorLt, x, 1.72, 0.0); }
  part(g, sph, goldM, 0.5, 1.25, 0.06, 0.065);
  pbox(g, 0.04, 0.04, 0.25, ironM, -1.22, 2.05, 0.12);
  pbox(g, 0.15, 0.22, 0.15, lanternM, -1.22, 1.88, 0.22);
  const cap = new T.Mesh(new T.ConeGeometry(0.13, 0.12, 4), ironM); cap.rotation.y = Math.PI / 4; cap.position.set(-1.22, 2.05, 0.22); g.add(cap);
  put(g, 0, 0, 2.49);
}
/* porch canopy over the door */
{
  const g = new T.Group();
  pbox(g, 2.5, 0.1, 1.15, darkM, 0, 2.62, 0.62, 0.14, 0);
  pbox(g, 2.6, 0.07, 1.2, tileM[0], 0, 2.7, 0.64, 0.14, 0);
  pbox(g, 2.62, 0.09, 0.08, tileM[3], 0, 2.62, 1.2, 0.14, 0);
  for (const s of [-1, 1]) { pcyl(g, 0.07, 0.07, 2.5, woodM, s * 1.0, 1.3, 0.95, 10); pbox(g, 0.26, 0.12, 0.26, stoneGr[1], s * 1.0, 0.06, 0.95); part(g, sph, goldM, s * 1.0, 2.58, 0.95, 0.08); }
  put(g, 0, 0, 2.49);
}
/* windows: white frame, cross mullions, glowing glass, shutters, sill, flower box */
function mkWindow() {
  const g = new T.Group();
  pbox(g, 0.7, 0.8, 0.04, glassM, 0, 0, -0.09);
  for (const s of [-1, 1]) { pbox(g, 0.08, 0.9, 0.1, frameM, s * 0.39, 0, -0.03); pbox(g, 0.86, 0.08, 0.1, frameM, 0, s * 0.43, -0.03); }
  pbox(g, 0.04, 0.8, 0.06, frameM, 0, 0, -0.03); pbox(g, 0.74, 0.04, 0.06, frameM, 0, 0, -0.03);
  pbox(g, 1.05, 0.09, 0.3, stoneLt, 0, -0.5, 0.03);
  for (const s of [-1, 1]) { pbox(g, 0.3, 0.9, 0.06, shutM, s * 0.6, 0, 0.04); for (const k of [-1, 0, 1]) pbox(g, 0.24, 0.035, 0.035, shutD, s * 0.6, k * 0.25, 0.085); }
  pbox(g, 0.92, 0.2, 0.2, woodM, 0, -0.66, 0.17);
  for (let k = 0; k < 6; k++) {
    part(g, ico, pick(green), -0.38 + k * 0.152, -0.53, 0.17, 0.08, 0.06, 0.08);
    part(g, ico, fm(pick(FC)), -0.38 + k * 0.152 + (R() - 0.5) * 0.04, -0.47, 0.17 + (R() - 0.5) * 0.06, 0.07);
  }
  return g;
}
put(mkWindow(), -1.875, 1.5, 2.49); put(mkWindow(), 1.875, 1.5, 2.49);
for (const s of [-1, 1]) { const w = mkWindow(); w.rotation.y = s * HP; put(w, s * 2.99, 1.5, 0); }

/* gables: plaster triangle, half-timber braces, round attic window */
const sh = new T.Shape(); sh.moveTo(-2.5, 0); sh.lineTo(2.5, 0); sh.lineTo(0, 1.6); sh.closePath();
const gg = new T.ExtrudeGeometry(sh, { depth: 0.4, bevelEnabled: false }); gg.rotateY(HP); gg.translate(-0.2, 0, 0);
const ringG = new T.TorusGeometry(0.3, 0.06, 8, 24), discG = new T.CircleGeometry(0.3, 20);
for (const s of [-1, 1]) {
  put(new T.Mesh(gg, plasterM), s * 2.75, WT, 0);
  const g = new T.Group(), fx = s * 0.22;
  pbox(g, 0.12, 0.12, 4.8, darkM, fx, 0.06, 0);
  for (const q of [-1, 1]) pbox(g, 0.12, 0.1, 1.66, darkM, fx, 0.55, q * 1.2, -q * 0.57, 0);
  const rg = new T.Mesh(ringG, woodM); rg.rotation.y = HP; rg.position.set(fx, 0.62, 0); g.add(rg);
  const ds = new T.Mesh(discG, glassM); ds.rotation.y = s * HP; ds.position.set(fx - s * 0.02, 0.62, 0); g.add(ds);
  put(g, s * 2.75, WT, 0);
}

/* 4 Roof */
stage('Roof tiles', 7);
const ct = Math.cos(TH), st = Math.sin(TH);
for (const s of [1, -1]) bx(6.8, 0.1, 3.4, darkM, 0, 3.638, s * 1.425, s * TH);
for (let r = 0; r < 7; r++) for (const s of [1, -1]) for (let c = 0; c < 10; c++) {
  const x = -3.15 + c * 0.7 + (r % 2) * 0.35; if (x > 3.4) continue;
  const u = 0.28 + r * 0.49;
  rb(0.66, 0.09, 0.55, pick(tileM), x, WT - 0.23 + u * st + ct * 0.1, s * (2.85 - u * ct) + s * 0.1 * st, s * TH, 0, 0.03);
}
{ const rg = new T.CylinderGeometry(0.2, 0.2, 6.9, 12); rg.rotateZ(HP); put(new T.Mesh(rg, tileM[3]), 0, 4.62, 0); }
for (const s of [-1, 1]) put(new T.Mesh(new T.SphereGeometry(0.17, 10, 8), goldM), s * 3.5, 4.62, 0);
for (const s of [-1, 1]) for (const q of [-1, 1]) rb(0.14, 0.26, 3.45, darkM, s * 3.44, 3.638, q * 1.425, q * TH, 0, 0.03);
for (const s of [1, -1]) rb(6.9, 0.14, 0.1, darkM, 0, 2.93, s * 2.93, s * TH, 0, 0.03);

/* 5 Chimney */
stage('Chimney', 2.5);
// The chimney stack ends at y=5.65. Lower the cap assembly by 0.175 so
// its underside sits directly on the final brick course, with no visible gap.
const chimneyCapDrop = 0.175;
for (let i = 0; i < 6; i++) rb(0.75, 0.4, 0.75, pick(brickM), 1.6, 3.45 + i * 0.4, -1.2, 0, (R() - 0.5) * 0.08, 0.04);
rb(0.98, 0.15, 0.98, stoneGr[1], 1.6, 5.9 - chimneyCapDrop, -1.2, 0, 0, 0.04);
rb(0.62, 0.3, 0.62, brickM[0], 1.6, 6.12 - chimneyCapDrop, -1.2, 0, 0, 0.04);
for (const dx of [-0.17, 0.17]) { const p = new T.Group(); pcyl(p, 0.12, 0.14, 0.34, tileM[2], 0, 0.17, 0, 12); pcyl(p, 0.16, 0.16, 0.06, tileM[3], 0, 0.36, 0, 12); put(p, 1.6 + dx, 6.27 - chimneyCapDrop, -1.2); }

/* 6 Garden */
stage('Garden', 5);
for (let i = 0; i < 6; i++) { const r = 0.27 + R() * 0.1, o = new T.Mesh(new T.CylinderGeometry(r, r + 0.04, 0.08, 14), pick(stoneGr)); o.scale.z = 0.85 + R() * 0.2; put(o, (R() - 0.5) * 0.3, 0.04, 3.7 + i * 0.5); }
const stemG = new T.CylinderGeometry(0.02, 0.02, 0.3, 5), petG = new T.IcosahedronGeometry(0.1, 1), cenG = new T.SphereGeometry(0.045, 8, 6);
function mkFlower() {
  const f = new T.Group(), c = pick(FC);
  const stem = new T.Mesh(stemG, green[0]); stem.position.y = 0.15; f.add(stem);
  const head = new T.Mesh(petG, fm(c)); head.position.y = 0.34; head.scale.y = 0.7; f.add(head);
  const ce = new T.Mesh(cenG, fm(c === 0xffd23f ? 0xff7a1a : 0xffd23f)); ce.position.y = 0.4; f.add(ce);
  const lf = new T.Mesh(sph, green[2]); lf.scale.set(0.09, 0.03, 0.05); lf.position.set(0.06, 0.12, 0); lf.rotation.z = 0.5; f.add(lf);
  return f;
}
for (const s of [-1, 1]) {
  const bd = new T.Group();
  pbox(bd, 2.2, 0.25, 0.7, woodM, 0, 0.125, 0); pbox(bd, 2.0, 0.06, 0.5, S(0x4a2d1a, 1), 0, 0.26, 0);
  put(bd, s * 2.4, 0, 3.9);
  for (let k = 0; k < 12; k++) put(mkFlower(), s * 2.4 + (k - 5.5) * 0.17, 0.25, 3.9 + (R() - 0.5) * 0.4);
}
function mkBush(fl) {
  const b = new T.Group();
  [[0, 0.38, 0, 0.55], [0.42, 0.3, 0.1, 0.4], [-0.4, 0.3, -0.05, 0.42], [0.05, 0.3, 0.4, 0.36]].forEach(q => part(b, ico, pick(green), q[0], q[1], q[2], q[3], q[3] * 0.85, q[3]));
  if (fl) for (let k = 0; k < 7; k++) { const a = R() * 6.28, h = 0.2 + R() * 0.45; part(b, sph, fm(fl), Math.cos(a) * 0.5, h + 0.15, Math.sin(a) * 0.5, 0.07); }
  return b;
}
for (const [x, z, fl] of [[-3.5, 2.9, 0xff4f8b], [3.5, 2.9, 0xffd23f], [-3.5, -2.9, 0xffffff], [3.5, -2.9, 0xb06cff]]) put(mkBush(fl), x, 0, z);
function mkTree(kind) {
  const t = new T.Group();
  pcyl(t, 0.15, 0.22, 1.3, woodM, 0, 0.65, 0, 8);
  if (kind === 'pine') {
    [[1.0, 1.5, 1.6], [0.8, 1.3, 2.5], [0.55, 1.1, 3.3]].forEach((q, i) => { const c = new T.Mesh(new T.ConeGeometry(q[0], q[1], 12), pineM[i]); c.position.y = q[2]; t.add(c); });
  } else {
    const pal = kind === 'blossom' ? blossomM : green;
    [[0, 2.1, 0, 0.95], [0.6, 1.8, 0.25, 0.7], [-0.55, 1.9, -0.2, 0.75], [0.1, 2.7, 0.1, 0.7], [-0.2, 1.75, 0.6, 0.6]].forEach(q => part(t, ico, pick(pal), q[0], q[1], q[2], q[3]));
    if (kind === 'apple') for (let k = 0; k < 9; k++) { const a = R() * 6.28, h = 1.6 + R() * 1.1; part(t, sph, fm(0xff3b3b), Math.cos(a) * 0.95, h, Math.sin(a) * 0.95, 0.09); }
  }
  return t;
}
put(mkTree('pine'), -5.2, 0, -3); put(mkTree('round'), 5.3, 0, -4); put(mkTree('blossom'), 4.8, 0, 3.8);
{ const a = mkTree('apple'); a.scale.setScalar(0.8); put(a, -4.0, 0, -4.8); const p = mkTree('pine'); p.scale.setScalar(0.7); put(p, 5.9, 0, -1.4); }
function mkLamp() {
  const l = new T.Group();
  pcyl(l, 0.12, 0.15, 0.2, ironM, 0, 0.1, 0, 10); pcyl(l, 0.035, 0.05, 1.15, ironM, 0, 0.75, 0, 8);
  pbox(l, 0.2, 0.26, 0.2, lanternM, 0, 1.45, 0);
  for (const dx of [-1, 1]) for (const dz of [-1, 1]) pbox(l, 0.025, 0.28, 0.025, ironM, dx * 0.1, 1.45, dz * 0.1);
  const cp = new T.Mesh(new T.ConeGeometry(0.19, 0.16, 4), ironM); cp.rotation.y = Math.PI / 4; cp.position.y = 1.64; l.add(cp);
  return l;
}
for (const s of [-1, 1]) put(mkLamp(), s * 0.9, 0, 5.2);
/* bench, barrel planter, wishing well, mailbox, ivy */
{
  const b = new T.Group();
  for (let k = 0; k < 3; k++) pbox(b, 1.3, 0.05, 0.14, woodM, 0, 0.45, -0.12 + k * 0.14);
  pbox(b, 1.3, 0.34, 0.05, woodM, 0, 0.72, 0.22, -0.2, 0); pbox(b, 1.3, 0.05, 0.05, woodM, 0, 0.9, 0.25, -0.2, 0);
  for (const s of [-1, 1]) { pbox(b, 0.06, 0.45, 0.4, darkM, s * 0.6, 0.22, 0.05); }
  put(b, -3.6, 0, 5.0);
  const br = new T.Group();
  pcyl(br, 0.32, 0.27, 0.6, woodM, 0, 0.3, 0, 14);
  for (const y of [0.15, 0.45]) { const tr = new T.Mesh(new T.TorusGeometry(0.3, 0.015, 6, 20), ironM); tr.rotation.x = HP; tr.position.y = y; br.add(tr); }
  pcyl(br, 0.29, 0.29, 0.04, S(0x4a2d1a, 1), 0, 0.6, 0, 14);
  for (let k = 0; k < 7; k++) { const a = k * 0.9; part(br, ico, fm(pick(FC)), Math.cos(a) * 0.15 * (k % 3), 0.7 + R() * 0.1, Math.sin(a) * 0.15 * (k % 3), 0.11); }
  put(br, 3.7, 0, 0.9);
  const w = new T.Group();
  pcyl(w, 0.6, 0.64, 0.6, stoneGr[0], 0, 0.3, 0, 18); pcyl(w, 0.47, 0.47, 0.04, S(0x3a9bdc, 0.2, { emissive: 0x1a5f9a, emissiveIntensity: 0.4 }), 0, 0.58, 0, 18);
  for (const s of [-1, 1]) pbox(w, 0.09, 1.2, 0.09, woodM, s * 0.55, 1.1, 0);
  pcyl(w, 0.03, 0.03, 1.1, ironM, 0, 1.5, 0, 6).rotation.z = HP;
  const rf = new T.Mesh(new T.ConeGeometry(0.95, 0.55, 4), tileM[0]); rf.rotation.y = Math.PI / 4; rf.scale.z = 0.7; rf.position.y = 1.95; w.add(rf);
  pcyl(w, 0.1, 0.09, 0.16, woodM, 0, 1.25, 0, 8);
  put(w, -4.5, 0, 1.2);
  const mb = new T.Group();
  pbox(mb, 0.08, 0.9, 0.08, woodM, 0, 0.45, 0); pbox(mb, 0.28, 0.22, 0.42, S(0xe0372f, 0.5), 0, 0.98, 0);
  const mt = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.42, 10, 1, false, 0, Math.PI), S(0xe0372f, 0.5)); mt.rotation.set(HP, 0, HP); mt.position.y = 1.09; mb.add(mt);
  put(mb, -1.6, 0, 5.6);
}
for (let k = 0; k < 18; k++) {
  const side = k % 2, y = 0.35 + (k / 18) * 2.2 + (R() - 0.5) * 0.2, o = (R() - 0.5) * 0.2;
  const m = new T.Mesh(ico, k % 6 === 5 ? fm(0xff6fa8) : pick(green));
  m.scale.setScalar(k % 6 === 5 ? 0.09 : 0.13 + R() * 0.08);
  put(m, side ? -3.02 + o : -2.78 + o * 2, y, side ? 2.2 + (R() - 0.5) * 0.3 : 2.56 + o);
}

/* 7 Fence: pointed white pickets and a rose-covered arch gate */
stage('Fence', 5);
const poly = [[-1, 6], [-6.5, 6], [-6.5, -6], [6.5, -6], [6.5, 6], [1, 6]];
const tipG = new T.ConeGeometry(0.1, 0.2, 4); tipG.rotateY(Math.PI / 4);
for (let s = 0; s < poly.length - 1; s++) {
  const [ax, az] = poly[s], [bx2, bz] = poly[s + 1], len = Math.hypot(bx2 - ax, bz - az), n = Math.ceil(len), alongX = Math.abs(bz - az) < 0.01;
  for (let i = s === 0 ? 0 : 1; i <= n; i++) {
    const px = ax + (bx2 - ax) * i / n, pz = az + (bz - az) * i / n;
    const pk = new T.Group(); pbox(pk, 0.14, 0.9, 0.14, plankM, 0, 0.45, 0, 0, 0, 0.02);
    const tp = new T.Mesh(tipG, plankM); tp.position.y = 1.0; pk.add(tp); put(pk, px, 0, pz);
    if (i >= 1) {
      const mx = ax + (bx2 - ax) * (i - 0.5) / n, mz = az + (bz - az) * (i - 0.5) / n;
      for (const y of [0.35, 0.7]) rb(len / n, 0.09, 0.05, railM, mx, y, mz, 0, alongX ? 0 : HP, 0.015);
    }
  }
}
for (const s of [-1, 1]) { rb(0.22, 1.9, 0.22, woodM, s * 1, 0.95, 6, 0, 0, 0.04); put(new T.Mesh(new T.SphereGeometry(0.14, 10, 8), goldM), s * 1, 2.0, 6); }
put(new T.Mesh(new T.TorusGeometry(1, 0.06, 8, 28, Math.PI), woodM), 0, 1.9, 6);
for (let k = 0; k <= 14; k++) {
  const a = Math.PI * k / 14, x = Math.cos(a), y = 1.9 + Math.sin(a);
  const lf = new T.Mesh(ico, pick(green)); lf.scale.setScalar(0.12); put(lf, x, y, 6 + (R() - 0.5) * 0.12);
  if (k % 2 === 0) { const fl = new T.Mesh(ico, fm(pick([0xff4f8b, 0xff7ab0, 0xffffff, 0xffd23f]))); fl.scale.setScalar(0.1); put(fl, x * 1.02, y + 0.06, 6.1); }
}

/* static lawn dressing: grass tufts and wildflowers (instanced, free of cost) */
{
  const free = (x, z) => !(Math.abs(x) < 3.9 && z > -3.3 && z < 3.4) && !(Math.abs(x) < 0.7 && z > 3) && !(Math.abs(x) > 1.2 && Math.abs(x) < 3.7 && z > 3.4 && z < 4.4)
    && ![[-5.2, -3], [5.3, -4], [4.8, 3.8], [-4, -4.8], [5.9, -1.4], [-4.5, 1.2], [-3.6, 5], [3.7, .9]].some(t => Math.hypot(x - t[0], z - t[1]) < 1.1);
  const tuft = new T.ConeGeometry(0.05, 0.3, 4); tuft.translate(0, 0.15, 0);
  const tm = new T.InstancedMesh(tuft, S(0xffffff, 0.9), 330), fmi = new T.InstancedMesh(new T.SphereGeometry(0.05, 7, 5), S(0xffffff, 0.6), 90);
  const d = new T.Object3D(), col = new T.Color(), gc = [0x3fb83a, 0x58d04a, 0x2f9e35, 0x74e05a];
  let n = 0;
  while (n < 330) {
    const a = R() * 6.283, r = 3 + R() * 5.8, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!free(x, z)) continue;
    for (let k = 0; k < 3 && n < 330; k++, n++) {
      d.position.set(x + (R() - 0.5) * 0.15, 0.01, z + (R() - 0.5) * 0.15); d.rotation.set((R() - 0.5) * 0.5, R() * 6, (R() - 0.5) * 0.5); d.scale.setScalar(0.8 + R() * 0.9);
      d.updateMatrix(); tm.setMatrixAt(n, d.matrix); tm.setColorAt(n, col.setHex(pick(gc)));
    }
  }
  n = 0;
  while (n < 90) {
    const a = R() * 6.283, r = 3 + R() * 5.8, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!free(x, z)) continue;
    d.position.set(x, 0.12 + R() * 0.04, z); d.rotation.set(0, 0, 0); d.scale.setScalar(0.8 + R() * 0.6); d.updateMatrix();
    fmi.setMatrixAt(n, d.matrix); fmi.setColorAt(n, col.setHex(pick([0xffd23f, 0xffffff, 0xff6fa8, 0xb06cff, 0xff7a1a]))); n++;
  }
  tm.receiveShadow = true; scene.add(tm, fmi);
}

const DUR=0.9, trips=[]; let TOTAL=0;

/* ===== the machine: a toy tower crane ===== */
const CX=0,CZ=-8.5,JH=11.6,PKX=5.2;
const cyM=M(0xf2b705,.6),cdM=M(0x3a3f47,.8),cwM=M(0x777b80,.8);
const SCOL=[0x9a9a96,0x8b8b88,0x8a5a33,0xc4572f,0x8b8b88,0x82c25f,0xc9a06b];
const crane=new T.Group();crane.position.set(CX,0,CZ);scene.add(crane);
const cbx=(g,w,h,d,m,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=false;g.add(o);return o;};
cbx(crane,2.8,.5,2.8,cyM,0,.55,0);cbx(crane,3.8,.5,.8,cdM,0,.25,-1.6);cbx(crane,3.8,.5,.8,cdM,0,.25,1.6);
cbx(crane,.8,11,.8,cyM,0,6,0);
const jib=new T.Group();jib.position.y=JH;crane.add(jib);
cbx(jib,21,.5,.7,cyM,5.5,0,0);cbx(jib,1.6,1.3,1.3,cwM,-4.4,-.5,0);cbx(jib,1.4,1.1,1.4,cdM,.7,-1,1);cbx(jib,.5,2,.5,cyM,0,1.2,0);
const beacon=new T.Mesh(new T.SphereGeometry(.2,8,6),M(0xff3030,.4,{emissive:0xff2020,emissiveIntensity:1}));beacon.position.y=2.4;jib.add(beacon);
const trolley=cbx(jib,1,.5,1,cdM,5,-.5,0);
const cable=new T.Mesh(new T.CylinderGeometry(.04,.04,1,5),cdM);scene.add(cable);
const hookG=new T.Group();scene.add(hookG);cbx(hookG,.6,.4,.6,cdM,0,1.1,0);
const bundle=new T.Group();bundle.position.y=0;hookG.add(bundle);
const bunM=M(0x9a9a96,.9);cbx(bundle,1.5,.1,1.2,woodM,0,-.3,0);const bun=new T.Mesh(new T.BoxGeometry(1.3,.5,1),bunM);bun.castShadow=true;bundle.add(bun);
cbx(bundle,.04,1,.04,cdM,.6,.7,.45);cbx(bundle,.04,1,.04,cdM,-.6,.7,-.45);
cbx(scene,2.2,.3,1.7,woodM,PKX+CX,.15,CZ).visible=false;
const pileM=M(0x9a9a96,.9);const pile=new T.Mesh(new T.BoxGeometry(1.7,.7,1.3),pileM);pile.position.set(PKX+CX,.65,CZ);pile.castShadow=true;scene.add(pile);
const hookW=new T.Vector3(PKX+CX,1,CZ);crane.visible=false;cable.visible=false;hookG.visible=false;pile.visible=false;
const eOut=x=>1-Math.pow(1-x,3);
function craneUpdate(){
  let tr=null;for(const q of trips)if(time>=q.a&&time<q.a+q.T){tr=q;break;}
  let a=0,r=PKX,hy=1,show=false,si=0;
  if(tr){
    si=tr.si;const p=(time-tr.a)/tr.T,a1=Math.atan2(-(tr.z-CZ),tr.x-CX),r1=Math.hypot(tr.x-CX,tr.z-CZ);
    if(p<.1){}
    else if(p<.5){const e=eio((p-.1)/.4);a=lerp(0,a1,e);r=lerp(PKX,r1,e);hy=lerp(1,tr.y,eOut(clamp((p-.1)/.22,0,1)));}
    else if(p<.6){a=a1;r=r1;hy=tr.y;}
    else{const e=eio((p-.6)/.4);a=lerp(a1,0,e);r=lerp(r1,PKX,e);hy=lerp(tr.y,1,e);}
    show=p>.06&&p<.55;
  }else if(time>=trips[trips.length-1].a)si=6;
  jib.rotation.y=a;trolley.position.x=r;
  hookW.set(CX+r*Math.cos(a),hy,CZ-r*Math.sin(a));hookG.position.copy(hookW);
  bundle.visible=show;bunM.color.setHex(SCOL[si]);pileM.color.setHex(SCOL[Math.min(6,si+(tr&&(time-tr.a)/tr.T>.6?0:0))]);
  const top=JH-.4;cable.scale.set(1,top-hy-1.1,1);cable.position.set(hookW.x,(top+hy+1.1)/2,hookW.z);
  beacon.material.emissiveIntensity=.4+.6*(Math.sin(performance.now()/300)>0?1:0);
}
const H = t => t < 0.55 ? 1 - (t / 0.55) ** 2 : t < 0.8 ? 0.14 * 4 * ((t - 0.55) / 0.25) * (1 - (t - 0.55) / 0.25) : t < 0.92 ? 0.04 * 4 * ((t - 0.8) / 0.12) * (1 - (t - 0.8) / 0.12) : 0;

/* Smoke */
const puffs = [];
for (let i = 0; i < 14; i++) {
  const m = new T.Mesh(new T.IcosahedronGeometry(1, 1), M(0xffffff, 1, { transparent: true, opacity: 0, depthWrite: false }));
  scene.add(m); puffs.push(m);
}


/* ===== helpers / state ===== */
const $=id=>document.getElementById(id), clamp=T.MathUtils.clamp, lerp=T.MathUtils.lerp;
const eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2, sleep=ms=>new Promise(r=>setTimeout(r,ms));
const cv=ren.domElement, proChk=$('proChk'), proLen=$('proLen'), proAspect=$('proAspect'), proQuality=$('proQuality'), proStyle=$('proStyle');
const loopCycles=$('loopCycles'), loopCam=$('loopCam'), recBtn=$('recBtn'), recSoundChk=$('recSoundChk'), windChk=$('windChk');
let time=0, clk=0, paused=false, speed=1, loopMode=false, loopT=0, curPR=Math.min(Math.max(devicePixelRatio||1,2),2.5);
const BASE_PR=curPR, LOOP_T=10, IMP=.55*DUR;
let recording=false, stopping=false, countingDown=false;


/* ===== machines: a ring of pick-and-place arms builds the cottage together ===== */
const CT=.9,BY=9.8,PICKY=1.25,IDLE=3,arms=[],NARMS=12;let nA=NARMS;
const orM=M(0xe8742a,.6),armRoot=new T.Group();scene.add(armRoot);
for(let i=0;i<NARMS;i++){
  const g=new T.Group();armRoot.add(g);for(const[sx,sz]of[[-.22,-.22],[.22,-.22],[-.22,.22],[.22,.22]])cbx(g,.1,BY,.1,orM,sx,BY/2,sz);for(let h=1.2;h<BY-.5;h+=1.6){cbx(g,.5,.08,.5,orM,0,h,0);}cbx(g,1.6,.3,1.6,cdM,0,.15,0);
  const tu=new T.Group();tu.position.y=BY;g.add(tu);
  const boom=cbx(tu,1,.35,.45,cyM,0,.02,0);cbx(tu,.9,.66,.9,cdM,-.62,.02,0);cbx(tu,.62,.44,.62,orM,.12,-.08,0);
  const hand=new T.Group();armRoot.add(hand);cbx(hand,.55,.2,.55,cdM,0,.05,0);cbx(hand,.08,.3,.5,cdM,.26,-.12,0);cbx(hand,.08,.3,.5,cdM,-.26,-.12,0);
  const cab=new T.Mesh(new T.CylinderGeometry(.03,.03,1,5),cdM);armRoot.add(cab);
  const bin=new T.Mesh(new T.BoxGeometry(1.3,.7,1),M(0xf4efe1,.8));bin.castShadow=true;g.add(bin);
  arms.push({g,tu,boom,hand,cab,bin,list:[],idx:0,bx:0,bz:0,pkx:0,pkz:0});
}
function handAt(u,q){
  const pv=u.prev,p=u.p,tx=p[0],tz=p[2],ty=p[1]+u.off,pz=u.pz,C=u.cy,PK=u.py;let x,y,z,e;
  if(q<.25){e=eio(q/.25);x=lerp(pv[0],u.px,e);z=lerp(pv[2],pz,e);y=lerp(pv[1],PK+.5,e);}
  else if(q<.33){x=u.px;z=pz;y=lerp(PK+.5,PK,(q-.25)/.08);}
  else if(q<.4){x=u.px;z=pz;y=lerp(PK,C,(q-.33)/.07);}
  else if(q<.7){e=eio((q-.4)/.3);x=lerp(u.px,tx,e);z=lerp(pz,tz,e);y=C;}
  else if(q<.78){x=tx;z=tz;y=lerp(C,ty,(q-.7)/.08);}
  else if(q<.82){x=tx;z=tz;y=ty;}
  else{x=tx;z=tz;y=lerp(ty,C,Math.min(1,(q-.82)/.18));}
  return[x,y,z];
}
function armUpdate(ar){
  const L=ar.list;let hx=ar.pkx,hy=IDLE,hz=ar.pkz;
  if(L.length&&time>=L[0].userData.t){
    let i=Math.min(ar.idx,L.length-1);
    while(i>0&&time<L[i].userData.t)i--;while(i<L.length-1&&time>=L[i+1].userData.t)i++;ar.idx=i;
    const u=L[i].userData,q=(time-u.t)/CT;
    if(q<1){[hx,hy,hz]=handAt(u,q);}
    else{const e=eio(clamp((time-u.t-CT)/.8,0,1));hx=lerp(u.p[0],ar.pkx,e);hz=lerp(u.p[2],ar.pkz,e);hy=u.cy;}
  }
  if(L.length)ar.bin.material.color.setHex(SCOL[L[Math.min(ar.idx,L.length-1)].userData.si]);
  ar.tu.rotation.y=Math.atan2(-(hz-ar.bz),hx-ar.bx);
  const rr=Math.hypot(hx-ar.bx,hz-ar.bz);ar.boom.scale.set(rr+1.2,.55,.5);ar.boom.position.x=(rr-1.2)/2;ar.hand.position.set(hx,hy,hz);
  const top=BY-.2;ar.cab.scale.y=Math.max(.05,top-hy-.15);ar.cab.position.set(hx,(top+hy+.15)/2,hz);
}
function machinesUpdate(){for(let i=0;i<nA;i++)armUpdate(arms[i]);}

/* machines stand in an evenly spaced ring around the garden fence; every one builds the part of the cottage nearest to it */
(function buildSchedule(){
  const ax=8.2,az=7.6,pts=[[0,az],[ax,az],[ax,-az],[-ax,-az],[-ax,az],[0,az]],segs=[];let Lt=0;
  for(let k=0;k<5;k++){const a=pts[k],b=pts[k+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);segs.push({a,b,l,s0:Lt});Lt+=l;}
  const A=NARMS,spots=[];
  for(let k=0;k<A;k++){const sv=(k+.5)*Lt/A,sg=segs.find(q=>sv<=q.s0+q.l)||segs[4],f=(sv-sg.s0)/sg.l,hz=Math.abs(sg.b[1]-sg.a[1])<.01;
    spots.push({x:lerp(sg.a[0],sg.b[0],f),z:lerp(sg.a[1],sg.b[1],f),tx:hz?1:0,tz:hz?0:1});}
  arms.forEach((ar,i)=>{const sp=spots[i];ar.bx=sp.x;ar.bz=sp.z;ar.g.position.set(sp.x,0,sp.z);ar.bin.position.set(sp.tx*1.5,.35,sp.tz*1.5);ar.pkx=sp.x+sp.tx*1.5;ar.pkz=sp.z+sp.tz*1.5;});
  house.updateMatrixWorld(true);const bb=new T.Box3();
  let TT=.5;
  stages.forEach((st,si)=>{
    const cnt=new Array(A).fill(0),REACH=9.6;
    st.items.forEach(m=>{const u=m.userData,p=u.p;bb.setFromObject(m);
      u.off=clamp(bb.max.y-p[1]+.12,.45,5);u.py=Math.max(PICKY,u.off+.05);u.cy=Math.min(BY-1.2,Math.max(2.6,p[1]+1.6)+u.off);u.si=si;u.snd=false;u.bsy=m.scale.y;
      let best=0,bc=1e9;
      for(let k=0;k<A;k++){const d=Math.hypot(p[0]-arms[k].bx,p[2]-arms[k].bz);if(d>REACH)continue;const c=d+.55*cnt[k];if(c<bc){bc=c;best=k;}}
      if(bc>=1e9)for(let k=0;k<A;k++){const c=Math.hypot(p[0]-arms[k].bx,p[2]-arms[k].bz);if(c<bc){bc=c;best=k;}}
      const ar=arms[best];cnt[best]++;u.arm=ar;u.px=ar.pkx+(R()-.5)*.6;u.pz=ar.pkz+(R()-.5)*.5;(ar.tmp||(ar.tmp=[])).push(m);});
    arms.forEach(ar=>{const L=ar.tmp||[];ar.tmp=null;const d=m=>Math.hypot(m.userData.p[0]-ar.bx,m.userData.p[2]-ar.bz),lv=m=>Math.round(m.userData.p[1]/.35);
      L.sort((a,b)=>(lv(a)-lv(b))||(d(a)-d(b))).forEach((m,j)=>{const u=m.userData;u.t=TT+j*CT;u.imp=u.t+.78*CT;ar.list.push(m);});});
    st.t0=TT;st.end=TT+Math.max(1,...cnt)*CT+.3;TT=st.end+.25;});
  arms.forEach(ar=>{ar.list.forEach((m,i)=>{const u=m.userData,home=[ar.pkx,IDLE,ar.pkz];
    if(!i)u.prev=home;else{const pu=ar.list[i-1].userData,e=eio(clamp((u.t-pu.t-CT)/.8,0,1));u.prev=[lerp(pu.p[0],home[0],e),pu.cy,lerp(pu.p[2],home[2],e)];}});});
  TOTAL=TT;
})();

/* ===== free orbit ===== */
let th=.8, ph=.95, rad=30, drag=false, lx=0, ly=0, radMin=6, radMax=50;
const ptrs=new Map();let pinchD=0,pcx=0,pcy=0;const pan=new T.Vector3(),_r=new T.Vector3(),_u=new T.Vector3(),_z=new T.Vector3();
const setZoom=v=>{rad=clamp(v,radMin,radMax);};
cv.addEventListener('pointerdown',e=>{if(proChk.checked)return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});try{cv.setPointerCapture(e.pointerId);}catch(_){}
  if(ptrs.size===1){drag=true;lx=e.clientX;ly=e.clientY;}else if(ptrs.size===2){drag=false;const[a,b]=[...ptrs.values()];pinchD=Math.hypot(a.x-b.x,a.y-b.y);pcx=(a.x+b.x)/2;pcy=(a.y+b.y)/2;}});
const endP=e=>{ptrs.delete(e.pointerId);pinchD=0;if(ptrs.size===1){const q=[...ptrs.values()][0];drag=true;lx=q.x;ly=q.y;}else drag=false;};
cv.addEventListener('pointerup',endP);cv.addEventListener('pointercancel',endP);
cv.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size>=2){const[a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinchD>0&&d>0)setZoom(rad*pinchD/d);pinchD=d;
    const mx=(a.x+b.x)/2,my=(a.y+b.y)/2,k=2*rad*Math.tan(cam.fov*Math.PI/360)/Math.max(300,innerHeight)*(cam.aspect<1?1.5:1);
    cam.matrixWorld.extractBasis(_r,_u,_z);pan.addScaledVector(_r,-(mx-pcx)*k).addScaledVector(_u,(my-pcy)*k);
    const lim=rad*1.6;if(pan.length()>lim)pan.setLength(lim);pcx=mx;pcy=my;return;}
  if(!drag)return;th-=(e.clientX-lx)*.006;ph=clamp(ph-(e.clientY-ly)*.005,.3,1.45);lx=e.clientX;ly=e.clientY;});
cv.addEventListener('wheel',e=>{if(!proChk.checked)setZoom(rad*Math.exp(e.deltaY*.001));e.preventDefault();},{passive:false});

/* ===== overlay: vignette + fade (drawn into the canvas, so it is recorded) ===== */
const ovS=new T.Scene(), ovC=new T.OrthographicCamera(-1,1,1,-1,0,1);
const vtex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const g=x.createRadialGradient(128,128,60,128,128,182);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.6)');x.fillStyle=g;x.fillRect(0,0,256,256);return new T.CanvasTexture(c);})();
const ovM=o=>({transparent:true,opacity:0,depthTest:false,depthWrite:false,...o});
const vig=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial(ovM({map:vtex})));
const fq=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial(ovM({color:0})));
ovS.add(vig,fq); let vigA=0, fade=0, fadeT=0;
function updOverlay(dt){
  vigA+=((proChk.checked?1:0)-vigA)*(1-Math.exp(-dt*4)); vig.material.opacity=vigA; vig.visible=vigA>.01;
  const fs=1.3*dt; fade=fade<fadeT?Math.min(fadeT,fade+fs):Math.max(fadeT,fade-fs); fq.material.opacity=fade; fq.visible=fade>.001;
  return vig.visible||fq.visible;
}

/* ===== focus point: where the builders are working ===== */
const focus=new T.Vector3(0,.3,0), tmp=new T.Vector3();

/* ===== auto professional camera director ===== */
const NAMES={establishing:'Wide establishing',tracking:'Close tracking',lowHero:'Low-angle hero',orbit:'Orbit sweep',dollyIn:'Dolly-in',craneUp:'Crane up',topDown:'Top-down',reveal:'Tilt-up reveal'};
const DR={establishing:[5,7],tracking:[4,6],lowHero:[3.5,5],orbit:[5,7],dollyIn:[4,5.5],craneUp:[4.5,6],topDown:[3.5,5],reveal:[4.5,6]};
const POOL=['tracking','tracking','lowHero','orbit','dollyIn','craneUp','topDown','reveal','establishing'];
const dir={type:null,last:null,t:0,dur:5,angle:0,side:1,cut:true,snap:false,outro:false,queue:[],pos:new T.Vector3(),look:new T.Vector3(),fov:45,P:new T.Vector3(),L:new T.Vector3(),
 start(){this.pos.copy(cam.position);this.look.set(0,2.2,0);this.fov=cam.fov;this.outro=false;this.queue=[];this.next('establishing');},
 next(force,o={}){
  const pk=()=>POOL[(Math.random()*POOL.length)|0]; let ty=force; if(!ty&&this.queue.length)ty=this.queue.shift();
  if(!ty){ty=pk();while(ty===this.last)ty=pk();}
  this.type=ty;this.last=ty;this.t=0;const[a,b]=DR[ty];this.dur=o.dur||(a+Math.random()*(b-a));
  this.angle=Math.random()*Math.PI*2;this.side=Math.random()<.5?-1:1;
  this.cut=o.cut!==undefined?o.cut:(force?true:Math.random()<.6);this.snap=this.cut;},
 update(dt,adv){
  if(adv){this.t+=dt;if(this.t>this.dur&&!this.outro)this.next();}
  const s=clamp(this.t/this.dur,0,1),e=eio(s),F=focus,P=this.P,L=this.L,fit=cam.aspect<1?Math.pow(1/cam.aspect,.5):1;let fov=45,a,r;
  switch(this.type){
   case'establishing':a=this.angle+s*.35*this.side;P.set(Math.cos(a)*29*fit,9+s*2,Math.sin(a)*29*fit);L.set(0,4,0);fov=38;break;
   case'tracking':a=this.angle+s*.5*this.side;P.set(F.x+Math.cos(a)*8*fit,F.y+2.6,F.z+Math.sin(a)*8*fit);L.copy(F);fov=48;break;
   case'lowHero':a=this.angle+s*.3*this.side;P.set(Math.cos(a)*14.5*fit,.8,Math.sin(a)*14.5*fit);L.set(0,2.6,0);fov=62;break;
   case'orbit':a=this.angle+e*2.4*this.side;P.set(Math.cos(a)*19*fit,5+F.y*.3,Math.sin(a)*19*fit);L.set(0,F.y*.6+1.5,0);break;
   case'dollyIn':r=lerp(30,14,e)*fit;a=this.angle;P.set(Math.cos(a)*r,lerp(7,3,e),Math.sin(a)*r);L.set(0,2,0);fov=40;break;
   case'craneUp':a=this.angle;P.set(Math.cos(a)*20*fit,.8+e*10,Math.sin(a)*20*fit);L.set(0,2+e*2.5,0);fov=46;break;
   case'topDown':a=this.angle+s*.6;P.set(Math.cos(a)*4,16-e*3,Math.sin(a)*4);L.set(0,0,0);fov=55;break;
   case'reveal':a=this.angle;P.set(Math.cos(a)*15*fit,1+e*2,Math.sin(a)*15*fit);L.set(0,lerp(.5,3.5,e),0);fov=46;break;}
  {const h=Math.hypot(P.x,P.z),MX=24;if(h>MX){P.x*=MX/h;P.z*=MX/h;}}
  if(this.snap){this.pos.copy(P);this.look.copy(L);this.fov=fov;this.snap=false;}
  else{const k=this.cut?5:lerp(1,5,clamp(this.t/1.8,0,1)),al=1-Math.exp(-k*dt);this.pos.lerp(P,al);this.look.lerp(L,al);this.fov+=(fov-this.fov)*al;}
  const N=performance.now()/1000,amp=(this.type==='tracking'||this.type==='lowHero')?.05:.02;
  cam.position.copy(this.pos);cam.position.x+=(Math.sin(N*1.7)*.6+Math.sin(N*3.1)*.4)*amp;cam.position.y+=(Math.sin(N*1.3+1)*.6+Math.sin(N*2.7)*.4)*amp;
  cam.lookAt(this.look);if(Math.abs(cam.fov-this.fov)>.01){cam.fov=this.fov;cam.updateProjectionMatrix();}}};
function loopCamera(){
  const fit=cam.aspect<1?Math.pow(1/cam.aspect,.5):1,u=loopT/LOOP_T*Math.PI*2;
  if(loopCam.value==='orbit'){const a=.8+u,R=Math.min(19*fit,24);cam.position.set(Math.cos(a)*R,5.5,Math.sin(a)*R);}
  else{const a=.8+.55*Math.sin(u),R=Math.min(19*fit,24);cam.position.set(Math.cos(a)*R,5.3+.6*Math.sin(u),Math.sin(a)*R);}
  cam.lookAt(0,3.5,0);if(cam.fov!==45){cam.fov=45;cam.updateProjectionMatrix();}
}

/* ===== audio: soft "twik" per piece landing + wind ===== */
let actx,master,recMix,sfx,recSfx,windG,windF,recDest,noiseBuf,muted=false,volume=.7,syncMs=0,pend=[];
const LOOKAHEAD=.7,DISPLAY_LAG=.025;
try{const v=parseInt(localStorage.getItem('cozyCottage.syncMs'),10);if(!isNaN(v))syncMs=clamp(v,-200,300);}catch(e){}
function initAudio(){
  if(actx){actx.resume();return;}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  try{actx=new AC({latencyHint:'interactive'});}catch(e){actx=new AC();}
  master=actx.createGain();master.gain.value=muted?0:volume;master.connect(actx.destination);
  recMix=actx.createGain();recMix.gain.value=master.gain.value;recDest=actx.createMediaStreamDestination();recMix.connect(recDest);
  sfx=actx.createGain();sfx.connect(master);recSfx=actx.createGain();recSfx.connect(recMix);
  noiseBuf=actx.createBuffer(1,actx.sampleRate*2,actx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const src=actx.createBufferSource();src.buffer=noiseBuf;src.loop=true;
  windF=actx.createBiquadFilter();windF.type='bandpass';windF.frequency.value=500;windF.Q.value=.6;
  const lp=actx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1200;windG=actx.createGain();windG.gain.value=0;
  src.connect(windF);windF.connect(lp);lp.connect(windG);windG.connect(master);windG.connect(recMix);src.start();updLat();
}
const devLat=()=>actx?clamp((actx.outputLatency||0)+(actx.baseLatency||0),0,.35):0;
function twikAt(t,vol,bus,fm){
  const vg=actx.createGain();vg.connect(bus);const f=2300*fm*(1+(Math.random()-.5)*.05);
  const o=actx.createOscillator();o.type='sine';o.frequency.setValueAtTime(f*.62,t);o.frequency.exponentialRampToValueAtTime(f*1.18,t+.028);o.frequency.exponentialRampToValueAtTime(f*1.05,t+.07);
  const g=actx.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.085);o.connect(g);g.connect(vg);o.start(t);o.stop(t+.1);
  const n=actx.createBufferSource();n.buffer=noiseBuf;const hp=actx.createBiquadFilter();hp.type='highpass';hp.frequency.value=4000;
  const ng=actx.createGain();ng.gain.setValueAtTime(vol*.5,t);ng.gain.exponentialRampToValueAtTime(.0001,t+.018);n.connect(hp);hp.connect(ng);ng.connect(vg);n.start(t,Math.random()*1.5,.03);
  pend.push({vg,end:t+.15});
}
let lastTw=0;
function scheduleTwik(delay,vol,fm){
  if(!actx||actx.state!=='running')return;
  const now=actx.currentTime;pend=pend.filter(v=>v.end>now);const off=syncMs/1000;
  if(now+delay-lastTw<.06)return;lastTw=now+delay;
  twikAt(Math.max(now+.002,now+delay+DISPLAY_LAG+off-devLat()),vol,sfx,fm);
  if(recording&&recSoundChk.checked)twikAt(Math.max(now+.002,now+delay+off),vol,recSfx,fm);
}
const SM=[.55,.62,.9,1.15,.6,1.3,.95];
function resound(){for(const v of pend){try{v.vg.disconnect();}catch(e){}}pend=[];lastTw=0;for(const s of stages)for(const m of s.items)m.userData.snd=time>=(m.userData.imp||m.userData.t+IMP);}
function applyVol(){if(!master)return;const v=muted?0:volume;master.gain.setTargetAtTime(v,actx.currentTime,.03);recMix.gain.setTargetAtTime(v,actx.currentTime,.03);}
let windT=0;
function updWind(dt,prog){
  if(!actx)return;windT+=dt;if(windT<.1)return;windT=0;const t=actx.currentTime;
  const base=windChk.checked&&!paused?(loopMode?.06:.035+prog*.07):0,mod=loopMode?1:.7+.2*Math.sin(t*.31)+.1*Math.sin(t*.77+2);
  windG.gain.setTargetAtTime(base*mod,t,.4);windF.frequency.setTargetAtTime(loopMode?450:420+180*Math.sin(t*.23),t,.5);
}
let lastLat='';
function updLat(){if(!actx)return;const x='Auto-compensating ~'+Math.round(devLat()*1000)+' ms device latency · negative = sound earlier, positive = later (keys , and .)';if(x!==lastLat){lastLat=x;$('latHint').textContent=x;}}
function setSync(ms){syncMs=clamp(Math.round(ms/5)*5,-200,300);$('syncMs').value=syncMs;$('syncVal').textContent=(syncMs>0?'+':'')+syncMs+' ms';try{localStorage.setItem('cozyCottage.syncMs',String(syncMs));}catch(e){}resound();}
$('syncMs').oninput=e=>setSync(parseInt(e.target.value,10));$('syncReset').onclick=()=>setSync(0);setSync(syncMs);
const UNL=['pointerup','touchend','click','keydown'];
function unlock(){initAudio();if(!actx)return;actx.resume().then(()=>{if(actx.state==='running')UNL.forEach(ev=>removeEventListener(ev,unlock));}).catch(()=>{});}
UNL.forEach(ev=>addEventListener(ev,unlock));try{initAudio();}catch(e){}

/* ===== output size / pro settings ===== */
const Q={smooth:{short:720,fps:30,mbps:6},high:{short:1080,fps:30,mbps:10},ultra:{short:1080,fps:60,mbps:16}};
function proDims(){const q=Q[proQuality.value]||Q.high,s=q.short,l=Math.round(s*16/9);return proAspect.value==='9:16'?[s,l]:[l,s];}
function applyOut(){
  if(proChk.checked){const[W,H]=proDims(),k=1;ren.setPixelRatio(1);ren.setSize(Math.round(W*k),Math.round(H*k),false);cam.aspect=W/H;}
  else{ren.setPixelRatio(curPR);ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;}
  cam.updateProjectionMatrix();
}
function lock(on){
  proChk.disabled=on;const off=on||!proChk.checked;proAspect.disabled=off;proQuality.disabled=off;proStyle.disabled=off;
  proLen.disabled=off||proStyle.value==='loop';loopCycles.disabled=on;loopCam.disabled=on;
}
function setLoop(on){loopMode=on;time=on?TOTAL+30:0;loopT=0;resound();}
function refreshLoop(){const w=proChk.checked&&proStyle.value==='loop';$('loopOpts').hidden=!w;$('loopHint').hidden=!w;if(w!==loopMode)setLoop(w);}
proChk.onchange=()=>{lock(false);applyOut();if(proChk.checked)dir.start();else{cam.fov=45;cam.updateProjectionMatrix();}refreshLoop();};
const refreshOut=()=>{if(proChk.checked&&!recording&&!countingDown)applyOut();};
proAspect.onchange=refreshOut;proQuality.onchange=refreshOut;proStyle.onchange=()=>{lock(false);refreshLoop();};

/* ===== recording ===== */
const recBadge=$('recBadge'),recTimeEl=$('recTime'),recTag=$('recTag'),cdEl=$('countdown'),cdNum=$('cdNum'),modal=$('modal'),preview=$('preview'),vidInfo=$('vidInfo');
let recorder=null,chunks=[],recElapsed=0,recIsPro=false,recLimit=0,lastUrl=null,lastName='',recMime='',recAspect='',recW=0,recH=0,recFps=30,loopRec=false;
let recStart=0,recPausedAt=0,recPausedTotal=0;
const fmt=s=>{s=Math.floor(s);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');};
function pickMime(){for(const m of ['video/mp4;codecs=avc1,mp4a.40.2','video/mp4;codecs=avc1','video/webm;codecs=vp8,opus','video/webm;codecs=vp9,opus','video/webm','video/mp4'])if(window.MediaRecorder&&MediaRecorder.isTypeSupported(m))return m;return '';}
const recNow=()=>Math.max(0,((recPausedAt||performance.now())-recStart-recPausedTotal)/1000);
const small=()=>matchMedia('(max-width: 700px), (pointer: coarse)').matches;
async function startRec(){
  if(recording||countingDown)return;
  if(!window.MediaRecorder||!cv.captureStream){alert('Sorry, your browser does not support canvas recording.');return;}
  initAudio();if(small())setPanel(false);recIsPro=proChk.checked;
  if(recIsPro){
    countingDown=true;recBtn.disabled=true;recBtn.textContent='⏳ Get ready…';lock(true);applyOut();
    if(!loopMode){dir.start();fadeT=1;}cdEl.style.display='flex';
    for(const n of [3,2,1]){cdNum.textContent=n;cdNum.style.animation='none';void cdNum.offsetWidth;cdNum.style.animation='';await sleep(1000);}
    cdEl.style.display='none';countingDown=false;recBtn.disabled=false;if(paused)togglePause();
  }
  beginRec();
}
function beginRec(){
  lock(true);const q=Q[proQuality.value]||Q.high;recAspect=recIsPro?proAspect.value:'viewport';recW=cv.width;recH=cv.height;
  recFps=recIsPro?q.fps:(recW*recH>1.3e6?30:60);const bitrate=recIsPro?q.mbps*1e6:(recFps===60?8e6:6e6);
  const stream=cv.captureStream(recFps);
  if(recSoundChk.checked&&recDest){const at=recDest.stream.getAudioTracks()[0];if(at)stream.addTrack(at);}
  recMime=pickMime();const o={videoBitsPerSecond:bitrate};if(recMime)o.mimeType=recMime;
  try{recorder=new MediaRecorder(stream,o);}catch(e){recorder=new MediaRecorder(stream);}
  chunks=[];recorder.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};recorder.onstop=showPreview;resound();
  loopRec=recIsPro&&loopMode;if(loopRec)loopT=0;
  recorder.start(500);recording=true;stopping=false;recElapsed=0;recStart=performance.now();recPausedAt=0;recPausedTotal=0;
  recLimit=loopRec?parseInt(loopCycles.value,10)*LOOP_T:(recIsPro?parseInt(proLen.value,10):0);
  if(recIsPro&&!loopRec){dir.outro=false;dir.queue=['tracking'];dir.next('establishing');fadeT=0;}
  recBtn.textContent='⏹ Stop Recording';recBtn.classList.add('recording');recBadge.style.display='flex';recTag.style.display=recIsPro?'inline':'none';
}
function requestStop(){if(!recording||stopping)return;if(recIsPro&&!loopRec){stopping=true;fadeT=1;recBtn.disabled=true;}else finalizeStop();}
function finalizeStop(){
  if(!recorder)return;recElapsed=recNow();if(recorder.state!=='inactive')recorder.stop();
  recording=false;stopping=false;recBtn.disabled=false;recBtn.textContent='⏺ Start Recording';recBtn.classList.remove('recording');
  recBadge.style.display='none';lock(false);applyOut();fadeT=0;
}
function showPreview(){const type=recMime?recMime.split(';')[0]:(chunks[0]&&chunks[0].type)||'video/webm';presentBlob(new Blob(chunks,{type}),type);}
function presentBlob(blob,type){
  if(lastUrl)URL.revokeObjectURL(lastUrl);lastUrl=URL.createObjectURL(blob);const ext=type.includes('mp4')?'mp4':'webm',d=new Date(),p=n=>String(n).padStart(2,'0');
  lastName='cozy-cottage'+(recIsPro?(loopRec?'-loop':'-pro')+(recAspect==='9:16'?'-9x16':'-16x9'):'')+'-'+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes())+p(d.getSeconds())+'.'+ext;
  preview.src=lastUrl;preview.loop=loopRec;
  vidInfo.textContent=fmt(recElapsed)+' · '+(blob.size/1048576).toFixed(1)+' MB · .'+ext+(recIsPro?(loopRec?' · Seamless loop':' · Pro cinematic')+' · '+recAspect:'')+' · '+recW+'×'+recH+(recIsPro?' · '+recFps+'fps':'');
  modal.style.display='flex';preview.play().catch(()=>{});
}
$('dlBtn').onclick=()=>{if(!lastUrl)return;const a=document.createElement('a');a.href=lastUrl;a.download=lastName;document.body.appendChild(a);a.click();a.remove();};
$('closeBtn').onclick=()=>{preview.pause();modal.style.display='none';};
const toggleRec=()=>{if(recording)requestStop();else startRec();};recBtn.onclick=toggleRec;
let snapReq=false;const snapshot=()=>{snapReq=true;};
function doSnap(){snapReq=false;const a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download='cozy-cottage-'+Date.now()+'.png';document.body.appendChild(a);a.click();a.remove();}
$('snapBtn').onclick=snapshot;

/* ===== controls ===== */
const pauseBtn=$('pauseBtn'),muteBtn=$('muteBtn');
function togglePause(){
  paused=!paused;pauseBtn.textContent=paused?'▶ Play':'⏸ Pause';
  if(recorder&&recording){const now=performance.now();
    if(paused){if(recorder.state==='recording')recorder.pause();recPausedAt=now;}
    else{if(recorder.state==='paused')recorder.resume();if(recPausedAt){recPausedTotal+=now-recPausedAt;recPausedAt=0;}}}
  if(paused)resound();
}
pauseBtn.onclick=togglePause;
$('speed').oninput=e=>{speed=parseFloat(e.target.value);$('speedVal').textContent=speed.toFixed(1)+'×';resound();};
const toggleMute=()=>{muted=!muted;muteBtn.textContent=muted?'🔇 Unmute':'🔊 Mute';applyVol();};
muteBtn.onclick=toggleMute;$('vol').oninput=e=>{volume=parseFloat(e.target.value);applyVol();};
$('restartBtn').onclick=()=>{if(loopMode){loopT=0;return;}time=0;resound();fadeT=0;pan.set(0,0,0);if(proChk.checked)dir.start();};
const panelEl=$('panel'),panelToggle=$('panelToggle');
function setPanel(o){panelEl.classList.toggle('open',o);panelToggle.textContent=o?'✕':'⚙';}
panelToggle.onclick=()=>setPanel(!panelEl.classList.contains('open'));
$('quickPause').onclick=()=>pauseBtn.click();$('quickRec').onclick=()=>recBtn.click();setPanel(!small());
addEventListener('keydown',e=>{
  if(e.target.tagName==='SELECT')return;const k=e.key.toLowerCase();
  if(k===' '){e.preventDefault();togglePause();}else if(k==='r')toggleRec();else if(k==='m')toggleMute();else if(k==='p')snapshot();
  else if(k===',')setSync(syncMs-5);else if(k==='.')setSync(syncMs+5);
});
addEventListener('resize',()=>{if(recording&&!recIsPro)return;applyOut();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&recording&&!paused)togglePause();});
lock(false);applyOut();

/* ===== scenery: sky, sun, clouds, hills, meadow trees, country road ===== */
const skyU={top:{value:new T.Color()},bot:{value:new T.Color()}};
const sky=new T.Mesh(new T.SphereGeometry(300,24,16),new T.ShaderMaterial({uniforms:skyU,side:T.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 top;uniform vec3 bot;varying float h;void main(){float k=smoothstep(-.02,.55,h);gl_FragColor=linearToOutputTexel(vec4(mix(bot,top,k),1.));}'}));
sky.renderOrder=-1;scene.add(sky);
const sunDisc=new T.Mesh(new T.SphereGeometry(9,16,12),new T.MeshBasicMaterial({color:0xfff3c0,fog:false}));
const halo=new T.Mesh(new T.SphereGeometry(20,16,12),new T.MeshBasicMaterial({color:0xfff0b0,fog:false,transparent:true,opacity:.22,depthWrite:false}));
scene.add(sunDisc,halo);
const cloudMat=new T.MeshStandardMaterial({color:0xffffff,roughness:1,flatShading:true,fog:false,emissive:0xffffff,emissiveIntensity:.15});
const clouds=new T.Group();scene.add(clouds);
for(let i=0;i<14;i++){
  const c=new T.Group(),n=4+((Math.random()*3)|0);
  for(let j=0;j<n;j++){const b=new T.Mesh(new T.IcosahedronGeometry(2.5+Math.random()*2.2,1),cloudMat);b.position.set((j-n/2)*3.2+Math.random(),Math.random()*1.4,(Math.random()-.5)*2.5);b.scale.y=.6;c.add(b);}
  const an=Math.random()*Math.PI*2,rr=70+Math.random()*80;c.position.set(Math.cos(an)*rr,32+Math.random()*18,Math.sin(an)*rr);c.rotation.y=-an+Math.PI/2;clouds.add(c);
}

const SKT=[0x7f8fe0,0x3f86e0,0x4b66b8].map(c=>new T.Color(c)),SKB=[0xffc79a,0xd3ebff,0xffcf99].map(c=>new T.Color(c));
const SD=[0xffc890,0xfff2d8,0xffb870].map(c=>new T.Color(c));
const c1_=new T.Color(),c2_=new T.Color(),sDir=new T.Vector3();
function tri(arr,p,out){return p<.5?out.copy(arr[0]).lerp(arr[1],p*2):out.copy(arr[1]).lerp(arr[2],(p-.5)*2);}
function bgUpdate(dt){
  const pr=loopMode?.8:clamp(time/TOTAL,0,1);hemi.intensity=.74;
  /* KT rows: [dawn,noon,golden] for each of: top, bottom */
  tri(SKT,pr,skyU.top.value);tri(SKB,pr,skyU.bot.value);
  scene.fog.color.copy(skyU.bot.value);scene.background.copy(skyU.bot.value);
  hemi.color.copy(skyU.top.value).lerp(c2_.set(0xffffff),.55);
  const el=pr<.5?lerp(.32,1.0,pr*2):lerp(1.0,.4,(pr-.5)*2),az=.75;
  sDir.set(Math.cos(el)*Math.cos(az),Math.sin(el),Math.cos(el)*Math.sin(az));
  sun.position.copy(sDir).multiplyScalar(26);tri(SD,pr,sun.color);sun.intensity=.78*(pr<.5?lerp(1.2,1.6,pr*2):lerp(1.6,1.35,(pr-.5)*2));
  sunDisc.position.copy(sDir).multiplyScalar(260);halo.position.copy(sunDisc.position);
  cloudMat.color.copy(c1_.set(0xffffff)).lerp(tri(SD,pr,c2_),.45);cloudMat.emissive.copy(cloudMat.color);
  TOWN.matG.color.copy(GDAY).lerp(GWARM,clamp((pr-.45)/.45,0,1));
  if(!paused)clouds.rotation.y+=dt*.006*(loopMode?1:speed);
}

const mkC={},mk=(hex,r=.85)=>mkC[hex+'_'+r]||(mkC[hex+'_'+r]=M(hex,r));
/* ===== toy-town scenery code taken from the open-world project (low-poly, vertex-coloured) ===== */
const TOWN=(function(){
const SEASON=0,seasonMap=c=>c;function shopFront(){}
const S=48,BLK=36,LOT=32,Y0=0;let R=5,LQ=false,ZN=3,WL=0;
const hash=(a,b,c)=>{let h=(a*374761393+b*668265263+c*2147483647)|0;h=(h^(h>>>13))*1274126177|0;return(h^(h>>>16))>>>0};
const rng=s=>{let a=s>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const K=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
const sh=(c,f)=>[Math.min(1,c[0]*f),Math.min(1,c[1]*f),Math.min(1,c[2]*f)];
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const SIDES=[{nx:0,nz:1},{nx:0,nz:-1},{nx:1,nz:0},{nx:-1,nz:0}];
function autoCol(x,y,z,w,h,d){if(typeof curCol==='undefined')return;const t=y+h;for(const c of curCol){if(Math.abs(c.x-x)<c.w/2+.3&&Math.abs(c.z-z)<c.d/2+.3&&c.h>=t-.2)return}curCol.push({x,z,w,d,h:t,auto:1})}
function fenceCol(x,z,w,d,h,t){const H=Y0+h;curCol.push({x,z:z-d/2,w:w+t,d:t,h:H},{x,z:z+d/2,w:w+t,d:t,h:H},{x:x-w/2,z,w:t,d:d,h:H},{x:x+w/2,z,w:t,d:d,h:H})}
class B{constructor(){this.p=[];this.n=[];this.c=[]}
 tri(a,b,c,col){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;for(const v of[a,b,c]){this.p.push(v[0],v[1],v[2]);this.n.push(nx,ny,nz);this.c.push(col[0],col[1],col[2])}}
 quad(a,b,c,d,col){this.tri(a,b,c,col);this.tri(a,c,d,col)}
 box(x,y,z,w,h,d,col){if(this.solid&&h>=.85&&w>=.2&&d>=.2&&y<=1.7&&y+h>=1)autoCol(x,y,z,w,h,d);const a=w/2,e=d/2,t=y+h,P=(sx,yy,sz)=>[x+sx*a,yy,z+sz*e];
  this.quad(P(1,y,1),P(1,y,-1),P(1,t,-1),P(1,t,1),col);this.quad(P(-1,y,-1),P(-1,y,1),P(-1,t,1),P(-1,t,-1),col);
  this.quad(P(-1,y,1),P(1,y,1),P(1,t,1),P(-1,t,1),col);this.quad(P(1,y,-1),P(-1,y,-1),P(-1,t,-1),P(1,t,-1),col);
  this.quad(P(-1,t,1),P(1,t,1),P(1,t,-1),P(-1,t,-1),sh(col,1.1))}
 cone(x,y,z,r,h,col,n=6,rot=0){const ap=[x,y+h,z],pt=i=>[x+r*Math.cos(rot+i/n*6.2832),y,z+r*Math.sin(rot+i/n*6.2832)];for(let i=0;i<n;i++)this.tri(pt(i),pt(i+1),ap,i%2?sh(col,.92):col)}
 mesh(mat){if(!this.p.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(SEASON?seasonMap(this.c):this.c,3));return new THREE.Mesh(g,mat)}}
const wq=(b,x,y,z,s,wide,h,th,col)=>{const px=x+s.nx*th,pz=z+s.nz*th,tx=s.nz?s.nz*wide/2:0,tz=s.nx?-s.nx*wide/2:0;b.quad([px-tx,y,pz-tz],[px+tx,y,pz+tz],[px+tx,y+h,pz+tz],[px-tx,y+h,pz-tz],col)};
const bn=(b,x,y,z,s,wide,h,th,col)=>b.box(x+s.nx*th/2,y,z+s.nz*th/2,s.nz?wide:th,h,s.nz?th:wide,col);
function roof(m,x,y,z,w,d,h,col,ax){const a=w/2,e=d/2,c2=sh(col,.82),g=K('#f3ead8');
 if(ax){const A=[x-a,y+h,z],Bb=[x+a,y+h,z];m.quad([x-a,y,z+e],[x+a,y,z+e],Bb,A,col);m.quad([x+a,y,z-e],[x-a,y,z-e],A,Bb,c2);m.tri([x-a,y,z-e],[x-a,y,z+e],A,g);m.tri([x+a,y,z+e],[x+a,y,z-e],Bb,g)}
 else{const A=[x,y+h,z-e],Bb=[x,y+h,z+e];m.quad([x+a,y,z-e],[x+a,y,z+e],Bb,A,col);m.quad([x-a,y,z+e],[x-a,y,z-e],A,Bb,c2);m.tri([x-a,y,z-e],[x+a,y,z-e],A,g);m.tri([x+a,y,z+e],[x-a,y,z+e],Bb,g)}}
const v3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],cr:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}};
let HI=false,CS=0,curCol=[],curInfo={};
const TRP={pine:['#2f7d4f','#24694a','#3a8a55'].map(K),blossom:['#ff9ec2','#ffb7d0','#ff86b0','#7cc96f','#ffc6da'].map(K),autumn:['#e8793a','#d9503a','#f2a93b','#c9712f','#e9b44c'].map(K),green:['#6cc067','#52b36a','#8ccf5a','#3f9d5e','#74c26a','#9bd870'].map(K)};
function limb(b,a,c,r0,r1,col,n=5){const ax=v3.nm(v3.sub(c,a)),u=v3.nm(v3.cr(ax,Math.abs(ax[1])>.9?[1,0,0]:[0,1,0])),w=v3.cr(ax,u);
 const ring=(p,r,i)=>{const t=i/n*6.2832,cs=Math.cos(t)*r,sn=Math.sin(t)*r;return[p[0]+u[0]*cs+w[0]*sn,p[1]+u[1]*cs+w[1]*sn,p[2]+u[2]*cs+w[2]*sn]};
 for(let i=0;i<n;i++)b.quad(ring(a,r0,i),ring(a,r0,i+1),ring(c,r1,i+1),ring(c,r1,i),i%2?sh(col,.85):col)}
// low-poly icosphere (flat shaded blobs: tree cores, bushes, clouds)
const ICO={};
function ico(sub){if(ICO[sub])return ICO[sub];const t=(1+Math.sqrt(5))/2;const V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(v3.nm);
 let F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
 for(let s=0;s<sub;s++){const cache={},N=[],mp=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(cache[k]!==undefined)return cache[k];V.push(v3.nm(v3.mul(v3.add(V[a],V[b]),.5)));return cache[k]=V.length-1};
  for(const[a,b,c]of F){const ab=mp(a,b),bc=mp(b,c),ca=mp(c,a);N.push([a,ab,ca],[b,bc,ab],[c,ca,bc],[ab,bc,ca])}F=N}
 return ICO[sub]={V,F}}
function blob(b,cx,cy,cz,rx,ry,rz,colFn,tr,jit=.12,sub=1,flat=9){const{V,F}=ico(sub),fy=cy-ry*flat;
 const P=V.map(v=>{const j=1+(tr()-.5)*jit*2;return[cx+v[0]*rx*j,Math.max(fy,cy+v[1]*ry*j),cz+v[2]*rz*j]});
 for(const[a,c,d]of F){const n=v3.nm(v3.add(v3.add(V[a],V[c]),V[d]));b.tri(P[a],P[c],P[d],colFn(n))}}
// a single pointed, slightly drooping leaf: 2 triangles folded along the midrib
function leafAt(b,tr,p,dir,len,col,ow=.7){const a=v3.nm([dir[0]*ow+(tr()-.5)*1.2,dir[1]*ow+(tr()-.5)*1.2-.08,dir[2]*ow+(tr()-.5)*1.2]),
 s=v3.nm(v3.cr(a,[tr()-.5,tr()-.1,tr()-.5])),wd=len*.42,mid=v3.add(p,v3.mul(a,len*.45)),tip=v3.add(v3.add(p,v3.mul(a,len)),[0,-len*.2,0]);
 b.tri(p,v3.add(mid,v3.mul(s,wd)),tip,col);b.tri(p,tip,v3.sub(mid,v3.mul(s,wd)),sh(col,.9))}
// crown = several lobes, each a dark core + hundreds of individual leaves
function crown(b,tr,lobes,pal,per,len,fl=-9){
 for(const[cx,cy,cz,rx,ry,rz]of lobes){const base=pick(tr,pal);
  blob(b,cx,cy,cz,rx*.72,ry*.72,rz*.72,n=>sh(base,.4+.25*(n[1]*.5+.5)),tr,.12,1,fl>-9?(cy-fl)/(ry*.72):9);
  for(let i=0;i<per;i++){let d=v3.nm([tr()*2-1,tr()*2-1,tr()*2-1]);if(d[1]<-.5)d=v3.nm([d[0],-.5+tr()*.3,d[2]]);
   const rr=.8+.28*Math.sqrt(tr()),p=[cx+d[0]*rx*rr,cy+d[1]*ry*rr,cz+d[2]*rz*rr];if(p[1]<fl+.04)continue;
   const lit=.68+.5*(d[1]*.5+.5)*(rr-.45);leafAt(b,tr,p,d,len*(.8+tr()*.5),sh(pick(tr,pal),lit*(.88+tr()*.24)))}}}
// jagged conifer tier
function tier(b,x,y,z,r,h,col,n=10){const ap=[x,y+h,z],pts=[];for(let i=0;i<n*2;i++){const a=i/(n*2)*6.2832,e=i%2;pts.push([x+Math.cos(a)*r*(e?.7:1),y+(e?h*.1:0),z+Math.sin(a)*r*(e?.7:1)])}
 const c=[x,y+h*.14,z],m=n*2;for(let i=0;i<m;i++){const q=pts[i],w=pts[(i+1)%m];b.tri(q,w,ap,sh(col,i%2?.86:1.04));b.tri(w,q,c,sh(col,.55))}}
function tree(m,r0,x,z,s=1,y=Y0){curCol.push({x,z,w:.55*s,d:.55*s,h:y+2.2*s});const tr=rng(hash((x*31|0)+977,(z*31|0)+131,CS)),k=tr(),bark=K(k>.42&&k<.5?'#d9d2c3':'#7a4f35'),pine=k<.28,pal=pine?TRP.pine:k<.42?TRP.blossom:k<.55?TRP.autumn:TRP.green;
 if(!HI){m.box(x,y,z,.5*s,1.7*s,.5*s,bark);
  if(pine)for(let q=0;q<(LQ?2:3);q++)tier(m,x,y+(1+q*1.4)*s,z,(2.1-q*.5)*s,2.3*s,pal[q%3],8);
  else{blob(m,x,y+3.3*s,z,2.1*s,1.8*s,2.1*s,n=>sh(pal[0],.7+.4*(n[1]*.5+.5)),tr,.16,1);if(!LQ)blob(m,x+.9*s,y+4.1*s,z+.3*s,1.2*s,1*s,1.2*s,n=>sh(pal[1],.8+.4*(n[1]*.5+.5)),tr,.16,1)}return}
 if(pine){limb(m,[x,y,z],[x,y+2.6*s,z],.34*s,.16*s,bark,6);
  for(let q=0;q<6;q++){const f=q/6,rr=(2.4-f*1.95)*s,yy=y+(1+f*5.2)*s;tier(m,x,yy,z,rr,2*s,sh(pick(tr,pal),.8+f*.25),11);
   for(let l=0,nn=Math.round(28*(1-f*.5));l<nn;l++){const a=tr()*6.28,d=[Math.cos(a),-.45,Math.sin(a)],rad=rr*(.4+.55*tr());
    leafAt(m,tr,[x+d[0]*rad,yy+2*s*(1-rad/rr)+.05,z+d[2]*rad],d,.6*s,sh(pick(tr,pal),.9+f*.3),.85)}}
  m.cone(x,y+6.2*s,z,.35*s,1.5*s,sh(pal[2],1.1),6);return}
 const H=(2+tr()*.8)*s,jx=(tr()-.5)*.6*s,jz=(tr()-.5)*.6*s,cx=x+jx,cy=y+H+1.2*s,cz=z+jz;
 m.cone(x,y,z,.7*s,1.0*s,bark,7);limb(m,[x,y,z],[cx,y+H,cz],.33*s,.2*s,bark,7);
 const lobes=[[cx,cy+.2*s,cz,1.9*s,1.6*s,1.9*s],[cx,cy+1.6*s,cz,1.2*s,1*s,1.2*s]];
 for(let q=0;q<4;q++){const a=q*1.571+tr()*.8,lx=cx+Math.cos(a)*1.4*s,lz=cz+Math.sin(a)*1.4*s,ly=cy+(tr()-.2)*.9*s;
  lobes.push([lx,ly,lz,1.25*s,1.05*s,1.25*s]);limb(m,[cx,y+H*.85,cz],[lx,ly-.5*s,lz],.12*s,.06*s,bark,4)}
 crown(m,tr,lobes,pal,210,.45*s)}
function flower(m,x,z,tr,yb=Y0+.2){const c=K(pick(tr,['#ff8fab','#ffd166','#c77dff','#ff7a59','#ffffff'])),g=K('#4a8f45');
 m.box(x,yb,z,.05,.55,.05,g);leafAt(m,tr,[x,yb+.18,z],[tr()-.5,.2,tr()-.5],.22,g,.9);
 m.cone(x,yb+.5,z,.24,.09,c,6,tr()*3);m.cone(x,yb+.55,z,.09,.1,K('#ffd84a'),5)}
function bush(m,x,z,s=1){curCol.push({x,z,w:1.7*s,d:1.7*s,h:Y0+1.1*s});const tr=rng(hash((x*31|0)+55,(z*31|0)+3,CS)),pal=TRP.green;
 if(!HI){blob(m,x,Y0+.55*s,z,1.15*s,.85*s,1.15*s,n=>sh(pal[1],.75+.4*(n[1]*.5+.5)),tr,.14,1,.55);return}
 crown(m,tr,[[x,Y0+.62*s,z,1.1*s,.78*s,1.1*s],[x+.55*s,Y0+.5*s,z+.3*s,.7*s,.55*s,.7*s],[x-.5*s,Y0+.45*s,z-.35*s,.65*s,.5*s,.65*s]],pal,60,.28*s,Y0);
 if(tr()<.5)for(let q=0;q<5;q++){const a=tr()*6.28,rr=tr()*s;flower(m,x+Math.cos(a)*rr,z+Math.sin(a)*rr,tr,Y0)}}
// neat clipped hedge: crisp box with chamfered top, covered in small leaves when close
function hedge(m,x,z,w,d,h){const tr=rng(hash((x*31|0)+21,(z*31|0)+9,CS)),g=TRP.green[3];
 if(!HI){m.box(x,Y0,z,w,h*.85,d,sh(g,.85));m.box(x,Y0+h*.85,z,w-.3,h*.15,d-.3,sh(g,1.05));return}
 m.box(x,Y0,z,w,h*.86,d,sh(g,.5));m.box(x,Y0+h*.86,z,w-.3,h*.14,d-.3,sh(g,.65));
 const n=Math.round((w*d+2*h*(w+d))*30);
 for(let q=0;q<n;q++){const f=tr()*(w*d+2*h*(w+d));let p,nr;
  if(f<w*d){p=[x+(tr()-.5)*(w-.3),Y0+h,z+(tr()-.5)*(d-.3)];nr=[0,1,0]}
  else if(f<w*d+2*h*w){const s=tr()<.5?1:-1;p=[x+(tr()-.5)*w,Y0+.05+tr()*h*.9,z+s*d/2];nr=[0,0,s]}
  else{const s=tr()<.5?1:-1;p=[x+s*w/2,Y0+.05+tr()*h*.9,z+(tr()-.5)*d];nr=[s,0,0]}
  const lit=.6+.45*((p[1]-Y0)/h);leafAt(m,tr,p,nr,.3,sh(pick(tr,TRP.green),lit*(.9+tr()*.2)),.35)}}
function bed(m,x,z,w=3,d=2){const tr=rng(hash((x*31|0)+7,(z*31|0)+11,CS));m.box(x,Y0,z,w,.22,d,K('#8a6a4a'));const n=HI?Math.round(w*d*1.8):3;for(let q=0;q<n;q++)flower(m,x+(tr()-.5)*(w-.4),z+(tr()-.5)*(d-.4),tr)}
const PAL=[{w:['#f4cfa4','#f7e3b5','#eba9a3','#d4e3c4','#bcd7ea','#f0c4d4'],r:['#c2543c','#8a4b38','#5d6d8a','#a8584a']},
 {w:['#b9c7d9','#d6dde8','#9fb4c8','#c8c3d6','#e6e8ee'],r:['#5a5f6a','#6b7280']},
 {w:['#ffd9a0','#f5b7a5','#a8d5c9','#ffe6a8','#c7b8ea','#9fd0e8'],r:['#d1603d','#3f7d6f','#b8453a']},
 {w:['#f7f1e6','#efe0c8','#f3d9c4','#e8efe9'],r:['#c4693f','#b85c38','#4a7fa8']}];
const WEIGHTS=[[.65,.15,.2,0],[.3,.3,.4,0],[.25,.45,.3,0],[.5,.2,.3,0]];
const DOORS=['#6b3f2a','#2f5d7a','#a8403a','#2f6b4f'],AWN=[['#e04a4a','#ffffff'],['#2f8f83','#fff5df'],['#f2a33a','#ffffff']];
function building(m,gl,r,x,z,w,d,o){
 const y=o.y||Y0,H=o.floors*o.fh,W=o.wall,T=K('#fffaf0'),fr=o.front;let cobj=null;if(!o.y){cobj={x,z,w:w+.3,d:d+.3,h:Y0+H+(o.roof=='gable'||o.roof=='hip'?2.4:0),kind:o.shop?'shop':o.floors>=4?'apt':'house',floors:o.floors};curCol.push(cobj)}
 m.box(x,y,z,w,H,d,W);if(!o.y)m.box(x,y,z,w+.3,.6,d+.3,sh(W,.8));m.box(x,y+H-.3,z,w+.6,.4,d+.6,T);
 for(const s of SIDES){const L=s.nz?w:d,off=(s.nz?d:w)/2,n=Math.max(1,Math.floor(L/(o.pitch||3.4))),p=L/n;
  for(let f=0;f<o.floors;f++){if(f==0&&s==fr&&o.shop)continue;
   for(let k=0;k<n;k++){const t=(k-(n-1)/2)*p;if(f==0&&!o.y&&s==fr&&Math.abs(t)<.5)continue;
    const wx=x+(s.nz?t:0)+s.nx*off,wz=z+(s.nx?t:0)+s.nz*off,wy=y+f*o.fh+.8+(o.fh-3.2)/2,l=.5+.5*r();
    if(WL==2){wq(m,wx,wy-.25,wz,s,1.9,2.3,.03,T);wq(gl,wx,wy-.1,wz,s,1.5,1.9,.08,[l,l,l])}else if(WL==1){bn(m,wx,wy-.25,wz,s,1.9,2.3,.12,T);wq(gl,wx,wy-.1,wz,s,1.5,1.9,.14,[l,l,l])}else{bn(m,wx,wy-.25,wz,s,1.9,2.3,.12,T);bn(gl,wx,wy-.1,wz,s,1.5,1.9,.2,[l,l,l])}
    if(o.balc&&f>0&&s==fr&&k%2==0){const by=y+f*o.fh;bn(m,wx,by,wz,s,2.3,.2,1.2,T);bn(m,wx+s.nx*1.1,by+.2,wz+s.nz*1.1,s,2.3,.8,.1,sh(W,.9));if(r()<.5)m.box(wx+s.nx*.8,by+.2,wz+s.nz*.8,.7,.6,.7,K('#4fae5e'))}}}}
 const fx=x+fr.nx*w/2,fz=z+fr.nz*d/2,L=fr.nz?w:d;if(cobj)cobj.door={x:fx+fr.nx*1.1,z:fz+fr.nz*1.1,nx:fr.nx,nz:fr.nz};
 bn(m,fx,y,fz,fr,1.7,2.5,.3,K(pick(r,DOORS)));bn(m,fx,y,fz,fr,2.6,.2,1,K('#cfc8bd'));
 if(o.shop){bn(gl,fx,y+.5,fz,fr,L*.8,2.3,.15,[.9,.9,.9]);const ac=pick(r,AWN);
  for(let q=0;q<6;q++){const tt=(q-2.5)*L*.8/6;bn(m,fx+(fr.nz?tt:0),y+3,fz+(fr.nx?tt:0),fr,L*.8/6,.25,1.8,K(ac[q%2]))}
  bn(m,fx,y+3.4,fz,fr,L*.5,.8,.3,K(pick(r,['#ff7a59','#3aa6a0','#f6c344','#7b6cf6'])));shopFront(m,gl,r,fx,fz,fr,L,y,o.kind)}
 const top=y+H;
 if(o.roof=='gable'){roof(m,x,top,z,w+.8,d+.8,3.4,o.rc,r()<.5);m.box(x+w*.2,top+1,z,.9,3.2,.9,K('#a65e4a'))}
 else if(o.roof=='hip'&&Math.abs(w-d)<1.5)m.cone(x,top,z,Math.max(w,d)*.62,3.6,o.rc,4,Math.PI/4);
 else if(o.roof=='hip')roof(m,x,top,z,w+.8,d+.8,3.4,o.rc,w>d);
 else if(o.roof=='flat'){m.box(x,top,z-d/2+.15,w,.7,.3,T);m.box(x,top,z+d/2-.15,w,.7,.3,T);m.box(x-w/2+.15,top,z,.3,.7,d,T);m.box(x+w/2-.15,top,z,.3,.7,d,T);
  if(r()<.5){const tx=x-w*.2,tz=z-d*.2;for(const a of[-1,1])for(const c of[-1,1])m.box(tx+a*.6,top,tz+c*.6,.2,.6,.2,K('#59606c'));m.box(tx,top+.6,tz,1.8,1.4,1.8,K('#8a96a8'));m.cone(tx,top+2,tz,1.4,1,K('#6b7686'),6)}
  if(r()<.7){m.box(x+w*.2,top,z+d*.15,1.5,.9,1,K('#c9ced6'))}
  if(o.garden){m.box(x+w*.15,top,z-d*.15,w*.35,.4,d*.3,K('#6fbf62'));tree(m,r,x+w*.15,z-d*.15,.5,top+.4)}
  if(o.ant)m.box(x,top,z,.25,7.5,.25,K('#8a8f98'))}}
function lamp(m,gl,x,z,h=4.2){m.box(x,Y0,z,.22,h,.22,K('#3b4050'));gl.box(x,Y0+h,z,.8,.4,.8,[1,1,1])}
function bench(m,x,z,alongX=true){const w=alongX?2:.6,d=alongX?.6:2,c=K('#a8754a');curCol.push({x,z,w,d,h:Y0+.6});m.box(x,Y0+.45,z,w,.12,d,c);m.box(x+(alongX?0:-.25),Y0+.57,z+(alongX?-.25:0),alongX?w:.1,.5,alongX?.1:d,c);for(const s of[-1,1])m.box(x+(alongX?s*.8:0),Y0,z+(alongX?0:s*.8),.12,.45,.12,K('#3b4050'))}
const matM=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),matG=new THREE.MeshBasicMaterial({vertexColors:true}),matL=new THREE.MeshBasicMaterial({vertexColors:true});
const GL=[.2,.28,.38],DK=[.07,.07,.08],WH=[1,1,1],HL=[1,.96,.78],TL=[1,.2,.18],CH=[.72,.74,.78],PL=[.95,.95,.9];
const loft=(rings,fn)=>{const n=rings[0].length;for(let i=0;i<rings.length-1;i++)for(let k=0;k<n;k++){const[bd,c]=fn(i,k);bd.quad(rings[i][k],rings[i][(k+1)%n],rings[i+1][(k+1)%n],rings[i+1][k],c)}};
const cap=(bd,ring,c)=>{const n=ring.length,m=[0,1,2].map(a=>ring.reduce((s,p)=>s+p[a],0)/n);for(let k=0;k<n;k++)bd.tri(ring[k],ring[(k+1)%n],m,c)};
const bring=(z,a,b,w)=>{const h=b-a;return[[-w*.9,a,z],[w*.9,a,z],[w,a+h*.3,z],[w*.99,a+h*.88,z],[w*.84,b,z],[-w*.84,b,z],[-w*.99,a+h*.88,z],[-w,a+h*.3,z]]};
function wheel(t,x,z,r=.42,w=.3){const n=12,sg=Math.sign(x),o=x+sg*w/2,P=(xx,i,k=1)=>{const a=i/n*6.2832;return[xx,r+Math.sin(a)*r*k,z+Math.cos(a)*r*k]};
 for(let i=0;i<n;i++){t.quad(P(x-w/2,i),P(x+w/2,i),P(x+w/2,i+1),P(x-w/2,i+1),DK);t.quad(P(o,i),P(o,i+1),P(o,i+1,.66),P(o,i,.66),[.12,.12,.13]);
  const q=o+sg*.012;t.tri([q,r,z],P(q,i,.66),P(q,i+1,.66),i%2?CH:[.82,.84,.88]);t.tri([q+sg*.01,r,z],P(q+sg*.01,i,.2),P(q+sg*.01,i+1,.2),[.3,.3,.34])}}
function arch(t,x,z,r){const n=8,ra=r+.05,P=i=>{const a=i/n*Math.PI;return[x,r+Math.sin(a)*ra,z+Math.cos(a)*ra]};for(let i=0;i<n;i++)t.tri([x,r,z],P(i),P(i+1),[.03,.03,.04])}
function car(p,t,l,o){const hw=o.hw||.93,H=o.L/2,bs=o.body,cb=o.cab,yb=o.yb||.3,wr=o.wr||.4,n=cb.length-1;
 const rg=bs.map(([z,a,b,w])=>bring(z,a,b,w*hw));loft(rg,(i,k)=>k==0?[t,DK]:[p,WH]);cap(p,rg[0],WH);cap(p,rg[rg.length-1],WH);
 const cr=cb.map(([z,y0,y1,wb,wt])=>[[-wb,y0,z],[wb,y0,z],[wt,y1,z],[-wt,y1,z]]),sg=o.sideGlass===undefined?n:o.sideGlass;
 loft(cr,(i,k)=>k==0?[t,DK]:k==2?((i==0||(i==n-1&&o.rearGlass!==false))?[t,GL]:[p,WH]):(i<sg?[t,GL]:[p,WH]));
 if(o.capRear=='glass')cap(t,cr[n],GL);else cap(p,cr[n],WH);
 const bz=(cb[1][0]+cb[2][0])/2,hm=bs[2][2]-yb;
 for(const s of[-1,1]){const ti=s>0?2:3,bi=s>0?1:0;
  limb(p,cr[0][bi],cr[1][ti],.05,.045,WH,4);limb(p,cr[n-1][ti],cr[n][bi],.05,.045,WH,4);limb(p,cr[1][ti],cr[n-1][ti],.04,.04,WH,4);
  if(n>=3&&o.sideGlass!==0)p.box(s*(cb[1][3]+cb[1][4])/2*.96,cb[1][1],bz,.07,cb[1][2]-cb[1][1],.14,WH);
  p.box(s*(hw+.1),cb[0][1]+.04,cb[0][0]-.1,.14,.1,.2,WH);
  for(const z of(o.seams||[cb[0][0]-.05,bz,cb[n][0]+.1])){t.box(s*(hw+.003),yb+hm*.3,z,.012,hm*.58,.02,[.04,.04,.05])}
  t.box(s*(hw+.01),yb+hm*.7,bz+.3,.03,.04,.16,CH);
  const hy=yb+(bs[1][2]-yb)*.55,hz=(bs[0][0]+bs[1][0])/2;
  l.box(s*hw*.62,hy,hz+.04,.4,.15,.12,HL);l.box(s*hw*.64,yb+(bs[bs.length-2][2]-yb)*.6,bs[bs.length-1][0]+(bs[bs.length-2][0]-bs[bs.length-1][0])*.5-.04,.4,.14,.12,TL);
  for(const z of o.wz){wheel(t,s*(hw-.14),z,wr);arch(t,s*(hw+.004),z,wr)}}
 t.box(0,hy0(o),H-.02,hw*1.1,.17,.12,DK);t.box(0,yb-.05,H-.04,hw*1.72,.15,.2,[.2,.2,.22]);t.box(0,yb-.05,-H+.04,hw*1.72,.15,.2,[.2,.2,.22]);
 t.box(0,yb+.06,H+.02,.5,.12,.03,PL);t.box(0,yb+.2,-H-.01,.5,.12,.03,PL)}
const hy0=o=>(o.yb||.3)+(o.body[1][2]-(o.yb||.3))*.5;
const SED={L:4.5,hw:.93,yb:.3,wz:[1.45,-1.4],wr:.4,body:[[2.25,.34,.58,.84],[2.12,.3,.72,.96],[1.6,.3,.84,1],[.95,.3,.86,1],[-1.25,.3,.86,1],[-1.98,.3,.88,.98],[-2.25,.34,.74,.86]],
 cab:[[.85,.84,.84,.74,.7],[.15,.84,1.45,.74,.6],[-.85,.84,1.43,.74,.6],[-1.45,.86,.86,.74,.7]]};
const HAT={L:3.9,hw:.9,yb:.3,wz:[1.25,-1.15],wr:.38,body:[[1.95,.34,.56,.84],[1.82,.3,.7,.96],[1.3,.3,.82,1],[.75,.3,.84,1],[-1.65,.3,.88,1],[-1.95,.34,.8,.9]],
 cab:[[.7,.82,.82,.72,.7],[.05,.82,1.45,.72,.6],[-1.2,.82,1.45,.72,.6],[-1.85,.84,.95,.72,.66]],capRear:'glass'};
const SUVd={L:4.7,hw:1,yb:.42,wz:[1.5,-1.5],wr:.48,body:[[2.35,.45,.78,.88],[2.2,.42,.95,.97],[1.7,.42,1.1,1],[1,.42,1.12,1],[-2.1,.42,1.12,1],[-2.35,.45,1,.9]],
 cab:[[.95,1.1,1.1,.82,.78],[.3,1.1,1.75,.82,.7],[-2.05,1.1,1.78,.82,.7],[-2.32,1.1,1.5,.82,.7]],capRear:'glass'};
const VAN={L:4.9,hw:1,yb:.38,wz:[1.55,-1.5],wr:.44,sideGlass:2,rearGlass:false,body:[[2.45,.42,.8,.88],[2.3,.38,1,.97],[1.8,.38,1.18,1],[1.1,.38,1.2,1],[-2.3,.38,1.2,1],[-2.45,.42,1.1,.92]],
 cab:[[1.1,1.2,1.2,.84,.8],[.55,1.2,2,.84,.78],[-.2,1.2,2.05,.84,.78],[-2.42,1.2,2.05,.84,.78]],seams:[1.1,-.2,-.95]};
const rack=(t,w,z)=>t.box(0,1.79,z,w,.04,.05,DK);
function pickup(p,t,l){car(p,t,l,{L:5,hw:.97,yb:.36,wz:[1.6,-1.65],wr:.44,sideGlass:3,body:[[2.5,.4,.7,.86],[2.35,.36,.88,.97],[1.8,.36,1,1],[.9,.36,1.02,1],[-.2,.36,1.02,1]],
  cab:[[.85,1.02,1.02,.78,.74],[.25,1.02,1.6,.78,.64],[-.45,1.02,1.6,.78,.64],[-.7,1.02,1.15,.78,.7]],capRear:'glass'});
 t.box(0,.74,-1.5,1.78,.1,2.2,DK);for(const s of[-1,1])p.box(s*.9,.42,-1.5,.12,.62,2.2,WH);p.box(0,.42,-2.58,1.9,.62,.1,WH);p.box(0,.42,-.4,1.9,.62,.1,WH);
 t.box(0,.2,-2.6,1.7,.15,.2,[.2,.2,.22])}
function truck(p,t,l){const hw=1.1;t.box(0,.4,-.2,1.6,.35,7.8,DK);
 const rg=[[3.8,.55,1,.9],[3.7,.5,1.4,1],[3,.5,1.5,1],[1.75,.5,1.5,1]].map(([z,a,b,w])=>bring(z,a,b,w*hw));loft(rg,(i,k)=>k==0?[t,DK]:[p,WH]);cap(p,rg[0],WH);
 const cr=[[3.1,1.5,1.5,.95,.9],[2.7,1.5,2.5,.95,.9],[1.8,1.5,2.5,.95,.9]].map(([z,y0,y1,wb,wt])=>[[-wb,y0,z],[wb,y0,z],[wt,y1,z],[-wt,y1,z]]);
 loft(cr,(i,k)=>k==0?[t,DK]:k==2?(i==0?[t,GL]:[p,WH]):(i<1?[t,GL]:[p,WH]));cap(p,cr[2],WH);
 for(const s of[-1,1]){limb(p,cr[0][s>0?1:0],cr[1][s>0?2:3],.06,.05,WH,4);p.box(s*(hw+.12),1.9,3.0,.14,.3,.2,DK);
  t.box(s*(hw+.006),1.7,2.3,.02,.8,1.2,GL);l.box(s*.78,.85,3.82,.42,.18,.06,HL);l.box(s*.95,1.0,-4.22,.4,.2,.06,TL);
  for(const z of[2.9,-2.4,-3.7]){wheel(t,s*(hw-.16),z,.5,.36);arch(t,s*(hw+.004),z,.5)}}
 t.box(0,.85,3.83,1.4,.35,.05,DK);t.box(0,.4,3.8,2.1,.2,.2,[.2,.2,.22]);
 const cw=2.45;t.box(0,.9,-1.3,cw,2.3,5.8,[.93,.94,.97]);p.box(0,1.05,-1.3,cw+.04,.5,5.82,WH);t.box(0,3.2,-1.3,cw+.06,.08,5.9,[.82,.84,.88]);
 for(const z of[-3.1,-2.1,-1.1,-.1,.9,1.7])t.box(0,.9,z,cw+.03,2.28,.04,[.8,.82,.86]);
 t.box(0,1.1,-4.22,cw-.1,2.0,.04,[.78,.8,.84]);t.box(0,.9,-4.25,2.2,.3,.2,[.2,.2,.22])}
function bus(p,t,l){const L=11.5,H=L/2,hw=1.25,bs=[[5.75,.5,3.1,.9],[5.6,.4,3.45,1],[5.0,.4,3.55,1],[-5.0,.4,3.55,1],[-5.6,.4,3.45,1],[-5.75,.5,3.1,.92]];
 const rg=bs.map(([z,a,b,w])=>bring(z,a,b,w*hw));loft(rg,(i,k)=>k==0?[t,DK]:[p,WH]);cap(p,rg[0],WH);cap(p,rg[5],WH);
 t.box(0,1.45,H-.02,2.0,1.35,.06,GL);t.box(0,1.45,-H+.02,1.7,1.0,.06,GL);t.box(0,.55,H+.02,1.9,.5,.05,DK);l.box(0,2.95,H+.02,1.6,.26,.06,[1,.7,.2]);
 for(const s of[-1,1]){const x=s*(hw+.01);
  for(let q=0;q<7;q++)t.box(x,1.6,-4.3+q*1.3,.04,1.05,1.12,GL);t.box(x,1.6,4.4,.04,1.05,.9,GL);
  for(const z of[3.7,-.6])t.box(x,.55,z,.05,2.2,1.15,[.22,.27,.34]);
  t.box(x,.95,0,.015,.16,L*.9,[1,1,1]);
  p.box(s*(hw+.18),2.2,H-.35,.1,.7,.1,DK);t.box(s*(hw+.3),2.1,H-.35,.12,.5,.08,[.2,.2,.22]);
  l.box(s*.95,.92,H+.03,.42,.2,.06,HL);l.box(s*.95,1.0,-H-.03,.42,.2,.06,TL);
  for(const z of[3.4,-3.2]){wheel(t,s*(hw-.16),z,.5,.38);arch(t,s*(hw+.004),z,.5)}}
 t.box(0,3.62,-1.5,1.6,.3,3.6,[.88,.89,.92]);t.box(0,3.62,2.8,1.2,.2,1.6,[.88,.89,.92]);t.box(0,.3,H+.0,2.2,.2,.2,[.2,.2,.22]);t.box(0,.3,-H,2.2,.2,.2,[.2,.2,.22])}
const VT={sedan:(p,t,l)=>car(p,t,l,SED),hatch:(p,t,l)=>car(p,t,l,HAT),suv:(p,t,l)=>{car(p,t,l,SUVd);rack(t,1.5,-.2);rack(t,1.5,-1.3)},
 taxi:(p,t,l)=>{car(p,t,l,SED);l.box(0,1.46,-.35,.55,.2,.3,[1,.95,.6]);for(const s of[-1,1])for(let q=0;q<10;q++)t.box(s*(.93+.006),.56,-1.8+q*.4,.012,.1,.2,q%2?[.05,.05,.06]:[.95,.95,.95])},
 van:(p,t,l)=>{car(p,t,l,VAN);t.box(0,1.35,-2.43,1.3,.55,.04,GL)},pickup,truck,bus};
const VG={};function mkVeh(type,mat){const g=VG[type]||(VG[type]=(()=>{const b=[new B(),new B(),new B()];VT[type](...b);return b.map(x=>x.mesh(matM).geometry)})()),o=new THREE.Group(),a=new THREE.Mesh(g[0],mat),b=new THREE.Mesh(g[1],matM),c=new THREE.Mesh(g[2],matL);a.castShadow=b.castShadow=true;o.add(a,b,c);return o}
const vm=c=>new THREE.MeshLambertMaterial({vertexColors:true,color:c,side:THREE.DoubleSide}),carMats=['#e85d5d','#f2c14e','#4e9be8','#58b368','#ffffff','#9b6be8','#ff9b4e','#2b3a55','#c9ced6','#8c2f39'].map(vm),taxiMat=vm('#f6c10f'),busMats=['#d94b3f','#2f7fd1','#2fa36b','#f29a2e'].map(vm);
function balloonG(cols,band){const b=new B(),n=12,R=[[0,.9],[2.2,3],[5,4.8],[8,5.6],[11,4.6],[13,2.6],[14.4,.05]],rings=R.map(([y,r])=>Array.from({length:n},(_,k)=>{const a=k/n*6.2832;return[Math.cos(a)*r,y,Math.sin(a)*r]}));
 loft(rings,(i,k)=>[b,i==0?[.28,.2,.2]:i==2?band:cols[k%cols.length]]);const bk=K('#8a5a34');b.box(0,-4.4,0,1.8,1.3,1.8,bk);b.box(0,-3.15,0,2.1,.14,2.1,sh(bk,.7));
 for(const a of[-1,1])for(const c of[-1,1])limb(b,[a*.85,-3.1,c*.85],[a*.62,0,c*.62],.04,.04,[.2,.2,.2],3);b.cone(0,-2.4,0,.35,1,[1,.75,.3],5);return b.mesh(matM).geometry}
const balloonGs=[balloonG(['#e04a4a','#f6c344','#2f8f83'].map(K),K('#ffffff')),balloonG(['#2f78c8','#ffffff'].map(K),K('#f6c344')),balloonG(['#7b6cf6','#ffffff','#e86f9a','#ffffff'].map(K),K('#2b3350'))];
function shipG(){const b=new B(),N=12,n=14,L=17,rings=[];for(let i=0;i<=N;i++){const u=i/N,x=-L+u*2*L,r=3.7*Math.pow(Math.sin(Math.PI*u),.65)+.001;rings.push(Array.from({length:n},(_,k)=>{const a=k/n*6.2832;return[x,Math.cos(a)*r,Math.sin(a)*r]}))}
 loft(rings,(i,k)=>[b,(i==4||i==5)?K('#d94b3f'):(Math.cos((k+.5)/n*6.2832)<-.2?sh(K('#e6eaf0'),.74):K('#f1f3f8'))]);const fc=K('#d94b3f');
 b.box(-13.2,0,0,4.6,4.6,.25,fc);b.box(-13.2,-4.6,0,4.6,4.6,.25,fc);b.box(-13.2,-.12,0,4.6,.25,9.4,fc);
 b.box(0,-5.5,0,6.6,1.7,2.5,[.3,.34,.4]);for(const s of[-1,1]){b.box(0,-5,s*1.27,5.6,.55,.04,[.75,.86,.96]);limb(b,[s*2.2,-3.55,0],[s*2.2,-5.5,0],.08,.08,[.2,.2,.2],3);limb(b,[-4.5,-2.2,s*3.6],[-1.5,-2.2,s*3.6],.45,.45,[.5,.52,.58],6);b.cone(-4.5,-2.2,s*3.6,.5,.0,[.2,.2,.2],3)}
 return b.mesh(matM).geometry}
function planeG(){const b=new B(),n=10,L=17,rings=[];for(let i=0;i<=12;i++){const u=i/12,x=-L+u*2*L,r=1.55*Math.min(1,Math.sqrt(u/.1))*(u>.8?Math.max(.12,1-(u-.8)*4.4):1)+.01;rings.push(Array.from({length:n},(_,k)=>{const a=k/n*6.2832;return[x,Math.cos(a)*r,Math.sin(a)*r]}))}
 loft(rings,(i,k)=>{const a=(k+.5)/n*6.2832,c=Math.cos(a);return[b,(Math.abs(c)<.3&&i>1&&i<10)?K('#34506e'):c<-.2?K('#d9dee6'):K('#f6f8fb')]});cap(b,rings[0],K('#d9dee6'));const W=K('#f1f3f7'),tail=K('#d94b3f');
 for(const s of[-1,1]){b.quad([3,-.3,s*1.4],[-2.6,-.3,s*1.4],[-8.4,.5,s*15.5],[-5.6,.5,s*15.5],W);b.quad([-14.6,.7,s*.8],[-17.6,.7,s*.8],[-19,1,s*6.2],[-17.2,1,s*6.2],W);limb(b,[2.2,-1.5,s*5.2],[-1,-1.5,s*5.2],.85,.8,K('#c4c9d2'),8)}
 b.quad([-13.4,1.2,0],[-17.2,1.3,0],[-18.6,7.2,0],[-16.2,7.2,0],tail);b.quad([2,.5,0],[-4,.5,0],[-4,.5,0],[2,.5,0],W);return b.mesh(matM).geometry}
return{setHI:v=>{HI=v},B,K,sh,building,tree,bush,bed,lamp,bench,hedge,rng,hash,pick,PAL,WEIGHTS,SIDES,Y0,matM,matG,matL,mkVeh,carMats,taxiMat,busMats,balloonGs,shipG,planeG};
})();

/* ===== the town around the board ===== */
const GDAY=new T.Color(0x9cc4e4),GWARM=new T.Color(0xffc468);
const townG=new T.Group(),hillG=new T.Group(),airG=new T.Group();scene.add(townG,hillG,airG);
let traffic=[],trafT=0,airT=0,townR=22;
const ringL=h=>4*(2*(h-5)+Math.PI*5/2);
function ringPath(s,h){ /* rounded-square loop, clockwise: [x,z,headingX,headingZ] */
  const r=5,seg=2*(h-r),arc=Math.PI*r/2,per=seg+arc,Lt=4*per;s=((s%Lt)+Lt)%Lt;
  const k=Math.floor(s/per),t=s-k*per,S0=[[-(h-r),-h],[h,-(h-r)],[h-r,h],[-h,h-r]][k],d=[[1,0],[0,1],[-1,0],[0,-1]][k];
  if(t<seg)return[S0[0]+d[0]*t,S0[1]+d[1]*t,d[0],d[1]];
  const a=(t-seg)/arc*Math.PI/2,n=[-d[1],d[0]],cx=S0[0]+d[0]*seg+n[0]*r,cz=S0[1]+d[1]*seg+n[1]*r;
  return[cx+(-n[0]*Math.cos(a)+d[0]*Math.sin(a))*r,cz+(-n[1]*Math.cos(a)+d[1]*Math.sin(a))*r,d[0]*Math.cos(a)+n[0]*Math.sin(a),d[1]*Math.cos(a)+n[1]*Math.sin(a)];
}
function buildHills(Rr){
  while(hillG.children.length){const o=hillG.children[0];hillG.remove(o);o.geometry.dispose();}
  const cols=[[0x5d9a48,0x4f8a3f,0x6aa84f],[0x6f9f8a,0x628f86,0x7aa8a0]];
  [[Rr+82,26,12],[Rr+125,34,20]].forEach(([R0,n,h],ri)=>{for(let i=0;i<n;i++){
    const a=i/n*Math.PI*2+Math.random()*.2,r=R0+Math.random()*14,sc=h*(.6+Math.random()*.7);
    const m=new T.Mesh(new T.IcosahedronGeometry(1,1),mk(cols[ri][i%3],1));m.scale.set(sc*1.5,sc*.55,sc*1.5);m.position.set(Math.cos(a)*r,-sc*.08,Math.sin(a)*r);hillG.add(m);}});
}
function buildTown(Rr,W,H){
  townR=Rr;
  while(townG.children.length){const o=townG.children[0];townG.remove(o);if(o.geometry)o.geometry.dispose();}
  traffic=[];
  const{B,K,tree,bush,bed,lamp,bench,building,rng,hash,pick,PAL,WEIGHTS,SIDES,Y0}=TOWN;TOWN.setHI(true);
  const r=rng(hash(Math.round(Rr*10),W*7+H,3)),m=new B(),gl=new B();
  const ASPH=K('#4a4f5c'),SIDEW=K('#d9d4c8'),WHT=K('#f4f4f0'),WATERC=K('#5fb7dc'),DEEP=K('#3f94b6'),SANDC=K('#e8d8a8');
  /* ring road with pavements and dashed centre line */
  const L0=ringL(Rr),NS=Math.ceil(L0/2),PT=[];for(let i=0;i<=NS;i++)PT.push(ringPath(i*L0/NS,Rr));
  const strip=(w0,w1,y,col,skip)=>{for(let i=0;i<NS;i++){if(skip&&skip(i))continue;const a=PT[i],b=PT[i+1],P=(p,w)=>[p[0]-p[3]*w,y,p[1]+p[2]*w];m.quad(P(a,w0),P(b,w0),P(b,w1),P(a,w1),col);}};
  strip(-3.2,3.2,.04,ASPH);strip(3.2,4.9,.07,SIDEW);strip(-4.9,-3.2,.07,SIDEW);strip(-.12,.12,.055,WHT,i=>i%4>1);
  /* building lots, two rows on every side, all facing the road */
  const lotAt=(x,z,fr,row)=>{
    const e=r();
    if(e<(row?.28:.1)){for(let q=0;q<2;q++)tree(m,r,x+(q?3.5:-3.5),z+(r()-.5)*6,.9+r()*.4);bed(m,x+(r()-.5)*8,z+(r()-.5)*8,2.6,1.7);for(let q=0;q<2;q++)bush(m,x+(r()-.5)*11,z+(r()-.5)*11,.9);return;}
    const dist=row?(r()<.55?3:2):(r()<.6?0:1),Wt=WEIGHTS[dist],pal=PAL[dist],w=8.5+r()*5,d=8.5+r()*5;
    const o={wall:K(pick(r,pal.w)),rc:K(pick(r,pal.r)),front:fr,fh:3.2,roof:'gable'};let ty=0,a=r();for(;ty<3&&a>Wt[ty];ty++)a-=Wt[ty];
    if(ty==0){o.floors=1+(r()*2|0);o.roof=r()<.3?'hip':'gable'}
    else if(ty==1){o.floors=2+(r()*2|0);o.fh=3.6;o.shop=true;o.kind=r()*8|0;o.roof='flat';o.ant=0}
    else if(ty==2){o.floors=4+(r()*3|0);o.roof='flat';o.balc=true;o.garden=r()<.5}
    else{const F=6+(r()*5|0);o.floors=F;o.fh=3.4;o.roof='none';o.wall=K(pick(r,['#9db4cc','#b4c3d1','#8fa6bd']));o.pitch=2.8;building(m,gl,r,x,z,w,d,o);
      building(m,gl,r,x,z,w*.7,d*.7,{...o,y:Y0+F*3.4,floors:2+(r()*3|0),roof:'flat',ant:1});return;}
    building(m,gl,r,x,z,w,d,o);
    if(w<11&&ty<2&&r()<.4){const sg=r()<.5?1:-1;tree(m,r,x+sg*(w/2+2.4),z+(r()-.5)*8,.9);}
  };
  [[Rr+12.5,0],[Rr+27,1]].forEach(([off,row])=>{
    for(let u=-Rr+4;u<=Rr-3.9;u+=14){lotAt(u,-off,SIDES[0],row);lotAt(u,off,SIDES[1],row);}
    for(let u=-(Rr+14);u<=Rr+14.1;u+=14){lotAt(-off,u,SIDES[2],row);lotAt(off,u,SIDES[3],row);}
  });
  /* street lamps and benches */
  for(let u=-Rr+7;u<=Rr-6.9;u+=10){lamp(m,gl,u,-(Rr+4.1),4.2);lamp(m,gl,u,Rr+4.1,4.2);lamp(m,gl,-(Rr+4.1),u,4.2);lamp(m,gl,Rr+4.1,u,4.2);}
  for(const u of[-Rr*.4,Rr*.4]){bench(m,u,-(Rr-4.6),true);bench(m,u,Rr-4.6,true);bench(m,-(Rr-4.6),u,false);bench(m,Rr-4.6,u,false);}
  /* lawn between the board and the road: trees, bushes, flower beds, a pond */
  const pondX=Rr-8.5,pondZ=Rr-8.5;
  const lawnPts=[];
  for(let k=0,tries=0;k<11&&tries<700;tries++){
    const x=(r()*2-1)*(Rr-7),z=(r()*2-1)*(Rr-7);
    if(Math.abs(x)<W/2+9&&Math.abs(z)<H/2+9)continue;
    if(z<-(H/2+3)&&Math.abs(x)<10)continue;
    if(Math.hypot(x-pondX,z-pondZ)<8)continue;
    if(lawnPts.some(q=>Math.hypot(q[0]-x,q[1]-z)<10))continue;lawnPts.push([x,z]);
    const q=r();if(q<.55)tree(m,r,x,z,.8+r()*.5);else if(q<.8)bush(m,x,z,.9+r()*.4);else bed(m,x,z,2.6,1.7);k++;
  }
  {const n=22,ring=(rad,y,col)=>{for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;m.tri([pondX,y,pondZ],[pondX+Math.cos(a)*rad,y,pondZ+Math.sin(a)*rad],[pondX+Math.cos(b)*rad,y,pondZ+Math.sin(b)*rad],col);}};
   ring(4.7,.03,SANDC);ring(4,.05,DEEP);ring(3.2,.06,WATERC);tree(m,r,pondX+5.5,pondZ-1,.9);tree(m,r,pondX-1,pondZ+5.8,.8);bench(m,pondX-5.6,pondZ+1,false);}
  /* river beyond the second row, with banks and trees */
  const rc=z=>Rr+42+Math.sin(z/17)*5,Zr=Rr+75;
  for(let z=-Zr;z<Zr;z+=6){const a=rc(z),b=rc(z+6),q=(x0,x1,y,col)=>m.quad([a+x0,y,z],[a+x1,y,z],[b+x1,y,z+6],[b+x0,y,z+6],col);q(-6,6,.02,SANDC);q(-3.6,3.6,.04,WATERC);}
  for(let k=0;k<12;k++){const z=(r()*2-1)*Zr,side=r()<.5?-1:1;tree(m,r,rc(z)+side*(7.5+r()*5),z,.9+r()*.5);}
  const mm=m.mesh(TOWN.matM),gg=gl.mesh(TOWN.matG);if(mm)townG.add(mm);if(gg)townG.add(gg);
  /* traffic on the ring road, one lane each way */
  const types=['sedan','hatch','suv','van','pickup','taxi','truck','bus','sedan','hatch'];
  [[1,Rr-1.6,7],[-1,Rr+1.6,6]].forEach(([dir,h,sp])=>{
    const Lt=ringL(h),n=Math.min(7,Math.floor(Lt/32));
    for(let i=0;i<n;i++){
      const ty=pick(r,types),v=TOWN.mkVeh(ty,ty=='taxi'?TOWN.taxiMat:ty=='bus'?pick(r,TOWN.busMats):pick(r,TOWN.carMats));
      townG.add(v);traffic.push({m:v,dir,h,sp,s0:i*Lt/n+r()*3});}
  });
}
/* hot-air balloons, an airship and a plane drifting around the town */
const bals=TOWN.balloonGs.map(g=>{const b=new T.Mesh(g,TOWN.matM);b.scale.setScalar(.7);airG.add(b);return b;});
const shipM=new T.Mesh(TOWN.shipG(),TOWN.matM),planeM=new T.Mesh(TOWN.planeG(),TOWN.matM);planeM.scale.setScalar(.6);airG.add(shipM,planeM);
function townUpdate(dt){
  if(!paused)trafT+=dt;airT+=dt;
  for(const c of traffic){const p=ringPath(c.dir>0?c.s0+trafT*c.sp:-(c.s0+trafT*c.sp),c.h);c.m.position.set(p[0],.1,p[1]);c.m.rotation.y=Math.atan2(c.dir*p[2],c.dir*p[3]);}
  bals.forEach((b,q)=>{const a=q*2.1+airT*.012*(1+q*.3),rr=townR+48+q*14;b.position.set(Math.cos(a)*rr,34+q*7+Math.sin(airT*.25+q)*2,Math.sin(a)*rr);b.rotation.y=airT*.03+q;});
  {const a=airT*.02+1,rr=townR+75;shipM.position.set(Math.cos(a)*rr,62,Math.sin(a)*rr);shipM.rotation.y=Math.atan2(-Math.cos(a),-Math.sin(a));}
  {const a=-airT*.05,rr=townR+110;planeM.position.set(Math.cos(a)*rr,90,Math.sin(a)*rr);planeM.rotation.y=Math.atan2(Math.cos(a),Math.sin(a));}
}

/* ===== main loop ===== */
const clock=new T.Clock();let emaMs=16.7,slow=0,statT=0,latT=0;
function frame(){
  requestAnimationFrame(frame);
  const raw=clock.getDelta(),dt=Math.min(raw,.05);
  emaMs+=(Math.min(raw,.25)*1000-emaMs)*.05;
  if(proChk.checked||recording||countingDown||paused||document.hidden)slow=0;
  else{if(false)slow++;else slow=0;if(slow>90){curPR=Math.max(.75,curPR-.25);ren.setPixelRatio(curPR);ren.setSize(innerWidth,innerHeight,false);slow=0;emaMs=16.7;}}
  if(!paused){if(loopMode){loopT+=dt;clk=loopT;}else{time+=dt*speed;clk+=dt*speed;}if(!proChk.checked&&!drag&&!ptrs.size)th+=dt*.1;}
  let placed=0,last=null,total=0;
  const canSnd=!paused&&!loopMode&&actx&&actx.state==='running';
  stages.forEach((s,si)=>{for(const m of s.items){
    total++;const u=m.userData,p=u.p,q=(time-u.t)/CT;
    if(canSnd&&!u.snd){const dl=(u.imp-time)/speed;if(dl<=LOOKAHEAD){u.snd=true;if(dl>=0)scheduleTwik(dl,.1,SM[si]);}}
    if(q<.3){m.visible=false;continue;}
    m.visible=true;last=m;
    if(q<.78){const h=handAt(u,q);m.position.set(h[0],h[1]-u.off,h[2]);m.scale.y=u.bsy;}
    else{placed++;m.position.set(p[0],p[1],p[2]);m.scale.y=u.bsy*(1-.1*Math.sin(clamp((q-.78)/.14,0,1)*Math.PI));}
  }});
  machinesUpdate();townUpdate(dt);
  const done=placed===total;
  tmp.set(0,2,0);if(!done&&last)tmp.set(last.userData.p[0],last.userData.p[1],last.userData.p[2]);focus.lerp(tmp,1-Math.exp(-dt*3));
  glassM.emissiveIntensity=(loopMode?1:clamp((time-stages[2].end)/2,0,1))*.9;lampL.intensity=glassM.emissiveIntensity*1.8;
  const sm=loopMode?1:clamp((time-stages[4].end)/2,0,1);
  puffs.forEach((m,i)=>{const l=(clk*.2+i/14)%1;m.position.set(1.6+l*1.8+Math.sin(l*6+i)*.15,6.8-chimneyCapDrop+l*3.4,-1.2+Math.cos(i)*.1);m.scale.setScalar(.22+l*.7);m.material.opacity=.7*sm*(1-l)*Math.min(1,l*8);});
  if(proChk.checked){if(loopMode)loopCamera();else dir.update(dt,!paused);$('sCam').textContent=loopMode?'Loop '+loopCam.value:(NAMES[dir.type]||'Auto');}
  else{let r=rad*(cam.aspect<1?1.5:1);{const hz=r*Math.sin(ph);if(hz>24)r*=24/hz;}cam.position.set(r*Math.sin(ph)*Math.sin(th)+pan.x,2.2+r*Math.cos(ph)+pan.y,r*Math.sin(ph)*Math.cos(th)+pan.z);cam.lookAt(pan.x,3.6+pan.y,pan.z);$('sCam').textContent='Free orbit';}
  updWind(dt,Math.min(1,time/TOTAL));
  bgUpdate(dt);
  const ovOn=updOverlay(dt);
  if(recording){
    recElapsed=recNow();
    if(loopRec){if(!stopping&&recElapsed>=recLimit-.5/recFps)requestStop();}
    else if(recIsPro&&recLimit>0&&!stopping){
      if(!dir.outro&&recLimit>=12&&recElapsed>=recLimit-5.2){dir.outro=true;dir.next('craneUp',{cut:false,dur:4.4});}
      if(recElapsed>=recLimit-.8)requestStop();}
    recTimeEl.textContent='REC '+fmt(recElapsed)+(recIsPro&&recLimit?' / '+fmt(recLimit):'');
  }
  if(stopping&&fade>=.999)finalizeStop();
  statT+=dt;latT+=dt;
  if(statT>.25){statT=0;
    let si=stages.findIndex(s=>time<s.end+.4);
    $('sStage').textContent=loopMode?'Finished cottage':(si<0?'Home sweet home':(si+1)+'/'+stages.length+' '+stages[si].name);
    $('sPieces').textContent=placed+' / '+total;
    $('quickRec').classList.toggle('recording',recording);$('quickRec').textContent=recording?'⏹':'⏺';$('quickPause').textContent=paused?'▶':'⏸';
    $('sFps').textContent=Math.round(1000/emaMs)+(curPR<BASE_PR&&!proChk.checked?' · res '+Math.round(curPR*100)+'%':'');}
  if(latT>1){latT=0;updLat();}
  ren.clear();ren.render(scene,cam);if(ovOn){ren.clearDepth();ren.render(ovS,ovC);}
  if(snapReq)doSnap();
}
/* ===== surroundings: toy town, hills, traffic and aircraft from the open-world project ===== */
{const Rr=21;buildTown(Rr,4,4);buildHills(Rr);g1.scale.setScalar((Rr+170)/150);scene.fog.near=Rr+30;scene.fog.far=Rr+150;}

frame();
