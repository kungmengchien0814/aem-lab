// 首頁的單電池剖面圖（自己畫的簡化示意圖），回傳 SVG 字串
(() => {
'use strict';
const A = window.LAB.art = {};

// 文字。o: { s 大小, a 對齊, c 顏色, d 用標題字 }
A.t = (x, y, s, o = {}) => `<text x="${x}" y="${y}"${o.d ? ' class="d"' : ''} style="font-size:${o.s || 13}px;fill:${o.c || 'var(--ink)'};text-anchor:${{ l: 'start', c: 'middle', r: 'end' }[o.a || 'c']};${o.x || ''}">${s}</text>`;

// 左邊陽極、右邊陰極。氣泡和 OH⁻ 由外面的程式加在 #cx-a、#cx-c、#cx-m
A.section = () => `
 <g><path d="M30 34h52v176H30z" fill="var(--plate)" stroke="#0b1b56" stroke-width="2.500"/><path d="M32 36h48" stroke="var(--platel)" stroke-width="3"/><path d="M278 34h52v176h-52z" fill="var(--plate)" stroke="#0b1b56" stroke-width="2.500"/><path d="M280 36h48" stroke="var(--platel)" stroke-width="3"/>
 <path d="M66 6h34v204H82V34H66z" fill="var(--brass)" stroke="#6d4c06" stroke-width="2"/><path d="M294 6h-34v204h18V34h16z" fill="var(--brass)" stroke="#6d4c06" stroke-width="2"/>
 <rect x="100" y="34" width="34" height="176" fill="var(--koh)"/><path d="M100 34v176" stroke="#11182f" stroke-width="2"/><rect x="226" y="34" width="34" height="176" fill="#f3f6fb"/><path d="M260 34v176" stroke="#11182f" stroke-width="2"/>
 <rect x="134" y="34" width="30" height="176" fill="url(#p-felt)"/><rect x="196" y="34" width="30" height="176" fill="url(#p-paper)"/>
 <rect x="164" y="26" width="32" height="192" fill="#c98f3d"/><path d="M168 26v192" stroke="#f0c987" stroke-width="4"/><path d="M164 26h32M164 218h32" stroke="#11182f" stroke-width="2"/>
 <path d="M30 34h70M260 34h70M30 210h70M260 210h70M134 34v176M226 34v176M164 26v192M196 26v192" stroke="#11182f" stroke-width="1.500" fill="none"/>
 <path d="M106 210h22v26h-22zM106 34h22V10h-22z" fill="var(--koh)" stroke="#11182f" stroke-width="2"/><path d="M232 34h22V10h-22z" fill="#f3f6fb" stroke="#11182f" stroke-width="2"/>
 <g id="cx-a"></g><g id="cx-c"></g><g id="cx-m"></g></g>`;
})();
