// 第 10 關：定電流活化。重新連線 → 6.25 A → 看氣泡 → 照階梯加 → 25 A 頂到 2.0 V 就退回 20 A → 跑到約 1.8 V
(() => {
'use strict';
const { AEM: D, LAB } = window, U = LAB.u, L = D.ladder, VM = D.volt.max, A = i => (i % 1 ? i : i + '.0') + ' A';
LAB.level({
  id: 'run', n: 10, title: '定電流活化', steps: 11,
  goal: `從 ${L[0].I} A 開始，一級一級加到 25 A，看電壓和氣泡怎麼變。`,
  simple: '時間快轉。電壓曲線是示意，不是這片 MEA 的實測值。產氣量是法拉第定律算出來的理論值。',
  keys: ['一通電就要看到氣泡：A 側出氧氣，C 側出氫氣，氫氣是氧氣的兩倍。沒有氣泡就馬上停止電供。', `照階梯加電流：${L.map(x => x.I).join(' → ')} A。第一級 ${L[0].t}，中間每級 ${L[1].t}。`, `電壓上限設 ${VM.toFixed(1)} V。頂到上限、電流上不去，就退回前一級多跑一下。`],
  onsite: '每一級都記下電壓、電流、溫度和流量。即時圖記得另存新檔。',
  see: {
    nogas: { t: '有電流，卻沒有氣泡', why: '電沒有拿去產氣。可能是兩極短路，也可能是膜沒有蓋住整圈墊片。', fix: '馬上按停止電供，查短路，查膜有沒有蓋好。不要再加電流。' },
    jump: { t: `一下就頂到 ${VM.toFixed(1)} V`, why: '新的 MEA 電壓偏高，一次拉到 25 A 會直接碰到上限，電流也上不去。', fix: `從 ${L[0].I} A 開始，照階梯一級一級加。` },
    save: { t: '電流沒有變', why: '只改了數字，還沒按儲存，設備照舊的設定跑。', fix: '每次改完都要按儲存。' },
  },
  async play(g) {
    const W = LAB.world, K = LAB.kit3, LK = { at: [.35, 1.4, .1], az: 13, el: 14, w: 3.7, h: 4 }, S = g.set3(LK, { bw: 11, bd: 6, bz: -.4, lr: 3.4, lat: [.2, 0, 0], who: [-2.7, -1.1, -3.7, 1.5] }), lp = K.loop(g, { pc: false }), sp = K.spots(g, lp, LK), T = D.heat.sv;
    // 頂到上限時，電流停在電壓剛好 2.0 V 的地方
    const lim = (i, h) => { if (D.V(i, T, h) <= VM) return i; let a = 0, b = i; for (let k = 0; k < 24; k++) { const m = (a + b) / 2; D.V(m, T, h) > VM ? b = m : a = m; } return Math.round(a * 10) / 10; };
    let sv = 0, hr = 0, rd = null; const upd = () => { const i = lim(sv, hr), v = Math.min(VM, D.V(i, T, hr)); lp.set({ I: i }); if (rd) { rd.i(i % 1 ? String(i) : i + '.0', i < sv); rd.v(v, i < sv); rd.h(D.h2(i)); } return v; }, on = i => { sv = i; return upd(); };
    lp.set({ pump: 1, heat: 1 }); lp.st.temp(T); lp.st.psu.show('---');

    /* 連線、設定 */
    g.guide('先重新連線電源供應器', 'KOH 已經在流了，現在才連得上。'); const s0 = K.soft(g, { title: '設備狀態', cmds: [['re', '重新連線']] }); await K.ask(g, s0, 're'); s0.remove(); lp.set({}); g.ok('連上了'); g.step(); await g.wait(.8);
    g.guide(`電流設 ${L[0].I} A、電壓設 ${VM.toFixed(1)} V，按儲存`, '從最小的電流開始。電壓這一格是上限。');
    const wj = g.whatif('如果一次拉到 25 A？', 'jump', async () => { on(25); const a = g.tag3(`頂到 ${VM.toFixed(1)} V`, [.95, 2.36, -.5], { cls: 'warn' }); await g.wait(1.9); a.remove(); return () => on(sv0); }); let sv0 = 0; const LI = [0, ...L.map(x => x.I)];
    const so = await new Promise(r => { const s = K.soft(g, { fields: [{ k: 'i', en: 'Current-SV', zh: '電流設定值', v: 0, list: LI, unit: 'A' }, { k: 'v', en: 'Voltage-SV', zh: '電壓設定值（當上限）', v: 0, list: [0, 1, 2], unit: 'V', fmt: v => v.toFixed(1) }], cmds: [['on', '啟用電供'], ['off', '停止電供']], save: v => { if (v.i !== L[0].I || v.v !== VM) { g.toast(v.i !== L[0].I ? `第一級是 ${L[0].I} A` : `電壓上限設 ${VM.toFixed(1)} V`); return false; } r(s); } }); s.lit(); }); g.step();
    await K.ask(g, so, 'on', '按「啟用電供」', '按下去就看有沒有氣泡。'); so.remove(); wj.remove(); on(L[0].I); sv0 = L[0].I; g.snd.tone(220, .5, { type: 'sine', v: .1, to: 330 });

    /* 氣泡 */
    const wn = g.whatif('如果沒有氣泡？', 'nogas', async () => { lp.set({ gas: 0 }); await sp.near('cat'); const a = g.tag3('沒有氣泡', [lp.spot.cat[0], lp.spot.cat[1] + .4, lp.spot.cat[2]], { cls: 'warn' }); await g.wait(1.7); a.remove(); return () => { lp.set({ gas: 1 }); sp.far(); }; });
    const peek = async (k, n, t, y) => { await sp.tap(k, n); await sp.near(k); const p = lp.spot[k], a = g.tag3(t, [p[0], p[1] + .42, p[2]], { cls: 'good' }); g.why(y); g.snd.good(); await g.wait(2.3); a.remove(); await sp.far(); };
    await g.wait(1.2); g.guide('有氣泡了，先看 C 側', 'C 側上面的管子會冒氫氣。'); await peek('cat', 'C 側出口', `氫氣 H₂，約 ${Math.round(D.h2(L[0].I))} mL/min`, '陰極沒有供液，出來的是氫氣和一點水。'); g.guide('再看 A 側', 'A 側上面流回去的 KOH 會帶著氧氣泡。'); await peek('out', 'A 側出口', `氧氣 O₂，約 ${Math.round(D.o2(L[0].I))} mL/min`, '剛好是氫氣的一半。'); g.step();

    /* 階梯 */
    const lad = g.html(L.map(x => `<div style="--h:${x.I / 25}"><b></b><u></u><span>${x.I} A</span><small>${x.min ? x.t.replace('鐘', '') : '持續'}</small></div>`).join(''), 'ladder'), cur = k => [...lad.children].forEach((e, i) => { e.classList.toggle('on', i === k); }), mark = (k, v) => { const e = lad.children[k]; e.classList.add('done'); U.$('b', e).textContent = v.toFixed(2) + ' V'; }; g.panel.prepend(lad); rd = g.read([['i', '電流', 'A'], ['v', '電壓', 'V', 2], ['h', 'H₂ 理論', 'mL/min', 0]]); cur(0); upd();
    const setI = (to, t, y) => { g.guide(t, y); return new Promise(r => { const s = K.soft(g, { fields: [{ k: 'i', en: 'Current-SV', zh: '電流設定值', v: sv, list: LI, unit: 'A' }], save: v => { if (v.i !== to) { g.toast(`這一步是 ${to} A`); return; } s.remove(); on(to); g.snd.tone(200 + to * 6, .4, { type: 'sine', v: .1, to: 260 + to * 9 }); r(); } }); }); };
    const ws = g.whatif('如果改了沒按儲存？', 'save', async () => { const a = g.tag3(`還是 ${A(lp.I)}`, [.95, 2.36, -.5], { cls: 'warn' }); await g.wait(1.6); a.remove(); });
    const run = async (label, h, secs) => { const h0 = hr; await K.ff(g, label, h, secs, x => { hr = h0 + x; upd(); }); return upd(); };
    const WHY = ['', '電流變大，氣泡變多，電壓也會變高。', '每一級跑完，再往上加一級。', '快到了，注意看電壓。'];
    for (let k = 0; k < 4; k++) { const x = L[k]; if (k) await setI(x.I, `加到 ${x.I} A，按儲存`, WHY[k]); cur(k); g.guide(`${x.I} A，跑 ${x.t}`, k ? '跑完把電壓、電流、溫度和流量記下來。' : '第一級比較短。'); mark(k, await run(`按住快轉 ${x.t}`, (k ? 35 : 10) / 60, 1.5)); g.ok('記下來了'); g.step(); await g.wait(.7); }
    ws.remove(); await setI(25, '加到 25 A，按儲存', '這是最後一級，電流密度 1 A/cm²。'); cur(4); const w = g.tag3(`頂到 ${VM.toFixed(1)} V`, [.95, 2.36, -.5], { cls: 'warn' }); g.snd.hmm(); g.mood('oops', 1.6); g.guide(`頂到 ${VM.toFixed(1)} V，電流上不去`, '新的 MEA 電壓偏高，這是正常的。先退回前一級，多跑一下。'); await g.press('退回 20 A'); w.remove();
    await setI(20, '設回 20 A，按儲存', '不要硬撐在上限。'); cur(3); g.guide('在 20 A 多跑一下', '看電壓慢慢降下來。'); mark(3, await run('按住快轉', 8, 2.4)); g.ok('電壓降了'); g.step(); await g.wait(.7);
    await setI(25, '再加到 25 A，按儲存', '這次應該上得去。'); cur(4); g.ok('到 25 A 了'); g.step(); await g.wait(1.2);

    /* 跑久一點 */
    wn.remove(); lad.remove(); g.guide(`新的 MEA 前 ${D.breakIn.join('–')} 小時，電壓會慢慢下降`, '所以一開始偏高是正常的，越跑越順。'); const ch = K.chart(g, { label: '25 A 時的電壓 V（示意）', x: [hr, 70], y: [1.72, 2.04], yt: [1.8, 1.9, 2], yf: v => v.toFixed(1), line: VM }), h0 = hr;
    await K.ff(g, `按住快轉 ${D.breakIn.join('–')} 小時`, 70 - h0, 5.5, x => { hr = h0 + x; ch.push(hr, upd()); });
    g.guide(`25 A，電壓降到約 ${D.volt.good} V`, `每分鐘約產 ${Math.round(D.h2(25))} mL 氫氣、${Math.round(D.o2(25))} mL 氧氣，只用掉約 ${D.water(25).toFixed(2)} mL 的水。`); g.step(); g.boom([.6, 2.6, .4], 80); g.ok('活化完成'); await g.press('完成');
  },
});
})();
