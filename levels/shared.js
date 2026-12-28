// 好幾關共用的 3D 動作：按住倒、按住快轉、運轉管路、氮氣鋼瓶，還有簡化的控制面板和折線圖
(() => {
'use strict';
const { AEM: D, LAB } = window, U = LAB.u, { mk, $, clamp, lerp } = U, S = LAB.kit3 = {};

/* 按住倒東西：瓶子（obj）跟著傾斜，粉末或液體落到 to。tick(dt) 回傳 true 就完成。按按鈕或直接按住瓶子都可以 */
S.pour = (g, o) => new Promise(res => {
  const W = LAB.world, b = o.obj, p0 = b.position.clone(), r0 = b.rotation.z, [px, py, pz, rz] = o.pose, n = o.n || 26, P = W.dots(n, o.size || .09, o.color || '#ffffff', g.S), snd = g.snd.loop({ noise: true, q: 1.2 }); let on = false, k = 0, fin = false;
  P.q.forEach((q, i) => { q.t = i / n; q.live = false; }); const from = o.from, to = o.to;
  const set = v => { on = v; if (v) g.point(); snd.set(o.f || 3200, v ? .05 : 0); }, h = g.hold(o.label, { down: () => set(true), up: () => set(false) }), it = g.press3(o.hit || b, () => { if (!g.busy) set(true); }, () => set(false), { pad: 10 }); if (o.point !== false) g.point(b, o.ph || 1.5);
  const stop = g.loop(dt => {
    if (g.busy) on = false; k += ((on || fin === 1 ? 1 : 0) - k) * Math.min(1, dt * 9); b.position.set(lerp(p0.x, px, k), lerp(p0.y, py, k), lerp(p0.z, pz, k)); b.rotation.z = lerp(r0, rz, k); W.dirty(); const run = on && k > .8 && !fin;
    P.q.forEach(q => { q.t += dt * (o.v || 1.9); if (q.t > 1) { q.t -= 1; q.live = run; q.jx = U.rnd(-1, 1) * (o.jit || .06); q.jz = U.rnd(-1, 1) * (o.jit || .06); } q.a = q.live ? 1 : 0; q.x = lerp(from[0], to[0], Math.min(1, q.t * 1.4)) + (q.jx || 0); q.z = lerp(from[2], to[2], q.t) + (q.jz || 0); q.y = lerp(from[1], to[1], q.t * q.t); }); P.up();
    if (run && o.tick(dt)) { fin = true; set(false); h.remove(); it.remove(); g.point(); g.wait(.45).then(() => { stop(); P.m.removeFromParent(); snd.stop(); b.position.copy(p0); b.rotation.z = r0; res(); }); }
  });
});

/* 按住快轉：從 0 跑到 total，tick(目前值) */
S.ff = (g, label, total, secs, tick) => new Promise(res => { let v = 0; const b = g.hold(label, { tick(dt) { v = Math.min(total, v + dt * total / secs); tick(v); if (v >= total) { b.remove(); res(); } } }); tick(0); });

/* 白天黑夜：h 是 0–24 點 */
S.day = h => { const W = LAB.world, T = W.T, d = clamp(.5 + .75 * Math.sin((h - 6) / 24 * Math.PI * 2)), k = new T.Color(W.C.bg), n = new T.Color('#0a1236'); W.scene.background.copy(n.lerp(k, .25 + .75 * d)); W.sun.intensity = .15 + (W.dark ? .9 : 1.25) * d; W.hemi.intensity = .22 + .4 * d; const a = (h - 6) / 24 * Math.PI * 2, t = W.sun.target.position; W.sun.position.set(t.x - Math.cos(a) * 5, t.y + 5 + 2 * d, t.z + 3); W.dirty(); };

/* 運轉畫面：測試台在後面，直立的電池在前面，透明管子看得到 KOH 和氣泡。
   set({ pump, heat, I, gas, cat:'dry'|'wet'|'koh', drip:null|'cell'|'joint', n2 }) */
S.loop = (g, o = {}) => {
  const W = LAB.world, P = LAB.props, T = W.T, R = g.S, st = P.stand({ pc: o.pc }); st.position.set(0, 0, -1.7); R.add(st); const c = P.cellUp(), cx = .5, cz = 1.15; c.position.set(cx, .06, cz); R.add(c);
  W.kit(k => { k.box(2.7, .06, 1.7, 0, 0, 0, '#f0b91c'); [-1, 1].forEach(s => { k.box(2.7, .14, .07, 0, 0, s * .85, '#f0b91c'); k.box(.07, .14, 1.7, s * 1.35, 0, 0, '#f0b91c'); }); }, cx, 0, cz, R);
  const q = c.userData.port, V = (a, d = 0) => [a[0] + cx + d, a[1] + .06, a[2] + cz], sp = k => { const a = st.userData.port[k]; return [a[0], a[1], a[2] - 1.7]; }, gl = () => new T.MeshStandardMaterial({ color: '#d5e6ff', transparent: true, opacity: .42, roughness: .1, envMapIntensity: 1.4, depthWrite: false });
  const hose = (pts, r = .085) => { const m = W.cone(pts, r, gl(), { n: 60, t: .45 }); m.renderOrder = 4; R.add(m); const l = W.cone(pts, r * .7, W.std({ color: '#7fd9f2', emissive: '#2f8fb3', emissiveIntensity: .25, roughness: .2 }), { n: 60, t: .45 }); l.castShadow = true; R.add(l); return { m, l, c: new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'catmullrom', .45) }; };
  const a1 = V(q.Alo), a2 = V(q.Aup), c1 = V(q.Clo), c2 = V(q.Cup), ps = sp('ps'), pr = sp('pr'), ns = sp('ns'), nr = sp('nr');
  const H = { in: hose([ps, [ps[0] - .1, .3, ps[2] + .5], [a1[0] - .75, .3, a1[2] - .4], [a1[0] - .5, a1[1], a1[2]], a1]), out: hose([a2, [a2[0] - .4, a2[1] + .04, a2[2]], [a2[0] - .72, 1.5, a2[2] - .5], [pr[0] - .35, 1.05, pr[2] + .75], [pr[0], .45, pr[2] + .35], pr]), cat: hose([c2, [c2[0] + .4, c2[1] + .04, c2[2]], [c2[0] + .75, 1.45, c2[2] - .6], [nr[0] + .3, .8, nr[2] + .6], [nr[0], .42, nr[2] + .3], nr]), cin: hose([ns, [ns[0] + .1, .32, ns[2] + .6], [c1[0] + .55, .3, c1[2] - .35], [c1[0] + .4, c1[1], c1[2]], c1]) }; H.cat.l.visible = H.cin.l.visible = false;
  const wr = W.wire(R, '#c9281a', .045), wk = W.wire(R, '#20242f', .045); wr.set([.36, 2.88, -2.62], [1.2, 2.95, -2.85], [2.2, 2.6, -1.9], [2.1, 2.3, -.6], [1.3, 2.35, .5], V(q.tabA)); wk.set([.84, 2.88, -2.62], [1.4, 2.8, -2.75], [2.35, 2.35, -1.8], [2.3, 2.05, -.4], [1.5, 2.12, .7], V(q.tabC));
  const flow = (h, n, size, col, bubble) => { const d = W.dots(n, size, col, R, { bubble }); d.q.forEach(p => { p.u = Math.random(); p.v = U.rnd(.8, 1.2); p.o = [U.rnd(-1, 1), U.rnd(-1, 1), U.rnd(-1, 1)]; p.on = false; }); return { d, h, n }; };
  const F = { o: flow(H.out, 34, .125, '#ffffff', 1), h: flow(H.cat, 46, .125, '#ffffff', 1), i: flow(H.in, 14, .055, '#d9f6ff'), w: flow(H.cat, 5, .085, '#7fd9f2'), n: flow(H.out, 26, .11, '#ffffff', 1), n1: flow(H.cat, 26, .11, '#ffffff', 1) };
  const drop = W.kit(k => k.lathe([[0, 0], [.055, .03], [.07, .08], [.045, .16], [0, .25]], 0, 0, 0, '#35c3ee', { smooth: true, seg: 16 }), 0, 0, 0, R), pud = W.mesh(new T.CylinderGeometry(1, 1, .012, 30), W.liquid('#35c3ee'), 0, .068, 0, R); drop.visible = pud.visible = false; let dt0 = 0, pool = 0;
  const s = { st, cell: c, H, pump: 0, heat: 0, I: 0, gas: 1, cat: 'dry', drip: null, n2: 0, flow: 35, spot: { cell: [cx, .5, cz + .66], joint: [a1[0] - .06, a1[1] - .1, a1[2]], cat: [c2[0] + .55, 1.36, c2[2] - .2], out: [a2[0] - .5, 1.38, a2[2] - .12] } };
  const eye = new T.Vector3(), run = (f, dt, rate, v, spread = .035) => { f.d.q.forEach((p, i) => { p.u += dt * v * p.v; const w = i < f.n * rate; if (p.u > 1) { p.u = 0; p.on = w; } if (w && !p.on && p.u < .08) p.on = true; if (!rate) p.on = false; if (p.on) { const c = f.h.c.getPointAt(p.u); eye.copy(W.cam.position).sub(c).setLength(.075); p.x = c.x + eye.x + p.o[0] * spread; p.y = c.y + eye.y + p.o[1] * spread; p.z = c.z + eye.z + p.o[2] * spread; p.a = 1; } else p.a = 0; }); f.d.up(); };
  g.loop(dt => { const w = dt * (s.pump ? 1 : 0); run(F.i, w, s.pump ? 1 : 0, .3 * s.flow / 35, .02); run(F.o, dt, s.pump && s.gas ? s.I / 25 * .5 * (F.h.n / F.o.n) : 0, .36); run(F.h, dt, s.gas ? s.I / 25 : 0, .36); run(F.w, dt, s.cat === 'wet' ? 1 : 0, .2, .01); run(F.n, dt, s.n2 ? 1 : 0, .8); run(F.n1, dt, s.n2 ? 1 : 0, .8);
    if (s.drip && s.pump) { dt0 = (dt0 + dt * 1.1) % 1; const [x, y, z] = s.spot[s.drip === 'cell' ? 'cell' : 'joint']; drop.visible = pud.visible = true; const y0 = s.drip === 'cell' ? .34 : y - .1; drop.position.set(x, lerp(y0, .06, dt0 * dt0), z); drop.scale.setScalar(Math.min(1, .3 + dt0 * 3)); pool = Math.min(1, pool + dt * .16); pud.position.x = x; pud.position.z = z + .02; pud.scale.set(.1 + .26 * pool, 1, .07 + .18 * pool); W.dirty(); } else if (drop.visible) { drop.visible = pud.visible = false; pool = 0; W.dirty(); } });
  s.set = v => { Object.assign(s, v); H.cat.l.visible = s.cat === 'koh' && !!s.pump; H.in.l.visible = H.out.l.visible = s.liq !== false; st.psu.show((s.I % 1 ? s.I.toFixed(2) : s.I + '.0') + ' A'); W.dirty(); }; s.set({}); return s;
};
/* 登入後的警報：畫面變紅、紅燈閃、嗶嗶聲。off() 停聲音，done() 畫面恢復 */
S.alarm = (g, st) => {
  const W = LAB.world, T = W.T, paint = bad => { st.pc.draw(x => { x.fillStyle = bad ? '#5c1a18' : '#24407e'; x.fillRect(0, 0, 320, 190); x.fillStyle = bad ? '#ff8a76' : '#9db7e8'; [[16, 18, 150, 14], [16, 44, 200, 10], [16, 64, 170, 10], [16, 84, 190, 10]].forEach(q => x.fillRect(...q)); x.fillStyle = bad ? '#ffd23f' : '#38c172'; x.fillRect(16, 130, 80, 36); }); W.dirty(); };
  const glow = W.mesh(new T.SphereGeometry(.16, 16, 12), new T.MeshBasicMaterial({ color: '#ff4b26', transparent: true }), -1.25, 3.2, .5, g.S); let on = 1, t = 0; paint(1);
  g.loop(dt => { glow.visible = !!on; if (!on) return; t += dt; glow.material.opacity = .3 + .5 * Math.abs(Math.sin(t * 4)); if (t % .8 < dt) g.snd.tone(980, .22, { type: 'square', v: .05 }); W.dirty(); });
  return { off() { on = 0; }, done() { paint(0); } };
};
S.VPC = { at: [-1.95, 1.75, .3], az: 14, el: 9, w: 2.9, h: 3.3 };
/* 湊近看某個地方：near、far，tap 是點發亮的球 */
S.spots = (g, L, look) => {
  const W = LAB.world, az = { cell: 10, joint: -20, cat: 34, out: -26 }, near = (k, s = .7) => g.look({ at: L.spot[k], az: az[k], el: 12, w: 1.9, h: 1.6 }, s), far = (s = .7) => g.look(look, s);
  const tap = (k, n) => new Promise(r => { const p = L.spot[k], m = W.mesh(new W.T.SphereGeometry(.1, 16, 12), new W.T.MeshBasicMaterial({ color: '#ff4b26' }), ...p, g.S); m.castShadow = false; g.point(m, .22); const t = g.tag3(n, [p[0], p[1] - .22, p[2]], {}), i = g.tap3(m, () => { i.remove(); m.removeFromParent(); t.remove(); g.point(); g.snd.click(); r(); }, { pad: 34, aria: n }); });
  return { near, far, tap };
};
/* 一次亮一顆按鈕，等玩家按下去 */
S.ask = (g, so, k, t, y) => new Promise(r => { if (t) g.guide(t, y); so.lit(k); so.on = q => { if (q === k) { so.on = null; so.lit(); r(); } }; });
S.LOOK = { at: [.2, .95, .6], az: 14, el: 20, w: 3.7, h: 3.1 };

/* 氮氣：鋼瓶、調壓閥（左小錶看出口、右大錶看鋼瓶）、機台背面球閥 */
S.rig = (g, st = {}) => {
  const W = LAB.world, P = LAB.props, R = g.S, tk = P.tank(), rg = P.regulator({ band: 1 }); tk.scale.setScalar(.62); tk.position.set(-1.15, 0, -.3); R.add(tk); rg.position.set(-.1, 1.75, -.1); rg.scale.setScalar(1.12); R.add(rg);
  const w1 = W.wire(R, '#e0ad36', .055); w1.set([-1.15, 2, -.3], [-.9, 2, -.25], [-.7, 1.78, -.15], [-.4, 1.75, -.1]); const w2 = W.wire(R, '#e9edf5', .06); w2.set([.95, 1.75, -.1], [1.35, 1.7, 0], [1.45, 1.1, .1], [1.3, .62, 0]);
  const bv = W.kit(k => { k.box(.7, .8, .5, 0, 0, -.3, '#e9ecf1', { c: .04 }); k.cyl(.12, .3, 0, .6, -.06, '#c4c9d1', { m: 'metal', axis: 'z' }); k.box(.26, .2, .2, 0, .5, .24, '#c4c9d1', { m: 'metal' }); }, 1.3, 0, 0, R), hd = W.kit(k => { k.box(.5, .07, .1, .14, 0, 0, '#ff4b26', { c: .02 }); k.cyl(.05, .06, 0, -.02, 0, '#11182f'); }, 0, .74, .24, bv);
  const r = Object.assign({ cyl: 0, reg: 0, ball: 0, res: 0, p: 0, tk, rg, bv, hd, kick: 0 }, st); let n1 = 0, n2 = 0;
  r.out = () => Math.max(r.cyl > .15 ? r.reg * 10 : 0, r.res); g.loop(dt => { r.p += (r.out() - (r.ball && r.cyl > .15 ? .3 : 0) - r.p) * Math.min(1, dt * 6); r.kick *= Math.exp(-dt * 3.5); n1 += (clamp(r.p / 10 + Math.sin(g.time * 45) * r.kick) - n1) * Math.min(1, dt * 12); n2 += ((r.cyl > .15 ? .53 : .53 * clamp(r.res / 4.4)) - n2) * Math.min(1, dt * 6); rg.small.needle(n1); rg.big.needle(n2); tk.valve.rotation.y = r.cyl * Math.PI * 2; rg.knob.rotation.y = r.reg * 9; hd.rotation.y += ((r.ball ? 0 : Math.PI / 2) - hd.rotation.y) * Math.min(1, dt * 10); W.dirty(); });
  g.tag3('鋼瓶閥', [-1.15, 2.42, -.2], { cls: 'plain' }); g.tag3('出口壓力', [-.27, 2.98, 0], { cls: 'plain' }); g.tag3('鋼瓶剩多少', [.72, 3.06, 0], { cls: 'plain' }); g.tag3('調壓閥', [-.4, 1.12, .1], { cls: 'plain' }); r.bt = g.tag3('球閥關', [1.3, .28, .3], { cls: 'plain' }); r.ballTo = v => { r.ball = v; r.bt.set(v ? '球閥開' : '球閥關'); g.snd.clack(); }; return r;
};
S.rigDials = (g, r, o = {}) => { const rf = o.fmt || (v => v < .15 ? '鬆' : r.cyl > .15 ? `錶 ${v.toFixed(1)}` : '緊'); const row = mk('div', 'dials'), w = $('.whatif', g.panel); w ? w.before(row) : g.panel.append(row); const c = g.dial({ to: row, label: '鋼瓶閥', min: 0, max: 1.5, step: .05, by: .25, value: r.cyl, turn: -360, btns: ['開', '關'], fmt: v => v < .05 ? '關' : `開 ${v.toFixed(1)} 圈`, on: v => { r.cyl = v; } }), p = g.dial({ to: row, label: '調壓閥', min: 0, max: 9, step: .1, by: .5, value: r.reg * 10, turn: 80, btns: ['轉鬆', '轉緊'], fmt: rf, on: v => { r.reg = v / 10; } }); c.off(true); p.off(true); return { c, p, row }; };
S.until = (g, f) => new Promise(res => { const s = g.loop(() => { if (!g.busy && f()) { s(); res(); } }); });
S.breaker = (g, on) => { const W = LAB.world, P = LAB.props, R = g.S, sw = []; W.kit(k => { k.box(9, 6, .2, 0, -2, -.7, W.C.wall, { m: 'ghost' }); k.box(1.75, 2.1, .34, 0, .15, -.42, '#cfd4dd', { c: .04 }); k.box(1.5, 1.85, .05, 0, .27, -.24, '#eef0f3'); k.at(1.2, .15, -.1, -.9, k => k.box(.9, 2.1, .05, 0, 0, 0, '#bcc3cf', { c: .02 })); }, 0, 0, 0, R); for (let i = 0; i < 6; i++) { const x = i % 2 ? .36 : -.36, y = 1.62 - Math.floor(i / 2) * .52; W.kit(k => { k.box(.56, .36, .12, 0, -.18, 0, '#2a2f3d', { c: .02 }); k.box(.22, .24, .03, 0, -.12, .06, '#11182f'); }, x, y, -.16, R); const l = W.kit(k => k.box(.16, .13, .14, 0, -.02, 0, i ? '#e8ebf0' : '#ff4b26', { c: .02 })); l.position.set(x, y - .07, -.06); R.add(l); sw.push(l); } const set = v => { sw[0].position.y = 1.62 + (v ? .05 : -.07); W.dirty(); }; set(on); const t = P.tx(R, '① Open', .17, -.36, 1.89, -.205, { bg: '#ffe066' }); return { sw, set, t }; };
S.BRK = { at: [-.2, 1.08, -.2], az: -7, el: 5, w: 2.65, h: 2.5 };
S.RIG = { at: [.1, 1.6, 0], az: 0, el: 9, w: 3.35, h: 3.5 };

/* 簡化的控制面板：只放教學用得到的欄位。fields: [{ k, en, zh, v, min, max, step, unit, sw }]，save(值)；cmds: [[代號, 文字]] 一次亮一顆 */
S.soft = (g, o) => {
  const box = mk('div', 'soft'), s = { d: {}, sv: {}, el: box, cmd: {} }, f = o.fields || []; box.innerHTML = `<p class="soft-t">${o.title || '控制軟體'}<small>簡化重畫</small></p>`; let sb = null; const w = $('.whatif', g.panel), sum = mk('p', 'saved'), val = x => x.sw ? (s.sv[x.k] ? 'ON' : 'OFF') : (x.fmt ? x.fmt(s.sv[x.k]) : s.sv[x.k]) + ' ' + (x.unit || '');
  s.part = p => { box.dataset.p = p; sum.innerHTML = '已儲存：' + f.map(x => x.zh.replace(/（.*/, '') + ' ' + val(x)).join('、'); };
  const paint = () => { if (!sb) return; const d = f.some(x => s.d[x.k] !== s.sv[x.k]); sb.classList.toggle('dirty', d); sb.textContent = d ? '儲存（按了才會生效）' : '儲存'; };
  f.forEach(x => { s.d[x.k] = s.sv[x.k] = x.v; const r = mk('div', 'fld', `<span><b>${x.en}</b>${x.zh}</span>`); let show; if (x.sw) { const b = mk('button', 'sw'); show = () => { b.setAttribute('aria-pressed', !!s.d[x.k]); b.textContent = s.d[x.k] ? 'ON' : 'OFF'; }; b.setAttribute('aria-label', x.en); b.onclick = () => { if (g.busy) return; g.snd.click(); s.d[x.k] = s.d[x.k] ? 0 : 1; show(); paint(); if (o.change) o.change(s.d); }; r.append(b); } else { const q = mk('div', 'stepr', `<button type="button" aria-label="${x.en} 減">−</button><output></output><button type="button" aria-label="${x.en} 加">＋</button>`); show = () => { $('output', q).innerHTML = `${x.fmt ? x.fmt(s.d[x.k]) : s.d[x.k]}<small>${x.unit || ''}</small>`; }; const ch = d => { if (g.busy) return; let v = s.d[x.k]; if (x.list) { let i = x.list.indexOf(v); if (i < 0) i = 0; v = x.list[clamp(i + d, 0, x.list.length - 1)]; } else v = clamp(Math.round((v + d * x.step) * 100) / 100, x.min, x.max); s.d[x.k] = v; g.snd.tick(); show(); paint(); if (o.change) o.change(s.d); }; q.firstChild.onclick = () => ch(-1); q.lastChild.onclick = () => ch(1); r.append(q); } x.show = show; show(); box.append(r); });
  if (f.length) { sb = mk('button', 'btn save', '儲存'); sb.onclick = () => { if (g.busy) return; g.snd.click(); Object.assign(s.sv, s.d); paint(); if ((!o.save || o.save(s.sv) !== false) && o.cmds) s.part('c'); }; box.append(sb, sum); if (o.cmds) s.part('f'); }
  if (o.cmds) { const cm = mk('div', 'cmds'); o.cmds.forEach(([k, t]) => { const b = mk('button', 'cmd', t); b.onclick = () => { if (g.busy) return; g.snd.click(); if (o.run) o.run(k, b); if (s.on) s.on(k); }; s.cmd[k] = b; cm.append(b); }); box.append(cm); }
  w ? w.before(box) : g.panel.append(box); paint(); s.lit = (...ks) => Object.entries(s.cmd).forEach(([k, b]) => { b.classList.toggle('lit', ks.includes(k)); b.disabled = !ks.includes(k); }); s.draft = (k, v) => { s.d[k] = v; f.find(x => x.k === k).show(); paint(); }; s.put = (k, v) => { s.d[k] = s.sv[k] = v; f.find(x => x.k === k).show(); paint(); }; s.remove = () => box.remove(); return s;
};

/* 小折線圖 */
S.chart = (g, o) => { const e = mk('div', 'chart'), w0 = $('.whatif', g.panel); w0 ? w0.before(e) : g.panel.append(e); const W = Math.max(280, e.clientWidth || 340), H = o.h || 92, L = 34, R = 8, T = 17, B = 8, X = v => L + (v - o.x[0]) / (o.x[1] - o.x[0]) * (W - L - R), Y = v => H - B - (v - o.y[0]) / (o.y[1] - o.y[0]) * (H - T - B); e.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.label}">${o.yt.map(v => `<path d="M${L} ${Y(v)}H${W - R}" stroke="var(--line)"/><text x="${L - 5}" y="${Y(v) + 4}" text-anchor="end">${o.yf ? o.yf(v) : v}</text>`).join('')}${o.line ? `<path d="M${L} ${Y(o.line)}H${W - R}" stroke="var(--hot)" stroke-width="1.500" stroke-dasharray="5 4"/>` : ''}<text x="${L}" y="12">${o.label}</text><path class="ln" fill="none" stroke="var(--btn)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle class="pt" r="5" fill="var(--hot)" stroke="var(--paper)" stroke-width="2" opacity="0"/></svg>`; const d = []; return { el: e, push(x, y) { d.push([x, y]); if (d.length > 500) d.splice(1, 1); $('.ln', e).setAttribute('d', 'M' + d.map(([a, b]) => X(clamp(a, ...o.x)).toFixed(1) + ' ' + Y(clamp(b, ...o.y)).toFixed(1)).join('L')); const p = $('.pt', e); p.setAttribute('cx', X(clamp(x, ...o.x))); p.setAttribute('cy', Y(clamp(y, ...o.y))); p.setAttribute('opacity', 1); } }; };
})();
