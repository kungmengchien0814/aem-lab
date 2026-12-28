// 第 5 關：組裝治具。從 C 側往上疊，MEA 陽極面朝上，膜要蓋住整圈墊片，擴散層平放在開口裡
(() => {
'use strict';
const { LAB } = window, U = LAB.u;
const Y = { C: 0, gC: .4, paper: .402, mea: .68, felt: .94, gA: .95, A: 1.22 }, Z = -.62, TS = .5;
const HOME = { at: [0, .34, .42], az: 12, el: 42, w: 2.85, h: 3.5 };
// [代號, 名字, x, z]
const TRAY = [['g', '墊片', -.9, .55], ['paper', '碳紙', 0, .55], ['mea', 'MEA', .9, .55], ['felt', '鎳氈', -.9, 1.2], ['g2', '墊片', 0, 1.2], ['A', 'A 側流道板', .9, 1.2], ['small', '裁太小的膜', -.9, 1.84]];

LAB.level({
  id: 'stack', n: 5, title: '組裝治具', steps: 7,
  goal: '從 C 側開始，一層一層往上疊，把 MEA 裝進治具。',
  simple: '零件大小照比例，厚度畫得比較誇張。活化好的 MEA 是濕的，實際上要戴手套拿。',
  keys: ['由下往上：C 側流道板、陰極墊片、碳紙、MEA（陽極面朝上）、鎳氈和陽極墊片、A 側流道板。', '編號是正字、缺口在左上，那一面就是陽極面，朝 A 側、貼鎳氈。', '膜要比墊片開口大，蓋住整圈墊片。碳紙和鎳氈平放在開口裡，邊緣不能翹到墊片上。'],
  onsite: '蓋上 A 側之前，把整圈邊緣再看一次：膜有沒有蓋滿、碳紙和鎳氈有沒有翹起來。太緊就沿邊修一點。',
  see: {
    small: { t: '膜太小，KOH 從旁邊跑過去', why: 'KOH 會從膜邊直接竄到陰極，所以陰極出口一直有液體。碳紙和鎳氈也會在膜邊碰到，形成短路，有電流卻沒有氣泡。', fix: '膜要比墊片開口大，整圈都壓在墊片上。有灰色邊框的 MEA 就蓋得住。' },
    flip: { t: 'MEA 裝反，電壓會偏高', why: '兩面塗的觸媒不一樣。裝反會讓電壓明顯偏高，產氣也不正常。', fix: '編號看起來是正字、缺口在左上的那一面朝上，也就是朝 A 側。' },
    lift: { t: '有一邊翹在墊片上', why: '那裡會比較厚，鎖起來不平，會漏液或短路。', fix: '整片平放在開口裡。太緊就沿邊修一點，不要硬塞。' },
  },

  async play(g) {
    const W = LAB.world, P = LAB.props, S = g.set3(HOME, { lr: 2.6, who: [1.02, -1.02, -2.75, 1.15] }), L = {}, T = {};
    const mute = v => W.tags.classList.toggle('mute', v), name = (t, k) => { if (T[k]) T[k].remove(); T[k] = g.tag3(t, [1.02, Y[k] + .05, Z], { cls: 'plain lay' }); };
    const C = P.plate('C'); C.position.set(0, 0, Z); S.add(C); L.C = C; name('C 側', 'C');
    const make = { g: P.gasket, g2: P.gasket, paper: P.paper, mea: P.mea, small: P.small, felt: P.felt, A: () => P.plate('A', { back: 1 }) };
    const zone = g.zone3('st', [0, .56, Z], .74, { name: '疊上去', top: true, px: 120 }), it = {}; let want = [], placed = null;
    TRAY.forEach(([k, n, x, z]) => {
      const o = make[k](), ts = k === 'A' ? .42 : TS; o.scale.setScalar(ts); o.position.set(x, .01, z); S.add(o); const size = v => { const a = o.scale.x; return g.tween(.18, q => o.scale.setScalar(U.lerp(a, v, q))); };
      it[k] = Object.assign(g.grab(o, { name: n, y: 1.05, tagOff: [0, 0, .36], pad: 12, drop: async () => {
        const t = it[k]; if (k === 'small') { size(1); await g.see('small', () => leak(g, o)); size(ts); t.back(); return; }
        if (!want.includes(k)) { g.toast(k === 'A' ? 'A 側流道板最後才蓋' : k === 'felt' ? '鎳氈是陽極側的，等一下' : k === 'mea' ? 'MEA 在碳紙上面，等一下' : '這一片等一下才放'); size(ts); t.back(); return; }
        g.busy = true; g.point(); size(1); placed(k);
      } }), { size });
    });
    const next = (keys, t, why, off) => { want = keys; g.busy = false; g.guide(t, why); g.point(it[keys[0]].obj, .3); if (off) g.drop3; return new Promise(r => { placed = r; }); };
    const land = async (k, y, label) => { g.drop3(it[k]); L[y] = it[k].obj; await g.fly(it[k].obj, [0, Y[y], Z], .32, .12); g.snd.snap(); name(label, y); };
    const a = g.whatif('如果膜太小？', 'small', async () => { const o = P.small(); o.position.set(0, 1.3, Z); S.add(o); await leak(g, o); o.removeFromParent(); });

    await next(['g', 'g2'], '先把一片墊片拖到 C 側流道板上', '墊片負責密封，中間的開口剛好放擴散層。空白處可以拖著轉視角。').then(async k => { await land(k, 'gC', '陰極墊片'); it.g2 = k === 'g' ? it.g2 : it.g; });
    zone.moveTo([0, .6, Z]); g.step();
    await next(['paper'], '再來是碳紙，拖進墊片的開口', 'C 側是陰極，陰極配碳紙。鎳氈留給陽極。'); mute(true); await align(g, it.paper, Y.paper, '碳紙'); mute(false); await land('paper', 'paper', '碳紙'); await g.look(HOME, .5); zone.moveTo([0, .86, Z]); g.step();
    const face = Math.random() < .5 ? 'C' : 'A';
    await next(['mea'], '放 MEA', '有灰色邊框的那一片。邊框比開口大，才蓋得住整圈墊片。'); mute(true); await turn(g, it.mea, face); g.look({ at: [0, .6, Z], az: 0, el: 80, w: 1.75, h: 1.9 }, .6); await land('mea', 'mea', 'MEA'); await cover(g); mute(false); a.remove(); await g.look(HOME, .6); zone.moveTo([0, 1.12, Z]); g.step();
    const g2 = it.g.obj === L.gC ? 'g2' : 'g'; let left = ['felt', g2];
    while (left.length) { const k = await next(left, left.length === 2 ? '換陽極這一側：鎳氈和另一片墊片' : left[0] === 'felt' ? '把鎳氈放進開口' : '再放陽極墊片', '兩片墊片是分開的，陰極、陽極各一片。'); if (k === 'felt') { mute(true); await align(g, it.felt, left.length === 2 ? .7 : Y.felt, '鎳氈'); mute(false); await land('felt', 'felt', '鎳氈'); await g.look(HOME, .5); } else await land(k, 'gA', '陽極墊片'); left = left.filter(q => q !== k); }
    zone.moveTo([0, 1.36, Z]); g.step();
    await next(['A'], '最後蓋上 A 側流道板', '蓋之前，邊緣再看一次：膜有蓋滿，碳紙和鎳氈沒有翹。'); zone.off = true; await land('A', 'A', 'A 側');
    g.guide('組好了', '接下來要鎖螺絲，把它壓緊。'); g.busy = true; g.drop3(it.small); it.small.obj.visible = false; Object.values(T).forEach(t => t.remove());
    const to = { gC: .19, paper: .19, mea: .225, gA: .243, felt: .243, A: .29 }; g.look({ at: [0, .3, Z], az: 28, el: 30, w: 2.5, h: 2.3 }, 1); await Promise.all(Object.entries(to).map(([k, y]) => g.fly(L[k], [0, y, Z], .8))); g.snd.snap(); g.step(); g.ok('壓平了'); g.boom([0, .5, Z], 60); await g.wait(1.7);
  },
});

/* 從上面看，把擴散層移到正中間 */
async function align(g, it, y, name) {
  const W = LAB.world, T = W.T, o = it.obj, zs = W.zones.get('st'); zs.off = true; if (it.tag) it.tag.hide = true;
  await Promise.all([g.look({ at: [0, y, Z], az: 0, el: 89, w: 1.5, h: 1.75 }, .55), g.fly(o, [U.pick([-1, 1]) * U.rnd(.12, .19), y + .03, Z + U.pick([-1, 1]) * U.rnd(.1, .17)], .3)]);
  const good = () => Math.abs(o.position.x) < .026 && Math.abs(o.position.z - Z) < .026, line = new T.LineLoop(new T.BufferGeometry().setFromPoints([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new T.Vector3(a * .354, .062, b * .354))), new T.LineBasicMaterial({ color: '#ff4b26' })); o.add(line); line.renderOrder = 9;
  const tip = g.tag3('', [0, y, Z + .72], {}); let was = null;
  const paint = () => { const k = good(); o.rotation.y = -(o.position.x) * .9; o.position.y = y + (k ? 0 : .035); o.rotation.z = k ? 0 : -(o.position.x) * .22; if (k === was) return; was = k; line.material.color.set(k ? '#1fb37a' : '#ff4b26'); tip.set(k ? '✓ 平放好了' : '有一邊壓到墊片'); tip.e.className = 'tag3 ' + (k ? 'good' : 'warn'); if (k) g.snd.snap(); }; paint();
  g.busy = false; g.guide(`把${name}移到開口正中間`, '四邊都不要壓到墊片，才會平。'); const old = { drop: it.drop, y: it.y };
  Object.assign(it, { free: true, y: y + .03, limit: p => { p.x = U.clamp(p.x, -.3, .3); p.z = U.clamp(p.z, Z - .3, Z + .3); }, drop: () => { it.goal = null; if (Math.abs(o.position.x) < .05 && Math.abs(o.position.z - Z) < .05) { o.position.x = 0; o.position.z = Z; } paint(); } }); const st = g.loop(paint);
  const w = g.whatif('如果不放平？', 'lift', () => g.tween(1, t => { o.position.x = .17; o.rotation.z = -.05 + Math.sin(t * 12) * .04; }));
  await new Promise(res => { const b = g.btn('放平了', async () => { if (good()) { b.remove(); res(); } else await g.see('lift', () => g.tween(.7, t => { o.rotation.z = Math.sin(t * 12) * .06; })); }); });
  st(); w.remove(); g.busy = true; Object.assign(it, old, { free: false, goal: null, lifted: false, limit: null }); o.rotation.set(0, 0, 0); o.remove(line); tip.remove(); zs.off = false;
}

/* 看清楚 MEA 是哪一面朝上：翻面是真的把零件轉過來 */
async function turn(g, it, face) {
  const o = it.obj, zs = LAB.world.zones.get('st'); zs.off = true; if (it.tag) it.tag.hide = true; o.rotation.z = face === 'A' ? 0 : Math.PI; await Promise.all([g.look({ at: [0, 1.5, Z + .2], az: 0, el: 64, w: 1.6, h: 1.6 }, .6), g.fly(o, [0, 1.5, Z + .2], .4)]);
  const tip = g.tag3('', [0, 1.5, Z - .5], {}), say = () => { const a = face === 'A'; tip.set(a ? '陽極面朝上 ✓' : '陰極面朝上'); tip.e.className = 'tag3 ' + (a ? 'good' : 'warn'); g.why(a ? '編號是正字，缺口在左上：這就是陽極面，朝上貼鎳氈。' : '編號是反的，缺口在右上：這是陰極面，要翻過來。'); };
  g.busy = false; it.off = true; g.guide('把陽極面朝上', ''); say();
  await new Promise(res => { const r = g.row(); g.btn('翻面', async () => { g.busy = true; g.snd.tick(); const a = o.rotation.z, b = face === 'A' ? Math.PI : 0; await g.tween(.45, t => { o.rotation.z = U.lerp(a, b, t); o.position.y = 1.5 + Math.sin(t * Math.PI) * .22; }); face = face === 'A' ? 'C' : 'A'; say(); g.busy = false; }, { to: r, line: true }); g.btn('放進去', async () => { if (face === 'A') { r.remove(); res(); } else await g.see('flip'); }, { to: r }); });
  g.busy = true; tip.remove(); zs.off = false;
}

/* 檢查膜有沒有蓋住整圈：綠色的光沿著墊片走一圈 */
async function cover(g) {
  const T = LAB.world.T, r = .43, y = Y.mea + .035, p = [[-r, -r], [r, -r], [r, r], [-r, r], [-r, -r]].map(([a, b]) => new T.Vector3(a, y, b + Z)), path = new T.CurvePath(); p.slice(1).forEach((q, i) => path.add(new T.LineCurve3(p[i], q)));
  const zs = LAB.world.zones.get('st'); zs.off = true; const m = new T.Mesh(new T.TubeGeometry(path, 160, .028, 8), new T.MeshBasicMaterial({ color: '#1fb37a' })); g.S.add(m); g.guide('檢查一圈邊緣', '膜比開口大，整圈都壓在墊片上，KOH 就跑不過去。'); await g.tween(1.2, t => m.geometry.setDrawRange(0, Math.round(160 * t) * 48), t => t); g.ok('整圈都蓋住了'); await g.wait(1.2); m.removeFromParent(); zs.off = false;
}

/* 膜太小：KOH 從縫隙往下漏，兩側的擴散層碰到冒火花 */
async function leak(g, o) {
  const W = LAB.world, T = W.T, zs = W.zones.get('st'); zs.off = true; W.tags.classList.add('mute'); g.look({ at: [0, .6, Z], az: 12, el: 56, w: 1.75, h: 1.9 }, .5); await g.fly(o, [0, .56, Z], .35); const y = o.position.y, fr = new T.Group(); [[0, -.335, .72, .05], [0, .335, .72, .05], [-.335, 0, .05, .62], [.335, 0, .05, .62]].forEach(([x, z, w, d]) => { const q = W.mesh(new T.BoxGeometry(w, .02, d), W.liquid('#35c3ee'), x, y, z + Z, fr); q.material.opacity = 0; }); g.S.add(fr);
  const d = W.dots(40, .07, '#35c3ee', g.S), sp = W.dots(14, .11, '#ffd23f', g.S), a = g.tag3('KOH 從這圈漏過去', [0, y, Z - .62], { cls: 'warn' }), b = g.tag3('碳紙和鎳氈在邊緣碰到', [0, y, Z + .66], { cls: 'warn' }), edge = q => { const s = U.pick([-1, 1]), v = U.rnd(-.33, .33); if (Math.random() < .5) { q.x = s * .335; q.z = Z + v; } else { q.x = v; q.z = Z + s * .335; } };
  await g.tween(2.4, t => { fr.children.forEach(q => { q.material.opacity = Math.min(.8, t * 3); }); d.q.forEach(q => { if (q.a <= 0 || q.y < .05) { edge(q); q.y = y; q.a = Math.random() < .2 ? .9 : 0; q.vy = 0; } q.vy -= .012; q.y += q.vy; }); d.up(); sp.q.forEach(q => { if (Math.random() < .25) { edge(q); q.y = y + .03; q.a = t > .35 && Math.random() < .6 ? 1 : 0; } }); sp.up(); }, t => t);
  [fr, d.m, sp.m].forEach(q => q.removeFromParent()); a.remove(); b.remove(); W.tags.classList.remove('mute'); zs.off = false; g.look(HOME, .5);
}
})();
