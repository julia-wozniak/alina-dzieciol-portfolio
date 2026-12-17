import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const OUT = 'D:/ClaudeTemp/claude/s/485177196720/scratchpad/';
const [,, url, vw, vh, name, step] = process.argv;
const p = await b.newPage({ viewport: { width: +vw, height: +vh } });
await p.goto('http://localhost:4500' + url, { waitUntil: 'networkidle' });
const H = await p.evaluate(() => document.documentElement.scrollHeight);
const shots = [];
for (let y = 0, i = 0; y < H; y += +step, i++) {
  // scroll there gradually so scroll-linked states are real
  await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(900);
  const buf = await p.screenshot({ type: 'jpeg', quality: 60 });
  shots.push({ y, d: buf.toString('base64') });
}
const cols = +vw > 800 ? 3 : 5;
const w = +vw > 800 ? 520 : 260;
const html = `<body style="margin:0;background:#888;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:6px;padding:6px;font:12px sans-serif">${shots.map(s => `<div><div style="background:#000;color:#fff;padding:2px">y=${s.y}</div><img style="width:${w}px;display:block" src="data:image/jpeg;base64,${s.d}"></div>`).join('')}</body>`;
const q = await b.newPage({ viewport: { width: cols * (w + 6) + 6, height: 400 } });
await q.setContent(html); await q.waitForTimeout(300);
await q.screenshot({ path: OUT + name + '.png', fullPage: true });
console.log(name, 'shots', shots.length, 'H', H);
await b.close();
