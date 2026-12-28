// 第 11 關：停機與保存。停電供 → 停燃料 → 歸零 → 關電腦 → 關系統電源 → 關液體來源 → 氮氣收尾 → 關電閘 → 收 MEA
(() => {
'use strict';
const { AEM: D, LAB } = window, U = LAB.u, N = D.n2, H = D.heat;
LAB.level({
  id: 'stop', n: 11, title: '停機與保存', steps: 13,
  goal: '照順序把電、KOH、設備和氮氣關掉，再把 MEA 收好。',
  simple: '氮氣吹掃和放氣的時間縮短了。控制畫面重新畫過，只留用得到的按鈕。',
  keys: ['先停止電供，再停止燃料。停止燃料會自動停加熱、停泵，再用氮氣吹掃。', '關機跟開機反過來：先關電腦，再關 SYSTEM POWER SWITCH，接著收氮氣，最後關電閘。', '電池拆下來，MEA 泡 1 M KCl，密封、貼標籤。碳紙和鎳氈另外收。'],
  onsite: '要用 DI 水沖洗管路的話，一定要先把電池拆掉。',
  see: {
    order: { t: '電還在通，KOH 卻停了', why: '電池裡的 KOH 沒有補進來，膜可能會乾掉、受損。', fix: '先按停止電供，電流歸零了，再按停止燃料。' },
    di: { t: '純水會流進電池，碰到膜', why: '管路和電池是通的，這片膜不能碰純水。', fix: '要用 DI 水沖管路，先把電池拆掉。' },
    water: { t: '保存也不能用純水', why: '這片膜從頭到尾都不能泡純水。', fix: '泡 1 M KCl，密封起來。下次要用之前，再泡 1 M KOH 8 小時。' },
  },
  async play(g) {
    const W = LAB.world, P = LAB.props, K = LAB.kit3, T = W.T, tap = (o, pad = 30) => new Promise(r => { const i = g.tap3(o, () => { i.remove(); g.point(); r(); }, { pad }); });

    /* 停電供、停燃料 */
    const LK = { at: [.35, 1.4, .1], az: 13, el: 14, w: 3.7, h: 4 }; g.set3(LK, { bw: 11, bd: 6, bz: -.4, lr: 3.4, lat: [.2, 0, 0], who: [-2.7, -1.1, -3.7, 1.5] }); const lp = K.loop(g, { pc: false }); lp.set({ pump: 1, heat: 1, I: 25 }); lp.st.temp(H.sv);
    const so = K.soft(g, { cmds: [['eo', '停止電供'], ['fo', '停止燃料']] }), wo = g.whatif('如果先停燃料？', 'order', async () => { lp.set({ pump: 0 }); const a = g.tag3('KOH 沒有流了', [.1, 1.95, 1.2], { cls: 'warn' }); await g.wait(2); a.remove(); return () => lp.set({ pump: 1 }); });
    await K.ask(g, so, 'eo', '先按「停止電供」', '電先停，氣泡就會停。'); wo.remove(); g.snd.tone(330, .5, { type: 'sine', v: .1, to: 180 }); await g.tween(.7, t => lp.set({ I: Math.round(25 * (1 - t) * 10) / 10 })); g.ok('電流歸零了'); g.step(); await g.wait(.8);
    await K.ask(g, so, 'fo', '再按「停止燃料」', '會自動停加熱、停泵，再用氮氣把正負極吹一遍。'); so.remove(); lp.set({ pump: 0, heat: 0, n2: 1, liq: false }); g.snd.hiss(); const a1 = g.tag3('氮氣吹掃中', [.95, 2.36, -.5], { cls: 'good' }); await g.tween(2.8, t => lp.st.temp(H.sv - 8 * t), t => t); a1.remove(); lp.set({ n2: 0 }); g.guide('吹掃好了', '想多吹一次，可以按「啟用氮氣吹掃」，預設 60 秒。'); g.step(); await g.press('下一步');
    g.guide('四個設定值都歸零，按儲存', '電流、電壓、流量、溫度，按 − 就會變成 0。'); await new Promise(r => { const s = K.soft(g, { fields: [['i', 'Current-SV', '電流設定值', 25, 'A'], ['v', 'Voltage-SV', '電壓設定值', 2, 'V', v => v.toFixed(1)], ['f', 'Po. Reservoir Pump Flow', '陽極泵浦流量', D.flow.use, 'mL/min'], ['t', 'Po. Heater T-SV', '加熱溫度', H.sv, '°C']].map(([k, en, zh, v, unit, fmt]) => ({ k, en, zh, v, unit, fmt, list: [0, v] })), save: v => { if (v.i || v.v || v.f || v.t) { g.toast('還有設定值沒歸零'); return; } s.remove(); r(); } }); }); g.ok('都歸零了'); g.step(); await g.wait(.8);

    /* 電腦、系統電源、液體來源 */
    g.clear(); const S = g.set3({ at: [-2.4, .85, .5], az: 18, el: 9, w: 2.15, h: 1.6 }, { bw: 11, bd: 7.6, bz: -1, lr: 3.8, lat: [0, 0, -.4], who: [2.3, -1.1, -5.2, 1.6] }), st = P.stand(); S.add(st); st.power(1); st.psu.show('0.0 A'); const scr = f => { st.pc.draw(f); W.dirty(); }, desk = x => { x.fillStyle = '#24407e'; x.fillRect(0, 0, 320, 190); x.fillStyle = '#9db7e8'; [[18, 18], [18, 62], [18, 106]].forEach(p => x.fillRect(...p, 26, 26)); };
    g.guide('關掉控制軟體', '右上角打叉，選離開。'); await g.press('關掉軟體'); scr(desk); await g.wait(.5); g.guide('再關電腦', '關機跟開機反過來。開機先開設備，關機先關電腦。'); await g.press('關電腦'); scr(x => { x.fillStyle = '#0c1020'; x.fillRect(0, 0, 320, 190); }); g.snd.tone(440, .35, { v: .1, to: 220 }); g.step(); await g.wait(.6);
    await g.look({ at: [-.9, 1.3, 0], az: 8, el: 9, w: 3.1, h: 2.9 }, .9); g.guide('關 SYSTEM POWER SWITCH', '關的時候機台會叫，是正常的，直接關。'); g.point(st.sw, .35); await tap(st.sw, 34); g.snd.clack(); st.power(0); st.psu.show(' '); g.snd.tone(980, .9, { type: 'square', v: .05 }); g.toast('嗶！這是正常的'); g.step(); await g.wait(1.5);
    const val = (x, y, z, n) => { const q = W.kit(k => { k.cyl(.1, .3, 0, -.15, 0, '#c4c9d1', { m: 'metal' }); }, x, y, z, S), h = W.kit(k => { k.box(.1, .5, .08, 0, -.06, 0, '#ff4b26', { c: .02 }); k.cyl(.06, .08, 0, 0, 0, '#11182f', { axis: 'z' }); }, 0, 0, -.13, q); q.h = h; q.t = g.tag3(n + '：開', [x, y - .42, z - .2], { cls: 'plain' }); return q; }, hose = (col, ...p) => S.add(W.cone(p, .05, W.std({ color: col }), { n: 40, t: .4 }));
    S.userData.back.visible = g.who.g.visible = false; W.light([.6, 0, -1.6], 3.8, -1); W.kit(k => { k.cyl(.05, 3.3, 0, 0, 0, '#aab2c2', { m: 'metal' }); k.box(.5, .05, .05, -.2, 3.2, 0, '#aab2c2', { m: 'metal' }); k.cyl(.3, .06, 0, 0, 0, '#7d879b'); k.box(.55, .75, .16, -.42, 2.38, 0, '#c6eefb', { c: .07 }); }, 2.2, 0, -2.2, S); const t1 = P.tx(S, 'KOH', .19, 1.78, 2.72, -2.29, { r: [0, Math.PI, 0] }); void t1;
    W.kit(k => { k.lathe([[0, 0], [.4, 0], [.42, .05], [.42, .95], [.3, 1.1], [.14, 1.14], [.14, 1.26], [0, 1.26]], 0, 0, 0, '#e6f1f8', { seg: 28 }); k.cyl(.17, .1, 0, 1.24, 0, '#3f86e6'); }, -.55, 0, -2.3, S); P.tx(S, 'DI 水', .24, -.55, .62, -2.73, { r: [0, Math.PI, 0] }); const v1 = val(1.78, 1.62, -2.2, 'KOH 來源'), v2 = val(.22, .98, -1.95, 'DI 水來源'); hose('#7fd9f2', [1.78, 2.4, -2.2], [1.78, 1.62, -2.2], [1.72, 1.0, -2.1], [1.2, .7, -1.3]); hose('#dceaf4', [-.55, 1.3, -2.3], [-.3, 1.62, -2.2], [.18, 1.5, -2], [.22, .98, -1.95], [.4, .7, -1.22]);
    await g.look({ at: [.68, 1.5, -2], az: 180, el: 12, w: 3.5, h: 3.4 }, 1.2); g.guide('關 KOH 和 DI 水的來源', '兩個橘色把手都點一下。'); const wd = g.whatif('如果直接用 DI 水沖管路？', 'di'); const sh = async (v, n) => { g.point(v, .5); await tap(v, 24); g.snd.clack(); g.tween(.25, t => { v.h.rotation.z = Math.PI / 2 * t; }); v.t.set(n + '：關 ✓'); }; await sh(v1, 'KOH 來源'); await sh(v2, 'DI 水來源'); wd.remove(); g.ok('液體來源都關了'); g.step(); await g.wait(1.1);

    /* 氮氣 */
    g.clear(); g.set3(K.RIG, { lr: 2.6, who: [.78, -1.0, -2.75, 1.2] }); const r = K.rig(g, { cyl: 1, reg: .45, ball: 1, p: 4.2 }); r.bt.set('球閥開'); g.guide('收氮氣。先關背面的球閥', '點橘色把手。跟開機反過來，球閥先關。'); g.point(r.hd, .35); await tap(r.bv, 20); r.ballTo(0); r.res = 4.4; g.step(); await g.wait(.5);
    const d = K.rigDials(g, r, { fmt: v => v < .15 ? '鬆' : '緊' }); g.guide('調壓閥轉到最鬆', '用右邊的旋鈕，往左轉到底。下一個人開鋼瓶才不會衝壓。'); d.p.off(false); await K.until(g, () => d.p.v < .15); d.p.off(true); g.snd.good(); g.step();
    g.guide('關鋼瓶閥', '用左邊的旋鈕，往右轉到底。'); d.c.off(false); await K.until(g, () => r.cyl < .04); d.c.off(true); g.snd.good(); g.step(); await g.wait(.3); d.row.remove();
    g.guide('放掉管子裡剩的氮氣', '兩個錶都要歸 0。'); const hs = g.snd.loop({ noise: true, q: .6 }); await new Promise(q => { const b = g.hold('按住放氣', { down: () => hs.set(4800, .07), up: () => hs.set(4800, 0), tick(dt) { r.res = Math.max(0, r.res - dt * 2.6); if (r.res < .02) { r.res = 0; b.remove(); hs.stop(); q(); } } }); }); await g.wait(.5); g.ok('兩個錶都歸 0'); g.step(); await g.wait(1);

    /* 電閘 */
    g.clear(); g.set3(K.BRK, { room: false, who: [-1.25, -.9, .1, .95], lr: 2.4, lat: [0, 1, 0] }); const b = K.breaker(g, 1); g.guide('最後關電閘', '開機第一個開的，關機最後一個關。'); const ring = g.zone3('sw', [-.36, 1.68, .02], .25, { up: 1, top: true }); await tap(b.sw[0], 34); ring.remove(); g.snd.clack(); b.set(0); g.ok('電閘關了'); g.step(); await g.wait(1.2);

    /* 收 MEA */
    const TB = { at: [0, .3, .28], az: 8, el: 36, w: 3.7, h: 3.2 }, S6 = g.set3(TB, { lr: 2.7, who: [1.25, -1.05, -2.9, 1.15] }), put = (o, x, y, z, k = 1) => { o.position.set(x, y, z); o.scale.setScalar(k); S6.add(o); return o; }; const box = put(P.box(), .72, 0, -.35, .92); box.fill(D.mix.kcl1.ml / 460, '#cbaef8'); put(P.plate('C'), -.95, 0, -.3); put(P.gasket(), -.95, .165, -.3); const mea = put(P.mea(), -.95, .2, -.3), pap = put(P.paper(), -.95, .02, 1.15), fel = put(P.felt(), -.05, .02, 1.15); g.tag3('拆開的電池', [-.95, .1, .62], { cls: 'plain' });
    g.guide('電池拆開了，把 MEA 泡進 1 M KCl', `用 ${D.mix.kcl1.ml} mL，整片都要泡到。`); const ww = g.whatif('如果泡純水？', 'water'); g.zone3('box', [.72, .62, -.35], .72, { px: 120, name: 'KCl 盒子' }); g.point(mea, .5); await new Promise(q => { const i = g.grab(mea, { name: 'MEA', y: 1.1, tagOff: [0, .1, 0], pad: 14, drop: async () => { g.drop3(i); g.point(); W.zones.get('box').off = true; await g.fly(mea, [.72, .06, -.35], .35, .3); g.snd.pour(); q(); } }); }); g.step(); await g.wait(.4);
    const film = new T.Mesh(new T.PlaneGeometry(1.78, 1.6), new T.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .34, roughness: .08, side: T.DoubleSide, envMapIntensity: 2, depthWrite: false })); film.rotation.x = -Math.PI / 2; film.renderOrder = 6; film.position.set(.72, 1.3, -.35); film.visible = false; S6.add(film); g.guide('密封，貼上標籤', '寫清楚是什麼、哪一天泡的。'); await g.press('蓋緊、貼標籤'); film.visible = true; await g.fly(film, [.72, .588, -.35], .35); g.snd.snap(); const now = new Date(), lb = P.tx(S6, `MEA　1 M KCl　${now.getMonth() + 1}/${now.getDate()}`, .2, .72, .3, .46, { bg: '#fff3b0' }); lb.scale.setScalar(.01); await g.tween(.25, t => lb.scale.setScalar(Math.max(.01, t))); ww.remove(); await g.wait(.6);
    g.guide('碳紙和鎳氈另外收', '拖到右前方的盒子，跟 MEA 分開。'); const tr = put(W.kit(k => { k.box(1.35, .04, .95, 0, 0, 0, '#e9edf5'); [-1, 1].forEach(s => { k.box(1.35, .16, .04, 0, 0, s * .46, '#e9edf5'); k.box(.04, .16, .95, s * .66, 0, 0, '#e9edf5'); }); }), 1.15, 0, 1.2, 1); void tr; g.zone3('tr', [1.15, .22, 1.2], .5, { px: 110, name: '盒子' }); let n = 0; await new Promise(q => [[pap, '碳紙'], [fel, '鎳氈']].forEach(([o, nm]) => { const i = g.grab(o, { name: nm, y: .7, tagOff: [0, .02, .44], pad: 12, drop: async () => { g.drop3(i); const x = .88 + .55 * n++; await g.fly(o, [x, .05, 1.2], .3, .2); o.scale.setScalar(.72); g.snd.snap(); if (n === 2) q(); } }); }));
    W.zones.get('tr').off = true; g.step(); g.boom([.3, 1, .4], 80); g.ok('全部收好了'); await g.wait(1.8);
  },
});
})();
