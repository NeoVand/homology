import { createRequire } from 'module'; const { chromium } = createRequire('/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ viewport: { width: 1360, height: 850 }, deviceScaleFactor: 2, colorScheme: 'dark' })).newPage();
await p.goto('http://127.0.0.1:5410/homology/topology/gluing/', { waitUntil: 'load', timeout: 40000 }); await p.waitForTimeout(2500);
const shot = async (n, y, f) => { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(2200); if (f) await f(); await p.waitForTimeout(300); await p.screenshot({ path: `ep11/shots/${n}.png` }); };
const what = process.argv[2];
if (what === 'A') await shot('A', 0);
if (what === 'B') await shot('B', 19740, async () => { console.log(await p.evaluate(() => { const f = [...document.querySelectorAll('figure')].find((f) => f.textContent.includes('Surfaces that must cross')), c = f.querySelector('canvas'), r = c.getBoundingClientRect(); c.style.visibility = 'hidden'; return JSON.stringify([r.left, r.top, r.width, r.height]); })); });
if (what === 'C') { await shot('C', 27660); const h = p.locator('#ex-count-corners summary, #ex-count-corners button').first(); console.log(JSON.stringify(await h.boundingBox())); await h.click(); await p.waitForTimeout(1200); await p.screenshot({ path: 'ep11/shots/D.png' }); }
await b.close();
