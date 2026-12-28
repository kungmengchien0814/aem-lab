// 第 9 關：室溫循環測漏 20 分鐘 → 補鎖 → 升溫到 60–65 °C
(() => {
'use strict';
const { AEM: D, LAB } = window, U = LAB.u, F = D.flow, H = D.heat;
LAB.level({
  id: 'leak', n: 9, title: '測漏與升溫', steps: 8,
  goal: `讓 1 M KOH 在室溫循環 ${D.leakMin} 分鐘，確定不漏，再升溫到 ${H.lo}–${H.hi} °C。`,
  simple: '時間快轉，漏液的位置也固定。控制畫面重新畫過，只留用得到的欄位。',
  keys: [`先不通電、不加熱，用 1 M KOH 在室溫循環 ${D.leakMin} 分鐘，流量 ${F.use} mL/min（${F.min}–${F.max} 都可以）。`, '看三個地方：治具外面、接頭、陰極出口。外面漏就停止燃料，補鎖到 4 N·m，最多 5。', `沒漏才升溫，設 ${H.sv} °C，看 CELL TEMPERATURE 到 ${H.lo}–${H.hi} °C。`],
  onsite: '入口壓力如果一直升，代表出口可能堵住，馬上停泵檢查。第一次上機，先記下 35 mL/min 時的入口和出口壓力當基準。',
  see: {
    joint: { t: '接頭在滴，是卡套沒鎖好', why: '接頭漏跟螺栓扭力沒關係，補鎖治具沒有用。', fix: '停止燃料，用兩支扳手重鎖接頭，再測一次。' },
    cat: { t: '陰極出口一直有 KOH', why: '膜不夠大或沒對齊，KOH 從膜邊竄過去了。陰極側正常是乾的。', fix: '停止燃料，拆開重組，膜要蓋住整圈墊片。' },
    water: { t: '膜會碰到純水', why: '管路裡流的東西會直接碰到膜，這片膜不能碰純水。', fix: '測漏就用 1 M KOH。' },
    skip: { t: '燙了才發現在漏', why: '這時要先停下來，等降溫才能補鎖或重組，又要從頭來一次。', fix: '一定先在室溫測漏，沒漏再升溫。' },
  },
  async play(g) {
    const W = LAB.world, K = LAB.kit3, S = g.set3(K.LOOK, { bw: 11, bd: 6, bz: -.4, lr: 3.4, lat: [.2, 0, 0], who: [-2.7, -1.1, -3.7, 1.5] }), L = K.loop(g, { pc: false }); L.set({ liq: false }); L.st.temp(25);
    const { near, far, tap } = K.spots(g, L, K.LOOK);
    g.guide(`流量設 ${F.use} mL/min，加熱先關，按儲存`, `${F.min}–${F.max} 都可以，我們常用 ${F.use}。改完一定要按儲存才生效。`); let sv; const saved = new Promise(r => { sv = r; });
    const w1 = g.whatif('如果用純水測漏？', 'water'), w2 = g.whatif('如果沒測漏就升溫？', 'skip', async () => { L.set({ liq: true, pump: 1, heat: 1, drip: 'cell' }); L.st.temp(60); near('cell'); const a = g.tag3('60 °C', [.5, .95, 1.9], { cls: 'warn' }); await g.wait(2.4); a.remove(); return () => { L.set({ liq: false, pump: 0, heat: 0, drip: null }); L.st.temp(25); far(); }; });
    const so = K.soft(g, { fields: [{ k: 'f', en: 'Po. Reservoir Pump Flow', zh: '陽極泵浦流量', v: 0, list: [0, 10, 20, 30, 35, 40, 50, 60], unit: 'mL/min' }, { k: 'h', en: 'Po. Heater-SW', zh: '陽極加熱', v: 0, sw: 1 }], cmds: [['sf', 'Safety Button'], ['ap', 'Apply'], ['on', '啟用燃料'], ['no', '停止燃料']], save: v => { if (v.h || v.f < F.min || v.f > F.max) { g.toast(v.h ? '測漏時加熱要關' : v.f > F.max ? `最多 ${F.max}，太大膜兩側的壓差會變大` : `設在 ${F.min}–${F.max} 之間`); return false; } L.flow = v.f; sv(); } }); so.lit(); const ask = (k, t, y) => K.ask(g, so, k, t, y);
    await saved; g.step(); await ask('sf', '按 Safety Button', '亮綠燈，代表可以開始下命令。'); so.cmd.sf.classList.add('on'); await ask('ap', '按 Apply', '確認。'); await ask('on', '按「啟用燃料」', '燃料就是 KOH。泵會開始轉，KOH 流進電池。'); w1.remove(); L.set({ liq: true, pump: 1 }); g.snd.pour(); g.ok('KOH 開始流了'); g.step(); w2.remove(); await g.wait(1.5);

    /* 三個地方 */
    L.set({ drip: 'cell' });
    g.guide('先看治具外面', '點發亮的地方湊近看。'); await tap('cell', '治具外面'); await near('cell'); await ask('no', '這裡在滴，先停止燃料', '還在流的時候不要動螺栓。'); L.set({ pump: 0 }); g.snd.clack(); g.guide('補鎖到 4 N·m', '一樣對角交叉，慢慢加，最多不要超過 5。');
    await new Promise(r => { let t = 3; const e = g.tag3('3.0 N·m', [.5, 1.1, 1.9], { cls: 'num' }), b = g.hold('按住，補鎖到 4 N·m', { tick(dt) { t = Math.min(4, t + dt * .55); e.set(t.toFixed(1) + ' N·m'); if (t >= 4) { b.remove(); g.snd.clack(); g.wait(.5).then(() => { e.remove(); r(); }); } } }); }); L.set({ drip: null }); await ask('on', '再啟用燃料，重新測一次', '補鎖完一定要再看一次。'); L.set({ pump: 1 }); await g.wait(1); g.ok('不滴了'); g.step(); await g.wait(1); await far();
    const w3 = g.whatif('如果是接頭在漏？', 'joint', async () => { L.set({ drip: 'joint' }); await near('joint'); await g.wait(1.7); return () => { L.set({ drip: null }); far(); }; }), w4 = g.whatif('如果陰極出口有 KOH？', 'cat', async () => { L.set({ cat: 'koh' }); await near('cat'); await g.wait(1.5); return () => { L.set({ cat: 'dry' }); far(); }; });
    g.guide('再看接頭', '接頭漏要重鎖接頭，不是補鎖螺栓。'); await tap('joint', '接頭'); await near('joint'); g.ok('接頭是乾的'); await g.wait(1.3); await far(); g.guide('最後看陰極出口', '陰極不供液，現在應該是乾的。'); await tap('cat', '陰極出口'); await near('cat'); g.ok('是乾的，膜有蓋好'); g.step(); await g.wait(1.3); await far();
    g.guide(`室溫循環 ${D.leakMin} 分鐘，確定都沒漏`, '不通電，加熱也還沒開。第一次上機可以切換幾個流量，把管子裡的氣泡趕掉。'); const ck = g.tag3('', [.2, 3.3, -1.2], { cls: 'num' }); so.el.hidden = true; await K.ff(g, `按住快轉 ${D.leakMin} 分鐘`, D.leakMin, 2.6, v => ck.set(`${Math.floor(v)} 分鐘`)); ck.remove(); w3.remove(); w4.remove(); so.remove(); g.ok('沒有漏'); g.step(); await g.wait(.7);

    /* 升溫 */
    g.guide(`現在才升溫：開加熱，設 ${H.sv} °C，按儲存`, '電解液熱一點，電壓會比較低。'); await new Promise(r => { const s2 = K.soft(g, { fields: [{ k: 'h', en: 'Po. Heater-SW', zh: '陽極加熱', v: 0, sw: 1 }, { k: 't', en: 'Po. Heater T-SV', zh: '加熱溫度', v: 0, list: [0, 30, 60], unit: '°C' }], save: v => { if (!v.h) { g.toast('加熱開關還沒開'); return; } if (v.t !== H.sv) { g.toast(`設 ${H.sv} °C`); return; } s2.remove(); r(); } }); }); L.set({ heat: 1 }); g.step();
    g.look({ at: [.1, 1.7, -.2], az: 8, el: 12, w: 3, h: 2.6 }, .8); g.guide(`等 CELL TEMPERATURE 到 ${H.lo}–${H.hi} °C`, '看前面板的溫度錶。'); const rd = g.read([['t', 'CELL TEMPERATURE', '°C', 1]]), ch = K.chart(g, { label: '電池溫度 °C', x: [0, 1], y: [20, 70], yt: [25, 60] }); await K.ff(g, '按住快轉', 1, 4, v => { const t = 25 + 37.2 * (1 - Math.exp(-3 * v)); L.st.temp(t); rd.t(t); ch.push(v, t); }); g.ok('溫度到了，可以通電'); g.step(); g.boom([.2, 2.8, 0], 60); await g.wait(1.7);
  },
});
})();
