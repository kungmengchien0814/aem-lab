// 第 4 關：量厚度、選墊片。讀數每次隨機，都是模擬的
(() => {
'use strict';
const { AEM: D, LAB } = window, U = LAB.u;
LAB.level({
  id: 'gasket', n: 4, title: '量厚度選墊片', steps: 8,
  goal: '用對的量具把每一層的厚度量出來，再看墊片要用多厚。',
  simple: '讀數是模擬的，每次玩都不一樣，不是我們材料的實際厚度。現場要自己量。',
  keys: ['膜、MEA 邊框、墊片用膜厚計：放在裸鐵板上，先歸零再量。碳紙和鎳氈很軟，用低測力的厚度規。', '墊片厚度＝擴散層原厚 ×（1 − 壓縮率）− 該側邊框厚度，每一側分開算。', `我們碳紙側用 ${D.gasket.paper} µm。鎳氈是金屬，不能壓太多，要先量實際厚度再選。`],
  onsite: '膜厚計先放在裸鐵板上歸零，再放材料。鎳氈還沒量過，就先不要選墊片。',
  see: {
    zero: { t: '沒歸零，每個讀數都偏掉', why: '膜厚計會把原本的偏差一起算進去。', fix: '先把探頭放在裸鐵板上按歸零，再放材料。' },
    mic: { t: '分厘卡把碳紙壓薄了', why: '碳紙和鎳氈很軟，分厘卡夾緊的力氣太大，讀到的是壓扁後的厚度。', fix: '用低測力的厚度規。' },
    thick: { t: '墊片太厚，碳紙碰不到', why: '墊片加邊框比碳紙還高，中間空一條縫，沒有接觸。', fix: `選壓縮後剛好一樣高的，碳紙側用 ${D.gasket.paper} µm。` },
  },
  async play(g) {
    const W = LAB.world, P = LAB.props, HOME = { at: [0, .55, .2], az: 6, el: 27, w: 3.7, h: 3.1 }, S = g.set3(HOME, { lr: 2.7, who: [1.2, -1.05, -2.9, 1.15] }), R = { mem: Math.round(U.rnd(68, 73)), bor: Math.round(U.rnd(118, 126)), pad: 150, pap: Math.round(U.rnd(337, 344)), felt: Math.round(U.rnd(380, 520)) };
    const put = (o, x, y, z, s = 1) => { o.position.set(x, y, z); o.scale.setScalar(s); S.add(o); return o; }, coat = put(P.coat(), -.92, 0, -.55, 1.05), dial = put(P.dialg(), .95, 0, -.55, 1.15); g.tag3('膜厚計', [-.92, 1.95, -.55], { cls: 'plain' }); g.tag3('厚度規', [1.02, 2.12, -.55], { cls: 'plain' });
    const IT = [['mem', '膜', P.small(), -1.4, .62, 'coat'], ['bor', 'MEA 邊框', P.mea(), -.7, .46, 'coat'], ['pad', '墊片', P.gasket(), 0, .42, 'coat'], ['pap', '碳紙', P.paper(), .7, .62, 'soft'], ['felt', '鎳氈', P.felt(), 1.4, .62, 'soft']], it = {};

    g.guide('膜厚計先歸零', '探頭壓在裸鐵板上，點橘色的「歸零」。'); const w0 = g.whatif('如果沒歸零就量？', 'zero', async () => { const o = put(P.small(), -.92, .11, -.55, .7); coat.show(String(R.mem + 5)); const a = g.tag3(`實際 ${R.mem} µm，讀到 ${R.mem + 5}`, [-.92, .3, .1], { cls: 'warn' }); await g.wait(1.8); a.remove(); return () => { o.removeFromParent(); coat.show('4.6'); }; });
    await new Promise(res => { const t = g.tap3(coat.zero, () => { t.remove(); g.point(); coat.show('0.0'); g.snd.click(); res(); }, { pad: 26, aria: '歸零' }); g.point(coat.zero, .35); }); w0.remove(); g.ok('歸零了'); g.step();

    /* 量 */
    IT.forEach(([k, n, o, x, s]) => put(o, x, .02, 1.25, s)); const zc = g.zone3('coat', [-.92, .3, -.55], .5, { px: 96, name: '膜厚計' }), zs = g.zone3('soft', [.95 + .115, .42, -.55], .42, { px: 96, name: '厚度規' }); let left = 5, res; const all = new Promise(r => { res = r; });
    const hint = () => { const n = IT.find(q => !it[q[0]].done); if (!n) return g.point(); g.point(n[2], .3); if (n[5] === 'coat') g.guide('薄片用膜厚計量：膜、邊框、墊片', '一片一片拖到鐵板上，探頭壓上去就有讀數。'); else g.guide('碳紙和鎳氈很軟，用厚度規量', '厚度規壓得很輕，不會把它壓扁。'); };
    IT.forEach(([k, n, o, x, s, to]) => { it[k] = g.grab(o, { name: n, y: 1.05, tagOff: [0, 0, .42], pad: 12, drop: async id => {
      if (id !== to) { g.toast(to === 'coat' ? '薄片用左邊的膜厚計' : '軟的用右邊的厚度規'); it[k].back(); return; } g.busy = true; zc.off = zs.off = true; g.point(); const q = to === 'coat' ? [-.92, .11, -.45] : [1.065, .28, -.55]; await g.fly(o, q, .3, .1); g.snd.snap();
      await g.tween(.7, t => { const v = R[k] * t; if (to === 'coat') coat.show(String(Math.round(v))); else dial.needle(v / 600); }); g.toast(`${n} ${R[k]} µm`, 'ok', 1.4); g.snd.good(); await g.wait(.7); it[k].done = 1; it[k].off = true; it[k].tag.set(`${n} ${R[k]}`); it[k].tag.e.classList.add('good'); await g.fly(o, [x, .02, 1.25], .3, .1); if (to === 'coat') coat.show('0.0'); else dial.needle(0); zc.off = zs.off = false; g.busy = false; g.step(); hint(); if (!--left) res();
    } }); });
    const w1 = g.whatif('如果用分厘卡量碳紙？', 'mic', async () => { const m = put(P.mic(), 0, .2, -.5, 1.2), o = put(P.paper(), -.05, .68 * 1.2 + .2, -.5, .5); o.rotation.z = Math.PI / 2; g.look({ at: [0, .8, -.5], az: 0, el: 12, w: 2, h: 1.7 }, .5); await g.wait(.5); await g.tween(.9, t => { o.scale.y = .5 * (1 - .6 * t) * 3; m.rotation.x = Math.sin(t * 20) * .01; }); const a = g.tag3(`壓扁了，讀到 ${Math.round(R.pap * .72)} µm`, [0, 1.6, -.5], { cls: 'warn' }); await g.wait(1.4); a.remove(); return () => { m.removeFromParent(); o.removeFromParent(); g.look(HOME, .5); }; });
    hint(); await all; w1.remove(); zc.remove(); zs.remove(); await g.wait(.4);

    /* 剖面：看墊片多厚才剛好 */
    [coat, dial].forEach(o => g.fly(o, [o.position.x * 3.4, 0, -.9], .6)); IT.forEach(([k, , o]) => g.fly(o, [o.position.x * 3, 0, 1.6], .5)); W.tags.querySelectorAll('.tag3').forEach(e => { e.style.display = 'none'; }); g.look({ at: [0, .68, 0], az: 0, el: 6, w: 2.9, h: 2.1 }, .8);
    const s = 1 / 420, X = new W.T.Group(); S.add(X); const blk = (w, h, d, c, x, mat) => { const m = W.mesh(new W.T.BoxGeometry(w, 1, d).translate(0, .5, 0), mat || W.std({ color: c }), x, .3, 0, X); m.scale.y = h; return m; }; blk(2.5, .26, 1, '#2f55d4', 0).position.y = .04; const topP = blk(2.5, .26, 1, '#2f55d4', 0); const gs = [-1, 1].map(q => blk(.55, .1, 1, '#fbfaf3', q * .95)), bs = [-1, 1].map(q => blk(.55, .1, 1, '#a3a9b4', q * .95)), pm = blk(1.2, .5, 1, '#2a2e38', 0); let gt = 0;
    const show = (v, k = 1) => { const b = R.bor * s, h = v * s, all = h + b, p = Math.min(R.pap * s, all); gs.forEach(m => { m.scale.y = Math.max(.001, h); }); bs.forEach(m => { m.position.y = .3 + h; m.scale.y = b; }); pm.scale.y = U.lerp(R.pap * s, p, k); topP.position.y = .3 + all + (1 - k) * .5; W.dirty(); };
    show(150, 0); g.tag3('墊片', [-.95, .3, .6], { cls: 'plain' }); g.tag3('MEA 邊框', [.95, .95, .6], { cls: 'plain' }); g.tag3('碳紙', [0, .55, .6], { cls: 'plain' }); g.guide('碳紙壓扁後，要跟「墊片＋邊框」一樣高', `碳紙 ${R.pap} µm，壓 20% 剩 ${Math.round(R.pap * .8)}；扣掉邊框 ${R.bor}，墊片要 ${Math.round(D.pad(R.pap, .2, R.bor))} µm 左右。`);
    g.html(`墊片 ＝ ${R.pap} ×（1 − 0.2）− ${R.bor} ＝ <mark>${Math.round(D.pad(R.pap, .2, R.bor))} µm</mark>`, 'card eq'); await g.wait(.3);
    await new Promise(r => { const row = g.row(), press = async v => { g.busy = true; g.snd.tick(); const a = gt || v; await g.tween(.35, t => show(U.lerp(a, v, t), 1 - t)); gt = v; await g.tween(.6, t => show(v, t)); g.snd.snap(); g.busy = false; }; D.gasket.have.forEach(v => g.btn(`放 ${v} µm`, async () => { await press(v); if (v === 150) { g.ok(`壓了 ${Math.round((1 - (150 + R.bor) / R.pap) * 100)}%，剛剛好`); await g.wait(1.2); row.remove(); r(); } else await g.see('thick', null, {}); }, { to: row, line: v !== 150 })); }); g.step();
    g.guide('鎳氈那一側要另外算', `鎳氈是金屬，不能像碳紙壓那麼多。照量到的厚度（這次 ${R.felt} µm）單獨選，不要直接套用碳紙側的。`); await g.press('知道了'); g.step(); g.boom([0, 1.2, 0], 50); await g.wait(1);
  },
});
})();
