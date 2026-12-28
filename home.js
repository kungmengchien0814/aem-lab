// 首頁：3D 闖關地圖的說明卡、可以拉電流的單電池剖面、三個工具入口。
(() => {
'use strict';
const D = window.AEM, LAB = window.LAB, A = LAB.art, U = LAB.u, { $, rnd } = U, S = LAB.store;

LAB.toc = [['safe', '安全與穿戴'], ['tour', '認識測試台'], ['mix', '配藥'], ['soak', '活化 MEA'], ['gasket', '量厚度選墊片'], ['stack', '組裝治具'], ['bolt', '鎖螺絲'], ['pipe', '接管接線'], ['boot', '開機'], ['leak', '測漏與升溫'], ['run', '定電流活化'], ['stop', '停機與保存']];

/* ---------- 單電池剖面 ---------- */
function cell() {
  const s = $('#cell'); if (s.dataset.on) return; s.dataset.on = 1;
  s.innerHTML = `<g>${A.section()}${A.t(56, 136, 'A', { s: 40, d: 1, c: '#fff' })}${A.t(304, 136, 'C', { s: 40, d: 1, c: '#fff' })}${A.t(60, 22, '陽極 +', { s: 18, d: 1, c: 'var(--on)', a: 'r' })}${A.t(300, 22, '陰極 −', { s: 18, d: 1, c: 'var(--on)', a: 'l' })}${A.t(148, 233, '鎳氈', { s: 14, c: 'var(--on)' })}${A.t(181, 236, '膜', { s: 14, c: 'var(--on)' })}${A.t(212, 233, '碳紙', { s: 14, c: 'var(--on)' })}${A.t(86, 232, 'KOH 進', { s: 14, c: 'var(--on)', a: 'r' })}</g>`;
  const NS = 'http://www.w3.org/2000/svg', bub = (to, n, x0, x1, c) => Array.from({ length: n }, () => { const e = document.createElementNS(NS, 'circle'); e.setAttribute('r', rnd(2, 4.6).toFixed(1)); e.setAttribute('fill', '#fff'); e.setAttribute('stroke', c); e.setAttribute('stroke-width', 1.4); $(to, s).append(e); return { e, x: rnd(x0, x1), x0, x1, y: rnd(12, 206), v: rnd(28, 60), p: rnd(0, 6), on: false }; });
  const a = bub('#cx-a', 26, 105, 130, '#2f8fb3'), c = bub('#cx-c', 52, 231, 256, '#8a93a8');
  const ion = Array.from({ length: 9 }, (_, i) => { const g = document.createElementNS(NS, 'g'); g.innerHTML = `<circle r="9" fill="#fff" stroke="#11182f" stroke-width="1.200"/>${A.t(0, 3.6, 'OH⁻', { s: 9.5, c: '#11182f', x: 'font-weight:700' })}`; $('#cx-m', s).append(g); return { g, t: (i * 4 % 9) / 9, y: 50 + i * 18 + rnd(-3, 3) }; });
  const inp = $('#cell-i'), out = $('#cell-o'); let I = +inp.value;
  const show = () => { I = +inp.value; inp.style.setProperty('--p', I / 25 * 100 + '%'); out.textContent = (I % 1 ? I.toFixed(2) : I) + ' A'; $('#cell-h').textContent = Math.round(D.h2(I)); $('#cell-x').textContent = Math.round(D.o2(I)); }; inp.addEventListener('input', show); show();
  let last = 0; const calm = U.calm();
  const step = now => {
    requestAnimationFrame(step); if ($('#home').hidden) { last = now; return; } const dt = Math.min(.05, (now - last) / 1000) * (calm ? .3 : 1); last = now;
    [[a, I / 25], [c, I / 25]].forEach(([arr, k]) => arr.forEach((b, i) => { b.y -= b.v * dt; b.p += dt * 4; if (b.y < 12) { b.y = 206; b.x = rnd(b.x0, b.x1); b.on = i < arr.length * k; } if (i >= arr.length * k && k === 0) b.on = false; b.e.setAttribute('cx', (b.x + Math.sin(b.p) * 1.4).toFixed(1)); b.e.setAttribute('cy', b.y.toFixed(1)); b.e.setAttribute('opacity', b.on ? .95 : 0); }));
    ion.forEach((o, i) => { o.t += dt * (.12 + .5 * I / 25) * (I ? 1 : 0); if (o.t > 1) o.t -= 1; const v = I > 0 && i < 2 + 7 * I / 25; o.g.setAttribute('transform', `translate(${(222 - 84 * o.t).toFixed(1)} ${o.y.toFixed(1)})`); o.g.setAttribute('opacity', v ? Math.min(1, Math.sin(o.t * Math.PI) * 2.2).toFixed(2) : 0); });
  };
  [...a, ...c].forEach((b, i) => { b.on = (i % 26) < 26 * I / 25 * 1; }); requestAnimationFrame(step);
}

const tools = [
  ['ref', '速查表', '關鍵數字、步驟順序和絕對不要做的事。', () => `<rect x="14" y="8" width="48" height="60" rx="4" fill="#fff" stroke="#11182f" stroke-width="2.500"/><path d="M14 20h48" stroke="var(--plate)" stroke-width="9"/><path d="M22 34h32M22 43h32M22 52h20" stroke="#11182f" stroke-width="2.500" stroke-linecap="round"/>`],
  ['calc', '計算機', '配藥要秤幾克、墊片要多厚、產多少氫。', () => `<rect x="16" y="6" width="44" height="64" rx="6" fill="var(--plate)" stroke="#11182f" stroke-width="2.500"/><rect x="22" y="13" width="32" height="13" rx="2" fill="#dff3ea" stroke="#11182f" stroke-width="1.500"/>${[0, 1, 2].map(y => [0, 1, 2].map(x => `<rect x="${22 + x * 12}" y="${33 + y * 11}" width="8" height="7" rx="1.500" fill="${x === 2 && y === 2 ? 'var(--hot)' : '#fff'}"/>`).join('')).join('')}`],
  ['fix', '出狀況怎麼辦', '看現場可能遇到的問題，一步一步找原因。', () => `<path d="M38 8 70 66H6z" fill="#f5cf2e" stroke="#11182f" stroke-width="2.500" stroke-linejoin="round"/><path d="M38 28v18" stroke="#11182f" stroke-width="6" stroke-linecap="round"/><circle cx="38" cy="56" r="3.600" fill="#11182f"/>`],
];
let from = -1, tool = false; addEventListener('hashchange', e => { const m = /#([\w-]+)$/.exec(e.oldURL || ''); from = m ? LAB.toc.findIndex(([id]) => id === m[1]) : -1; tool = !!m && /^(ref|calc|fix)/.test(m[1]); });
const toTools = smooth => $('.tools').scrollIntoView({ behavior: smooth && !U.calm() ? 'smooth' : 'auto' });
LAB.home = back => {
  cell(); const ok = LAB.world && LAB.world.ok; $('#map3').hidden = !ok; $('#flat').hidden = ok;
  if (ok) {
    const H = LAB.world.hub, n = LAB.toc.filter(([id]) => S.done(id)).length;
    H.onfocus = i => { const [id, t] = LAB.toc[i], l = LAB.levels.find(q => q.id === id), s = S.done(id); $('#fcard').innerHTML = `<div><small>第 ${i} 關${s ? '，走過了 ✓' : ''}</small><b>${t}</b><p>${l.goal}</p></div><a class="btn" href="#${id}">${s ? '再玩' : '開始'}</a>`; };
    H.refocus(); H.map(); const flat = $('#map3').classList.contains('flat'); $('#sum3').textContent = n ? `走過 ${n}／12 關` : flat ? '點一個平台開始' : '往下滑，沿著管子走 12 關';
    const i = from >= 0 && !S.done(LAB.toc[from][0]) ? from : n ? H.next() : 0; if (flat) H.focusOn(i); else if (back || n || from >= 0) H.goto(i); else scrollTo(0, 0);
    $('#totools').onclick = () => { LAB.snd.click(); toTools(true); };
  }
  $('#tools').innerHTML = tools.map(([id, t, s, p]) => `<li><a href="#${id}"><svg viewBox="0 0 76 76" aria-hidden="true">${p()}</svg><span><b>${t}</b><span>${s}</span></span></a></li>`).join(''); if (tool) toTools();
};
})();
