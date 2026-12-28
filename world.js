// 3D 世界：渲染器、鏡頭、燈光、點選、拖放、標籤。關卡用 g.set3 / g.look / g.grab / g.tap3 / g.zone3 等方法操作它。
// 單位：關卡裡 0.14 ＝ 實物 1 公分。原點在桌面中央，y 往上，+z 朝玩家。
import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { Kit } from './kit.js?v=20261228';

const T = THREE, LAB = window.LAB, U = LAB.u, V3 = T.Vector3, rad = d => d * Math.PI / 180, { clamp, lerp } = U;
const W = LAB.world = { T, Kit, ok: false };
let R; try { R = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); W.ok = true; } catch (e) { console.warn('no webgl', e); }

if (W.ok) {
  const cv = R.domElement; cv.id = 'gl'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', '3D 場景'); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  const scene = W.scene = new T.Scene(), cam = W.cam = new T.PerspectiveCamera(28, 1, .1, 120), tags = W.tags = U.mk('div', 'tags3');
  scene.environment = (() => { const g = new T.PMREMGenerator(R), t = g.fromScene(new RoomEnvironment(R), .04).texture; g.dispose(); return t; })();
  const hemi = new T.HemisphereLight('#f4f6ff', '#8f99bd', .8), sun = new T.DirectionalLight('#fff3df', 1.7), fill = new T.DirectionalLight('#a9c0ff', .5); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.radius = 4; sun.shadow.normalBias = .02; sun.shadow.bias = -.0005; fill.position.set(6, 5, -5); scene.add(hemi, sun, sun.target, fill); W.sun = sun; W.hemi = hemi;
  const mats = W.mats = {
    paint: new T.MeshStandardMaterial({ vertexColors: true, roughness: .55, envMapIntensity: .34 }), metal: new T.MeshStandardMaterial({ vertexColors: true, roughness: .32, metalness: .8, envMapIntensity: 1.15 }),
    ghost: new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: .2 }),
    glass: new T.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: .3, roughness: .06, metalness: 0, envMapIntensity: 1.3, depthWrite: false, side: T.DoubleSide }),
  };
  W.std = o => new T.MeshStandardMaterial({ roughness: .5, envMapIntensity: .6, ...o });
  W.liquid = c => new T.MeshStandardMaterial({ color: c, transparent: true, opacity: .72, roughness: .12, envMapIntensity: .9, depthWrite: false });
  const css = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim();
  W.C = {}; W.theme = () => { const bg = css('--blue'); scene.background = new T.Color(bg); const d = new T.Color(bg), dark = d.r + d.g + d.b < .35; W.dark = dark; hemi.intensity = dark ? .5 : .62; sun.intensity = dark ? 1.05 : 1.4; W.C = { bench: dark ? '#596178' : '#b4bac8', bg, wall: dark ? '#1f367f' : '#2f55d3', wall2: dark ? '#122258' : '#1c3aa6', ink: '#11182f' }; dirty(); };

  /* ---------- 掛到哪個容器、大小 ---------- */
  let host = null, w = 1, h = 1, dpr = Math.min(devicePixelRatio || 1, 2), shadowDirty = true, quiet = 0; const dirty = W.dirty = () => { shadowDirty = true; quiet = 0; };
  const ro = new ResizeObserver(() => size()); const size = () => { if (!host) return; w = Math.max(1, host.clientWidth); h = Math.max(1, host.clientHeight); R.setPixelRatio(dpr); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty(); };
  W.mount = (el, touch = 'none') => { if (host) ro.unobserve(host); host = el; el.prepend(cv, tags); cv.style.touchAction = touch; ro.observe(el); size(); W.theme(); };
  W.size = () => [w, h];

  /* ---------- 鏡頭：{ at, az, el, w, h }，w、h 是一定要看得到的範圍 ---------- */
  const cur = { at: new V3(0, .5, 0), az: 20, el: 30, dist: 9 }, orb = { az: 0, el: 0, taz: 0, tel: 0, lim: 34 }; let want = null, mv = null;
  const fit = v => { const t = Math.tan(rad(cam.fov / 2)); return Math.max((v.h || 3) / (2 * t), (v.w || 3) / (2 * t * cam.aspect)) + (v.near || 0); };
  W.look = (v, s = .9) => { want = { az: 0, el: 30, ...v, at: v.at instanceof V3 ? v.at : new V3(...(v.at || [0, .4, 0])) }; orb.taz = orb.tel = 0; quiet = 0; if (!s) { cur.at.copy(want.at); cur.az = want.az; cur.el = want.el; cur.dist = fit(want); mv = null; return Promise.resolve(); } if (U.calm()) s = Math.min(s, .25); return new Promise(r => { mv = { t: 0, s, at: cur.at.clone(), az: cur.az, el: cur.el, dist: cur.dist, r }; }); };
  W.view = () => want; W.orbit = n => { orb.lim = n; };
  function camera(dt) {
    if (mv) { mv.t = Math.min(1, mv.t + dt / mv.s); const k = U.ease(mv.t); cur.at.lerpVectors(mv.at, want.at, k); cur.az = lerp(mv.az, want.az, k); cur.el = lerp(mv.el, want.el, k); cur.dist = lerp(mv.dist, fit(want), k); if (mv.t >= 1) { const r = mv.r; mv = null; r(); } } else if (want) { const k = Math.min(1, dt * 8); cur.at.lerp(want.at, k); cur.az += (want.az - cur.az) * k; cur.el += (want.el - cur.el) * k; cur.dist += (fit(want) - cur.dist) * k; }
    orb.az += (orb.taz - orb.az) * Math.min(1, dt * 9); orb.el += (orb.tel - orb.el) * Math.min(1, dt * 9);
    const a = rad(cur.az + orb.az), e = rad(clamp(cur.el + orb.el, 4, 89.4)); cam.position.set(cur.at.x + Math.sin(a) * Math.cos(e) * cur.dist, cur.at.y + Math.sin(e) * cur.dist, cur.at.z + Math.cos(a) * Math.cos(e) * cur.dist); cam.up.set(0, 1, 0); if (e > rad(80)) cam.up.set(-Math.sin(a), .02, -Math.cos(a)); cam.lookAt(cur.at);
  }
  // 陰影範圍跟著鏡頭目標
  W.light = (at, r = 3, k = 1) => { sun.target.position.set(...at); sun.position.set(at[0] - r * 1.1 * k, at[1] + r * 2.4, at[2] + r * 1.5 * k); const c = sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: .1, far: r * 6 }); c.updateProjectionMatrix(); dirty(); };

  /* ---------- 標籤：貼在 3D 位置上的 HTML ---------- */
  const tl = new Set(), tv = new V3();
  W.tag = (o) => { const e = U.mk(o.on ? 'button' : 'span', 'tag3 ' + (o.cls || ''), o.t); if (o.on) e.onclick = ev => { ev.stopPropagation(); o.on(ev); }; tags.append(e); const t = { e, o, hide: false, set(s) { if (e.innerHTML !== s) e.innerHTML = s; }, remove() { tl.delete(t); e.remove(); } }; tl.add(t); return t; };
  const place = () => tl.forEach(t => { const o = t.o; if (o.obj) { o.obj.updateWorldMatrix(true, false); tv.setFromMatrixPosition(o.obj.matrixWorld); } else tv.copy(o.at); if (o.off) tv.add(tv2.set(...o.off)); tv.project(cam); const off = t.hide || (o.obj && !vis(o.obj)) || tv.z > 1 || Math.abs(tv.x) > 1.25 || Math.abs(tv.y) > 1.25; t.e.style.visibility = off ? 'hidden' : ''; if (!off) { let x = (tv.x * .5 + .5) * w; const y = (-tv.y * .5 + .5) * h; if (o.keep !== false) { const q = (t.e.offsetWidth || 0) / 2 + 4; x = clamp(x, q, Math.max(q, w - q)); } t.e.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; } }), tv2 = new V3(), vis = n => { for (; n; n = n.parent) if (!n.visible) return false; return true; };
  W.proj = v => { tv.copy(v).project(cam); return [(tv.x * .5 + .5) * w, (-tv.y * .5 + .5) * h, tv.z]; };

  /* ---------- 點選與拖放 ---------- */
  const items = W.items = new Set(), zones = W.zones = new Map(), ray = new T.Raycaster(), nd = new T.Vector2(), pl = new T.Plane(), hitP = new V3(), box = new T.Box3(); let act = null;
  const setRay = (x, y) => { nd.set(x / w * 2 - 1, -(y / h) * 2 + 1); ray.setFromCamera(nd, cam); };
  const rect = o => { box.setFromObject(o); let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < 8; i++) { const [x, y] = W.proj(tv2.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z)); a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); } return [a, b, c, d]; };
  const pick = (x, y) => { const cr = cv.getBoundingClientRect(); for (const it of items) { if (it.off || !it.tag || it.tag.sr || it.tag.hide || it.tag.e.style.visibility === 'hidden') continue; const r = it.tag.e.getBoundingClientRect(), a = x + cr.left, b = y + cr.top; if (r.width && a > r.left - 5 && a < r.right + 5 && b > r.top - 6 && b < r.bottom + 6) return it; } setRay(x, y); let best = null, bd = 1e9; for (const it of items) { if (it.off || !vis(it.obj)) continue; const q = ray.intersectObject(it.hit || it.obj, true)[0]; if (q && q.distance < bd) { bd = q.distance; best = it; } } if (best) return best; bd = 1e9; for (const it of items) { if (it.off || !vis(it.obj)) continue; const [a, b, c, d] = rect(it.hit || it.obj), m = it.pad || 16; if (x > a - m && x < b + m && y > c - m && y < d + m) { const q = Math.hypot(x - (a + b) / 2, y - (c + d) / 2); if (q < bd) { bd = q; best = it; } } } return best; };
  const near = (x, y, it) => { let b = null, bd = 1e9; zones.forEach(z => { if (z.off || (it.zones && !it.zones.includes(z.id))) return; const [a, c] = W.proj(z.pos), d = Math.hypot(a - x, c - y); if (d < (z.px || 74) && d < bd) { bd = d; b = z; } }); return b; };
  const xy = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  W.busy = () => false;
  cv.addEventListener('pointerdown', e => {
    if (act || !e.isPrimary) return; quiet = 0; const [x, y] = xy(e), it = W.busy() ? null : pick(x, y); try { cv.setPointerCapture(e.pointerId); } catch (q) {}
    if (it && it.drag) { act = { k: 'drag', it, x, y, lift: e.pointerType === 'touch' ? 34 : 0, moved: false }; it.start && it.start(); } else if (it && it.press) { act = { k: 'press', it }; it.press(); } else act = { k: it ? 'tap' : 'orb', it, x, y, az: orb.taz, el: orb.tel, moved: false };
  });
  cv.addEventListener('pointermove', e => {
    if (!act) { if (e.pointerType === 'mouse') { const [x, y] = xy(e), it = W.busy() ? null : pick(x, y); cv.style.cursor = it ? it.drag ? 'grab' : 'pointer' : 'default'; } return; } quiet = 0; const [x, y] = xy(e);
    if (act.k === 'drag') { if (!act.moved && Math.hypot(x - act.x, y - act.y) < 6) return; const it = act.it; if (!act.moved) { act.moved = true; LAB.snd.tick(); it.lifted = true; const p = it.obj.position; if (it.face) pl.setFromNormalAndCoplanarPoint(cam.getWorldDirection(tv).negate(), it.at ? tv2.set(...it.at) : p); else pl.set(tv.set(0, 1, 0), -(it.y === undefined ? p.y + .3 : it.y)); } setRay(x, y - act.lift); if (ray.ray.intersectPlane(pl, hitP)) { if (it.limit) it.limit(hitP); it.goal = (it.goal || new V3()).copy(hitP); } const z = it.free ? null : near(x, y - act.lift, it); zones.forEach(q => { q.over = q === z; }); if (it.move) it.move(hitP); }
    else if (act.k === 'orb' || act.k === 'tap') { const dx = x - act.x, dy = y - act.y; if (Math.hypot(dx, dy) > 9) { act.moved = true; act.k = 'orb'; } if (act.k === 'orb' && act.moved) { orb.taz = clamp(act.az - dx * .32, -orb.lim, orb.lim); orb.tel = clamp(act.el + dy * .22, -16, 26); } }
  });
  const up = e => {
    if (!act) return; const a = act; act = null; const [x, y] = xy(e);
    if (a.k === 'press') a.it.release && a.it.release(); else if (a.k === 'tap' && !a.moved && e.type === 'pointerup') { a.it.tap && a.it.tap(); } else if (a.k === 'drag') { const it = a.it; it.lifted = false; zones.forEach(q => { q.over = false; }); if (!a.moved) { if (e.type === 'pointerup' && it.tapped) it.tapped(); return; } if (it.free) { it.drop && it.drop(null); return; } const z = near(x, y - a.lift, it); z ? it.drop(z.id) : it.back(); }
  }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());

  /* ---------- 每一格 ---------- */
  const fs = W.fs = new Set(); let last = 0, slow = 0, vsb = true; W.time = 0;
  const io = new IntersectionObserver(q => { vsb = q[0].isIntersecting; }); io.observe(cv);
  const frame = now => {
    requestAnimationFrame(frame); if (!host || !host.isConnected || !vsb || document.hidden) { last = now; return; } if (quiet > 8 && now - last < 45) return;
    const raw = (now - last) / 1000, dt = Math.min(.05, raw); last = now; quiet += dt; W.time += dt; fs.forEach(f => f(dt)); items.forEach(it => { if (it.lifted && it.goal) { it.obj.position.lerp(it.goal, Math.min(1, dt * 22)); shadowDirty = true; } });
    zones.forEach(z => { if (!z.mesh) return; z.mesh.visible = !z.off; const s = z.over ? 1.14 : 1 + Math.sin(W.time * 5) * .04; z.mesh.scale.setScalar(s); z.mesh.children.forEach(c => { c.material.opacity = (z.over ? 1 : .75) * (c.userData.a || 1); }); });
    camera(dt); if (shadowDirty) { R.shadowMap.needsUpdate = true; shadowDirty = false; } R.render(scene, cam); place();
    if (raw > .028 && raw < .3) { if (++slow > 45 && dpr > 1) { dpr = Math.max(1, dpr - .35); slow = 0; size(); } } else slow = Math.max(0, slow - 1);
  }; requestAnimationFrame(frame);
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => W.theme()); new MutationObserver(() => W.theme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', dirty);

  /* ---------- 零件小工具 ---------- */
  W.kit = (fn, x = 0, y = 0, z = 0, to) => { const k = new Kit(true); fn(k); const g = k.build(mats, 9); if (mats.ghost) g.traverse(m => { if (m.isMesh && m.material === mats.ghost) { m.castShadow = false; m.receiveShadow = true; } }); g.position.set(x, y, z); if (to) to.add(g); return g; };
  W.mesh = (geo, mat, x = 0, y = 0, z = 0, to) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = !mat.transparent; m.receiveShadow = !mat.transparent; if (to) to.add(m); return m; };
  const fam = '"WDXL Lubrifont TC","PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif';
  W.canvas = (cw, ch, draw) => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const s = { c, x, t, draw(f) { x.clearRect(0, 0, cw, ch); f(x, cw, ch); t.needsUpdate = true; } }; if (draw) s.draw(draw); return s; };
  // 文字貼片，h 是字牌高度；回傳 mesh，mesh.set(字) 可以改
  W.text = (s, sz, o = {}) => { const px = 72, pad = o.pad === undefined ? 14 : o.pad, m = document.createElement('canvas').getContext('2d'); m.font = `${o.wt || 400} ${px}px ${o.f || fam}`; const cw = Math.ceil(o.cw || m.measureText(s).width + pad * 2), c = W.canvas(cw, 96), mat = new T.MeshBasicMaterial({ map: c.t, transparent: !o.bg, side: o.two ? T.DoubleSide : T.FrontSide, polygonOffset: true, polygonOffsetFactor: -2 }), q = new T.Mesh(new T.PlaneGeometry(sz * cw / 96, sz), mat); q.set = t => c.draw(x => { if (o.bg) { x.fillStyle = o.bg; x.fillRect(0, 0, cw, 96); } x.font = m.font; x.fillStyle = o.c || '#11182f'; x.textBaseline = 'middle'; x.textAlign = o.al || 'center'; x.fillText(t, o.al === 'right' ? cw - pad : cw / 2, 51); }); q.set(s); q.castShadow = false; return q; };
  document.fonts && document.fonts.load && document.fonts.load('72px "WDXL Lubrifont TC"', '實驗室0123').then(() => { scene.traverse(n => { if (n.set && n.isMesh && n._t) n.set(n._t); }); dirty(); });
  W.free = o => o.traverse(n => { if (n.geometry) n.geometry.dispose(); if (n.material && !Object.values(mats).includes(n.material)) [].concat(n.material).forEach(m => { if (m.map && m.map.isCanvasTexture && !m.userData.keep && m.map !== spr && m.map !== bub) m.map.dispose(); if (!m.userData.keep) m.dispose(); }); });
  W.cone = (pts, r, mat, o = {}) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => p instanceof V3 ? p : new V3(...p)), false, 'catmullrom', o.t === undefined ? .5 : o.t), o.n || 48, r, o.seg || 10, false), mat);
  // 兩端會動的線：set(起點, 終點, 下垂或中間點)
  W.wire = (to, color, r = .03, o = {}) => { const m = new T.Mesh(new T.BufferGeometry(), o.mat || W.std({ color, roughness: .45 })); m.castShadow = true; to.add(m); let key = ''; m.set = (...p) => { const v = p.map(q => q instanceof V3 ? q : new V3(...q)), k = v.map(q => q.toArray().map(n => n.toFixed(3)).join()).join('|'); if (k === key) return; key = k; m.geometry.dispose(); m.curve = new T.CatmullRomCurve3(v, false, 'catmullrom', o.t === undefined ? .5 : o.t); m.geometry = new T.TubeGeometry(m.curve, o.n || 28, r, o.seg || 8, false); dirty(); }; return m; };
  // 點狀粒子（氣泡、粉末、紙花）
  let spr, bub; W.dots = (n, size, color, to, o = {}) => { if (o.bubble && !bub) bub = W.canvas(64, 64, x => { x.beginPath(); x.arc(32, 32, 26, 0, 7); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = 8; x.strokeStyle = '#1d5fa8'; x.stroke(); x.beginPath(); x.arc(24, 23, 5, 0, 7); x.fillStyle = '#bfe3f7'; x.fill(); }).t; if (!spr) { spr = W.canvas(64, 64, x => { const g = x.createRadialGradient(28, 26, 2, 32, 32, 30); g.addColorStop(0, '#fff'); g.addColorStop(.7, 'rgba(255,255,255,.92)'); g.addColorStop(.86, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }).t; } const geo = new T.BufferGeometry(), p = new Float32Array(n * 3).fill(-99), c = new Float32Array(n * 4); geo.setAttribute('position', new T.BufferAttribute(p, 3)); geo.setAttribute('color', new T.BufferAttribute(c, 4)); const mat = new T.PointsMaterial({ size, map: o.bubble ? bub : spr, vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true }); mat.userData.keep = false; const m = new T.Points(geo, mat); m.frustumCulled = false; m.renderOrder = 5; to.add(m); const k = new T.Color(color), q = Array.from({ length: n }, () => ({ x: 0, y: -99, z: 0, a: 0, vx: 0, vy: 0, vz: 0, t: 0 })); return { m, q, up() { q.forEach((d, i) => { p[i * 3] = d.x; p[i * 3 + 1] = d.y; p[i * 3 + 2] = d.z; const cc = d.c || k; c[i * 4] = cc.r; c[i * 4 + 1] = cc.g; c[i * 4 + 2] = cc.b; c[i * 4 + 3] = d.a; }); geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; } }; };

  /* ---------- 給關卡用的方法 ---------- */
  Object.assign(LAB.Game.prototype, {
    // 新場景：清掉舊的，放好桌面和背景，擺好鏡頭
    set3(v, o = {}) {
      this.clear3(); const S = this.S = new T.Group(); scene.add(S); W.busy = () => this.busy || !this.alive; this.stage.dataset.bg = 'gl'; W.mount(this.stage, 'none'); W.orbit(o.orbit === undefined ? 34 : o.orbit); W.light(o.lat || [0, 0, 0], o.lr || 3); if (o.room !== false) LAB.props.room(S, o); this.who = null; if (o.who !== false && LAB.props.person) { const q = LAB.props.person(), [x, y, z, k] = o.who || [1.25, -1, -2.75, 1.25]; q.g.position.set(x, y, z); q.g.scale.setScalar(k); q.g.rotation.y = -x * .16; S.add(q.g); this.who = q; if (this._wu) this._wu(); this._wu = this.loop(dt => { if (this.who) this.who.up(dt / LAB.speed); }); } if (v) { W.look({ ...v, w: (v.w || 3) * 1.25, h: (v.h || 3) * 1.25, el: (v.el || 30) + 8 }, 0); W.look(v, .8); } return S;
    },
    clear3() { tags.classList.remove('mute'); this._ar = null; items.clear(); zones.clear(); tl.forEach(t => { t.e.remove(); }); tl.clear(); if (this.S) { scene.remove(this.S); W.free(this.S); this.S = null; } this.sel3 = null; },
    look(v, s) { return W.look(v, s); },
    mood(m, s = 1.2) { const q = this.who; if (!q) return; q.mode = m; clearTimeout(this._md); this._md = setTimeout(() => { q.mode = 'idle'; }, s * 1000); },
    k3(fn, x, y, z, to) { return W.kit(fn, x, y, z, to || this.S); },
    m3(geo, mat, x, y, z, to) { return W.mesh(geo, mat, x, y, z, to || this.S); },
    t3(s, h, x, y, z, o = {}) { const m = W.text(s, h, o); m._t = s; m.position.set(x, y, z); if (o.r) m.rotation.set(...o.r); (o.to || this.S).add(m); return m; },
    tag3(t, at, o = {}) { return W.tag({ t, ...(at && at.isObject3D ? { obj: at } : { at: at instanceof V3 ? at : new V3(...at) }), ...o }); },
    fly(o, to, s = .4, arc = 0) { const a = o.position.clone(), b = to instanceof V3 ? to.clone() : new V3(...to); return this.tween(s, k => { o.position.lerpVectors(a, b, k); o.position.y += Math.sin(k * Math.PI) * arc; dirty(); }); },
    spin(o, axis, to, s = .4) { const a = o.rotation[axis]; return this.tween(s, k => { o.rotation[axis] = lerp(a, to, k); dirty(); }); },
    // 放置區：虛線圓環
    zone3(id, pos, r = .5, o = {}) { const p = new V3(...pos), g = new T.Group(), hot = new T.Color(css('--hot')); if (o.show !== false) { const n = 14, geo = []; for (let i = 0; i < n; i++) { const m = new T.Mesh(new T.RingGeometry(r * .93, r * 1.04, 6, 1, i / n * Math.PI * 2, Math.PI * 2 / n * .58), new T.MeshBasicMaterial({ color: hot, transparent: true, side: T.DoubleSide, depthTest: o.top ? false : true })); m.renderOrder = 7; geo.push(m); g.add(m); } const f = new T.Mesh(new T.CircleGeometry(r * .92, 32), new T.MeshBasicMaterial({ color: hot, transparent: true, side: T.DoubleSide, depthWrite: false })); f.userData.a = .16; g.add(f); if (!o.up) g.rotation.x = -Math.PI / 2; if (o.rot) g.rotation.set(...o.rot); } g.position.copy(p); this.S.add(g); const z = { id, pos: p, mesh: g, px: o.px, off: !!o.off, name: o.name, moveTo(q) { p.set(...q); g.position.copy(p); }, remove() { zones.delete(id); g.parent && g.parent.remove(g); W.free(g); } }; zones.set(id, z); return z; },
    // 可以拖的東西。也可以點一下選起來，再點放置區
    grab(obj, o) { const it = { drag: true, obj, home: obj.position.clone(), y: o.y, face: o.face, at: o.at, zones: o.zones, pad: o.pad, hit: o.hit, free: o.free, limit: o.limit, move: o.move, off: false, drop: id => o.drop(id, it), back: () => { it.goal = null; return this.fly(obj, it.home, .28, o.face ? 0 : .1); }, start: () => { this.unsel3(); }, tapped: () => this.choose3(it) }; items.add(it); if (o.name) it.tag = this.tag3(o.name, obj, { off: o.tagOff || [0, -.02, .42], cls: 'it', on: () => { if (!this.busy && !it.off) this.choose3(it); }, keep: o.keep }); return it; },
    choose3(it) { const was = this.sel3 === it; this.unsel3(); if (was || it.free) return; snd.tick(); const zs = [...zones.values()].filter(z => !z.off && (!it.zones || it.zones.includes(z.id))); if (!zs.length) return; if (zs.length === 1) { it.drop(zs[0].id); return; } this.sel3 = it; if (it.tag) it.tag.e.classList.add('sel'); this.toast('再點要放的位置', '', 1.4); it._z = zs.map(z => { const f = () => { this.unsel3(); it.drop(z.id); }; const t = this.tag3(z.name || '放這裡', z.pos, { cls: 'zn', on: f }); return t; }); },
    unsel3() { const it = this.sel3; if (!it) return; this.sel3 = null; if (it.tag) it.tag.e.classList.remove('sel'); (it._z || []).forEach(t => t.remove()); it._z = null; },
    drop3(it) { items.delete(it); if (it.tag) it.tag.remove(); },
    // 指示箭頭：指著現在要動的東西（物件或座標）；不帶參數就收起來
    point(o, h = .55) { if (!this.S) return; if (!this._ar || this._ar.parent !== this.S) { const m = new T.MeshBasicMaterial({ color: css('--hot') }), a = new T.Mesh(new T.ConeGeometry(.095, .2, 20), m), b = new T.Mesh(new T.CylinderGeometry(.036, .036, .2, 12), m); a.rotation.x = Math.PI; b.position.y = .19; const q = this._ar = new T.Group(); q.add(a, b); this.S.add(q); const v = new V3(); this.loop(() => { if (this._ar !== q || !q.visible || !q._o) return; if (q._o.isObject3D) q._o.getWorldPosition(v); else v.set(...q._o); q.position.set(v.x, v.y + q._h + Math.abs(Math.sin(W.time * 4)) * .13, v.z); }); } this._ar.visible = !!o; this._ar._o = o; this._ar._h = h; },
    // 可以點的東西
    tap3(obj, fn, o = {}) { const it = { obj, hit: o.hit, pad: o.pad, off: false, tap: () => { if (!this.busy && !it.off) fn(); } }; items.add(it); it.tag = this.tag3(o.name || o.aria || '點這裡', obj, { off: o.tagOff || [0, o.name ? .5 : 0, 0], cls: o.name ? 'it' : 'it sr', on: it.tap }); it.tag.sr = !o.name; /* 沒有名字的也留一顆看不見的按鈕，鍵盤和報讀軟體才點得到 */ it.remove = () => { items.delete(it); if (it.tag) it.tag.remove(); }; return it; },
    press3(obj, down, upf, o = {}) { const it = { obj, hit: o.hit, pad: o.pad, off: false, press: down, release: upf }; items.add(it); it.remove = () => items.delete(it); return it; },
    choice3(list, good) { return new Promise(res => { const its = list.map(([obj, id, name, o = {}]) => this.tap3(obj, async () => { const r = good(id); if (r === true) { its.forEach(i => i.remove()); snd.good(); res(id); } else await this.see(...[].concat(r)); }, { name, ...o })); }); },
    boom(at, n = 60) { const P = W.dots(n, .11, '#fff', this.S || scene), cs = ['#ff4b26', '#e3b23c', '#7fd9f2', '#ffffff', '#cbaef8'].map(c => new T.Color(c)); P.q.forEach(d => { Object.assign(d, { x: at[0], y: at[1], z: at[2], a: 1, vx: U.rnd(-1.6, 1.6), vy: U.rnd(1.6, 4), vz: U.rnd(-1.2, 1.2), c: U.pick(cs) }); }); let t = 0; const f = dt => { t += dt; P.q.forEach(d => { d.vy -= 6 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.a = clamp(1.6 - t); }); P.up(); if (t > 1.7) { fs.delete(f); P.m.parent && P.m.parent.remove(P.m); W.free(P.m); } }; fs.add(f); },
  });
  const snd = LAB.snd;
}
