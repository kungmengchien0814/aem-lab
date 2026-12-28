// 速查表、計算機。數字都從 data.js 來。
(() => {
'use strict';
const { AEM: D, LAB } = window, U = LAB.u, { $, $$, mk } = U, S = LAB.store, M = D.mix, Q = D.torque, F = D.flow, H = D.heat, N = D.n2, f1 = (v, n = 1) => v.toFixed(n);

/* ---------- 速查表 ---------- */
const tb = (head, rows, cls = '') => `<div class="tbw"><table class="tb ${cls}">${head ? `<thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const ol = a => `<ol class="ord">${a.map(t => `<li>${t}</li>`).join('')}</ol>`;
const SEC = () => [
  ['num', '關鍵數字', `<dl class="big">${[
    ['碳紙側墊片', `${D.gasket.paper} <small>µm</small>`, '鎳氈側先量厚度再選'],
    ['鎖螺絲', `${Q.steps.join(' → ')} <small>N·m</small>`, `漏了再到 ${Q.more}，不超過 ${Q.max}`],
    ['KOH 流量', `${F.use} <small>mL/min</small>`, `${F.min}–${F.max} 都可以，整段固定`],
    ['室溫測漏', `${D.leakMin} <small>分鐘</small>`, '不通電、不加熱'],
    ['電池溫度', `${H.lo}–${H.hi} <small>°C</small>`, `加熱設 ${H.sv} °C`],
    ['電壓上限', `${f1(D.volt.max)} <small>V</small>`, '頂到就退回前一級'],
    ['氮氣壓力', `${N.lo}–${N.hi} <small>kgf/cm²</small>`, '看左邊小錶'],
    ['活化', '2 天 → 8 小時', '3 M KCl，再換 1 M KOH'],
  ].map(([a, b, c]) => `<div><dt>${a}</dt><dd>${b}</dd><p>${c}</p></div>`).join('')}</dl>`],
  ['mix', '配藥', tb(['溶液', '用途', '體積', '純藥'], [M.kcl3, M.koh1, M.kcl1].map(m => [m.name, m.use, `${m.ml} mL`, `${m.salt} ${m.g} g`])) + `<p>KOH 要除以瓶上的純度：95% 秤 ${f1(D.grams('KOH', 1, 150, .95), 2)} g，85% 秤 ${f1(D.grams('KOH', 1, 150, .85), 2)} g。KOH 慢慢加進水裡，會發熱。KCl 溶解會變冷，回到室溫再定容。</p>`],
  ['stack', '疊層順序', `<ol class="layers"><li class="a">A 側流道板（陽極 +）</li><li class="g">陽極墊片</li><li class="n">鎳氈，放在墊片開口裡</li><li class="m">MEA，有編號的那面朝 A 側</li><li class="c">碳紙，放在墊片開口裡</li><li class="g">陰極墊片</li><li class="k">C 側流道板（陰極 −）</li></ol><p>從 C 側往上疊。膜要蓋住整圈墊片，鎖好後量兩極電阻，接近 0 Ω 就是短路。</p>`],
  ['pipe', '接管接線', tb(['機台', '接到'], [['POSITIVE(+) SUPPLY', 'A 側下面'], ['POSITIVE(+) RETURN', 'A 側上面'], ['NEGATIVE(−) SUPPLY', 'C 側下面，不供液'], ['NEGATIVE(−) RETURN', 'C 側上面'], ['電源 紅（+）', 'A 側極耳'], ['電源 黑（−）', 'C 側極耳'], ['H₂ VENT、O₂ VENT', `各一條管子，出口離 ${D.ventGap} m 以上`], ['NEGATIVE(−) DRAIN', '廢液桶']]) + `<p>電源線接背面的大電流端子。前面板的端子只能 ${D.frontMax} A。</p>`],
  ['boot', '開機', ol(['開電閘', `氮氣：背面球閥先關 → 調壓閥轉鬆 → 鋼瓶閥開約一圈 → 調到 ${N.lo}–${N.hi} → 開背面球閥`, 'SYSTEM POWER SWITCH', '登入軟體，警報重置、警報關閉、確認所有、清除訊息', '看氣源壓力、溫度、壓力、循環桶液位'])],
  ['leak', '測漏與升溫', ol([`流量 ${F.use} mL/min、加熱關，按儲存`, 'Safety Button → Apply → 啟用燃料', `室溫循環 ${D.leakMin} 分鐘，看治具外面、接頭、陰極出口`, `沒漏才開加熱，設 ${H.sv} °C，按儲存`])],
  ['run', '電流階梯', tb(['電流', '時間', 'H₂', 'O₂'], D.ladder.map(x => [`${x.I} A`, x.t, Math.round(D.h2(x.I)), Math.round(D.o2(x.I))]), 'nm') + '<p>H₂、O₂ 是理論值，單位 mL/min（0 °C、1 atm）。一通電就要有氣泡，沒有就馬上停止電供。</p>'],
  ['stop', '停機', ol(['停止電供', '停止燃料', '流量、溫度、電流、電壓設定值歸零，按儲存', '關軟體，關電腦', 'SYSTEM POWER SWITCH', '關 KOH、DI 水的來源', '氮氣：關背面球閥 → 調壓閥轉鬆 → 關鋼瓶閥 → 放掉殘氣，錶歸 0', '關電閘', '拆電池。MEA 泡 1 M KCl 密封、貼標籤，碳紙和鎳氈另外收'])],
  ['never', '絕對不要', `<ul class="never">${['讓膜碰到純水。沖洗、測漏、保存都不行', `扭力超過 ${Q.max} N·m`, `把 25 A 接在電源供應器前面的 ${D.frontMax} A 端子`, '把 H₂ 和 O₂ 排氣併成一條，或 O₂ VENT 開著不接', '一通電沒氣泡，還繼續加電流', '轉前面板的吹掃針閥', '沒測漏就升溫、通電', '把鹼液長時間裝在玻璃容器裡'].map(t => `<li>${t}</li>`).join('')}</ul>`],
  ['word', '縮寫', tb(null, [['SV', '設定值'], ['PV', '實際讀值'], ['SW', '開關'], ['Po.／Positive', '正極，也就是陽極，產 O₂'], ['Ne.／Negative', '負極，也就是陰極，產 H₂'], ['B.P.', '背壓'], ['Null', '沒有讀值']])],
];
LAB.pages.ref = () => {
  const s = SEC(), v = LAB.page('速查表', `<nav class="jump" aria-label="跳到">${s.map(([id, t]) => `<button type="button" data-j="${id}">${t}</button>`).join('')}</nav><div class="wrap ref">${s.map(([id, t, h]) => `<section id="r-${id}"><h2>${t}</h2>${h}</section>`).join('')}</div>`);
  $$('.jump button', v).forEach(b => { b.onclick = () => { const e = $('#r-' + b.dataset.j); scrollTo({ top: e.getBoundingClientRect().top + scrollY - 116, behavior: U.calm() ? 'auto' : 'smooth' }); }; });
};

/* ---------- 計算機 ---------- */
const num = (id, label, unit, v, o = {}) => `<label class="num"><span>${label}</span><span class="nb"><input id="${id}" type="number" inputmode="decimal" min="${o.min || 0}" ${o.max ? `max="${o.max}"` : ''} step="any" value="${v}"><em>${unit}</em></span></label>`;
LAB.pages.calc = () => {
  const c = Object.assign({ sol: 'koh1', ml: 150, pu: 85, gdl: 340, comp: 20, bd: 0, I: 25 }, S.d.calc), keep = () => { S.d.calc = c; S.save(); };
  const v = LAB.page('計算機', `<div class="wrap calc">
    <section><h2>要秤幾克</h2><div class="seg" role="group" aria-label="溶液">${Object.entries(M).map(([k, m]) => `<button type="button" data-s="${k}">${m.name}</button>`).join('')}</div>
      <div class="two">${num('c-ml', '體積', 'mL', c.ml)}${num('c-pu', '瓶上的純度', '%', c.pu, { max: 100 })}</div><output class="ans" id="c-g"></output><p class="how" id="c-gh"></p></section>
    <section><h2>墊片厚度</h2><div class="two">${num('c-gdl', '擴散層原厚', 'µm', c.gdl)}${num('c-comp', '要壓多少', '%', c.comp, { max: 100 })}${num('c-bd', '那一側的 Border', 'µm', c.bd)}</div><output class="ans" id="c-p"></output><p class="how" id="c-ph"></p></section>
    <section><h2>產多少氣</h2>${num('c-i', '電流', 'A', c.I)}<div class="ans3"><output id="c-h"></output><output id="c-o"></output><output id="c-w"></output></div><p class="how">H₂（mL/min）＝ I ÷（2 × 96485）× 60 × 22414，約 7 × I。這是 0 °C、1 atm 的理論值。</p></section></div>`);
  const val = id => { const n = parseFloat($('#' + id).value); return isFinite(n) && n >= 0 ? n : NaN; }, bad = (id, t) => { $('#' + id).innerHTML = `<small>${t}</small>`; };
  const up = () => {
    const m = M[c.sol], ml = val('c-ml'), pu = val('c-pu'), gdl = val('c-gdl'), cp = val('c-comp'), bd = val('c-bd'), I = val('c-i'); $$('.seg button', v).forEach(b => b.setAttribute('aria-pressed', b.dataset.s === c.sol));
    if (ml > 0 && pu > 0 && pu <= 100) { $('#c-g').innerHTML = `${f1(D.grams(m.salt, m.c, ml, pu / 100), m.salt === 'KOH' ? 2 : 1)} <small>g ${m.salt}</small>`; $('#c-gh').innerHTML = `${m.c} mol/L × ${+(ml / 1000).toFixed(4)} L × ${D.mw[m.salt]}${pu < 100 ? ` ÷ ${+(pu / 100).toFixed(3)}` : ''}${ml < m.need ? `<br><b>泡一片 MEA 至少要 ${m.need} mL。</b>` : ''}`; Object.assign(c, { ml, pu }); } else { bad('c-g', pu > 100 ? '純度最多 100%' : '填體積和純度'); $('#c-gh').textContent = ''; }
    if (gdl > 0 && cp >= 0 && cp < 100 && bd >= 0) { const p = D.pad(gdl, cp / 100, bd); $('#c-p').innerHTML = p > 0 ? `${Math.round(p)} <small>µm</small>` : '<small>算出來不到 0，檢查一下數字</small>'; $('#c-ph').innerHTML = `${gdl} ×（1 − ${+(cp / 100).toFixed(3)}）− ${bd}。沒有邊框就填 0。<br>我們碳紙側固定用 ${D.gasket.paper} µm。鎳氈是金屬，不能壓太多，先量再選。`; Object.assign(c, { gdl, comp: cp, bd }); } else { bad('c-p', '填三個數字'); $('#c-ph').textContent = ''; }
    if (I >= 0) { $('#c-h').innerHTML = `<b>${Math.round(D.h2(I))}</b><small>mL/min H₂</small>`; $('#c-o').innerHTML = `<b>${Math.round(D.o2(I))}</b><small>mL/min O₂</small>`; $('#c-w').innerHTML = `<b>${f1(D.water(I), 2)}</b><small>mL/min 耗水</small>`; c.I = I; } else ['c-h', 'c-o', 'c-w'].forEach(i => { $('#' + i).innerHTML = '<b>–</b>'; });
    keep();
  };
  $$('.seg button', v).forEach(b => { b.onclick = () => { c.sol = b.dataset.s; const m = M[c.sol]; $('#c-ml').value = m.ml; $('#c-pu').value = m.salt === 'KOH' ? 85 : 100; LAB.snd.tick(); up(); }; }); $$('input', v).forEach(i => i.addEventListener('input', up)); up();
};
})();
