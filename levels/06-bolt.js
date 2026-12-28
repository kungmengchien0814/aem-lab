// 第 6 關：鎖螺絲。手鎖到平 → 1 → 2 → 3 N·m，對角交叉；最後量兩極電阻
(() => {
'use strict';
const { AEM: D, LAB } = window, U = LAB.u, T = D.torque, SEQ = [0, 4, 2, 6, 1, 5, 3, 7], K = 1.18, CZ = -.05;

LAB.level({
  id: 'bolt', n: 6, title: '鎖螺絲', steps: 6,
  goal: '8 支螺栓先手鎖到平，再用扭力扳手對角交叉，分 1、2、3 N·m 三輪鎖。',
  simple: '板子中間的水平泡泡是加上去的，讓你看到壓力偏向哪一邊。板子傾斜也畫得比較誇張。',
  keys: ['先用手鎖到差不多平，輕輕的就好。', '扳手設 1 N·m，對角交叉把 8 支鎖過一輪，再設 2，再設 3。3 N·m 就可以去測漏。', '漏了再慢慢鎖到 4 N·m，絕對不要超過 5 N·m。還是漏，就拆開檢查材料平不平、對齊了沒有。'],
  onsite: '通 KOH 之前，先量兩個極耳之間的電阻。濕的 MEA 會讀到 kΩ 以上，數字慢慢變；接近 0 Ω 就是短路，要拆開。',
  see: {
    cross: { t: '只鎖同一邊，板子就歪了', why: '那一側先壓緊，另一側翹起來，墊片壓不平，就會漏。', fix: '鎖完一支，下一支換到對面那一邊，對角交叉。' },
    skip: { t: '一次鎖太緊，材料受力不均勻', why: '第一支就鎖到底，旁邊還是鬆的，容易把材料壓歪。', fix: '分三輪慢慢加：1、2、3 N·m，每一輪 8 支都鎖過。' },
    over: { t: '超過 5 N·m，再緊也沒用', why: '5 N·m 是極限。鎖更緊對性能和漏液都沒有幫助，還可能壓壞材料。', fix: '鎖到 3 N·m 就去測漏，漏了最多補到 4，不要超過 5。' },
    short: { t: '接近 0 Ω，就是短路', why: '兩極中間隔著膜，正常不會直接導通。擴散層翹起、毛邊刺穿，或有金屬碰到兩極，電就直接通過去了。', fix: '先不要通 KOH，拆開檢查，重組後再量一次。' },
  },

  async play(g) {
    const W = LAB.world, P = LAB.props, TH = W.T, S = g.set3({ at: [0, .28, CZ], az: 16, el: 50, w: 2.35, h: 2.5 }, { lr: 2.2, who: [1.15, -1.02, -2.7, 1.15] });
    const c = P.cell(); c.g.scale.setScalar(K); c.g.position.set(0, 0, CZ); S.add(c.g); const B = c.bolts, t = B.map(() => 0), dir = P.HOLES.map(([x, z]) => { const l = Math.hypot(x, z); return [x / l, z / l]; });
    B.forEach((b, i) => { b.position.y = .32; b.rotation.y = i; b.num = W.text('', .15, { cw: 96 }); b.num.rotation.x = -Math.PI / 2; b.num.position.set(P.HOLES[i][0], .28, P.HOLES[i][1]); c.top.add(b.num); });
    // 水平泡泡
    const lvl = W.kit(k => { k.cyl(.21, .05, 0, 0, 0, '#20242f', { seg: 32 }); k.cyl(.18, .012, 0, .045, 0, '#bff0a0', { seg: 32 }); }, 0, .165, 0, c.top), ring = new TH.Mesh(new TH.RingGeometry(.062, .072, 28), new TH.MeshBasicMaterial({ color: '#11182f' })); ring.rotation.x = -Math.PI / 2; ring.position.y = .06; lvl.add(ring); const bub = W.mesh(new TH.SphereGeometry(.045, 18, 12), W.std({ color: '#ffffff', roughness: .15 }), 0, .062, 0, lvl); bub.scale.y = .5;
    const hl = new TH.Mesh(new TH.RingGeometry(.15, .195, 32), new TH.MeshBasicMaterial({ color: '#ff4b26', side: TH.DoubleSide })); hl.rotation.x = -Math.PI / 2; hl.visible = false; c.top.add(hl);
    let v = [0, 0], vt = [0, 0], base = 0; const vec = () => { vt = dir.reduce((a, d, i) => { const q = Math.max(0, t[i] - base); return [a[0] + d[0] * q, a[1] + d[1] * q]; }, [0, 0]); return Math.hypot(...vt); };
    g.loop(dt => { v = v.map((q, i) => q + (vt[i] - q) * Math.min(1, dt * 6)); c.top.rotation.set(v[1] * .035, 0, -v[0] * .035); bub.position.x = -v[0] * .055; bub.position.z = -v[1] * .055; const s = 1 + Math.sin(W.time * 6) * .1; hl.scale.set(s, s, 1); if (Math.abs(vt[0] - v[0]) + Math.abs(vt[1] - v[1]) > .002) W.dirty(); });
    const mark = i => { hl.visible = i !== undefined; if (i !== undefined) { const [x, z] = P.HOLES[i]; hl.position.set(x, B[i].position.y + .025, z); g.point(B[i], .28); } else g.point(); }, num = i => B[i].num.set(t[i] >= .95 ? String(Math.round(t[i])) : '');

    /* 手鎖 */
    g.guide('先用手把 8 支螺栓轉到平', '每支點一下。輕輕的，不用出力，板子平就好。'); let k = 0; const taps = []; mark(0);
    await new Promise(res => { let left = 8; B.forEach((b, i) => { taps[i] = g.tap3(b, async () => { if (b.done) return; b.done = 1; taps[i].remove(); g.snd.tick(); const r = b.rotation.y; g.tween(.4, q => { b.position.y = U.lerp(.32, .165, q); b.rotation.y = r + q * 7; }); left--; const n = SEQ.find(j => !B[j].done); if (n === undefined) { mark(); await g.wait(.45); res(); } else mark(n); }, { pad: 22 }); }); });
    g.ok('都平了'); g.step();

    /* 扭力扳手 */
    const wr = P.wrench(); wr.visible = false; c.top.add(wr); const big = g.tag3('', [0, 1.05, CZ], { cls: 'num' }); big.hide = true;
    const hold = i => { const [x, z] = P.HOLES[i]; wr.position.set(x, .28, z); wr.visible = true; big.hide = false; }, rel = () => { wr.visible = false; big.hide = true; W.dirty(); }, swing = (i, q) => { wr.rotation.y = -Math.atan2(dir[i][1], dir[i][0]) + .35 - (q % 1) * .7; B[i].rotation.y -= .02; W.dirty(); };
    const auto = async (i, to, s = .42) => { hold(i); const a = t[i]; await g.tween(s, q => { t[i] = U.lerp(a, to, q); swing(i, q * 1.4); big.set(t[i].toFixed(1) + ' N·m'); }, q => q); if (to <= T.max) { g.snd.clack(); big.set('喀！'); } num(i); vec(); await g.wait(.1); rel(); };
    let set = 0; const dial = g.dial({ label: '扭力扳手設定', min: 0, max: 8, step: 1, value: 0, turn: 42, fmt: q => q + ' N·m', on: q => { set = q; if (dialed) dialed(); } }); let dialed = null;
    const until = n => new Promise(r => { if (set === n) return r(); dialed = () => { if (set === n) { dialed = null; r(); } }; });
    g.whatif('如果連續鎖同一邊？', 'cross', async () => { const s = [...t], b = base; mark(); base = Math.min(...t); await auto(0, base + 1); await auto(1, base + 1); await auto(7, base + 1); await g.wait(.5); return () => { s.forEach((q, i) => { t[i] = q; num(i); }); base = b; vec(); mark(cur); }; });
    g.whatif('如果鎖超過 5 N·m？', 'over', async () => { const s = t[2], red = W.std({ color: '#e2321f' }), ms = []; mark(); g.look({ at: [.35, .4, CZ - .2], az: 26, el: 40, w: 1.7, h: 1.7 }, .5); await auto(2, 5.8, 1.7); B[2].traverse(m => { if (m.isMesh) { ms.push([m, m.material]); m.material = red; } }); g.snd.noise(.3, { f: 700, v: .3 }); const x = c.g.position.x; await g.tween(.7, q => { c.g.position.x = x + Math.sin(q * 70) * .02 * (1 - q); }, q => q); c.g.position.x = x; return () => { ms.forEach(([m, a]) => { m.material = a; }); t[2] = s; num(2); vec(); mark(cur); g.look({ at: [0, .28, CZ], az: 16, el: 50, w: 2.35, h: 2.5 }, .5); }; });
    let cur;
    g.guide('把扭力扳手設成 1 N·m', '轉旋鈕，或按旁邊的 ＋。扳手到設定值會「喀」一聲。'); await until(1); g.snd.good();
    g.guide('按住發亮的螺栓，聽到「喀」就放手', '下一支都在對面那一邊，這樣板子才會平均往下壓。看中間的泡泡有沒有跑掉。');
    let idx = 0; cur = SEQ[0]; mark(cur);
    await new Promise(res => {
      let h = null; const ps = B.map((b, i) => g.press3(b, () => { if (h) return; if (t[i] >= .95) { g.toast('這支鎖過了，換發亮的那一支'); return; } if (set > 1) { h = { i, bad: set > T.max ? 'over' : 'skip', q: 0 }; hold(i); return; } if (!set) { g.toast('先把扳手設成 1 N·m'); return; } h = { i, q: 0 }; mark(); hold(i); }, async () => { const x = h; h = null; if (!x) return; rel(); const j = x.i; if (!x.ok && !x.bad) { t[j] = 0; g.toast('再按久一點，等「喀」一聲'); mark(cur); return; } if (x.bad) { await g.see(x.bad); t[j] = 0; num(j); vec(); dial.set(1); set = 1; mark(cur); return; } num(j); if (vec() > 1.32) { await g.wait(.5); await g.see('cross'); t[j] = 0; num(j); vec(); mark(cur); return; } if (j === cur || t[cur] >= .95) { while (idx < 8 && t[SEQ[idx]] >= .95) idx++; } if (t.every(q => q >= .95)) { ps.forEach(p => p.remove()); st(); res(); return; } cur = SEQ[idx]; mark(cur); }, { pad: 22 }));
      const st = g.loop(dt => { if (!h) return; const i = h.i; h.q += dt; if (h.bad) { t[i] = Math.min(set, t[i] + dt * 3.4); } else if (!h.ok) { t[i] += dt * 2.4; if (t[i] >= 1) { t[i] = 1; h.ok = 1; g.snd.clack(); try { navigator.vibrate && navigator.vibrate(25); } catch (e) {} } } if (!h.ok) swing(i, h.q * 1.6); big.set(h.ok ? '喀！放手' : t[i].toFixed(1) + ' N·m'); });
    });
    g.ok('第 1 輪好了'); base = 1; vec(); g.step(); cur = undefined; await g.wait(.9);
    for (const n of [2, 3]) {
      g.guide(`扳手調到 ${n} N·m`, '分三輪慢慢加，材料才會壓得平均。'); await until(n); g.snd.good(); g.guide(`按住按鈕，照同樣的順序再鎖一輪`, '一樣對角交叉，8 支都到 ' + n + ' N·m。');
      await new Promise(res => { let on = false, i = 0, run = false; const b = g.hold(`按住，鎖到 ${n} N·m`, { down() { on = true; }, up() { on = false; } }); const st = g.loop(async () => { if (!on || run || g.busy) return; run = true; await auto(SEQ[i], n, .26); run = false; if (++i === 8) { st(); b.remove(); res(); } }); });
      base = n; vec(); g.step(); g.ok(n === 3 ? '3 N·m，可以去測漏了' : '第 2 輪好了'); await g.wait(1);
    }
    await ohm(g, c, W, P, S);
  },
});

/* 量兩個極耳之間的電阻 */
async function ohm(g, c, W, P, S) {
  g.clear(); g.point(); const m = P.multi(); m.position.set(-.95, 0, .75); m.rotation.set(-.5, .3, 0); m.scale.setScalar(.95); S.add(m); await g.look({ at: [-.05, .3, -.02], az: -14, el: 42, w: 2.75, h: 2.6 }, .8);
  g.guide('通 KOH 前，先量兩極的電阻', '把兩支探棒各拖到一個極耳上。金色是 A 側，銀色是 C 側。');
  const pos = { a: [-.3 * K, .285 * K + .02, -.98 * K + CZ], c: [.3 * K, .225 * K + .02, -.98 * K + CZ] }, z = { a: g.zone3('a', pos.a, .2, { name: 'A 側極耳', top: true }), c: g.zone3('c', pos.c, .2, { name: 'C 側極耳', top: true }) }, at = {};
  const mk = (col, x) => { const o = P.probe(col); o.position.set(x, .06, 1.02); o.rotation.set(.5, 0, x < 0 ? .3 : -.3); S.add(o); return o; }, pr = [mk('#c9281a', -.12), mk('#20242f', .32)], wi = [W.wire(S, '#c9281a', .022), W.wire(S, '#20242f', .022)], v = new W.T.Vector3();
  g.loop(() => pr.forEach((o, i) => { v.set(0, .72, 0).applyEuler(o.rotation).add(o.position); const s = i ? -.98 : -.8; wi[i].set([s, .16, .93], [s + .12, .02, 1.3], [(s + v.x) / 2, .3, (v.z + 1.3) / 2], [v.x, v.y, v.z]); }));
  await new Promise(res => pr.forEach((o, i) => { const it = g.grab(o, { name: i ? '黑色探棒' : '紅色探棒', y: .7, tagOff: [0, .1, .36], pad: 20, drop: async id => { if (at[id]) { it.back(); return; } at[id] = 1; z[id].off = true; g.drop3(it); g.snd.snap(); await Promise.all([g.fly(o, pos[id], .22), g.tween(.22, q => { o.rotation.set(U.lerp(.5, -.45, q), 0, U.lerp(o.rotation.z, id === 'a' ? .25 : -.25, q)); })]); if (at.a && at.c) res(); } }); }));
  let r = 2.6, short = false, tt = 0; g.loop(dt => { if ((tt += dt) < .25) return; tt = 0; r += .04 + Math.random() * .06; m.show(short ? (.2 + Math.random() * .1).toFixed(1) + ' Ω' : r.toFixed(2) + ' kΩ'); });
  await g.wait(.7); g.guide('讀到 kΩ 以上，數字慢慢變：沒有短路', '兩極中間隔著膜，電不會直接通過。這樣就可以去接管了。'); g.ok('沒有短路');
  g.whatif('如果讀到接近 0 Ω？', 'short', async () => { short = true; await g.wait(.5); const sp = W.dots(18, .12, '#ffd23f', S); await g.tween(1.5, () => { sp.q.forEach(q => { q.x = U.rnd(-.7, .7); q.z = .75 * K + CZ + U.rnd(-.03, .03); q.y = U.rnd(.2, .3) * K; q.a = Math.random() < .3 ? 1 : 0; }); sp.up(); }, q => q); sp.m.removeFromParent(); return () => { short = false; }; });
  await g.press('量好了，去接管'); g.step(); g.boom([0, .8, 0], 50); await g.wait(1);
}
})();
