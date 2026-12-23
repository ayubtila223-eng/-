/* Порт-Мираж — мини-игра с открытым миром. Требует three.min.js (r128). */
{
'use strict';
const $ = id => document.getElementById(id);
const T = THREE, PI = Math.PI, TAU = PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const hyp = Math.hypot, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const wrap = a => { a = (a + PI) % TAU; return (a < 0 ? a + TAU : a) - PI; };
let seed = 77; // город всегда строится одинаково
const sr = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
const sp = a => a[Math.floor(sr(a.length))];

/* ───── Константы мира ───── */
const N = 7, B = 64, RW = 7, W = N * B, SH = 46; // кварталы, шаг сетки, полуширина дороги, ширина пляжа
const DX = [1, 0, -1, 0], DZ = [0, 1, 0, -1];
const LANE = 2.7;

/* ───── Рендер ───── */
const renderer = new T.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
const scene = new T.Scene(), cam = new T.PerspectiveCamera(65, 1, .3, 900);
scene.fog = new T.Fog(0xbfe6e4, 90, 420);
const hemi = new T.HemisphereLight(0xffffff, 0xc9a878, .7), sun = new T.DirectionalLight(0xffffff, .8);
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -55, right: 55, top: 55, bottom: -55, near: 10, far: 260 });
sun.shadow.bias = -.0015; sun.shadow.normalBias = .25;
scene.add(hemi, sun, sun.target);
renderer.shadowMap.type = T.PCFShadowMap;
let gfx = 'авто', prMax = 1.75;
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, prMax)); renderer.setSize(w, h, false);
  cam.aspect = w / h; cam.fov = w < h ? 74 : 58; cam.updateProjectionMatrix();
}
function setGfx(low) {
  prMax = low ? 1 : 1.75; renderer.shadowMap.enabled = !low; sun.castShadow = !low;
  scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); resize();
}
addEventListener('resize', resize);

/* ───── Сборщик геометрии: много цветных деталей → один меш ───── */
const flat = g => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); return g; };
const uBox = new T.BoxGeometry(1, 1, 1).toNonIndexed(), uCyl = new T.CylinderGeometry(1, 1, 1, 8).toNonIndexed(),
  uCone = new T.ConeGeometry(1, 1, 7).toNonIndexed(), uBall = flat(new T.IcosahedronGeometry(1, 1)),
  uRoof = flat(new T.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(PI / 4)), uDisc = new T.CircleGeometry(1, 20).rotateX(-PI / 2).toNonIndexed(),
  uQuad = new T.PlaneGeometry(1, 1).rotateX(-PI / 2).toNonIndexed();
const _m = new T.Matrix4(), _n = new T.Matrix3(), _v = new T.Vector3(), _q = new T.Quaternion(), _e = new T.Euler(), _s = new T.Vector3(), _c = new T.Color();
class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; }
  add(g, col, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rx = 0, rz = 0) {
    _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz)); _n.getNormalMatrix(_m); _c.set(col);
    const P = g.attributes.position, Q = g.attributes.normal, U = g.attributes.uv;
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i).applyMatrix4(_m); this.p.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(Q, i).applyMatrix3(_n).normalize(); this.n.push(_v.x, _v.y, _v.z);
      this.c.push(_c.r, _c.g, _c.b); this.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0);
    }
    return this;
  }
  box(x, y, z, w, h, d, col, ry = 0, rx = 0, rz = 0) { return this.add(uBox, col, x, y + h / 2, z, w, h, d, ry, rx, rz); }
  cyl(x, y, z, r, h, col) { return this.add(uCyl, col, x, y + h / 2, z, r, h, r); }
  quad(x, y, z, w, d, col) { return this.add(uQuad, col, x, y, z, w, 1, d); }
  wall(x, y, z, w, h, d, col) { // стены с окнами: 4 грани, целое число окон
    const fy = Math.max(1, Math.round(h / 3.2)) / 4;
    for (const [nx, nz, len] of [[0, 1, w], [0, -1, w], [1, 0, d], [-1, 0, d]]) {
      const u = Math.max(1, Math.round(len / 3.3)) / 4, u0 = Math.floor(sr(4)) / 4, v0 = Math.floor(sr(4)) / 4, tx = nz, tz = -nx;
      const pt = (s, t) => [x + nx * w / 2 + tx * s * len / 2, y + t * h, z + nz * d / 2 + tz * s * len / 2];
      _c.set(col);
      for (const [s, t] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) {
        this.p.push(...pt(s, t)); this.n.push(nx, 0, nz); this.c.push(_c.r, _c.g, _c.b); this.u.push(u0 + (s + 1) / 2 * u, v0 + t * fy);
      }
    }
  }
  make() {
    const g = new T.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new T.Float32BufferAttribute(a, n));
    f('position', this.p, 3); f('normal', this.n, 3); f('color', this.c, 3); f('uv', this.u, 2); return g;
  }
}
const canvasTex = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 4; return t; };
function windowTex(lit) {
  let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  const t = canvasTex(256, 256, g => {
    g.fillStyle = lit ? '#000' : '#fff'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const x = i * 64, y = j * 64, on = r() < .5, warm = r() < .7;
      if (lit) { if (on) { g.fillStyle = warm ? '#ffc873' : '#bfe9ff'; g.fillRect(x + 15, y + 14, 34, 34); } continue; }
      g.fillStyle = '#d6cfc6'; g.fillRect(x + 11, y + 10, 42, 45); g.fillStyle = '#27525e'; g.fillRect(x + 15, y + 14, 34, 34);
      g.fillStyle = '#5b98a3'; g.beginPath(); g.moveTo(x + 15, y + 48); g.lineTo(x + 15, y + 30); g.lineTo(x + 36, y + 14); g.lineTo(x + 49, y + 14); g.fill();
      g.fillStyle = '#ece6dc'; g.fillRect(x + 30, y + 14, 4, 34); g.fillStyle = '#b9b0a5'; g.fillRect(x + 8, y + 53, 48, 5);
    }
  });
  t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}
const plainMat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
const wallMat = new T.MeshLambertMaterial({ vertexColors: true, map: windowTex(false), emissiveMap: windowTex(true), emissive: 0xffffff, emissiveIntensity: 0 });
const glowTex = canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.4, '#777'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const poolMat = new T.MeshBasicMaterial({ map: glowTex, color: 0xffc470, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0, fog: false });

/* ───── Город ───── */
const cells = new Map(), ramps = [];
const cellKey = (x, z) => Math.floor(x / B) * 100 + Math.floor(z / B);
function solid(x, z, w, d, h) { const k = cellKey(x, z); if (!cells.has(k)) cells.set(k, []); cells.get(k).push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h }); }
const blocked = (x, z, y = 1.2) => { const c = cells.get(cellKey(x, z)); if (c) for (const b of c) if (y < b.h && b.h > 2.5 && b.x1 - b.x0 > 1 && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) return true; return false; };
function sees(ax, az, bx, bz) { const d = hyp(bx - ax, bz - az), n = Math.ceil(d / 2); for (let i = 1; i < n; i++) if (blocked(lerp(ax, bx, i / n), lerp(az, bz, i / n))) return false; return true; }
function pushOut(o, x, z, r) { // круг против препятствий; возвращает нормаль
  const c = cells.get(cellKey(x, z)); if (!c) return null; let hit = null;
  for (const b of c) {
    const px = clamp(x, b.x0, b.x1), pz = clamp(z, b.z0, b.z1); let dx = x - px, dz = z - pz, d = hyp(dx, dz), m;
    if (d >= r) continue;
    if (d < 1e-4) { // центр внутри: выходим через ближайшую грань
      const e = [x - b.x0, b.x1 - x, z - b.z0, b.z1 - z], i = e.indexOf(Math.min(...e)); dx = [-1, 1, 0, 0][i]; dz = [0, 0, -1, 1][i]; m = e[i] + r;
    } else { dx /= d; dz /= d; m = r - d; }
    o.x += dx * m; o.z += dz * m; x += dx * m; z += dz * m; hit = { x: dx, z: dz };
  }
  return hit;
}
const roadDist = v => Math.abs(v - Math.round(v / B) * B);
const onRoad = (x, z) => x > -RW && x < W + RW && z > -RW && z < W + RW && (roadDist(x) < RW || roadDist(z) < RW);
function ground(x, z) {
  for (const r of ramps) { const a = (z - r.z) * r.d / r.l + .5; if (Math.abs(x - r.x) < r.w / 2 && a > 0 && a < 1) return a * r.h; }
  return onRoad(x, z) ? 0 : x > 0 && x < W && z > 0 && z < W ? .16 : .02;
}
const PLACES = { // квартал [i,j], подпись и сторона света
  spray: [1, 4, 'ПОКРАСКА', '#ff5a3c'], med: [2, 1, 'БОЛЬНИЦА', '#1fae62'], police: [4, 4, 'ПОЛИЦИЯ', '#1b5fc1'],
  bank: [3, 3, 'БАНК МИРАЖ', '#0b6a70'], ammo: [5, 1, 'ОХОТНИК', '#7a4a21'], market: [1, 2, 'РЫНОК', '#e58a00']
};
const at = (i, j, side = 0) => side === 0 ? { x: i * B + 5.4, z: j * B + 32 } : { x: i * B + 32, z: j * B + 5.4 }; // точка у обочины квартала
const roofs = ['#d2603a', '#c4532f', '#dd7447'], walls = ['#fff6e6', '#ffe3b0', '#f7c9a0', '#d8efe2', '#ffd0bd', '#fdf0c4', '#cfe6ee'];
function tree(g, x, z, k, y = .16) {
  if (k === 'palm') {
    const h = sr(6, 8.5), l = sr(-.12, .12);
    g.add(uCyl, '#a47b52', x + l * h / 2, y + h / 2, z, .17, h, .17, 0, 0, -l);
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + l, cx = x + l * h; for (const [r, dy, t] of [[.9, .15, .1], [2.2, -.35, .75]]) g.add(uBox, i % 2 ? '#2f9a57' : '#227d49', cx + Math.sin(a) * r, y + h + dy, z + Math.cos(a) * r, .62 - t * .3, .05, 1.6, a, t); }
  } else if (k === 'cyp') { g.add(uCone, '#1d6a48', x, y + 3.6, z, .95, 6.6, .95); g.cyl(x, y, z, .15, .8, '#7a5636'); }
  else { const s = sr(1.5, 2.2); g.cyl(x, y, z, .2, 2.4, '#7a5636'); g.add(uBall, sp(['#3da35d', '#54b365', '#2f8f55']), x, y + 2.4 + s * .7, z, s, s * .85, s, sr(6)); }
}
function house(g, w, x, z, sx, sz, fl, col) {
  const h = fl * 3.2 + .4; w.wall(x, .16, z, sx, h, sz, col); solid(x, z, sx, sz, h);
  g.box(x, .16, z, sx + .25, .6, sz + .25, '#b8a48c');
  if (sr() < .72) { g.add(uRoof, sp(roofs), x, h + .16 + 1.4, z, sx + 1.4, 2.8, sz + 1.4); g.box(x + sx * .22, h + .6, z, .8, 2.6, .8, '#e9ded0'); }
  else { g.box(x, h + .16, z, sx + .3, .5, sz + .3, '#e9ded0'); g.box(x - 2, h + .5, z + 1, 2.6, 1.6, 2.6, '#9fb7b9'); }
  const c = sp(['#ff5a3c', '#ffd23f', '#12a5a0', '#f4fffb']); // навесы магазинов
  for (const s of [-1, 1]) { g.box(x, 3.1, z + s * (sz / 2 + .6), sx * .8, .14, 1.5, c, 0, s * .25); g.box(x, .3, z + s * (sz / 2 + .04), sx * .74, 2.5, .1, '#21505a'); }
}
function tower(g, w, x, z, sx, sz, fl, col) {
  const h1 = Math.round(fl * .62) * 3.2, h2 = fl * 3.2, t = sp(['#0f8f94', '#d2603a', '#f4fffb', '#28606b']);
  g.box(x, .16, z, sx + 5, 5, sz + 5, '#e6dccd'); g.box(x, .5, z, sx + 5.1, 3, sz + 5.1, '#21505a'); g.box(x, 3.6, z, sx + 6, .35, sz + 6, t);
  w.wall(x, 5, z, sx, h1, sz, col); g.box(x, 5 + h1, z, sx + .5, .5, sz + .5, t);
  w.wall(x, 5 + h1, z, sx * .76, h2 - h1, sz * .76, col); g.box(x, 5 + h2, z, sx * .8, .7, sz * .8, t); g.cyl(x, 5 + h2, z, .14, 8, '#ddd');
  solid(x, z, sx + 5, sz + 5, h2);
}
function sign(txt, col, x, y, z, w, ry) {
  const m = new T.Mesh(new T.PlaneGeometry(w, w / 5), new T.MeshBasicMaterial({ map: canvasTex(640, 128, g => { g.fillStyle = col; g.fillRect(0, 0, 640, 128); g.fillStyle = '#fff'; g.font = '800 82px Rubik,Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 320, 68, 600); }) }));
  m.position.set(x, y, z); m.rotation.y = ry; scene.add(m);
}
const kindOf = (i, j) => { for (const k in PLACES) if (PLACES[k][0] === i && PLACES[k][1] === j) return k; if ((i === 3 && j === 5) || (i === 1 && j === 0) || (i === 4 && j === 2)) return 'park'; return i < 2 ? 'old' : i > 4 ? 'port' : sr() < .75 ? 'tower' : 'old'; };
const kinds = [];
function buildBlock(i, j) {
  const g = new Geo(), w = new Geo(), l = new Geo(), X = i * B, Z = j * B, cx = X + 32, cz = Z + 32, k = kindOf(i, j); kinds[i * N + j] = k;
  g.box(cx, 0, cz, 50, .16, 50, '#dccfbb'); // тротуар
  g.quad(cx, .175, cz, 43, 43, k === 'park' ? '#6fbf5e' : k === 'port' ? '#a9a59b' : '#cbbd9f');
  for (let t = 11; t < 56; t += 7) { g.quad(X, .02, Z + t + 1, .22, 3.2, '#f2e9cf'); g.quad(X + t + 1, .02, Z, 3.2, .22, '#f2e9cf'); }
  for (let t = -5.4; t < 6; t += 1.8) { g.quad(X + t, .02, Z + 8.6, .9, 2.6, '#efe8d8'); g.quad(X + t, .02, Z + 55.4, .9, 2.6, '#efe8d8'); g.quad(X + 8.6, .02, Z + t, 2.6, .9, '#efe8d8'); g.quad(X + 55.4, .02, Z + t, 2.6, .9, '#efe8d8'); }
  for (const s of [20, 44]) for (const [lx, lz, dx, dz] of [[X + 7.7, Z + s, -1, 0], [X + 56.3, Z + s, 1, 0], [X + s, Z + 7.7, 0, -1], [X + s, Z + 56.3, 0, 1]]) {
    g.cyl(lx, .16, lz, .09, 6.4, '#28606b'); g.box(lx + dx * .9, 6.4, lz + dz * .9, dx ? 2 : .3, .16, dz ? 2 : .3, '#28606b');
    l.quad(lx + dx * 1.8, .21, lz + dz * 1.8, 11, 11, '#ffffff'); l.add(uQuad, '#ffffff', lx + dx * 1.6, 6.35, lz + dz * 1.6, 1.6, 1, 1.6); solid(lx, lz, .3, .3, 6);
    const o = s === 20 ? 6 : -6; tree(g, lx + (dx ? 0 : o), lz + (dz ? 0 : o), i < 2 ? 'palm' : 'leaf');
  }
  if (k === 'old') for (const a of [-1, 1]) for (const b of [-1, 1]) { house(g, w, cx + a * 11.5, cz + b * 11.5, sr(14, 18), sr(14, 18), Math.floor(sr(2, 6)), sp(walls)); if (a > 0) tree(g, cx + b * 1.2, cz + b * 17, 'cyp'); }
  else if (k === 'tower') {
    const c = sp(walls); if (sr() < .5) { tower(g, w, cx - 10, cz - 9, 14, 15, Math.floor(sr(10, 20)), c); tower(g, w, cx + 11, cz + 10, 13, 13, Math.floor(sr(7, 14)), sp(walls)); tree(g, cx + 12, cz - 12, 'leaf'); tree(g, cx - 12, cz + 13, 'leaf'); }
    else tower(g, w, cx, cz, 24, 20, Math.floor(sr(12, 22)), c);
  } else if (k === 'park') {
    g.quad(cx, .19, cz, 4, 43, '#ecdcb9'); g.quad(cx, .19, cz, 43, 4, '#ecdcb9'); g.add(uDisc, '#ecdcb9', cx, .2, cz, 8, 1, 8);
    g.cyl(cx, .16, cz, 4, .7, '#f4ead8'); g.add(uDisc, '#33b6bd', cx, .9, cz, 3.6, 1, 3.6); g.cyl(cx, .16, cz, .5, 2.6, '#f4ead8'); g.add(uBall, '#8fe3e0', cx, 3.2, cz, .8, 1, .8); solid(cx, cz, 6.6, 6.6, 1);
    for (let n = 0; n < 20; n++) { const a = sr(5, 20) * (sr() < .5 ? -1 : 1), b = sr(5, 20) * (sr() < .5 ? -1 : 1); tree(g, cx + a, cz + b, sp(['leaf', 'cyp', 'leaf'])); solid(cx + a, cz + b, .4, .4, 2); }
  } else if (k === 'port') {
    if (sr() < .5) { const c = sp(['#c96a4a', '#5d9aa0', '#d9b35b']); g.box(cx - 9, .16, cz, 22, 8, 38, c); g.add(uCyl, '#e2ddd0', cx - 9, 8.1, cz, 11, 38, 3, 0, PI / 2); solid(cx - 9, cz, 22, 38, 9); for (const s of [-12, 0, 12]) g.box(cx + 2.1, .16, cz + s, .3, 5, 6, '#e9ded0'); }
    else { house(g, w, cx - 10, cz - 10, 20, 18, 3, '#f7c9a0'); house(g, w, cx - 10, cz + 12, 20, 14, 2, '#cfe6ee'); }
    for (let n = 0; n < 5; n++) { const zz = cz - 17 + n * 8.4, hh = 1 + Math.floor(sr(3)); for (let y = 0; y < hh; y++) g.box(cx + 13, .16 + y * 2.7, zz, 11, 2.6, 2.8, sp(['#d2603a', '#12a5a0', '#ffd23f', '#e9ded0', '#28606b'])); solid(cx + 13, zz, 11, 2.8, hh * 2.7); }
  } else if (k === 'market') {
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const x = cx + a * 12, z = cz + b * 13, c = sp(['#ff5a3c', '#ffd23f', '#12a5a0']); for (let s = 0; s < 6; s++) g.box(x - 3.75 + s * 1.5, 3, z, 1.5, .15, 6, s % 2 ? '#fff' : c, 0, .12); for (const s of [-1, 1]) g.cyl(x + s * 4, .16, z, .08, 3, '#8d6b4a'); g.box(x, .16, z, 7, 1, 2, '#a47b52'); for (let s = -3; s < 4; s++) g.add(uBall, sp(['#ff7a1a', '#e23b2e', '#8bc34a', '#ffd23f']), x + s * .9, 1.35, z, .4, .4, .7); solid(x, z, 7.4, 2.2, 3); }
  } else {
    const c = { spray: '#ffe3b0', med: '#ffffff', police: '#cfe0f2', bank: '#fff6e6', ammo: '#d9b38a' }[k], h = k === 'spray' || k === 'ammo' ? 7 : 14;
    if (h > 7) w.wall(cx, .16, cz, 34, h, 30, c); else g.box(cx, .16, cz, 34, h, 30, c);
    solid(cx, cz, 34, 30, h); g.box(cx, h + .16, cz, 35, .8, 31, PLACES[k][3]); g.box(cx - 17.1, .16, cz, .2, 4.4, 9, '#21505a');
    if (k === 'bank') for (let s = -3; s < 4; s++) if (s) g.cyl(cx - 18.5, .16, cz + s * 4.6, .55, h, '#f4ead8');
    if (k === 'med') { g.box(cx, h + 1, cz, 2, 7, 2, '#1fae62'); g.box(cx, h + 3.5, cz, 7, 2, 2, '#1fae62'); }
    for (const s of [-1, 1]) tree(g, cx - 19, cz + s * 16, 'cyp');
    sign(PLACES[k][2], PLACES[k][3], cx - (k === 'bank' ? 19.3 : 17.4), h > 7 ? 7 : 5.5, cz, 14, -PI / 2);
  }
  const add = (geo, mat, sh) => { if (!geo.p.length) return; const m = new T.Mesh(geo.make(), mat); m.castShadow = sh; m.receiveShadow = sh; scene.add(m); };
  add(g, plainMat, true); add(w, wallMat, true); add(l, poolMat, false);
}
let wheel, sea, clouds; const sigMat = [0, 1].map(() => new T.MeshBasicMaterial({ color: 0x22dd66 }));
function buildWorld() {
  const g = new Geo(), S = W + SH * 2;
  g.quad(W / 2, -.06, W / 2, S, S, '#f3dca6'); g.quad(W / 2, 0, W / 2, W + 14, W + 14, '#59646a');
  for (const s of [-1, 1]) { g.box(s < 0 ? -9 : W + 9, 0, W / 2, 4, .14, W + 22, '#dccfbb'); g.box(W / 2, 0, s < 0 ? -9 : W + 9, W + 14, .14, 4, '#dccfbb'); }
  for (let t = 11; t < W; t += 7) { g.quad(W, .02, t, .22, 3.2, '#f2e9cf'); g.quad(t, .02, W, 3.2, .22, '#f2e9cf'); }
  for (let t = 10; t < W; t += 21) { for (const [x, z] of [[-13, t], [W + 13, t], [t, -13], [t, W + 13]]) tree(g, x, z, 'palm', 0); }
  for (let n = 0; n < 46; n++) { const x = sr(-36, -18), z = sr(10, W - 90), c = sp(['#ff5a3c', '#ffd23f', '#12a5a0', '#fff']); if (Math.abs(z - 200) < 26 || Math.abs(x + 25) < 4) continue; g.cyl(x, 0, z, .06, 2.5, '#eee'); g.add(uCone, c, x, 2.7, z, 1.9, .8, 1.9); g.box(x + 1.7, .05, z, .9, .3, 2.2, '#fff'); g.box(x - 1.6, .02, z, 1, .05, 2, c); }
  // маяк
  { const x = -24, z = W + 24; for (let s = 0; s < 6; s++) g.add(uCyl, s % 2 ? '#ff5a3c' : '#fff', x, 2 + s * 4, z, 3.4 - s * .28, 4, 3.4 - s * .28); g.cyl(x, 24, z, 2.6, .6, '#28606b'); g.cyl(x, 24.6, z, 1.3, 2.6, '#ffe9a0'); g.add(uCone, '#ff5a3c', x, 28.2, z, 2, 2, 2); solid(x, z, 6, 6, 26); }
  // портовые краны и пирс
  for (const z of [90, 200, 330]) { const x = W + 32, c = z === 200 ? '#ffd23f' : '#ff5a3c'; for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(x + a * 5, 0, z + b * 6, 1, 24, 1, c); g.box(x + 9, 24, z, 46, 1.6, 2, c); g.box(x, 24, z, 11, 1.4, 13, c); g.box(x, 25, z, 1, 10, 1, c); g.box(x - 6, 21, z, 4, 3, 4, '#f4fffb'); for (const b of [-1, 1]) solid(x, z + b * 6, 11, 1, 20); }
  g.box(-60, -.5, 420, 60, .7, 7, '#a47b52'); for (let s = 0; s < 6; s++) g.box(-88 + s * 9, -.2, 423.4, .4, 1.6, .4, '#7a5636');
  g.box(-70, -.4, 410, 16, 2, 5, '#fff'); g.box(-73, 1.6, 410, 6, 2, 3.6, '#0f8f94'); g.box(-61, -.3, 410, 4, 1.7, 3, '#fff'); // катер
  for (const [x, z, d] of [[-25, 120, 1], [-25, 290, -1], [W + 18, 150, 1], [W + 18, 280, -1]]) { // трамплины
    const r = { x, z, d, w: 6, l: 11, h: 2.6 }; ramps.push(r); g.box(x, r.h / 2 - .1, z, r.w, .2, Math.hypot(r.l, r.h), '#ffd23f', 0, -d * Math.atan2(r.h, r.l));
    g.box(x, 0, z + d * 5.2, r.w, r.h - .3, .4, '#ff5a3c'); for (const s of [-1, 1]) g.box(x + s * 2, r.h / 2 + .12, z, .5, .03, 11, '#ff5a3c', 0, -d * Math.atan2(r.h, r.l));
  }
  const m = new T.Mesh(g.make(), plainMat); m.receiveShadow = m.castShadow = true; scene.add(m);
  sea = new T.Mesh(new T.PlaneGeometry(2600, 2600, 1, 1).rotateX(-PI / 2), new T.MeshLambertMaterial({ color: 0x15a9ab, map: canvasTex(256, 256, c => { c.fillStyle = '#e8ffff'; c.fillRect(0, 0, 256, 256); let s = 9; const r = n => (s = s * 16807 % 2147483647) / 2147483647 * n; for (let i = 0; i < 70; i++) { c.fillStyle = i % 3 ? '#c9efef' : '#fff'; c.fillRect(r(230), r(250), 12 + r(34), 2.5); } }) }));
  sea.material.map.wrapS = sea.material.map.wrapT = T.RepeatWrapping; sea.material.map.repeat.set(90, 90); sea.position.set(W / 2, -.35, W / 2); scene.add(sea);
  // колесо обозрения на пляже
  const f = new Geo(); for (let s = 0; s < 12; s++) { const a = s / 12 * TAU, b = (s + 1) / 12 * TAU, r = 17, mx = (Math.sin(a) + Math.sin(b)) / 2 * r, my = (Math.cos(a) + Math.cos(b)) / 2 * r; for (const o of [-1.2, 1.2]) { f.add(uBox, '#f4fffb', mx, my, o, 9, .4, .3, 0, 0, -(a + b) / 2); f.add(uBox, '#f4fffb', Math.sin(a) * r / 2, Math.cos(a) * r / 2, o, .22, r, .22, 0, 0, -a); } f.add(uBall, ['#ff5a3c', '#ffd23f', '#12a5a0'][s % 3], Math.sin(a) * r, Math.cos(a) * r, 0, 1.6, 1.6, 1.3); }
  wheel = new T.Mesh(f.make(), plainMat); wheel.position.set(-30, 19.5, 200); wheel.rotation.y = PI / 2; wheel.castShadow = true; scene.add(wheel);
  const leg = new Geo(); for (const a of [-1, 1]) for (const b of [-1, 1]) leg.add(uBox, '#0f8f94', -30 + a * 2, 9.6, 200 + b * 4, .7, 20.5, .7, 0, -b * .4, 0); scene.add(new T.Mesh(leg.make(), plainMat)); solid(-30, 200, 5, 16, 3);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) buildBlock(i, j);
  const sg = [new Geo(), new Geo()], pg = new Geo(); // светофоры
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) for (let d = 0; d < 4; d++) { const x = i * B - DX[d] * 7.4 - DZ[d] * 7.4, z = j * B - DZ[d] * 7.4 + DX[d] * 7.4; pg.cyl(x, 0, z, .1, 4.4, '#28606b'); pg.box(x, 3.4, z, .55, 1.3, .55, '#1b3a42'); sg[d % 2].box(x - DX[d] * .3, 3.7, z - DZ[d] * .3, .34, .5, .34, '#fff'); }
  const cl = new Geo(); for (let q = 0; q < 26; q++) { const a = sr(TAU), d = sr(330, 560), x = Math.sin(a) * d, z = Math.cos(a) * d, y = sr(75, 190), k = sr(9, 17); for (let e = -2; e < 3; e++) cl.add(uBall, '#ffffff', x + Math.cos(a) * e * k, y + (e % 2 ? 0 : k * .22), z - Math.sin(a) * e * k, k * (1.25 - Math.abs(e) * .24), k * (.62 - Math.abs(e) * .12), k * .7); }
  clouds = new T.Mesh(cl.make(), new T.MeshBasicMaterial({ fog: false, transparent: true, opacity: .8, depthWrite: false })); clouds.renderOrder = -1; clouds.position.set(W / 2, 0, W / 2); scene.add(clouds);
  scene.add(new T.Mesh(pg.make(), plainMat), new T.Mesh(sg[0].make(), sigMat[0]), new T.Mesh(sg[1].make(), sigMat[1]));
}

/* ───── Небо и время ───── */
const skyMat = new T.ShaderMaterial({
  side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() }, s: { value: new T.Vector3() }, k: { value: new T.Color() }, n: { value: 0 } },
  vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec3 v;uniform vec3 a,b,s,k;uniform float n;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}void main(){vec3 d=normalize(v);float t=clamp(d.y*1.7,0.,1.);vec3 c=mix(b,a,pow(t,.65));float g=max(dot(d,s),0.);c+=k*(pow(g,14.)*.22+smoothstep(.9991,.9994,g)*(1.-n*.4));vec2 q=floor(d.xz/(d.y+.4)*170.);c+=n*step(.9965,h(q))*step(.05,d.y);gl_FragColor=vec4(c,1.);}'
});
const sky = new T.Mesh(new T.SphereGeometry(700, 24, 14), skyMat); sky.frustumCulled = false; sky.renderOrder = -2;
let hour = 14, night = 0;
const C = h => new T.Color(h), pal = { day: [C(0x2f9fd8), C(0xc8ecea), C(0xfff3dc), .6, .52], dusk: [C(0x4a5fa0), C(0xffb27a), C(0xffa860), .58, .55], night: [C(0x0a1a3c), C(0x23466a), C(0x8fb0e8), .42, .26] };
function skyUpdate(dt) {
  hour = (hour + dt / 30) % 24; // сутки за 12 минут
  const a = (hour - 6) / 12 * PI, el = Math.sin(a), d = clamp(el * 3.2, 0, 1), n = clamp(-el * 4 + .1, 0, 1); night = n;
  const A = n > 0 ? pal.night : pal.day, t = n > 0 ? n : d, D = pal.dusk, U = skyMat.uniforms;
  U.a.value.copy(D[0]).lerp(A[0], t); U.b.value.copy(D[1]).lerp(A[1], t); U.k.value.copy(D[2]).lerp(A[2], t); U.n.value = n;
  scene.fog.color.copy(U.b.value); hemi.intensity = lerp(D[3], A[3], t); sun.intensity = lerp(D[4], A[4], t); sun.color.copy(U.k.value); hemi.color.copy(U.b.value).lerp(_c.set(0xffffff), .45);
  const dir = U.s.value.set(-Math.cos(a) * (el < 0 ? -1 : 1), Math.max(Math.abs(el), .3), .42).normalize();
  sun.position.copy(cam.position).addScaledVector(dir, 130); const tx = Math.round(P.x / 2) * 2, tz = Math.round(P.z / 2) * 2; sun.position.set(tx + dir.x * 130, dir.y * 130, tz + dir.z * 130); sun.target.position.set(tx, 0, tz);
  sky.position.copy(cam.position); clouds.position.set(cam.position.x, 0, cam.position.z); clouds.rotation.y += dt * .002; clouds.material.color.copy(U.b.value).lerp(_c.set(0xffffff), .6 * (1 - n)); clouds.material.opacity = .8 - n * .55; wallMat.emissiveIntensity = n * .85; poolMat.opacity = n * .55; poolMat.visible = n > .02;
}

/* ───── Машины ───── */
const KINDS = { // запас хода, ускорение, сцепление
  sedan: { max: 29, acc: 11, name: 'Бриз' }, taxi: { max: 31, acc: 12, name: 'Такси' }, van: { max: 25, acc: 8.5, name: 'Баркас' },
  sport: { max: 41, acc: 18, name: 'Мурена' }, cop: { max: 35, acc: 14.5, name: 'Патруль' }
};
const prof = (pts, w, bev = .1) => { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); return flat(new T.ExtrudeGeometry(s, { depth: w - bev * 2, bevelSize: bev, bevelThickness: bev, bevelSegments: 1 }).translate(0, 0, -(w - bev * 2) / 2).rotateY(-PI / 2)); };
const carShape = {
  sedan: [prof([[-2.1, .42], [2.1, .42], [2.15, .8], [1.9, 1], [.9, 1.08], [-1.3, 1.1], [-2.1, 1.05]], 1.86), prof([[-1.55, 1.08], [1, 1.08], [.25, 1.62], [-1, 1.62]], 1.56), [-.38, 1.67, 1.3, 1.2]],
  sport: [prof([[-2.15, .32], [2.2, .32], [2.25, .58], [1.6, .82], [.6, .92], [-1.4, .98], [-2.2, .95]], 1.98), prof([[-1.5, .95], [.9, .9], [.05, 1.34], [-.75, 1.34]], 1.6), [-.35, 1.4, .75, 1.25]],
  van: [prof([[-2.3, .45], [2.25, .45], [2.3, 1.1], [1.7, 1.3], [1.05, 2.15], [-2.3, 2.2]], 2), prof([[1.05, 1.32], [1.68, 1.3], [1.2, 1.98], [1.05, 2]], 2.03, .04), [-.7, 2.28, 2.9, 1.7]]
};
carShape.taxi = carShape.cop = carShape.sedan;
const carGeo = {};
function carMesh(kind, col) {
  const key = kind + col;
  if (!carGeo[key]) {
    const g = new Geo(), [b, c, r] = carShape[kind], y = kind === 'sport' ? .66 : .78, L = kind === 'van' ? 2.38 : 2.22;
    g.add(b, col, 0, 0, 0).add(c, '#173f49', 0, 0, 0).box(0, r[1] - .06, r[0], r[3], .08, r[2], col);
    for (const s of [-1, 1]) { g.box(s * .66, y - .1, L, .42, .19, .08, '#fffbe0'); g.box(s * .68, y + .02, -L + .02, .4, .17, .1, '#e0261c'); g.box(s * (kind === 'van' ? 1.02 : .97), kind === 'sport' ? .9 : 1.05, .85, .16, .16, .26, col); }
    g.box(0, .38, L, 1.7, .2, .16, '#35464b').box(0, .38, -L, 1.7, .2, .16, '#35464b').box(0, .48, L + .06, .5, .14, .04, '#fff');
    if (kind === 'sport') g.box(0, 1.16, -1.95, 1.75, .07, .4, '#1b3a42').box(-.6, .95, -1.95, .08, .24, .2, '#1b3a42').box(.6, .95, -1.95, .08, .24, .2, '#1b3a42').box(0, .87, 1.2, .4, .04, 1.3, '#fff', 0, .16);
    if (kind === 'taxi') { g.box(0, 1.7, -.35, .7, .25, .28, '#fff'); for (let s = -4; s < 4; s++) for (const q of [-1, 1]) g.box(q * .94, .82 + (s & 1) * .12, s * .4, .03, .12, .4, '#173f49'); }
    if (kind === 'cop') g.box(0, 1.7, -.35, 1.2, .1, .3, '#1b3a42').box(-.95, .55, 0, .03, .36, 2.2, '#1b5fc1').box(.95, .55, 0, .03, .36, 2.2, '#1b5fc1').box(-.35, 1.78, -.35, .45, .16, .28, '#ff2a2a').box(.35, 1.78, -.35, .45, .16, .28, '#2a6bff');
    carGeo[key] = g.make();
  }
  const m = new T.Mesh(carGeo[key], plainMat); m.castShadow = true; m.rotation.order = 'YXZ'; scene.add(m); return m;
}
const COLS = ['#f4f1e8', '#d2402c', '#2b7f9e', '#3c4a50', '#e8a02c', '#7fb5a2', '#a9b4b6', '#7b2d3b'];
let cars = [];
function addCar(kind, x, z, h, ai, col) {
  const c = { kind, k: KINDS[kind], col: col || (kind === 'taxi' ? '#ffd23f' : kind === 'cop' ? '#f4f8fb' : pick(COLS)), x, z, y: 0, vy: 0, h, vx: 0, vz: 0, hp: 100, ai, stun: 0, st: 0, stuck: 0, spin: 0, pitch: 0, roll: 0, air: 0 };
  c.m = carMesh(kind, c.col); cars.push(c); return c;
}
const dropCar = c => { scene.remove(c.m); c.dead = true; };
const speedOf = c => hyp(c.vx, c.vz);
function drive(c, thr, st, hand, dt) { // общая физика: игрок и полиция
  let fx = Math.sin(c.h), fz = Math.cos(c.h), vf = c.vx * fx + c.vz * fz, vl = -c.vx * fz + c.vz * fx; const k = c.k, soft = onRoad(c.x, c.z) ? 1 : .8, off = c.y > c.gy + .1;
  if (!off) {
    if (thr > 0) vf += (vf < 0 ? 24 : k.acc * Math.max(0, 1 - vf / (k.max * soft))) * thr * dt;
    else if (thr < 0) vf += (vf > .5 ? -26 : vf > -9 ? -8 : 0) * -thr * dt;
    vf *= Math.exp(-(thr ? .02 : .45) * dt); if (hand) vf *= Math.exp(-.7 * dt);
    c.st = lerp(c.st, st, 1 - Math.exp(-9 * dt)); const ab = Math.abs(vf);
    const ang = c.st * lerp(.6, .1, clamp(ab / 34, 0, 1)) * (hand ? 1.7 : 1), dh = clamp(vf / 2.7 * Math.tan(ang), -2.4, 2.4) * dt; c.h -= dh;
    const was = Math.abs(vl); vl *= Math.exp(-(hand ? 1.3 : 7) * dt); if (!hand) vf += Math.sign(vf) * (was - Math.abs(vl)) * .35;
    const cs = Math.cos(dh), sn = Math.sin(dh); // скорость поворачивает за кузовом с проскальзыванием
    const nvf = vf * cs + vl * sn * 0, nvl = vl + (hand ? vf * sn : vf * sn * .35); vf = nvf; vl = nvl;
    fx = Math.sin(c.h); fz = Math.cos(c.h); c.vx = fx * vf - fz * vl; c.vz = fz * vf + fx * vl;
    c.roll = lerp(c.roll, c.st * ab * .0035, .1); c.slip = Math.abs(vl);
    if (Math.abs(vl) > 4 && Math.random() < .6) puff(c.x - fx * 1.6 + rnd(-.7, .7), .3, c.z - fz * 1.6, '#e8e4da', .5, .6);
  }
}
function moveCar(c, dt) {
  c.x += c.vx * dt; c.z += c.vz * dt;
  const fx = Math.sin(c.h), fz = Math.cos(c.h); let hit = 0;
  for (const s of [1.25, -1.25]) { const n = c.y < 2 && pushOut(c, c.x + fx * s, c.z + fz * s, 1.02); if (n) { const vn = c.vx * n.x + c.vz * n.z; if (vn < 0) { c.vx -= n.x * vn * 1.35; c.vz -= n.z * vn * 1.35; hit = Math.max(hit, -vn); const side = n.x * -fz + n.z * fx; c.h += side * s * .04 * Math.min(-vn, 8) * -.4; } } }
  const lo = -SH + 5, hi = W + SH - 5; for (const a of ['x', 'z']) if (c[a] < lo || c[a] > hi) { c[a] = clamp(c[a], lo, hi); c['v' + a] *= -.2; }
  if (hit > 6) { hurtCar(c, (hit - 5) * 1.7); if (near(c, 60)) sfx.crash(hit / 20); for (let i = 0; i < 6; i++) puff(c.x + fx * 2, .8, c.z + fz * 2, '#ffd98a', .16, .4, 5); }
  // высота и трамплины
  const g = ground(c.x + fx * .5, c.z + fz * .5); c.gy = g;
  if (c.y > g + .06) { c.vy -= 17 * dt; c.y += c.vy * dt; c.air += dt; if (c.y <= g) { if (c === P.car && c.air > .55) { const m = Math.round(c.air * 60); money(m); toast('Прыжок!', '+$' + m); } if (c.vy < -6) sfx.crash(.3); c.y = g; c.vy = 0; c.air = 0; } }
  else { const v = (g - c.y) / Math.max(dt, .001); c.y = g > c.y ? lerp(c.y, g, Math.min(1, dt * 22)) : g; c.vy = clamp(v, 0, speedOf(c) * .27); c.air = 0; if (g < c.y) c.vy = 0; if (g > .3) c.up = c.vy; else if (c.up > 1) { c.vy = c.up; c.y += .1; c.up = 0; } }
  const gp = ground(c.x + fx * 1.4, c.z + fz * 1.4), gb = ground(c.x - fx * 1.4, c.z - fz * 1.4); c.pitch = lerp(c.pitch, c.air > 0 ? clamp(-c.vy * .035, -.3, .3) : -Math.atan2(gp - gb, 2.8), .25);
  c.spin += (c.vx * fx + c.vz * fz) * dt / .36;
}
function hurtCar(c, d) { if (c.dead) return; c.hp -= d; if (c.hp <= 0 && !c.wreck) explode(c); }
function explode(c) {
  c.wreck = 25; c.ai = null; sfx.boom(); shake = 1; c.vy = 6; c.y += .2;
  for (let i = 0; i < 34; i++) puff(c.x + rnd(-1.5, 1.5), rnd(.5, 2.5), c.z + rnd(-1.5, 1.5), pick(['#ffd23f', '#ff7a1a', '#ff5a3c', '#554a45']), rnd(.6, 1.7), rnd(.5, 1.3), 6);
  scene.remove(c.m); c.m = carMesh(c.kind, '#2a2a2b'); if (P.car === c) { leaveCar(); damage(45); }
  for (const p of folk) if (!p.down && hyp(p.x - c.x, p.z - c.z) < 7) knock(p, p.x - c.x, p.z - c.z, 9);
  if (P.car !== c && hyp(P.x - c.x, P.z - c.z) < 7) damage(30);
  for (const o of cars) if (o !== c && hyp(o.x - c.x, o.z - c.z) < 6) hurtCar(o, 35);
  if (c === mis.car) failMission('Машина уничтожена');
}
function carCar() {
  for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) {
    const a = cars[i], b = cars[j], dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > 30 || Math.abs(a.y - b.y) > 1.4) continue;
    for (const s of [1.2, -1.2]) for (const t of [1.2, -1.2]) {
      const nx = b.x + Math.sin(b.h) * t - a.x - Math.sin(a.h) * s, nz = b.z + Math.cos(b.h) * t - a.z - Math.cos(a.h) * s, d = hyp(nx, nz) || .01; if (d > 2.05) continue;
      const ux = nx / d, uz = nz / d, p = (2.05 - d) / 2; a.x -= ux * p; a.z -= uz * p; b.x += ux * p; b.z += uz * p;
      const rv = (b.vx - a.vx) * ux + (b.vz - a.vz) * uz; if (rv > 0) continue; const im = -rv * .62;
      a.vx -= ux * im; a.vz -= uz * im; b.vx += ux * im; b.vz += uz * im;
      if (-rv > 3) { a.stun = b.stun = 1; a.h += rnd(-.07, .07); b.h += rnd(-.07, .07); if (-rv > 6) { const w = a === P.car || b === P.car; hurtCar(a, (-rv - 5) * (a === P.car ? .8 : 1.3)); hurtCar(b, (-rv - 5) * (b === P.car ? .8 : 1.3)); if (near(a, 60)) sfx.crash(-rv / 22); for (let q = 0; q < 5; q++) puff(a.x + nx / 2, .8, a.z + nz / 2, '#ffd98a', .15, .4, 5); if (w && (a.kind === 'cop' || b.kind === 'cop')) crime(.5); else if (w) crime(.12); } }
    }
  }
}
/* движение по полосам */
const lanePt = (i, j, d, along) => ({ x: i * B - DZ[d] * LANE + DX[d] * along, z: j * B + DX[d] * LANE + DZ[d] * along });
const okNode = (i, j) => i >= 0 && j >= 0 && i <= N && j <= N;
function nextLeg(c) {
  const a = c.ai, opts = []; for (let e = 0; e < 4; e++) if (e !== (a.d + 2) % 4 && okNode(a.i + DX[e], a.j + DZ[e])) opts.push(e, ...(e === a.d ? [e, e] : []));
  a.e = opts.length ? pick(opts) : (a.d + 2) % 4; a.stage = 0;
}
function trafficAI(c, dt) {
  const a = c.ai; if (c.stun > 0) { c.stun -= dt; const f = Math.exp(-1.8 * dt); c.vx *= f; c.vz *= f; moveCar(c, dt); return; }
  const w = a.stage ? lanePt(a.i, a.j, a.e, 9) : lanePt(a.i, a.j, a.d, -9.5), dx = w.x - c.x, dz = w.z - c.z, dist = hyp(dx, dz), turn = a.e !== a.d;
  let want = a.scare > 0 ? 19 : a.stage ? (turn ? 6 : 11) : clamp(dist * .5, turn ? 6 : 11, 12); a.scare = (a.scare || 0) - dt;
  if (!a.stage && dist < 7 && signal[a.d % 2] !== 0 && a.scare <= 0) want = Math.min(want, dist < 2.6 ? 0 : 3);
  const fx = Math.sin(c.h), fz = Math.cos(c.h), ahead = (o, r) => { const x = o.x - c.x, z = o.z - c.z, f = x * fx + z * fz; return f > 0 && f < 5.5 + a.v * .7 && Math.abs(-x * fz + z * fx) < r ? f : 99; };
  let gap = 99; if (c.stuck < 5) { for (const o of cars) if (o !== c) gap = Math.min(gap, ahead(o, 1.8)); for (const p of folk) if (!p.down) gap = Math.min(gap, ahead(p, 1.5)); if (!P.car) gap = Math.min(gap, ahead(P, 1.6)); }
  if (gap < 98) { want = gap < 6 ? 0 : Math.min(want, (gap - 5) * 1.4); if (gap < 6 && Math.random() < dt * .25 && near(c, 30)) sfx.horn(); }
  c.stuck = a.v < .5 && want < 1 && gap < 98 ? c.stuck + dt : Math.max(0, c.stuck - dt * (c.stuck > 5 ? .8 : 5));
  a.v += clamp(want - a.v, -16 * dt, 6 * dt);
  const dh = wrap(Math.atan2(dx, dz) - c.h); c.st = clamp(-dh * 2, -1, 1); c.h += clamp(dh, -2.6 * dt, 2.6 * dt) * clamp(a.v / 4, 0, 1);
  c.vx = Math.sin(c.h) * a.v; c.vz = Math.cos(c.h) * a.v; moveCar(c, dt);
  if (dist < (a.stage ? 2.6 : 2.2) || (dist < 7 && Math.abs(dh) > 1.6)) { if (!a.stage) { if (signal[a.d % 2] === 0 || a.scare > 0) a.stage = 1; } else { a.d = a.e; a.i += DX[a.d]; a.j += DZ[a.d]; if (!okNode(a.i, a.j)) dropCar(c); else nextLeg(c); } }
}
const signal = [0, 1]; let sigT = 0;
function signals(dt) { sigT = (sigT + dt) % 20; const p = sigT < 8 ? [0, 1] : sigT < 10 ? [2, 1] : sigT < 18 ? [1, 0] : [1, 2]; p.forEach((s, i) => { if (signal[i] !== s) { signal[i] = s; } sigMat[i].color.set([0x22e070, 0xff3322, 0xffc020][s]); }); }

/* ───── Люди: всё рисуется несколькими инстанс-мешами ───── */
const MAXP = 60, partGeo = {
  head: new Geo().add(uBall, '#fff', 0, 0, 0, .165, .2, .175).cyl(0, -.3, 0, .07, .2, '#fff'),
  hair: new Geo().add(uBall, '#fff', 0, .06, -.035, .185, .185, .19).add(uBall, '#fff', 0, -.08, -.1, .16, .2, .12),
  cap: new Geo().cyl(0, .08, 0, .2, .12, '#fff').box(0, .08, .17, .26, .03, .18, '#fff'),
  body: new Geo().add(new T.CylinderGeometry(.25, .18, .62, 8).toNonIndexed(), '#fff', 0, 0, 0, 1, 1, .62).add(uBall, '#fff', -.25, .2, 0, .12, .14, .12).add(uBall, '#fff', .25, .2, 0, .12, .14, .12),
  arm: new Geo().add(new T.CylinderGeometry(.065, .045, .56, 6).toNonIndexed(), '#fff', 0, -.27, 0).add(uBall, '#fff', 0, -.58, .01, .06, .08, .06),
  leg: new Geo().add(new T.CylinderGeometry(.115, .07, .78, 7).toNonIndexed(), '#fff', 0, -.4, 0).box(0, -.88, .05, .15, .11, .3, '#fff'),
  pack: new Geo().box(0, -.28, -.3, .5, .56, .36, '#ffd23f').box(0, .02, -.3, .52, .07, .38, '#173f49').box(0, -.14, -.485, .3, .18, .02, '#173f49'),
  gun: new Geo().box(0, -.68, .06, .05, .2, .09, '#26343a').box(0, -.74, -.02, .05, .08, .14, '#26343a')
}, parts = {};
for (const k in partGeo) { const two = k === 'arm' || k === 'leg', m = new T.InstancedMesh(partGeo[k].make(), plainMat.clone(), MAXP * (two ? 2 : 1)); m.frustumCulled = false; m.castShadow = true; m.setColorAt(0, _c.set('#fff')); m.count = 0; scene.add(m); parts[k] = m; }
const base = new T.Matrix4(), loc = new T.Matrix4(), one = new T.Vector3(1, 1, 1);
const put = (k, col, x, y, z, rx = 0, rz = 0, ry = 0) => { const m = parts[k]; if (m.count >= m.instanceMatrix.count) return; loc.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), one).premultiply(base); m.setMatrixAt(m.count, loc); m.setColorAt(m.count++, _c.set(col)); };
function drawPerson(p, dt) {
  p.ph += p.v * dt * (p.v > 4 ? 1.75 : 2.5); const f = p.fall = clamp((p.fall || 0) + (p.down ? 5 : -3) * dt, 0, 1), run = p.v > 4, a = Math.sin(p.ph) * clamp(p.v / 5, 0, 1) * .95, y = p.y + (1 - f) * Math.abs(Math.cos(p.ph)) * p.v * .008;
  base.compose(_v.set(p.x, y + f * .16, p.z), _q.setFromEuler(_e.set(-f * PI / 2 + (run ? .13 : 0), p.h, 0, 'YXZ')), one);
  const punch = p.punch > 0 ? Math.sin(p.punch / .28 * PI) : 0; if (p.punch > 0) p.punch -= dt;
  put('head', p.skin, 0, 1.66, 0); if (p.cap) put('cap', p.cap, 0, 1.68, 0); put('hair', p.hair, 0, 1.7, 0); put('body', p.shirt, 0, 1.2, 0);
  put('leg', p.pants, -.1, .94, 0, -a); put('leg', p.pants, .1, .94, 0, a);
  const aim = p.aim > 0; if (aim) p.aim -= dt;
  put('arm', p.skin, .31, 1.42, 0, a * .9, .1 + f * 1.1); put('arm', p.skin, -.31, 1.42, 0, aim ? -PI / 2 : -a * .9 - punch * 1.7, aim ? 0 : -.1 - f);
  if (aim) put('gun', '#fff', -.31, 1.42, 0, -PI / 2); if (p.pack) put('pack', '#fff', 0, 1.5, 0);
}
const SKIN = ['#f0c6a0', '#d99e74', '#a86f4a', '#7a4c33', '#e8b48c'], HAIR = ['#2b1d18', '#5a3a22', '#c08a3e', '#8a8a88', '#8a2f1e'], SHIRT = ['#ff5a3c', '#ffd23f', '#12a5a0', '#f4fffb', '#2b7f9e', '#e58a9a', '#7fb56a', '#7a5ca8'], PANTS = ['#2f4a63', '#e6dccd', '#4a4038', '#7a8a72', '#1b3a42'];
const person = (x, z, o) => ({ x, z, y: 0, h: rnd(TAU), v: 0, ph: rnd(6), hp: 40, skin: pick(SKIN), hair: pick(HAIR), shirt: pick(SHIRT), pants: pick(PANTS), role: 'ped', ...o });
let folk = [];
const near = (o, d) => { const x = o.x - P.x, z = o.z - P.z; return x * x + z * z < d * d; };
const corner = (i, j, c) => ({ x: i * B + (c === 0 || c === 3 ? 8.9 : 55.1), z: j * B + (c < 2 ? 8.9 : 55.1) });
function addPed(i, j) { const c = Math.floor(rnd(4)), s = rnd() < .5 ? 1 : 3, a = corner(i, j, c), b = corner(i, j, (c + s) % 4), t = rnd(); folk.push(person(lerp(a.x, b.x, t), lerp(a.z, b.z, t), { i, j, c: (c + s) % 4, s, pace: rnd(1.2, 1.9) })); }
function knock(p, dx, dz, pw) {
  if (p.down) return; const d = hyp(dx, dz) || 1; p.down = 9; p.v = 0; p.kx = dx / d * pw; p.kz = dz / d * pw; p.vy = pw * .45; sfx.thud();
  if (p.role === 'ped') { drops.push({ x: p.x, z: p.z, v: Math.round(rnd(8, 60)), t: 30, k: 0 }); crime(.55); } else if (p.role === 'cop') { crime(1); drops.push({ x: p.x, z: p.z, v: 12, t: 30, k: 1 }); } else drops.push({ x: p.x, z: p.z, v: 40, t: 30, k: 0 });
  panic(p.x, p.z, 25);
}
function panic(x, z, r) { for (const p of folk) if (p.role === 'ped' && !p.down && hyp(p.x - x, p.z - z) < r) { p.flee = rnd(4, 7); p.fh = Math.atan2(p.x - x, p.z - z) + rnd(-.5, .5); } for (const c of cars) if (c.ai && c.ai.lane && hyp(c.x - x, c.z - z) < r) c.ai.scare = 4; }
function walk(p, h, v, dt) { p.h += clamp(wrap(h - p.h), -9 * dt, 9 * dt); p.v = lerp(p.v, v, 1 - Math.exp(-9 * dt)); p.x += Math.sin(h) * p.v * dt; p.z += Math.cos(h) * p.v * dt; p.wall = pushOut(p, p.x, p.z, .4); p.x = clamp(p.x, -SH + 3, W + SH - 3); p.z = clamp(p.z, -SH + 3, W + SH - 3); p.y = lerp(p.y, ground(p.x, p.z), .4); }
function folkAI(p, dt) {
  const dx = P.x - p.x, dz = P.z - p.z, d = hyp(dx, dz);
  if (p.down) {
    p.down -= dt; const e = Math.exp(-2.5 * dt); p.x += p.kx * dt; p.z += p.kz * dt; p.kx *= e; p.kz *= e; p.vy -= 14 * dt; p.y = Math.max(ground(p.x, p.z), p.y + p.vy * dt); pushOut(p, p.x, p.z, .4);
    if (p.down <= 0) { if (p.role === 'ped') { p.down = 0; p.hp = 30; p.flee = 6; p.fh = Math.atan2(-dx, -dz); } else p.gone = true; } return;
  }
  for (const c of cars) { const v = speedOf(c); if (v > 4.5 && Math.abs(c.x - p.x) < 3 && Math.abs(c.z - p.z) < 3 && c.y < p.y + 1.2) { const rx = p.x - c.x, rz = p.z - c.z, f = rx * Math.sin(c.h) + rz * Math.cos(c.h), s = -rx * Math.cos(c.h) + rz * Math.sin(c.h); if (Math.abs(f) < 2.6 && Math.abs(s) < 1.25) { const crimeOk = c === P.car, w = wanted; knock(p, c.vx + rx, c.vz + rz, Math.min(v, 16)); if (!crimeOk) wanted = w; c.vx *= .93; c.vz *= .93; return; } } }
  if (p.role === 'ped') {
    if (p.flee > 0) { p.flee -= dt; walk(p, p.fh, 5.6, dt); if (p.wall) p.fh += dt * 5; return; }
    const w = corner(p.i, p.j, p.c), wx = w.x - p.x, wz = w.z - p.z; if (hyp(wx, wz) < 1) p.c = (p.c + p.s) % 4; walk(p, Math.atan2(wx, wz), p.pace, dt); return;
  }
  // полиция и бандиты
  const h = Math.atan2(dx, dz), see = d < 45 && sees(p.x, p.z, P.x, P.z), shoot = p.role === 'gang' ? d < 26 : wanted >= 3 && d < 24, stop = shoot ? p.range : 1;
  if (d > 60 && p.role === 'gang') { walk(p, p.h, 0, dt); return; }
  if (p.role === 'gang' && !p.mad && d > 24 && !mis.foes.some(o => o.mad)) { walk(p, p.h, 0, dt); return; } p.mad = true;
  walk(p, h + (see ? 0 : p.wall ? 1.3 * p.side : 0), d > stop || !see ? (p.role === 'cop' ? 6 : 4.4) : 0, dt); if (p.v < 1) p.h = h;
  p.cd = (p.cd || 1) - dt; if (shoot && see && p.cd <= 0) { p.cd = rnd(1.2, 2.5); p.aim = .5; p.h = h; sfx.shot(.4); const hit = rnd() < (P.car ? .4 : P.v > 4 ? .22 : .45); tracer(p, { x: P.x + (hit ? 0 : rnd(-2, 2)), z: P.z + (hit ? 0 : rnd(-2, 2)) }); if (hit) P.car ? hurtCar(P.car, 5) : damage(5); }
}

/* ───── Эффекты ───── */
const fxN = 150, fxM = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshBasicMaterial(), fxN), fx = []; fxM.frustumCulled = false; fxM.setColorAt(0, _c.set('#fff')); scene.add(fxM);
function puff(x, y, z, col, s, t, sp = 1) { if (fx.length < fxN) fx.push({ x, y, z, col, s, t, T: t, vx: rnd(-sp, sp), vy: rnd(.3, 1) * sp + .5, vz: rnd(-sp, sp) }); }
const trc = []; function tracer(a, b) { const g = new T.BufferGeometry().setFromPoints([new T.Vector3(a.x + Math.sin(a.h) * .7, 1.45, a.z + Math.cos(a.h) * .7), new T.Vector3(b.x, 1.2, b.z)]), l = new T.Line(g, new T.LineBasicMaterial({ color: 0xffe9a0 })); l.t = .07; scene.add(l); trc.push(l); puff(a.x + Math.sin(a.h) * .8, 1.45, a.z + Math.cos(a.h) * .8, '#ffd23f', .2, .08, 0); }
const wheels = new T.InstancedMesh(new Geo().add(new T.CylinderGeometry(.36, .36, .26, 12).rotateZ(PI / 2).toNonIndexed(), '#20282b', 0, 0, 0).box(0, -.17, 0, .28, .34, .1, '#c9d0d0').box(0, -.05, 0, .28, .1, .34, '#c9d0d0').make(), plainMat, 200); wheels.frustumCulled = false; scene.add(wheels);
const beams = new T.InstancedMesh(uQuad, new T.MeshBasicMaterial({ map: glowTex, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false }), 90); beams.frustumCulled = false; beams.setColorAt(0, _c.set('#fff')); scene.add(beams);
const drops = [], dropM = new T.InstancedMesh(new Geo().box(0, -.15, 0, .7, .3, .4, '#5fd07f').box(0, -.16, 0, .16, .33, .42, '#fff').make(), plainMat, 30); dropM.frustumCulled = false; scene.add(dropM);
const beamTex = canvasTex(4, 64, g => { const r = g.createLinearGradient(0, 0, 0, 64); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(1, 'rgba(255,255,255,.85)'); g.fillStyle = r; g.fillRect(0, 0, 4, 64); });
function marker(col, r, h) { const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 24, 1, true).translate(0, h / 2, 0), new T.MeshBasicMaterial({ map: beamTex, color: col, transparent: true, side: T.DoubleSide, depthWrite: false })); m.visible = false; scene.add(m); return m; }
const goalM = marker(0xffd23f, 2.6, 9), startM = marker(0x5bf0d0, 2.2, 7);
let shake = 0, clock = 0;
function drawFx(dt) {
  let n = 0; for (let i = fx.length; i--;) { const p = fx[i]; p.t -= dt; if (p.t <= 0) { fx.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const s = p.s * Math.sqrt(p.t / p.T); fxM.setMatrixAt(n, _m.makeScale(s, s, s).setPosition(p.x, p.y, p.z)); fxM.setColorAt(n++, _c.set(p.col)); }
  fxM.count = n; fxM.instanceMatrix.needsUpdate = fxM.instanceColor.needsUpdate = true;
  for (let i = trc.length; i--;) if ((trc[i].t -= dt) < 0) { scene.remove(trc[i]); trc[i].geometry.dispose(); trc[i].material.dispose(); trc.splice(i, 1); }
  let w = 0, b = 0; const glow = (x, z, sx, sz, h, col) => { if (b < 90) { _m.compose(_v.set(x, .26, z), _q.setFromEuler(_e.set(0, h, 0)), _s.set(sx, 1, sz)); beams.setMatrixAt(b, _m); beams.setColorAt(b++, _c.set(col)); } };
  for (const c of cars) {
    c.m.position.set(c.x, c.y, c.z); c.m.rotation.set(c.pitch, c.h, c.roll); c.m.updateMatrix(); const wx = c.kind === 'van' ? .92 : .86;
    for (const [sx, sz] of [[-1, 1.35], [1, 1.35], [-1, -1.35], [1, -1.35]]) { if (w >= 200) break; _m.compose(_v.set(sx * wx, .36, sz), _q.setFromEuler(_e.set(c.spin, sz > 0 ? -c.st * .45 : 0, 0, 'YXZ')), one).premultiply(c.m.matrix); wheels.setMatrixAt(w++, _m); }
    const f = [Math.sin(c.h), Math.cos(c.h)]; if (night > .1 && !c.wreck && (c.ai || c === P.car)) glow(c.x + f[0] * 7, c.z + f[1] * 7, 6, 12, c.h, _c.setRGB(.8 * night, .72 * night, .5 * night));
    if (c.kind === 'cop' && wanted >= 1 && !c.wreck) glow(c.x, c.z, 11, 11, 0, Math.sin(clock * 14) > 0 ? '#a01010' : '#1030b0');
    if (c.hp < 45 && Math.random() < .35) puff(c.x + f[0] * 1.6, 1, c.z + f[1] * 1.6, c.hp < 20 ? '#3a3533' : '#b9b5ae', .4, 1);
  }
  wheels.count = w; wheels.instanceMatrix.needsUpdate = true; beams.count = b; beams.instanceMatrix.needsUpdate = beams.instanceColor.needsUpdate = true;
  let q = 0; for (let i = drops.length; i--;) { const d = drops[i]; d.t -= dt; if (!P.car && near(d, 1.7)) { money(d.v); if (d.k) { P.ammo += 12; toast('', '+12 патронов'); } sfx.cash(); d.t = 0; } if (d.t <= 0) { drops.splice(i, 1); continue; } if (q < 30) dropM.setMatrixAt(q++, _m.makeRotationY(clock * 2).setPosition(d.x, .7 + Math.sin(clock * 3) * .1, d.z)); }
  dropM.count = q; dropM.instanceMatrix.needsUpdate = true;
  for (const m of [goalM, startM]) { m.rotation.y += dt; const s = 1 + Math.sin(clock * 4) * .06; m.scale.set(s, 1, s); }
}

/* ───── Игрок ───── */
const HOME = { x: 1 * B + 8.9, z: 3 * B + 47 };
const P = person(HOME.x, HOME.z, { h: PI, hp: 100, skin: '#d99e74', hair: '#8a2f1e', shirt: '#12a5a0', pants: '#1b3a42', pack: true, role: 'me' });
Object.assign(P, { car: null, cash: 150, ammo: 36, gun: false, cd: 0, lastHit: 0 });
let wanted = 0, hidden = 0, bust = 0, camYaw = PI, camPitch = .26, lookT = 0, state = 'title', tm = 0;
const inp = { x: 0, y: 0, gas: 0, brk: 0, hand: 0, fire: 0 };
const stars = () => Math.min(5, Math.floor(wanted + .001));
const crime = v => { if (state !== 'play') return; const s = stars(); wanted = Math.min(5.4, wanted + v); if (stars() > s) { hidden = 0; sfx.star(); } };
const money = v => { P.cash = Math.max(0, P.cash + v); save(); };
function damage(d) { if (state !== 'play') return; P.hp -= d; P.lastHit = clock; $('hurt').style.opacity = .8; if (P.hp <= 0) ending('Отключка', 'Лечение: −$' + Math.min(P.cash, 100), 100, at(2, 1)); }
function ending(a, b, cost, to) { state = 'over'; tm = 3.2; big(a, b, 3.2); if (mis.on) failMission('', true); money(-Math.min(P.cash, cost)); ending.to = to; sfx.fail(); if (P.car) { P.car.vx *= .3; P.car.vz *= .3; } else P.down = 5; }
function respawn() { if (P.car) leaveCar(); P.x = ending.to.x + 3.4; P.z = ending.to.z; P.h = camYaw = PI; P.hp = 100; P.down = 0; P.v = 0; wanted = 0; bust = 0; hour = (hour + 3) % 24; folk = folk.filter(p => p.role === 'ped'); for (const c of cars) if (c.kind === 'cop') dropCar(c); state = 'play'; }
const nearCar = () => { let b = null, bd = 4.2; for (const c of cars) { const d = hyp(c.x - P.x, c.z - P.z); if (!c.wreck && d < bd && speedOf(c) < 12) { bd = d; b = c; } } return b; };
function enterCar(c) {
  if (c.ai) { if (c.ai.lane || c.kind === 'cop') { const p = person(c.x + Math.cos(c.h) * 2, c.z - Math.sin(c.h) * 2, { i: 0, j: 0, c: 0, s: 1, pace: 1.5, flee: 6, fh: c.h + PI / 2 }); p.i = clamp(Math.floor(p.x / B), 0, N - 1); p.j = clamp(Math.floor(p.z / B), 0, N - 1); folk.push(p); crime(c.kind === 'cop' ? 2 : wanted < 1 && rnd() < .5 ? .6 : 1); } }
  c.ai = null; c.stun = 0; P.car = c; P.v = 0; toast('', c.k.name); sfx.door(); lookT = 0; ui();
}
function leaveCar() {
  const c = P.car; if (!c) return; P.car = null; for (const s of [1, -1]) { P.x = c.x + Math.cos(c.h) * 1.9 * s; P.z = c.z - Math.sin(c.h) * 1.9 * s; if (!blocked(P.x, P.z)) break; } pushOut(P, P.x, P.z, .45); P.y = ground(P.x, P.z); P.h = c.h; c.keep = clock + 40; sfx.door(); ui();
}
function act() { if (state !== 'play') return; if (P.car) { if (speedOf(P.car) < 9) leaveCar(); return; } const c = nearCar(); if (c) enterCar(c); }
function attack() {
  if (P.cd > 0 || P.car || P.down) return; const gun = P.gun && P.ammo > 0, R = gun ? 38 : 2.3; let best = null, bs = 1e9;
  const dir = inp.x || inp.y ? P.h : camYaw;
  for (const p of folk) { if (p.down || (gun && p.role === 'ped' && mis.foes.length)) continue; const dx = p.x - P.x, dz = p.z - P.z, d = hyp(dx, dz), a = Math.abs(wrap(Math.atan2(dx, dz) - dir)); if (d > R || (d > 2.5 && a > (p.role !== 'ped' && p.mad ? 4 : .75))) continue; const s = d + a * 12 + (p.role === 'ped' ? 22 : 0); if (s < bs && sees(P.x, P.z, p.x, p.z)) { bs = s; best = p; } }
  if (best) P.h = Math.atan2(best.x - P.x, best.z - P.z); else P.h = dir;
  if (gun) {
    P.ammo--; P.cd = .27; P.aim = .6; sfx.shot(1); shake = Math.max(shake, .12); panic(P.x, P.z, 32); if (!mis.foes.length && folk.some(p => p.role !== 'gang' && !p.down && near(p, 30))) crime(.08);
    let end = best; if (best) { best.hp -= 26; best.mad = true; if (best.hp <= 0) knock(best, best.x - P.x, best.z - P.z, 4); }
    else { let bd = 45; end = { x: P.x + Math.sin(P.h) * 45, z: P.z + Math.cos(P.h) * 45 }; for (const c of cars) { const dx = c.x - P.x, dz = c.z - P.z, f = dx * Math.sin(P.h) + dz * Math.cos(P.h), s = Math.abs(-dx * Math.cos(P.h) + dz * Math.sin(P.h)); if (f > 0 && f < bd && s < 1.8) { bd = f; end = c; } } if (end.k) hurtCar(end, 14); }
    tracer(P, end); if (!P.ammo) { P.gun = false; toast('', 'Патроны кончились'); }
  } else { P.cd = .38; P.punch = .28; sfx.swing(); if (best) { best.hp -= 16; sfx.thud(); best.mad = true; if (best.role === 'ped') { best.flee = 6; best.fh = P.h; crime(.15); } else if (best.role === 'cop') crime(.4); if (best.hp <= 0) knock(best, best.x - P.x, best.z - P.z, 4); } }
  ui();
}
function playerStep(dt) {
  P.cd -= dt; if (P.car) {
    const c = P.car, on = state === 'play'; let st = clamp(inp.x * 1.15, -1, 1); st = Math.sign(st) * Math.abs(st) ** 1.4;
    drive(c, on ? inp.gas - inp.brk : 0, on ? st : 0, on && inp.hand, dt); moveCar(c, dt); P.x = c.x; P.z = c.z; P.y = c.y; P.h = c.h; P.v = 0; return;
  }
  if (P.down) { P.down -= dt; return; }
  const m = Math.min(1, hyp(inp.x, inp.y)); if (m > .12 && state === 'play') { const h = camYaw + Math.atan2(-inp.x, inp.y); walk(P, h, m > .8 ? 7.4 : 1 + m * 3.2, dt); } else { P.v *= Math.exp(-12 * dt); P.y = ground(P.x, P.z); }
  if (inp.fire && state === 'play') attack();
  if (clock - P.lastHit > 6 && P.hp < 50) P.hp += 3 * dt;
  for (const c of cars) { // машины толкают и сбивают
    const dx = P.x - c.x, dz = P.z - c.z, fx = Math.sin(c.h), fz = Math.cos(c.h), f = dx * fx + dz * fz, s = -dx * fz + dz * fx; if (Math.abs(f) > 2.55 || Math.abs(s) > 1.35) continue;
    const v = speedOf(c); if (v > 5 && clock - P.lastHit > 1) { damage(v * 1.6); sfx.thud(); shake = .4; }
    const o = 1.35 - Math.abs(s), q = 2.55 - Math.abs(f); if (o < q) { const k = Math.sign(s || 1) * o; P.x += -fz * k; P.z += fx * k; } else { const k = Math.sign(f) * q; P.x += fx * k; P.z += fz * k; }
  }
}

/* ───── Полиция ───── */
function copAI(c, dt) {
  const dx = P.x - c.x, dz = P.z - c.z, d = hyp(dx, dz), a = c.ai; if (!a) return;
  const see = d < 70 && sees(c.x, c.z, P.x, P.z); if (see) hidden = 0;
  if (!wanted || c.stun > .7) { c.stun -= dt; drive(c, 0, 0, 0, dt); c.vx *= .97; c.vz *= .97; moveCar(c, dt); return; } c.stun = 0;
  if (a.out) { c.vx *= .9; c.vz *= .9; moveCar(c, dt); if (d > 26) { a.out.gone = true; a.out = null; } return; }
  let t; if (see && d < 45) { const pv = P.car ? clamp(d / 40, 0, .7) : 0; t = { x: P.x + (P.car ? P.car.vx * pv : 0), z: P.z + (P.car ? P.car.vz * pv : 0) }; a.n = null; }
  else {
    const go = (i, j) => hyp(i * B - P.x, j * B - P.z);
    if (!a.n) a.n = [clamp(Math.round(c.x / B), 0, N), clamp(Math.round(c.z / B), 0, N)];
    if (hyp(a.n[0] * B - c.x, a.n[1] * B - c.z) < 11) { let b = null, bd = 1e9; for (let e = 0; e < 4; e++) { const i = a.n[0] + DX[e], j = a.n[1] + DZ[e]; if (okNode(i, j) && !(a.was && a.was[0] === i && a.was[1] === j) && go(i, j) < bd) { bd = go(i, j); b = [i, j]; } } a.was = a.n; a.n = b; }
    t = { x: a.n[0] * B, z: a.n[1] * B };
  }
  const dh = wrap(Math.atan2(t.x - c.x, t.z - c.z) - c.h), v = speedOf(c), still = !P.car || speedOf(P.car) < 3; let thr = Math.abs(dh) > 1 && v > 9 ? -.6 : Math.abs(dh) > .5 && v > 15 ? 0 : .7 + stars() * .08;
  if (still && see && d < 16) thr = v > 3 ? -1 : 0;
  if (a.rev > 0) { a.rev -= dt; drive(c, -1, clamp(dh * 2, -1, 1), 0, dt); } else { drive(c, thr, clamp(-dh * 2.2, -1, 1), 0, dt); a.stuck = v < 1.5 && thr > .3 ? (a.stuck || 0) + dt : 0; if (a.stuck > 1.1) { a.rev = 1.2; a.stuck = 0; } }
  moveCar(c, dt);
  if (still && see && d < 18 && v < 3) { a.out = person(c.x + Math.cos(c.h) * 1.9, c.z - Math.sin(c.h) * 1.9, { role: 'cop', shirt: '#1b5fc1', pants: '#1b2f4a', cap: '#1b2f4a', hp: 60, range: rnd(6, 13), side: pick([-1, 1]), y: .1 }); folk.push(a.out); }
}
function police(dt) {
  const s = stars(); if (s) {
    hidden += dt; if (folk.some(p => p.role === 'cop' && !p.down && near(p, 40) && sees(p.x, p.z, P.x, P.z))) hidden = 0;
    if (hidden > 5 + s * 2.5) { wanted = 0; bust = 0; toast('', 'Оторвалась от погони'); sfx.cash(); }
  } else if (wanted > 0) wanted = Math.max(0, wanted - dt * .035);
  let slow = !P.car || speedOf(P.car) < 2.5, close = false; if (s && slow) { for (const p of folk) if (p.role === 'cop' && !p.down && near(p, P.car ? 3.8 : 1.7)) close = true; }
  bust = clamp(bust + (close ? dt / 2.1 : -dt), 0, 1); if (bust >= 1 && state === 'play') ending('Задержана', 'Штраф: −$' + Math.min(P.cash, 80 * s), 80 * s, at(4, 4));
}

/* ───── Население вокруг игрока ───── */
let popT = 0;
function populate(dt) {
  if ((popT -= dt) > 0) return; popT = .25; const vis = (x, z) => { const a = wrap(Math.atan2(x - cam.position.x, z - cam.position.z) - camYaw); return Math.abs(a) < .8; };
  let tr = 0, pk = 0, cp = 0, pd = 0;
  for (const c of cars) { const far = !near(c, 165); if (c === P.car || c === mis.car) continue; if (c.wreck) { c.wreck -= .25; if (c.wreck <= 0 && !vis(c.x, c.z)) dropCar(c); continue; } if (far && !(c.keep > clock)) { dropCar(c); continue; } if (c.kind === 'cop' && c.ai) { cp++; if (!stars() && !near(c, 60)) dropCar(c); } else if (c.ai) tr++; else pk++; }
  cars = cars.filter(c => !c.dead);
  for (const p of folk) { if (p.role === 'ped') { pd++; if (!near(p, 120)) p.gone = true; } else if (p.role === 'cop' && (!near(p, 90) || !stars())) p.gone = true; }
  for (const c of cars) if (c.ai && c.ai.out && c.ai.out.gone) c.ai.out = null; folk = folk.filter(p => !p.gone);
  const free = (x, z) => cars.every(c => hyp(c.x - x, c.z - z) > 8), first = clock < 2, min = first ? 15 : 55;
  for (let q = 0; q < (first ? 12 : 3); q++) {
    const i = clamp(Math.round(P.x / B + rnd(-2.4, 2.4)), 0, N), j = clamp(Math.round(P.z / B + rnd(-2.4, 2.4)), 0, N), d = Math.floor(rnd(4)), ni = i + DX[d], nj = j + DZ[d]; if (!okNode(ni, nj)) continue;
    const l = lanePt(i, j, d, rnd(14, 46)), dd = hyp(l.x - P.x, l.z - P.z);
    if (dd > min && (dd > 100 || !vis(l.x, l.z)) && free(l.x, l.z)) {
      if (cp < [0, 1, 2, 3, 4, 5][stars()]) { addCar('cop', l.x, l.z, Math.atan2(DX[d], DZ[d]), { n: [ni, nj] }); cp++; continue; }
      if (tr < 13) { const c = addCar(pick(['sedan', 'sedan', 'sedan', 'taxi', 'van', 'sport']), l.x, l.z, Math.atan2(DX[d], DZ[d]), { lane: true, i: ni, j: nj, d, v: 8 }); nextLeg(c); tr++; }
    }
    if (pk < 9) { const o = rnd(16, 48), x = i * B - DZ[d] * 5.7 + DX[d] * o, z = j * B + DX[d] * 5.7 + DZ[d] * o; const e = hyp(x - P.x, z - P.z); if (e > min && (e > 90 || !vis(x, z)) && free(x, z) && !spots.some(s => hyp(s.x - x, s.z - z) < 9)) { addCar(pick(['sedan', 'sedan', 'van', 'sport', 'taxi']), x, z, Math.atan2(DX[d], DZ[d]), null); pk++; } }
    if (pd < 24) { const a = clamp(Math.floor(P.x / B + rnd(-1.4, 1.4)), 0, N - 1), b = clamp(Math.floor(P.z / B + rnd(-1.4, 1.4)), 0, N - 1), n = folk.length; addPed(a, b); const p = folk[n]; if (!first && near(p, 45) && vis(p.x, p.z)) folk.pop(); else pd++; }
  }
}

/* ───── Миссии ───── */
const node = (i, j) => ({ x: i * B, z: j * B }), PIER = { x: -33, z: 420 };
const MIS = [
  { n: 'Горячая посылка', who: 'Дядя Сом', p: at(1, 3), pay: 300, talk: ['Дана! Рыба не ждёт. Возьми любую машину и забери ящик на рынке.', 'И не спрашивай, почему ящик тикает.'], steps: [{ t: 'go', car: 1, p: at(1, 2), s: 'Возьми машину и забери ящик на <b>рынке</b>' }, { t: 'go', car: 1, p: at(5, 5, 1), time: 65, s: 'Доставь ящик в <b>порт</b>, пока не стало поздно' }] },
  { n: 'Красная «Мурена»', who: 'Дядя Сом', p: at(2, 3, 1), pay: 600, talk: ['В ящике были деньги Барона. Теперь он злой, а нам нужны колёса.', 'Его красная «Мурена» стоит у парка. Одолжи её. Навсегда.'], steps: [{ t: 'steal', p: { x: 4 * B + 5.7, z: 2 * B + 30 }, s: 'Угони красную <b>«Мурену»</b>' }, { t: 'heat', v: 2 }, { t: 'go', mine: 1, p: at(1, 4), s: 'Пригони «Мурену» в <b>покраску</b>' }] },
  { n: 'Круг по набережной', who: 'Лейла', p: at(0, 2), pay: 800, talk: ['Слышала, ты водишь как чайка: быстро и с криком.', 'Проедешь мой маршрут за время — познакомлю с нужными людьми.'], steps: [{ t: 'race', car: 1, time: 105, list: [node(0, 4), node(0, 6), node(2, 6), node(2, 4), node(4, 4), node(4, 1), node(2, 1), node(0, 1)], s: 'Проедь все <b>точки</b> на время' }] },
  { n: 'Люди Барона', who: 'Лейла', p: at(4, 1, 1), pay: 1000, gift: 48, talk: ['Барон прислал пятерых. Они ждут тебя в парке у фонтана.', 'Держи патроны. Стреляй — прицел сам найдёт цель.'], steps: [{ t: 'kill', c: { x: 3 * B + 32, z: 5 * B + 32 }, n: 5, s: 'Разберись с <b>людьми Барона</b> в парке' }] },
  { n: 'Последний рейс', who: 'Дядя Сом', p: at(2, 5), pay: 5000, gift: 36, talk: ['Барон держит всё в банке «Мираж». Забери своё и беги к пирсу.', 'Катер уже греет мотор. Полиция — тоже.'], steps: [{ t: 'go', p: at(3, 3), foot: 1, s: 'Подъедь к <b>банку</b> и выйди из машины' }, { t: 'heat', v: 4, big: 'Сигнализация!' }, { t: 'lose', s: 'Оторвись от <b>полиции</b>: спрячься или перекрась машину' }, { t: 'go', p: PIER, s: 'Доберись до <b>катера</b> у маяка' }] }
];
const SHOPS = [{ p: at(1, 4), l: 'П', c: '#ff5a3c', car: 1 }, { p: at(2, 1), l: 'А', c: '#1fae62' }, { p: at(5, 1), l: 'О', c: '#7a4a21' }];
const spots = [...MIS.map(m => m.p), ...SHOPS.map(s => s.p), at(1, 2), at(3, 3), at(4, 4)];
const mis = { i: 0, on: null, st: 0, time: 0, car: null, ri: 0, foes: [], cool: 0 };
let jobs = 0;
const curM = () => mis.i < MIS.length ? MIS[mis.i] : (mis.job || (mis.job = makeJob()));
function makeJob() { const r = () => at(Math.floor(rnd(N)), Math.floor(rnd(N)), Math.floor(rnd(2))); let a = r(), b = r(); while (Math.abs(a.x - b.x) + Math.abs(a.z - b.z) < 150) b = r(); const d = Math.abs(a.x - b.x) + Math.abs(a.z - b.z); return { n: 'Подработка', who: 'Диспетчер', p: a, pay: Math.round(d * 1.3 / 10) * 10, talk: ['Срочный заказ! Клиент смотрит на часы.'], steps: [{ t: 'go', car: 1, p: b, time: Math.round(d / 10 + 16), s: 'Довези <b>заказ</b> вовремя' }] }; }
let talkQ = []; const say = (who, l) => { talkQ = l.map(t => ({ who, t })); talkT = 0; }; let talkT = 0;
function startMission() { const m = curM(); mis.on = m; mis.st = -1; big(m.n, 'Награда: $' + m.pay, 2.4); say(m.who, m.talk); if (m.gift) { P.ammo += m.gift; } sfx.go(); step(); ui(); }
function step() {
  const m = mis.on; mis.st++; const s = m.steps[mis.st]; if (!s) return winMission(); mis.time = s.time || 0; mis.ri = 0; mis.go = !s.car || !!P.car;
  if (s.t === 'heat') { wanted = Math.max(wanted, s.v + .01); hidden = 0; sfx.star(); if (s.big) big(s.big, '', 2); step(); }
  else if (s.t === 'steal') { for (const c of cars) if (c !== P.car && hyp(c.x - s.p.x, c.z - s.p.z) < 9) dropCar(c); cars = cars.filter(c => !c.dead); mis.car = addCar('sport', s.p.x, s.p.z, 0, null, '#e0301e'); }
  else if (s.t === 'kill') { mis.foes = []; for (let q = 0; q < s.n; q++) { const a = q / s.n * TAU; const p = person(s.c.x + Math.sin(a) * 9, s.c.z + Math.cos(a) * 9, { role: 'gang', shirt: '#5b1f2b', pants: '#2a2a2b', cap: '#5b1f2b', hp: 100, range: rnd(7, 14), side: q % 2 ? 1 : -1, h: a }); folk.push(p); mis.foes.push(p); } }
}
function endMission() { mis.on = null; mis.cool = 3; mis.time = 0; if (mis.car) { mis.car.keep = clock + 20; mis.car = null; } for (const p of mis.foes) if (!p.down) p.gone = true; mis.foes = []; }
function winMission() { const m = mis.on; endMission(); money(m.pay); sfx.win(); if (mis.i < MIS.length) { mis.i++; if (mis.i === MIS.length) { big('Остров твой', 'Сюжет пройден. Город открыт: катайся и бери подработки', 6); } else big('Готово!', '+$' + m.pay, 3); } else { jobs++; mis.job = null; big('Доставлено', '+$' + m.pay, 2.4); } save(); }
function failMission(why, quiet) { if (!mis.on) return; endMission(); talkQ = []; if (!quiet) { big('Провал', why, 3); sfx.fail(); } }
function target() { if (!mis.on) return wanted >= 1 ? null : curM().p; const s = mis.on.steps[mis.st]; if (!s) return null; if (s.t === 'steal') return mis.car; if (s.t === 'race') return s.list[mis.ri]; if (s.t === 'kill') return mis.foes.find(p => !p.down) || null; if (s.t === 'lose') return SHOPS[0].p; if (s.mine && P.car !== mis.car) return mis.car; return s.p; }
function missions(dt) {
  mis.cool -= dt; startM.visible = goalM.visible = false;
  if (!mis.on) { const m = curM(); startM.visible = true; startM.position.set(m.p.x, 0, m.p.z); if (state === 'play' && mis.cool < 0 && near(m.p, 3.4) && (!P.car || speedOf(P.car) < 9)) { if (wanted >= 1) { if (clock - (mis.w || 0) > 5) { mis.w = clock; toast('', 'Сначала оторвись от полиции'); } } else startMission(); } }
  else {
    const s = mis.on.steps[mis.st], t = target(), slow = !P.car || speedOf(P.car) < 11;
    if (t && s.t !== 'kill' && s.t !== 'lose') { goalM.visible = true; goalM.position.set(t.x, 0, t.z); }
    if (P.car) mis.go = true; if (mis.time > 0 && mis.go) { mis.time -= dt; if (mis.time <= 0) return failMission('Время вышло'); }
    if (s.t === 'go' && near(s.p, 4) && slow && (!s.car || P.car) && (!s.foot || !P.car) && (!s.mine || P.car === mis.car)) { sfx.cash(); step(); }
    else if (s.t === 'steal' && P.car === mis.car) step();
    else if (s.t === 'race' && P.car && near(s.list[mis.ri], 9)) { sfx.cash(); if (++mis.ri >= s.list.length) step(); }
    else if (s.t === 'kill' && mis.foes.every(p => p.down || p.gone)) step();
    else if (s.t === 'lose' && !stars()) step();
  }
  for (const s of SHOPS) { // магазины работают при остановке рядом
    const inz = near(s.p, 3.6) && (!P.car || speedOf(P.car) < 3); if (!inz) { s.used = false; continue; } if (s.used || state !== 'play') continue; s.used = true;
    const buy = (c, f, t) => { if (P.cash < c) return toast('', 'Нужно $' + c); money(-c); f(); toast(t, '−$' + c); sfx.cash(); };
    if (s.l === 'П') { if (!P.car) toast('', 'Приезжай сюда на машине'); else if (P.car.hp < 95 || wanted > 0) buy(100, () => { const c = P.car; c.hp = 100; wanted = 0; scene.remove(c.m); if (c.kind !== 'cop' && c.kind !== 'taxi') c.col = pick(COLS.filter(q => q !== c.col)); c.m = carMesh(c.kind, c.col); for (let i = 0; i < 25; i++) puff(c.x + rnd(-2, 2), 1, c.z + rnd(-2, 2), c.col, .6, .9, 2); }, 'Как новая'); }
    else if (s.l === 'А') { if (P.hp < 95) buy(50, () => { P.hp = 100; }, 'Здоровье полное'); } else buy(60, () => { P.ammo += 30; ui(); }, '+30 патронов');
  }
}

/* ───── Звук ───── */
let AC = null, master, eng, engG, sir, sirG, noise, mute = false, station = 0; const STN = ['Бриз FM', 'Радио Мотор', 'Ночной порт', 'Радио выкл.'];
function audio() {
  if (AC) { AC.resume(); return; } const K = window.AudioContext || window.webkitAudioContext; if (!K) return; AC = new K(); master = AC.createGain(); master.gain.value = mute ? 0 : .5; const cp = AC.createDynamicsCompressor(); master.connect(cp); cp.connect(AC.destination);
  const b = noise = AC.createBuffer(1, AC.sampleRate, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; eng = AC.createOscillator(); eng.type = 'sawtooth'; engG = AC.createGain(); engG.gain.value = 0; eng.connect(f); f.connect(engG); engG.connect(master); eng.start();
  sir = AC.createOscillator(); sir.type = 'triangle'; sirG = AC.createGain(); sirG.gain.value = 0; sir.connect(sirG); sirG.connect(master); sir.start();
}
function tone(f, t, d, v, type = 'square', to, lp) { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); if (lp) { const q = AC.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; o.connect(q); q.connect(g); } else o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02); }
function hiss(t, d, v, fr, type = 'lowpass') { if (!AC) return; const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noise; f.type = type; f.frequency.value = fr; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * .5, d + .02); }
const now = () => AC ? AC.currentTime : 0, tune = (l, s = .09, ty = 'triangle') => l.forEach((f, i) => tone(f, now() + i * s, .22, .3, ty));
const sfx = {
  shot: v => { hiss(now(), .18, .7 * v, 1800); tone(160, now(), .12, .4 * v, 'square', 50); }, boom: () => { hiss(now(), .95, 1.2, 500); tone(90, now(), .8, .8, 'sine', 25); }, crash: v => hiss(now(), .25, clamp(v, .1, .8), 1300), thud: () => tone(140, now(), .13, .5, 'sine', 55), swing: () => hiss(now(), .1, .2, 2500, 'highpass'),
  horn: () => { tone(392, now(), .3, .07, 'square'); tone(494, now(), .3, .07, 'square'); }, door: () => { hiss(now(), .07, .4, 700); tone(110, now(), .08, .3, 'sine', 70); }, cash: () => tune([880, 1175], .07), star: () => tune([620, 466, 620], .1, 'square'), go: () => tune([392, 523, 659]), win: () => tune([523, 659, 784, 1047, 1319], .12), fail: () => tune([392, 330, 262, 196], .17)
};
let mt = 0, mstep = 0; const hz = n => 440 * 2 ** ((n - 69) / 12);
const SONG = [ // [bpm, аккорды, рисунок баса, мелодия]
  { b: 100, ch: [[57, 60, 64], [53, 57, 60], [48, 55, 64], [55, 59, 62]], bass: '1..1..1...1.1...', mel: '7.4.2..4..7.9.7.', k: '1...1...1...1...', h: '..1...1...1...11' },
  { b: 128, ch: [[52, 59, 64], [52, 59, 64], [55, 62, 67], [50, 57, 66]], bass: '1.11.11.1.11.1.1', mel: '0..0..3..5..7..5', k: '1...1...1...1...', h: '1.1.1.1.1.1.1.1.' },
  { b: 84, ch: [[50, 57, 65], [46, 53, 62], [55, 58, 62], [57, 61, 64]], bass: '1.....1...1.....', mel: '..9...7.....5.4.', k: '1.....1.........', h: '....1.......1..1' }];
const SC = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15];
function music() {
  if (!AC || AC.state !== 'running') return; const t0 = AC.currentTime; if (!P.car || station > 2 || state === 'menu') { mt = 0; return; } if (mt < t0) { mt = t0 + .05; }
  const s = SONG[station]; while (mt < t0 + .3) {
    const q = mstep % 16, bar = Math.floor(mstep / 16), c = s.ch[bar % 4], L = 15 / s.b; if (s.k[q] === '1') tone(120, mt, .16, .42, 'sine', 42); if (q === 4 || q === 12) hiss(mt, .13, .16, 1500, 'highpass'); if (s.h[q] === '1') hiss(mt, .04, .08, 7000, 'highpass');
    if (s.bass[q] === '1') tone(hz(c[0] - 12), mt, L * 1.7, .2, 'sawtooth', 0, 500); if (q % 8 === (station === 1 ? 2 : 0)) for (const n of c) tone(hz(n), mt, L * 6, .05, 'sawtooth', 0, 1400);
    if (s.mel[q] !== '.' && bar % 8 > 1) tone(hz(s.ch[0][0] + 12 + SC[(+s.mel[q] + bar % 3) % 10]), mt, L * 2.4, .075, station === 1 ? 'square' : 'triangle', 0, 2600); mt += L; mstep++;
  }
}
function sounds() { if (!AC) return; const t = AC.currentTime, on = state === 'play', c = P.car, v = c ? speedOf(c) : 0, g = v % 11 / 11; engG.gain.setTargetAtTime(on && c ? .1 + (inp.gas ? .05 : 0) : 0, t, .06); eng.frequency.setTargetAtTime(c ? 42 + g * 45 + v * 1.6 : 40, t, .05); let d = 99; if (stars()) for (const q of cars) if (q.kind === 'cop' && q.ai) d = Math.min(d, hyp(q.x - P.x, q.z - P.z)); sirG.gain.setTargetAtTime(on && d < 90 ? .09 * (1 - d / 90) : 0, t, .1); sir.frequency.value = 720 + Math.sin(clock * 5) * 230; }

/* ───── Интерфейс ───── */
const show = (e, v) => { if (e.hidden === v) e.hidden = !v; }, txt = (e, v) => { if (e._t !== v) e.textContent = e._t = v; };
let bigT = 0; function big(a, b, t) { const e = $('big'); e.textContent = a; if (b) { const s = document.createElement('small'); s.textContent = b; e.append(s); } bigT = t; show(e, true); }
function toast(a, b) { if (bigT > .6 && !a) { say('', [b]); return; } big(a, b, 1.7); }
$('stars').innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 1l3.4 7 7.6 1-5.600 5.300 1.400 7.700L12 18.300 5.200 22l1.400-7.700L1 9l7.600-1z"/></svg>'.repeat(5);
function ui() { $('hud').className = P.car ? 'car' : 'foot'; $('bGun').textContent = P.gun ? 'Ствол ' + P.ammo : 'Кулаки'; }
const mapW = W + SH * 2 + 120, mapO = SH + 60, mapC = document.createElement('canvas'), MS = 1.6; mapC.width = mapC.height = mapW * MS;
function buildMap() {
  const g = mapC.getContext('2d'); g.scale(MS, MS); g.fillStyle = '#0f8f94'; g.fillRect(0, 0, mapW, mapW); g.translate(mapO, mapO); g.fillStyle = '#f3dca6'; g.fillRect(-SH, -SH, W + SH * 2, W + SH * 2); g.fillStyle = '#a47b52'; g.fillRect(-90, 416, 60, 7); g.fillStyle = '#fff'; g.fillRect(-RW, -RW, W + 14, W + 14);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { g.fillStyle = kinds[i * N + j] === 'park' ? '#7cc56b' : '#7fa3a5'; g.fillRect(i * B + RW, j * B + RW, 50, 50); }
}
const mg = $('map').getContext('2d');
function drawMap() {
  const c = mg, Z = P.car ? .95 : 1.3; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0f8f94'; c.fillRect(0, 0, 236, 236); c.translate(118, 138); c.rotate(PI + camYaw); c.scale(Z, Z); c.translate(-P.x, -P.z); c.drawImage(mapC, -mapO, -mapO, mapW, mapW);
  const t = target(); if (t) { // маршрут по улицам
    c.strokeStyle = '#ff5a3c'; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(P.x, P.z); const nx = v => clamp(Math.round(v / B), 0, N) * B, vert = roadDist(P.x) < roadDist(P.z), tv = roadDist(t.x) < roadDist(t.z);
    if (hyp(t.x - P.x, t.z - P.z) > 30) { if (vert) { const x = nx(P.x); c.lineTo(x, P.z); if (tv) { if (nx(t.x) !== x) { const z = nx(t.z + (P.z > t.z ? 20 : -20)); c.lineTo(x, z); c.lineTo(nx(t.x), z); } } else c.lineTo(x, nx(t.z)); } else { const z = nx(P.z); c.lineTo(P.x, z); if (!tv) { if (nx(t.z) !== z) { const x = nx(t.x + (P.x > t.x ? 20 : -20)); c.lineTo(x, z); c.lineTo(x, nx(t.z)); } } else c.lineTo(nx(t.x), z); } c.lineTo(tv ? nx(t.x) : t.x, tv ? t.z : nx(t.z)); } c.lineTo(t.x, t.z); c.stroke();
  }
  const R = 96 / Z, dot = (o, col, l, r = 6, edge) => { let x = o.x - P.x, z = o.z - P.z; const d = hyp(x, z); if (d > R) { if (!edge) return; x *= R / d; z *= R / d; } c.save(); c.translate(P.x + x, P.z + z); c.rotate(-PI - camYaw); c.scale(1 / Z, 1 / Z); c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, l ? 14 : r, 0, TAU); c.fill(); c.stroke(); if (l) { c.fillStyle = '#fff'; c.font = '800 19px Rubik,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(l, 0, 1); } c.restore(); };
  for (const s of SHOPS) dot(s.p, s.c, s.l, 0, wanted >= 1 && s.l === 'П'); if (stars()) { const f = Math.sin(clock * 9) > 0; for (const q of cars) if (q.kind === 'cop' && q.ai) dot(q, f ? '#ff2a2a' : '#2a6bff', '', 8, true); } for (const p of folk) if (!p.down && p.role === 'gang') dot(p, '#c01f2e', '', 7, true); if (t) dot(t, '#ffb700', mis.on ? '' : '!', 10, true);
  c.setTransform(1, 0, 0, 1, 118, 138); c.rotate(PI + camYaw - P.h - PI); c.rotate(0); c.fillStyle = '#06282d'; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -15); c.lineTo(11, 12); c.lineTo(0, 6); c.lineTo(-11, 12); c.closePath(); c.stroke(); c.fill();
}
let hudT = 0;
function hud(dt) {
  if (bigT > 0 && (bigT -= dt) <= 0) show($('big'), false);
  if (talkT > 0) talkT -= dt; else if (talkQ.length) { const q = talkQ.shift(), e = $('talk'); e.textContent = ''; if (q.who) { const b = document.createElement('b'); b.textContent = q.who; e.append(b); } e.append(q.t); show(e, true); talkT = q.who ? 4.2 : 1.8; } else show($('talk'), false);
  const h = $('hurt').style; if (+h.opacity > 0) h.opacity = Math.max(0, h.opacity - dt * 1.5);
  if ((hudT -= dt) > 0) return; hudT = .06; drawMap(); txt($('cash'), '$' + P.cash.toLocaleString('ru')); const s = stars(); [...$('stars').children].forEach((e, i) => e.classList.toggle('on', i < s)); $('stars').classList.toggle('blink', s > 0 && hidden > 1.5 && Math.sin(clock * 8) > 0);
  txt($('clock'), String(Math.floor(hour)).padStart(2, '0') + ':' + String(Math.floor(hour % 1 * 6) * 10).padStart(2, '0')); $('hp').style.width = clamp(P.hp, 0, 100) + '%'; $('hp').style.background = P.hp < 35 ? '#ff5a3c' : '#5be08a';
  if (P.car) { $('chp').style.width = clamp(P.car.hp, 0, 100) + '%'; txt($('spdv'), String(Math.round(speedOf(P.car) * 3.6))); }
  const can = P.car ? speedOf(P.car) < 9 : !!nearCar(); show($('bAct'), can); txt($('bAct'), P.car ? 'Выйти' : 'Сесть'); show($('bust'), bust > .05 && state === 'play'); $('bustv').style.width = bust * 100 + '%';
  const m = mis.on, st = m && m.steps[mis.st]; let g = st ? (st.mine && P.car !== mis.car ? 'Вернись в <b>«Мурену»</b>' : st.car && !P.car ? 'Сядь в машину. ' + st.s : st.s) + (st.t === 'race' ? ` ${mis.ri}/${st.list.length}` : st.t === 'kill' ? ` ${mis.foes.filter(p => p.down || p.gone).length}/${st.n}` : '') : wanted >= 1 ? 'Скройся от <b>полиции</b>' : `Езжай к метке: <b>${curM().n}</b>`;
  if ($('goalt')._t !== g) { $('goalt').innerHTML = g; $('goalt')._t = g; } show($('timer'), mis.time > 0); if (mis.time > 0) txt($('timer'), Math.floor(mis.time / 60) + ':' + String(Math.floor(mis.time % 60)).padStart(2, '0'));
}

/* ───── Камера ───── */
const cp = new T.Vector3(), ct = new T.Vector3(); let camD = 6;
function camera(dt) {
  if (state === 'title') { const a = clock * .035 + 3.95; cam.position.set(20 + Math.sin(a) * 118, 40 + Math.sin(clock * .1) * 4, 200 + Math.cos(a) * 125); cam.lookAt(45, 12, 205); return; }
  lookT -= dt; const c = P.car; if (c && lookT < 0) { const v = speedOf(c), bk = c.vx * Math.sin(c.h) + c.vz * Math.cos(c.h) < -2, h = v > 4 && !bk ? Math.atan2(c.vx, c.vz) : c.h; camYaw += wrap(lerp(0, wrap(h - camYaw), 1 - Math.exp(-3.4 * dt))); camPitch = lerp(camPitch, .23, 1 - Math.exp(-2 * dt)); }
  const port = innerHeight > innerWidth, v = c ? speedOf(c) : 0, want = c ? (port ? 8.6 : 7.2) + v * .07 : port ? 5.4 : 4.6, ty = P.y + (c ? 1.7 : 1.65);
  const dx = -Math.sin(camYaw) * Math.cos(camPitch), dy = Math.sin(camPitch), dz = -Math.cos(camYaw) * Math.cos(camPitch); let d = want; for (let s = 1; s <= want; s += .4) if (blocked(P.x + dx * s, P.z + dz * s, ty + dy * s)) { d = Math.max(.9, s - .7); break; }
  camD = d < camD ? d : lerp(camD, d, 1 - Math.exp(-4 * dt)); const off = c ? 0 : .45, sx = -Math.cos(camYaw) * off, sz = Math.sin(camYaw) * off;
  shake = Math.max(0, shake - dt * 1.8); const q = shake * .35; cp.set(P.x + dx * camD + sx + rnd(-q, q), Math.max(.5, ty + dy * camD + rnd(-q, q)), P.z + dz * camD + sz + rnd(-q, q)); cam.position.copy(cp); ct.set(P.x + sx - dx * 4, ty - dy * 4 + (port ? -.3 : .1), P.z + sz - dz * 4); cam.lookAt(ct);
  const f = (port ? 74 : 58) + v * .28; if (Math.abs(cam.fov - f) > .3) { cam.fov = f; cam.updateProjectionMatrix(); }
}

/* ───── Управление ───── */
const pad = $('pad'), stick = $('stick'), nub = stick.firstElementChild; let sid = null, lid = null, sx0 = 0, sy0 = 0, lx = 0, ly = 0;
const setStick = (x, y) => { nub.style.transform = `translate(${x * 42}px,${y * 42}px)`; };
pad.addEventListener('pointerdown', e => {
  if (state !== 'play') return; try { pad.setPointerCapture(e.pointerId); } catch (_) { } if (e.pointerType !== 'mouse' && e.clientX < innerWidth * .46 && e.clientY > innerHeight * .3 && sid === null) { sid = e.pointerId; sx0 = e.clientX; sy0 = e.clientY; stick.style.cssText = `left:${sx0 - 62}px;top:${sy0 - 62}px;bottom:auto`; }
  else if (lid === null) { lid = e.pointerId; lx = e.clientX; ly = e.clientY; }
});
pad.addEventListener('pointermove', e => {
  if (e.pointerId === sid) { let x = (e.clientX - sx0) / 52, y = (e.clientY - sy0) / 52; const m = hyp(x, y); if (m > 1) { x /= m; y /= m; } inp.x = x; inp.y = -y; setStick(x, y); }
  else if (e.pointerId === lid) { camYaw -= (e.clientX - lx) * .0062; camPitch = clamp(camPitch + (e.clientY - ly) * .0045, -.12, 1.15); lx = e.clientX; ly = e.clientY; lookT = 1.6; }
});
const up = e => { if (e.pointerId === sid) { sid = null; inp.x = inp.y = 0; setStick(0, 0); stick.style.cssText = ''; } if (e.pointerId === lid) lid = null; }; for (const t of ['pointerup', 'pointercancel']) pad.addEventListener(t, up);
const hold = (id, k) => { const b = $(id), s = v => e => { e.preventDefault(); inp[k] = v; b.classList.toggle('dn', !!v); if (v) try { b.setPointerCapture(e.pointerId); } catch (_) { } }; b.addEventListener('pointerdown', s(1)); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, s(0)); };
hold('bGas', 'gas'); hold('bBrk', 'brk'); hold('bHand', 'hand'); hold('bFire', 'fire');
const tap = (id, f) => $(id).addEventListener('pointerdown', e => { e.preventDefault(); f(); });
const swap = () => { if (!P.gun && !P.ammo) return toast('', 'Нет патронов'); P.gun = !P.gun; ui(); }, radio = () => { station = (station + 1) % 4; mt = 0; mstep = 0; toast('', STN[station]); };
tap('bAct', act); tap('bGun', swap); tap('bRad', radio);
const keys = {}; const readKeys = () => { inp.x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0); inp.y = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0); inp.gas = inp.y > 0 ? 1 : 0; inp.brk = inp.y < 0 ? 1 : 0; inp.hand = inp.fire = keys.Space ? 1 : 0; };
addEventListener('keydown', e => { if (e.repeat || state === 'title') return; if (e.code === 'Escape') return menu(state !== 'menu'); if (state === 'menu') return; keys[e.code] = 1; if (e.code === 'KeyF') act(); if (e.code === 'KeyQ') swap(); if (e.code === 'KeyR' && P.car) radio(); if (/Space|Arrow/.test(e.code)) e.preventDefault(); readKeys(); });
addEventListener('keyup', e => { if (keys[e.code]) { keys[e.code] = 0; readKeys(); } });
const release = () => { for (const k in keys) keys[k] = 0; for (const k in inp) inp[k] = 0; sid = lid = null; setStick(0, 0); stick.style.cssText = ''; document.querySelectorAll('.dn').forEach(b => b.classList.remove('dn')); };
for (const t of ['contextmenu', 'gesturestart', 'dblclick']) addEventListener(t, e => e.preventDefault()); document.addEventListener('touchmove', e => { if (!e.target.closest('.sheet')) e.preventDefault(); }, { passive: false });
let prev = 'play'; function menu(on) { if (on) { if (state === 'title' || state === 'menu') return; prev = state; state = 'menu'; release(); } else if (state === 'menu') { state = prev; audio(); } show($('menu'), on); }
$('pause').onclick = () => menu(true); $('mGo').onclick = () => menu(false);
$('mSnd').onclick = () => { mute = !mute; if (master) master.gain.value = mute ? 0 : .5; $('mSnd').textContent = 'Звук: ' + (mute ? 'выкл' : 'вкл'); };
$('mGfx').onclick = () => { gfx = { 'авто': 'высокая', 'высокая': 'низкая', 'низкая': 'авто' }[gfx]; $('mGfx').textContent = 'Графика: ' + gfx; slowN = 0; setGfx(gfx === 'низкая'); };
$('mFull').onclick = async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch (_) { $('mFull').textContent = 'Экран: недоступно'; } };
let sure = 0; $('mNew').onclick = () => { if (Date.now() - sure > 3000) { sure = Date.now(); $('mNew').textContent = 'Точно? Нажми ещё'; setTimeout(() => $('mNew').textContent = 'Начать заново', 3000); return; } try { localStorage.removeItem('mirage'); } catch (_) { } sure = 0; if (mis.on) failMission('', true); Object.assign(mis, { i: 0, job: null }); P.ammo = 36; P.gun = false; P.cash = 150; jobs = 0; ending.to = { x: HOME.x - 3.4, z: HOME.z }; respawn(); prev = 'play'; state = 'menu'; menu(false); ui(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { menu(true); if (AC) AC.suspend(); } });
$('play').onclick = () => { if (!ready) return; audio(); state = 'play'; show($('title'), false); show($('hud'), true); clock = 0; ui(); say('Дана', ['Телефон разрывается. Дядя Сом ждёт у бирюзовой метки.']); };
const save = () => { try { localStorage.setItem('mirage', JSON.stringify({ i: mis.i, c: P.cash, a: P.ammo, j: jobs })); } catch (_) { } };
try { const s = JSON.parse(localStorage.getItem('mirage')); if (s) { mis.i = clamp(s.i | 0, 0, MIS.length); P.cash = Math.max(0, s.c | 0); P.ammo = Math.max(0, s.a | 0); jobs = s.j | 0; } } catch (_) { }

/* ───── Цикл ───── */
function sim(dt) {
  clock += dt; signals(dt); if (state !== 'title') playerStep(dt);
  for (const c of cars) { if (c === P.car || c.dead) continue; if (c.wreck || !c.ai) { const f = Math.exp(-2.2 * dt); c.vx *= f; c.vz *= f; if (speedOf(c) > .05 || c.y > c.gy + .05 || c.gy === undefined) moveCar(c, dt); } else if (c.kind === 'cop') copAI(c, dt); else trafficAI(c, dt); }
  carCar(); for (const p of folk) folkAI(p, dt); populate(dt);
  if (state !== 'title') { police(dt); missions(dt); if (state === 'over' && (tm -= dt) <= 0) respawn(); }
}
let last = 0, slowN = 0, ready = false;
function frame(t) {
  requestAnimationFrame(frame); const raw = (t - last) / 1000; last = t; if (state === 'menu') { sounds(); return; } const dt = clamp(raw, .001, .05);
  const n = dt > .025 ? 2 : 1; for (let i = 0; i < n; i++) sim(dt / n);
  for (const k in parts) parts[k].count = 0; if (!P.car && state !== 'title') drawPerson(P, dt); for (const p of folk) drawPerson(p, dt); for (const k in parts) { parts[k].instanceMatrix.needsUpdate = parts[k].instanceColor.needsUpdate = true; }
  camera(dt); drawFx(dt); skyUpdate(state === 'title' ? 0 : dt); wheel.rotation.z = clock * .08; sea.material.map.offset.set(clock * .004, Math.sin(clock * .3) * .02); if (state !== 'title') hud(dt); music(); sounds(); renderer.render(scene, cam);
  if (gfx === 'авто' && prMax > 1 && raw < .5) { slowN = raw > .03 ? slowN + 1 : Math.max(0, slowN - .7); if (slowN > 70) setGfx(true); } // слабый телефон: упрощаем картинку
}
setTimeout(() => { buildWorld(); buildMap(); scene.add(sky); setGfx(false); populate(1); ready = true; $('play').textContent = mis.i || jobs ? 'Продолжить' : 'Играть'; requestAnimationFrame(frame); }, 60);
window.mirage = { P, mis, inp, sim, get cars() { return cars; }, get folk() { return folk; }, get wanted() { return wanted; }, get state() { return state; }, crime, enterCar, addCar, target, set hour(h) { hour = h; }, set yaw(y) { camYaw = y; }, info: renderer.info };
}
