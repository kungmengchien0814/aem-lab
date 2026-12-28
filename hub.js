// 首頁的 3D 闖關地圖：12 個六角平台，用一條管子串起來。捲動頁面，主角就沿著管子走。
const LAB = window.LAB, W = LAB.world, D = window.AEM;
if (W.ok) {
const T = W.T, U = LAB.u, P = LAB.props, K = W.kit, S = LAB.store, { $, clamp, lerp } = U, ST = { m: 'metal' }, FL = -Math.PI / 2;
const H = W.hub = { g: new T.Group(), n: 12, on: false }; W.scene.add(H.g); H.g.visible = false;
const GAP = 3.5, RT = .62; let pos = [], cols = 0, curve, U0 = [], inner, segs = 0, pads = [], who, f = 0, want = 0, mode = 'map', look = 0;

/* 每一關的小場景 */
const sc = (o, s, x = 0, y = 0, z = 0, ry = 0) => { const g = new T.Group(); g.add(o); g.scale.setScalar(s); g.position.set(x, y, z); g.rotation.y = ry; return g; };
const mini = [
  () => { const g = new T.Group(); g.add(K(k => { k.box(.5, .95, .3, -.34, 0, 0, '#eef0f3', { c: .04 }); k.box(.72, .36, .5, .42, 0, .05, '#c4c9d1', { c: .04 }); })); g.add(sc(P.emo(1.35), 1, -.34, .62, .15)); const gg = P.person({}).head; gg.children.slice(0, -1).forEach(c => { c.visible = false; }); g.add(sc(gg, 1.5, .42, .13, .02)); return g; },
  () => sc(P.stand({ pc: false }), .4, 0, 0, -.1, -.3),
  () => { const g = new T.Group(), b = P.vessel(.34, .85, { marks: [[.8, '', 1]] }); b.fill(.72, '#cbaef8'); g.add(sc(P.bottle('KOH', '', { cap: '#c9281a' }), .72, -.52, 0, -.12, .2), sc(b, .8, .12, 0, .05), sc(P.bottle('KCl', '', { band: '#e6dafb' }), .72, .64, 0, -.28, -.25)); return g; },
  () => { const b = P.box(), m = P.mea(); m.position.y = .06; b.add(m); b.fill(.7, '#cbaef8'); return sc(b, .8, 0, 0, -.05, .3); },
  () => { const g = new T.Group(); const d = P.dialg(); d.needle(.35); g.add(sc(d, .72, -.25, 0, -.1, .15)); [0, 1, 2].forEach(i => g.add(sc(P.gasket(), .42, .62, i * .05, -.05 + i * .02, i * .2))); return g; },
  () => { const g = new T.Group(); [[P.plate('C'), 0], [P.gasket(), .3], [P.paper(), .42], [P.mea(), .58], [P.felt(), .74], [P.gasket(), .86], [P.plate('A', { back: 1 }), 1.02]].forEach(([o, y]) => { o.position.y = y; g.add(o); }); return sc(g, .78, 0, 0, -.12, .5); },
  () => { const g = new T.Group(), c = P.cell(); g.add(sc(c.g, .8, -.08, 0, -.1, .35)); const w = sc(P.wrench(), .8, .28, .42, .22, -.35); g.add(w); return g; },
  () => { const g = new T.Group(), c = P.cellUp(), m = W.std({ color: '#f4f6fa', roughness: .3 }); g.add(c); const p = c.userData.port, V = a => new T.Vector3(...a); [[p.Alo, [-1.1, .2, .3], [-1.2, .1, 1]], [p.Aup, [-1, 1.4, .3], [-1.3, .8, .9]], [p.Cup, [1, 1.4, .2], [1.3, .7, .8]]].forEach(q => { const t = W.cone(q.map(V), .055, m); t.castShadow = true; g.add(t); }); return sc(g, .68, 0, 0, -.2, -.5); },
  () => { const g = new T.Group(); g.add(sc(P.tank(), .5, -.42, 0, -.25)); const r = P.regulator({ band: 1 }); r.small.needle(.45); r.big.needle(.55); g.add(sc(r, .62, .32, .62, -.1)); g.add(K(k => k.box(.5, .32, .3, 0, 0, 0, '#eef0f3'), .42, 0, -.1)); return g; },
  () => { const g = new T.Group(), t = P.thermo(); t.temp(.8); g.add(sc(P.cellUp(), .62, -.2, 0, -.15, -.6), sc(t, .72, .68, 0, -.1)); const d = K(k => k.lathe([[0, 0], [.1, .05], [.12, .12], [.07, .24], [0, .36]], 0, 0, 0, '#7fd9f2', { smooth: true, seg: 18 })); d.position.set(-.2, .02, .55); g.add(d); return g; },
  () => { const g = new T.Group(), p = P.psu(); p.show('25 A'); g.add(sc(p, .62, -.35, 0, -.15, .2)); const v = P.vessel(.2, 1.15); v.fill(.92, '#7fd9f2'); g.add(sc(v, 1, .58, 0, -.05)); const b = W.dots(26, .085, '#ffffff', g); b.q.forEach(q => { q.x = .58 + U.rnd(-.12, .12); q.z = -.05 + U.rnd(-.1, .1); q.y = U.rnd(.05, 1); q.a = .95; q.v = U.rnd(.4, .8); }); g.userData.up = dt => { b.q.forEach(q => { q.y += q.v * dt; if (q.y > 1.02) q.y = .05; }); b.up(); }; return g; },
  () => { const b = P.box(), m = P.mea(); m.position.y = .06; b.add(m); b.fill(.7, '#cbaef8'); b.add(K(k => k.box(1.96, .05, 1.76, 0, .62, 0, '#7f9bff', { c: .02 }))); P.tx(b, '1 M KCl', .26, 0, .68, .1, { r: [FL], bg: '#ffffff' }); return sc(b, .78, 0, 0, -.05, -.3); },
];

function layout() {
  const [w, h] = W.size(), a = w / h, c = a < .95 ? 2 : a < 1.5 ? 3 : 4; if (c === cols) return false; cols = c; pos = []; const rows = Math.ceil(12 / c);
  for (let i = 0; i < 12; i++) { const r = Math.floor(i / c), q = i % c, x = ((r % 2 ? c - 1 - q : q) - (c - 1) / 2) * GAP; pos.push([x, r * GAP]); }
  H.rows = rows; const pts = [], v = (x, z) => new T.Vector3(x, .17, z + RT); pts.push(v(pos[0][0] - 1.9, pos[0][1])); pos.forEach(([x, z], i) => { pts.push(v(x, z)); if (i < 11 && (i + 1) % c === 0) pts.push(v(x + Math.sign(x) * 1.15, z + GAP * .5)); }); const l = pos[11]; pts.push(v(l[0] + (rows % 2 ? 1.9 : -1.9), l[1]));
  curve = new T.CatmullRomCurve3(pts, false, 'catmullrom', .45); const N = 900; U0 = pos.map(([x, z]) => { let b = 0, bd = 1e9; for (let i = 0; i <= N; i++) { const p = curve.getPointAt(i / N), d = Math.hypot(p.x - x, p.z - z - RT); if (d < bd) { bd = d; b = i / N; } } return b; }); return true;
}
function build() {
  while (H.g.children.length) { const c = H.g.children[0]; H.g.remove(c); W.free(c); } pads = [];
  // 只接陰影的地板，顏色就是網頁底色
  const fl = new T.Mesh(new T.PlaneGeometry(80, 80), new T.ShadowMaterial({ opacity: .26 })); fl.rotation.x = FL; fl.position.set(0, -.01, H.rows * GAP / 2); fl.receiveShadow = true; H.g.add(fl);
  const c = W.C, zE = (H.rows - 1) * GAP; // 同色系的實驗室背景：櫃子、鋼瓶、層架
  K(k => { const X = (cols - 1) * GAP / 2 + 3.3, cab = (x, z, w, h, d, ry) => k.at(x, 0, z, ry, k => { k.box(w, h, d, 0, 0, 0, c.wall, { m: 'ghost', c: .04 }); k.box(w * .46, h * .8, .03, -w * .24, h * .1, d / 2, c.wall2, { m: 'ghost' }); k.box(w * .46, h * .8, .03, w * .24, h * .1, d / 2, c.wall2, { m: 'ghost' }); }), jar = (x, y, z, r, h) => k.lathe([[0, 0], [r, 0], [r, h * .68], [r * .45, h * .82], [r * .45, h], [0, h]], x, y, z, c.wall, { m: 'ghost', seg: 14 });
    for (let x = -X; x <= X + .1; x += 3.1) { cab(x, -3.4, 2.8, 1.5, 1.2, 0); jar(x - .7, 1.5, -3.4, .26, .8); jar(x, 1.5, -3.3, .2, .6); jar(x + .75, 1.5, -3.5, .3, 1); } for (let z = .5; z < zE + 3; z += 4.4) { cab(-X - .6, z, 2.6, 1.5, 1.2, Math.PI / 2); jar(-X - .7, 1.5, z - .5, .24, .8); jar(-X - .5, 1.5, z + .4, .3, .6); k.lathe([[0, 0], [.36, 0], [.36, 1.9], [.28, 2.2], [.1, 2.35], [.1, 2.6], [0, 2.6]], X + .5, 0, z + 1, c.wall, { m: 'ghost', seg: 20 }); k.lathe([[0, 0], [.36, 0], [.36, 1.9], [.28, 2.2], [.1, 2.35], [.1, 2.6], [0, 2.6]], X + 1.3, 0, z + 1.2, c.wall, { m: 'ghost', seg: 20 }); } }, 0, 0, 0, H.g);
  segs = Math.round(curve.getLength() * 10); const outer = new T.Mesh(new T.TubeGeometry(curve, segs, .19, 14), new T.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .34, roughness: .08, envMapIntensity: 1.5, depthWrite: false })); outer.renderOrder = 4; inner = new T.Mesh(new T.TubeGeometry(curve, segs, .13, 12), W.std({ color: '#7fd9f2', emissive: '#2f8fb3', emissiveIntensity: .35, roughness: .2 })); inner.castShadow = true; H.g.add(inner, outer);
  H.bub = W.dots(26, .15, '#ffffff', H.g); H.bub.q.forEach(q => { q.u = Math.random(); q.v = U.rnd(.012, .024); q.o = [U.rnd(-.06, .06), U.rnd(-.02, .08), U.rnd(-.06, .06)]; });
  const hex = (r, h, col, m) => { const g = new T.Mesh(new T.CylinderGeometry(r, r * 1.03, h, 6), W.std({ color: col, roughness: .38, metalness: m || 0 })); g.castShadow = g.receiveShadow = true; g.position.y = h / 2; return g; };
  LAB.toc.forEach(([id, t], i) => { const g = new T.Group(); g.position.set(pos[i][0], 0, pos[i][1]); const rim = hex(1.36, .24, '#c4c9d1', .55), top = hex(1.22, .34, '#e4e7ed'); g.add(rim, top); const m = mini[i](); m.position.y += .34; m.position.z -= .3; g.add(m); const n = W.text(String(i), .3, { c: '#ffffff' }); n._t = String(i); n.position.set(0, .13, 1.225); g.add(n); const hit = new T.Mesh(new T.CylinderGeometry(1.4, 1.4, 1.7, 8), new T.MeshBasicMaterial()); hit.position.y = .85; hit.visible = true; hit.material.visible = false; g.add(hit); H.g.add(g); pads.push({ g, rim, m, hit, id, t, i }); });
  who = P.person(); H.who = who; who.g.scale.setScalar(.8); H.g.add(who.g); H.pads = pads; paint();
}
function paint() { const nx = H.next(); pads.forEach((p, i) => { const s = S.done(p.id); p.rim.material.color.set(s ? '#e3b23c' : i === nx ? '#ff4b26' : '#c4c9d1'); p.rim.material.metalness = i === nx && !s ? .1 : .55; }); let u = 0; while (u < 12 && S.done(LAB.toc[u][0])) u++; H.fill = u >= 12 ? 1 : U0[u] || 0; W.dirty(); }
H.next = () => { const i = LAB.toc.findIndex(([id]) => !S.done(id) && LAB.levels.some(l => l.id === id)); return i < 0 ? 11 : i; };
H.ready = () => { if (layout() || !pads.length) build(); };

const boom = at => LAB.Game.prototype.boom.call({ S: H.g }, at, 90);
/* 地圖模式：跟著捲動走 */
let fillNow = 0; const tags = [];
const tagHTML = i => { const [id, t] = LAB.toc[i]; return `<b>${i}</b>${t}${S.done(id) ? '<i>✓</i>' : ''}`; };
H.map = () => {
  mode = 'map'; W.items.clear(); W.zones.clear(); document.querySelectorAll('.tags3>*').forEach(e => e.remove()); W.busy = () => false; const wrap = $('#map3'), st = $('.stick', wrap); W.mount(st, 'pan-y'); H.ready(); H.g.visible = H.on = true; paint(); W.orbit(26);
  wrap.style.height = cols === 2 ? `calc(${11 * 26}vh + 100vh)` : ''; wrap.classList.toggle('flat', cols !== 2);
  pads.forEach((p, i) => { const go = () => { LAB.snd.click(); if (LAB.levels.some(l => l.id === p.id)) location.hash = p.id; }; W.items.add({ obj: p.g, hit: p.hit, off: false, tap: go }); W.tag({ t: tagHTML(i), obj: p.g, off: [0, cols === 2 ? 2.05 : 2.1, -.3], cls: 'pin' + (i === H.next() ? ' next' : S.done(p.id) ? ' done' : ''), on: go }); });
  scroll(); f = want; frame(0); W.look(shot(), 0);
};
const at = i => { const a = Math.floor(clamp(i, 0, 11)), b = Math.min(11, a + 1), k = clamp(i, 0, 11) - a; return [lerp(U0[a], U0[b], k), lerp(pos[a][0], pos[b][0], k), lerp(pos[a][1], pos[b][1], k)]; };
const shot = () => { if (cols === 2) { const [, x, z] = at(f); return { at: [x * .16, .5, z + 1.15], az: 0, el: 41, w: 7.3, h: 8 }; } const low = W.size()[1] < 600; return { at: [0, .1, (H.rows - 1) * GAP / 2 + (low ? -.35 : .75)], az: 0, el: 43, w: (cols - 1) * GAP + 5, h: (H.rows - 1) * GAP * .82 + 6 }; };
const scroll = () => { const wrap = $('#map3'); if (!wrap || cols !== 2) { return; } const r = wrap.getBoundingClientRect(), L = r.height - innerHeight; want = clamp(-r.top / Math.max(1, L)) * 11; };
addEventListener('scroll', () => { if (mode === 'map' && H.on) { scroll(); W.dirty(); } }, { passive: true });
H.goto = (i, smooth) => { if (cols !== 2) { want = i; return; } const wrap = $('#map3'), top = wrap.getBoundingClientRect().top + scrollY, L = wrap.offsetHeight - innerHeight; scrollTo({ top: top + L * i / 11, behavior: smooth && !U.calm() ? 'smooth' : 'auto' }); };
let card = -1; const focus = () => { const i = Math.round(f); if (i === card) return; card = i; if (H.onfocus) H.onfocus(i); }; H.refocus = () => { card = -1; };
function frame(dt) {
  if (!H.on) return; const pv = f; if (mode === 'map') { const d = want - f; f += Math.sign(d) * Math.min(Math.abs(d), Math.max(Math.abs(d) * 5, 1.4) * dt); if (Math.abs(want - f) < .004) f = want; }
  const [u] = at(f), p = curve.getPointAt(clamp(u)), mv = Math.abs(f - pv) / Math.max(dt, 1e-3); if (mode === 'map') { who.mode = mv > .15 ? 'walk' : 'idle'; if (mv > .15) { const q = curve.getPointAt(clamp(u + Math.sign(f - pv) * .004)), a = Math.atan2(q.x - p.x, q.z - p.z); let e = a - who.g.rotation.y; while (e > Math.PI) e -= Math.PI * 2; while (e < -Math.PI) e += Math.PI * 2; who.g.rotation.y += e * Math.min(1, dt * 10); } else who.g.rotation.y += (0 - who.g.rotation.y) * Math.min(1, dt * 5); W.look && cols === 2 && W.setwant(shot()); focus(); }
  who.g.position.set(p.x - (mode === 'pad' ? .82 : 0), .34, p.z + (mode === 'pad' ? .08 : 0)); who.up(dt); W.light([p.x, 0, p.z - .4], cols === 2 ? 5.2 : 8.5);
  fillNow += (H.fill - fillNow) * Math.min(1, dt * 1.6); inner.geometry.setDrawRange(0, Math.max(0, Math.round(segs * fillNow)) * 12 * 6); H.bub.q.forEach(b => { b.u += b.v * dt; if (b.u > Math.max(.001, fillNow)) b.u = 0; const c = curve.getPointAt(clamp(b.u)); b.x = c.x + b.o[0]; b.y = c.y + b.o[1]; b.z = c.z + b.o[2]; b.a = fillNow > .01 && b.u < fillNow ? .95 : 0; }); H.bub.up(); pads.forEach(q => { if (q.m.userData.up) q.m.userData.up(dt); });
}
W.fs.add(frame); W.setwant = v => { const q = W.view(); if (q) { q.at.set(...v.at); q.az = v.az; q.el = v.el; q.w = v.w; q.h = v.h; } };
H.focusOn = i => { want = i; };

/* 說明頁、結束頁：鏡頭停在那一關的平台 */
H.pad = (el, i, st) => { mode = 'pad'; W.items.clear(); W.zones.clear(); document.querySelectorAll('.tags3>*').forEach(e => e.remove()); W.busy = () => false; W.mount(el, 'pan-y'); H.ready(); H.g.visible = H.on = true; f = want = i; paint(); W.orbit(60); who.mode = st === undefined ? 'idle' : st ? 'cheer' : 'oops'; who.g.rotation.y = .32; const [x, z] = pos[i]; W.look({ at: [x, .95, z + .1], az: 26, el: 26, w: 3.7, h: 3.7 }, 0); W.look({ at: [x, .8, z + .1], az: 14, el: 24, w: 3, h: 2.75 }, 1);
  if (st) boom([x + .2, 1.6, z]); };
H.off = () => { H.on = false; H.g.visible = false; };
let tm; new ResizeObserver(() => { clearTimeout(tm); tm = setTimeout(() => { if (H.on && mode === 'map' && layout()) { build(); H.map(); } }, 150); }).observe(document.documentElement);
}
