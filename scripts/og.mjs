// Photographs the top of the home page, in both languages, for link previews:
//   npm run dev            (in another terminal)
//   node scripts/og.mjs [http://localhost:5173]
// writes static/og.png and static/og-fa.png. Needs Playwright with Chromium.
import { createRequire } from 'node:module';
let chromium;
for (const from of [import.meta.url, '/usr/lib/node_modules/']) {
	try {
		({ chromium } = createRequire(from)('playwright'));
		break;
	} catch {
		/* try the next place */
	}
}
const base = process.argv[2] ?? 'http://localhost:5173';
const out = process.argv[3] ?? 'static';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const [path, file] of [
	['/', 'og.png'],
	['/fa/', 'og-fa.png']
]) {
	const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
	await page.goto(base + path, { waitUntil: 'load' });
	await page.addStyleTag({
		content: `.topbar, .ctas, .stats, .hero-layer .hint, .hero-wrap .hint { display: none !important }
			.page { padding-top: 0 !important }
			.hero { min-height: 630px !important; height: 630px !important }`
	});
	await page.evaluate(() => document.fonts.ready);
	await page.waitForTimeout(4000);
	await page.screenshot({ path: `${out}/${file}` });
	await page.close();
}
await browser.close();
