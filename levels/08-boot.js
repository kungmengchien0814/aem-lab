// 第 8 關：開機。電閘 → 氮氣 → 系統電源 → 軟體 → 檢查讀數
(() => {
'use strict';
const { AEM: D, LAB } = window, U = LAB.u, N = D.n2;
LAB.level({
  id: 'boot', n: 8, title: '開機', steps: 10,
  goal: '照順序把電閘、氮氣、系統電源和軟體打開，最後看一遍讀數。',
  simple: '軟體畫面重新畫過，只留教學用得到的按鈕。鋼瓶和錶的反應也簡化了。',
  keys: ['順序：電閘 → 氮氣 → 系統電源 → 軟體 → 檢查讀數。', `氮氣：背面球閥先關，調壓閥先轉鬆，鋼瓶閥開約一圈，再慢慢轉緊到左邊小錶 ${N.lo}–${N.hi} kgf/cm²，最後才開球閥。`, '剛登入時警報會響，是正常的。電源供應器顯示連線失敗也正常，開始供液後再連。'],
  onsite: '開機前先看一遍：排風開著、H₂ 和 O₂ 排氣管都接好、KOH 液位正常、EMO 是鬆開的、手套和護目鏡穿好。帳號密碼請向負責老師或學長索取。',
  see: {
    slam: { t: '壓力一下衝到底', why: '調壓閥還是緊的，鋼瓶一開，壓力直接衝到出口。', fix: '先把調壓閥轉鬆，再開鋼瓶閥，然後慢慢轉緊到 4–5。' },
    red: { t: '紅燈是最高等級的警報', why: '機器會自己停下來，並自動用氮氣吹掃。', fix: '先不要操作，請老師或學長一起看是什麼狀況。' },
  },
  async play(g) {
    const W = LAB.world, P = LAB.props, K = LAB.kit3, T = W.T;
    /* 電閘 */
    g.set3(K.BRK, { room: false, who: [-1.25, -.9, .1, .95], lr: 2.4, lat: [0, 1, 0] }); const b = K.breaker(g, 0); g.guide('先開電閘', '牆上配電箱左上角那個開關，貼著 ① 和 Open。'); const ring = g.zone3('sw', [-.36, 1.6, .02], .25, { up: 1, top: true });
    await new Promise(r => { const i = g.tap3(b.sw[0], () => { i.remove(); r(); }, { pad: 34, aria: '① Open 開關' }); }); ring.remove(); g.snd.clack(); b.set(1); g.ok('電閘開了'); g.step(); await g.wait(1.3);

    /* 氮氣 */
    g.set3(K.RIG, { lr: 2.6, who: [.78, -1.0, -2.75, 1.2] }); const r = K.rig(g, { reg: .62 }), d = K.rigDials(g, r); g.guide('換開氮氣。先看背面的球閥，要是關的', '點一下橘色把手確認。'); g.point(r.hd, .35);
    await new Promise(q => { const i = g.tap3(r.bv, () => { i.remove(); q(); }, { pad: 20, aria: '背面球閥' }); }); g.point(); g.snd.good(); r.bt.set('球閥關 ✓'); g.step();
    const w = g.whatif('如果沒轉鬆就開鋼瓶？', 'slam', async () => { const s = [r.reg, r.cyl]; r.reg = .98; r.cyl = 1; r.kick = .22; g.snd.noise(1.1, { f: 5200, v: .3 }); const a = g.tag3('衝到底了', [-.27, 1.95, .3], { cls: 'warn' }); await g.wait(1.9); a.remove(); return () => { r.reg = s[0]; r.cyl = s[1]; }; });
    g.guide('調壓閥先轉到最鬆', '用右邊的旋鈕，往左轉到底。上一個人用完可能沒轉鬆。'); d.p.off(false); await K.until(g, () => d.p.v < .15); d.p.off(true); g.snd.good(); g.step();
    g.guide('鋼瓶閥轉開約一圈', '用左邊的旋鈕，往左轉是開。右邊的大錶會升起來，那是鋼瓶剩多少。'); d.c.off(false); await K.until(g, () => r.cyl >= .9); d.c.off(true); w.remove(); g.snd.hiss(); g.step();
    g.guide(`調壓閥慢慢轉緊，看左邊小錶到 ${N.lo}–${N.hi}`, '綠色那一段。讀指針細長的那一端，錶會跳一下是正常的。'); d.p.off(false); let hold = 0; await new Promise(q => { const s = g.loop(dt => { const p = r.reg * 10; hold = p >= N.lo && p <= N.hi ? hold + dt : 0; if (p > N.hi + 1 && !r.w) { r.w = 1; g.toast('太高了，往左轉鬆一點'); g.wait(2).then(() => { r.w = 0; }); } if (hold > .9) { s(); q(); } }); }); d.p.off(true); g.ok('壓力剛好'); g.step(); await g.wait(.7);
    g.guide('最後打開背面的球閥', '點橘色把手。'); g.point(r.hd, .35); await new Promise(q => { const i = g.tap3(r.bv, () => { i.remove(); q(); }, { pad: 20, aria: '背面球閥' }); }); g.point(); r.ballTo(1); await g.wait(.6); g.guide('再看一次小錶，還是約 4 就對了', '氮氣進到機台，壓力會掉一點點。'); g.step(); await g.press('看過了');

    /* 系統電源 */
    g.clear(); const S = g.set3({ at: [-.9, 1.3, 0], az: 8, el: 9, w: 3.1, h: 2.9 }, { bw: 10, bd: 5, lr: 3.4, who: [1.9, -1.1, -3.1, 1.4] }), st = P.stand(); S.add(st); st.power(0); st.psu.show(' '); st.pc.draw(x => { x.fillStyle = '#0c1020'; x.fillRect(0, 0, 320, 190); }); g.guide('打開 SYSTEM POWER SWITCH', '電腦也接在機台上，會跟著一起開。'); g.point(st.sw, .35);
    await new Promise(q => { const i = g.tap3(st.sw, () => { i.remove(); q(); }, { pad: 34, aria: 'SYSTEM POWER SWITCH' }); }); g.point(); g.snd.clack(); st.power(1); st.psu.show('0.0 A'); await g.wait(.4); st.pc.draw(x => { x.fillStyle = '#24407e'; x.fillRect(0, 0, 320, 190); x.fillStyle = '#fff'; x.fillRect(90, 66, 140, 24); x.fillRect(90, 100, 140, 24); }); W.dirty(); g.ok('機台和電腦都開了'); g.step(); await g.wait(1.4);

    /* 軟體 */
    await g.look({ at: [-2.4, .85, .5], az: 18, el: 9, w: 2.15, h: 1.6 }, 1); g.guide('打開控制軟體並登入', '帳號密碼請向負責老師或學長索取。旁邊跳出的遠端視窗不用管。'); await g.press('登入');
    const al = K.alarm(g, st); g.look(K.VPC, .8);
    g.guide('警報響了，這是正常的', '電腦和控制器剛連上。照順序按掉就好。'); const seq = ['rst', 'off', 'ok', 'clr']; let i = 0; const wr = g.whatif('如果是紅燈亮起來？', 'red', () => g.wait(.8));
    await new Promise(q => { const s = K.soft(g, { cmds: [['rst', '警報重置'], ['off', '警報關閉'], ['ok', '錯誤 → 確認所有'], ['clr', '清除訊息']], run(k) { if (k === 'off') al.off(); if (++i === 4) { s.remove(); q(); } else s.lit(seq[i]); } }); s.lit('rst'); }); al.done(); wr.remove(); g.ok('安靜了'); g.step(); await g.wait(.8);
    g.guide('電源供應器顯示連線失敗，也是正常的', '要先開始供液才連得上。第 10 關通電前，我們再回來按重新連線。'); await g.press('知道了');

    /* 讀數 */
    g.guide('最後看一遍讀數', '四項都點一下，確認正常。'); const L = [['氣源壓力', '約 4 kgf/cm²'], ['溫度', '室溫'], ['壓力讀值', '正常'], ['循環桶液位', '正常']]; await new Promise(q => { const c = g.html('', 'checks'); let n = 0; L.forEach(([a, v]) => { const e = U.mk('button', '', `<span>${a}</span><b>${v}</b>`); e.onclick = () => { if (e.className) return; e.className = 'ok'; g.snd.good(); if (++n === 4) q(); }; c.append(e); }); }); g.step(); g.boom([-1.9, 2.6, .4], 60); g.ok('可以開始供液了'); await g.wait(1.6);
  },
});
})();
