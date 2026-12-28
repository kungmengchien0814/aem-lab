// 第 2 關：配藥。3 M KCl（溶解變冷）→ 1 M KOH（換算純度、PP 容器、先水後鹼、慢慢加）
(() => {
'use strict';
const { AEM: D, LAB } = window, U = LAB.u, k3 = D.mix.kcl3, k1 = D.mix.koh1, FL = -Math.PI / 2;
LAB.level({
  id: 'mix', n: 2, title: '配藥', steps: 10,
  goal: '配好活化要用的兩瓶：3 M KCl 360 mL、1 M KOH 150 mL。',
  simple: '溫度變化的快慢是示意，溶液上色是為了好認。真的配藥要戴手套和護目鏡。',
  keys: [`克數＝濃度 × 體積（L）× 分子量 ÷ 純度。3 M KCl 360 mL 秤 ${k3.g} g；1 M KOH 150 mL 純的要 ${k1.g} g，再除以瓶上的純度。`, 'KOH 用 PP 或 PTFE 容器。先放水，再把 KOH 慢慢加進水裡，會放熱。', 'KCl 溶解會變冷，KOH 會變熱。都等回到室溫，再加水到刻度。'],
  onsite: '先看 KOH 瓶子上的純度再算。每一瓶可能不一樣，不要直接抄別人的克數。',
  see: {
    coldfill: { t: '回到室溫後，超過刻度了', why: 'KCl 溶解會吸熱，溶液變冷，體積比較小。回到室溫就會漲過刻度，濃度變稀。', fix: '攪久一點，等溶液回到室溫，再加水到 360 mL。' },
    hotfill: { t: '冷下來後，不到刻度了', why: '熱的液體體積比較大，冷下來就變少，濃度會偏高。', fix: '先等它冷卻，再加水到 150 mL。' },
    glass: { t: '玻璃會被鹼液慢慢侵蝕', why: '鹼液長時間裝在玻璃裡，玻璃會受損。', fix: 'KOH 用 PP 或 PTFE 容器。KCl 才可以用玻璃燒杯。' },
    order: { t: '水倒在 KOH 上，會噴濺', why: 'KOH 溶解會放很多熱。水倒在一堆 KOH 上，熱集中在一起。', fix: '先放一部分純水，再把 KOH 慢慢加進水裡。' },
    hot: { t: '加太快，溶液燙到快噴出來', why: 'KOH 溶解會放熱，一次倒太多，熱來不及散掉。', fix: '加一點、停一下，看溫度降下來再加。' },
  },
  async play(g) {
    const W = LAB.world, P = LAB.props, K3 = LAB.kit3, S = g.set3({ at: [.05, .72, 0], az: 6, el: 19, w: 3.15, h: 2.7 }, { lr: 2.4, who: [1.2, -1.05, -2.8, 1.15] }), put = (o, x, y, z, s = 1, ry = 0) => { o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = ry; S.add(o); return o; };
    const bal = put(P.balance(), .45, 0, .1, 1.05), bt = put(P.bottle('KCl', '氯化鉀', { band: '#e6dafb' }), -.95, 0, .1, 1, .15), bk = put(P.vessel(.42, 1.15, { marks: [[.45, '180'], [.9, '360', 1]] }), 2.6, 0, -.1), th = put(P.thermo(), 3.3, 0, -.15, .8);
    const heap = W.kit(k => k.lathe([[0, 0], [.4, 0], [.24, .14], [.08, .2], [0, .205]], 0, 0, 0, '#ffffff', { smooth: true, seg: 22 }), .45, .42, -.03, S); heap.scale.setScalar(.001);
    const weigh = async (b, target, o) => { let m = 0; const boat = heap; await K3.pour(g, { obj: b, pose: [-.12, 1.02, .02, -1.92], from: [.36, 1.28, .02], to: [.45, .45, -.03], color: o.c, size: o.size, label: o.label, f: 4200, tick(dt) { const l = target - m; m = Math.min(target, m + dt * (l > target * .13 ? target / 2.7 : target / 13)); bal.show(m.toFixed(2) + ' g'); const s = Math.sqrt(m / target) * o.hs; boat.scale.set(s, s, s); W.dirty(); return m >= target; } }); g.snd.good(); };

    /* 3 M KCl */
    g.guide(`按住 KCl 瓶子，倒 ${k3.g} g 到秤上`, '快到的時候會變慢，到了就自動停。'); const eq = g.html(`3 mol/L × 0.36 L × 74.55 ＝ <mark>${k3.g} g</mark>`, 'card eq');
    await weigh(bt, k3.g, { c: '#ffffff', size: .07, label: '按住倒 KCl', hs: 1 }); g.step(); await g.wait(.4); eq.remove();
    // 移到燒杯
    g.fly(bal, [-1.05, 0, .25], .7); g.fly(heap, [-1.05, .42, .12], .7); g.fly(bt, [-2.6, 0, -.4], .7); g.fly(bk, [.35, 0, 0], .7); await g.fly(th, [1.15, 0, -.1], .7); th.temp(.55); const ym = th.mark(.55, ''); g.tag3('室溫', [1.42, ym * .8, -.1], { cls: 'plain' });
    let ml = 250; const fill = (v, c) => bk.fill(v / 400, c); await g.tween(.5, t => fill(250 * t, '#dcebf4'));
    g.guide('把秤好的 KCl 拖進燒杯', '燒杯裡先放了一部分純水。'); const z = g.zone3('b', [.35, 1.2, 0], .46, { px: 110, name: '燒杯' });
    await new Promise(res => { const it = g.grab(heap, { name: 'KCl', y: 1.35, pad: 26, tagOff: [0, .3, 0], drop: async () => { g.drop3(it); z.remove(); await g.fly(heap, [.35, 1.3, 0], .15); g.snd.pour(); await g.tween(.5, t => { heap.position.y = 1.3 - 1.15 * t; heap.scale.setScalar(1 - .5 * t); }); res(); } }); }); g.step();
    const rod = W.kit(k => k.cyl(.035, 1.7, 0, 0, 0, '#ffffff', { m: 'glass' }), .35, .08, 0, S), gr = W.dots(34, .075, '#ffffff', S); gr.q.forEach(q => Object.assign(q, { r: U.rnd(.05, .33), t: U.rnd(0, 6.3), y: .06, a: 1 })); heap.scale.setScalar(.001);
    g.guide('按住攪拌，把它攪到溶解', 'KCl 溶解會吸熱，看溫度計往下掉。'); let p = 0, T0 = .55;
    await K3.ff(g, '按住攪拌', 1, 3.4, v => { p = v; const a = v * 34; rod.position.set(.35 + Math.cos(a) * .2, .08, Math.sin(a) * .2); rod.rotation.set(Math.sin(a) * .16, 0, -Math.cos(a) * .16); gr.q.forEach((q, i) => { q.t += .09; q.x = .35 + Math.cos(q.t) * q.r; q.z = Math.sin(q.t) * q.r; q.y = .07 + (v > .02 ? Math.abs(Math.sin(q.t * .7 + i)) * .5 : 0); q.a = i / 34 > v ? 1 : 0; }); gr.up(); T0 = .55 - .33 * Math.sin(v * Math.PI / 2); th.temp(T0); if (v > .5) fill(ml, '#cbaef8'); }); g.ok('溶解了，但是變冷了'); g.step();
    g.guide('等它回到室溫', '還是冷的就加水到刻度，回溫後會超過。'); const w1 = g.whatif('如果還是冷的就加水？', 'coldfill', async () => { await g.tween(.8, t => fill(U.lerp(250, 360, t))); await g.wait(.4); await g.tween(1.2, t => { th.temp(U.lerp(.22, .55, t)); fill(360 + 26 * t); }, t => t); await g.wait(.6); return () => { fill(250); th.temp(T0); }; });
    await K3.ff(g, '按住快轉時間', 1, 2, v => th.temp(U.lerp(.22, .55, v))); w1.remove(); g.step();
    const wat = put(P.bottle('純水', '', { band: '#dcebf4' }), -.35, 0, .75, .85, .1); g.fly(bal, [-2.6, 0, 0], .5); g.guide('加純水到紅色的線，360 mL', '按住瓶子倒，到線會自動停。');
    await K3.pour(g, { obj: wat, pose: [-.42, 1.25, .1, -1.75], from: [.12, 1.42, .06], to: [.33, .9, 0], color: '#cfeaf7', size: .07, label: '按住加純水', f: 900, tick(dt) { ml = Math.min(360, ml + dt * 52); fill(ml); return ml >= 360; } }); g.ok('3 M KCl 配好了'); g.step(); await g.wait(1);

    /* 1 M KOH */
    [bk, th, wat, rod].forEach(o => g.fly(o, [o.position.x + 3.6, o.position.y, o.position.z], .7)); W.tags.querySelectorAll('.plain').forEach(e => e.remove()); await g.wait(.7);
    const pur = U.pick([.85, .95]), need = +D.grams('KOH', 1, 150, pur).toFixed(2), koh = put(P.bottle('KOH', '氫氧化鉀', { cap: '#c9281a' }), 0, 0, .1, 1.45); P.tx(koh, `純度 ${pur * 100}%`, .22, 0, .52, -.357, { r: [0, Math.PI, 0] }); P.tx(koh, '看這裡', .13, 0, .3, -.357, { r: [0, Math.PI, 0], f: 'system-ui,"PingFang TC"', wt: 600 });
    g.look({ at: [0, .85, 0], az: 0, el: 12, w: 2.3, h: 2.2 }, .6); g.guide('換 1 M KOH。把瓶子轉過來，找純度', '左右拖瓶子就會轉。純度寫在背面。');
    await new Promise(res => { let fin = false; const cv = document.querySelector('#gl'); let x0 = null, r0 = 0; const dn = e => { x0 = e.clientX; r0 = koh.rotation.y; }, mv = e => { if (x0 === null) return; koh.rotation.y = r0 + (e.clientX - x0) * .016; W.dirty(); chk(); }, up = () => { x0 = null; }; const chk = () => { const a = Math.cos(koh.rotation.y - Math.PI); if (a > .93 && !fin) { fin = true; off(); res(); } }, off = () => { cv.removeEventListener('pointerdown', dn); cv.removeEventListener('pointermove', mv); cv.removeEventListener('pointerup', up); b.remove(); }; W.orbit(0); cv.addEventListener('pointerdown', dn); cv.addEventListener('pointermove', mv); cv.addEventListener('pointerup', up); const b = g.btn('幫我轉到背面', async () => { const a = koh.rotation.y; await g.tween(.6, t => { koh.rotation.y = U.lerp(a, Math.PI, t); }); chk(); }, { line: true }); });
    await g.spin(koh, 'y', Math.PI, .25); W.orbit(34); g.snd.good(); g.step(); g.guide(`這瓶純度 ${pur * 100}%，要秤 ${need} g`, '瓶子裡不全是 KOH，純度越低就要多秤一點。拉拉看下面的純度。');
    const c1 = g.html('', 'card eq'), sl = g.slider({ label: '瓶上的純度', min: 80, max: 100, step: 1, value: pur * 100, unit: '%', on: v => show(v) }), show = v => { c1.innerHTML = `${k1.g} g ÷ ${(v / 100).toFixed(2)} ＝ <mark>${(1 * .15 * D.mw.KOH / (v / 100)).toFixed(2)} g</mark>`; }; show(pur * 100); await g.press(`照這瓶，秤 ${need} g`); sl.el.remove(); c1.remove();
    koh.rotation.y = .15; g.fly(koh, [-.95, 0, .1], .5); g.tween(.5, t => koh.scale.setScalar(U.lerp(1.45, 1, t))); g.fly(bal, [.45, 0, .1], .5); heap.position.set(.45, .42, -.03); bal.show('0.00 g'); g.look({ at: [.05, .72, 0], az: 6, el: 19, w: 3.15, h: 2.7 }, .6); await g.wait(.6);
    g.guide(`按住 KOH 瓶子，倒 ${need} g`, '一樣到了會自動停。'); await weigh(koh, need, { c: '#ffffff', size: .13, label: '按住倒 KOH', hs: .8 }); g.step(); await g.wait(.3);

    const pp = put(P.vessel(.42, 1.05, { pp: 1, marks: [[.45, '75'], [.88, '150', 1]] }), 2.6, 0, 0), glb = put(P.vessel(.42, 1.05, {}), 3.6, 0, 0); g.fly(koh, [-2.7, 0, -.3], .6); g.fly(bal, [-1.05, 0, .25], .6); g.fly(heap, [-1.05, .42, .12], .6); g.fly(pp, [.35, 0, 0], .6); wat.position.set(-.35, 0, .8); th.position.set(1.15, 0, -.1); th.temp(.3); const yr = th.mark(.3, ''), yh = th.mark(.86, '', '#ffb3a4'); g.tag3('室溫', [1.42, yr * .8, -.1], { cls: 'plain' }); g.tag3('太燙', [1.42, yh * .8, -.1], { cls: 'plain' }); await g.wait(.6);
    let kv = 0; const fk = (v, c) => pp.fill(v / 170, c), splash = async () => { const d = W.dots(30, .12, '#7fd9f2', S); d.q.forEach(q => Object.assign(q, { x: .35, y: .9, z: 0, a: 1, vx: U.rnd(-1, 1), vy: U.rnd(1.5, 3), vz: U.rnd(-.6, 1) })); await g.tween(1.1, t => { d.q.forEach(q => { q.vy -= .1; q.x += q.vx * .016; q.y += q.vy * .016; q.z += q.vz * .016; q.a = 1 - t; }); d.up(); }, t => t); d.m.removeFromParent(); };
    g.guide('用 PP 容器，先倒純水', '一定先放水，再加 KOH。按住純水瓶倒。'); const a1 = g.whatif('如果先放 KOH 再倒水？', 'order', async () => { const h2 = heap.clone(); h2.position.set(.35, .05, 0); S.add(h2); await g.wait(.4); await g.tween(.6, t => { fk(30 * t, '#7fd9f2'); th.temp(U.lerp(.3, 1, t)); }); await splash(); h2.removeFromParent(); return () => { fk(kv); th.temp(.3); }; }), a2 = g.whatif('如果用玻璃裝？', 'glass', async () => { g.fly(pp, [.35, 0, -1.5], .4); await g.fly(glb, [.35, 0, 0], .5); glb.fill(.6, '#7fd9f2'); await g.wait(1.2); return () => { g.fly(glb, [3.6, 0, 0], .4); g.fly(pp, [.35, 0, 0], .4); }; });
    await K3.pour(g, { obj: wat, pose: [-.42, 1.2, .1, -1.75], from: [.12, 1.36, .06], to: [.33, .3, 0], color: '#cfeaf7', size: .07, label: '按住倒純水', f: 900, tick(dt) { kv = Math.min(105, kv + dt * 48); fk(kv, '#dcebf4'); return kv >= 105; } }); a1.remove(); a2.remove(); g.step();
    g.guide('把 KOH 慢慢加進水裡', '按住就加，放開就停。快到「太燙」就放手，等它降下來。'); let left = need, T1 = .3, on = false, warn = false; const pellets = W.dots(10, .12, '#ffffff', S); pellets.q.forEach((q, i) => { q.t = i / 10; }); const rd = g.read([['m', '還剩', 'g', 2]]); rd.m(left);
    await new Promise(res => { const h = g.hold('按住加 KOH', { down() { on = true; }, up() { on = false; } }), stop = g.loop(dt => { if (g.busy) on = false; T1 += ((on ? .33 : 0) - (T1 - .3) * (on ? .1 : .42)) * dt; th.temp(T1); if (on) { left = Math.max(0, left - dt * need / 6); rd.m(left); heap.scale.setScalar(Math.max(.001, Math.sqrt(left / need) * .8)); if (left < need * .85) fk(kv, '#7fd9f2'); } pellets.q.forEach(q => { q.t += dt * 1.7; if (q.t > 1) { q.t -= 1; q.on = on; q.x = .35 + U.rnd(-.12, .12); q.z = U.rnd(-.12, .12); } q.y = 1.5 - 1.1 * q.t * q.t; q.a = q.on ? 1 : 0; }); pellets.up(); if (T1 > .84 && !warn) { warn = true; on = false; h.release(); g.see('hot', splash).then(() => { T1 = .5; warn = false; }); } if (left <= 0) { stop(); h.remove(); pellets.m.removeFromParent(); res(); } }); });
    rd.el.remove(); g.ok('全部溶解了，是熱的'); g.step(); g.guide('等它冷卻', '趁熱加水到刻度，冷下來就不夠了。'); const w2 = g.whatif('如果趁熱加水？', 'hotfill', async () => { await g.tween(.8, t => fk(U.lerp(105, 150, t))); await g.wait(.3); await g.tween(1.2, t => { th.temp(U.lerp(T1, .3, t)); fk(150 - 12 * t); }, t => t); await g.wait(.6); return () => { fk(105); th.temp(T1); }; });
    await K3.ff(g, '按住快轉時間', 1, 2, v => th.temp(U.lerp(T1, .3, v))); w2.remove(); g.guide('加純水到紅色的線，150 mL', '到線會自動停。');
    await K3.pour(g, { obj: wat, pose: [-.42, 1.2, .1, -1.75], from: [.12, 1.36, .06], to: [.33, .7, 0], color: '#cfeaf7', size: .07, label: '按住加純水', f: 900, tick(dt) { kv = Math.min(150, kv + dt * 26); fk(kv); return kv >= 150; } }); g.step(); g.ok('兩瓶都配好了'); g.boom([.35, 1.2, 0], 60); await g.wait(1.6);
  },
});
})();
