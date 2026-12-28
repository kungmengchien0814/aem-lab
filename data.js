// 全部的數字和共用文字。實驗室流程改了，只改這個檔。
// 內容整理自自己的操作筆記；標「示意」的是為了模擬設的，不是實測值。
window.AEM = {
  foot: '整理：龔孟謙（勤益科大學生）。這是簡化的模擬，用來認識流程，不能取代實際操作訓練；第一次上機請跟著老師或學長。',

  // 膜電極（MEA）：外框 cm、活性區邊長 cm、外框面積 cm²、膜厚 µm
  mea: { w: 8.22, h: 7.72, active: 5, area: 63.46, um: 70 },

  // 分子量 g/mol
  mw: { KCl: 74.55, KOH: 56.11 },

  // 配藥：濃度 mol/L、體積 mL、純藥克數；need 是照外框面積算出來的最少用量 mL
  mix: {
    kcl3: { name: '3 M KCl', use: '活化第一步', salt: 'KCl', c: 3, ml: 360, g: 80.5, need: 355 },
    koh1: { name: '1 M KOH', use: '活化第二步', salt: 'KOH', c: 1, ml: 150, g: 8.42, need: 140 },
    kcl1: { name: '1 M KCl', use: '長期保存', salt: 'KCl', c: 1, ml: 360, g: 26.8, need: 355 },
  },
  perArea: { KCl: 5.6, KOH: 2.2 },      // 每 cm² 至少要幾 mL
  soak: { kcl: 48, koh: 8 },            // 小時

  // 墊片 µm
  gasket: { paper: 150, have: [150, 250], comp: 0.2, ex: { gdl: 340, comp: 0.2, border: 0, out: 270 } },

  // 扭力 N·m
  torque: { steps: [1, 2, 3], more: 4, max: 5, kgf: 10.2 },

  // 運轉
  flow: { use: 35, min: 30, max: 50 },  // mL/min
  leakMin: 20,                          // 室溫循環測漏，分鐘
  heat: { sv: 60, lo: 60, hi: 65 },     // °C
  volt: { max: 2.0, good: 1.8 },        // V
  breakIn: [60, 70],                    // 新 MEA 電壓慢慢下降的時間，小時
  ladder: [                             // 電流密度 A/cm²、電流 A、分鐘
    { j: 0.25, I: 6.25, t: '10 分鐘', min: 10 },
    { j: 0.5, I: 12.5, t: '30–40 分鐘', min: 30 },
    { j: 0.75, I: 18.75, t: '30–40 分鐘', min: 30 },
    { j: 0.8, I: 20, t: '30–40 分鐘', min: 30 },
    { j: 1.0, I: 25, t: '之後持續', min: 0 },
  ],
  n2: { lo: 4, hi: 5, small: 10, big: 250 }, // kgf/cm²
  ventGap: 3,                           // H₂、O₂ 兩個出口的距離，公尺
  bagH: 1,                              // KOH 掛袋高度，公尺
  frontMax: 10,                         // 電源供應器前面端子，A

  F: 96485, Vm: 22414,
  h2(I) { return I / (2 * this.F) * 60 * this.Vm; },  // mL/min（0 °C、1 atm），約 7 × I
  o2(I) { return this.h2(I) / 2; },
  water(I) { return I / (2 * this.F) * 60 * 18.015; }, // mL/min
  grams(salt, M, ml, purity) { return M * ml / 1000 * this.mw[salt] / (purity || 1); },
  pad(gdl, comp, border) { return gdl * (1 - comp) - border; },

  // 電壓（示意）：電流越大越高、溫度越高越低、新的 MEA 偏高，跑久了慢慢下降；跑順後 60 °C、25 A 約 1.8 V
  V(I, T, hours) {
    if (I <= 0) return 0;
    const j = I / 25, k = Math.exp(3200 * (1 / 333 - 1 / (T + 273)));
    return 1.2 + 0.05 * Math.log(1 + j / (0.0012 * k)) + 0.262 * j * Math.pow(k, -0.45) + 0.26 * j * Math.exp(-(hours || 0) / 24);
  },
};
