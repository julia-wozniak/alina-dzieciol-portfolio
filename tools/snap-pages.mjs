// Full-page screenshots of the inner pages, desktop and phone, plus a console-error check.
import { chromium } from 'playwright-core';
const exe = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const pages = (process.argv[2] || '/works/,/works/grinding/,/works/secco/,/about/,/events/,/en/,/en/works/rdza/').split(',');
const browser = await chromium.launch({ executablePath: exe });
for (const [w, h, tag] of [[1440, 900, 'd'], [390, 844, 'm']]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  for (const p of pages) {
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
    const res = await page.goto('http://localhost:4500' + p, { waitUntil: 'networkidle' });
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); });
    await page.waitForTimeout(400);
    const name = (p.replace(/\//g, '_') || '_') + tag;
    await page.screenshot({ path: `lab/pages/${name}.png`, fullPage: true });
    console.log(res.status(), p, tag, errs.length ? 'ERR ' + errs.join(' | ') : 'ok');
    await page.close();
  }
  await ctx.close();
}
await browser.close();
