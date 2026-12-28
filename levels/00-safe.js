// 第 0 關：安全與穿戴。幫主角穿防護具、把 5 個危險處理好、按 EMO
(() => {
'use strict';
const { LAB } = window, U = LAB.u;
LAB.level({
  id: 'safe', n: 0, title: '安全與穿戴', steps: 8,
  goal: '穿好防護具，把測試區的 5 個危險處理好，再認識緊急停止。',
  simple: '測試台是示意，按鈕的位置和外觀和實機不一樣。',
  keys: ['碰 KOH 一定要戴手套（PVC、乳膠或丁腈）和護目鏡。', 'H₂ 和 O₂ 排氣各走一條，不能併在一起；實驗站 30 m 內不能有火源。', '測試區不放金屬和食物，電源供應器上面不放東西。出事按 EMO：加熱、供液、電源一起停。'],
  onsite: '第一次進實驗室，先問老師或學長兩件事：EMO 在哪裡，KOH 噴到眼睛或皮膚要去哪裡沖水。',
  see: {
    splash: { t: 'KOH 噴到臉上了', why: '配藥、接管、拆治具都可能噴出來，眼睛最脆弱。', fix: '只要碰得到 KOH，就戴手套和護目鏡。噴到要去哪裡沖水，進實驗室第一天就先問清楚。' },
    cloth: { t: '布手套會吸液體', why: 'KOH 會滲進去，一直貼在皮膚上。', fix: '戴 PVC、乳膠或丁腈手套。' },
  },
  async play(g) {
    const W = LAB.world, P = LAB.props, T = W.T;
    /* 穿戴 */
    let S = g.set3({ at: [.2, .98, 0], az: 6, el: 9, w: 2.75, h: 2.7 }, { room: false, who: false, lr: 2.2, lat: [0, .5, 0] }); const c = W.C;
    W.kit(k => { k.lathe([[0, 0], [1.75, 0], [1.75, .14], [1.68, .2], [0, .2]], 0, -.2, 0, '#c9ced9', { seg: 6 }); k.box(.95, .82, .62, 1.12, 0, .1, '#e4e7ed', { c: .03 }); k.box(1.02, .05, .7, 1.12, .82, .1, '#ffffff'); [-2.3, -1.1, .1, 1.3, 2.5].forEach(x => { k.box(1.12, 3, .7, x, -.1, -2.4, c.wall, { m: 'ghost', c: .03 }); k.box(.04, .3, .05, x + .4, 1.4, -2.04, c.wall2, { m: 'ghost' }); }); }, 0, 0, 0, S);
    const p = P.person({ gear: false }); p.g.scale.setScalar(1.36); p.g.position.set(-.42, 0, 0); S.add(p.g); g.who = p; g.loop(dt => p.up(dt));
    const gg = P.goggles(), gl = P.glove('#3f86e6'); gg.scale.setScalar(1.36); gg.position.set(.98, .98, .2); gl.scale.setScalar(1.25); gl.position.set(1.42, .87, .2); S.add(gg, gl);
    g.guide('要碰 KOH 了，先幫他戴護目鏡', '把護目鏡拖到臉上。'); const zf = g.zone3('face', [-.42, 1.7, .4], .3, { up: 1, px: 90, name: '臉' }), zh = [.5, -.5].map((x, i) => g.zone3('hand' + i, [-.42 + x * .8, .64, .2], .2, { up: 1, px: 74, name: '手', off: true }));
    const w1 = g.whatif('如果沒戴護目鏡？', 'splash', async () => { const d = W.dots(34, .1, '#7fd9f2', S); d.q.forEach(q => Object.assign(q, { x: 1, y: .9, z: .7, a: 1, k: U.rnd(0, .5), jx: U.rnd(-.18, .18), jy: U.rnd(-.18, .18) })); await g.tween(1.5, t => { d.q.forEach(q => { const u = U.clamp((t - q.k * .5) * 2.2); q.x = U.lerp(1, -.42, u) + q.jx * u; q.y = U.lerp(.9, 1.68, u) + Math.sin(u * Math.PI) * .35 + q.jy * u; q.z = U.lerp(.7, .38, u); }); d.up(); }, t => t); return () => d.m.removeFromParent(); });
    await new Promise(res => { const it = g.grab(gg, { name: '護目鏡', face: true, at: [-.42, 1.7, .4], tagOff: [0, -.24, 0], pad: 20, zones: ['face'], drop: async () => { g.drop3(it); zf.remove(); await g.fly(gg, [-.42, 1.7, .32], .2); gg.visible = false; p.gear(1, 0); g.snd.snap(); res(); } }); g.point(gg, .3); }); w1.remove(); g.ok('護目鏡戴好了'); g.step();
    zh.forEach(z => { z.off = false; }); g.guide('再戴手套', 'PVC、乳膠或丁腈都可以。把手套拖到手上。'); const w2 = g.whatif('如果戴棉布手套？', 'cloth', async () => { const m = P.glove('#e9dfc6'); m.scale.setScalar(1.7); m.position.set(.35, .75, .7); S.add(m); const d = W.dots(16, .1, '#35c3ee', S); d.q.forEach(q => Object.assign(q, { x: .35 + U.rnd(-.12, .12), z: .85, y: U.rnd(1.1, 1.6), v: 0 })); await g.tween(1.6, t => { d.q.forEach(q => { q.v += .003; q.y = Math.max(.9, q.y - q.v); q.a = q.y > .9 ? 1 : 0; }); d.up(); m.traverse(n => { if (n.isMesh && n.material === W.mats.paint) n.material = W.mats.paint.clone(); if (n.isMesh && n.material.color) n.material.color.setRGB(1 - .5 * t, 1 - .12 * t, 1); }); }, t => t); await g.wait(.4); return () => { m.removeFromParent(); d.m.removeFromParent(); }; });
    await new Promise(res => { const it = g.grab(gl, { name: '丁腈手套', face: true, at: [0, .7, .3], tagOff: [0, -.2, 0], pad: 20, zones: ['hand0', 'hand1'], drop: async () => { g.drop3(it); zh.forEach(z => z.remove()); await g.fly(gl, [-.02, .64, .2], .2); gl.visible = false; p.gear(1, 1); g.snd.snap(); res(); } }); g.point(gl, .5); }); g.point(); w2.remove(); g.ok('穿好了，可以進測試區'); g.step(); await g.wait(1.5);

    /* 找危險 */
    const HOME = { at: [.1, 1.75, -.2], az: 15, el: 15, w: 6.1, h: 5 }; S = g.set3(HOME, { bw: 13, bd: 6, lr: 4.6, who: [-3.4, -1.2, -3.6, 1.7] }); g.clear(); const put = (o, x, y, z, s = 1, r = 0) => { o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = r; S.add(o); return o; };
    const st = put(P.stand(), 0, 0, -.8), cu = put(P.cellUp(), -.15, .06, 1.35, .78, -.4); W.kit(k => k.box(1.9, .06, 1.2, 0, 0, 0, '#f0b91c'), -.15, 0, 1.35, S);
    const cup = put(P.cup(), .75, 3.1, -.8, 1.25), wr = put(P.wrench(), .5, .08, 1.75, .8, .5), lu = put(P.lunch(), 1.95, 0, 1.45, 1.2, -.3), bu = put(P.burner(), -2.35, 0, 1.5, 1.25); g.loop(() => bu.up(g.time));
    const white = () => W.std({ color: '#f4f6fa', roughness: .3 }), VA = new T.Group(), VB = new T.Group(), pipe = (G, pts) => { const m = W.cone(pts, .1, white(), { t: .3 }); m.castShadow = true; G.add(m); }; pipe(VA, [[1.75, 1.7, -1.9], [1.75, 2.9, -1.9], [2.05, 3.4, -1.9], [2.05, 4.4, -1.9]]); pipe(VA, [[2.35, 1.7, -1.9], [2.35, 2.9, -1.9], [2.05, 3.4, -1.9], [2.05, 4.4, -1.9]]); pipe(VB, [[1.75, 1.7, -1.9], [1.75, 4.4, -1.9]]); pipe(VB, [[2.35, 1.7, -1.9], [2.35, 2.7, -1.9], [2.75, 3.1, -1.9], [4.4, 3.1, -1.9]]); VB.visible = false; S.add(VA, VB); g.tag3('H₂', [1.62, 2.1, -1.8], { cls: 'plain' }); g.tag3('O₂', [2.5, 2.1, -1.8], { cls: 'plain' });
    g.guide('這裡有 5 個危險，點一下把它處理好', '看看排氣管、火源、電池旁邊、機台上面。找不到會有箭頭提示。'); const rd = g.read([['n', '處理好的', '／5']]); let n = 0, idle = 0; rd.n(0);
    const away = (o, y = 1.4) => g.tween(.5, t => { o.position.y += .03; o.scale.multiplyScalar(1 - .06 * t); if (t >= 1) o.visible = false; }); const HZ = [[cup, '電源供應器上面不要放東西', () => away(cup)], [wr, '金屬會讓兩極導通，工具要收走', () => away(wr)], [lu, '測試區不放食物', () => away(lu)], [bu, '30 m 內不能有火源', () => away(bu)], [VA, 'H₂ 和 O₂ 要分開排，出口離 3 m 以上', async () => { VA.visible = false; VB.visible = true; W.dirty(); }]];
    await new Promise(res => { const its = HZ.map(([o, t, f]) => { const it = g.tap3(o, async () => { it.remove(); it.done = 1; g.point(); idle = 0; g.snd.good(); g.guide(t, `處理好了，還有 ${4 - n} 個。`); n++; rd.n(n); g.step(); await f(); if (n === 5) { stop(); await g.wait(1.6); res(); } }, { pad: 16 }); it.o = o; return it; }); const stop = g.loop(dt => { idle += dt; if (idle > 7) { const i = its.find(q => !q.done); if (i) g.point(i.o === VA ? [2.05, 3.5, -1.9] : i.o, i.o === VA ? .5 : .75); } }); });

    /* EMO */
    rd.el.remove(); g.look({ at: [-1.05, 1.95, 0], az: 6, el: 6, w: 2.1, h: 1.9 }, 1); g.guide('突然要緊急停止，就拍下 EMO', '紅色大按鈕。加熱、供液、電源會一次全部停掉。'); g.point(st.emo, .5);
    await new Promise(res => { const it = g.tap3(st.emo, () => { it.remove(); g.point(); res(); }, { pad: 34, aria: 'EMO 緊急停止' }); }); g.snd.clack(); try { navigator.vibrate && navigator.vibrate(60); } catch (e) {} await g.tween(.2, t => { st.emo.position.z = -.0 + 1.06 - .06 * Math.sin(t * Math.PI); }); st.psu.show('OFF'); const glow = W.mesh(new T.SphereGeometry(.17, 16, 12), new T.MeshBasicMaterial({ color: '#ff4b26', transparent: true, opacity: .55 }), -1.25, 3.2, -.3, S); g.look(HOME, .9); g.ok('加熱、供液、電源都停了'); g.step(); g.loop(() => { glow.material.opacity = .35 + .3 * Math.sin(g.time * 6); }); await g.wait(2);
  },
});
})();
