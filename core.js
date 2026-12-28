// 共用引擎：存檔、音效、換頁、每一關的流程和操作元件。畫面都在 world.js（3D）。
// 每一關是一個檔（levels/*.js），用 LAB.level({...}) 登記：
//   id 網址代號、n 編號、title、goal 這關要做什麼、simple 簡化了什麼、keys 三個重點、onsite 到現場要注意、steps 進度格數
//   see 「如果這樣做會怎樣」的說明 { 代號: { t 會發生什麼, why 為什麼, fix 正確做法 } }
//   play(g) 是 async 函式，照流程一步一步 await；g 是下面的 Game
(() => {
'use strict';
const D = window.AEM, LAB = window.LAB = { levels: [], pages: {}, speed: 1, game: null };

/* ---------- 小工具 ---------- */
const U = LAB.u = {
  $: (s, r) => (r || document).querySelector(s),
  $$: (s, r) => [...(r || document).querySelectorAll(s)],
  mk(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; if (tag === 'button') e.type = 'button'; return e; },
  clamp: (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  lerp: (a, b, t) => a + (b - a) * t,
  rnd: (a, b) => a + Math.random() * (b - a),
  pick: a => a[Math.floor(Math.random() * a.length)],
  shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  ease: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  calm: () => matchMedia('(prefers-reduced-motion:reduce)').matches,
};
const { $, mk, clamp } = U;

/* ---------- 存檔：讀不到就當新玩家 ---------- */
const store = LAB.store = {
  d: { v: 2, done: {}, calc: {}, fix: {} },
  load() { try { const o = JSON.parse(localStorage.getItem('aemlab-progress') || 'null'); if (!o) return; if (o.done && typeof o.done === 'object') this.d.done = o.done; if (o.lv) Object.keys(o.lv).forEach(k => { this.d.done[k] = 1; }); ['calc', 'fix'].forEach(k => { if (o[k] && typeof o[k] === 'object') this.d[k] = o[k]; }); } catch (e) {} },
  save() { try { localStorage.setItem('aemlab-progress', JSON.stringify(this.d)); } catch (e) {} },
  done: id => !!store.d.done[id],
};
store.load();

/* ---------- 音效：Web Audio 現場合成 ---------- */
const snd = LAB.snd = (() => {
  let ac = null, out = null, on = true, nb = null; const loops = new Set();
  try { on = localStorage.getItem('aemlab-sound') !== '0'; } catch (e) {}
  const get = () => { if (!on) return null; try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } };
  const buf = a => { if (!nb) { nb = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return nb; };
  const env = (a, at, d, v) => { const g = a.createGain(), t = a.currentTime + at; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + d); g.connect(out); return [g, t]; };
  const s = {
    get on() { return on; },
    toggle() { on = !on; try { localStorage.setItem('aemlab-sound', on ? '1' : '0'); } catch (e) {} if (!on) loops.forEach(l => l.stop()); else s.good(); return on; },
    tone(f, d = .12, { type = 'triangle', v = .2, to, at = 0 } = {}) { const a = get(); if (!a) return; const [g, t] = env(a, at, d, v), o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); o.connect(g); o.start(t); o.stop(t + d + .03); },
    noise(d = .2, { f = 1200, q = .8, v = .2, to, at = 0 } = {}) { const a = get(); if (!a) return; const [g, t] = env(a, at, d, v), b = a.createBufferSource(), p = a.createBiquadFilter(); b.buffer = buf(a); b.loop = true; p.type = 'bandpass'; p.frequency.setValueAtTime(f, t); if (to) p.frequency.exponentialRampToValueAtTime(to, t + d); p.Q.value = q; b.connect(p); p.connect(g); b.start(t); b.stop(t + d + .03); },
    // 持續的聲音：set(頻率, 音量)
    loop({ noise = false, type = 'sawtooth', q = .8 } = {}) {
      let g = null, o = null, p = null;
      const l = { set(f, v) { const a = get(); if (!a) return; if (!g) { if (v <= .0005) return; g = a.createGain(); g.gain.value = 0; p = a.createBiquadFilter(); p.type = noise ? 'bandpass' : 'lowpass'; p.frequency.value = noise ? f : 900; p.Q.value = q; if (noise) { o = a.createBufferSource(); o.buffer = buf(a); o.loop = true; } else { o = a.createOscillator(); o.type = type; } o.connect(p); p.connect(g); g.connect(out); o.start(); } const t = a.currentTime; g.gain.setTargetAtTime(v, t, .05); (noise ? p.frequency : o.frequency).setTargetAtTime(Math.max(20, f), t, .05); }, stop() { if (!g) return; const x = o, y = g; g = o = null; try { y.gain.setTargetAtTime(0, ac.currentTime, .03); setTimeout(() => { try { x.stop(); } catch (e) {} }, 200); } catch (e) {} } };
      loops.add(l); return l;
    },
    hush() { loops.forEach(l => l.stop()); loops.clear(); },
    click() { s.tone(520, .05, { type: 'square', v: .05 }); }, snap() { s.noise(.06, { f: 2600, v: .25 }); s.tone(300, .08, { v: .16 }); },
    tick() { s.tone(1500, .025, { type: 'square', v: .035 }); }, clack() { s.noise(.05, { f: 3400, q: 2, v: .5 }); s.tone(190, .07, { type: 'square', v: .12 }); },
    good() { [659, 880].forEach((f, i) => s.tone(f, .16, { at: i * .07, v: .15 })); }, hmm() { s.tone(392, .16, { v: .12 }); s.tone(330, .24, { v: .12, at: .13 }); },
    win() { [523, 659, 784, 1047].forEach((f, i) => s.tone(f, .32, { at: i * .11, v: .18 })); }, 
    pour() { s.noise(.5, { f: 700, to: 1500, v: .12 }); }, hiss() { s.noise(.6, { f: 5000, v: .16 }); },
  };
  return s;
})();
const vib = n => { try { if (navigator.vibrate) navigator.vibrate(n); } catch (e) {} };

/* ---------- 圖示 ---------- */
const I = LAB.icon = {
  back: '<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M16.5 4.5 8 13l8.5 8.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  snd: on => `<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M4 10v6h4l6 5V5L8 10z" fill="currentColor"/>${on ? '<path d="M17.500 9a5.500 5.500 0 0 1 0 8M20 5.800a10 10 0 0 1 0 14.400" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>' : '<path d="m17.500 10 6 6m0-6-6 6" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/>'}</svg>`,
};

/* ---------- 頁面 ---------- */
const view = () => $('#view'), home = () => $('#home'), W3 = () => LAB.world && LAB.world.ok;
LAB.level = def => { LAB.levels.push(def); LAB.levels.sort((a, b) => a.n - b.n); };
const barHTML = (title, back) => `<header class="bar"><a class="back" href="${back || '#map'}" aria-label="返回">${I.back}</a><h1>${title}</h1><span style="flex:1"></span><button type="button" class="snd" aria-label="聲音" aria-pressed="${snd.on}">${I.snd(snd.on)}</button></header>`;
const bindSnd = root => { const b = $('.snd', root); if (b) b.onclick = () => { const on = snd.toggle(); b.innerHTML = I.snd(on); b.setAttribute('aria-pressed', on); }; };
LAB.page = (title, html, back) => { const v = view(); v.innerHTML = barHTML(title, back) + `<div class="sheetpage">${html}</div>`; bindSnd(v); return v; };

function intro(def) {
  const v = LAB.page(`第 ${def.n} 關`, `<div class="wrap intro"><div class="introart"></div><h2>${def.title}</h2><p class="goal">${def.goal}</p>
    <button type="button" class="btn wide" id="go"${W3() ? '' : ' disabled'}>${W3() ? '開始' : '這台裝置開不了 3D'}</button><p class="simple"><b>簡化的地方：</b>${def.simple}</p></div>`);
  if (W3()) LAB.world.hub.pad($('.introart', v), def.n);
  $('#go', v).onclick = () => { snd.good(); start(def); };
}
function start(def) {
  if (LAB.game) LAB.game.stop(); const v = view();
  v.innerHTML = `<div id="play"><header class="bar"><a class="back" href="${def.back || '#map'}" aria-label="離開">${I.back}</a><h1 id="p-name">${def.title}</h1><div class="prog" aria-hidden="true"><u></u></div><button type="button" class="snd" aria-label="聲音" aria-pressed="${snd.on}">${I.snd(snd.on)}</button></header>
    <div id="coach" aria-live="polite"><b></b><p></p></div><div id="stage"></div><div id="panel"></div></div>`;
  bindSnd(v); scrollTo(0, 0); LAB.world.hub.off(); const g = LAB.game = new Game(def); g.go();
}
LAB.start = start;

/* ---------- 一關 ---------- */
class Game {
  constructor(def) {
    Object.assign(this, { def, alive: true, seen: [], loops: new Set(), busy: false, time: 0, u: U, snd, D, stepN: 0 });
    this.stage = $('#stage'); this.panel = $('#panel'); this.coach = $('#coach'); let last = performance.now();
    const frame = now => { if (!this.alive) return; requestAnimationFrame(frame); const dt = clamp((now - last) / 1000, 0, .05) * LAB.speed; last = now; this.time += dt; this.loops.forEach(f => { try { f(dt); } catch (e) { this.loops.delete(f); console.error(e); } }); }; requestAnimationFrame(frame); // 某個動畫壞掉就只停那一個，關卡還能走下去
  }
  async go() { try { await this.def.play(this); if (this.alive) this.end(); } catch (e) { if (this.alive) { console.error(e); throw e; } } }
  stop() { this.alive = false; this.clear3(); this.loops.clear(); snd.hush(); const s = $('#sheet'); if (s) s.remove(); if (LAB.game === this) LAB.game = null; }

  /* 時間 */
  loop(f) { this.loops.add(f); return () => this.loops.delete(f); }
  wait(s) { return new Promise(r => { let t = s; const f = dt => { if ((t -= dt) <= 0) { this.loops.delete(f); r(); } }; this.loops.add(f); }); }
  tween(s, fn, ease = U.ease) { return new Promise(r => { let t = 0; const f = dt => { t = Math.min(1, t + dt / s); fn(ease(t)); if (LAB.world) LAB.world.dirty(); if (t >= 1) { this.loops.delete(f); r(); } }; this.loops.add(f); }); }

  /* 帶著做：做什麼、為什麼 */
  guide(title, why = '') { if (scrollY > 6 && innerWidth < 900) scrollTo({ top: 0, behavior: U.calm() ? 'auto' : 'smooth' }); const [b, p] = this.coach.children; b.innerHTML = title; p.innerHTML = why; this.coach.classList.remove('flash'); void this.coach.offsetWidth; this.coach.classList.add('flash'); }
  why(t) { this.coach.children[1].innerHTML = t; }
  step() { this.stepN++; $('.bar .prog u').style.width = clamp(this.stepN / (this.def.steps || 8)) * 100 + '%'; }
  toast(t, k = '', s = 1.8) { U.$$('.toast', this.stage).forEach(e => e.remove()); const e = mk('div', 'toast ' + k, (k === 'ok' ? '✓ ' : '') + t); this.stage.append(e); this.wait(s).then(() => e.remove()); }
  ok(t) { snd.good(); this.toast(t, 'ok'); this.mood('cheer', 1.1); }

  /* 看看會怎樣：先演出來，再說明；看完回到原本的步驟 */
  async see(key, anim, over) {
    const m = { ...this.def.see[key], ...over }; if (!m.t) throw new Error('no see: ' + key); if (!this.seen.includes(key)) this.seen.push(key);
    this.busy = true; if (this.unsel3) this.unsel3(); snd.hmm(); this.mood('oops', 2.4); const undo = anim ? await anim() : null; await this.sheet(m); if (typeof undo === 'function') await undo(); this.busy = false;
  }
  // 「如果…會怎樣？」按鈕
  whatif(label, key, anim) { let r = $('.whatif', this.panel); if (!r) { r = mk('div', 'whatif', '<p>想看看會怎樣？</p>'); this.panel.append(r); } const b = mk('button', '', label); b.onclick = async () => { if (this.busy) return; snd.click(); await this.see(key, anim); b.classList.add('seen'); }; r.append(b); return { remove() { b.remove(); if (r.children.length < 2) r.remove(); } }; }
  sheet(m, btn = '了解，繼續') {
    return new Promise(res => {
      const old = $('#sheet'); if (old) old.remove(); const s = mk('div'); s.id = 'sheet'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); s.setAttribute('aria-label', m.t);
      s.innerHTML = `<div><h2>${m.t}</h2><dl>${m.why ? `<dt>為什麼</dt><dd>${m.why}</dd>` : ''}${m.fix ? `<dt>所以要這樣做</dt><dd>${m.fix}</dd>` : ''}</dl><button type="button" class="btn wide">${btn}</button></div>`;
      view().append(s); const b = $('button', s); b.onclick = () => { snd.click(); s.remove(); res(); }; b.focus({ preventScroll: true });
    });
  }

  /* 結束 */
  end() {
    if (!this.alive) return; const { def, seen } = this; if (def.end) { this.stop(); snd.win(); def.end(); return; } this.stop(); store.d.done[def.id] = 1; store.save(); snd.win();
    const nx = LAB.levels[LAB.levels.indexOf(def) + 1], all = LAB.levels.every(l => store.done(l.id));
    const v = LAB.page(`第 ${def.n} 關`, `<div class="wrap end"><div class="introart endart"></div><h2>${def.title}，學會了</h2>
      <section><ol>${def.keys.map(k => `<li><span>${k}</span></li>`).join('')}</ol></section><p class="onsite"><b>到現場要注意</b>${def.onsite}</p>
      ${seen.length ? `<section><h3>你剛剛看過的狀況</h3><ul class="miss">${seen.map(k => `<li><b>${def.see[k].t}</b>${def.see[k].fix}</li>`).join('')}</ul></section>` : ''}
      ${all ? '<p class="goal">12 關都走完了。可以去「出狀況怎麼辦」看看現場可能遇到的問題。</p>' : ''}
      <div class="row">${nx ? `<a class="btn" href="#${nx.id}">下一關：${nx.title}</a>` : '<a class="btn" href="#fix">出狀況怎麼辦</a>'}<button type="button" class="btn line" id="again">再玩一次</button></div></div>`);
    LAB.world.hub.pad($('.endart', v), def.n, true); $('#again', v).onclick = () => { snd.click(); start(def); }; scrollTo(0, 0); const h = $('.end h2', v); h.tabIndex = -1; h.focus({ preventScroll: true });
  }

  /* 面板元件 */
  clear() { this.panel.replaceChildren(); }
  html(h, cls = '') { const e = mk('div', cls, h); this.panel.append(e); return e; }
  // 你要怎麼做？opts = [{ t, val, see, anim }]；有 see 的先演後果，再讓玩家換個做法
  choose(q, opts, o = {}) {
    return new Promise(res => { const box = mk('div', 'choose' + (o.two ? ' two' : '')); if (q) box.append(mk('p', 'q', q)); let done = false;
      opts.forEach(x => { const b = mk('button', '', x.t); b.onclick = async () => { if (done || this.busy) return; snd.click(); if (x.see) { await this.see(x.see, x.anim); b.classList.add('seen'); return; } done = true; box.remove(); res(x.val === undefined ? x.t : x.val); }; box.append(b); }); this.panel.append(box); });
  }
  btn(t, fn, o = {}) { const b = mk('button', 'btn ' + (o.line ? 'line ' : '') + (o.wide === false ? '' : 'wide'), t); b.onclick = () => { if (this.busy) return; snd.click(); fn(b); }; const w = $('.whatif', this.panel); o.to ? o.to.append(b) : w ? w.before(b) : this.panel.append(b); return b; }
  press(t, o = {}) { return new Promise(r => { const b = this.btn(t, () => { if (!o.stay) b.remove(); r(); }, o); }); }
  row() { const r = mk('div', 'row'); this.panel.append(r); return r; }
  // 按住：tick(dt) 每一格執行
  hold(t, { tick, down, up, to } = {}) {
    const b = mk('button', 'btn wide hold', t); let held = false; b.style.touchAction = 'none';
    const dn = e => { if (this.busy || b.disabled || held) return; if (e.cancelable) e.preventDefault(); try { if (e.pointerId !== undefined) b.setPointerCapture(e.pointerId); } catch (x) {} held = true; b.classList.add('on'); snd.click(); if (down) down(); }, off = () => { if (!held) return; held = false; b.classList.remove('on'); if (up) up(); };
    b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off); b.addEventListener('contextmenu', e => e.preventDefault());
    b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) dn(e); }); b.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') off(); }); b.addEventListener('blur', off);
    const stop = this.loop(dt => { if (held && !this.busy) { if (tick) tick(dt); } else if (held && this.busy) off(); }); (() => { const w = $('.whatif', this.panel); to ? to.append(b) : w ? w.before(b) : this.panel.append(b); })();
    return { el: b, release: off, remove() { off(); stop(); b.remove(); }, text(s) { b.innerHTML = s; }, off(v) { b.disabled = v; if (v) off(); } };
  }
  read(defs) { const dl = mk('dl', 'read'), r = {}; defs.forEach(([k, l, u, d = 0]) => { const e = mk('div', '', `<dt>${l}</dt><dd><span>–</span><small>${u || ''}</small></dd>`), b = $('span', e); r[k] = (v, bad) => { const s = typeof v === 'string' ? v : v.toFixed(d); if (b.textContent !== s) b.textContent = s; e.classList.toggle('bad', !!bad); }; dl.append(e); }); { const w = $('.whatif', this.panel); w ? w.before(dl) : this.panel.append(dl); } r.el = dl; return r; }
  slider({ label, min, max, step = 1, value = min, unit = '', d = 0, on, id, to }) {
    const e = mk('label', 'sl', `<span>${label}</span><output></output><input type="range" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${label}"${id ? ` id="${id}"` : ''}>`), i = $('input', e), o = $('output', e), s = { el: e, v: value, set(v) { i.value = v; paint(); } };
    const paint = () => { s.v = +i.value; o.textContent = s.v.toFixed(d) + (unit ? ' ' + unit : ''); i.style.setProperty('--p', (s.v - min) / (max - min) * 100 + '%'); }; i.addEventListener('input', () => { paint(); if (on) on(s.v); }); paint(); (to || this.panel).append(e); return s;
  }
  // 旋鈕：turn 是轉幾度等於 1 單位，負的表示往左轉才變大（像鋼瓶閥）；兩側的按鈕也能調，btns 可以換掉 −／＋
  dial({ label, min, max, step = 1, value = min, turn = 60, fmt, on, by, to, btns = ['−', '＋'] }) {
    const e = mk('div', 'dial', `<button type="button" aria-label="${label}：往左轉">${btns[0]}</button><div class="knob" role="slider" tabindex="0" aria-label="${label}" aria-valuemin="${min}" aria-valuemax="${max}"><i></i></div><button type="button" aria-label="${label}：往右轉">${btns[1]}</button><p>${label} <b></b></p>`), [m, k, p] = e.children, i = $('i', k), out = $('b', e); let acc = value, a0 = null, off = false; by = by || step;
    const s = { el: e, v: value, off(v) { off = v; e.style.opacity = v ? .4 : 1; }, set(v, quiet) { acc = clamp(v, min, max); paint(quiet); } };
    const paint = quiet => { const v = clamp(Math.round((acc - min) / step) * step + min, min, max), ch = Math.abs(v - s.v) > 1e-9; s.v = v; i.style.transform = `rotate(${(acc - min) * turn}deg)`; out.innerHTML = fmt ? fmt(v) : v; k.setAttribute('aria-valuenow', v); k.setAttribute('aria-valuetext', out.textContent); if (ch && !quiet) { snd.tick(); if (on) on(v); } };
    const ang = ev => { const r = k.getBoundingClientRect(); return Math.atan2(ev.clientY - r.top - r.height / 2, ev.clientX - r.left - r.width / 2) * 180 / Math.PI; };
    k.addEventListener('pointerdown', ev => { if (off || this.busy) return; ev.preventDefault(); try { k.setPointerCapture(ev.pointerId); } catch (x) {} a0 = ang(ev); k.focus({ preventScroll: true }); });
    k.addEventListener('pointermove', ev => { if (a0 === null || this.busy) return; const a = ang(ev); let d = a - a0; if (d > 180) d -= 360; if (d < -180) d += 360; a0 = a; acc = clamp(acc + d / turn, min, max); paint(); });
    const end = () => { if (a0 === null) return; a0 = null; acc = s.v; paint(true); if (s.done) s.done(s.v); }; k.addEventListener('pointerup', end); k.addEventListener('pointercancel', end);
    const nudge = d => { if (off || this.busy) return; acc = clamp(s.v + d, min, max); paint(); if (s.done) s.done(s.v); }; const sg = turn < 0 ? -1 : 1; m.onclick = () => nudge(-by * sg); p.onclick = () => nudge(by * sg);
    k.addEventListener('keydown', ev => { const d = { ArrowUp: by, ArrowRight: by, ArrowDown: -by, ArrowLeft: -by }[ev.key]; if (d) { ev.preventDefault(); nudge(d); } });
    paint(true); (to || this.panel).append(e); return s;
  }
}
LAB.Game = Game;

/* ---------- 換頁：網址後面的 #代號 ---------- */
function route() {
  if (LAB.game) LAB.game.stop(); const h = location.hash.slice(1), lv = LAB.levels.find(l => l.id === h), pg = LAB.pages[h], inner = !!(lv || pg);
  home().hidden = inner; view().hidden = !inner; view().replaceChildren(); if (pg && W3()) LAB.world.hub.off(); document.title = (lv ? `${lv.title}｜` : '') + 'AEM 虛擬實驗室';
  if (lv) intro(lv); else if (pg) { pg(); document.title = $('.bar h1').textContent + '｜AEM 虛擬實驗室'; } else { LAB.home(h === 'map'); return; } scrollTo(0, 0);
}
LAB.boot = () => { const l = $('#load'); if (l) l.remove(); addEventListener('hashchange', route); route(); };
setTimeout(() => { const l = $('#load'); if (l) l.textContent = '載不進來，重新整理看看。'; }, 20000);
})();
