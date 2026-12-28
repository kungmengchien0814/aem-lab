// 第 3 關：活化 MEA。3 M KCl 兩天 → 1 M KOH 八小時，中間不能碰純水
(() => {
'use strict';
const { AEM: D, LAB } = window, U = LAB.u, M = D.mix, WD = ['一', '二', '三', '四'];
LAB.level({
  id: 'soak', n: 3, title: '活化 MEA', steps: 8,
  goal: '把 MEA 泡進 3 M KCl 兩天，再換 1 M KOH 八小時，讓膜可以導 OH⁻。',
  simple: '兩天和八小時都快轉。溶液上色是為了好認，實際上是透明的，所以容器一定要貼標籤。',
  keys: ['只泡 MEA，碳紙和鎳氈不用泡。溶液可以多、不能少，整片都要泡到。', '3 M KCl 室溫靜置 2 天，再換 1 M KOH 室溫靜置 8 小時，容器用保鮮膜封住。', '膜不能碰純水。活化完保持 KOH 濕潤，直接組裝；當天來不及就繼續泡 1 M KOH，一週內都可以。'],
  onsite: '先排好時間再開始。例如週一 09:00 泡 KCl，週三 09:00 換 KOH，週三 17:00 起可以組裝。',
  see: {
    low: { t: '沒有整片泡到', why: '露出來的地方沒有活化到。', fix: `KCl 至少 ${M.kcl3.need} mL、KOH 至少 ${M.koh1.need} mL，可以多、不能少。` },
    early: { t: '泡不夠久，活化不完全', why: '膜裡的離子還沒換完。', fix: '3 M KCl 要 2 天，1 M KOH 要 8 小時。' },
    water: { t: '這片膜不能碰純水', why: '沖洗、測漏、保存都一樣，從頭到尾都不碰純水。', fix: '全程只用 KCl 或 KOH 溶液，活化完維持 KOH 濕潤，直接組裝。' },
  },
  async play(g) {
    const W = LAB.world, P = LAB.props, K3 = LAB.kit3, HOME = { at: [0, .34, .22], az: 8, el: 34, w: 3.75, h: 3.3 }, S = g.set3(HOME, { lr: 2.7, who: [1.25, -1.05, -2.9, 1.15] });
    const put = (o, x, y, z, s = 1) => { o.position.set(x, y, z); o.scale.setScalar(s); S.add(o); return o; }, box = put(P.box(), 0, 0, -.2), mea = put(P.mea(), 0, .02, 1.4, .8), pap = put(P.paper(), -1.15, .02, 1.4, .8), fel = put(P.felt(), 1.15, .02, 1.4, .8);
    const bk = put(P.bottle('KCl', '3 M', { band: '#d9c6fb' }), -1.55, 0, -.55), bo = put(P.bottle('KOH', '1 M', { cap: '#c9281a', band: '#bdeefb' }), 1.55, 0, -.55), wt = put(P.bottle('純水', '', { band: '#e8f2f8' }), 3.4, 0, -.5);
    const fill = (ml, c) => box.fill(ml / 460, c), HM = [0, .062, -.2];

    g.guide('把 MEA 拖進盒子', '只有膜需要活化。碳紙和鎳氈不用泡，乾的放旁邊。'); const z = g.zone3('box', [0, .66, -.2], .8, { px: 120, name: '盒子' }); g.point(mea, .3);
    await new Promise(res => [[mea, 'MEA'], [pap, '碳紙'], [fel, '鎳氈']].forEach(([o, n]) => { const it = g.grab(o, { name: n, y: 1.1, tagOff: [0, 0, .5], pad: 14, drop: async () => { if (o !== mea) { g.toast(n + '不用泡，乾的放旁邊'); it.back(); return; } g.drop3(it); g.point(); z.remove(); g.tween(.25, t => o.scale.setScalar(U.lerp(.8, 1.15, t))); await g.fly(o, HM, .35, .3); g.snd.snap(); res(); } }); }));
    W.items.forEach(i => { if (i.tag) i.tag.remove(); }); W.items.clear(); g.fly(pap, [-2.9, 0, 1.4], .5); g.fly(fel, [2.9, 0, 1.4], .5); g.step();

    /* 3 M KCl */
    g.look({ ...HOME, at: [0, .42, -.1], h: 2.9 }, .6); g.guide('倒 3 M KCl，整片都要泡到', `按住 KCl 瓶子倒。最少 ${M.kcl3.need} mL，我們配了 ${M.kcl3.ml} mL。`); const rd = g.read([['v', '倒了', 'mL'], ['n', '最少要', 'mL']]); rd.v(0); rd.n(M.kcl3.need); let ml = 0;
    const w1 = g.whatif('如果倒不夠？', 'low', async () => { const y = mea.position.y; await g.tween(.8, t => { fill(130 * t, '#cbaef8'); mea.position.y = y + .1 * t; mea.rotation.z = .16 * t; }); const a = g.tag3('這一角沒泡到', [.5, .5, -.2], { cls: 'warn' }); await g.wait(1.3); a.remove(); return () => { fill(ml); mea.position.y = y; mea.rotation.z = 0; }; });
    await K3.pour(g, { obj: bk, pose: [-.98, 1.05, -.2, -1.8], from: [-.42, 1.2, -.2], to: [-.3, .2, -.2], color: '#cbaef8', size: .1, label: '按住倒 3 M KCl', f: 800, tick(dt) { ml = Math.min(360, ml + dt * 125); fill(ml, '#cbaef8'); rd.v(ml, ml < 355); return ml >= 360; } }); w1.remove(); rd.el.remove(); g.ok('整片都泡到了'); g.step(); await g.wait(.6);

    /* 保鮮膜 */
    const film = new W.T.Mesh(new W.T.PlaneGeometry(1, 1.78), new W.T.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .34, roughness: .08, side: W.T.DoubleSide, envMapIntensity: 2, depthWrite: false })); film.rotation.x = -Math.PI / 2; film.renderOrder = 6; S.add(film); const roll = put(W.kit(k => k.cyl(.075, 1.9, 0, 0, -.95, '#f3f8ff', { axis: 'z', seg: 20 })), -1.02, .68, -.2);
    const wrap = async auto => { film.visible = roll.visible = true; const set = x => { roll.position.set(x, .68, -.2); const w = Math.max(.01, x + 1.0); film.scale.x = w; film.position.set(-1 + w / 2, .636, -.2); W.dirty(); }; set(-1.02); if (auto) { await g.tween(.7, t => set(-1.02 + 2.06 * t)); roll.visible = false; g.snd.snap(); return; }
      g.guide('用保鮮膜封住', '把滾筒從左邊拖到右邊。封住才不會蒸發、掉東西進去。'); await new Promise(res => { let x = -1.02, fin = false; const done = () => { if (fin) return; fin = true; g.drop3(it); b.remove(); g.tween(.2, t => set(U.lerp(x, 1.04, t))).then(res); }; const it = g.grab(roll, { y: .68, free: true, pad: 30, limit: p => { x = Math.max(x, U.clamp(p.x, -1.02, 1.04)); p.set(x, .68, -.2); set(x); if (x > .95) done(); }, drop() { it.goal = null; } }), b = g.btn('幫我封好', () => { const a = x; g.tween(.6, t => { x = U.lerp(a, 1.04, t); set(x); }).then(done); }, { line: true }); g.point(roll, .3); }); g.point(); roll.visible = false; g.snd.snap(); g.ok('封好了'); };
    film.visible = roll.visible = false; await wrap(); g.step();

    /* 靜置：白天黑夜 */
    const clock = g.tag3('', [0, 1.55, -.2], { cls: 'num' }), day = h => { const t = 9 + h, d = Math.floor(t / 24); clock.set(`週${WD[d]} ${String(Math.floor(t % 24)).padStart(2, '0')}:00`); K3.day(t % 24); }; g.guide('室溫靜置 2 天', '按住快轉。看外面天黑、天亮兩次。'); g.look({ ...HOME, at: [0, .75, -.2], el: 24, h: 2.8 }, .8);
    const w2 = g.whatif('如果只泡一天？', 'early'), w3 = g.whatif('如果用純水沖一下？', 'water', () => rinse(g, wt, mea, W, P, S, film));
    await K3.ff(g, '按住快轉 2 天', D.soak.kcl, 5.2, day); w2.remove(); g.ok('2 天到了'); g.step();

    /* 1 M KOH */
    g.guide('倒掉 KCl，直接換 1 M KOH', '不用沖洗，中間不要碰到純水。'); await g.press('倒掉 KCl'); film.visible = false; g.snd.pour(); await g.tween(.8, t => fill(360 * (1 - t))); g.guide('倒 1 M KOH', `按住 KOH 瓶子倒。最少 ${M.koh1.need} mL，我們配了 ${M.koh1.ml} mL。`); let k = 0;
    await K3.pour(g, { obj: bo, pose: [.98, 1.05, -.2, 1.8], from: [.42, 1.2, -.2], to: [.3, .15, -.2], color: '#7fd9f2', size: .1, label: '按住倒 1 M KOH', f: 800, tick(dt) { k = Math.min(150, k + dt * 60); fill(k * 1.35, '#7fd9f2'); return k >= 150; } }); g.step(); await wrap(true);
    g.guide('再靜置 8 小時', '週三早上換的，傍晚就好了。'); await K3.ff(g, '按住快轉 8 小時', D.soak.koh, 2.6, h => day(48 + h)); g.ok('活化好了'); g.step(); W.theme(); await g.wait(.8);

    /* 拿出來 */
    clock.remove(); film.visible = false; w3.remove(); g.look(HOME, .7); g.guide('拿出來，不沖水，濕濕的直接去組裝', '把 MEA 拖到右前方的盤子。今天來不及裝，就繼續泡在 1 M KOH，一週內都可以。'); const tray = put(W.kit(k => { k.box(1.5, .05, 1.35, 0, 0, 0, '#f0b91c', { c: .02 }); }), .95, 0, 1.35, .9); g.zone3('t', [.95, .2, 1.35], .55, { px: 110, name: '盤子' }); g.whatif('如果用純水沖乾淨？', 'water', () => rinse(g, wt, mea, W, P, S, film));
    await new Promise(res => { const it = g.grab(mea, { name: 'MEA', y: 1, pad: 24, drop: async () => { g.drop3(it); W.zones.get('t').off = true; await g.fly(mea, [.95, .06, 1.35], .3, .1); g.snd.snap(); res(); } }); g.point(mea, .5); }); g.point(); g.step(); g.ok('可以去組裝了'); g.boom([.95, .4, 1.35], 60); await g.wait(1.6);
  },
});

/* 純水沖到膜：膜變白、皺起來 */
async function rinse(g, wt, mea, W, P, S, film) {
  const f0 = film.visible; film.visible = false; const p0 = wt.position.clone(), y0 = mea.position.y; await g.fly(wt, [1.05, 1.15, -.2], .5); g.snd.pour(); const d = W.dots(26, .1, '#dff1fb', S), cs = []; mea.traverse(m => { if (m.isMesh && m.material.color && !m.material.map) cs.push([m.material, m.material.color.clone()]); }); const wh = new W.T.Color('#e9edf2'); d.q.forEach((q, i) => { q.t = i / 26; });
  await g.tween(1.9, t => { wt.rotation.z = 1.75 * Math.min(1, t * 4); d.q.forEach(q => { q.t = (q.t + .03) % 1; q.x = .5 - .3 * q.t; q.y = 1.2 - .95 * q.t * q.t; q.z = -.2 + Math.sin(q.t * 9) * .05; q.a = t > .22 ? 1 : 0; }); d.up(); const k = Math.max(0, t - .3) / .7; cs.forEach(([m, c]) => m.color.copy(c).lerp(wh, k * .75)); mea.rotation.set(Math.sin(t * 20) * .05 * k, 0, Math.sin(t * 14) * .09 * k); }, t => t); d.m.removeFromParent();
  return () => { wt.position.copy(p0); wt.rotation.z = 0; cs.forEach(([m, c]) => m.color.copy(c)); mea.rotation.set(0, 0, 0); mea.position.y = y0; film.visible = f0; W.dirty(); };
}
})();
