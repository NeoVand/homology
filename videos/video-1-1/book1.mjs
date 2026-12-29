import { createRequire } from 'module'; const { chromium } = createRequire('/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ viewport: { width: 1360, height: 850 }, deviceScaleFactor: 1, colorScheme: 'dark' })).newPage();
const url = process.argv[2]; await p.goto('http://127.0.0.1:5410/homology/' + url, { waitUntil: 'load', timeout: 40000 }); await p.waitForTimeout(3000);
const L = await p.evaluate(() => [...document.querySelectorAll('figure,canvas,section,h2,h3,[class*=exercise]')].map((e) => { const r = e.getBoundingClientRect(); return [e.tagName, (e.className + '').slice(0, 24), e.id, Math.round(r.top + scrollY), Math.round(r.height), (e.textContent || '').trim().slice(0, 40)]; }).filter((x) => x[4] > 30));
console.log(L.map((x) => x.join(' | ')).join('\n').slice(0, 3500)); console.log(await p.evaluate(() => document.body.scrollHeight));
for (const [i, y] of (process.argv[3] || '0').split(',').entries()) { await p.evaluate((y) => scrollTo(0, y), +y); await p.waitForTimeout(1800); await p.screenshot({ path: `ep11/shots/b${i}.png` }); }
await b.close();
