// 第 1 關：認識測試台。跟著亮點走一圈，點一下就說明；位置是示意，不等於實機
(() => {
'use strict';
const { LAB } = window, U = LAB.u;
// [代號, 位置（機櫃座標）, 面 0 正 1 背, 英文, 中文, 說明]
const L = [
  ['psw', [-1.1, 1.15, 1.16], 0, 'SYSTEM POWER SWITCH', '系統電源', '整台機器的總開關。電腦也接在機台上，會跟著一起開。'],
  ['emo', [-1.1, 1.98, 1.2], 0, 'EMO', '緊急停止', '出事就拍下去，加熱、供液、電源一次停掉。'],
  ['ps', [-.3, .36, 1.2], 0, 'POSITIVE(+) SUPPLY', 'KOH 出去', 'POSITIVE 是陽極，也就是 A 側。SUPPLY 是出去：接到電池 A 側下面。'],
  ['pr', [.22, .36, 1.2], 0, 'POSITIVE(+) RETURN', 'KOH 回來', 'RETURN 是回來。帶著氧氣泡的 KOH，從 A 側上面流回這裡。'],
  ['nr', [1.26, .36, 1.2], 0, 'NEGATIVE(−) RETURN', '氫氣回來', 'NEGATIVE 是陰極，也就是 C 側。陰極不供液，出來的是氫氣和一點水。'],
  ['purge', [.32, 1.25, 1.2], 0, '吹掃流量計', '針閥，不要轉', '原廠已經調好了，看就好，不要動它。'],
  ['big', [.6, 2.86, -.85], 1, '大電流端子', '電源線接這裡', '實驗會到 25 A，前面的端子最多 10 A，所以接電源供應器背面。接好把透明護蓋裝回去。'],
  ['n2', [1.2, 1.7, -1.3], 1, 'N₂ INLET', '氮氣進來', '有一顆球閥。開氮氣的時候，最後才開它。'],
  ['h2', [.4, 1.7, -1.22], 1, 'H₂ VENT', '氫氣排出去', '通電前一定要接好排氣管，拉到排氣處。'],
  ['o2', [-.4, 1.7, -1.22], 1, 'O₂ VENT', '氧氣排出去', '自己走一條，不能和 H₂ 併在一起。'],
  ['dr', [-1.2, 1.7, -1.22], 1, 'NEGATIVE(−) DRAIN', '陰極廢液', '接到廢液桶，裡面可能有 KOH。'],
  ['koh', [1.2, .7, -1.3], 1, 'KOH FILL/DRAIN', '加 KOH、排 KOH', 'KOH 掛袋放高約 1 m，靠重力從這裡灌進循環桶。'],
];
LAB.level({
  id: 'tour', n: 1, title: '認識測試台', steps: L.length,
  goal: '繞著測試台走一圈，認識每個接口叫什麼、接到哪裡。',
  simple: '名稱和實機一樣，但位置、大小和外觀都是示意，也不是每個接口都畫出來。',
  keys: ['POSITIVE（+）是陽極、A 側；NEGATIVE（−）是陰極、C 側。SUPPLY 是出去，RETURN 是回來。', '電源供應器前面的端子最多 10 A，實驗到 25 A，要接背面的大電流端子。', '前面板的吹掃流量計（針閥）原廠已經調好，不要轉。'],
  onsite: '接任何東西之前，先把接口上的英文唸一遍，再看是不是 Module 1。我們只用 Module 1。',
  see: {
    purge: { t: '吹掃的流量跑掉了', why: '前面板的吹掃流量計原廠已經調好，轉了就會改到。', fix: '不要轉它，看就好。' },
    front: { t: '10 A 的端子撐不住 25 A', why: '電流超過端子的上限，會發燙甚至燒壞。', fix: '接電源供應器背面的大電流端子，再把護蓋裝回去。' },
  },
  async play(g) {
    const W = LAB.world, P = LAB.props, F = { at: [0, 1.62, 0], az: 16, el: 13, w: 4.1, h: 4.1 }, B = { ...F, az: 194 }, S = g.set3(F, { bw: 9, bd: 5, lr: 3.4, orbit: 220, back: false, who: [2.6, -1.15, -3.1, 1.5] }), st = P.stand({ pc: false }); S.add(st);
    const dot = (p, c) => { const m = W.mesh(new W.T.SphereGeometry(.075, 16, 12), new W.T.MeshBasicMaterial({ color: c }), ...p, S); m.castShadow = false; return m; }; let tag = null, side = 0;
    const smoke = async (at, col, n) => { const d = W.dots(n, .3, col, S); d.q.forEach(q => Object.assign(q, { x: at[0], y: at[1], z: at[2], t: Math.random(), vx: U.rnd(-.2, .2), vz: U.rnd(-.2, .2) })); await g.tween(1.9, t => { d.q.forEach(q => { q.t = (q.t + .02) % 1; q.x = at[0] + q.vx * q.t; q.y = at[1] + q.t * .9; q.z = at[2] + q.vz * q.t; q.a = (1 - q.t) * .7 * Math.min(1, t * 3); }); d.up(); }, t => t); d.m.removeFromParent(); };
    g.whatif('如果轉吹掃針閥？', 'purge', async () => { g.look({ at: [.32, 1.25, 1], az: 10, el: 10, w: 1.5, h: 1.4 }, .6); await g.wait(.7); const a = g.tag3('流量變了', [.32, 1.75, 1.2], { cls: 'warn' }), d = W.dots(16, .07, '#d8321c', S); await g.tween(1.4, t => { d.q.forEach((q, i) => { q.x = (i % 2 ? .52 : .12); q.z = 1.16; q.y = 1.05 + Math.abs(Math.sin(t * 5 + i)) * .5; q.a = i < 2 ? 1 : 0; }); d.up(); }, t => t); return () => { a.remove(); d.m.removeFromParent(); g.look(side ? B : F, .6); }; });
    g.whatif('如果接前面的 10 A 端子？', 'front', async () => { g.look({ at: [1, 2.85, .6], az: 18, el: 12, w: 1.9, h: 1.6 }, .7); await g.wait(.7); st.psu.show('25 A'); await smoke([1.15, 2.86, .75], '#8a8f9c', 30); return () => { st.psu.show('0.0 A'); g.look(side ? B : F, .6); }; });
    g.guide('點發亮的地方', '一個一個認識。空白處拖一下，可以轉著看。');
    for (const [id, p, s, en, zh, why] of L) {
      if (s !== side) { side = s; W.light([0, 0, 0], 3.4, -1); await g.look(B, 1.3); } const d = dot(p, '#ff4b26'); g.point(p, .22); if (tag) tag.remove(); tag = g.tag3(en, [p[0], p[1] + (p[1] > 2.4 ? .52 : -.3), p[2]], {});
      await new Promise(res => { const it = g.tap3(d, () => { it.remove(); res(); }, { pad: 34 }); tag.e.style.pointerEvents = 'auto'; tag.e.onclick = () => { if (!g.busy) { it.remove(); res(); } }; }); d.material.color.set('#1fb37a'); g.point(); g.snd.good(); tag.set(`${en}<br>${zh}`); tag.e.classList.add('good'); g.guide(`${en}：${zh}`, why + (id === 'koh' ? '' : ' <u>點下一個。</u>')); g.step(); await g.wait(.35);
    }
    g.boom([0, 3.2, 0], 60); await g.press('認識完了'); if (tag) tag.remove();
  },
});
})();
